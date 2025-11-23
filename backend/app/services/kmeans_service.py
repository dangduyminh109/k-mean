import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score, silhouette_samples
from typing import Tuple, List, Dict, Any


class KMeansService:
    def __init__(self):
        self.df = None
        self.numeric_cols = None
        self.scaler = None
        self.X_scaled = None
        self.kmeans = None
        self.labels = None
        self.centroids = None
        
    def set_data(self, df: pd.DataFrame, numeric_cols: List[str]):
        """Set data for clustering"""
        self.df = df[numeric_cols].copy()
        self.numeric_cols = numeric_cols
        
    def standardize(self, standardize: bool = True):
        """Standardize numeric features"""
        if standardize:
            self.scaler = StandardScaler()
            self.X_scaled = self.scaler.fit_transform(self.df)
        else:
            self.X_scaled = self.df.values
            
    def compute_elbow(self, max_k: int = 10) -> Dict[str, Any]:
        """Compute inertia and silhouette for different K values"""
        inertias = []
        silhouettes = []
        k_range = range(1, min(max_k + 1, len(self.df)))
        
        for k in k_range:
            km = KMeans(n_clusters=k, init='k-means++', n_init=10, random_state=42)
            labels = km.fit_predict(self.X_scaled)
            inertias.append(km.inertia_)
            
            # Silhouette only for k >= 2 and enough samples
            if k >= 2 and len(self.df) > k:
                try:
                    score = silhouette_score(self.X_scaled, labels)
                    silhouettes.append(score)
                except:
                    silhouettes.append(None)
            else:
                silhouettes.append(None)
        
        return {
            'k_list': list(k_range),
            'inertia_list': inertias,
            'silhouette_list': silhouettes
        }
    
    def fit_kmeans(self, k: int, init: str = 'k-means++', 
                   n_init: int = 10, max_iter: int = 300, random_state: int = 42) -> Dict[str, Any]:
        """Fit KMeans and return results"""
        self.kmeans = KMeans(
            n_clusters=k,
            init=init,
            n_init=n_init,
            max_iter=max_iter,
            random_state=random_state
        )
        
        self.labels = self.kmeans.fit_predict(self.X_scaled)
        self.centroids = self.kmeans.cluster_centers_
        
        # Compute cluster info
        cluster_info = []
        for i in range(k):
            mask = self.labels == i
            cluster_points = self.X_scaled[mask]
            centroid = self.centroids[i]
            
            if len(cluster_points) > 0:
                distances = np.linalg.norm(cluster_points - centroid, axis=1)
                avg_distance = distances.mean()
            else:
                avg_distance = 0
            
            cluster_info.append({
                'cluster_id': int(i),
                'size': int(np.sum(mask)),
                'centroid': centroid.tolist(),
                'avg_distance': float(avg_distance)
            })
        
        # Inverse transform if scaled
        centroids_original = self.centroids.copy()
        if self.scaler is not None:
            centroids_original = self.scaler.inverse_transform(self.centroids)
        
        return {
            'labels': self.labels.tolist(),
            'centroids': centroids_original.tolist(),
            'centroids_scaled': self.centroids.tolist(),
            'inertia': float(self.kmeans.inertia_),
            'n_iter': int(self.kmeans.n_iter_),
            'cluster_info': cluster_info
        }
    
    def compute_pca(self, n_components: int = 2) -> Dict[str, Any]:
        """Compute PCA for visualization"""
        pca = PCA(n_components=n_components)
        X_pca = pca.fit_transform(self.X_scaled)
        
        if self.centroids is not None:
            centroids_pca = pca.transform(self.centroids)
        else:
            centroids_pca = None
        
        return {
            'X_pca': X_pca.tolist(),
            'centroids_pca': centroids_pca.tolist() if centroids_pca is not None else None,
            'explained_variance': pca.explained_variance_ratio_.tolist(),
            'cumsum_variance': np.cumsum(pca.explained_variance_ratio_).tolist()
        }
    
    def get_feature_statistics(self) -> Dict[str, Any]:
        """Get statistics for numeric features"""
        stats = {}
        for col in self.numeric_cols:
            stats[col] = {
                'mean': float(self.df[col].mean()),
                'std': float(self.df[col].std()),
                'min': float(self.df[col].min()),
                'max': float(self.df[col].max())
            }
        return stats
