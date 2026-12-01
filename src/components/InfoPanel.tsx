import type { Vehicle } from "../lib/types";
import { wireLabel } from "../lib/search";
import { ReportForm } from "./ReportForm";

export function InfoPanel({ v, id, onSelect }: { v: Vehicle; id: string; onSelect: (id: string) => void }) {
  const comp = v.components.find((c) => c.id === id);
  const wire = v.wires.find((w) => w.id === id);
  const circuit = v.circuits.find((c) => c.id === (wire?.circuit_id ?? id));
  const kb = v.kb.filter((k) => k.related_ids.includes(id));

  return (
    <aside className="panel">
      {comp && (
        <>
          <h2>{comp.name}</h2>
          <dl>
            <dt>Type</dt><dd>{comp.type}</dd>
            {comp.location && (<><dt>Location</dt><dd>{comp.location}</dd></>)}
            {comp.part_numbers?.length ? (<><dt>Part numbers</dt><dd>{comp.part_numbers.join(", ")}</dd></>) : null}
            {comp.notes && (<><dt>Notes</dt><dd>{comp.notes}</dd></>)}
            <dt>Source</dt><dd>{comp.source_ref}</dd>
          </dl>
        </>
      )}
      {wire && (
        <>
          <h2>{wireLabel(wire.base_color, wire.tracer_color)}</h2>
          <dl>
            <dt>From</dt><dd><a onClick={() => onSelect(wire.from.split(":")[0])}>{wire.from}</a></dd>
            <dt>To</dt><dd><a onClick={() => onSelect(wire.to.split(":")[0])}>{wire.to}</a></dd>
            {wire.gauge && (<><dt>Gauge</dt><dd>{wire.gauge} AWG</dd></>)}
            <dt>Circuit</dt><dd>{circuit?.name}</dd>
            <dt>Confidence</dt><dd>{wire.confidence}</dd>
            <dt>Source</dt><dd>{wire.source_ref}</dd>
          </dl>
        </>
      )}
      {!comp && !wire && circuit && <h2>Circuit: {circuit.name}</h2>}
      {kb.map((k) => (
        <section key={k.id}>
          <h3>{k.title}</h3>
          <p>{k.body}</p>
          <small>Source: {k.source_ref}{k.verified_by ? `, verified by ${k.verified_by}` : ""}</small>
        </section>
      ))}
      <ReportForm key={id} elementId={id} />
    </aside>
  );
}
