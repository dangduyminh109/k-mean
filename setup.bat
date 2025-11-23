@echo off
REM Complete setup script for K-Means Clustering project (Windows)

echo.
echo ==========================================
echo K-Means Clustering - Complete Setup
echo ==========================================
echo.

REM Backend Setup
echo Setting up Backend...
echo.

cd backend

REM Create virtual environment
if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

REM Test import
echo Testing backend imports...
python -c "import fastapi, pandas, sklearn; print('OK: Backend dependencies')"

cd ..

REM Frontend Setup
echo.
echo Setting up Frontend...
echo.

cd frontend

REM Install dependencies
if not exist "node_modules" (
    echo Installing Node dependencies...
    call npm install
)

REM Test installation
echo Testing frontend setup...
call npm list react

cd ..

echo.
echo ==========================================
echo Setup Complete!
echo ==========================================
echo.
echo Next steps:
echo.
echo 1. Start Backend (Terminal 1):
echo    cd backend
echo    venv\Scripts\activate
echo    uvicorn app.main:app --reload
echo.
echo 2. Start Frontend (Terminal 2):
echo    cd frontend
echo    npm run dev
echo.
echo 3. Open Browser:
echo    http://localhost:5173
echo.
echo Sample Dataset: data/Mall_Customers.csv
echo.
