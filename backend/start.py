#!/usr/bin/env python
"""
Backend startup script - ensures correct Python path and virtual environment
Works from any directory
"""

import os
import sys
import subprocess

# Ensure we're in the backend directory
backend_dir = os.path.dirname(os.path.abspath(__file__))
os.chdir(backend_dir)

# Add backend to Python path
sys.path.insert(0, backend_dir)

# Try to activate virtual environment first
venv_python = os.path.join(backend_dir, 'venv', 'Scripts', 'python.exe')
if os.path.exists(venv_python):
    print(f"Sử dụng virtual environment: {venv_python}")
    # Run uvicorn through venv python
    subprocess.run([
        venv_python, '-m', 'uvicorn',
        'app.main:app',
        '--reload',
        '--host', '0.0.0.0',
        '--port', '8000'
    ])
else:
    print("Cảnh báo: Virtual environment không tìm thấy. Sử dụng Python hệ thống.")
    # Fallback to system python
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
