import { useEffect, useState } from "react";
import { vehicle } from "../data";
import { KbEntryView } from "../components/kb/KbEntryView";
import { SerialDecoder } from "../components/kb/SerialDecoder";
import "../components/parts/parts.css";

// shortcut: "common problem" is the kb-problem- id prefix until KbEntry gets a category field.
const isProblem = (id: string) => id.startsWith("kb-problem-");

export function Kb() {
  const [q, setQ] = useState("");
  const target = new URLSearchParams(location.hash.split("?")[1]).get("entry");
  const query = q.trim().toLowerCase();
  const entries = vehicle.kb.filter(
    (e) => e.status === "published" && (!query || `${e.title}\n${e.body}`.toLowerCase().includes(query)),
  );
  const problems = entries.filter((e) => isProblem(e.id));
  const reference = entries.filter((e) => !isProblem(e.id));

  useEffect(() => {
    if (target) document.getElementById(`kb-${target}`)?.scrollIntoView();
  }, [target]);

  const view = (e: (typeof entries)[number]) => <KbEntryView key={e.id} entry={e} open={!!query || e.id === target} />;

  return (
    <main className="page">
      <h1>Knowledge base</h1>
      <label className="parts-search">
        <span>Search the knowledge base</span>
        <input type="search" placeholder="e.g. regulator, firing order" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {entries.length === 0 && <p>No entries match.</p>}
      {problems.length > 0 && <h2>Common problems</h2>}
      {problems.map(view)}
      {reference.length > 0 && <h2>Reference</h2>}
      {reference.map(view)}
      <SerialDecoder />
    </main>
  );
}
