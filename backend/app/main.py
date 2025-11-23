from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from dotenv import load_dotenv
import os

from app.api import routes

# Load environment variables
load_dotenv()

app = FastAPI(
    title="K-Means Customer Segmentation API",
    description="API for K-Means clustering with visualization support",
    version="1.0.0"
)

# Set max upload size to 1GB
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# GZIP Middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Include routes
app.include_router(routes.router)


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "K-Means Clustering API",
        "docs": "/docs",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        reload=True,
        limit_concurrency=1000,
        limit_max_requests=10000
    )
