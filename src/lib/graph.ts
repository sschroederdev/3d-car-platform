import { PASS_THROUGH, type Component, type Vehicle, type Wire } from "./types";

export const componentOf = (endpoint: string) => endpoint.split(":")[0];

export interface Highlight {
  components: Set<string>;
  wires: Set<string>;
}

export function buildIndex(v: Vehicle) {
  const byId = new Map<string, Component>(v.components.map((c) => [c.id, c]));
  const wiresAt = new Map<string, Wire[]>();
  for (const w of v.wires) {
    for (const end of [w.from, w.to]) {
      const c = componentOf(end);
      (wiresAt.get(c) ?? wiresAt.set(c, []).get(c)!).push(w);
    }
  }
  return { byId, wiresAt };
}

export type Index = ReturnType<typeof buildIndex>;

/**
 * Everything electrically adjacent to a component: each wire on it, and the far end,
 * continuing through splices and connectors until a real component is reached.
 */
export function highlightComponent(idx: Index, id: string): Highlight {
  const components = new Set<string>([id]);
  const wires = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const w of idx.wiresAt.get(cur) ?? []) {
      if (wires.has(w.id)) continue;
      wires.add(w.id);
      for (const end of [w.from, w.to]) {
        const other = componentOf(end);
        if (components.has(other)) continue;
        components.add(other);
        const t = idx.byId.get(other)?.type;
        if (t && PASS_THROUGH.has(t)) queue.push(other);
      }
    }
  }
  return { components, wires };
}

/** A wire highlights its whole circuit. */
export function highlightWire(v: Vehicle, wireId: string): Highlight {
  const circuit = v.wires.find((w) => w.id === wireId)?.circuit_id;
  return highlightCircuit(v, circuit);
}

export function highlightCircuit(v: Vehicle, circuitId: string | undefined): Highlight {
  const wires = new Set<string>();
  const components = new Set<string>();
  for (const w of v.wires) {
    if (w.circuit_id !== circuitId) continue;
    wires.add(w.id);
    components.add(componentOf(w.from));
    components.add(componentOf(w.to));
  }
  return { components, wires };
}
