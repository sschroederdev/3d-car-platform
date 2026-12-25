import { styled } from "@mui/material/styles";
import { MONO } from "../theme";

// Lists of facts and links are plain elements under one styled parent. A page can hold hundreds, and one set of styles keeps them cheap.

/** Label left, value right, a hairline between rows, as in a parts catalog. */
export const Facts = styled("dl")(({ theme }) => ({
  display: "grid", gridTemplateColumns: "minmax(96px, max-content) 1fr", margin: theme.spacing(4, 0, 0),
  "& dt, & dd": { margin: 0, padding: theme.spacing(2.5, 0), borderBottom: `1px solid ${theme.palette.divider}`, overflowWrap: "anywhere" },
  "& dt": { paddingRight: theme.spacing(6), color: theme.palette.text.secondary, fontSize: 14, lineHeight: "24px" },
}));

/** Links meant for a thumb: one to a row. */
export const LinkList = styled("ul")(({ theme }) => ({
  listStyle: "none", margin: 0, padding: 0,
  "& > li > a": { display: "inline-block", padding: theme.spacing(2, 0) },
  "& p": { margin: theme.spacing(0, 0, 2), fontSize: 14, lineHeight: "20px", color: theme.palette.text.secondary },
}));

/** Paragraphs and bullet lists from the data. */
export const Prose = styled("div")(({ theme }) => ({
  maxWidth: "68ch",
  "& p": { margin: theme.spacing(0, 0, 3) },
  "& ul": { margin: theme.spacing(0, 0, 3), paddingLeft: 20 },
  "& li + li": { marginTop: 4 },
}));

/** Where a fact comes from. Site names stay whole, and wrap between each other. */
export const Src = styled("p")(({ theme }) => ({
  margin: 0, fontSize: 13, lineHeight: "24px", color: theme.palette.text.secondary, overflowWrap: "anywhere",
  "& .ref": { marginRight: 8 },
}));

export const Mono = styled("span")({ fontFamily: MONO, fontSize: "0.9em", fontVariantNumeric: "tabular-nums" });
