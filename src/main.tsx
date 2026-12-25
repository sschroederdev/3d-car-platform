import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { App } from "./App";
import { parseHash } from "./lib/router";
import { theme } from "./theme";
import { prefetchCar } from "./three/file";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-400.css";

// Opened on the 3D page: fetch the car alongside the 3D code, not after it.
if (parseHash(location.hash).page === "3d") prefetchCar();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
);

// With the first page up, fetch what the others need, so they open at once.
const later = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 1000));
window.addEventListener("load", () => later(() => {
  void Promise.all([import("./pages/PartDetail"), import("./pages/Services"), import("./pages/ServiceDetail"), import("./pages/Kb"), import("./pages/CarProfile")]).catch(() => {});
}));

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
}
