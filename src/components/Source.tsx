const isUrl = (s: string) => /^https?:\/\//.test(s);
/** Site name, plus the page for links into a PDF (#page=8). */
const label = (u: string) => u.split("/")[2].replace(/^www\./, "") + (/#page=\d+$/.test(u) ? ` p.${u.split("#page=")[1]}` : "");

/** source_ref may mix space-separated URLs with page refs. Links only http(s) tokens, and keeps "p.24" with the link before it. */
export function Source({ text }: { text: string }) {
  const refs: { url?: string; name: string; rest: string[] }[] = [];
  const seen: Record<string, number> = {};
  for (const t of text.split(/\s+/).filter(Boolean)) {
    if (isUrl(t)) {
      const name = label(t);
      const n = (seen[name] = (seen[name] ?? 0) + 1);
      refs.push({ url: t, name: n > 1 ? `${name} (${n})` : name, rest: [] });
    } else if (refs.length) refs[refs.length - 1].rest.push(t);
    else refs.push({ name: "", rest: [t] });
  }
  return (
    <>
      {refs.map((r, i) => (
        <span key={i} className="ref">
          {r.url && <a href={r.url} title={r.url} target="_blank" rel="noopener noreferrer">{r.name}</a>}
          {r.rest.length > 0 && ` ${r.rest.join(" ")}`}{" "}
        </span>
      ))}
    </>
  );
}
