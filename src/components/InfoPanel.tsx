import type { Vehicle } from "../lib/types";
import { wireLabel } from "../lib/search";
import { href } from "../lib/router";
import { partOf } from "../lib/graph";
import { ReportForm } from "./ReportForm";
import { Source } from "./Source";
import { KbBody } from "./kb/KbEntryView";

export function InfoPanel({ v, id, onSelect }: { v: Vehicle; id: string; onSelect: (id: string) => void }) {
  const part = v.parts.find((p) => p.id === id);
  const conn = v.connections.find((c) => c.id === id);
  const group = v.groups.find((g) => g.id === (conn?.group_id ?? id));
  const kb = v.kb.filter((k) => k.related_ids.includes(id));
  const name = (end: string) => {
    const p = v.parts.find((x) => x.id === partOf(end));
    return p ? `${p.name}${end.includes(":") ? ` (${end.split(":")[1]})` : ""}` : end;
  };

  return (
    <aside className="panel">
      {part && (
        <>
          <h2>{part.name}</h2>
          <dl>
            {part.type && (<><dt>Type</dt><dd>{part.type.replace(/_/g, " ")}</dd></>)}
            {part.location && (<><dt>Location</dt><dd>{part.location}</dd></>)}
            {part.ford_numbers.length ? (<><dt>Ford numbers</dt><dd className="mono">{part.ford_numbers.join(", ")}</dd></>) : null}
            {part.notes && (<><dt>Notes</dt><dd>{part.notes}</dd></>)}
            <dt>Source</dt><dd><Source text={part.source_ref} /></dd>
          </dl>
          <p><a href={href.part(part.id)}>Part details</a></p>
        </>
      )}
      {conn && (
        <>
          <h2>{conn.kind === "wire" ? wireLabel(conn.base_color, conn.tracer_color) : conn.kind.replace("_", " ")}</h2>
          <dl>
            <dt>From</dt><dd><button type="button" className="link" onClick={() => onSelect(partOf(conn.from))}>{name(conn.from)}</button></dd>
            <dt>To</dt><dd><button type="button" className="link" onClick={() => onSelect(partOf(conn.to))}>{name(conn.to)}</button></dd>
            {conn.gauge && (<><dt>Gauge</dt><dd>{conn.gauge} AWG</dd></>)}
            {group && (<><dt>Circuit</dt><dd>{group.name}</dd></>)}
            {conn.notes && (<><dt>Notes</dt><dd>{conn.notes}</dd></>)}
            <dt>Confidence</dt><dd>{conn.confidence}</dd>
            <dt>Source</dt><dd><Source text={conn.source_ref} /></dd>
          </dl>
        </>
      )}
      {!part && !conn && group && <h2>Circuit: {group.name}</h2>}
      {kb.map((k) => (
        <section key={k.id}>
          <h3>{k.title}</h3>
          <KbBody body={k.body} />
          <small>Source: <Source text={k.source_ref} />{k.verified_by ? `, verified by ${k.verified_by}` : ""}</small>
        </section>
      ))}
      <ReportForm key={id} elementId={id} />
    </aside>
  );
}
