import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    Button,
    Stack,
    useTheme,
} from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import BarChartIcon from "@mui/icons-material/BarChart";
import { PRIMARY_COLOR } from "../theme";

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const theme = useTheme();

    const isActive = (path) => location.pathname === path;

    return (
        <AppBar
            position="static"
            sx={{ backgroundColor: "#1E1E1E", borderBottom: "1px solid #333" }}
        >
            <Toolbar>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        cursor: "pointer",
                        mr: 4,
                    }}
                    onClick={() => navigate("/")}
                >
                    <Typography
                        variant="h6"
                        sx={{
                            fontWeight: 600,
                            color: PRIMARY_COLOR,
                        }}
                    >
                        <BarChartIcon sx={{ mr: 1, verticalAlign: "middle" }} />
                        Phân Cụm K-Means
                    </Typography>
                </Box>

                <Box sx={{ flex: 1 }} />

                <Stack direction="row" spacing={1}>
                    <Button
                        onClick={() => navigate("/workspace")}
                        sx={{
                            color: isActive("/workspace")
                                ? PRIMARY_COLOR
                                : "#AAA",
                            textTransform: "none",
                            fontSize: "1rem",
                            fontWeight: isActive("/workspace") ? 600 : 400,
                            borderBottom: isActive("/workspace")
                                ? `2px solid ${PRIMARY_COLOR}`
                                : "none",
                            borderRadius: 0,
                            py: 1.5,
                            "&:hover": {
                                backgroundColor: "transparent",
                                color: PRIMARY_COLOR,
                            },
                        }}
                    >
                        Không Gian Làm Việc
                    </Button>

                    <Button
                        onClick={() => navigate("/visualize")}
                        sx={{
                            color: isActive("/visualize")
                                ? PRIMARY_COLOR
                                : "#AAA",
                            textTransform: "none",
                            fontSize: "1rem",
                            fontWeight: isActive("/visualize") ? 600 : 400,
                            borderBottom: isActive("/visualize")
                                ? `2px solid ${PRIMARY_COLOR}`
                                : "none",
                            borderRadius: 0,
                            py: 1.5,
                            "&:hover": {
                                backgroundColor: "transparent",
                                color: PRIMARY_COLOR,
                            },
                        }}
                    >
                        Trực Quan Hóa
                    </Button>
                </Stack>
            </Toolbar>
        </AppBar>
    );
};

export default Header;
