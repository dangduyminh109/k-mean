import React, { useRef, useEffect, useState } from "react";
import {
    Box,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Stack,
} from "@mui/material";

const VisualizeCanvas = ({ points, centroids, labels }) => {
    const canvasRef = useRef(null);
    const [canvasSize, setCanvasSize] = useState({ width: 500, height: 500 });

    // Canvas colors for clusters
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

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        const padding = 40;
        const width = canvas.width - 2 * padding;
        const height = canvas.height - 2 * padding;

        // Clear canvas
        ctx.fillStyle = "#1E1E1E";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        ctx.strokeStyle = "#333";
        ctx.lineWidth = 1;
        for (let i = 0; i <= 10; i++) {
            const x = padding + (i / 10) * width;
            const y = padding + (i / 10) * height;
            ctx.beginPath();
            ctx.moveTo(x, padding);
            ctx.lineTo(x, padding + height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(padding + width, y);
            ctx.stroke();
        }

        // Draw axes
        ctx.strokeStyle = "#666";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding + height);
        ctx.lineTo(padding, padding);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(padding, padding + height);
        ctx.lineTo(padding + width, padding + height);
        ctx.stroke();

        // Find data bounds
        let minX = Infinity,
            maxX = -Infinity,
            minY = Infinity,
            maxY = -Infinity;
        points.forEach((p) => {
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        });
        centroids.forEach((c) => {
            minX = Math.min(minX, c.x);
            maxX = Math.max(maxX, c.x);
            minY = Math.min(minY, c.y);
            maxY = Math.max(maxY, c.y);
        });

        if (minX === Infinity) {
            minX = 0;
            maxX = 100;
            minY = 0;
            maxY = 100;
        }

        const rangeX = maxX - minX || 1;
        const rangeY = maxY - minY || 1;

        const scaleX = (val) => padding + ((val - minX) / rangeX) * width;
        const scaleY = (val) =>
            padding + height - ((val - minY) / rangeY) * height;

        // Draw data points
        points.forEach((p, idx) => {
            const clusterIdx = labels[idx] !== undefined ? labels[idx] : 0;
            const color = clusterColors[clusterIdx % clusterColors.length];

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(scaleX(p.x), scaleY(p.y), 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Draw centroids
        centroids.forEach((c, idx) => {
            ctx.fillStyle = "#FFFF00";
            ctx.strokeStyle = "#FFF";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.rect(scaleX(c.x) - 6, scaleY(c.y) - 6, 12, 12);
            ctx.fill();
            ctx.stroke();

            // Label
            ctx.fillStyle = "#FFF";
            ctx.font = "10px Arial";
            ctx.fillText(`C${idx}`, scaleX(c.x) - 8, scaleY(c.y) + 15);
        });

        // Label axes
        ctx.fillStyle = "#AAA";
        ctx.font = "12px Arial";
        ctx.fillText(
            `X (${minX.toFixed(1)} - ${maxX.toFixed(1)})`,
            padding + width / 2,
            canvas.height - 5
        );
        ctx.save();
        ctx.translate(10, padding + height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(`Y (${minY.toFixed(1)} - ${maxY.toFixed(1)})`, 0, 0);
        ctx.restore();
    }, [points, centroids, labels, canvasSize]);

    return (
        <Paper
            sx={{
                p: 2,
                height: "100%",
                display: "flex",
                flexDirection: "column",
            }}
        >
            <Typography variant="h6" sx={{ mb: 1 }}>
                Cluster Visualization
            </Typography>
            <Box
                sx={{
                    flex: 1,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    backgroundColor: "#1E1E1E",
                    borderRadius: 1,
                    border: "1px solid #333",
                    position: "relative",
                }}
            >
                <canvas
                    ref={canvasRef}
                    width={500}
                    height={500}
                    style={{
                        border: "1px solid #444",
                        cursor: "crosshair",
                    }}
                />
            </Box>
            <Typography variant="caption" sx={{ mt: 1, color: "#999" }}>
                Yellow squares = Centroids | Colored dots = Data points
            </Typography>
        </Paper>
    );
};

export default VisualizeCanvas;
