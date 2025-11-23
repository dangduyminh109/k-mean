import io
import chardet
import pandas as pd
from typing import Tuple, List, Dict, Any
from app.utils.feature_encoder import encode_dataframe_for_clustering


def detect_encoding(file_content: bytes) -> str:
    """Detect file encoding"""
    result = chardet.detect(file_content)
    return result.get('encoding', 'utf-8')


def detect_delimiter(file_content: bytes, encoding: str) -> str:
    """Detect CSV delimiter"""
    text = file_content.decode(encoding, errors='ignore')[:1000]
    
    delimiters = [',', ';', '\t', '|']
    delimiter_counts = {}
    
    for delim in delimiters:
        delimiter_counts[delim] = text.count(delim)
    
    return max(delimiter_counts, key=delimiter_counts.get)


def parse_csv(file_content: bytes) -> Tuple[pd.DataFrame, dict]:
    """
    Parse CSV file with auto-detection of encoding and delimiter.
    
    Returns: (dataframe, metadata)
    """
    try:
        encoding = detect_encoding(file_content)
        delimiter = detect_delimiter(file_content, encoding)
        
        df = pd.read_csv(
            io.BytesIO(file_content),
            delimiter=delimiter,
            encoding=encoding
        )
        
        # Detect numeric columns
        numeric_cols = df.select_dtypes(include=['number']).columns.tolist()
        categorical_cols = df.select_dtypes(exclude=['number']).columns.tolist()
        
        metadata = {
            'columns': df.columns.tolist(),
            'numeric_columns': numeric_cols,
            'categorical_columns': categorical_cols,
            'shape': df.shape,
            'encoding': encoding,
            'delimiter': delimiter
        }
        
        return df, metadata
    
    except Exception as e:
        raise ValueError(f"CSV parsing error: {str(e)}")


def clean_data(df: pd.DataFrame, numeric_cols: List[str]) -> pd.DataFrame:
    """
    Clean data: remove NA values.
    
    Args:
        df: Input DataFrame
        numeric_cols: List of numeric columns to keep
        
    Returns:
        Cleaned DataFrame with only numeric columns
    """
    # Select only numeric columns
    df_clean = df[numeric_cols].copy()
    
    # Drop rows with NA
    df_clean = df_clean.dropna()
    
    return df_clean


def analyze_categorical_features(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Analyze categorical features in the DataFrame.
    
    Returns:
        Dictionary with analysis of categorical features
    """
    analysis = {}
    
    for col in df.columns:
        if not pd.api.types.is_numeric_dtype(df[col].dtype):
            unique_count = df[col].nunique()
            categories = df[col].unique().tolist()
            analysis[col] = {
                'unique_count': unique_count,
                'categories': categories,
                'encoding_type': 'label_encoding' if unique_count <= 10 else 'one_hot_encoding'
            }
    
    return analysis


def encode_data_for_clustering(df: pd.DataFrame, 
                               max_categories_for_label: int = 10) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    """
    Encode categorical and numeric features for clustering.
    
    Strategy:
    - Numeric columns: Keep as-is
    - Categorical <= 10 unique: Label Encoding (maps to integers)
    - Categorical > 10 unique: One-Hot Encoding (creates binary columns)
    
    Args:
        df: Input DataFrame with mixed data types
        max_categories_for_label: Threshold for using label encoding
        
    Returns:
        Tuple of (encoded_df, encoding_info)
    """
    try:
        encoded_df, mapping_dict, summary = encode_dataframe_for_clustering(
            df, 
            max_categories=max_categories_for_label
        )
        
        # Determine encoding type for each column
        encoding_types = {}
        for col in mapping_dict.keys():
            # Check if this was one-hot encoded by looking at encoded_df columns
            # One-hot columns will have names like 'col_value'
            # Label encoded columns will just be 'col'
            if col in encoded_df.columns:
                encoding_types[col] = 'label_encoding'
            else:
                # Find one-hot encoded columns for this original column
                ohe_cols = [c for c in encoded_df.columns if c.startswith(col + '_')]
                if ohe_cols:
                    encoding_types[col] = 'one_hot_encoding'
                else:
                    encoding_types[col] = 'unknown'
        
        encoding_info = {
            'mapping_dict': mapping_dict,
            'encoding_types': encoding_types,  # NEW: Track encoding type per column
            'summary': summary,
            'original_shape': df.shape,
            'encoded_shape': encoded_df.shape,
            'columns_encoded': list(mapping_dict.keys())
        }
        
        return encoded_df, encoding_info
    
    except Exception as e:
        raise ValueError(f"Feature encoding error: {str(e)}")

