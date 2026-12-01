import { useMemo, useState } from "react";
import { vehicle as v, diagramUrl } from "./data";
import { buildIndex, highlightCircuit, highlightComponent, highlightWire } from "./lib/graph";
import { search } from "./lib/search";
import { track } from "./lib/analytics";
import { Diagram } from "./components/Diagram";
import { InfoPanel } from "./components/InfoPanel";
import { DemandBar } from "./components/DemandBar";

export function App() {
  const idx = useMemo(() => buildIndex(v), []);
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [isolate, setIsolate] = useState(false);
  const [query, setQuery] = useState("");

  const highlight = useMemo(() => {
    if (!selected) return null;
    if (idx.byId.has(selected)) return highlightComponent(idx, selected);
    if (v.wires.some((w) => w.id === selected)) return highlightWire(v, selected);
    if (v.circuits.some((c) => c.id === selected)) return highlightCircuit(v, selected);
    return null;
  }, [selected, idx]);

  const select = (id: string) => {
    setSelected(id);
    setHistory((h) => [id, ...h.filter((x) => x !== id)].slice(0, 10));
    setQuery("");
    track("highlight", { id });
  };

  const hits = search(v, query);

  return (
    <div className="app">
      <header>
        <h1>{v.name} wiring</h1>
        <input type="search" placeholder='Search: "black with green tracer", "tail lamp"' value={query} onChange={(e) => setQuery(e.target.value)} />
        {hits.length > 0 && (
          <ul className="hits">
            {hits.map((h) => (
              <li key={h.kind + h.id}><button onClick={() => select(h.id)}>{h.label}</button></li>
            ))}
          </ul>
        )}
        <div className="toolbar">
          <label><input type="checkbox" checked={isolate} onChange={(e) => setIsolate(e.target.checked)} /> Isolate circuit</label>
          {selected && <button onClick={() => setSelected(null)}>Clear</button>}
          {history.length > 1 && (
            <select value="" onChange={(e) => e.target.value && select(e.target.value)}>
              <option value="">History</option>
              {history.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          )}
        </div>
      </header>
      <main>
        <Diagram url={diagramUrl} highlight={highlight} isolate={isolate} onSelect={select} />
        {selected && <InfoPanel v={v} id={selected} onSelect={select} />}
      </main>
      <DemandBar />
      <footer>Not affiliated with or endorsed by Ford Motor Company. Data licensed CC BY 4.0.</footer>
    </div>
  );
}
