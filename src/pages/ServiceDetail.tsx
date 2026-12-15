import { lazy, Suspense, useEffect, useState } from "react";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { loadDone, partIdsOf, saveDone } from "../lib/walkthroughs";
import type { Part, ServiceStep, Walkthrough } from "../lib/types";
import { Badge } from "../components/parts/Badge";
import { Source } from "../components/Source";
import { KbBody } from "../components/kb/KbEntryView";
import "../components/parts/parts.css";
import "../components/services/services.css";
import { LoadError } from "./Viewer3D";

// three.js lives in its own chunk, fetched only when someone opens the 3D walk-through.
const StepView = lazy(() => import("../three/StepView"));

const partsById = new Map(vehicle.parts.map((p) => [p.id, p]));
const query = () => new URLSearchParams(location.hash.split("?")[1]);

function PartLinks({ ids }: { ids: string[] }) {
  const parts = ids.map((id) => partsById.get(id)).filter((p): p is Part => !!p);
  return (
    <ul className="svc-parts">
      {parts.map((p) => (
        <li key={p.id}>
          <a href={href.part(p.id)}>{p.name}</a>
          {p.geometry_node && <a className="svc-3d" href={href.viewer3dPart(p.geometry_node)} aria-label={`${p.name} in 3D`}>3D</a>}
        </li>
      ))}
    </ul>
  );
}

function Step({ w, step, n, done, onToggle, onShow3d }: { w: Walkthrough; step: ServiceStep; n: number; done: boolean; onToggle: () => void; onShow3d?: () => void }) {
  const specs = (step.spec_refs ?? []).map((i) => w.specs[i]);
  return (
    <li className={`svc-step${done ? " done" : ""}`}>
      <label className="svc-check">
        <input type="checkbox" checked={done} onChange={onToggle} />
        <span className="svc-n">{n}</span>
        <span className="svc-title">{step.title}</span>
      </label>
      <div className="svc-body">
        <KbBody body={step.text} />
        {step.caution && <p className="svc-caution"><strong>Caution:</strong> {step.caution}</p>}
        {specs.length > 0 && (
          <dl className="svc-inline-specs">
            {specs.map((s) => <div key={s.label}><dt>{s.label}</dt><dd className="svc-val">{s.value}</dd></div>)}
          </dl>
        )}
        {(step.part_ids?.length ?? 0) > 0 && <PartLinks ids={step.part_ids!} />}
        {onShow3d && <button type="button" className="svc-show3d" onClick={onShow3d}>Show this step in 3D</button>}
        <p className="src">{step.source_ref ? <>Source: <Source text={step.source_ref} /></> : "General shop practice, not from a factory source."}</p>
      </div>
    </li>
  );
}

export function ServiceDetail({ id }: { id: string }) {
  const w = vehicle.walkthroughs.find((x) => x.id === id);
  const [done, setDone] = useState(() => loadDone(id));
  const [oneAtATime, setOneAtATime] = useState(() => query().has("step"));
  // A link can open the guide at one step, in 3D: #/service/<id>?step=4&view=3d
  const [current, setCurrent] = useState(() => { const n = Number(query().get("step")); return Number.isInteger(n) && n >= 1 ? n - 1 : 0; });
  const [in3d, setIn3d] = useState(() => query().get("view") === "3d");
  // Keep the address in step with the page, so it can be bookmarked or sent to a helper. replaceState fires no hashchange, so the page does not reload.
  useEffect(() => {
    if (in3d || oneAtATime) history.replaceState(null, "", href.serviceStep(id, current + 1, in3d));
    else if (location.hash.includes("?")) history.replaceState(null, "", href.service(id));
  }, [id, current, in3d, oneAtATime]);
  useEffect(() => saveDone(id, done), [id, done]);

  if (!w) {
    return (
      <main className="page">
        <h1>Walkthrough not found</h1>
        <p>No walkthrough with id "{id}". <a href={href.services}>All walkthroughs</a></p>
      </main>
    );
  }

  if (current > w.steps.length - 1) setCurrent(w.steps.length - 1);
  const system = vehicle.systems.find((s) => s.id === w.system_id);
  const toggle = (i: number) => setDone((d) => { const n = new Set(d); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const single = oneAtATime || in3d;
  const shown = single ? [current] : w.steps.map((_, i) => i);
  const show3d = (i: number) => { setCurrent(i); setIn3d(true); };
  const last = w.steps.length - 1;

  return (
    <main className="page svc">
      <p className="svc-crumb"><a href={href.services}>Service walkthroughs</a> / {system?.name ?? w.system_id}</p>
      <h1>{w.title}</h1>
      {w.status === "draft" && <p className="svc-caution" role="note"><strong>Draft:</strong> this guide has not been checked against the manual yet.</p>}
      <p>{w.summary}</p>
      <dl className="svc-facts">
        <dt>Applies to</dt><dd>{w.applies_to}</dd>
        <dt>Difficulty</dt><dd>{w.difficulty}</dd>
        {w.interval && (<><dt>Interval</dt><dd>{w.interval}</dd></>)}
      </dl>

      <div className="svc-cols">
        <section aria-label="Tools"><h2>Tools</h2><ul>{w.tools.map((t) => <li key={t}>{t}</li>)}</ul></section>
        {w.supplies.length > 0 && <section aria-label="Supplies"><h2>Supplies</h2><ul>{w.supplies.map((t) => <li key={t}>{t}</li>)}</ul></section>}
      </div>

      <h2>Parts involved</h2>
      <PartLinks ids={partIdsOf(w)} />

      <h2>Specifications</h2>
      <p className="svc-note">Values marked unverified were read off a scan of the factory manual and still need checking against the page.</p>
      <table className="svc-specs">
        <tbody>
          {w.specs.map((s) => (
            <tr key={s.label}>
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

      <div className="svc-steps-head">
        <h2>Steps</h2>
        <span className="count" aria-live="polite">{done.size} of {w.steps.length} done</span>
        <div className="toolbar">
          <button type="button" aria-pressed={in3d} onClick={() => setIn3d(!in3d)}>Walk through in 3D</button>
          <label><input type="checkbox" checked={single} disabled={in3d} onChange={(e) => setOneAtATime(e.target.checked)} /> One step at a time</label>
          <button type="button" onClick={() => setDone(new Set())} disabled={!done.size}>Clear ticks</button>
          <button type="button" onClick={() => print()}>Print</button>
        </div>
      </div>
      <div className={in3d ? "svc-walk" : undefined}>
        {in3d && (
          <LoadError>
            <Suspense fallback={<p className="svc-note">Loading the 3D model...</p>}>
              <StepView w={w} index={current} />
            </Suspense>
          </LoadError>
        )}
        <ol className="svc-steps">
          {shown.map((i) => <Step key={i} w={w} step={w.steps[i]} n={i + 1} done={done.has(i)} onToggle={() => toggle(i)} onShow3d={in3d ? undefined : () => show3d(i)} />)}
        </ol>
      </div>
      {single && (
        <div className="toolbar svc-pager">
          <button type="button" onClick={() => setCurrent((c) => c - 1)} disabled={current === 0}>Previous</button>
          <span>Step {current + 1} of {w.steps.length}</span>
          <button type="button" onClick={() => { setDone((d) => new Set(d).add(current)); setCurrent((c) => Math.min(c + 1, last)); }} disabled={current === last && done.has(last)}>
            {current === last ? "Mark done" : "Done, next"}
          </button>
        </div>
      )}

      <p className="src">Sources: <Source text={w.source_ref} /></p>
    </main>
  );
}
