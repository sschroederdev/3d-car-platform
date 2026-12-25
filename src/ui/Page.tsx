import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/** A reading page: title, an optional line above it and an introduction, then the content. */
export function Page({ title, crumb, intro, wide, children }: { title: string; crumb?: ReactNode; intro?: ReactNode; wide?: boolean; children?: ReactNode }) {
  return (
    <Box component="main" sx={{ flex: 1, width: "100%", maxWidth: wide ? 1200 : 960, px: { xs: 4, sm: 8 }, pt: { xs: 6, md: 10 }, pb: 12 }}>
      {crumb && <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>{crumb}</Typography>}
      <Typography variant="h1" sx={{ textWrap: "balance" }}>{title}</Typography>
      {intro && <Typography color="textSecondary" sx={{ mt: 2, maxWidth: "68ch" }}>{intro}</Typography>}
      {children}
    </Box>
  );
}

/** A titled block of a page. */
export function Section({ title, label, children }: { title: ReactNode; label?: string; children: ReactNode }) {
  return (
    <Box component="section" aria-label={label} sx={{ mt: 10 }}>
      <Typography variant="h2" sx={{ mb: 2 }}>{title}</Typography>
      {children}
    </Box>
  );
}
