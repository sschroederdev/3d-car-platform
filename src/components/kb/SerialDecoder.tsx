import { useState } from "react";
import { decodeSerial } from "../../lib/serial";

const FIELDS = ["engine", "year", "plant", "body", "sequence"] as const;

export function SerialDecoder() {
  const [q, setQ] = useState("");
  const s = q.trim() ? decodeSerial(q) : null;
  return (
    <section className="serial">
      <h2>Serial number decoder</h2>
      <input aria-label="1954 car serial" placeholder="e.g. U4FG123456" value={q} onChange={(e) => setQ(e.target.value)} autoCapitalize="characters" spellCheck={false} />
      {q.trim() && !s && <p>Not a 1954 serial: expected engine letter, 4, plant letter, body letter, then digits.</p>}
      {s && (
        <dl>
          {FIELDS.map((k) => (
            <div key={k}>
              <dt>{k} ({s[k].code})</dt>
              <dd>{s[k].value ?? "Unknown code"}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
