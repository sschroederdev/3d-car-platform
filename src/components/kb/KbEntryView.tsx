import type { KbEntry } from "../../lib/types";
import { href } from "../../lib/router";

/** Blocks split on blank lines; a block's "- " lines become a list, any line before them a lead paragraph. */
export function parseBody(body: string): { text: string[]; items: string[] }[] {
  return body.split(/\n\s*\n/).map((block) => {
    const lines = block.split("\n");
    return {
      text: lines.filter((l) => !l.startsWith("- ")),
      items: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)),
    };
  });
}

/** source_ref holds space-separated URLs; anything that is not http(s) is shown as plain text. */
export const sourceTokens = (ref: string) => ref.split(/\s+/).filter(Boolean);
const isUrl = (s: string) => /^https?:\/\//.test(s);

export function KbEntryView({ entry, open }: { entry: KbEntry; open?: boolean }) {
  const sources = sourceTokens(entry.source_ref);
  return (
    <details open={open} style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 6, padding: "10px 12px", marginBottom: 8 }}>
      <summary style={{ fontWeight: 600, cursor: "pointer" }}>{entry.title}</summary>
      {parseBody(entry.body).map((b, i) => (
        <div key={i}>
          {b.text.length > 0 && <p>{b.text.join(" ")}</p>}
          {b.items.length > 0 && <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>}
        </div>
      ))}
      {entry.related_ids.length > 0 && (
        <p>Related parts: {entry.related_ids.map((id, i) => (
          <span key={id}>{i > 0 && ", "}<a href={href.part(id)}>{id}</a></span>
        ))}</p>
      )}
      <p style={{ fontSize: 13, color: "#555" }}>Sources ({entry.source_type}):</p>
      <ul style={{ fontSize: 13, overflowWrap: "anywhere" }}>
        {sources.map((s) => (
          <li key={s}>{isUrl(s) ? <a href={s} target="_blank" rel="noopener noreferrer">{s}</a> : s}</li>
        ))}
      </ul>
    </details>
  );
}
