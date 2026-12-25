import { Component, lazy, Suspense, type ReactNode } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { Panel, Stage } from "../ui/Stage";

// three.js lives in its own chunk, fetched only when this route opens.
const Viewer = lazy(() => import("../three/Viewer"));

export class LoadError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <Typography role="alert" sx={{ p: 8 }}>The 3D model could not load. Check your connection and reload.</Typography>
      : this.props.children;
  }
}

export function Viewer3D() {
  return (
    <Box component="main" sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: { xs: "column", md: "row" }, height: { md: "100dvh" }, maxHeight: { md: "100dvh" } }}>
      <Box component="h1" sx={{ position: "absolute", width: "1px", height: "1px", m: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>3D viewer</Box>
      <LoadError>
        <Suspense fallback={<><Stage note="Loading the car" busy /><Panel /></>}><Viewer /></Suspense>
      </LoadError>
    </Box>
  );
}
