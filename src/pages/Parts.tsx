import { useState } from "react";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { Badge } from "../components/parts/Badge";
import { groupParts, matches } from "../components/parts/basicGroups";
import "../components/parts/parts.css";

export function Parts() {
  const [query, setQuery] = useState("");
  const filtering = query.trim() !== "";

  return (
    <main className="page">
      <h1>Parts</h1>
      <label className="parts-search">
        <span>Filter by name, Ford number or id</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. B4A-2078, 2035, wheel cylinder" />
      </label>
      {vehicle.systems.map((s) => {
        const all = vehicle.parts.filter((p) => p.system_id === s.id);
        const shown = all.filter((p) => matches(p, query));
        if (filtering && !shown.length) return null;
        return (
          <details key={s.id} className="sys" open={filtering || undefined}>
            <summary>{s.name} <span className="count">{filtering ? `${shown.length} of ${all.length}` : all.length}</span></summary>
            {!all.length && <p className="empty">No parts entered yet.</p>}
            {groupParts(shown).map((g) => (
              <section key={g.key} aria-label={`${s.name}: ${g.label}`}>
                <h2>{g.label}</h2>
                <ul className="part-list">
                  {g.parts.map((p) => (
                    <li key={p.id}>
                      <a href={href.part(p.id)}>
                        <span className="name">{p.name}</span>
                        <span className="leader" aria-hidden="true" />
                        <span className="num">{p.ford_numbers.join(", ")}</span>
                        <Badge c={p.confidence} />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </details>
        );
      })}
      {filtering && !vehicle.parts.some((p) => matches(p, query)) && <p>No parts match "{query.trim()}".</p>}
    </main>
  );
}
