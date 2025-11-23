import React, { useState } from "react";
import {
    Container,
    Stack,
    Box,
    Typography,
    Snackbar,
    Alert,
    Paper,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import UploadPanel from "../components/UploadPanel";
import ElbowPanel from "../components/ElbowPanel";
import RunPanel from "../components/RunPanel";
import { clusteringAPI } from "../services/api";
import { PRIMARY_COLOR } from "../theme";

const Workspace = () => {
    const [uploadedData, setUploadedData] = useState(null);
    const [selectedFeatures, setSelectedFeatures] = useState([]);
    const [standardize, setStandardize] = useState(true);
    const [elbowData, setElbowData] = useState(null);
    const [clusteringResults, setClusteringResults] = useState(null);
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success",
    });
    const [exportLoading, setExportLoading] = useState(false);
    const [encodingInfo, setEncodingInfo] = useState(null);
    const [selectedCategoricalColumns, setSelectedCategoricalColumns] =
        useState([]);
    const [featuresToRun, setFeaturesToRun] = useState([]);

    const handleUploadSuccess = (data) => {
        setUploadedData(data);
        setSelectedFeatures(data.numeric_columns || []);
        setSelectedCategoricalColumns([]); // Reset categorical selection
        setEncodingInfo(null); // Reset encoding info
        setSnackbar({
            open: true,
            message: `Tải lên ${data.shape[0]} hàng với ${data.shape[1]} cột`,
            severity: "success",
        });
    };

    const handleElbowComplete = (data) => {
        setElbowData(data);
        setSnackbar({
            open: true,
            message: "Tính phương pháp Elbow thành công",
            severity: "success",
        });
    };

    const handleFeatureSelection = (numericFeatures, categoricalFeatures) => {
        setSelectedFeatures(numericFeatures); // Only numeric features for elbow
        setSelectedCategoricalColumns(categoricalFeatures);

        // Prepare features for actual clustering
        const allFeatures = [...numericFeatures, ...categoricalFeatures];
        setFeaturesToRun(allFeatures);
    };

    const handleEncodeAndRun = async (params) => {
        // Backend will automatically encode categorical features
        // Frontend just sends the original feature names
        // No need to call encode endpoint separately
        return params;
    };

    const handleRunComplete = (results) => {
        setClusteringResults(results);
        setSnackbar({
            open: true,
            message: `Phân cụm thành công: ${
                results.cluster_info.length
            } cụm, Độ Quán Tính: ${results.inertia.toFixed(2)}`,
            severity: "success",
        });
    };

    const handleExportData = async () => {
        if (!clusteringResults) {
            setSnackbar({
                open: true,
                message: "Chưa có kết quả phân cụm để xuất",
                severity: "error",
            });
            return;
        }

        setExportLoading(true);
        try {
            const response = await clusteringAPI.exportData("csv");

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "clustered_data.csv");
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);

            setSnackbar({
                open: true,
                message: "Xuất dữ liệu thành công",
                severity: "success",
            });
        } catch (error) {
            setSnackbar({
                open: true,
                message: `Lỗi xuất: ${error.message}`,
                severity: "error",
            });
        } finally {
            setExportLoading(false);
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            <Stack spacing={3}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                        Phân Cụm Khách Hàng K-Means
                    </Typography>
                    <Typography variant="body2" sx={{ color: "#999" }}>
                        Tải bộ dữ liệu, chọn đặc trưng và chạy phân tích phân
                        cụm
                    </Typography>
                </Box>

                {/* Upload Panel */}
                <UploadPanel
                    onUploadSuccess={handleUploadSuccess}
                    onSelectedFeaturesChange={handleFeatureSelection}
                />

                {/* Elbow Panel */}
                {featuresToRun.length > 0 && (
                    <ElbowPanel
                        features={featuresToRun}
                        onElbowComplete={handleElbowComplete}
                        standardize={standardize}
                        onStandardizeChange={setStandardize}
                    />
                )}

                {/* Run Panel */}
                {featuresToRun.length > 0 && (
                    <RunPanel
                        features={featuresToRun}
                        onRunComplete={handleRunComplete}
                        standardize={standardize}
                        onBeforeRun={handleEncodeAndRun}
                    />
                )}

                {/* Results Section */}
                {clusteringResults && (
                    <Paper
                        sx={{
                            p: 3,
                            backgroundColor: "#1E1E1E",
                            border: "1px solid #333",
                        }}
                    >
                        <Typography variant="h6" sx={{ mb: 2 }}>
                            Tóm Tắt Kết Quả
                        </Typography>

                        <Stack spacing={2}>
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns:
                                        "repeat(auto-fit, minmax(200px, 1fr))",
                                    gap: 2,
                                }}
                            >
                                <Paper
                                    sx={{
                                        p: 2,
                                        backgroundColor: "#222",
                                        textAlign: "center",
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{ color: "#999", mb: 1 }}
                                    >
                                        Tổng Mẫu
                                    </Typography>
                                    <Typography
                                        variant="h5"
                                        sx={{ color: PRIMARY_COLOR }}
                                    >
                                        {clusteringResults.n_samples}
                                    </Typography>
                                </Paper>

                                <Paper
                                    sx={{
                                        p: 2,
                                        backgroundColor: "#222",
                                        textAlign: "center",
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{ color: "#999", mb: 1 }}
                                    >
                                        Số Cụm
                                    </Typography>
                                    <Typography
                                        variant="h5"
                                        sx={{ color: PRIMARY_COLOR }}
                                    >
                                        {clusteringResults.cluster_info.length}
                                    </Typography>
                                </Paper>

                                <Paper
                                    sx={{
                                        p: 2,
                                        backgroundColor: "#222",
                                        textAlign: "center",
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{ color: "#999", mb: 1 }}
                                    >
                                        Độ Quán Tính
                                    </Typography>
                                    <Typography
                                        variant="h5"
                                        sx={{ color: PRIMARY_COLOR }}
                                    >
                                        {clusteringResults.inertia.toFixed(2)}
                                    </Typography>
                                </Paper>

                                <Paper
                                    sx={{
                                        p: 2,
                                        backgroundColor: "#222",
                                        textAlign: "center",
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{ color: "#999", mb: 1 }}
                                    >
                                        Lần Lặp
                                    </Typography>
                                    <Typography
                                        variant="h5"
                                        sx={{ color: PRIMARY_COLOR }}
                                    >
                                        {clusteringResults.n_iter}
                                    </Typography>
                                </Paper>
                            </Box>

                            {/* Feature summary */}
                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                    Đặc Trưng Đã Sử Dụng
                                </Typography>
                                <Typography
                                    variant="body2"
                                    sx={{ color: "#999" }}
                                >
                                    {clusteringResults.features?.length > 0
                                        ? clusteringResults.features.join(", ")
                                        : "Không có"}
                                </Typography>
                            </Box>

                            <Box>
                                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                    Phân Bổ Cụm
                                </Typography>
                                <Box
                                    sx={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "repeat(auto-fit, minmax(150px, 1fr))",
                                        gap: 1,
                                    }}
                                >
                                    {clusteringResults.cluster_info.map(
                                        (cluster) => (
                                            <Paper
                                                key={cluster.cluster_id}
                                                sx={{
                                                    p: 1.5,
                                                    backgroundColor: "#222",
                                                    textAlign: "center",
                                                }}
                                            >
                                                <Typography
                                                    variant="body2"
                                                    sx={{ color: "#999" }}
                                                >
                                                    Cluster {cluster.cluster_id}
                                                </Typography>
                                                <Typography
                                                    variant="h6"
                                                    sx={{
                                                        color: PRIMARY_COLOR,
                                                    }}
                                                >
                                                    {cluster.size} samples
                                                </Typography>
                                                <Typography
                                                    variant="caption"
                                                    sx={{ color: "#666" }}
                                                >
                                                    Khoảng Cách TB:{" "}
                                                    {cluster.avg_distance?.toFixed(
                                                        2
                                                    )}
                                                </Typography>
                                            </Paper>
                                        )
                                    )}
                                </Box>
                            </Box>

                            <Box sx={{ pt: 2, borderTop: "1px solid #333" }}>
                                <Button
                                    variant="contained"
                                    onClick={handleExportData}
                                    disabled={exportLoading}
                                    fullWidth
                                    sx={{ backgroundColor: PRIMARY_COLOR }}
                                >
                                    {exportLoading
                                        ? "Đang xuất..."
                                        : "Xuất Dữ Liệu Phân Cụm Dưới Dạng CSV"}
                                </Button>
                            </Box>
                        </Stack>
                    </Paper>
                )}

                {/* Info Section */}
                <Paper
                    sx={{
                        p: 2,
                        backgroundColor: "#222",
                        border: "1px solid #333",
                    }}
                >
                    <Typography
                        variant="subtitle2"
                        sx={{ mb: 1, fontWeight: 600 }}
                    >
                        Hướng Dẫn Sử Dụng
                    </Typography>
                    <Stack spacing={1}>
                        <Typography variant="body2" sx={{ color: "#999" }}>
                            1. <strong>Tải CSV</strong>: Chọn file dữ liệu của
                            bạn
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#999" }}>
                            2. <strong>Phương Pháp Elbow</strong>: Phân tích
                            quán tính để tìm K tối ưu
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#999" }}>
                            3. <strong>Chạy K-Means</strong>: Thực hiện phân cụm
                            với các tham số đã chọn
                        </Typography>
                        <Typography variant="body2" sx={{ color: "#999" }}>
                            4. <strong>Xuất Kết Quả</strong>: Tải dữ liệu đã
                            phân cụm dưới dạng CSV
                        </Typography>
                    </Stack>
                </Paper>
            </Stack>

            {/* Snackbar */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={4000}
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

export default Workspace;
