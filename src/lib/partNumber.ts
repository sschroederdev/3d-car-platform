// Ford service part numbers (prefix-basic-suffix). All rules from research/parts-numbers-sources.md.

export const sources = {
  structure: "https://www.fordification.com/tech/partnumbers_overview.htm",
  groups: "https://fordification.com/tech/partnumbers_regular.htm",
  vendorSuffixes: "https://concoursparts.com/wp-content/uploads/2026/03/2026-49-59-catalog.pdf",
  earlyPrefixes: "https://archive.mafca.com/tqa_partnumbers.html",
} as const;

type VendorSuffix = "K" | "R" | "RK" | "KT";

interface PartNumber {
  raw: string;
  prefix: string | null;
  basic: string;
  /** Ford revision letter(s); never contains I. */
  suffix: string | null;
  vendorSuffix: VendorSuffix | null;
  /** Hardware number with S suffix, e.g. 353577-S. */
  hardware: boolean;
  /** Basic is prefixed with a body-style code (B8A-6304290); the split point is not sourced. */
  bodyStyleCoded: boolean;
}

const PREFIX = /^(?:[A-Z]\d[A-Z]{1,2}|\d{1,2}[A-Z]|[A-Z]{2,3})$/;
const BASIC = /^\d{1,5}$|^\d{1,2}[A-Z]\d{3}$/;
const BODY_CODED = /^\d{6,7}$/;
// Pre-1938 year prefixes (MAFCA): T to 1927, A 1928-31, B 1932 4-cyl, 18 1932, 40 1933, 48 1935, 68 1936, 78 1937.
const EARLY_PREFIX = /^(?:[TAB]|18|40|48|68|78)$/;
// Ambiguity: a lone R or K is read as a vendor suffix, not a revision.
const TAIL = /^([A-HJ-Z]{0,2}?)(RK|KT|K|R)?$/;

export function parsePartNumber(input: string): PartNumber | null {
  const raw = input.trim().toUpperCase();
  const hw = /^(\d{5,6})-S$/.exec(raw);
  if (hw) return { raw, prefix: null, basic: hw[1], suffix: null, vendorSuffix: null, hardware: true, bodyStyleCoded: false };

  const tokens = raw.split("-");
  if (tokens.some((t) => t === "") || tokens.length > 4) return null;
  let i = 0;
  let prefix: string | null = null;
  if (tokens.length > 1 && (EARLY_PREFIX.test(tokens[0]) || (PREFIX.test(tokens[0]) && !/^\d+$/.test(tokens[0])))) prefix = tokens[i++];

  const basic = tokens[i++];
  if (!basic) return null;
  const bodyStyleCoded = prefix !== null && BODY_CODED.test(basic);
  if (!bodyStyleCoded && !BASIC.test(basic)) return null;

  let suffix: string | null = null;
  let vendorSuffix: VendorSuffix | null = null;
  const rest = tokens.slice(i);
  if (rest.length > 2) return null;
  for (const t of rest) {
    const m = TAIL.exec(t);
    if (!m || vendorSuffix) return null; // nothing may follow a vendor suffix
    if (m[1]) {
      if (suffix) return null;
      suffix = m[1];
    }
    vendorSuffix = (m[2] as VendorSuffix | undefined) ?? null;
  }
  return { raw, prefix, basic, suffix, vendorSuffix, hardware: false, bodyStyleCoded };
}

interface PrefixInfo {
  /** "Ford" where the source does not say car or truck. */
  line: "Ford car" | "Ford" | "Mercury" | "unknown";
  /** Model year the part was first released for; carryover parts keep this original year. */
  year: number | null;
  source: string | null;
}

// Explicit carryover prefixes listed in research.
const KNOWN_TWO_CHAR: Record<string, number> = { "8A": 1949, "1A": 1951 };
// First year of each prefix in the MAFCA table; T ("to 1927") has no start year so stays unknown.
const EARLY_YEAR: Record<string, number> = {
  A: 1928, B: 1932, "18": 1932, "40": 1933, "48": 1935, "68": 1936, "78": 1937,
  "81A": 1938, "91A": 1939, "01A": 1940, "11A": 1941, "21A": 1942, "69A": 1946, "79A": 1947, "89A": 1948,
};

export function decodePrefix(prefix: string): PrefixInfo {
  const p = prefix.trim().toUpperCase();
  if (p in KNOWN_TWO_CHAR) return { line: "Ford car", year: KNOWN_TWO_CHAR[p], source: sources.structure };
  if (p in EARLY_YEAR) return { line: "Ford", year: EARLY_YEAR[p], source: sources.earlyPrefixes };
  // Decade letter (A 1940s, B 1950s), year digit, car line; 3 characters until 1959.
  const m = /^([AB])(\d)([AM])$/.exec(p);
  if (m) {
    const year = (m[1] === "A" ? 1940 : 1950) + Number(m[2]);
    return { line: m[3] === "A" ? "Ford car" : "Mercury", year, source: sources.structure };
  }
  return { line: "unknown", year: null, source: null };
}

interface BasicGroup {
  range: string;
  area: string;
  source: string;
}

const GROUPS: Record<number, string> = {
  1: "wheels, hubs, drums",
  2: "brakes",
  3: "front axle, front suspension, steering",
  4: "rear axle, driveshaft",
  5: "frame, springs, exhaust",
  6: "engine",
  7: "transmission, clutch",
  8: "radiator, grille, water pump, fan",
  9: "fuel, manifolds, carburetor, air cleaner",
  10: "generator, regulator, battery, instruments",
  11: "starter, ignition switch, light switch",
  12: "coil, distributor, plugs",
  13: "lamps, horn",
  14: "wiring",
  15: "clock, lighter, accessory lamps",
  16: "fenders, hood",
  17: "speedometer, wipers, mirrors, bumpers",
  18: "shocks, heater",
  19: "radio, accessories",
};

export function basicGroup(basic: string): BasicGroup | null {
  const b = basic.trim().toUpperCase();
  const lettered = /^(\d{1,2})[A-Z]\d{3}$/.exec(b);
  let k: number;
  if (lettered) {
    k = Number(lettered[1]);
    if (k === 1) return null; // 1000s vs 1500s (tires) cannot be told apart
  } else {
    if (!/^\d{4,5}$/.test(b)) return null;
    const n = Number(b);
    if (n >= 1500 && n < 2000) return { range: "1500s", area: "tires", source: sources.groups };
    k = Math.floor(n / 1000);
  }
  const area = GROUPS[k];
  return area ? { range: `${k * 1000}s`, area, source: sources.groups } : null;
}
