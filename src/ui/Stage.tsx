import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import { STAGE } from "../theme";

/** The 3D page's drawing area. `note` says quietly what is still loading. */
export function Stage({ note, busy, children }: { note?: string; busy?: boolean; children?: ReactNode }) {
  return (
    <Box sx={{ position: "relative", flex: { xs: "none", md: 1 }, minWidth: 0, height: { xs: "52dvh", md: "auto" }, minHeight: { md: 0 }, background: STAGE, "& canvas": { touchAction: "none" } }}>
      {children}
      {note && (
        <Box role="status" sx={busy ? { position: "absolute", inset: 0, display: "grid", placeContent: "center", gap: 3, width: 200, m: "auto" } : { position: "absolute", left: 20, bottom: 16 }}>
          <Typography variant="body2" color="textSecondary" align={busy ? "center" : "left"}>{note}</Typography>
          {busy && <LinearProgress sx={{ width: 200 }} />}
        </Box>
      )}
    </Box>
  );
}

/** The controls beside it, or under it on a phone. */
export function Panel({ children }: { children?: ReactNode }) {
  return (
    <Box component="section" aria-label="3D controls" sx={{ width: { xs: "100%", md: 344 }, flex: "none", overflow: { md: "auto" }, p: 5, display: "grid", alignContent: "start", gap: 5, bgcolor: "background.paper", border: 0, borderStyle: "solid", borderColor: "divider", borderWidth: { xs: "1px 0 0", md: "0 0 0 1px" } }}>
      {children}
    </Box>
  );
}
