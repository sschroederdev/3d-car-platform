import { Fragment } from "react";

const isUrl = (s: string) => /^https?:\/\//.test(s);
/** Site name, plus the page for links into a PDF (#page=8). */
const label = (u: string) => u.split("/")[2].replace(/^www\./, "") + (/#page=\d+$/.test(u) ? ` p.${u.split("#page=")[1]}` : "");

/** source_ref may mix space-separated URLs with page refs; link only http(s) tokens, shown by site name. */
export function Source({ text }: { text: string }) {
  return <>{text.split(/(\s+)/).map((t, i) => isUrl(t) ? <a key={i} href={t} title={t} target="_blank" rel="noopener noreferrer">{label(t)}</a> : <Fragment key={i}>{t}</Fragment>)}</>;
}
