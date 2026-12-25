import { styled } from "@mui/material/styles";
import type { Confidence } from "../../lib/types";

const COLOR: Record<Confidence, string> = { factory: "#2f6b4f", verified: "#2b5a8a", unverified: "transparent" };

/** How sure a value is, as a paint chip: filled once Ford or a real car backs it, an empty outline until then. */
const Chip = styled("span")(({ theme }) => ({
  flex: "none", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, lineHeight: "20px", color: theme.palette.text.secondary, whiteSpace: "nowrap",
  "&::before": { content: '""', width: 10, height: 10, borderRadius: 2, background: "var(--chip)", boxShadow: "inset 0 0 0 1px rgba(23, 23, 23, 0.35)" },
}));

export const Badge = ({ c }: { c: Confidence }) => <Chip style={{ "--chip": COLOR[c] } as React.CSSProperties}>{c}</Chip>;
