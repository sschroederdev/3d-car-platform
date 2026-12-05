import type { KbEntry } from "../../lib/types";
import { href } from "../../lib/router";
import { Source } from "../Source";
import { parseBody } from "./parseBody";

export function KbBody({ body }: { body: string }) {
  return (
    <>
      {parseBody(body).map((b, i) => (
        <div key={i}>
          {b.text.length > 0 && <p>{b.text.join(" ")}</p>}
          {b.items.length > 0 && <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>}
        </div>
      ))}
    </>
  );
}

export function KbEntryView({ entry, open }: { entry: KbEntry; open?: boolean }) {
  return (
    <details id={`kb-${entry.id}`} className="sys kb-entry" open={open}>
      <summary>{entry.title}</summary>
      <KbBody body={entry.body} />
      {entry.related_ids.length > 0 && (
        <p>Related parts: {entry.related_ids.map((id, i) => (
          <span key={id}>{i > 0 && ", "}<a href={href.part(id)}>{id}</a></span>
        ))}</p>
      )}
      <p className="kb-src">Sources ({entry.source_type}): <Source text={entry.source_ref} /></p>
    </details>
  );
}
