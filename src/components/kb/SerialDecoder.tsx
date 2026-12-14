import { useState } from "react";
import { decodeSerial } from "../../lib/serial";

const FIELDS = [["engine", "Engine"], ["year", "Year"], ["plant", "Plant"], ["body", "Body"], ["sequence", "Unit number"]] as const;

export function SerialDecoder() {
  const [q, setQ] = useState("");
  const s = q.trim() ? decodeSerial(q) : null;
  return (
    <section className="serial">
      <h2>Serial number decoder</h2>
      <input aria-label="1954 car serial number" placeholder="e.g. U4FG123456" value={q} onChange={(e) => setQ(e.target.value)} autoCapitalize="characters" spellCheck={false} />
      {q.trim() && !s && <p>A 1954 serial has an engine letter, the digit 4, a plant letter, a body letter and then the unit number.</p>}
      {s && (
        <dl>
          {FIELDS.map(([k, name]) => (
            <div key={k}>
              <dt>{name}{k !== "sequence" && ` (${s[k].code})`}</dt>
              <dd>{s[k].value ?? "Unknown code"}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
