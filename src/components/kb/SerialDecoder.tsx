import { useState } from "react";
import { decodeSerial, type SerialField } from "../../lib/serial";

const FIELDS = ["engine", "year", "plant", "body", "sequence"] as const;

function value(f: SerialField) {
  if (f.readings) return `${f.readings.join(" or ")} (sources disagree)`;
  return f.value ?? "Unknown code";
}

export function SerialDecoder() {
  const [q, setQ] = useState("");
  const s = q.trim() ? decodeSerial(q) : null;
  return (
    <section className="serial">
      <h2>Serial number decoder</h2>
      <label className="parts-search">
        <span>1954 car serial, e.g. U4FG123456</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} autoCapitalize="characters" spellCheck={false} />
      </label>
      {q.trim() && !s && <p>Not a 1954 serial: expected engine letter, 4, plant letter, body letter, then digits.</p>}
      {s && (
        <dl>
          {FIELDS.map((k) => (
            <div key={k}>
              <dt>{k} ({s[k].code})</dt>
              <dd>{value(s[k])} <span className={`badge badge-${s[k].certainty === "sourced" ? "verified" : "unverified"}`}>{s[k].certainty}</span></dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
