import type { Walkthrough } from "./types";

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
