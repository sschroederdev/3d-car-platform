import { styled } from "@mui/material/styles";
import { parsePartNumber } from "../lib/partNumber";
import { MONO } from "../theme";

const Tag = styled("span")(({ theme }) => ({
  fontFamily: MONO, fontSize: "0.875em", fontVariantNumeric: "tabular-nums", color: theme.palette.text.secondary, whiteSpace: "nowrap",
  "& b": { fontWeight: 500, color: theme.palette.text.primary, boxShadow: "inset 0 -0.45em 0 rgba(228, 220, 152, 0.75)" },
}));

/** A Ford number with its basic number marked: B4A-2078-A is any year's 2078, so that middle part is what to search a parts counter for. */
export function FordNumber({ n }: { n: string }) {
  const p = parsePartNumber(n);
  const at = p && !p.hardware ? n.toUpperCase().indexOf(p.basic, p.prefix ? p.prefix.length : 0) : -1;
  if (!p || at < 0) return <Tag>{n}</Tag>;
  return <Tag>{n.slice(0, at)}<b>{n.slice(at, at + p.basic.length)}</b>{n.slice(at + p.basic.length)}</Tag>;
}

export const FordNumbers = ({ list }: { list: string[] }) => list.map((n, i) => <span key={n}>{i > 0 && ", "}<FordNumber n={n} /></span>);
