import React, { useState, useCallback } from "react";
import {
    Box,
    Paper,
    Stack,
    Container,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Snackbar,
    Alert,
    Button,
} from "@mui/material";
import UndoIcon from "@mui/icons-material/Undo";
import RedoIcon from "@mui/icons-material/Redo";
import VisualizeCanvasD3 from "../components/VisualizeCanvasD3";
import ControlPanel from "../components/ControlPanel";
import { PRIMARY_COLOR } from "../theme";

const Visualize = () => {
    const [k, setK] = useState(3);
    const [points, setPoints] = useState([]);
    const [centroids, setCentroids] = useState([]);
    const [labels, setLabels] = useState([]);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [selectedPoints, setSelectedPoints] = useState(new Set());
    const [isRunning, setIsRunning] = useState(false);
    const [showConnections, setShowConnections] = useState(false);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });

    // Helper function to get previous state
    const getPreviousState = () => {
        if (historyIndex > 0 && history[historyIndex - 1]) {
            return history[historyIndex - 1];
        }
        return null;
    };

    // Undo/Redo functions
    const saveToHistory = (newPoints, newCentroids, newLabels) => {
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push({
            points: newPoints,
            centroids: newCentroids,
            labels: newLabels,
        });
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setPoints(history[newIndex].points);
            setCentroids(history[newIndex].centroids);
            setLabels(history[newIndex].labels);
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setPoints(history[newIndex].points);
            setCentroids(history[newIndex].centroids);
            setLabels(history[newIndex].labels);
        }
    };

    // Initialize centroids when K changes
    const handleKChange = (newK) => {
        setK(newK);

        if (newK > centroids.length) {
            // Add new centroids
            const newCentroids = [...centroids];
            for (let i = centroids.length; i < newK; i++) {
                newCentroids.push({
                    x: Math.random() * 80 + 10,
                    y: Math.random() * 80 + 10,
                });
            }
            setCentroids(newCentroids);
        } else {
            // Remove centroids
            setCentroids(centroids.slice(0, newK));
        }
    };

    const generatePoints = () => {
        const newPoints = [];
        for (let i = 0; i < 100; i++) {
            newPoints.push({
                x: Math.random() * 100,
                y: Math.random() * 100,
            });
        }
        const updatedPoints = [...points, ...newPoints];
        const updatedLabels = [...labels, ...new Array(100).fill(0)];
        setPoints(updatedPoints);
        setLabels(updatedLabels);
        saveToHistory(updatedPoints, centroids, updatedLabels);
        setSnackbar({
            open: true,
            message: "Thêm 100 điểm ngẫu nhiên thành công",
            severity: "success",
        });
    };

    const randomizePoints = () => {
        if (points.length === 0) {
            setSnackbar({
                open: true,
                message: "Chưa có điểm để xáo trộn",
                severity: "warning",
            });
            return;
        }

        const randomizedPoints = points.map(() => ({
            x: Math.random() * 100,
            y: Math.random() * 100,
        }));

        setPoints(randomizedPoints);
        setLabels(new Array(points.length).fill(0));
        saveToHistory(
            randomizedPoints,
            centroids,
            new Array(points.length).fill(0)
        );
        setSnackbar({
            open: true,
            message: "Xáo trộn vị trí điểm thành công",
            severity: "success",
        });
    };

    const handleAddPoint = (point) => {
        const newPoints = [...points, point];
        const newLabels = [...labels, 0]; // Mặc định là cụm 0
        setPoints(newPoints);
        setLabels(newLabels);
        saveToHistory(newPoints, centroids, newLabels);
    };

    const handleAddCentroid = (centroid) => {
        if (centroids.length < 10) {
            const newCentroids = [...centroids, centroid];
            setCentroids(newCentroids);
            setK(newCentroids.length);
            saveToHistory(points, newCentroids, labels);
        } else {
            setSnackbar({
                open: true,
                message: "Tối đa 10 cụm",
                severity: "warning",
            });
        }
    };

    const handleClear = () => {
        setPoints([]);
        setCentroids([]);
        setLabels([]);
        setSelectedPoints(new Set());
        setShowConnections(false);
    };

    const deleteSelected = () => {
        if (selectedPoints.size === 0) {
            setSnackbar({
                open: true,
                message: "Chưa chọn điểm nào",
                severity: "warning",
            });
            return;
        }

        const newPoints = points.filter((_, idx) => !selectedPoints.has(idx));
        const newLabels = labels.filter((_, idx) => !selectedPoints.has(idx));
        setPoints(newPoints);
        setLabels(newLabels);
        setSelectedPoints(new Set());
        setSnackbar({
            open: true,
            message: `Xóa ${selectedPoints.size} điểm thành công`,
            severity: "success",
        });
    };

    const deleteAll = () => {
        setPoints([]);
        setLabels([]);
        setSelectedPoints(new Set());
        setSnackbar({
            open: true,
            message: "Xóa tất cả điểm thành công",
            severity: "success",
        });
    };

    const runKMeansStep = () => {
        setShowConnections(true);

        if (points.length === 0) {
            setSnackbar({
                open: true,
                message: "Chưa có điểm để phân cụm",
                severity: "warning",
            });
            return;
        }

        // Simplified K-Means step: assign closest centroid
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

        // Compute new centroids
        const newCentroids = centroids.map((_, idx) => {
            const clusterPoints = points.filter(
                (_, pIdx) => newLabels[pIdx] === idx
            );
            if (clusterPoints.length === 0) {
                return centroids[idx];
            }

            const avgX =
                clusterPoints.reduce((sum, p) => sum + p.x, 0) /
                clusterPoints.length;
            const avgY =
                clusterPoints.reduce((sum, p) => sum + p.y, 0) /
                clusterPoints.length;

            return { x: avgX, y: avgY };
        });

        setLabels(newLabels);
        setCentroids(newCentroids);
        setSnackbar({
            open: true,
            message: "Hoàn thành một lần lặp",
            severity: "success",
        });
    };

    const runKMeansFull = async () => {
        setShowConnections(true);

        if (points.length === 0) {
            setSnackbar({
                open: true,
                message: "Chưa có điểm để phân cụm",
                severity: "warning",
            });
            return;
        }

        setIsRunning(true);
        let currentLabels = new Array(points.length).fill(0);
        let currentCentroids = [...centroids];
        let converged = false;
        let iteration = 0;
        const maxIterations = 100;

        while (!converged && iteration < maxIterations) {
            // Assign points to nearest centroid
            const newLabels = points.map((point) => {
                let minDist = Infinity;
                let closestCentroid = 0;

                currentCentroids.forEach((centroid, idx) => {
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

            // Compute new centroids
            const newCentroids = currentCentroids.map((_, idx) => {
                const clusterPoints = points.filter(
                    (_, pIdx) => newLabels[pIdx] === idx
                );
                if (clusterPoints.length === 0) {
                    return currentCentroids[idx];
                }

                const avgX =
                    clusterPoints.reduce((sum, p) => sum + p.x, 0) /
                    clusterPoints.length;
                const avgY =
                    clusterPoints.reduce((sum, p) => sum + p.y, 0) /
                    clusterPoints.length;

                return { x: avgX, y: avgY };
            });

            // Check convergence
            let maxDelta = 0;
            newCentroids.forEach((newC, idx) => {
                const delta = Math.sqrt(
                    Math.pow(newC.x - currentCentroids[idx].x, 2) +
                        Math.pow(newC.y - currentCentroids[idx].y, 2)
                );
                maxDelta = Math.max(maxDelta, delta);
            });

            currentLabels = newLabels;
            currentCentroids = newCentroids;
            iteration++;

            if (maxDelta < 0.1) {
                converged = true;
            }

            // Update visualization
            setLabels([...currentLabels]);
            setCentroids([...currentCentroids]);

            // Small delay for visualization
            await new Promise((resolve) => setTimeout(resolve, 100));
        }

        setIsRunning(false);
        setSnackbar({
            open: true,
            message: `Hội tụ sau ${iteration} lần lặp`,
            severity: "success",
        });
    };

    const resetCentroids = () => {
        // Reset labels to initial state (all 0) without changing points or centroids
        const resetLabels = new Array(points.length).fill(0);
        setLabels(resetLabels);
        setHistoryIndex(0);
        saveToHistory(points, centroids, resetLabels);
        setShowConnections(false);
        setSnackbar({
            open: true,
            message: "Reset về trạng thái ban đầu - cụm chưa phân",
            severity: "success",
        });
    };

    const exportData = () => {
        if (points.length === 0) {
            setSnackbar({
                open: true,
                message: "Chưa có dữ liệu để xuất",
                severity: "warning",
            });
            return;
        }

        const csvContent = [
            ["X", "Y", "Cluster"],
            ...points.map((p, idx) => [
                p.x.toFixed(2),
                p.y.toFixed(2),
                labels[idx] || 0,
            ]),
        ]
            .map((row) => row.join(","))
            .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "visualization_data.csv");
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);

        setSnackbar({
            open: true,
            message: "Xuất dữ liệu thành công",
            severity: "success",
        });
    };

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Box sx={{ mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                    Trực Quan Hóa K-Means Tương Tác
                </Typography>
            </Box>

            {/* Main Layout: 7-3 split */}
            <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                {/* Canvas Area (7 parts) */}
                <Box sx={{ flex: 7 }}>
                    <VisualizeCanvasD3
                        points={points}
                        centroids={centroids}
                        labels={labels}
                        onAddPoint={handleAddPoint}
                        onAddCentroid={handleAddCentroid}
                        onClear={handleClear}
                        showConnections={showConnections}
                        width={1000}
                        height={600}
                    />
                </Box>

                {/* Control Panel (3 parts) */}
                <Box sx={{ flex: 3 }}>
                    <Stack spacing={1} sx={{ mb: 2 }}>
                        <Button
                            variant="outlined"
                            startIcon={<UndoIcon />}
                            onClick={handleUndo}
                            disabled={historyIndex <= 0}
                            fullWidth
                        >
                            Hoàn Tác
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<RedoIcon />}
                            onClick={handleRedo}
                            disabled={historyIndex >= history.length - 1}
                            fullWidth
                        >
                            Làm Lại
                        </Button>
                    </Stack>

                    <ControlPanel
                        k={k}
                        onKChange={handleKChange}
                        onGeneratePoints={generatePoints}
                        onRandomizePoints={randomizePoints}
                        onDeleteSelected={deleteSelected}
                        onDeleteAll={deleteAll}
                        onRunStep={runKMeansStep}
                        onRunFull={runKMeansFull}
                        onExport={exportData}
                        isRunning={isRunning}
                    />
                </Box>
            </Stack>

            {/* Details Section Below */}
            <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                {/* Data Table */}
                <Box sx={{ flex: 1 }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Chi Tiết Điểm Dữ Liệu
                        </Typography>

                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow
                                        sx={{ backgroundColor: "#2196F3" }}
                                    >
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Point Index
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            X
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Y
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Cluster
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Previous X
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Previous Y
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                color: "#fff",
                                                fontWeight: 600,
                                            }}
                                        >
                                            Previous Cluster
                                        </TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {points.slice(0, 20).map((point, idx) => {
                                        const prevState = getPreviousState();
                                        const prevPoint = prevState
                                            ? prevState.points[idx]
                                            : null;
                                        const prevLabel = prevState
                                            ? prevState.labels[idx]
                                            : null;

                                        return (
                                            <TableRow key={idx} hover>
                                                <TableCell>{idx}</TableCell>
                                                <TableCell>
                                                    {point.x.toFixed(2)}
                                                </TableCell>
                                                <TableCell>
                                                    {point.y.toFixed(2)}
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        color: PRIMARY_COLOR,
                                                        fontWeight: 500,
                                                    }}
                                                >
                                                    {labels[idx] ?? "N/A"}
                                                </TableCell>
                                                <TableCell
                                                    sx={{ color: "#AAA" }}
                                                >
                                                    {prevPoint
                                                        ? prevPoint.x.toFixed(2)
                                                        : "-"}
                                                </TableCell>
                                                <TableCell
                                                    sx={{ color: "#AAA" }}
                                                >
                                                    {prevPoint
                                                        ? prevPoint.y.toFixed(2)
                                                        : "-"}
                                                </TableCell>
                                                <TableCell
                                                    sx={{ color: "#AAA" }}
                                                >
                                                    {prevLabel !== null &&
                                                    prevLabel !== undefined
                                                        ? prevLabel
                                                        : "-"}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>

                        {points.length > 20 && (
                            <Typography
                                variant="caption"
                                sx={{ mt: 1, color: "#999" }}
                            >
                                Hiển Thị 20 của {points.length} điểm
                            </Typography>
                        )}
                    </Paper>
                </Box>

                {/* Centroid Info */}
                <Box sx={{ flex: 1 }}>
                    <Paper sx={{ p: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Thông Tin Tâm Cụm
                        </Typography>

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns:
                                    "repeat(auto-fill, minmax(200px, 1fr))",
                                gap: 2,
                            }}
                        >
                            {centroids.map((centroid, idx) => {
                                const clusterSize = labels.filter(
                                    (l) => l === idx
                                ).length;
                                const prevState = getPreviousState();
                                const prevCentroid = prevState
                                    ? prevState.centroids[idx]
                                    : null;
                                const prevClusterSize = prevState
                                    ? prevState.labels.filter((l) => l === idx)
                                          .length
                                    : 0;

                                return (
                                    <Paper
                                        key={idx}
                                        sx={{ p: 2, backgroundColor: "#222" }}
                                    >
                                        <Typography
                                            variant="body2"
                                            sx={{ fontWeight: 600, mb: 1 }}
                                        >
                                            Tâm Cụm {idx}
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: "#999",
                                                display: "block",
                                            }}
                                        >
                                            X: {centroid.x.toFixed(2)}
                                            {prevCentroid
                                                ? ` (Trước: ${prevCentroid.x.toFixed(
                                                      2
                                                  )})`
                                                : ""}
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: "#999",
                                                display: "block",
                                            }}
                                        >
                                            Y: {centroid.y.toFixed(2)}
                                            {prevCentroid
                                                ? ` (Trước: ${prevCentroid.y.toFixed(
                                                      2
                                                  )})`
                                                : ""}
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: "#4CAF50",
                                                display: "block",
                                                mt: 1,
                                            }}
                                        >
                                            Điểm: {clusterSize}
                                            {prevState
                                                ? ` (Trước: ${prevClusterSize})`
                                                : ""}
                                        </Typography>
                                    </Paper>
                                );
                            })}
                        </Box>
                    </Paper>
                </Box>
            </Stack>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            >
                <Alert
                    severity={snackbar.severity}
                    onClose={() => setSnackbar({ ...snackbar, open: false })}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default Visualize;
