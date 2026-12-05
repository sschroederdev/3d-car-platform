// 1954 Ford car serial decoder. Facts only from research/tech-specs-knowledge.md section 5 and research/codes-electrical.md section 1.

export const sources = {
  engineYear: "https://www.jalopyjournal.com/forum/goto/post?id=5947777",
  engineYearAlt: "https://www.oldcarsweekly.com/features/qa-kit-foster-april-10-2014",
  format: "https://www.oldcarsweekly.com/features/its-all-in-the-numbers-fords-serial-numbers-1950-1980",
  // Full 1954/55 plant list (truck forum); car VINs and dealer plate readouts back each letter.
  plants: "https://www.ford-trucks.com/forums/55217-vin-decoding.html",
} as const;

type Certainty = "sourced" | "unknown";

export interface SerialField {
  code: string;
  value: string | null;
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

type Table = Record<string, [value: string, source: string]>;

const ENGINES: Table = { A: ["223 six", sources.engineYear], U: ["239 V8", sources.engineYear] };
const PLANTS: Table = {
  A: ["Atlanta", sources.plants],
  B: ["Buffalo", "https://classiccars.com/listings/view/1926288/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543"],
  C: ["Chester", sources.plants],
  D: ["Dallas", "https://www.classicautomall.com/vehicles/5558/1954-ford-crestline-skyliner"],
  E: ["Edgewater", sources.plants],
  F: ["Dearborn", sources.format],
  G: ["Chicago", sources.engineYearAlt],
  K: ["Kansas City", sources.engineYear],
  L: ["Long Beach", sources.plants],
  M: ["Memphis", sources.plants],
  N: ["Norfolk", "https://classiccars.com/listings/view/1677906/1954-ford-customline-for-sale-in-morgantown-pennsylvania-19543"],
  P: ["St. Paul", sources.plants],
  R: ["Richmond", sources.plants],
  S: ["Somerville", sources.plants],
  U: ["Louisville", "https://classiccars.com/listings/view/1374805/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543"],
};
// R and W (seen on Ranch Wagons) stay unknown: their meaning is not confirmed.
const BODIES: Table = {
  C: ["Crestline Sunliner convertible (76B)", "https://classiccars.com/listings/view/1917178/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543"],
  F: ["Crestline Skyliner (60F)", "https://www.classicautomall.com/vehicles/5558/1954-ford-crestline-skyliner"],
  G: ["Mainline or Customline sedan or coupe (plate body number gives the style)", "https://classiccars.com/listings/view/1677906/1954-ford-customline-for-sale-in-morgantown-pennsylvania-19543"],
  T: ["Crestline Fordor sedan (73C)", "https://classiccars.com/listings/view/2089936/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543"],
  V: ["Crestline Victoria hardtop (60B)", "https://classiccars.com/listings/view/1926288/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543"],
};

function lookup(code: string, table: Table): SerialField {
  return code in table
    ? { code, value: table[code][0], certainty: "sourced", source: table[code][1] }
    : { code, value: null, certainty: "unknown", source: null };
}

/** Decodes engine, year, plant, body, sequence. Null unless it is a well-formed 1954 (year digit 4) serial. */
export function decodeSerial(input: string): Serial | null {
  const raw = input.trim().toUpperCase().replace(/[\s-]/g, "");
  const m = /^([A-Z])(4)([A-Z])([A-Z])(\d+)$/.exec(raw);
  if (!m) return null;
  const [, e, y, p, b, seq] = m;
  return {
    raw,
    engine: lookup(e, ENGINES),
    year: { code: y, value: "1954", certainty: "sourced", source: sources.engineYear },
    plant: lookup(p, PLANTS),
    body: lookup(b, BODIES),
    sequence: { code: seq, value: seq, certainty: "sourced", source: sources.format },
  };
}
