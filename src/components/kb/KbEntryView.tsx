import type { KbEntry } from "../../lib/types";
import { vehicle } from "../../data";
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
  const parts = vehicle.parts.filter((p) => entry.related_ids.includes(p.id));
  return (
    <details id={`kb-${entry.id}`} className="sys kb-entry" open={open}>
      <summary>{entry.title.replace(/^Common problem: (.)/, (_, first) => first.toUpperCase())}</summary>
      <KbBody body={entry.body} />
      {parts.length > 0 && (
        <>
          <h3>Related parts</h3>
          <ul className="links">{parts.map((p) => <li key={p.id}><a href={href.part(p.id)}>{p.name}</a></li>)}</ul>
        </>
      )}
      <p className="src">Sources: <Source text={entry.source_ref} /></p>
    </details>
  );
}
