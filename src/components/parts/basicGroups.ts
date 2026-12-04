import type { Part } from "../../lib/types";
import { basicGroup } from "../../lib/partNumber";

/** Basic number from basic_number, else the first 4-5 digit (or digit-letter-digits) segment, so vendor numbers like 8A-2001-154-K still work. */
export function basicOf(part: Part): string | undefined {
  if (part.basic_number) return part.basic_number;
  for (const n of part.ford_numbers)
    for (const seg of n.toUpperCase().split(/[-\s]+/))
      if (/^(\d{4,5}|\d{1,2}[A-Z]\d{3,4})$/.test(seg)) return seg;
  return undefined;
}

export function matches(part: Part, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [part.name, part.id, ...part.ford_numbers].some((s) => s.toLowerCase().includes(q));
}

export interface PartGroup { key: string; label: string; parts: Part[] }

/** Groups parts by basic-number range in numeric order; parts without a known group go last. */
export function groupParts(parts: Part[]): PartGroup[] {
  const out = new Map<string, PartGroup>();
  for (const p of parts) {
    const b = basicOf(p);
    const g = b ? basicGroup(b) : null;
    const key = g?.range ?? "none";
    if (!out.has(key)) out.set(key, { key, label: g ? `${g.range}: ${g.area}` : "No basic number", parts: [] });
    out.get(key)!.parts.push(p);
  }
  return [...out.values()].sort((a, b) => (parseInt(a.key) || Infinity) - (parseInt(b.key) || Infinity));
}
