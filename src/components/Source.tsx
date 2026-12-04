import { Fragment } from "react";

const isUrl = (s: string) => /^https?:\/\//.test(s);

/** source_ref may mix space-separated URLs with page refs; link only http(s) tokens. */
export function Source({ text }: { text: string }) {
  if (text.trim() === "PLACEHOLDER") return <>Not yet sourced</>;
  return <>{text.split(/(\s+)/).map((t, i) => isUrl(t) ? <a key={i} href={t} target="_blank" rel="noopener noreferrer">{t}</a> : <Fragment key={i}>{t}</Fragment>)}</>;
}
