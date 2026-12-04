// 1954 Ford car serial decoder. Facts only from research/tech-specs-knowledge.md section 5.

export const sources = {
  engineYear: "https://www.jalopyjournal.com/forum/goto/post?id=5947777",
  engineYearAlt: "https://www.oldcarsweekly.com/features/qa-kit-foster-april-10-2014",
  // Plant and body letters were recorded in research without a page URL.
  plantBody: "research/tech-specs-knowledge.md#5-serial-number-decoding",
} as const;

export type Certainty = "sourced" | "uncertain" | "unknown";

export interface SerialField {
  code: string;
  value: string | null;
  /** Conflicting readings when certainty is "uncertain". */
  readings?: string[];
  certainty: Certainty;
  source: string | null;
}

export interface Serial {
  raw: string;
  engine: SerialField;
  year: SerialField;
  plant: SerialField;
  body: SerialField;
  sequence: SerialField;
}

const ENGINES: Record<string, string> = { A: "223 six", U: "239 V8" };
const PLANTS: Record<string, string> = { F: "Dearborn", K: "Kansas City", G: "Chicago" };
const BODIES: Record<string, string> = { C: "convertible", F: "Skyliner" };

function lookup(code: string, table: Record<string, string>, source: string): SerialField {
  return code in table
    ? { code, value: table[code], certainty: "sourced", source }
    : { code, value: null, certainty: "unknown", source: null };
}

/** Decodes engine, year, plant, body, sequence. Null unless it is a well-formed 1954 (year digit 4) serial. */
export function decodeSerial(input: string): Serial | null {
  const raw = input.trim().toUpperCase().replace(/[\s-]/g, "");
  const m = /^([A-Z])(4)([A-Z])([A-Z])(\d+)$/.exec(raw);
  if (!m) return null;
  const [, e, y, p, b, seq] = m;
  const body: SerialField =
    b === "G"
      ? {
          code: b,
          value: null,
          readings: ["Customline/Mainline (HAMB)", "Crestline sedan (classic.com listings)"],
          certainty: "uncertain",
          source: sources.plantBody,
        }
      : lookup(b, BODIES, sources.plantBody);
  return {
    raw,
    engine: lookup(e, ENGINES, sources.engineYear),
    year: { code: y, value: "1954", certainty: "sourced", source: sources.engineYear },
    plant: lookup(p, PLANTS, sources.plantBody),
    body,
    sequence: { code: seq, value: seq, certainty: "sourced", source: sources.plantBody },
  };
}
