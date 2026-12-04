import { useState } from "react";
import { vehicle } from "../data";
import { KbEntryView } from "../components/kb/KbEntryView";

// shortcut: "common problem" is the kb-problem- id prefix until KbEntry gets a category field.
const isProblem = (id: string) => id.startsWith("kb-problem-");

export function Kb() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const entries = vehicle.kb.filter(
    (e) => e.status === "published" && (!query || `${e.title}\n${e.body}`.toLowerCase().includes(query)),
  );
  const problems = entries.filter((e) => isProblem(e.id));
  const reference = entries.filter((e) => !isProblem(e.id));

  return (
    <main className="page">
      <h1>Knowledge base</h1>
      <input
        type="search"
        aria-label="Search the knowledge base"
        placeholder="Search, e.g. regulator, firing order"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        style={{ width: "100%", padding: 10, fontSize: 16, border: "1px solid #bbb", borderRadius: 6, marginBottom: 12 }}
      />
      {entries.length === 0 && <p>No entries match.</p>}
      {problems.length > 0 && <h2>Common problems</h2>}
      {problems.map((e) => <KbEntryView key={e.id} entry={e} open={!!query} />)}
      {reference.length > 0 && <h2>Reference</h2>}
      {reference.map((e) => <KbEntryView key={e.id} entry={e} open={!!query} />)}
    </main>
  );
}
