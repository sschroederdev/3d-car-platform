import type { Assembly, AssemblyQuantity } from "./types";

export interface PartPlace {
  /** Outermost assembly first, ending with the one that holds the part. */
  path: Assembly[];
  quantity?: AssemblyQuantity;
}

/** Where a part sits in the assembly tree, and how many the holding assembly takes when a source states it. */
export function placeOfPart(assemblies: Assembly[], partId: string): PartPlace | undefined {
  const holder = assemblies.find((a) => a.part_ids.includes(partId));
  if (!holder) return undefined;
  const byId = new Map(assemblies.map((a) => [a.id, a]));
  const path: Assembly[] = [];
  const seen = new Set<string>();
  for (let a: Assembly | undefined = holder; a && !seen.has(a.id); a = a.parent_id ? byId.get(a.parent_id) : undefined) {
    seen.add(a.id);
    path.unshift(a);
  }
  return { path, quantity: holder.quantities?.find((q) => q.part_id === partId) };
}
