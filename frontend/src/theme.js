import { createTheme } from "@mui/material/styles";

const PRIMARY_COLOR = "#2196F3";
const DISABLED_COLOR = "#424242";
const SUCCESS_COLOR = "#4CAF50";
const ERROR_COLOR = "#F44336";
const WARNING_COLOR = "#FF9800";

const theme = createTheme({
    palette: {
        mode: "dark",
        primary: {
            main: PRIMARY_COLOR,
        },
        secondary: {
            main: "#00BCD4",
        },
        success: {
            main: SUCCESS_COLOR,
        },
        error: {
            main: ERROR_COLOR,
        },
        warning: {
            main: WARNING_COLOR,
        },
        background: {
            default: "#121212",
            paper: "#1E1E1E",
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    border: "none",
                    textTransform: "none",
                    boxShadow: "none",
                    fontWeight: 500,
                    "&:hover": {
                        boxShadow: "none",
                    },
                },
                contained: {
                    backgroundColor: PRIMARY_COLOR,
                    color: "#fff",
                    "&:hover": {
                        backgroundColor: "#1976D2",
                    },
                },
                outlined: {
                    borderColor: PRIMARY_COLOR,
                    color: PRIMARY_COLOR,
                    "&:hover": {
                        backgroundColor: "rgba(33, 150, 243, 0.08)",
                    },
                },
                root: {
                    "&.Mui-disabled": {
                        backgroundColor: DISABLED_COLOR,
                        color: "#757575",
                        cursor: "not-allowed",
                    },
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    border: "none",
                    backgroundImage: "none",
                },
                elevation1: {
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: "#1E1E1E",
                    border: "none",
                    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.2)",
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundColor: "#1E1E1E",
                    border: "1px solid #333",
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    "& .MuiOutlinedInput-root": {
                        "& fieldset": {
                            borderColor: "#424242",
                        },
                        "&:hover fieldset": {
                            borderColor: PRIMARY_COLOR,
                        },
                    },
                },
            },
        },
        MuiSlider: {
            styleOverrides: {
                root: {
                    color: PRIMARY_COLOR,
                },
            },
        },
    },
    typography: {
        fontFamily: [
            "-apple-system",
            "BlinkMacSystemFont",
            '"Segoe UI"',
            "Roboto",
            '"Helvetica Neue"',
            "Arial",
            "sans-serif",
        ].join(","),
        h1: {
            fontSize: "2.5rem",
            fontWeight: 600,
        },
        h2: {
            fontSize: "2rem",
            fontWeight: 600,
        },
        h3: {
            fontSize: "1.5rem",
            fontWeight: 600,
        },
        h4: {
            fontSize: "1.25rem",
            fontWeight: 600,
        },
    },
});

export default theme;
export {
    PRIMARY_COLOR,
    DISABLED_COLOR,
    SUCCESS_COLOR,
    ERROR_COLOR,
    WARNING_COLOR,
};
