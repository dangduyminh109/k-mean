#!/usr/bin/env python
"""
Backend server startup script with optimized settings for large file uploads
"""
import uvicorn
import os

if __name__ == "__main__":
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info",
        # Increase limits for large file uploads
        limit_concurrency=1000,
        limit_max_requests=10000,
        timeout_keep_alive=120,
        timeout_notify=300,
    )
