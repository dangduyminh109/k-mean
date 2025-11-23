import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import { Box, Paper, Typography, Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import ClearIcon from "@mui/icons-material/Clear";

const VisualizeCanvasD3 = ({
    points = [],
    centroids = [],
    labels = [],
    onAddPoint,
    onAddCentroid,
    onClear,
    showConnections = false,
    width = 700,
    height = 600,
}) => {
    const svgRef = useRef();
    const [mode, setMode] = useState("point"); // 'point' or 'centroid'

    useEffect(() => {
        if (!svgRef.current) return;

        const allPoints = points.map((p, i) => ({
            x: p.x,
            y: p.y,
            cluster: labels[i] || 0,
            type: "point",
        }));

        const centroidPoints = centroids.map((c, i) => ({
            x: c.x,
            y: c.y,
            cluster: i,
            type: "centroid",
        }));

        // Tính scale
        let xExtent = [0, 100];
        let yExtent = [0, 100];

        if (allPoints.length > 0) {
            xExtent = d3.extent(allPoints, (d) => d.x);
            yExtent = d3.extent(allPoints, (d) => d.y);
        }

        if (centroidPoints.length > 0) {
            xExtent = [
                Math.min(
                    xExtent[0],
                    d3.min(centroidPoints, (d) => d.x)
                ),
                Math.max(
                    xExtent[1],
                    d3.max(centroidPoints, (d) => d.x)
                ),
            ];
            yExtent = [
                Math.min(
                    yExtent[0],
                    d3.min(centroidPoints, (d) => d.y)
                ),
                Math.max(
                    yExtent[1],
                    d3.max(centroidPoints, (d) => d.y)
                ),
            ];
        }

        const padding = 50;
        const xScale = d3
            .scaleLinear()
            .domain([xExtent[0] - 5, xExtent[1] + 5])
            .range([padding, width - padding]);

        const yScale = d3
            .scaleLinear()
            .domain([yExtent[0] - 5, yExtent[1] + 5])
            .range([height - padding, padding]);

        const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

        d3.select(svgRef.current).selectAll("*").remove();

        const svg = d3
            .select(svgRef.current)
            .attr("width", width)
            .attr("height", height)
            .style("background", "#1E1E1E")
            .style("border", "2px solid #424242")
            .style("cursor", mode === "point" ? "crosshair" : "pointer");

        // Click handler
        svg.on("click", (event) => {
            const [x, y] = d3.pointer(event);
            const dataX = xScale.invert(x);
            const dataY = yScale.invert(y);

            if (mode === "point") {
                onAddPoint({ x: dataX, y: dataY });
            } else if (mode === "centroid") {
                onAddCentroid({ x: dataX, y: dataY });
            }
        });

        // Vẽ grid
        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.05)
            .call(
                d3
                    .axisLeft(yScale)
                    .tickSize(-width + 2 * padding)
                    .tickFormat("")
            )
            .attr("transform", `translate(${padding}, 0)`)
            .style("stroke", "#666");

        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.05)
            .call(
                d3
                    .axisBottom(xScale)
                    .tickSize(-height + 2 * padding)
                    .tickFormat("")
            )
            .attr("transform", `translate(0, ${height - padding})`)
            .style("stroke", "#666");

        // Vẽ đường nối từ điểm tới centroid gần nhất (chỉ khi showConnections = true)
        if (showConnections) {
            allPoints.forEach((point) => {
                const centroid = centroidPoints[point.cluster];
                if (centroid) {
                    svg.append("line")
                        .attr("x1", xScale(point.x))
                        .attr("y1", yScale(point.y))
                        .attr("x2", xScale(centroid.x))
                        .attr("y2", yScale(centroid.y))
                        .style("stroke", colorScale(point.cluster))
                        .style("stroke-opacity", 0.3)
                        .style("stroke-width", 1)
                        .style("stroke-dasharray", "2,2");
                }
            });
        }

        // Vẽ data points
        svg.selectAll(".data-point")
            .data(allPoints)
            .enter()
            .append("circle")
            .attr("class", "data-point")
            .attr("cx", (d) => xScale(d.x))
            .attr("cy", (d) => yScale(d.y))
            .attr("r", 5)
            .style("fill", (d) => colorScale(d.cluster))
            .style("opacity", 0.8)
            .style("stroke", "white")
            .style("stroke-width", 1.5)
            .on("mouseover", function () {
                d3.select(this).attr("r", 7).style("opacity", 1);
            })
            .on("mouseout", function () {
                d3.select(this).attr("r", 5).style("opacity", 0.8);
            });

        // Vẽ centroids
        svg.selectAll(".centroid")
            .data(centroidPoints)
            .enter()
            .append("path")
            .attr("class", "centroid")
            .attr("d", (d) => {
                const x = xScale(d.x);
                const y = yScale(d.y);
                const size = 10;
                return `M${x},${y - size}L${x + size},${y + size}L${x - size},${
                    y + size
                }Z`;
            })
            .style("fill", (d) => colorScale(d.cluster))
            .style("stroke", "#FFD700")
            .style("stroke-width", 2.5)
            .on("mouseover", function () {
                d3.select(this).style("stroke-width", 3.5).style("opacity", 1);
            })
            .on("mouseout", function () {
                d3.select(this).style("stroke-width", 2.5);
            });

        // Vẽ axes
        svg.append("g")
            .attr("transform", `translate(${padding}, ${height - padding})`)
            .call(d3.axisBottom(xScale).tickSize(5))
            .style("color", "#888")
            .style("font-size", "12px");

        svg.append("g")
            .attr("transform", `translate(${padding}, 0)`)
            .call(d3.axisLeft(yScale).tickSize(5))
            .style("color", "#888")
            .style("font-size", "12px");

        // Axis labels
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", height - 10)
            .attr("text-anchor", "middle")
            .style("fill", "#888")
            .style("font-size", "14px")
            .text("Chiều 1");

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", 15)
            .attr("text-anchor", "middle")
            .style("fill", "#888")
            .style("font-size", "14px")
            .text("Chiều 2");
    }, [
        points,
        centroids,
        labels,
        mode,
        width,
        height,
        onAddPoint,
        onAddCentroid,
    ]);

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Paper
                sx={{ p: 2, bgcolor: "#1E1E1E", border: "1px solid #424242" }}
            >
                <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                    <Button
                        variant={mode === "point" ? "contained" : "outlined"}
                        onClick={() => setMode("point")}
                        sx={{ fontSize: "12px" }}
                        startIcon={<AddIcon />}
                    >
                        Thêm Điểm
                    </Button>
                    <Button
                        variant={mode === "centroid" ? "contained" : "outlined"}
                        onClick={() => setMode("centroid")}
                        sx={{ fontSize: "12px" }}
                        startIcon={<AddIcon />}
                    >
                        Thêm Cụm
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        onClick={onClear}
                        sx={{ fontSize: "12px" }}
                        startIcon={<ClearIcon />}
                    >
                        Xóa Tất Cả
                    </Button>
                </Stack>

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        overflow: "auto",
                    }}
                >
                    <svg
                        ref={svgRef}
                        style={{ maxWidth: "100%", display: "block" }}
                    />
                </Box>

                <Typography
                    variant="caption"
                    sx={{ display: "block", mt: 2, color: "#888" }}
                >
                    ● = Điểm dữ liệu | ▲ = Tâm cụm | ╱ = Đường nối
                </Typography>
            </Paper>
        </Box>
    );
};

export default VisualizeCanvasD3;
