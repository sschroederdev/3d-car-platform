import type { CatalogPart } from "../../lib/catalog";
import { basicGroup, parsePartNumber } from "../../lib/partNumber";

/** First 4-5 digit (or digit-letter-digits) segment, so vendor numbers like 8A-2001-154-K still work. */
const basicIn = (n: string) => n.toUpperCase().split(/[-\s]+/).find((seg) => /^(\d{4,5}|\d{1,2}[A-Z]\d{3,4})$/.test(seg));

/** Basic number from basic_number, else the first basic-looking segment of a Ford number. */
export function basicOf(part: Pick<CatalogPart, "basic_number" | "ford_numbers">): string | undefined {
  return part.basic_number || part.ford_numbers.map(basicIn).find(Boolean);
}

/** Text match on name, id or Ford number, or same basic number ("2078", "B4A-2078-A", "8A-2001-154-K"). */
export function matches(part: Pick<CatalogPart, "id" | "name" | "basic_number" | "ford_numbers">, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if ([part.name, part.id, ...part.ford_numbers].some((s) => s.toLowerCase().includes(q))) return true;
  const parsed = parsePartNumber(q);
  const basic = parsed && !parsed.hardware ? parsed.basic : basicIn(q);
  return !!basic && [part.basic_number, ...part.ford_numbers.map(basicIn)].includes(basic);
}

interface PartGroup<P> { key: string; label: string; parts: P[] }

/** Groups parts by basic-number range in numeric order; parts without a known group go last. */
export function groupParts<P extends Pick<CatalogPart, "basic_number" | "ford_numbers">>(parts: P[]): PartGroup<P>[] {
  const out = new Map<string, PartGroup<P>>();
  for (const p of parts) {
    const b = basicOf(p);
    const g = b ? basicGroup(b) : null;
    const key = g?.range ?? "none";
    if (!out.has(key)) out.set(key, { key, label: g ? `${g.range}: ${g.area}` : "No basic number", parts: [] });
    out.get(key)!.parts.push(p);
  }
  return [...out.values()].sort((a, b) => (parseInt(a.key) || Infinity) - (parseInt(b.key) || Infinity));
}
