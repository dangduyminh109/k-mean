#!/bin/bash
# Complete setup script for K-Means Clustering project

echo "=========================================="
echo "K-Means Clustering - Complete Setup"
echo "=========================================="

# Backend Setup
echo ""
echo "Setting up Backend..."
echo "------"

cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
source venv/Scripts/activate || source venv/bin/activate

# Install dependencies
echo "Installing Python dependencies..."
pip install -r requirements.txt

# Test import
echo "Testing backend imports..."
python -c "import fastapi, pandas, scikit-learn; print('Backend dependencies OK')"

cd ..

# Frontend Setup
echo ""
echo "Setting up Frontend..."
echo "------"

cd frontend

# Install dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing Node dependencies..."
    npm install
fi

# Test installation
echo "Testing frontend setup..."
npm list react

cd ..

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Start Backend:"
echo "   cd backend"
echo "   source venv/Scripts/activate  # or: source venv/bin/activate"
echo "   uvicorn app.main:app --reload"
echo ""
echo "2. Start Frontend (new terminal):"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "3. Open Browser:"
echo "   http://localhost:5173"
echo ""
echo "Sample Dataset: data/Mall_Customers.csv"
echo ""
