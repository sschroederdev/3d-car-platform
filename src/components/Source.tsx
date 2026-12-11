import { Fragment } from "react";

const isUrl = (s: string) => /^https?:\/\//.test(s);

/** source_ref may mix space-separated URLs with page refs; link only http(s) tokens, shown by site name. */
export function Source({ text }: { text: string }) {
  if (text.trim() === "PLACEHOLDER") return <>Not yet sourced</>;
  return <>{text.split(/(\s+)/).map((t, i) => isUrl(t) ? <a key={i} href={t} title={t} target="_blank" rel="noopener noreferrer">{t.split("/")[2].replace(/^www\./, "")}</a> : <Fragment key={i}>{t}</Fragment>)}</>;
}
