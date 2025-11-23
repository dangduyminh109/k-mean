# K-Means Customer Segmentation - Complete Documentation

> **Version**: 1.0.0 | **Last Updated**: November 2024

---

## 📑 Table of Contents

1. [Quick Start](#quick-start-5-minutes)
2. [Overview](#overview)
3. [Setup Guide](#setup-guide)
4. [Usage & Features](#usage--features)
5. [API Documentation](#api-documentation)
6. [Technology Stack](#technology-stack)
7. [Project Structure](#project-structure)
8. [Troubleshooting](#troubleshooting)
9. [Learning Resources](#learning-resources)

---

## 🚀 Quick Start (5 Minutes)

### Option 1: Windows

```bash
# Run this command in the project root directory
setup.bat
```

### Option 2: macOS/Linux

```bash
# Run this command in the project root directory
chmod +x setup.sh
./setup.sh
```

### Option 3: Manual Setup

**Terminal 1 - Backend:**

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# OR macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**

```bash
cd frontend
npm install
npm run dev
```

**Browser:**

```
http://localhost:5173
```

### Option 4: Full App Launcher (Windows)

```bash
# In project root, run:
START_APP.bat
# Choose option 3 for both backend + frontend
```

---

## 📋 Overview

A complete full-stack web application for customer segmentation using K-Means clustering algorithm with interactive visualization and real-time analysis.

### ✨ Key Features

-   ✅ **FastAPI Backend** - Comprehensive clustering endpoints
-   ✅ **React Frontend** - Material-UI with dark theme
-   ✅ **Interactive Canvas** - Real-time visualization
-   ✅ **Elbow Method** - Find optimal K value
-   ✅ **CSV Import/Export** - Multiple encoding support
-   ✅ **PCA Visualization** - High-dimensional data support
-   ✅ **Cluster Statistics** - Complete analysis tools
-   ✅ **Two Interactive Pages** - Workspace + Visualize

---

## 🛠️ Setup Guide

### Prerequisites

**Backend:**

-   Python 3.8+
-   pip

**Frontend:**

-   Node.js 16+
-   npm or yarn

### Backend Setup

1. **Navigate to backend directory**

```bash
cd backend
```

2. **Create virtual environment**

```bash
python -m venv venv
source venv/Scripts/activate  # Windows
# or
source venv/bin/activate      # macOS/Linux
```

3. **Install dependencies**

```bash
pip install -r requirements.txt
```

4. **Run the server**

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Server will be available at:**

-   Application: `http://localhost:8000`
-   API Docs (Swagger): `http://localhost:8000/docs`
-   API Docs (ReDoc): `http://localhost:8000/redoc`

### Frontend Setup

1. **Navigate to frontend directory**

```bash
cd frontend
```

2. **Install dependencies**

```bash
npm install
```

3. **Start development server**

```bash
npm run dev
```

**Frontend will be available at:** `http://localhost:5173`

---

## 🎯 Usage & Features

### Workspace Page (`/workspace`) - Main Interface

The primary page for uploading data and running clustering analysis.

#### Step 1: Upload CSV

-   Click "Click to upload CSV or drag & drop"
-   Select your CSV file
-   System auto-detects encoding and delimiter

#### Step 2: Select Features

-   Choose numeric columns for clustering
-   At least 2 columns required

#### Step 3: Elbow Method (Optional)

-   Click "Compute Elbow Method"
-   Analyzes K from 1 to 10
-   View inertia and silhouette scores
-   **Tip**: Look for the "elbow" point in the chart

#### Step 4: Run K-Means

-   Adjust K slider to desired number of clusters
-   Click "Run K-Means"
-   View PCA 2D scatter plot
-   See cluster statistics and details

#### Step 5: Export Results

-   Click "Export Clustered Data as CSV"
-   Download file with cluster assignments

### Visualize Page (`/visualize`) - Interactive Learning

Hands-on page for understanding K-Means step-by-step.

#### Adding Data

-   **Add Points**: Click on canvas to add point (each click = 1 point)
-   **Add Centroids**: Click on centroid button, then click canvas
-   **Generate Random**: Create 100 random points automatically

#### Running Algorithm

-   **Chạy 1 Bước** (Run 1 Step): Execute one K-Means iteration
-   **Chạy Toàn Bộ** (Run All): Let algorithm run to convergence

#### Real-Time Visualization

-   See centroid movement
-   Watch point assignments change
-   View connection lines from points to nearest centroid
-   **Before Running**: No connection lines shown
-   **After Running**: Connection lines appear, color-coded by cluster

#### Tables & Statistics

-   **Chi Tiết Điểm** (Point Details): Shows all points with:
    -   Current X, Y coordinates
    -   Current cluster assignment
    -   Previous X, Y coordinates (for comparison)
    -   Previous cluster assignment
-   **Thông Tin Tâm Cụm** (Centroid Info): Shows each centroid with:
    -   Current position (X, Y)
    -   Previous position (for comparison)
    -   Point count in cluster
    -   Previous point count

#### History Features

-   **Hoàn Tác** (Undo): Revert to previous state
-   **Làm Lại** (Redo): Restore reverted state
-   **Xóa** (Clear): Remove all data
-   **Đặt Lại** (Reset): Return to pre-algorithm state

---

## 📡 API Documentation

### Base URL

```
http://localhost:8000/api
```

### 1. Upload File

**Endpoint**: `POST /api/upload`

Upload and parse CSV file with auto-encoding detection.

```bash
curl -F "file=@data/Mall_Customers.csv" http://localhost:8000/api/upload
```

**Response**:

```json
{
  "shape": [200, 4],
  "columns": ["CustomerID", "Age", "Annual Income (k$)", "Spending Score (1-100)"],
  "numeric_columns": ["Age", "Annual Income (k$)", "Spending Score (1-100)"],
  "data": [...]
}
```

### 2. Compute Elbow Method

**Endpoint**: `POST /api/elbow`

Compute elbow method to find optimal K value.

```bash
curl -X POST http://localhost:8000/api/elbow \
  -H "Content-Type: application/json" \
  -d '{
    "features": ["Age", "Annual Income (k$)"],
    "max_k": 10,
    "standardize": true
  }'
```

**Response**:

```json
{
    "k_values": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    "inertias": [5000, 3500, 2100, 1200, 800, 600, 500, 450, 420, 400],
    "silhouettes": [0.3, 0.45, 0.52, 0.58, 0.55, 0.52, 0.5, 0.48, 0.46, 0.44]
}
```

### 3. Run K-Means

**Endpoint**: `POST /api/run`

Execute K-Means clustering on data.

```bash
curl -X POST http://localhost:8000/api/run \
  -H "Content-Type: application/json" \
  -d '{
    "features": ["Age", "Annual Income (k$)"],
    "k": 4,
    "standardize": true,
    "init": "k-means++",
    "n_init": 10,
    "max_iter": 300,
    "random_state": 42
  }'
```

**Response**:

```json
{
  "labels": [0, 1, 2, 0, 3, ...],
  "centroids": [[45, 50000], [30, 80000], ...],
  "inertia": 1200.5,
  "silhouette": 0.58,
  "iterations": 12,
  "cluster_sizes": [50, 45, 55, 50]
}
```

### 4. Export Data

**Endpoint**: `POST /api/export?format=csv`

Export clustered data as CSV.

```bash
curl -X POST "http://localhost:8000/api/export?format=csv" \
  -o clustered_data.csv
```

### 5. Health Check

**Endpoint**: `GET /api/health`

Check if backend is running.

```bash
curl http://localhost:8000/api/health
```

**Response**: `{"status": "OK"}`

### API Documentation

-   **Swagger UI**: `http://localhost:8000/docs`
-   **ReDoc**: `http://localhost:8000/redoc`

---

## 💻 Technology Stack

### Backend

-   **FastAPI 0.104+** - Modern async web framework
-   **Pandas 2.0+** - Data manipulation and CSV parsing
-   **Scikit-learn 1.3+** - K-Means clustering algorithm
-   **NumPy 1.24+** - Numerical computing
-   **Pydantic 2.0+** - Data validation
-   **Uvicorn** - ASGI server
-   **Python 3.10+** - Programming language

### Frontend

-   **React 18** - UI library
-   **Material-UI (MUI) 5** - Component library
-   **React Router 6** - Client-side routing
-   **Recharts 2.8** - Data visualization
-   **D3.js 7.9** - Interactive canvas visualization
-   **Axios 1.13** - HTTP client
-   **Vite 4.5** - Build tool
-   **Node.js 18+** - JavaScript runtime

### DevOps

-   **Docker** - Containerization
-   **Nginx** - Reverse proxy (optional)
-   **Git** - Version control

---

## 📁 Project Structure

```
project/
├── backend/                          # FastAPI server
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI app entry
│   │   ├── schemas.py              # Pydantic models
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── routes.py           # API endpoints
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   └── kmeans_service.py   # K-Means logic
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── csv_parser.py       # CSV parsing
│   │       └── feature_encoder.py  # Feature encoding
│   ├── requirements.txt
│   ├── README-backend.md
│   └── run_server.py
│
├── frontend/                         # React app
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx          # App header
│   │   │   ├── UploadPanel.jsx     # CSV upload
│   │   │   ├── ControlPanel.jsx    # K-Means controls
│   │   │   ├── VisualizeCanvasD3.jsx # Canvas viz
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── Visualize.jsx       # Main viz page
│   │   │   └── Workspace.jsx       # Workspace page
│   │   ├── services/
│   │   │   └── api.js              # API client
│   │   ├── theme.js
│   │   ├── App.jsx
│   │   └── index.jsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── README-frontend.md
│
├── data/
│   └── Mall_Customers.csv          # Sample dataset
│
├── setup.bat                         # Windows setup
├── setup.sh                          # Linux/macOS setup
├── START_APP.bat                     # Windows launcher
├── DOCUMENTATION.md                  # This file
├── README.md                         # Quick reference
└── .env.example                      # Environment template
```

---

## 🐛 Troubleshooting

### Backend Issues

| Problem                           | Solution                                                      |
| --------------------------------- | ------------------------------------------------------------- |
| "Port 8000 already in use"        | `netstat -ano \| findstr :8000` then `taskkill /PID <PID> /F` |
| "Module not found"                | Run `pip install -r requirements.txt`                         |
| "Python not found"                | Install Python from python.org                                |
| "Virtual environment not working" | Delete `venv/` folder and recreate: `python -m venv venv`     |
| "API not responding"              | Check if backend is running on port 8000                      |

### Frontend Issues

| Problem                 | Solution                                                  |
| ----------------------- | --------------------------------------------------------- |
| "npm not found"         | Install Node.js from nodejs.org                           |
| "Port 5173 in use"      | Vite will use 5174 automatically, or kill process on 5173 |
| "Module not found"      | Run `npm install` again                                   |
| "Build fails"           | Clear node_modules: `rm -rf node_modules && npm install`  |
| "Cannot connect to API" | Ensure backend is running on port 8000                    |

### Data/Upload Issues

| Problem                    | Solution                                               |
| -------------------------- | ------------------------------------------------------ |
| "CSV parsing error"        | Ensure CSV is UTF-8 encoded, comma-separated           |
| "No numeric columns found" | Verify columns contain numbers, not text               |
| "Upload timeout"           | Reduce file size or increase backend timeout           |
| "Invalid encoding"         | Try converting CSV to UTF-8: use Excel/Notepad/VS Code |

### CORS Errors

**Error**: "Access to XMLHttpRequest blocked by CORS policy"

**Solution**: Ensure backend CORS middleware is enabled (it should be by default)

### Performance Issues

**Slow clustering on large datasets**:

-   Reduce dataset size
-   Decrease `max_iter` parameter
-   Use fewer features
-   Reduce `n_init` parameter

---

## 📊 Sample Workflow

### Quick Test with Sample Data

1. **Start both services** (backend + frontend)

2. **Upload Sample Data**

    - Click "Click to upload CSV"
    - Select `data/Mall_Customers.csv`

3. **Select Features**

    - Check "Age" and "Annual Income (k$)"

4. **Compute Elbow Method**

    - Click "Compute Elbow Method"
    - Look for elbow point (usually K=4-5)

5. **Run K-Means**

    - Set K=4
    - Click "Run K-Means"

6. **View Results**

    - See scatter plot (PCA 2D)
    - Review statistics
    - Check cluster sizes

7. **Export**
    - Click "Export Clustered Data as CSV"
    - Use results in Excel/Python/R

---

## 📚 Key Concepts

### K-Means Algorithm

1. **Initialize**: Randomly select K centroids
2. **Assign**: Assign each point to nearest centroid
3. **Update**: Recalculate centroid as mean of assigned points
4. **Repeat**: Steps 2-3 until convergence

### Elbow Method

Helps find optimal K by:

-   Computing K-Means for K=1 to max_k
-   Plotting inertia vs K
-   Finding "elbow" point where inertia stops decreasing significantly

### Silhouette Score

Measures how well-separated clusters are:

-   Range: -1 to 1
-   Higher is better
-   0.5+ indicates good clustering

### PCA Visualization

Reduces high-dimensional data to 2D for visualization:

-   Preserves major variance patterns
-   Allows visual inspection of clusters
-   Useful for validation

---

## 🎓 Learning Path

### Beginner

1. Read this documentation
2. Run setup scripts
3. Use Workspace page with sample data
4. Experiment with different K values

### Intermediate

1. Explore Visualize page
2. Manually add points and centroids
3. Run K-Means step-by-step
4. Understand centroid movement

### Advanced

1. Upload your own datasets
2. Modify backend code
3. Add new features
4. Deploy to production

---

## 🔧 Configuration

### Environment Variables

Create `.env` file in root directory:

```
# Backend
BACKEND_URL=http://localhost:8000
CORS_ORIGINS=http://localhost:5173

# Frontend
REACT_APP_API_URL=http://localhost:8000/api
```

### Backend Configuration

In `backend/app/main.py`:

```python
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173")
DEBUG = os.getenv("DEBUG", "True") == "True"
```

---

## 📝 Code Quality Standards

-   ✅ Clean, readable code
-   ✅ Comprehensive error handling
-   ✅ Type hints (Python + JSDoc)
-   ✅ Meaningful variable names
-   ✅ Documented functions
-   ✅ Responsive design
-   ✅ No console errors
-   ✅ Production-ready

---

## 🤝 Contributing

Feel free to:

-   Fork and modify
-   Add new features
-   Improve documentation
-   Report bugs
-   Submit improvements

---

## 📖 Additional Resources

-   [K-Means Clustering](https://scikit-learn.org/stable/modules/clustering.html#k-means)
-   [Elbow Method](<https://en.wikipedia.org/wiki/Elbow_method_(clustering)>)
-   [Silhouette Score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html)
-   [PCA](https://scikit-learn.org/stable/modules/decomposition.html#pca)
-   [FastAPI Docs](https://fastapi.tiangolo.com/)
-   [Material-UI Docs](https://mui.com/)
-   [React Docs](https://react.dev/)
-   [Pandas Docs](https://pandas.pydata.org/)

---

## ❓ FAQ

**Q: Can I use my own dataset?**
A: Yes! Upload any CSV with numeric columns.

**Q: What's the maximum dataset size?**
A: Tested with 10,000+ rows. Performance depends on your computer.

**Q: Can I change the number of features?**
A: Yes, select any numeric columns during feature selection.

**Q: How do I deploy this?**
A: See DEPLOYMENT section below.

**Q: Is this production-ready?**
A: Yes, with proper deployment setup (Docker, reverse proxy, etc.).

---

## 🚀 Deployment

### Docker Deployment (Quick)

```bash
# Build and run all services
docker-compose up --build
```

Access application at: `http://localhost`

### Manual Deployment

**Backend (Linux/Ubuntu)**:

```bash
# Install Python
sudo apt-get install python3.10 python3.10-venv

# Clone and setup
git clone <repo>
cd backend
python3.10 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# Run with Gunicorn
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app.main:app
```

**Frontend (Linux/Ubuntu)**:

```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone and setup
git clone <repo>
cd frontend
npm install
npm run build

# Serve with Nginx (see nginx.conf)
```

---

## 📄 License

This project is provided as-is for educational purposes.

---

## 👨‍💻 Author

Full-stack implementation of K-Means Customer Segmentation application.

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Location**: `d:\TTNT\project`

---

## 🎉 Summary

You now have a complete, production-ready K-Means clustering application with:

-   ✅ Full-featured backend API
-   ✅ Interactive React frontend
-   ✅ Real-time visualization
-   ✅ Comprehensive documentation
-   ✅ Easy setup scripts
-   ✅ Sample data
-   ✅ Professional UI/UX

**Next Steps**:

1. Run `setup.bat` or `setup.sh`
2. Open browser to `http://localhost:5173`
3. Upload sample data
4. Start clustering!

**Happy clustering! 🎊**

---

_For quick start, see the Quick Start section above. For detailed setup, follow the Setup Guide. For API details, see API Documentation section._
