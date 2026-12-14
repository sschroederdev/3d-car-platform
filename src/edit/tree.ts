import type { Part, Vehicle } from "../lib/types";
import { basicOf } from "../components/parts/basicGroups";
import { basicGroup } from "../lib/partNumber";
import { partForNode } from "../three/logic";

export interface PartRow { part: Part; nodes: string[] }
export interface Assembly { key: string; label: string; parts: PartRow[] }
export interface SystemRow { id: string; name: string; assemblies: Assembly[]; linked: number; total: number }

/**
 * The car as a graph: system, then assembly (Ford basic-number group), then part, each part with the 3D nodes linked to it.
 * Assemblies sort by basic number; parts with no basic number land in "No basic number".
 */
export function partsTree(v: Pick<Vehicle, "systems" | "parts">, nodeNames: string[]): SystemRow[] {
  const nodesOf = new Map<string, string[]>();
  for (const n of nodeNames) {
    const p = partForNode(n, v.parts);
    if (p) (nodesOf.get(p.id) ?? nodesOf.set(p.id, []).get(p.id)!).push(n);
  }
  return v.systems.map((s) => {
    const byKey = new Map<string, Assembly>();
    for (const part of v.parts.filter((p) => p.system_id === s.id)) {
      const b = basicOf(part), g = b ? basicGroup(b) : null;
      const key = g?.range ?? "none";
      if (!byKey.has(key)) byKey.set(key, { key, label: g ? `${g.range} ${g.area}` : "No basic number", parts: [] });
      byKey.get(key)!.parts.push({ part, nodes: nodesOf.get(part.id) ?? [] });
    }
    const assemblies = [...byKey.values()].sort((a, b) => (parseInt(a.key) || Infinity) - (parseInt(b.key) || Infinity));
    const rows = assemblies.flatMap((a) => a.parts);
    return { id: s.id, name: s.name, assemblies, linked: rows.filter((r) => r.nodes.length).length, total: rows.length };
  });
}

/** A node name for a part that no other node uses yet: the id, then id__rh (right-hand twin), then id__3, id__4... */
export function freeNodeName(id: string, taken: Set<string>): string {
  if (!taken.has(id)) return id;
  if (!taken.has(`${id}__rh`)) return `${id}__rh`;
  let i = 3;
  while (taken.has(`${id}__${i}`)) i++;
  return `${id}__${i}`;
}
