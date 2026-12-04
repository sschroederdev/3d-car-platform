import { Fragment } from "react";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { partOf } from "../lib/graph";
import { wireLabel } from "../lib/search";
import type { Connection } from "../lib/types";
import { Badge } from "../components/parts/Badge";
import { basicOf, groupOf } from "../components/parts/basicGroups";
import "../components/parts/parts.css";

const isUrl = (s: string) => /^https?:\/\//.test(s);

function Source({ text }: { text: string }) {
  // source_ref may mix URLs with page refs; link only the http(s) tokens.
  return <>{text.split(/(\s+)/).map((t, i) => isUrl(t) ? <a key={i} href={t} target="_blank" rel="noopener noreferrer">{t}</a> : <Fragment key={i}>{t}</Fragment>)}</>;
}

function ConnItem({ c, other }: { c: Connection; other: string }) {
  const p = vehicle.parts.find((x) => x.id === partOf(other));
  const pin = other.includes(":") ? ` (${other.split(":")[1]})` : "";
  const kind = c.kind === "wire" ? `${wireLabel(c.base_color, c.tracer_color)} wire` : c.kind.replace("_", " ");
  return <li>{kind} {p ? <a href={href.part(p.id)}>{p.name}</a> : other}{pin}</li>;
}

export function PartDetail({ id }: { id: string }) {
  const part = vehicle.parts.find((p) => p.id === id);
  if (!part) {
    return (
      <main className="page part-detail">
        <h1>Part not found</h1>
        <p>No part with id "{id}". <a href={href.parts}>Browse all parts</a></p>
      </main>
    );
  }

  const system = vehicle.systems.find((s) => s.id === part.system_id);
  const basic = basicOf(part);
  const group = groupOf(basic);
  const out = vehicle.connections.filter((c) => partOf(c.from) === id);
  const inc = vehicle.connections.filter((c) => partOf(c.to) === id);
  const kb = vehicle.kb.filter((k) => k.related_ids.includes(id));

  return (
    <main className="page part-detail">
      <p><a href={href.parts}>All parts</a></p>
      <h1>{part.name}</h1>
      <dl>
        <dt>System</dt><dd>{system?.name ?? part.system_id}</dd>
        <dt>Ford numbers</dt><dd>{part.ford_numbers.length ? part.ford_numbers.join(", ") : "None recorded"}</dd>
        {basic && (<><dt>Basic number</dt><dd>{basic}{group && ` (${group.label})`}</dd></>)}
        {part.location && (<><dt>Location</dt><dd>{part.location}</dd></>)}
        {part.pins?.length ? (<><dt>Pins</dt><dd>{part.pins.join(", ")}</dd></>) : null}
        {part.notes && (<><dt>Notes</dt><dd>{part.notes}</dd></>)}
        <dt>Confidence</dt><dd><Badge c={part.confidence} /></dd>
        <dt>Source</dt><dd><Source text={part.source_ref} /></dd>
      </dl>

      {(part.system_id === "electrical" || part.geometry_node) && (
        <div className="views">
          {part.system_id === "electrical" && <a href={href.wiring}>View in wiring diagram</a>}
          {part.geometry_node && <a href={`${href.viewer3d}?part=${encodeURIComponent(part.geometry_node)}`}>View in 3D</a>}
        </div>
      )}

      {inc.length > 0 && (<><h2>Connections in</h2><ul>{inc.map((c) => <ConnItem key={c.id} c={c} other={c.from} />)}</ul></>)}
      {out.length > 0 && (<><h2>Connections out</h2><ul>{out.map((c) => <ConnItem key={c.id} c={c} other={c.to} />)}</ul></>)}

      {kb.length > 0 && (
        <>
          <h2>Related knowledge</h2>
          <ul>{kb.map((k) => <li key={k.id}><a href={href.kb}>{k.title}</a></li>)}</ul>
        </>
      )}
    </main>
  );
}
