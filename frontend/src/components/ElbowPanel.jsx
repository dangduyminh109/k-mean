import React, { useState, useEffect } from "react";
import {
    Box,
    Paper,
    Button,
    Stack,
    Typography,
    TextField,
    Slider,
    FormControlLabel,
    Checkbox,
    CircularProgress,
    Alert,
    Card,
    CardContent,
} from "@mui/material";
import TimelineIcon from "@mui/icons-material/Timeline";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from "recharts";
import { clusteringAPI } from "../services/api";
import { PRIMARY_COLOR } from "../theme";

const ElbowPanel = ({
    features,
    onElbowComplete,
    standardize = true,
    onStandardizeChange,
}) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [elbowData, setElbowData] = useState(null);
    const [maxK, setMaxK] = useState(10);

    const handleComputeElbow = async () => {
        if (!features || features.length === 0) {
            setError("Vui lòng chọn ít nhất một đặc trưng");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await clusteringAPI.computeElbow(
                features,
                maxK,
                standardize
            );

            if (response.data.status === "success") {
                const data = response.data.data;
                // Format for Recharts
                const chartData = data.k_list.map((k, idx) => ({
                    k,
                    inertia: data.inertia_list[idx],
                    silhouette: data.silhouette_list[idx],
                }));
                setElbowData(chartData);
                onElbowComplete?.({
                    k_list: data.k_list,
                    inertia_list: data.inertia_list,
                    silhouette_list: data.silhouette_list,
                });
            }
        } catch (err) {
            setError(err.message || "Không thể tính phương pháp Elbow");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
                <TimelineIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                Bước 2: Phương Pháp Elbow
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <Stack spacing={2}>
                <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Giá Trị K Tối Đa
                    </Typography>
                    <Slider
                        value={maxK}
                        onChange={(e, newValue) => setMaxK(newValue)}
                        min={2}
                        max={20}
                        marks
                        valueLabelDisplay="on"
                        disabled={loading}
                    />
                </Box>

                <FormControlLabel
                    control={
                        <Checkbox
                            checked={standardize}
                            onChange={(e) =>
                                onStandardizeChange(e.target.checked)
                            }
                            disabled={loading}
                        />
                    }
                    label="Chuẩn hóa đặc trưng (khuyên dùng)"
                />

                <Button
                    variant="contained"
                    onClick={handleComputeElbow}
                    disabled={loading || !features || features.length === 0}
                    sx={{ backgroundColor: PRIMARY_COLOR }}
                >
                    {loading ? (
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                    ) : null}
                    Tính Phương Pháp Elbow
                </Button>

                {elbowData && (
                    <Card
                        sx={{
                            mt: 2,
                            backgroundColor: "#1E1E1E",
                            border: "1px solid #333",
                        }}
                    >
                        <CardContent>
                            <Typography variant="subtitle2" sx={{ mb: 2 }}>
                                Biểu Đồ Elbow
                            </Typography>
                            <ResponsiveContainer width="100%" height={300}>
                                <LineChart data={elbowData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#333"
                                    />
                                    <XAxis dataKey="k" stroke="#999" />
                                    <YAxis stroke="#999" yAxisId="left" />
                                    <YAxis
                                        stroke="#999"
                                        yAxisId="right"
                                        orientation="right"
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#1E1E1E",
                                            border: "1px solid #333",
                                        }}
                                    />
                                    <Legend />
                                    <Line
                                        yAxisId="left"
                                        type="monotone"
                                        dataKey="inertia"
                                        stroke="#2196F3"
                                        name="Độ Quán Tính"
                                        isAnimationActive={false}
                                    />
                                    {elbowData.some(
                                        (d) => d.silhouette !== null
                                    ) && (
                                        <Line
                                            yAxisId="right"
                                            type="monotone"
                                            dataKey="silhouette"
                                            stroke="#4CAF50"
                                            name="Hệ Số Bóng"
                                            isAnimationActive={false}
                                        />
                                    )}
                                </LineChart>
                            </ResponsiveContainer>

                            <Alert severity="info" sx={{ mt: 2 }}>
                                <Typography variant="caption">
                                    Điểm elbow (nơi quán tính giảm chậm hơn)
                                    thường cho biết số cụm tối ưu.
                                </Typography>
                            </Alert>
                        </CardContent>
                    </Card>
                )}
            </Stack>
        </Paper>
    );
};

export default ElbowPanel;
