from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
import io
import pandas as pd
from typing import List, Dict, Any
import json

from app.schemas import (
    UploadResponse, ElbowRequest, ElbowResponse,
    KMeansRunRequest, KMeansRunResponse
)
from app.utils.csv_parser import parse_csv, clean_data, analyze_categorical_features, encode_data_for_clustering
from app.services.kmeans_service import KMeansService

router = APIRouter(prefix="/api", tags=["clustering"])

# Global service instance
kmeans_service = KMeansService()
current_data = None
current_metadata = None
encoding_info = None  # Store encoding information
original_data = None  # Store original data before encoding


def map_features_to_encoded(features: List[str]) -> List[str]:
    """
    Convert feature names to encoded column names.
    
    For label-encoded columns: keep the original column name
    For one-hot-encoded columns: return all the binary column names
    For non-encoded columns: return as-is
    """
    if not encoding_info:
        return features
    
    mapped_features = []
    encoding_types = encoding_info.get('encoding_types', {})
    mapping_dict = encoding_info.get('mapping_dict', {})
    
    for feat in features:
        # Check if this feature was encoded
        if feat in encoding_types:
            enc_type = encoding_types[feat]
            
            if enc_type == 'label_encoding':
                # Label encoded: keep the original column name
                mapped_features.append(feat)
            elif enc_type == 'one_hot_encoding':
                # One-hot encoded: add all the binary column names
                col_mapping = mapping_dict.get(feat, {})
                if isinstance(col_mapping, dict):
                    mapped_features.extend(col_mapping.values())
            else:
                # Unknown encoding type: keep original
                mapped_features.append(feat)
        else:
            # Not encoded, use as-is
            mapped_features.append(feat)
    
    return mapped_features


