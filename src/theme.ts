import { createTheme } from "@mui/material/styles";

// Neutral greys carry the page, so the color on screen is the car's own. The one accent is its paint:
// Inca Gold, the swatch in scripts/car/colors.ts. It marks what is selected and nothing else.
export const GOLD = "#e4dc98";
const INK = "#171717", EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
/** Part numbers and stamped codes. */
export const MONO = '"IBM Plex Mono", ui-monospace, monospace';
/** The 3D view's backdrop: one grey, a shade darker toward the floor. */
export const STAGE = "linear-gradient(180deg, #f7f7f7 0%, #e9e9ea 62%, #d9d9db 100%)";

export const theme = createTheme({
  cssVariables: true,
  spacing: 4,
  shape: { borderRadius: 8 },
  breakpoints: { values: { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 } },
  palette: {
    background: { default: "#fafafa", paper: "#ffffff" },
    text: { primary: INK, secondary: "#525252", disabled: "#8a8a8a" },
    divider: "rgba(23, 23, 23, 0.1)",
    primary: { main: INK, light: "#3b3b3b", dark: "#000000", contrastText: "#ffffff" },
    secondary: { main: GOLD, contrastText: INK },
    error: { main: "#b3261e" },
    warning: { main: "#8a5a00" },
    success: { main: "#2f6b4f" },
    info: { main: "#2b5a8a" },
    grey: { 100: "#f4f4f5", 200: "#ececee" },
    action: { hover: "rgba(23, 23, 23, 0.04)", selected: "rgba(228, 220, 152, 0.5)" },
  },
  typography: {
    fontFamily: '"Barlow", system-ui, sans-serif',
    fontWeightMedium: 500, fontWeightBold: 500,
    h1: { fontSize: "2rem", lineHeight: 1.15, fontWeight: 500, letterSpacing: "-0.01em" },
    h2: { fontSize: "1.25rem", lineHeight: "28px", fontWeight: 500 },
    h3: { fontSize: "1.0625rem", lineHeight: "24px", fontWeight: 500 },
    body1: { fontSize: "1rem", lineHeight: "24px" },
    body2: { fontSize: "0.875rem", lineHeight: "20px" },
    caption: { fontSize: "0.8125rem", lineHeight: "20px" },
    button: { fontSize: "0.9375rem", lineHeight: "20px", fontWeight: 500, textTransform: "none" },
  },
  transitions: { easing: { easeInOut: EASE, easeOut: EASE, easeIn: EASE, sharp: EASE }, duration: { shortest: 120, shorter: 150, short: 180, standard: 200 } },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        a: { color: "inherit", textDecorationColor: "rgba(23, 23, 23, 0.3)", textDecorationThickness: 1, textUnderlineOffset: 3 },
        "a:hover": { textDecorationColor: "currentColor" },
        ":focus-visible": { outline: `2px solid ${INK}`, outlineOffset: 2 },
        "@media print": { ".chrome": { display: "none !important" } },
        "@media (prefers-reduced-motion: reduce)": { "*, *::before, *::after": { transition: "none !important", animation: "none !important" } },
      },
    },
    // A press is answered by color, so there is no ripple to download or run.
    MuiButtonBase: { defaultProps: { disableRipple: true }, styleOverrides: { root: { "&.Mui-focusVisible": { outline: `2px solid ${INK}`, outlineOffset: 2 } } } },
    MuiButton: {
      defaultProps: { variant: "outlined", disableElevation: true },
      styleOverrides: {
        root: { minHeight: 40, padding: "8px 16px", "@media (pointer: coarse)": { minHeight: 44 } },
        outlined: { backgroundColor: "#fff", borderColor: "rgba(23, 23, 23, 0.2)", "&:hover": { backgroundColor: "#f4f4f5", borderColor: "rgba(23, 23, 23, 0.2)" } },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          minHeight: 40, padding: 8, whiteSpace: "nowrap", color: INK, backgroundColor: "#fff", borderColor: "rgba(23, 23, 23, 0.2)",
          "@media (pointer: coarse)": { minHeight: 44 },
          "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: GOLD, color: INK },
        },
      },
    },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: "#fff" }, input: { height: 24, padding: "10px 12px" }, notchedOutline: { borderColor: "rgba(23, 23, 23, 0.2)" } } },
    MuiPaper: { defaultProps: { elevation: 0 } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 8, "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: GOLD } } } },
    MuiAccordion: {
      defaultProps: { disableGutters: true, square: true },
      styleOverrides: { root: { backgroundColor: "transparent", borderBottom: "1px solid rgba(23, 23, 23, 0.1)", "&::before": { display: "none" } } },
    },
    MuiAccordionSummary: { styleOverrides: { root: { minHeight: 52, padding: 0, "&:hover": { color: "#000" } }, content: { margin: "12px 0" } } },
    MuiAccordionDetails: { styleOverrides: { root: { padding: "0 0 20px" } } },
    MuiAlert: { styleOverrides: { root: { borderRadius: 8, fontSize: "0.9375rem", color: INK, backgroundColor: "#f8f4dd" } } },
    MuiCheckbox: { defaultProps: { color: "primary" } },
    MuiTableCell: { styleOverrides: { root: { fontSize: "0.9375rem", lineHeight: "24px", padding: "12px 16px 12px 0", verticalAlign: "top", borderColor: "rgba(23, 23, 23, 0.1)" } } },
    MuiLinearProgress: { styleOverrides: { root: { height: 4, borderRadius: 2, backgroundColor: "rgba(23, 23, 23, 0.1)" }, bar: { borderRadius: 2 } } },
  },
});
