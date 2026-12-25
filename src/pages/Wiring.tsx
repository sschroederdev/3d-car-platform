import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import NativeSelect from "@mui/material/NativeSelect";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { vehicle as v, diagramUrl } from "../data";
import { buildIndex, highlightConnection, highlightGroup, highlightPart } from "../lib/graph";
import { search, wireLabel } from "../lib/search";
import { track } from "../lib/analytics";
import { Diagram } from "../components/Diagram";
import { InfoPanel } from "../components/InfoPanel";
import { DemandBar } from "../components/DemandBar";
import { SearchField } from "../ui/SearchField";
import "./wiring.css";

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
    <Box sx={{ flex: 1, display: "flex", flexDirection: "column", height: { md: "100dvh" } }}>
      <Box component="header" sx={{ position: "relative", px: 6, py: 4, bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h1" sx={{ mb: 4 }}>{v.name} wiring</Typography>
        <SearchField label="Search wires, parts and circuits" placeholder="Search, e.g. tail lamp" value={query} onChange={setQuery} />
        {hits.length > 0 && (
          <Paper sx={{ position: "absolute", left: 24, right: 24, zIndex: 5, mt: 1, maxHeight: "50vh", overflow: "auto", border: 1, borderColor: "divider", borderRadius: 1.5, boxShadow: "0 8px 24px rgba(0, 0, 0, 0.06)" }}>
            <List sx={{ p: 1 }}>{hits.map((h) => <ListItemButton key={h.kind + h.id} component="button" type="button" nativeButton onClick={() => select(h.id)} sx={{ width: "100%", border: 0, bgcolor: "transparent", font: "inherit" }}>{h.label}</ListItemButton>)}</List>
          </Paper>
        )}
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, alignItems: "center", mt: 2 }}>
          <FormControlLabel control={<Checkbox checked={isolate} onChange={(e) => setIsolate(e.target.checked)} />} label="Isolate circuit" />
          {selected && <Button onClick={() => setSelected(null)}>Clear</Button>}
          {history.length > 1 && (
            <NativeSelect value="" onChange={(e) => e.target.value && select(e.target.value)} slotProps={{ input: { "aria-label": "Recently selected" } }}>
              <option value="">History</option>
              {history.map((id) => <option key={id} value={id}>{labelOf(id)}</option>)}
            </NativeSelect>
          )}
        </Box>
      </Box>
      <Box component="main" sx={{ flex: 1, minHeight: 0, display: "flex", flexDirection: { xs: "column", md: "row" } }}>
        <Diagram url={diagramUrl} highlight={highlight} isolate={isolate} onSelect={select} label={labelOf} />
        {selected && <InfoPanel v={v} id={selected} onSelect={select} />}
      </Box>
      <DemandBar />
    </Box>
  );
}