@router.post("/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    """
    Upload and parse CSV file.
    
    - Auto-detects encoding and delimiter
    - Identifies numeric and categorical columns
    - Analyzes categorical features for encoding strategy
    """
    try:
        content = await file.read()
        df, metadata = parse_csv(content)
        
        # Analyze categorical features
        categorical_analysis = analyze_categorical_features(df)
        
        # Prepare categorical info for response
        categorical_info = {}
        for col, info in categorical_analysis.items():
            categorical_info[col] = {
                'unique_count': info['unique_count'],
                'categories': info['categories'],
                'encoding_type': info['encoding_type'],
                'description': f"{'Label Encoding (→ numbers)' if info['encoding_type'] == 'label_encoding' else 'One-Hot Encoding (→ binary columns)'}"
            }
        
        global current_data, current_metadata, encoding_info, original_data
        original_data = df  # Keep original for export
        current_data = df
        current_metadata = metadata
        encoding_info = None  # Reset encoding info on new upload
        
        return UploadResponse(
            status="success",
            message="File uploaded successfully",
            data={
                'columns': metadata['columns'],
                'numeric_columns': metadata['numeric_columns'],
                'categorical_columns': metadata['categorical_columns'],
                'categorical_analysis': categorical_info,
                'shape': metadata['shape'],
                'sample': df.head(5).to_dict(orient='records')
            }
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/encode-features")
async def encode_features():
    """
    Encode categorical features in the current dataset.
    
    Strategy:
    - Numeric columns: Keep as-is
    - Categorical ≤ 10 unique values: Label Encoding (→ integers)
    - Categorical > 10 unique values: One-Hot Encoding (→ binary columns)
    
    Returns:
    - Encoded DataFrame info
    - Mapping dictionary for reverse transformation
    - Summary of encoding applied
    """
    global current_data, encoding_info
    
    try:
        if current_data is None:
            raise ValueError("No data uploaded")
        
        # Encode all features
        encoded_df, enc_info = encode_data_for_clustering(current_data)
        
        # Update current_data with encoded version for downstream operations
        current_data = encoded_df
        encoding_info = enc_info
        
        return {
            'status': 'success',
            'message': 'Features encoded successfully',
            'data': {
                'original_shape': enc_info['original_shape'],
                'encoded_shape': enc_info['encoded_shape'],
                'columns_before': current_metadata['columns'],
                'columns_after': encoded_df.columns.tolist(),
                'encoding_summary': enc_info['summary'],
                'mapping_dict': {k: v for k, v in enc_info['mapping_dict'].items()},
                'columns_encoded': enc_info['columns_encoded'],
                'available_features': encoded_df.columns.tolist()
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/elbow", response_model=ElbowResponse)
async def compute_elbow(request: ElbowRequest):
    """Compute elbow method and silhouette scores"""
    try:
        if current_data is None:
            raise ValueError("No data uploaded")
        
        # Check if any requested features are categorical (not yet encoded)
        categorical_cols = current_metadata.get('categorical_columns', [])
        has_categorical_features = any(feat in categorical_cols for feat in request.features)
        
        data_to_use = current_data.copy()
        features_to_use = request.features.copy()
        
        if has_categorical_features:
            # Need to encode the data before computing elbow
            try:
                data_to_use, enc_info = encode_data_for_clustering(current_data)
                # Update encoding info
                global encoding_info
                encoding_info = enc_info
                # Map feature names to encoded names
                features_to_use = map_features_to_encoded(request.features)
            except Exception as e:
                raise ValueError(f"Failed to encode categorical features: {str(e)}")
        
        # Validate features exist in the (possibly encoded) data
        for feat in features_to_use:
            if feat not in data_to_use.columns:
                raise ValueError(f"Feature '{feat}' not found. Available: {list(data_to_use.columns)}")
        
        # Prepare data (only keep requested features)
        df_clean = clean_data(data_to_use[features_to_use], features_to_use)
        
        if len(df_clean) == 0:
            raise ValueError("No valid data after cleaning")
        
        kmeans_service.set_data(df_clean, features_to_use)
        kmeans_service.standardize(request.standardize)
        
        result = kmeans_service.compute_elbow(request.max_k)
        
        return ElbowResponse(
            status="success",
            message="Elbow method computed",
            data=result
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/run", response_model=KMeansRunResponse)
async def run_kmeans(request: KMeansRunRequest):
    """Run KMeans clustering"""
    try:
        if current_data is None:
            raise ValueError("No data uploaded")
        
        # Step 1: Check if any requested features are categorical (not yet encoded)
        categorical_cols = current_metadata.get('categorical_columns', [])
        has_categorical_features = any(feat in categorical_cols for feat in request.features)
        
        data_to_use = current_data.copy()
        features_to_use = request.features.copy()
        
        if has_categorical_features:
            # Need to encode the data before clustering
            try:
                data_to_use, enc_info = encode_data_for_clustering(current_data)
                # Update encoding info
                global encoding_info
                encoding_info = enc_info
                # Map feature names to encoded names
                features_to_use = map_features_to_encoded(request.features)
            except Exception as e:
                raise ValueError(f"Failed to encode categorical features: {str(e)}")
        
        # Step 2: Validate features exist in the (possibly encoded) data
        for feat in features_to_use:
            if feat not in data_to_use.columns:
                raise ValueError(f"Feature '{feat}' not found. Available: {list(data_to_use.columns)}")
        
        if request.k < 1:
            raise ValueError("K must be >= 1")
        
        # Step 3: Prepare data (only keep requested features)
        df_clean = clean_data(data_to_use[features_to_use], features_to_use)
        
        if len(df_clean) == 0:
            raise ValueError("No valid data after cleaning")
        
        if request.k > len(df_clean):
            raise ValueError(f"K cannot be greater than number of samples ({len(df_clean)})")
        
        kmeans_service.set_data(df_clean, features_to_use)
        kmeans_service.standardize(request.standardize)
        
        # Fit KMeans
        kmeans_result = kmeans_service.fit_kmeans(
            k=request.k,
            init=request.init,
            n_init=request.n_init,
            max_iter=request.max_iter,
            random_state=42
        )
        
        # Compute PCA for visualization
        pca_result = kmeans_service.compute_pca(n_components=2)
        
        return KMeansRunResponse(
            status="success",
            message="KMeans clustering completed",
            data={
                'labels': kmeans_result['labels'],
                'centroids': kmeans_result['centroids'],
                'centroids_scaled': kmeans_result['centroids_scaled'],
                'inertia': kmeans_result['inertia'],
                'n_iter': kmeans_result['n_iter'],
                'cluster_info': kmeans_result['cluster_info'],
                'pca': pca_result,
                'features': features_to_use,
                'n_samples': len(df_clean)
            }
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/export")
async def export_data(format: str = "csv"):
    """Export clustered data"""
    try:
        if original_data is None or kmeans_service.labels is None:
            raise ValueError("No clustering results to export")
        
        # Use original data (not encoded), add cluster labels
        df_export = original_data.copy()
        df_export['Cluster'] = kmeans_service.labels
        
        if format == "csv":
            output = io.StringIO()
            df_export.to_csv(output, index=False)
            output.seek(0)
            
            return StreamingResponse(
                iter([output.getvalue()]),
                media_type="text/csv",
                headers={"Content-Disposition": "attachment; filename=clustered_data.csv"}
            )
        
        elif format == "json":
            return df_export.to_dict(orient='records')
        
        else:
            raise ValueError("Unsupported format")
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/feature-info")
async def get_feature_info():
    """
    Get detailed information about current dataset features.
    
    Returns:
    - All columns (numeric and categorical)
    - Encoding strategy for each categorical column
    - Mapping information if already encoded
    """
    try:
        if current_data is None:
            raise ValueError("No data uploaded")
        
        categorical_analysis = analyze_categorical_features(current_data)
        
        categorical_info = {}
        for col, info in categorical_analysis.items():
            categorical_info[col] = {
                'unique_count': info['unique_count'],
                'categories': info['categories'][:20] if len(info['categories']) <= 20 else info['categories'][:20],  # Show first 20
                'total_categories': len(info['categories']),
                'encoding_type': info['encoding_type'],
                'description': f"{'Label Encoding: category → integer' if info['encoding_type'] == 'label_encoding' else 'One-Hot Encoding: category → binary columns'}"
            }
        
        return {
            'status': 'success',
            'data': {
                'numeric_columns': current_metadata['numeric_columns'],
                'categorical_columns': list(categorical_info.keys()),
                'categorical_analysis': categorical_info,
                'total_columns': len(current_metadata['columns']),
                'encoding_info': encoding_info if encoding_info else None,
                'instructions': {
                    'label_encoding': 'Categories with ≤ 10 unique values → mapped to integers (0, 1, 2, ...)',
                    'one_hot_encoding': 'Categories with > 10 unique values → each category becomes a binary column'
                }
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "ok"}

