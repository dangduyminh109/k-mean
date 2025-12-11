import React, { useState, useEffect } from "react";
import {
    Box,
    Paper,
    Button,
    Stack,
    Typography,
    Slider,
    CircularProgress,
    Alert,
    TextField,
    FormControlLabel,
    Checkbox,
    Card,
    CardContent,
    Grid,
    Chip,
    Avatar,
} from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import {
    ScatterChart,
    Scatter,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    BarChart,
    Bar,
    ResponsiveContainer,
} from "recharts";
import { clusteringAPI } from "../services/api";
import { PRIMARY_COLOR } from "../theme";
import ClusterVisualizationD3 from "./ClusterVisualizationD3";

const RunPanel = ({
    features,
    onRunComplete,
    standardize = true,
    onBeforeRun,
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [k, setK] = useState(3);
    const [results, setResults] = useState(null);

    const handleRunKMeans = async () => {
        if (!features || features.length === 0) {
            setError("Please select at least one feature");
            return;
        }

        if (k < 1) {
            setError("K must be >= 1");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            let params = {
                features,
                k,
                standardize,
                init: "k-means++",
                n_init: 10,
                max_iter: 300,
                random_state: 42,
            };

            if (onBeforeRun) {
                params = await onBeforeRun(params);
            }

            const response = await clusteringAPI.runKMeans(params);

            if (response.data.status === "success") {
                setResults(response.data.data);
                onRunComplete?.(response.data.data);
            }
        } catch (err) {
            setError(err.message || "Clustering failed");
        } finally {
            setLoading(false);
        }
    };

    const scatterData =
        results?.pca?.X_pca?.map((point, idx) => ({
            x: point[0],
            y: point[1],
            cluster: results.labels[idx],
        })) || [];

    const clusterSizes =
        results?.cluster_info?.map((c) => ({
            cluster: `C${c.cluster_id}`,
            size: c.size,
        })) || [];

    // =====================================================================
    // CẬP NHẬT: Sử dụng bảng màu chuẩn D3 (Category10)
    // Các màu này sẽ khớp với biểu đồ mặc định (Blue, Orange, Green, Red...)
    // =====================================================================
    const clusterColors = [
        "#1f77b4", // Blue (Cụm 0)
        "#ff7f0e", // Orange (Cụm 1)
        "#2ca02c", // Green (Cụm 2)
        "#d62728", // Red
        "#9467bd", // Purple
        "#8c564b", // Brown
        "#e377c2", // Pink
        "#7f7f7f", // Gray
        "#bcbd22", // Olive
        "#17becf", // Cyan
    ];

    return (
        <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
                <BarChartIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                Bước 3: Chạy K-Means
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Stack spacing={2}>
                <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Số Cụm (K)
                    </Typography>
                    <Slider
                        value={k}
                        onChange={(e, newValue) => setK(newValue)}
                        min={1}
                        max={10}
                        marks
                        valueLabelDisplay="on"
                        disabled={loading}
                    />
                </Box>

                <Button
                    variant="contained"
                    onClick={handleRunKMeans}
                    disabled={loading || !features || features.length === 0}
                    sx={{ backgroundColor: PRIMARY_COLOR }}
                    startIcon={
                        loading ? (
                            <CircularProgress size={20} />
                        ) : (
                            <PlayArrowIcon />
                        )
                    }
                >
                    {loading ? "Đang chạy..." : "Chạy K-Means"}
                </Button>

                {results && (
                    <Box>
                        <Alert
                            severity="success"
                            sx={{ mb: 2 }}
                            icon={<CheckCircleIcon />}
                        >
                            Phân cụm hoàn thành trong {results.n_iter} lần lặp.
                            Độ Quán Tính: {results.inertia?.toFixed(2)}
                        </Alert>

                        <Grid container spacing={2}>
                            {/* D3 Cluster Visualization */}
                            {results.pca && scatterData.length > 0 && (
                                <Grid item xs={12}>
                                    <Paper
                                        sx={{
                                            p: 2,
                                            bgcolor: "#1E1E1E",
                                            border: "1px solid #333",
                                        }}
                                    >
                                        <Typography
                                            variant="subtitle2"
                                            sx={{ mb: 2, textAlign: "center" }}
                                        >
                                            Trực Quan Hóa Cụm (PCA 2D)
                                        </Typography>

                                        {/* Component biểu đồ D3 */}
                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "center",
                                            }}
                                        >
                                            <ClusterVisualizationD3
                                                data={results.pca.X_pca.map(
                                                    (point, idx) => [
                                                        point[0],
                                                        point[1],
                                                        results.labels[idx],
                                                    ]
                                                )}
                                                centroids={
                                                    results.pca.centroids_pca ||
                                                    results.centroids
                                                }
                                                width={800}
                                                height={500}
                                            />
                                        </Box>

                                        {/* PHẦN CHÚ THÍCH (LEGEND) */}
                                        <Box
                                            sx={{
                                                mt: 3,
                                                pt: 2,
                                                borderTop: "1px solid #333",
                                            }}
                                        >
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    color: "#999",
                                                    display: "block",
                                                    mb: 1,
                                                    textAlign: "center",
                                                }}
                                            >
                                                Chú thích các cụm:
                                            </Typography>
                                            <Stack
                                                direction="row"
                                                flexWrap="wrap"
                                                justifyContent="center"
                                                spacing={1}
                                                useFlexGap
                                            >
                                                {results.cluster_info.map(
                                                    (cluster) => {
                                                        const color =
                                                            clusterColors[
                                                                cluster.cluster_id %
                                                                    clusterColors.length
                                                            ];
                                                        return (
                                                            <Chip
                                                                key={
                                                                    cluster.cluster_id
                                                                }
                                                                avatar={
                                                                    <Avatar
                                                                        style={{
                                                                            backgroundColor:
                                                                                color,
                                                                            width: 24,
                                                                            height: 24,
                                                                            border: "1px solid rgba(255,255,255,0.2)",
                                                                        }}
                                                                    >
                                                                        {" "}
                                                                    </Avatar>
                                                                }
                                                                label={`Cụm ${cluster.cluster_id}`}
                                                                variant="outlined"
                                                                sx={{
                                                                    color: "#fff",
                                                                    borderColor:
                                                                        "#444",
                                                                    backgroundColor:
                                                                        "rgba(255,255,255,0.05)",
                                                                }}
                                                            />
                                                        );
                                                    }
                                                )}
                                            </Stack>
                                        </Box>
                                    </Paper>
                                </Grid>
                            )}

                            {/* Cluster Sizes */}
                            {clusterSizes.length > 0 && (
                                <Grid item xs={12} md={6}>
                                    <Card
                                        sx={{
                                            backgroundColor: "#1E1E1E",
                                            border: "1px solid #333",
                                            height: "100%",
                                        }}
                                    >
                                        <CardContent>
                                            <Typography
                                                variant="subtitle2"
                                                sx={{ mb: 2 }}
                                            >
                                                Kích Thước Cụm
                                            </Typography>
                                            <ResponsiveContainer
                                                width="100%"
                                                height={300}
                                            >
                                                <BarChart data={clusterSizes}>
                                                    <CartesianGrid
                                                        strokeDasharray="3 3"
                                                        stroke="#333"
                                                    />
                                                    <XAxis
                                                        dataKey="cluster"
                                                        stroke="#999"
                                                    />
                                                    <YAxis stroke="#999" />
                                                    <Tooltip
                                                        contentStyle={{
                                                            backgroundColor:
                                                                "#1E1E1E",
                                                            border: "1px solid #333",
                                                        }}
                                                    />
                                                    <Bar
                                                        dataKey="size"
                                                        fill={PRIMARY_COLOR}
                                                    />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            )}

                            {/* Cluster Statistics */}
                            {results.cluster_info && (
                                <Grid item xs={12} md={6}>
                                    <Card
                                        sx={{
                                            backgroundColor: "#1E1E1E",
                                            border: "1px solid #333",
                                            height: "100%",
                                        }}
                                    >
                                        <CardContent>
                                            <Typography
                                                variant="subtitle2"
                                                sx={{ mb: 2 }}
                                            >
                                                Thống Kê Chi Tiết
                                            </Typography>
                                            <Box
                                                sx={{
                                                    overflowX: "auto",
                                                    maxHeight: 300,
                                                    overflowY: "auto",
                                                }}
                                            >
                                                {results.cluster_info.map(
                                                    (cluster) => (
                                                        <Box
                                                            key={
                                                                cluster.cluster_id
                                                            }
                                                            sx={{
                                                                p: 1.5,
                                                                mb: 1,
                                                                backgroundColor:
                                                                    clusterColors[
                                                                        cluster.cluster_id %
                                                                            clusterColors.length
                                                                    ],
                                                                backgroundImage: `linear-gradient(135deg, rgba(0,0,0,0.2) 0%, transparent 100%)`,
                                                                borderRadius: 1,
                                                                border: `1px solid rgba(255,255,255,0.1)`,
                                                                color: "#fff", // Đổi text sang màu trắng cho dễ đọc trên nền đậm
                                                            }}
                                                        >
                                                            <Typography
                                                                variant="subtitle2"
                                                                sx={{
                                                                    fontWeight:
                                                                        "bold",
                                                                }}
                                                            >
                                                                Cụm{" "}
                                                                {
                                                                    cluster.cluster_id
                                                                }
                                                            </Typography>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    display:
                                                                        "block",
                                                                }}
                                                            >
                                                                Kích Thước:{" "}
                                                                <strong>
                                                                    {
                                                                        cluster.size
                                                                    }
                                                                </strong>{" "}
                                                                mẫu
                                                            </Typography>
                                                            <Typography
                                                                variant="caption"
                                                                sx={{
                                                                    display:
                                                                        "block",
                                                                }}
                                                            >
                                                                Khoảng cách
                                                                trung bình:{" "}
                                                                <strong>
                                                                    {cluster.avg_distance?.toFixed(
                                                                        2
                                                                    )}
                                                                </strong>
                                                            </Typography>
                                                        </Box>
                                                    )
                                                )}
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            )}
                        </Grid>
                    </Box>
                )}
            </Stack>
        </Paper>
    );
};

export default RunPanel;
