import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#0b1220",
      paper: "rgba(255,255,255,0.03)",
    },
    primary: {
      main: "#7c3aed", // بنفسجي لامع
    },
    secondary: {
      main: "#06b6d4", // تركواز
    },
    text: {
      primary: "#e6eef8",
      secondary: "#9fb0c8",
    },
  },
  typography: {
    fontFamily: "'Poppins', sans-serif",
  },
  components: {
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: "linear-gradient(180deg, rgba(207, 207, 207, 0.85), rgba(14,16,22,0.85))",
          backdropFilter: "blur(8px)",
          borderRight: "1px solid rgba(255,255,255,0.04)"
        }
      }
    }
  }
});

export default theme;