import React, { useState } from "react";
import {
    Box,
    Paper,
    Button,
    Stack,
    Typography,
    CircularProgress,
    Alert,
    Checkbox,
    FormControlLabel,
    TextField,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import FolderOpenIcon from "@mui/icons-material/FolderOpen";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { clusteringAPI } from "../services/api";

const UploadPanel = ({ onUploadSuccess, onSelectedFeaturesChange }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [uploadedData, setUploadedData] = useState(null);
    const [selectedFeatures, setSelectedFeatures] = useState([]);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [abortController, setAbortController] = useState(null);

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Check file size (warn if > 50MB)
        const fileSizeMB = file.size / (1024 * 1024);
        if (fileSizeMB > 50) {
            setError(
                `File lớn (${fileSizeMB.toFixed(
                    2
                )}MB). Đang tải... Vui lòng chờ, có thể mất vài phút.`
            );
        }

        // Create abort controller for this upload
        const controller = new AbortController();
        setAbortController(controller);
        setLoading(true);
        setUploadProgress(0);

        try {
            const response = await clusteringAPI.uploadFile(file);
            if (response.data.status === "success") {
                setUploadedData(response.data.data);
                setSelectedFeatures(response.data.data.numeric_columns || []);
                setError(null);
                onUploadSuccess?.(response.data.data);
                onSelectedFeaturesChange?.(
                    response.data.data.numeric_columns || [],
                    []
                ); // numeric features, categorical features
            }
        } catch (err) {
            let errorMsg = err.message || "Upload failed";
            if (errorMsg.includes("timeout")) {
                errorMsg =
                    "Timeout: File quá lớn hoặc mạng chậm. Vui lòng thử lại!";
            } else if (errorMsg.includes("413")) {
                errorMsg = "File quá lớn. Giới hạn: 1GB";
            }
            setError(errorMsg);
        } finally {
            setLoading(false);
            setUploadProgress(0);
        }
    };

    const handleCancel = () => {
        if (abortController) {
            abortController.abort();
        }
        setLoading(false);
        setUploadProgress(0);
        setError(null);
        setAbortController(null);
    };

    const toggleFeature = (feature) => {
        const newSelectedFeatures = selectedFeatures.includes(feature)
            ? selectedFeatures.filter((f) => f !== feature)
            : [...selectedFeatures, feature];

        setSelectedFeatures(newSelectedFeatures);

        // Separate numeric and categorical
        const numericFeatures = newSelectedFeatures.filter((f) =>
            uploadedData.numeric_columns?.includes(f)
        );
        const categoricalFeatures = newSelectedFeatures.filter((f) =>
            uploadedData.categorical_columns?.includes(f)
        );

        try {
            onSelectedFeaturesChange?.(numericFeatures, categoricalFeatures);
        } catch (err) {
            // Prevent any unexpected error from bubbling to UI interactions
            console.error("Error in onSelectedFeaturesChange:", err);
        }
    };

    return (
        <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
                <FolderOpenIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                Tải Dữ Liệu Lên
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            {loading && (
                <Alert severity="info" sx={{ mb: 2 }}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            justifyContent: "space-between",
                        }}
                    >
                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                            }}
                        >
                            <CircularProgress size={20} />
                            <span>
                                Đang xử lý file... Vui lòng đợi (có thể mất vài
                                phút đối với file lớn)
                            </span>
                        </Box>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={handleCancel}
                            sx={{ color: "#FFF", borderColor: "#FFF", ml: 2 }}
                        >
                            Hủy
                        </Button>
                    </Box>
                </Alert>
            )}

            <Box
                sx={{
                    border: "2px dashed #2196F3",
                    borderRadius: 1,
                    p: 3,
                    textAlign: "center",
                    backgroundColor: "transparent",
                    cursor: "pointer",
                    transition: "all 0.3s",
                    "&:hover": {
                        borderColor: "#1976D2",
                        backgroundColor: "rgba(33, 150, 243, 0.05)",
                    },
                    mb: 2,
                }}
            >
                <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    disabled={loading}
                    style={{ display: "none" }}
                    id="csv-upload"
                />
                <label
                    htmlFor="csv-upload"
                    style={{ cursor: "pointer", display: "block" }}
                >
                    <CloudUploadIcon
                        sx={{ fontSize: 40, color: "#2196F3", mb: 1 }}
                    />
                    <Typography
                        variant="body1"
                        sx={{
                            color: "#2196F3",
                            fontWeight: 600,
                        }}
                    >
                        {loading
                            ? "Đang tải lên..."
                            : "Nhấn để tải CSV hoặc kéo & thả"}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "#999" }}>
                        Hỗ trợ: tệp .csv với UTF-8, Latin-1 hoặc các encoding
                        khác
                    </Typography>
                </label>
            </Box>

            {uploadedData && (
                <Box>
                    <Typography variant="subtitle1" sx={{ mb: 1 }}>
                        Thông Tin Dữ Liệu: {uploadedData.shape[0]} hàng ×{" "}
                        {uploadedData.shape[1]} cột
                    </Typography>

                    <Typography variant="subtitle2" sx={{ mb: 1, mt: 2 }}>
                        Chọn Đặc Trưng Để Phân Cụm:
                    </Typography>

                    <List
                        sx={{
                            maxHeight: 300,
                            overflow: "auto",
                            border: "1px solid #333",
                            borderRadius: 1,
                        }}
                    >
                        {/* Numeric columns */}
                        {uploadedData.numeric_columns?.map((col) => (
                            <ListItem key={col} disablePadding>
                                <ListItemButton
                                    role={undefined}
                                    onClick={() => toggleFeature(col)}
                                    dense
                                >
                                    <Checkbox
                                        checked={selectedFeatures.includes(col)}
                                        tabIndex={-1}
                                        disableRipple
                                    />
                                    <ListItemText primary={col} />
                                </ListItemButton>
                            </ListItem>
                        ))}

                        {/* Categorical columns - disabled but selectable */}
                        {uploadedData.categorical_columns?.map((col) => (
                            <ListItem
                                key={col}
                                disablePadding
                                sx={{ opacity: 0.6 }}
                            >
                                <ListItemButton
                                    role={undefined}
                                    onClick={() => toggleFeature(col)}
                                    dense
                                >
                                    <Checkbox
                                        checked={selectedFeatures.includes(col)}
                                        tabIndex={-1}
                                        disableRipple
                                    />
                                    <ListItemText
                                        primary={`${col} (phân loại)`}
                                        secondary="Sẽ mã hóa tự động"
                                        sx={{
                                            "& .MuiListItemText-secondary": {
                                                fontSize: "0.75rem",
                                                color: "#888",
                                            },
                                        }}
                                    />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>

                    {uploadedData.categorical_columns?.length > 0 && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                            Tìm thấy {uploadedData.categorical_columns.length}{" "}
                            cột phân loại:{" "}
                            {uploadedData.categorical_columns.join(", ")}
                            <br />
                            Có thể chọn để mã hóa (Label Encoding ≤10 category,
                            One-Hot {">"} 10 category)
                        </Alert>
                    )}

                    <Box
                        sx={{
                            mt: 2,
                            p: 1,
                            backgroundColor: "#222",
                            borderRadius: 1,
                        }}
                    >
                        <Typography variant="caption" sx={{ color: "#999" }}>
                            <strong>Đặc Trưng Được Chọn:</strong>{" "}
                            {selectedFeatures.join(", ") || "Không có"}
                        </Typography>
                    </Box>
                </Box>
            )}

            <Box sx={{ mt: 2 }}>
                {selectedFeatures.length > 0 && (
                    <Typography variant="caption" sx={{ color: "#4CAF50" }}>
                        ✓ Sẵn sàng với {selectedFeatures.length} đặc trưng
                    </Typography>
                )}
            </Box>
        </Paper>
    );
};

export default UploadPanel;
