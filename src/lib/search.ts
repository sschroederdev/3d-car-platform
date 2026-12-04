import { COLOR_NAMES, type ColorCode, type Vehicle } from "./types";

export interface Hit {
  kind: "part" | "connection" | "group";
  id: string;
  label: string;
}

const CODE_BY_NAME = Object.fromEntries(
  Object.entries(COLOR_NAMES).map(([code, name]) => [name, code as ColorCode]),
);

export function wireLabel(base?: ColorCode, tracer?: ColorCode) {
  if (!base) return "wire, color unknown";
  return tracer ? `${COLOR_NAMES[base]} with ${COLOR_NAMES[tracer]} tracer` : COLOR_NAMES[base];
}

/** Handles "black with green tracer", "black green", "BK/GN", or plain names. */
export function search(v: Vehicle, query: string): Hit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const colors = q
    .split(/[\s/,-]+/)
    .map((t) => CODE_BY_NAME[t] ?? (t.toUpperCase() in COLOR_NAMES ? (t.toUpperCase() as ColorCode) : null))
    .filter((c): c is ColorCode => c !== null);

  const hits: Hit[] = [];
  if (colors.length) {
    const [base, tracer] = colors;
    for (const w of v.connections) {
      if (w.kind === "wire" && w.base_color === base && (!tracer || w.tracer_color === tracer)) {
        hits.push({ kind: "connection", id: w.id, label: `${wireLabel(w.base_color, w.tracer_color)} (${w.from} → ${w.to})` });
      }
    }
  }
  for (const c of v.parts) {
    if (`${c.name} ${c.type ?? ""} ${c.id} ${c.location ?? ""}`.toLowerCase().includes(q)) {
      hits.push({ kind: "part", id: c.id, label: c.name });
    }
  }
  for (const g of v.groups) {
    if (g.name.toLowerCase().includes(q)) hits.push({ kind: "group", id: g.id, label: `Circuit: ${g.name}` });
  }
  return hits.slice(0, 20);
}
