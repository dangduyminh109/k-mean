import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { Box, Paper, Typography } from "@mui/material";
import PaletteIcon from "@mui/icons-material/Palette";

const ClusterVisualizationD3 = ({
    data,
    centroids,
    width = 800,
    height = 600,
}) => {
    const svgRef = useRef();

    useEffect(() => {
        if (!data || data.length === 0 || !svgRef.current) return;

        // Prepare data
        const allPoints = data.map((d, i) => ({
            x: d[0],
            y: d[1],
            cluster: d[2],
            type: "point",
        }));

        const centroidPoints = centroids.map((c, i) => ({
            x: c[0],
            y: c[1],
            cluster: i,
            type: "centroid",
        }));

        // Scale
        const xExtent = d3.extent(
            [...allPoints, ...centroidPoints],
            (d) => d.x
        );
        const yExtent = d3.extent(
            [...allPoints, ...centroidPoints],
            (d) => d.y
        );

        const padding = 40;
        const xScale = d3
            .scaleLinear()
            .domain(xExtent)
            .range([padding, width - padding]);

        const yScale = d3
            .scaleLinear()
            .domain(yExtent)
            .range([height - padding, padding]);

        // Color scale
        const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

        // Clear previous content
        d3.select(svgRef.current).selectAll("*").remove();

        const svg = d3
            .select(svgRef.current)
            .attr("width", width)
            .attr("height", height)
            .style("background", "#1E1E1E")
            .style("border", "1px solid #424242");

        // Draw grid
        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.1)
            .call(
                d3
                    .axisLeft(yScale)
                    .tickSize(-width + 2 * padding)
                    .tickFormat("")
            )
            .attr("transform", `translate(${padding}, 0)`);

        svg.append("g")
            .attr("class", "grid")
            .attr("opacity", 0.1)
            .call(
                d3
                    .axisBottom(xScale)
                    .tickSize(-height + 2 * padding)
                    .tickFormat("")
            )
            .attr("transform", `translate(0, ${height - padding})`);

        // Draw lines from points to centroids
        allPoints.forEach((point) => {
            const centroid = centroidPoints[point.cluster];
            if (centroid) {
                svg.append("line")
                    .attr("x1", xScale(point.x))
                    .attr("y1", yScale(point.y))
                    .attr("x2", xScale(centroid.x))
                    .attr("y2", yScale(centroid.y))
                    .style("stroke", colorScale(point.cluster))
                    .style("stroke-opacity", 0.2)
                    .style("stroke-width", 0.5);
            }
        });

        // Draw data points
        svg.selectAll(".data-point")
            .data(allPoints)
            .enter()
            .append("circle")
            .attr("class", "data-point")
            .attr("cx", (d) => xScale(d.x))
            .attr("cy", (d) => yScale(d.y))
            .attr("r", 4)
            .style("fill", (d) => colorScale(d.cluster))
            .style("opacity", 0.7)
            .style("stroke", "white")
            .style("stroke-width", 0.5)
            .on("mouseover", function () {
                d3.select(this).attr("r", 6).style("opacity", 1);
            })
            .on("mouseout", function () {
                d3.select(this).attr("r", 4).style("opacity", 0.7);
            });

        // Draw centroids
        svg.selectAll(".centroid")
            .data(centroidPoints)
            .enter()
            .append("rect")
            .attr("class", "centroid")
            .attr("x", (d) => xScale(d.x) - 6)
            .attr("y", (d) => yScale(d.y) - 6)
            .attr("width", 12)
            .attr("height", 12)
            .style("fill", (d) => colorScale(d.cluster))
            .style("stroke", "yellow")
            .style("stroke-width", 2)
            .on("mouseover", function () {
                d3.select(this)
                    .attr("x", (d) => xScale(d.x) - 8)
                    .attr("y", (d) => yScale(d.y) - 8)
                    .attr("width", 16)
                    .attr("height", 16);
            })
            .on("mouseout", function () {
                d3.select(this)
                    .attr("x", (d) => xScale(d.x) - 6)
                    .attr("y", (d) => yScale(d.y) - 6)
                    .attr("width", 12)
                    .attr("height", 12);
            });

        // Add axes
        svg.append("g")
            .attr("transform", `translate(${padding}, ${height - padding})`)
            .call(d3.axisBottom(xScale))
            .style("color", "#888");

        svg.append("g")
            .attr("transform", `translate(${padding}, 0)`)
            .call(d3.axisLeft(yScale))
            .style("color", "#888");

        // Add axis labels
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", height - 5)
            .attr("text-anchor", "middle")
            .style("fill", "#888")
            .style("font-size", "12px")
            .text("Feature 1");

        svg.append("text")
            .attr("transform", "rotate(-90)")
            .attr("x", -height / 2)
            .attr("y", 15)
            .attr("text-anchor", "middle")
            .style("fill", "#888")
            .style("font-size", "12px")
            .text("Feature 2");
    }, [data, centroids, width, height]);

    return (
        <Paper sx={{ p: 2, bgcolor: "#1E1E1E", border: "1px solid #424242" }}>
            <Typography variant="h6" sx={{ mb: 2, color: "#fff" }}>
                <PaletteIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                Trực Quan Hóa Cụm K-Means
            </Typography>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "center",
                    overflow: "auto",
                }}
            >
                <svg ref={svgRef} style={{ maxWidth: "100%" }} />
            </Box>
            <Typography
                variant="caption"
                sx={{ display: "block", mt: 2, color: "#888" }}
            >
                ● = Điểm dữ liệu | ■ = Tâm cụm (viền vàng) | ╱ = Đường nối
            </Typography>
        </Paper>
    );
};

export default ClusterVisualizationD3;
