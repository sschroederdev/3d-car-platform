import { useMemo, useState } from "react";
import { vehicle as v, diagramUrl } from "../data";
import { buildIndex, highlightConnection, highlightGroup, highlightPart } from "../lib/graph";
import { search, wireLabel } from "../lib/search";
import { track } from "../lib/analytics";
import { Diagram } from "../components/Diagram";
import { InfoPanel } from "../components/InfoPanel";
import { DemandBar } from "../components/DemandBar";

export function Wiring() {
  const idx = useMemo(() => buildIndex(v), []);
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [isolate, setIsolate] = useState(false);
  const [query, setQuery] = useState("");

  const highlight = useMemo(() => {
    if (!selected) return null;
    if (idx.byId.has(selected)) return highlightPart(idx, selected);
    if (v.connections.some((c) => c.id === selected)) return highlightConnection(v, selected);
    if (v.groups.some((g) => g.id === selected)) return highlightGroup(v, selected);
    return null;
  }, [selected, idx]);

  const select = (id: string) => {
    setSelected(id);
    setHistory((h) => [id, ...h.filter((x) => x !== id)].slice(0, 10));
    setQuery("");
    track("highlight", { id });
  };

  const hits = search(v, query);
  const labelOf = (id: string) => {
    const c = v.connections.find((x) => x.id === id);
    if (c) return c.kind === "wire" ? `${wireLabel(c.base_color, c.tracer_color)} (${c.from} to ${c.to})` : c.kind.replace("_", " ");
    return v.parts.find((x) => x.id === id)?.name ?? v.groups.find((x) => x.id === id)?.name ?? id;
  };

  return (
    <>
      <header>
        <h1>{v.name} wiring</h1>
        <p className="sample">Sample layout. Not traced from the 1954 diagram yet.</p>
        <input type="search" aria-label="Search wires, parts and circuits" placeholder='Search: "tail lamp", "generator"' value={query} onChange={(e) => setQuery(e.target.value)} />
        {hits.length > 0 && (
          <ul className="hits">
            {hits.map((h) => (
              <li key={h.kind + h.id}><button type="button" onClick={() => select(h.id)}>{h.label}</button></li>
            ))}
          </ul>
        )}
        <div className="toolbar">
          <label><input type="checkbox" checked={isolate} onChange={(e) => setIsolate(e.target.checked)} /> Isolate circuit</label>
          {selected && <button type="button" onClick={() => setSelected(null)}>Clear</button>}
          {history.length > 1 && (
            <select aria-label="Recently selected" value="" onChange={(e) => e.target.value && select(e.target.value)}>
              <option value="">History</option>
              {history.map((id) => <option key={id} value={id}>{labelOf(id)}</option>)}
            </select>
          )}
        </div>
      </header>
      <main>
        <Diagram url={diagramUrl} highlight={highlight} isolate={isolate} onSelect={select} label={labelOf} />
        {selected && <InfoPanel v={v} id={selected} onSelect={select} />}
      </main>
      <DemandBar />
    </>
  );
}
