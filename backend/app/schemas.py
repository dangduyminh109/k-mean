from pydantic import BaseModel
from typing import List, Optional


class ColumnInfo(BaseModel):
    name: str
    dtype: str
    is_numeric: bool


class UploadResponse(BaseModel):
    status: str
    message: str
    data: dict


class ElbowRequest(BaseModel):
    features: List[str]
    max_k: int = 10
    standardize: bool = True


class ElbowResponse(BaseModel):
    status: str
    message: str
    data: dict  # {k_list, inertia_list, silhouette_list}


class KMeansRunRequest(BaseModel):
    features: List[str]
    k: int
    standardize: bool = True
    init: str = "k-means++"
    n_init: int = 10
    max_iter: int = 300
    random_state: int = 42


class ClusterInfo(BaseModel):
    cluster_id: int
    size: int
    centroid: List[float]
    avg_distance: float


class KMeansRunResponse(BaseModel):
    status: str
    message: str
    data: dict  # {labels, centroids, inertia, cluster_info}


class ExportRequest(BaseModel):
    format: str = "csv"  # csv or json
