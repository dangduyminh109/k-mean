import React, { useState } from "react";
import {
    Box,
    Paper,
    Button,
    Stack,
    Typography,
    Divider,
    Slider,
} from "@mui/material";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import UndoIcon from "@mui/icons-material/Undo";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import { PRIMARY_COLOR } from "../theme";

const ControlPanel = ({
    k,
    onKChange,
    onGeneratePoints,
    onRandomizePoints,
    onDeleteSelected,
    onDeleteAll,
    onRunStep,
    onRunFull,
    onExport,
    isRunning = false,
}) => {
    const [showControls, setShowControls] = useState(true);

    return (
        <Paper
            sx={{
                p: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflow: "auto",
            }}
        >
            <Typography variant="h6" sx={{ mb: 2 }}>
                Điều Khiển
            </Typography>

            <Stack spacing={2}>
                {/* K-Means Parameters */}
                <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Số Cụm (K)
                    </Typography>
                    <Slider
                        value={k}
                        onChange={(e, newValue) => onKChange(newValue)}
                        min={1}
                        max={10}
                        marks
                        valueLabelDisplay="on"
                        disabled={isRunning}
                        sx={{ mb: 1 }}
                    />
                    <Stack direction="row" spacing={1}>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={() => onKChange(Math.max(1, k - 1))}
                            disabled={isRunning || k <= 1}
                            sx={{ flex: 1 }}
                        >
                            − K
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={() => onKChange(k + 1)}
                            disabled={isRunning || k >= 10}
                            sx={{ flex: 1 }}
                        >
                            + K
                        </Button>
                    </Stack>
                </Box>

                <Divider />

                {/* Data Generation */}
                <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Quản Lý Dữ Liệu
                    </Typography>
                    <Stack spacing={1}>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={onGeneratePoints}
                            disabled={isRunning}
                            fullWidth
                            startIcon={<AddCircleIcon />}
                        >
                            Thêm 100 Điểm
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={onRandomizePoints}
                            disabled={isRunning}
                            fullWidth
                            startIcon={<ShuffleIcon />}
                        >
                            Xáo Trộn Vị Trí
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={onDeleteAll}
                            disabled={isRunning}
                            fullWidth
                            color="error"
                            startIcon={<ClearAllIcon />}
                        >
                            Xóa Tất Cả Các Điểm
                        </Button>
                    </Stack>
                </Box>

                <Divider />

                {/* Display Options */}
                <Divider />

                {/* K-Means Execution */}
                <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        K-Means
                    </Typography>
                    <Stack spacing={1}>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={onRunStep}
                            disabled={isRunning}
                            fullWidth
                            sx={{
                                backgroundColor: PRIMARY_COLOR,
                                "&.Mui-disabled": {
                                    backgroundColor: "#424242",
                                },
                            }}
                            startIcon={<PlayArrowIcon />}
                        >
                            Chạy 1 Bước
                        </Button>
                        <Button
                            variant="contained"
                            size="small"
                            onClick={onRunFull}
                            disabled={isRunning}
                            fullWidth
                            sx={{
                                backgroundColor: PRIMARY_COLOR,
                                "&.Mui-disabled": {
                                    backgroundColor: "#424242",
                                },
                            }}
                            startIcon={<PlayArrowIcon />}
                        >
                            Chạy Toàn Bộ
                        </Button>
                    </Stack>
                </Box>

                <Divider />

                {/* Export */}
                <Box>
                    <Button
                        variant="contained"
                        size="small"
                        onClick={onExport}
                        disabled={isRunning}
                        fullWidth
                        startIcon={<FileDownloadIcon />}
                    >
                        Xuất CSV
                    </Button>
                </Box>
            </Stack>

            <Box sx={{ mt: "auto", pt: 2, borderTop: "1px solid #333" }}>
                <Typography variant="caption" sx={{ color: "#999" }}>
                    Nhấp để chọn chế độ, sau đó nhấp trên canvas để thêm điểm
                    hoặc cụm.
                </Typography>
            </Box>
        </Paper>
    );
};

export default ControlPanel;
