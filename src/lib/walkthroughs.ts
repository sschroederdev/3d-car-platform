import { MOVES_WITH } from "../three/logic";
import type { Assembly, Part, Walkthrough } from "./types";

/** Every part a walkthrough touches, in the order the steps first use them. */
export function partIdsOf(w: Walkthrough): string[] {
  return [...new Set(w.steps.flatMap((s) => s.part_ids ?? []))];
}

/** Published walkthroughs that use a part in any step. */
export function walkthroughsForPart(ws: Walkthrough[], partId: string): Walkthrough[] {
  return ws.filter((w) => w.status === "published" && partIdsOf(w).includes(partId));
}

/** Case-insensitive match on title, summary, step titles and spec labels. */
export function matchesWalkthrough(w: Walkthrough, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = [w.title, w.summary, w.applies_to, ...w.steps.map((s) => s.title), ...w.specs.map((s) => s.label)].join("\n").toLowerCase();
  return q.split(/\s+/).every((t) => hay.includes(t));
}

// Ticked steps live in localStorage so a half-done job survives closing the phone at the car.
const key = (id: string) => `crp-walkthrough-${id}`;

export function loadDone(id: string, storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): Set<number> {
  try {
    const raw: unknown = JSON.parse(storage?.getItem(key(id)) ?? "[]");
    return new Set(Array.isArray(raw) ? raw.filter((n): n is number => Number.isInteger(n)) : []);
  } catch {
    return new Set();
  }
}

export function saveDone(id: string, done: Set<number>, storage: Pick<Storage, "setItem" | "removeItem"> | undefined = globalThis.localStorage): void {
  try {
    if (done.size) storage?.setItem(key(id), JSON.stringify([...done].sort((a, b) => a - b)));
    else storage?.removeItem(key(id));
  } catch {
    // Private mode or full storage: progress just won't persist.
  }
}

/** What the 3D walk-through shows for one step. Node names are base nodes (no "__rh" or material suffix). */
export interface StepScene {
  /** Shapes to highlight and frame: the step's own parts. */
  focus: string[];
  /** Shapes standing in for parts that have none of their own, with the name of what they stand for, e.g. the carburetor for its float. */
  via: { node: string; label: string }[];
  /** Names of the parts that `via` stands in for. */
  inside: string[];
  /** Parts in the step that have no shape and nothing to stand in for them. */
  missing: string[];
  /** Shapes that are off the car at this step: lifted out to the side. */
  off: string[];
  /** Shapes this step takes off. */
  removing: string[];
  /** Shapes this step puts back: they start lifted out and slide home. */
  refit: string[];
  /** Every shape the walkthrough uses, to frame a step that names no parts. */
  context: string[];
}

/** The part's own shape in the model, if it has one. A unit drawn piece by piece goes by its own id, which MOVES_WITH turns into its pieces. */
export function nodeOfPart(p: Part, nodes: Set<string>): string | undefined {
  if (p.geometry_node && nodes.has(p.geometry_node)) return MOVES_WITH[p.id]?.includes(p.geometry_node) ? p.id : p.geometry_node;
  return nodes.has(p.id) ? p.id : undefined;
}

const MAX_STAND_IN = 4;

/** For a part with no shape: the nearest assembly above it that has shapes, e.g. a carburetor float shows the carburetor. */
function standIn(partId: string, parts: Map<string, Part>, assemblies: Assembly[], nodes: Set<string>): { nodes: string[]; label: string } | undefined {
  const byId = new Map(assemblies.map((a) => [a.id, a]));
  const seen = new Set<string>();
  let child: Assembly | undefined;
  for (let a = assemblies.find((x) => x.part_ids.includes(partId)); a && !seen.has(a.id); child = a, a = a.parent_id ? byId.get(a.parent_id) : undefined) {
    seen.add(a.id);
    let found = a.part_ids.flatMap((id) => { const p = parts.get(id), n = p && nodeOfPart(p, nodes); return n ? [{ n, name: p.name }] : []; });
    if (!found.length) continue;
    // One level up, keep only the shape named like the assembly we came from: "Carburetor, 239 V8 (...)" finds the carburetor, not the fuel pump beside it.
    if (child) { const best = Math.max(...found.map((f) => sharedLead(f.name, child!.name))); found = best ? found.filter((f) => sharedLead(f.name, child!.name) === best) : []; }
    return found.length && found.length <= MAX_STAND_IN ? { nodes: found.map((f) => f.n), label: (child ?? a).name } : undefined;
  }
  return undefined;
}

/** How many words two names share from the start, ignoring case and punctuation. */
export function sharedLead(a: string, b: string): number {
  const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const x = words(a), y = words(b);
  let i = 0;
  while (i < x.length && i < y.length && x[i] === y[i]) i++;
  return i;
}

/** The 3D scene for step `index`: what to highlight, what stands in for unmodeled parts, and what is off the car by then. */
export function stepScene(w: Walkthrough, index: number, partList: Part[], assemblies: Assembly[], nodes: Set<string>): StepScene {
  const parts = new Map(partList.map((p) => [p.id, p]));
  const node = (id: string) => { const p = parts.get(id); return p && nodeOfPart(p, nodes); };
  const nodesOf = (ids: string[] = []) => [...new Set(ids.flatMap((id) => node(id) ?? []))];
  // Walk the steps up to this one: removed parts stay off until a later step refits them.
  const off = new Set<string>();
  w.steps.slice(0, index + 1).forEach((s) => {
    for (const id of s.removes ?? []) off.add(id);
    for (const id of s.refits ?? []) off.delete(id);
  });
  const step = w.steps[index];
  const ids = step?.part_ids ?? [];
  const focus = nodesOf(ids);
  const via: StepScene["via"] = [], inside: string[] = [], missing: string[] = [];
  for (const id of ids) {
    if (node(id)) continue;
    // A stand-in only helps when the step has nothing of its own to show, and only when it is a small, specific thing (the carburetor for its float, not the whole front suspension for a shim).
    const s = focus.length ? undefined : standIn(id, parts, assemblies, nodes);
    const name = parts.get(id)?.name ?? id;
    if (!s) { missing.push(name); continue; }
    inside.push(name);
    for (const n of s.nodes) if (!focus.includes(n) && !via.some((v) => v.node === n)) via.push({ node: n, label: s.label });
  }
  return {
    focus, via, inside, missing,
    off: nodesOf([...off]),
    removing: nodesOf(step?.removes),
    refit: nodesOf(step?.refits),
    context: nodesOf(partIdsOf(w)),
  };
}
