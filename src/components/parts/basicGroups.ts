import type { Part } from "../../lib/types";

// Source: research/parts-numbers-sources.md, table from https://fordification.com/tech/partnumbers_overview.htm
// (written for 1964-72 trucks; the blocks date to the 1940s).
export const BASIC_GROUPS: { min: number; label: string }[] = [
  { min: 1000, label: "Wheels, hubs, drums" },
  { min: 1500, label: "Tires" },
  { min: 2000, label: "Brakes" },
  { min: 3000, label: "Front axle, front suspension, steering" },
  { min: 4000, label: "Rear axle, driveshaft" },
  { min: 5000, label: "Frame, springs, exhaust" },
  { min: 6000, label: "Engine" },
  { min: 7000, label: "Transmission, clutch" },
  { min: 8000, label: "Radiator, grille, water pump, fan" },
  { min: 9000, label: "Fuel, manifolds, carburetor, air cleaner" },
  { min: 10000, label: "Generator, regulator, battery, instruments" },
  { min: 11000, label: "Starter, ignition switch, light switch" },
  { min: 12000, label: "Coil, distributor, plugs" },
  { min: 13000, label: "Lamps, horn" },
  { min: 14000, label: "Wiring" },
  { min: 15000, label: "Clock, lighter, accessory lamps" },
  { min: 16000, label: "Fenders, hood" },
  { min: 17000, label: "Speedometer, wipers, mirrors, bumpers" },
  { min: 18000, label: "Shocks, heater" },
  { min: 19000, label: "Radio, accessories" },
];

/** Numeric position of a basic number: "2035" -> 2035, "10505" -> 10505, "2A094" -> 2000. */
export function basicValue(basic: string): number | undefined {
  const m = /^(\d+)([A-Z]\d+)?$/.exec(basic.trim().toUpperCase());
  if (!m) return undefined;
  return m[2] ? Number(m[1]) * 1000 : Number(m[1]);
}

// shortcut: picks the first 4-5 digit (or digit-letter-digits) segment of a printed number; swap for W5's src/lib/partNumber.ts parser once merged.
export function basicOf(part: Part): string | undefined {
  if (part.basic_number) return part.basic_number;
  for (const n of part.ford_numbers)
    for (const seg of n.toUpperCase().split(/[-\s]+/))
      if (/^(\d{4,5}|\d{1,2}[A-Z]\d{3,4})$/.test(seg)) return seg;
  return undefined;
}

export function groupOf(basic: string | undefined) {
  const n = basic === undefined ? undefined : basicValue(basic);
  if (n === undefined || n < 1000 || n >= 20000) return undefined;
  return [...BASIC_GROUPS].reverse().find((g) => n >= g.min);
}

export function matches(part: Part, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [part.name, part.id, ...part.ford_numbers].some((s) => s.toLowerCase().includes(q));
}

export interface PartGroup { key: string; label: string; parts: Part[] }

/** Groups parts by basic-number range in table order; parts without a known group go last. */
export function groupParts(parts: Part[]): PartGroup[] {
  const out = new Map<string, PartGroup>();
  for (const g of BASIC_GROUPS) out.set(String(g.min), { key: String(g.min), label: `${g.min}s: ${g.label}`, parts: [] });
  out.set("none", { key: "none", label: "No basic number", parts: [] });
  for (const p of parts) out.get(String(groupOf(basicOf(p))?.min ?? "none"))!.parts.push(p);
  return [...out.values()].filter((g) => g.parts.length);
}
