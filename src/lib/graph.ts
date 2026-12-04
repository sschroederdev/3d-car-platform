import { PASS_THROUGH, type Connection, type Part, type Vehicle } from "./types";

export const partOf = (endpoint: string) => endpoint.split(":")[0];

export interface Highlight {
  parts: Set<string>;
  connections: Set<string>;
}

export function buildIndex(v: Vehicle) {
  const byId = new Map<string, Part>(v.parts.map((p) => [p.id, p]));
  const connectionsAt = new Map<string, Connection[]>();
  for (const c of v.connections) {
    for (const end of [c.from, c.to]) {
      const p = partOf(end);
      (connectionsAt.get(p) ?? connectionsAt.set(p, []).get(p)!).push(c);
    }
  }
  return { byId, connectionsAt };
}

export type Index = ReturnType<typeof buildIndex>;

/**
 * Everything connected to a part: each connection on it, and the far end,
 * continuing through splices and connectors until a real part is reached.
 */
export function highlightPart(idx: Index, id: string): Highlight {
  const parts = new Set<string>([id]);
  const connections = new Set<string>();
  const queue = [id];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const c of idx.connectionsAt.get(cur) ?? []) {
      if (connections.has(c.id)) continue;
      connections.add(c.id);
      for (const end of [c.from, c.to]) {
        const other = partOf(end);
        if (parts.has(other)) continue;
        parts.add(other);
        const t = idx.byId.get(other)?.type;
        if (t && PASS_THROUGH.has(t)) queue.push(other);
      }
    }
  }
  return { parts, connections };
}

/** A connection highlights its whole group (circuit). */
export function highlightConnection(v: Vehicle, connectionId: string): Highlight {
  const c = v.connections.find((x) => x.id === connectionId);
  if (!c?.group_id) return { parts: new Set(c ? [partOf(c.from), partOf(c.to)] : []), connections: new Set(c ? [c.id] : []) };
  return highlightGroup(v, c.group_id);
}

export function highlightGroup(v: Vehicle, groupId: string): Highlight {
  const connections = new Set<string>();
  const parts = new Set<string>();
  for (const c of v.connections) {
    if (c.group_id !== groupId) continue;
    connections.add(c.id);
    parts.add(partOf(c.from));
    parts.add(partOf(c.to));
  }
  return { parts, connections };
}
