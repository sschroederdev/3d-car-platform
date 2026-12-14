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
      <p>Parts marked factory are in Ford's 1954 shop manual supplement or on its specification sheet. The rest come mostly from vendor listings and forum posts, so check them before you order.</p>
      <input type="search" aria-label="Search parts" placeholder="Search by name or Ford number" value={query} onChange={(e) => setQuery(e.target.value)} />
      {vehicle.systems.map((s) => {
        const shown = vehicle.parts.filter((p) => p.system_id === s.id && matches(p, query));
        if (!shown.length) return null;
        return (
          <details key={s.id} className="sys" open={filtering || undefined}>
            <summary>{s.name} <span className="count">{shown.length}</span></summary>
            {groupParts(shown).map((g) => (
              <section key={g.key} aria-label={`${s.name}: ${g.label}`}>
                <h2>{g.label}</h2>
                <ul className="part-list">
                  {g.parts.map((p) => (
                    <li key={p.id}>
                      <a href={href.part(p.id)}>
                        <span className="name">{p.name}</span>
                        {p.confidence !== "unverified" && <Badge c={p.confidence} />}
                        {p.ford_numbers.length > 0 && <><span className="leader" aria-hidden="true" /><span className="mono">{p.ford_numbers.join(", ")}</span></>}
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
