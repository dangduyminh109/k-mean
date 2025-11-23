import React from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Header from "./components/Header";
import Workspace from "./pages/Workspace";
import Visualize from "./pages/Visualize";
import theme from "./theme";

function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Router>
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        minHeight: "100vh",
                        backgroundColor: "#121212",
                    }}
                >
                    <Header />
                    <Box sx={{ flex: 1, overflow: "auto" }}>
                        <Routes>
                            <Route path="/workspace" element={<Workspace />} />
                            <Route path="/visualize" element={<Visualize />} />
                            <Route
                                path="/"
                                element={<Navigate to="/workspace" replace />}
                            />
                        </Routes>
                    </Box>
                </Box>
            </Router>
        </ThemeProvider>
    );
}

export default App;
