import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Stack,
    Button,
    CircularProgress,
    Box,
    LinearProgress,
    Typography,
} from "@mui/material";

const AlertDialog = ({ open, title, message, type = "info", onClose }) => {
    const getSeverity = () => {
        switch (type) {
            case "error":
                return "error";
            case "success":
                return "success";
            case "warning":
                return "warning";
            default:
                return "info";
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Alert severity={getSeverity()} sx={{ mt: 1 }}>
                    {message}
                </Alert>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="contained">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

const LoadingDialog = ({ open, title, message, progress = 0 }) => {
    return (
        <Dialog open={open} disableEscapeKeyDown maxWidth="sm" fullWidth>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 2, alignItems: "center" }}>
                    <CircularProgress />
                    <Typography variant="body2">{message}</Typography>
                    {progress > 0 && progress < 100 && (
                        <Box sx={{ width: "100%" }}>
                            <LinearProgress
                                variant="determinate"
                                value={progress}
                            />
                            <Typography
                                variant="caption"
                                sx={{ color: "#999", mt: 1 }}
                            >
                                {progress}%
                            </Typography>
                        </Box>
                    )}
                </Stack>
            </DialogContent>
        </Dialog>
    );
};

export { AlertDialog, LoadingDialog };
