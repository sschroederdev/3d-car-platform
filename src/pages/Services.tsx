import { useState } from "react";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { matchesWalkthrough } from "../lib/walkthroughs";
import "../components/parts/parts.css";
import "../components/services/services.css";

export function Services() {
  const [query, setQuery] = useState("");
  const shown = vehicle.walkthroughs.filter((w) => w.status === "published" && matchesWalkthrough(w, query));

  return (
    <main className="page">
      <h1>Service walkthroughs</h1>
      <p>Step by step guides for common jobs. Every value cites its page in the factory literature; steps without a source are general shop practice and say so.</p>
      <input type="search" aria-label="Search walkthroughs" placeholder="Search, e.g. timing or thermostat" value={query} onChange={(e) => setQuery(e.target.value)} />
      {shown.length === 0 && <p>No walkthroughs match.</p>}
      {vehicle.systems.map((s) => {
        const list = shown.filter((w) => w.system_id === s.id);
        if (!list.length) return null;
        return (
          <section key={s.id} aria-label={s.name}>
            <h2>{s.name}</h2>
            <ul className="svc-list">
              {list.map((w) => (
                <li key={w.id}>
                  <a href={href.service(w.id)}>
                    <span className="name">{w.title}</span>
                    <span className="meta">{w.steps.length} steps, {w.difficulty}</span>
                    <span className="sum">{w.summary}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
