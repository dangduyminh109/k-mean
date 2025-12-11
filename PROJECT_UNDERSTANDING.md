# K-Means Customer Segmentation - Project Understanding Guide

> Hướng dẫn chi tiết để hiểu toàn bộ cấu trúc và hoạt động của project

---

## 📚 Mục Lục

1. [Tổng Quan Project](#tổng-quan-project)
2. [Cấu Trúc Thư Mục](#cấu-trúc-thư-mục)
3. [Backend - FastAPI](#backend---fastapi)
4. [Frontend - React](#frontend---react)
5. [Luồng Dữ Liệu](#luồng-dữ-liệu)
6. [Cách Hoạt Động](#cách-hoạt-động)
7. [Công Nghệ Chính](#công-nghệ-chính)

---

## 🎯 Tổng Quan Project

### Mục Đích

Ứng dụng web phân cụm khách hàng bằng thuật toán K-Means với giao diện tương tác.

### Quy Trình Làm Việc

```
Người dùng Upload CSV
    ↓
Backend parse CSV (detect encoding, delimiter)
    ↓
Frontend hiển thị dữ liệu
    ↓
Người dùng chọn features và K
    ↓
Backend chạy K-Means
    ↓
Frontend visualize kết quả
    ↓
Người dùng export CSV
```

---

## 📁 Cấu Trúc Thư Mục

```
d:\TTNT\project/
│
├── backend/                          # 🔧 FastAPI Server
│   ├── app/
│   │   ├── __init__.py              # Package init
│   │   ├── main.py                  # Entry point, FastAPI app setup
│   │   ├── schemas.py               # Pydantic models (input/output)
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   └── routes.py            # ⭐ API endpoints (5 routes)
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   └── kmeans_service.py    # ⭐ K-Means logic
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── csv_parser.py        # CSV parsing + encoding detection
│   │       └── feature_encoder.py   # Feature normalization
│   ├── requirements.txt             # Python dependencies
│   ├── run_server.py                # Server runner
│   └── start.py                     # Alternative starter
│
├── frontend/                         # ⚛️ React Application
│   ├── src/
│   │   ├── components/              # Reusable components
│   │   │   ├── Header.jsx           # App header + navigation
│   │   │   ├── UploadPanel.jsx      # CSV upload interface
│   │   │   ├── ControlPanel.jsx     # K-Means controls
│   │   │   ├── VisualizeCanvasD3.jsx # ⭐ Canvas visualization (D3.js)
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── Visualize.jsx        # ⭐ Main visualization page
│   │   │   └── Workspace.jsx        # Data upload & analysis page
│   │   ├── services/
│   │   │   └── api.js               # API client (axios)
│   │   ├── theme.js                 # MUI theme + colors
│   │   ├── App.jsx                  # Main app router
│   │   ├── index.jsx                # React entry point
│   │   └── index.css                # Global styles
│   ├── public/
│   ├── package.json                 # NPM dependencies
│   ├── vite.config.js               # Vite build config
│   └── index.html
│
├── data/
│   └── Mall_Customers.csv           # 📊 Sample dataset (200 records)
│
├── DOCUMENTATION.md                 # 📖 Main documentation
├── setup.bat                         # 🚀 Setup script (Windows)
├── setup.sh                          # 🚀 Setup script (Linux/macOS)
├── .gitignore                        # Git ignore patterns
└── .env.example                      # Environment template
```

---

## 🔧 Backend - FastAPI

### Tệp Chính: `backend/app/main.py`

```python
# Entry point - khởi tạo FastAPI app
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import routes

app = FastAPI(title="K-Means API")

# CORS - cho phép frontend gọi API
app.add_middleware(CORSMiddleware, ...)

# Include routes
app.include_router(routes.router)
```

**Điều gì xảy ra:**

-   Tạo FastAPI app
-   Cấu hình CORS (cho phép localhost:5173 gọi API)
-   Mount các endpoints từ `routes.py`

### Tệp Chính: `backend/app/api/routes.py`

**5 API Endpoints:**

#### 1️⃣ POST `/api/upload` - Upload CSV

```python
@router.post("/api/upload")
async def upload_file(file: UploadFile):
    # Đọc file
    content = await file.read()

    # Auto-detect encoding (UTF-8, Latin-1, etc)
    df = csv_parser.parse_csv(content)

    # Trả về metadata
    return {
        "shape": df.shape,
        "columns": df.columns.tolist(),
        "numeric_columns": numeric_cols,
        "data": df.to_dict('records')
    }
```

**Làm gì:** Nhận file CSV, detect encoding, parse, trả về data.

#### 2️⃣ POST `/api/elbow` - Elbow Method

```python
@router.post("/api/elbow")
async def compute_elbow(request: ElbowRequest):
    # Lấy features + standardize
    X = df[request.features].values
    X_scaled = StandardScaler().fit_transform(X)

    # Chạy K-Means với K=1 đến 10
    inertias = []
    silhouettes = []
    for k in range(1, 11):
        kmeans = KMeans(n_clusters=k, random_state=42)
        kmeans.fit(X_scaled)
        inertias.append(kmeans.inertia_)
        silhouettes.append(silhouette_score(X_scaled, kmeans.labels_))

    return {"k_values": range(1,11), "inertias": inertias, "silhouettes": silhouettes}
```

**Làm gì:** Tính inertia và silhouette score cho K=1-10, giúp tìm optimal K.

#### 3️⃣ POST `/api/run` - Run K-Means

```python
@router.post("/api/run")
async def run_kmeans(request: KMeansRequest):
    # Chuẩn bị dữ liệu
    X = df[request.features].values
    X_scaled = StandardScaler().fit_transform(X)

    # Chạy K-Means
    kmeans = KMeans(
        n_clusters=request.k,
        init=request.init,  # "k-means++" hoặc "random"
        max_iter=request.max_iter,
        n_init=request.n_init,
        random_state=request.random_state
    )

    labels = kmeans.fit_predict(X_scaled)

    return {
        "labels": labels.tolist(),
        "centroids": kmeans.cluster_centers_.tolist(),
        "inertia": float(kmeans.inertia_),
        "iterations": kmeans.n_iter_,
        "cluster_sizes": [len(labels[labels==i]) for i in range(request.k)]
    }
```

**Làm gì:** Chạy K-Means, trả về labels, centroids, inertia.

#### 4️⃣ POST `/api/export` - Export Results

```python
@router.post("/api/export")
async def export_data(format: str = "csv"):
    # Thêm cluster labels vào original dataframe
    df['Cluster'] = labels

    # Export CSV
    csv_data = df.to_csv(index=False)
    return StreamingResponse(...)
```

**Làm ghi:** Export clustered data thành CSV.

#### 5️⃣ GET `/api/health` - Health Check

```python
@router.get("/api/health")
async def health():
    return {"status": "OK"}
```

**Làm gì:** Kiểm tra backend có chạy không.

### Tệp Chính: `backend/app/services/kmeans_service.py`

**Xử lý K-Means logic:**

```python
class KMeansService:
    @staticmethod
    def fit_kmeans(data, k, **kwargs):
        # Standardize
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(data)

        # Fit K-Means
        kmeans = KMeans(n_clusters=k, **kwargs)
        labels = kmeans.fit_predict(X_scaled)

        return {
            "kmeans": kmeans,
            "scaler": scaler,
            "labels": labels,
            "centroids": kmeans.cluster_centers_
        }
```

### Tệp Chính: `backend/app/utils/csv_parser.py`

**Parse CSV với encoding detection:**

```python
def parse_csv(file_content):
    # Detect encoding
    detected = chardet.detect(file_content)
    encoding = detected['encoding']

    # Try different delimiters
    for delimiter in [',', ';', '\t', '|']:
        try:
            df = pd.read_csv(
                BytesIO(file_content),
                encoding=encoding,
                delimiter=delimiter
            )
            if len(df.columns) > 1:
                return df
        except:
            continue

    raise ValueError("Could not parse CSV")
```

**Làm gì:** Auto-detect encoding (UTF-8, Latin-1, CP1252, etc) và delimiter.

---

## ⚛️ Frontend - React

### Tệp Chính: `frontend/src/App.jsx`

**Router setup:**

```jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Visualize from "./pages/Visualize";

function App() {
    return (
        <Router>
            <Header />
            <Routes>
                <Route path="/" element={<Visualize />} />
            </Routes>
        </Router>
    );
}

export default App;
```

**Làm gì:** Setup router, render Header + page.

### Tệp Chính: `frontend/src/pages/Visualize.jsx`

**Main visualization page - 725 lines:**

```jsx
const Visualize = () => {
    // State management
    const [k, setK] = useState(3);
    const [points, setPoints] = useState([]);
    const [centroids, setCentroids] = useState([]);
    const [labels, setLabels] = useState([]);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [showConnections, setShowConnections] = useState(false);

    // Hàm add point
    const handleAddPoint = (point) => {
        setPoints([...points, point]);
        saveToHistory([...points, point], centroids, labels);
    };

    // Hàm add centroid
    const handleAddCentroid = (centroid) => {
        setCentroids([...centroids, centroid]);
        setK(k + 1);
    };

    // Hàm chạy 1 bước K-Means
    const runKMeansStep = () => {
        setShowConnections(true);

        const newLabels = points.map((point) => {
            let minDist = Infinity;
            let closestCentroid = 0;

            centroids.forEach((centroid, idx) => {
                const dist = Math.sqrt(
                    Math.pow(point.x - centroid.x, 2) +
                        Math.pow(point.y - centroid.y, 2)
                );
                if (dist < minDist) {
                    minDist = dist;
                    closestCentroid = idx;
                }
            });

            return closestCentroid;
        });

        // Update centroids
        const newCentroids = centroids.map((_, idx) => {
            const assignedPoints = points.filter(
                (_, pi) => newLabels[pi] === idx
            );
            if (assignedPoints.length === 0) return centroids[idx];

            return {
                x:
                    assignedPoints.reduce((sum, p) => sum + p.x, 0) /
                    assignedPoints.length,
                y:
                    assignedPoints.reduce((sum, p) => sum + p.y, 0) /
                    assignedPoints.length,
            };
        });

        setLabels(newLabels);
        setCentroids(newCentroids);
        saveToHistory(points, newCentroids, newLabels);
    };

    // Hàm reset
    const resetCentroids = () => {
        const resetLabels = new Array(points.length).fill(0);
        setLabels(resetLabels);
        setShowConnections(false);
        saveToHistory(points, centroids, resetLabels);
    };

    return (
        <Container>
            {/* Canvas visualization */}
            <VisualizeCanvasD3
                points={points}
                centroids={centroids}
                labels={labels}
                showConnections={showConnections}
            />

            {/* Control panel */}
            <ControlPanel onRunStep={runKMeansStep} onRunFull={runKMeansFull} />

            {/* Tables */}
            <Table>
                {/* Chi Tiết Điểm - Point details */}
                {/* Thông Tin Tâm Cụm - Centroid info */}
            </Table>
        </Container>
    );
};
```

**Làm gì:**

-   State: points, centroids, labels, history
-   Functions: add point/centroid, run K-Means, reset
-   UI: Canvas + controls + tables

### Tệp Chính: `frontend/src/components/VisualizeCanvasD3.jsx`

**Canvas visualization using D3.js:**

```jsx
const VisualizeCanvasD3 = ({ points, centroids, labels, showConnections }) => {
    const svgRef = useRef();

    useEffect(() => {
        if (!svgRef.current) return;

        // Setup D3
        const svg = d3.select(svgRef.current);

        // Draw grid
        svg.append("g").call(d3.axisLeft(yScale));

        // Draw connection lines (chỉ nếu showConnections = true)
        if (showConnections) {
            points.forEach((point) => {
                const centroid = centroids[labels[point]];
                svg.append("line")
                    .attr("x1", xScale(point.x))
                    .attr("y1", yScale(point.y))
                    .attr("x2", xScale(centroid.x))
                    .attr("y2", yScale(centroid.y))
                    .style("stroke", colorScale(point.cluster));
            });
        }

        // Draw points
        svg.selectAll(".point")
            .data(points)
            .enter()
            .append("circle")
            .attr("cx", (d) => xScale(d.x))
            .attr("cy", (d) => yScale(d.y))
            .attr("r", 4)
            .style("fill", (d, i) => colorScale(labels[i]));

        // Draw centroids
        svg.selectAll(".centroid")
            .data(centroids)
            .enter()
            .append("polygon")
            .attr("points", "0,-8 8,8 -8,8")
            .style("fill", (d, i) => colorScale(i));
    }, [points, centroids, labels, showConnections]);

    return <svg ref={svgRef} width={1000} height={600} />;
};
```

**Làm gì:**

-   Vẽ grid
-   Vẽ connection lines (nếu showConnections = true)
-   Vẽ points (circles)
-   Vẽ centroids (triangles)

### Tệp Chính: `frontend/src/components/ControlPanel.jsx`

**Controls for K-Means:**

```jsx
const ControlPanel = ({
    k,
    onKChange,
    onGeneratePoints,
    onRunStep,
    onRunFull,
    onDeleteAll,
    isRunning = false,
}) => {
    return (
        <Paper>
            {/* K slider */}
            <Slider
                min={1}
                max={10}
                value={k}
                onChange={(e, v) => onKChange(v)}
            />

            {/* Buttons */}
            <Button onClick={onGeneratePoints}>Generate 100 Points</Button>
            <Button onClick={onRunStep} disabled={isRunning}>
                Chạy 1 Bước
            </Button>
            <Button onClick={onRunFull} disabled={isRunning}>
                Chạy Toàn Bộ
            </Button>
            <Button onClick={onDeleteAll} disabled={isRunning}>
                Xóa
            </Button>
        </Paper>
    );
};
```

**Làm gì:** Cung cấp controls để người dùng tương tác.

---

## 📊 Luồng Dữ Liệu

### Scenario 1: Upload CSV → Run K-Means (Workspace)

```
User Upload CSV (Workspace)
  ↓
Frontend: UploadPanel gọi POST /api/upload
  ↓
Backend: routes.py → csv_parser.parse_csv()
  → Auto-detect encoding
  → Parse CSV
  → Return columns + numeric_columns + data
  ↓
Frontend: Display columns, user select features
  ↓
User clicks "Run K-Means"
  ↓
Frontend: ControlPanel gọi POST /api/run
  ↓
Backend: routes.py → kmeans_service.fit_kmeans()
  → StandardScaler fit_transform
  → KMeans fit_predict
  → Calculate silhouette, inertia
  → Return labels, centroids, stats
  ↓
Frontend: Visualize.jsx
  → Display PCA scatter plot (Recharts)
  → Display cluster statistics (Tables)
  → Display cluster sizes (Bar chart)
  ↓
User clicks "Export"
  ↓
Frontend: POST /api/export
  ↓
Backend: Create CSV with cluster labels
  ↓
User downloads CSV
```

### Scenario 2: Interactive Canvas → Run K-Means (Visualize)

```
User creates points + centroids on canvas
  ↓
Frontend: VisualizeCanvasD3
  → onClick event
  → Add point or centroid
  → Update state (points, centroids)
  → Render D3 canvas
  ↓
User clicks "Chạy 1 Bước"
  ↓
Frontend: Visualize.jsx → runKMeansStep()
  → For each point:
    - Calculate distance to all centroids
    - Find closest centroid
    - Assign to closest
  → Update centroids (mean of assigned points)
  → Save to history
  → Render canvas with connections
  ↓
User sees:
  - Points colored by cluster
  - Connection lines from points to centroids
  - Centroid positions updated
  - Tables showing point details + centroid info
  ↓
User can:
  - Undo (quay lại state trước)
  - Redo (restore state)
  - Reset (quay về trạng thái trước chạy)
  - Continue clicking "Chạy 1 Bước" để thấy từng iteration
```

---

## 🔄 Cách Hoạt Động

### K-Means Algorithm (Step-by-Step)

```
1. INITIALIZE
   - Select K random centroids
   - OR use K-means++ (smart initialization)

2. ASSIGN
   - For each point:
     - Calculate distance to all centroids
     - Assign to nearest centroid
   - Result: New labels

3. UPDATE
   - For each centroid:
     - Calculate mean of all assigned points
     - Move centroid to mean
   - Result: New centroids

4. REPEAT
   - If centroids changed significantly:
     - Go back to step 2
   - Else:
     - Converged! Stop.
```

### Code Implementation

```python
# Backend - main.py
kmeans = KMeans(n_clusters=k, init='k-means++', max_iter=300)
labels = kmeans.fit_predict(X_scaled)

# Frontend - Visualize.jsx (manual step)
const runKMeansStep = () => {
  // STEP 1: ASSIGN
  const newLabels = points.map((point) => {
    let minDist = Infinity;
    let closestCentroid = 0;
    centroids.forEach((centroid, idx) => {
      const dist = distance(point, centroid);
      if (dist < minDist) {
        minDist = dist;
        closestCentroid = idx;
      }
    });
    return closestCentroid;
  });

  // STEP 2: UPDATE
  const newCentroids = centroids.map((_, idx) => {
    const assigned = points.filter((_, pi) => newLabels[pi] === idx);
    return {
      x: mean(assigned.map(p => p.x)),
      y: mean(assigned.map(p => p.y))
    };
  });

  setLabels(newLabels);
  setCentroids(newCentroids);
};
```

### State Management (React)

**Visualize.jsx:**

-   `points`: Mảng points {x, y}
-   `centroids`: Mảng centroids {x, y}
-   `labels`: Mảng chỉ số centroid gần nhất
-   `history`: Stack states cho undo/redo
-   `historyIndex`: Vị trí trong history
-   `showConnections`: Hiển thị connection lines

**Update flow:**

```
User action (click button)
  ↓
Event handler (runKMeansStep)
  ↓
Update state (setLabels, setCentroids)
  ↓
React re-render
  ↓
VisualizeCanvasD3 re-render (D3 updates)
  ↓
Tables re-render (new data)
```

---

## 🛠️ Công Nghệ Chính

### Backend Stack

| Công Nghệ        | Dùng Để                 | Vị Trí            |
| ---------------- | ----------------------- | ----------------- |
| **FastAPI**      | Web framework           | main.py           |
| **Pandas**       | Data manipulation       | csv_parser.py     |
| **Scikit-learn** | K-Means, StandardScaler | kmeans_service.py |
| **NumPy**        | Numerical computing     | Services          |
| **Pydantic**     | Data validation         | schemas.py        |
| **Uvicorn**      | ASGI server             | run_server.py     |

### Frontend Stack

| Công Nghệ        | Dùng Để              | Vị Trí                |
| ---------------- | -------------------- | --------------------- |
| **React 18**     | UI library           | src/                  |
| **Material-UI**  | Component library    | components/           |
| **D3.js**        | Canvas visualization | VisualizeCanvasD3.jsx |
| **Recharts**     | Charts               | Workspace page        |
| **React Router** | Navigation           | App.jsx               |
| **Axios**        | API calls            | services/api.js       |
| **Vite**         | Build tool           | vite.config.js        |

---

## 🎨 UI/UX Design

### Color Scheme

```
Primary Color: #2196F3 (Blue)
  - Buttons, highlights, selected state

Background: #121212 (Dark)
  - Main background

Paper: #1E1E1E (Dark Gray)
  - Cards, panels

Disabled: #424242 (Gray)
  - Disabled buttons

Success: #4CAF50 (Green)
  - Success messages

Error: #F44336 (Red)
  - Errors
```

### Layout

**Visualize page:**

```
┌─────────────────────────────────────────────────┐
│               Header                            │
├──────────────────────────┬─────────────────────┤
│                          │                     │
│   Canvas (D3.js)         │  Control Panel      │
│   1000x600               │  - K slider         │
│   - Points (circles)     │  - Generate points  │
│   - Centroids (triangles)│  - Run buttons      │
│   - Connections (lines)  │  - Delete buttons   │
│                          │                     │
├──────────────────────────┴─────────────────────┤
│  Chi Tiết Điểm (Point table)                   │
│  - Point Index, X, Y, Cluster                  │
│  - Previous X, Y, Cluster (comparison)         │
├────────────────────────────────────────────────┤
│  Thông Tin Tâm Cụm (Centroid cards)            │
│  - X, Y coordinates                            │
│  - Previous coordinates (comparison)           │
│  - Point count                                 │
└────────────────────────────────────────────────┘
```

---

## 📝 Flow Sơ Đồ

### Upload CSV → Elbow Method → K-Means → Export

```mermaid
graph TD
    A["User Upload CSV"] --> B["Backend parse CSV"]
    B --> C["Frontend display columns"]
    C --> D["User select features"]
    D --> E["User click Elbow Method"]
    E --> F["Backend compute elbow"]
    F --> G["Frontend plot inertia chart"]
    G --> H["User choose optimal K"]
    H --> I["User click Run K-Means"]
    I --> J["Backend run K-Means"]
    J --> K["Frontend visualize"]
    K --> L["User click Export"]
    L --> M["Backend create CSV"]
    M --> N["User download CSV"]
```

---

## 💡 Key Concepts

### 1. Encoding Detection (CSV Parser)

```python
detected = chardet.detect(file_content)
encoding = detected['encoding']  # UTF-8, Latin-1, CP1252, etc
df = pd.read_csv(BytesIO(file_content), encoding=encoding)
```

**Tại sao:** Người dùng có thể upload CSV từ Excel (Windows), Google Sheets (UTF-8), v.v.

### 2. Standardization

```python
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
# Kết quả: mean=0, std=1 cho mỗi feature
```

**Tại sao:** K-Means nhạy cảm với scale. Age (0-100) vs Income (0-1000000) sẽ có độ ảnh hưởng khác nhau.

### 3. K-Means++ Initialization

```python
kmeans = KMeans(init='k-means++')  # Smart init
# vs
kmeans = KMeans(init='random')  # Random init
```

**Tại sao:** K-means++ giảm số iterations cần thiết, tìm solution tốt hơn.

### 4. Silhouette Score

```python
score = silhouette_score(X, labels)  # Range: -1 to 1
# 0.5+: Good clustering
# 0-0.5: Okay
# <0: Bad
```

**Tại sao:** Đo độ tốt của clustering (cluster liền kề hay tách rời).

### 5. History + Undo/Redo

```javascript
const [history, setHistory] = useState([]);
const [historyIndex, setHistoryIndex] = useState(-1);

const saveToHistory = (points, centroids, labels) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ points, centroids, labels });
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
};

const handleUndo = () => {
    if (historyIndex > 0) {
        setHistoryIndex(historyIndex - 1);
        // Restore state từ history[historyIndex - 1]
    }
};
```

**Tại sao:** Cho phép người dùng undo/redo từng bước K-Means.

---

## 🎓 Học Thêm

### Backend

1. Đọc `backend/app/api/routes.py` - Hiểu từng endpoint
2. Đọc `backend/app/services/kmeans_service.py` - Hiểu K-Means logic
3. Đọc `backend/app/utils/csv_parser.py` - Hiểu CSV parsing

### Frontend

1. Đọc `frontend/src/pages/Visualize.jsx` - Main logic
2. Đọc `frontend/src/components/VisualizeCanvasD3.jsx` - D3 visualization
3. Đọc `frontend/src/components/ControlPanel.jsx` - UI controls

### Full Picture

1. Chạy project locally
2. Upload `data/Mall_Customers.csv`
3. Chạy K-Means step-by-step trên Visualize page
4. Xem thay đổi trên canvas + tables
5. Đọc code để hiểu điều gì đang xảy ra

---

## ✅ Checklist Hiểu Project

-   [ ] Hiểu cấu trúc thư mục
-   [ ] Biết 5 API endpoints làm gì
-   [ ] Hiểu CSV parser auto-detect encoding
-   [ ] Biết K-Means algorithm hoạt động
-   [ ] Hiểu D3.js canvas visualization
-   [ ] Biết undo/redo history hoạt động
-   [ ] Chạy project locally
-   [ ] Upload CSV và chạy K-Means
-   [ ] Xem code + hiểu logic
-   [ ] Thử modify code + thấy kết quả thay đổi

---

## 🎉 Kết Luận

Project này là một ứng dụng full-stack hoàn chỉnh:

**Backend:**

-   FastAPI + Pandas + Scikit-learn
-   5 endpoints xử lý upload, elbow, K-Means, export, health
-   Auto-detect encoding, feature scaling

**Frontend:**

-   React + Material-UI + D3.js
-   2 pages: Visualize (interactive) + Workspace (upload)
-   Real-time visualization, tables, charts
-   Undo/Redo history

**Key Features:**

-   Interactive canvas (click to add points/centroids)
-   Step-by-step K-Means visualization
-   Connection lines from points to centroids
-   Compare current vs previous state
-   Export clustered data

**Technologies:**

-   Python 3.10+, FastAPI, Pandas, Scikit-learn
-   React 18, Material-UI 5, D3.js 7.9, Vite 4.5

Đây là một project tốt để học về:

-   Machine Learning (K-Means)
-   Backend API design
-   Frontend visualization
-   Full-stack development

**Happy learning! 🎊**
