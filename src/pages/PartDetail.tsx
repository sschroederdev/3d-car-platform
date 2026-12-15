import { profile, vehicle } from "../data";
import { fieldsForPart } from "../lib/profile";
import { href } from "../lib/router";
import { partOf } from "../lib/graph";
import { wireLabel } from "../lib/search";
import type { Connection } from "../lib/types";
import { Badge } from "../components/parts/Badge";
import { Source } from "../components/Source";
import { walkthroughsForPart } from "../lib/walkthroughs";
import { placeOfPart } from "../lib/assemblies";
import "../components/parts/parts.css";
import "../components/services/services.css";

function ConnItem({ c, partId }: { c: Connection; partId: string }) {
  const other = partOf(c.from) === partId ? c.to : c.from;
  const p = vehicle.parts.find((x) => x.id === partOf(other));
  const pin = other.includes(":") ? ` (${other.split(":")[1]})` : "";
  const kind = c.base_color ? `${wireLabel(c.base_color, c.tracer_color)} wire` : c.kind.replace("_", " ");
  return <li>{p ? <a href={href.part(p.id)}>{p.name}</a> : other}{pin} by {kind}{c.notes && <p className="note">{c.notes}</p>}</li>;
}

export function PartDetail({ id }: { id: string }) {
  const part = vehicle.parts.find((p) => p.id === id);
  if (!part) {
    return (
      <main className="page part-detail">
        <h1>Part not found</h1>
        <p>The parts list has no "{id}". <a href={href.parts}>Browse all parts</a></p>
      </main>
    );
  }

  const system = vehicle.systems.find((s) => s.id === part.system_id);
  const connections = vehicle.connections.filter((c) => [c.from, c.to].some((end) => partOf(end) === id));
  const kb = vehicle.kb.filter((k) => k.related_ids.includes(id));
  const services = walkthroughsForPart(vehicle.walkthroughs, id);
  const decidedBy = fieldsForPart(profile, id);
  const place = placeOfPart(vehicle.assemblies, id);

  return (
    <main className="page part-detail">
      <h1>{part.name}</h1>
      <dl>
        <dt>System</dt><dd>{system?.name ?? part.system_id}</dd>
        <dt>Ford numbers</dt><dd className="mono">{part.ford_numbers.length ? part.ford_numbers.join(", ") : "None recorded"}</dd>
        {!part.ford_numbers.length && part.basic_number && (<><dt>Basic number</dt><dd className="mono">{part.basic_number}</dd></>)}
        {part.location && (<><dt>Location</dt><dd>{part.location}</dd></>)}
        {place && (
          <>
            <dt>Assembly</dt>
            <dd>
              {place.path.map((a) => a.name).join(" / ")}
              {place.quantity && <> ({place.quantity.qty} per assembly, <Source text={place.quantity.source_ref} />)</>}
            </dd>
          </>
        )}
        {part.notes && (<><dt>Notes</dt><dd>{part.notes}</dd></>)}
        <dt>Confidence</dt><dd><Badge c={part.confidence} /></dd>
        <dt>Source</dt><dd className="src"><Source text={part.source_ref} /></dd>
      </dl>

      {(part.specs?.length ?? 0) > 0 && (
        <>
          <h2>Specifications</h2>
          <table className="svc-specs">
            <tbody>
              {part.specs!.map((s) => (
                <tr key={`${s.label} ${s.value}`}>
                  <th scope="row">{s.label}</th>
                  <td>
                    <span className="svc-val">{s.value}</span>
                    {s.notes && <span className="svc-spec-note">{s.notes}</span>}
                    <span className="svc-spec-src"><Badge c={s.confidence} /> <Source text={s.source_ref} /></span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {part.geometry_node && <a className="btn" href={href.viewer3dPart(part.geometry_node)}>View in 3D</a>}

      {connections.length > 0 && (<><h2>Connects to</h2><ul className="links">{connections.map((c) => <ConnItem key={c.id} c={c} partId={id} />)}</ul></>)}

      {services.length > 0 && (
        <>
          <h2>Service walkthroughs</h2>
          <ul className="links">{services.map((w) => <li key={w.id}><a href={href.service(w.id)}>{w.title}</a></li>)}</ul>
        </>
      )}

      {decidedBy.length > 0 && (
        <>
          <h2>Depends on your car</h2>
          <ul className="links">{decidedBy.map((f) => <li key={f.id}><a href={href.carField(f.id)}>{f.label}</a>{f.value !== null && <span className="mono"> {f.value}</span>}</li>)}</ul>
        </>
      )}

      {kb.length > 0 && (
        <>
          <h2>Related knowledge</h2>
          <ul className="links">{kb.map((k) => <li key={k.id}><a href={href.kbEntry(k.id)}>{k.title}</a></li>)}</ul>
        </>
      )}
    </main>
  );
}
