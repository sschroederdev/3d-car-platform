import { useEffect, useState } from "react";
import { profile, vehicle } from "../data";
import { href } from "../lib/router";
import { decodeValue, loadDraft, saveDraft } from "../lib/profile";
import type { Field } from "../lib/codes";
import type { ProfileField } from "../lib/types";
import { Source } from "../components/Source";
import "../components/parts/parts.css";
import "../components/car/car.css";

const CERT: Record<Field["certainty"], string> = { sourced: "sourced", inferred: "pattern, check on the car", unknown: "unknown code" };
const partName = (id: string) => vehicle.parts.find((p) => p.id === id)?.name ?? id;

function Decoded({ fields }: { fields: Field[] }) {
  return (
    <dl className="car-decoded">
      {fields.map((f, i) => (
        <div key={i} style={{ display: "contents" }}>
          <dt>{f.label} <span className="mono">({f.code})</span></dt>
          <dd>
            {f.value ?? "Not in any source found"}
            <span className={`car-cert ${f.certainty}`}>{CERT[f.certainty]}</span>
            {f.note && <span className="note">{f.note}</span>}
            {f.source && <span className="src"><Source text={f.source} /></span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function FieldCard({ field, draft, onChange }: { field: ProfileField; draft: string | undefined; onChange: (v: string) => void }) {
  const value = draft ?? field.value ?? "";
  const decoded = value.trim() ? decodeValue(field.decoder, value) : null;
  const isPhoto = field.decoder === "photo";
  return (
    <section className="car-field" id={`field-${field.id}`} aria-label={field.label}>
      <h2>{field.label}</h2>
      <p className="where">{field.where}</p>
      {!isPhoto && (
        <input aria-label={field.label} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Type what is stamped" autoCapitalize="characters" spellCheck={false} />
      )}
      <p className="status">
        {field.value !== null ? <>Recorded: <span className="mono">{field.value}</span> ({field.source_ref})</> : isPhoto ? "Photo not in yet." : "Not read yet."}
        {draft !== undefined && draft !== (field.value ?? "") && " Your entry is saved on this device only."}
      </p>
      {value.trim() && !isPhoto && (decoded ? <Decoded fields={decoded} /> : <p className="status">That does not look like a {field.label.toLowerCase()}. Check the photo and type it as stamped.</p>)}
      <p><strong>Photo:</strong> {field.photo}</p>
      <details>
        <summary>What it decides</summary>
        <ul className="car-affects">
          {field.affects.map((d, i) => (
            <li key={i}>
              {d.why}{" "}
              {d.part_ids.length > 0 && <>Parts: {d.part_ids.map((id, j) => <span key={id}>{j > 0 && ", "}<a href={href.part(id)}>{partName(id)}</a></span>)}.</>}
              <span className="src"> <Source text={d.source_ref} /></span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

export function CarProfilePage() {
  const [draft, setDraft] = useState<Record<string, string>>(() => loadDraft());
  useEffect(() => saveDraft(draft), [draft]);
  const target = new URLSearchParams(location.hash.split("?")[1]).get("field");
  useEffect(() => {
    if (target) document.getElementById(`field-${target}`)?.scrollIntoView();
  }, [target]);
  const read = profile.fields.filter((f) => f.value !== null).length;

  return (
    <main className="page">
      <h1>{profile.name}</h1>
      <p>
        The codes stamped on the car decide which parts fit. Read each one off the car, type it here to decode it, and send a photo so it can go into the record.
        {` ${read} of ${profile.fields.length} recorded.`}
      </p>
      <p className="svc-note">Decoded values say where they come from. "Pattern" means it follows a Ford scheme seen in other years and needs checking on this car.</p>
      {profile.fields.map((f) => (
        <FieldCard key={f.id} field={f} draft={draft[f.id]} onChange={(v) => setDraft((d) => ({ ...d, [f.id]: v }))} />
      ))}
    </main>
  );
}
