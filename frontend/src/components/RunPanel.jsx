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
            // Call pre-run handler (for encoding, etc.)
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

            // Then run clustering with potentially updated features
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

    const clusterColors = [
        "#FF6B6B",
        "#4ECDC4",
        "#45B7D1",
        "#FFA07A",
        "#98D8C8",
        "#F7DC6F",
        "#BB8FCE",
        "#85C1E2",
        "#F8B88B",
        "#A9DFBF",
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
                                </Grid>
                            )}

                            {/* Cluster Sizes */}
                            {clusterSizes.length > 0 && (
                                <Grid item xs={12} md={6}>
                                    <Card
                                        sx={{
                                            backgroundColor: "#1E1E1E",
                                            border: "1px solid #333",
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
                                <Grid item xs={12}>
                                    <Card
                                        sx={{
                                            backgroundColor: "#1E1E1E",
                                            border: "1px solid #333",
                                        }}
                                    >
                                        <CardContent>
                                            <Typography
                                                variant="subtitle2"
                                                sx={{ mb: 2 }}
                                            >
                                                Thống Kê Cụm
                                            </Typography>
                                            <Box sx={{ overflowX: "auto" }}>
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
                                                                backgroundImage: `linear-gradient(135deg, ${
                                                                    clusterColors[
                                                                        cluster.cluster_id %
                                                                            clusterColors.length
                                                                    ]
                                                                }44 0%, transparent 100%)`,
                                                                borderRadius: 1,
                                                                border: `1px solid ${
                                                                    clusterColors[
                                                                        cluster.cluster_id %
                                                                            clusterColors.length
                                                                    ]
                                                                }`,
                                                            }}
                                                        >
                                                            <Typography variant="subtitle3">
                                                                Cụm{" "}
                                                                {
                                                                    cluster.cluster_id
                                                                }
                                                            </Typography>
                                                            <Typography variant="caption">
                                                                Kích Thước:{" "}
                                                                {cluster.size} |
                                                                Khoảng Cách TB:{" "}
                                                                {cluster.avg_distance?.toFixed(
                                                                    2
                                                                )}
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
