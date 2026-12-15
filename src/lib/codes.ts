// Decoders for the codes on a 1954 Ford car: warranty plate, engine castings and part tags.
// Every table row cites a fetched page; see research/car-profile-codes.md and research/codes-electrical.md.
// Nothing is filled in from memory. An unknown code comes back as "unknown", never as a guess.

import { basicGroup } from "./partNumber";

export const sources = {
  // Dealer plate readouts (Classic Auto Mall): body type, paint, trim and production date.
  plate76B: "https://classiccars.com/listings/view/1917178/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543",
  plate60F: "https://www.classicautomall.com/vehicles/5558/1954-ford-crestline-skyliner",
  plate60B: "https://classiccars.com/listings/view/1926288/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543",
  plate73C: "https://classiccars.com/listings/view/2089936/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543",
  plate73B: "https://classiccars.com/listings/view/1677906/1954-ford-customline-for-sale-in-morgantown-pennsylvania-19543",
  plate73BBlack: "https://classiccars.com/listings/view/1374805/1954-ford-crestline-for-sale-in-morgantown-pennsylvania-19543",
  kitFoster: "https://www.oldcarsweekly.com/features/qa-kit-foster-april-10-2014",
  paintTruckA: "https://www.ford-trucks.com/forums/1404212-paint-code-a-on-a-54-a.html",
  // Ford date letters A-M skipping I, year digit first (general Ford scheme, example from the 1970s).
  fordDateScheme: "https://fordification.com/tech/datecodes.htm",
  // Y-block forum thread: 5B16 = Feb 16 1955 on the timing cover, CF = Cleveland, 13 vs 14 tooth gear, EBU-6015 casting.
  yblock5455: "https://www.ford-trucks.com/forums/384545-1955-239-a-54-or-a-55-a.html",
  // John Mummert's Y-block casting code list as reposted on the H.A.M.B.
  castingList: "https://www.jalopyjournal.com/forum/threads/y-block-engine-id-casting-numbers-fyi.789702/",
  shopSupplement154: "Ford 7098-54 p.154 (scan PDF p.50)",
  shopSupplement157: "Ford 7098-54 p.157 (scan PDF p.51)",
  shopSupplement158: "Ford 7098-54 p.158 (scan PDF p.52)",
  amaSheetP9: "https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf#page=9",
  amaSheetP15: "https://over-drive-magazine.com/wp-content/uploads/2025/10/1954-Ford-I-6-and-V-8-AMA-1-25.pdf#page=15",
  overDrive: "https://over-drive-magazine.com/2025/10/06/1954-ford-cars-fact-sheet/",
  distributorStamp: "https://www.ford-trucks.com/forums/814217-help-with-y-block-dist-identification.html",
  distributorTeeth: "https://www.ford-trucks.com/forums/1102430-1954-239-ohv-engine-specs.html",
  carbBowl: "https://www.jalopyjournal.com/forum/posts/12721095/",
  carbVenturi: "https://www.fordbarn.com/forum/showthread.php?p=1931031",
  intakeEcz: "https://www.ford-trucks.com/forums/1643396-y-block-year-identification.html",
  waterPumpCasting: "https://marvelousparts.com/products/1954-ford-and-mercury-239ci-256ci-v8-ebu-8505a-rebuilt-water-pump-4-impeller-1",
  axleTagTruck: "https://www.ford-trucks.com/forums/55565-what-rearends-are-stock-for-1954-a.html",
  overdriveUnit: "https://www.fordification.com/tech/overdrive.htm",
  shopSupplement52: "Ford 7098-54 p.52 (scan PDF p.11)",
} as const;

/**
 * sourced: a page says so for 1954 Ford cars (factory, dealer plate readout, magazine or forum).
 * inferred: follows a Ford pattern documented for other years, or is computed; check it on the car.
 * unknown: no source; the raw code is kept.
 */
export type Certainty = "sourced" | "inferred" | "unknown";

export interface Field {
  label: string;
  code: string;
  value: string | null;
  certainty: Certainty;
  source: string | null;
  note?: string;
}

type Row = { value: string; source: string; note?: string };

const known = (label: string, code: string, row: Row | undefined): Field =>
  row
    ? { label, code, value: row.value, certainty: "sourced", source: row.source, ...(row.note ? { note: row.note } : {}) }
    : { label, code, value: null, certainty: "unknown", source: null };

const clean = (s: string) => s.trim().toUpperCase();

// ---------- Warranty plate ----------

const BODY_TYPES: Record<string, Row> = {
  "76B": { value: "Crestline Sunliner convertible", source: sources.plate76B },
  "60F": { value: "Crestline Skyliner", source: sources.plate60F },
  "60B": { value: "Crestline Victoria hardtop", source: sources.plate60B },
  "73C": { value: "Crestline Fordor sedan", source: sources.plate73C },
  "73B": { value: "Customline Fordor sedan", source: sources.plate73B },
};

export function decodeBodyType(input: string): Field[] | null {
  const code = clean(input).replace(/\s/g, "");
  if (!/^\d{2}[A-Z]$/.test(code)) return null;
  return [known("Body type", code, BODY_TYPES[code])];
}

// Single paint letters seen on 1954 car plates. Two letters mean a two-tone.
const PAINT: Record<string, Row> = {
  A: { value: "Raven Black", source: sources.plate73BBlack },
  G: { value: "Killarney Green", source: sources.plate60F },
  L: { value: "Sandalwood Tan", source: sources.plate73C, note: "One dealer reading; that car is not painted tan." },
  M: { value: "Sandstone White", source: sources.plate60B },
  R: { value: "Torch Red", source: sources.plate76B },
  T: { value: "Sky Haze Green", source: sources.plate73B },
};

export function decodePaint(input: string): Field[] | null {
  const code = clean(input).replace(/\s/g, "");
  if (!/^[A-Z]{1,2}$/.test(code)) return null;
  const fields = [...code].map((c, i) => known(code.length === 1 ? "Paint" : `Paint, color ${i + 1} of 2`, c, PAINT[c]));
  if (code.length === 2) fields[0].note = [fields[0].note, "Which color of a two-tone is upper and which is lower is not confirmed for 1954."].filter(Boolean).join(" ");
  return fields;
}

// Trim names all come from one dealer, which may use its own decoder.
const TRIM: Record<string, Row> = {
  AE: { value: "Red and white vinyl", source: sources.plate76B },
  AG: { value: "White and green vinyl", source: sources.plate60F },
  B: { value: "Blue Eagle pattern", source: sources.plate73BBlack },
  C: { value: "Green block pattern vinyl", source: sources.plate73B },
};

export function decodeTrim(input: string): Field[] | null {
  const code = clean(input).replace(/\s/g, "");
  if (!/^[A-Z]{1,2}$/.test(code)) return null;
  const f = known("Trim", code, TRIM[code]);
  if (f.value) f.note = "All trim names come from one dealer's readings.";
  return [f];
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// A-M without I (Ford's scheme, fordification). Letters seen on 1954 plates with the dealer's reading: B, C, G, H.
const MONTH_LETTERS = "ABCDEFGHJKLM";
const PLATE_MONTHS_SEEN: Record<string, string> = { B: sources.plate60F, C: sources.plate60B, G: sources.plate73B, H: sources.plate76B };

function month(letter: string, seen: Record<string, string>): Field {
  const i = MONTH_LETTERS.indexOf(letter);
  if (i < 0) return { label: "Month", code: letter, value: null, certainty: "unknown", source: null };
  return seen[letter]
    ? { label: "Month", code: letter, value: MONTHS[i], certainty: "sourced", source: seen[letter] }
    : { label: "Month", code: letter, value: MONTHS[i], certainty: "inferred", source: sources.fordDateScheme, note: "Follows Ford's A to M date letters (I skipped); not yet seen on a 1954 plate." };
}

/** Plate production code: day, month letter, then a number whose meaning is not known (e.g. 13HDP470A). */
export function decodeProductionDate(input: string): Field[] | null {
  const code = clean(input).replace(/\s/g, "");
  const m = /^(\d{1,2})([A-Z])([A-Z0-9]*)$/.exec(code);
  if (!m) return null;
  const day = Number(m[1]);
  if (day < 1 || day > 31) return null;
  const fields = [
    { label: "Day", code: m[1], value: String(day), certainty: "sourced" as const, source: sources.plate76B },
    month(m[2], PLATE_MONTHS_SEEN),
  ];
  if (m[3]) fields.push({ label: "Rest", code: m[3], value: null, certainty: "unknown", source: null, note: "Schedule or order number; its meaning is not known." } as Field);
  return fields;
}

// ---------- Engine and castings ----------

/** Casting date such as 4B16: year digit, month letter, day. Read on the timing cover top or cast in the block. */
export function decodeCastingDate(input: string): Field[] | null {
  const code = clean(input).replace(/[\s-]/g, "");
  const m = /^(\d)([A-Z])(\d{1,2})$/.exec(code);
  if (!m) return null;
  const day = Number(m[3]);
  if (day < 1 || day > 31) return null;
  return [
    { label: "Year", code: m[1], value: `195${m[1]}`, certainty: "inferred", source: sources.yblock5455, note: "Decade assumed to be the 1950s. A 1954 car should show 3 or 4." },
    month(m[2], {}),
    { label: "Day", code: m[3], value: String(day), certainty: "inferred", source: sources.yblock5455 },
  ];
}

const CASTING_PREFIXES: Record<string, Row> = {
  EBU: { value: "239 V8, 1954 cars (Dearborn and Cleveland versions)", source: sources.castingList },
  EBV: { value: "239 V8, 1955 truck, small cam bearings", source: sources.castingList, note: "Not a 1954 car engine." },
  EBY: { value: "256 V8, 1954 Mercury", source: sources.castingList, note: "Not a 1954 Ford car engine." },
  EBP: { value: "223 six, 1954 on", source: sources.castingList },
  EAA: { value: "215 six 1952-53, 223 in 1954", source: sources.castingList },
  ECG: { value: "272 V8, 1955-57", source: sources.castingList, note: "Not a 1954 engine." },
  ECZ: { value: "292 or 312 V8, 1956-57", source: sources.castingList, note: "Not a 1954 engine; also seen on later intake manifolds." },
};

const BASICS: Record<string, Row> = {
  "6010": { value: "Cylinder block (part number)", source: sources.shopSupplement154 },
  "6015": { value: "Cylinder block (casting number)", source: sources.yblock5455 },
  "6085": { value: "Cylinder head", source: sources.shopSupplement154 },
  "6250": { value: "Camshaft", source: sources.shopSupplement154 },
  "8505": { value: "Water pump body (casting)", source: sources.waterPumpCasting },
  "9425": { value: "Intake manifold", source: sources.intakeEcz },
  "9510": { value: "Carburetor", source: sources.shopSupplement157 },
};

/** Casting number such as EBU-6015 or "EBU 6015-E": prefix, basic number, revision. */
export function decodeCastingNumber(input: string): Field[] | null {
  const code = clean(input).replace(/\s+/g, "-");
  const m = /^([A-Z]{3})-?(\d{4,5}[A-Z]?)(?:-?([A-HJ-Z]{1,2}))?$/.exec(code);
  if (!m) return null;
  const basic = m[2];
  const named = BASICS[basic];
  const group = basicGroup(basic);
  const fields: Field[] = [
    known("Engine family", m[1], CASTING_PREFIXES[m[1]]),
    named
      ? known("Part", basic, named)
      : group
        ? { label: "Part", code: basic, value: `${group.area} (${group.range} group)`, certainty: "inferred", source: group.source }
        : { label: "Part", code: basic, value: null, certainty: "unknown", source: null },
  ];
  if (m[3]) fields.push({ label: "Revision", code: m[3], value: m[3], certainty: "inferred", source: sources.fordDateScheme });
  return fields;
}

export type EnginePlant = "dearborn" | "cleveland";

/** A CF mark on the block means Cleveland; early 1954 239s were all Dearborn. Forum sources only. */
export function decodeEnginePlant(input: string): Field[] | null {
  const code = clean(input);
  const map: Record<string, EnginePlant> = { CF: "cleveland", CLEVELAND: "cleveland", "NO CF": "dearborn", NONE: "dearborn", DEARBORN: "dearborn" };
  const plant = map[code];
  if (!plant) return null;
  return [
    {
      label: "Engine plant",
      code,
      value: plant === "cleveland" ? "Cleveland" : "Dearborn",
      certainty: "sourced",
      source: sources.yblock5455,
      note:
        plant === "cleveland"
          ? "Cleveland blocks take the later cam, cam bearings and 14-tooth distributor gear (forum)."
          : "No CF mark points to Dearborn: 13-tooth distributor gear, larger cam journals (forum). Check the gear before ordering.",
    },
  ];
}

// ---------- Part tags ----------

const DISTRIBUTORS: Record<string, Row> = {
  "FAE-12127-A": { value: "239 V8 distributor, the factory number", source: sources.shopSupplement158, note: "Forum: 13-tooth drive gear." },
  "FAA-12127-C": { value: "223 six distributor, the factory number", source: sources.shopSupplement158 },
  "B4A-12127-A": { value: "239 V8 distributor, 14-tooth drive gear", source: sources.distributorTeeth, note: "Forum post only; Ford's 1954 sheet lists only FAE-12127-A." },
};

/** Ford ID stamped on the curved part of the distributor base (no casting number on the body). */
export function decodeDistributor(input: string): Field[] | null {
  const code = clean(input).replace(/\s+/g, "-");
  if (!/^[A-Z0-9]{2,4}-?\d{5}-?[A-Z]{1,2}\d?$/.test(code)) return null;
  const norm = code.replace(/^([A-Z0-9]{2,4})-?(\d{5})-?([A-Z]{1,2}\d?)$/, "$1-$2-$3");
  const f = known("Distributor", norm, DISTRIBUTORS[norm]);
  if (!f.value) f.note = "Not a number listed for a 1954 car. It may be a replacement.";
  return [f];
}

/** Carburetor ID: EBU cast on the float bowl, optionally with the Ford list letter. */
export function decodeCarburetor(input: string): Field[] | null {
  const code = clean(input).replace(/\s+/g, "-");
  const m = /^(EBU|EBP)(?:-?9510)?(?:-?([A-Z]))?$/.exec(code);
  if (!m) return null;
  const engine: Field =
    m[1] === "EBU"
      ? { label: "Engine", code: "EBU", value: "239 V8 (Holley-Ford AA-1 two-barrel, EBU-9510)", certainty: "sourced", source: sources.shopSupplement157, note: "Forum: EBU is cast into the float chamber, and the 1 in venturi size is on the back. The ECG carburetor (272, 1955) has 1 1/16 in venturis." }
      : { label: "Engine", code: "EBP", value: "223 six (Holley 1904-F one-barrel, EBP-9510)", certainty: "sourced", source: sources.shopSupplement157 };
  const fields = [engine];
  if (m[2]) {
    const v8: Record<string, Row> = {
      F: { value: "Standard transmission", source: sources.overDrive },
      E: { value: "Fordomatic", source: sources.overDrive },
    };
    const row = m[1] === "EBU" ? v8[m[2]] : undefined;
    fields.push(row ? { ...known("Version", m[2], row), note: "Over-Drive magazine; overdrive cars are not listed." } : known("Version", m[2], undefined));
  }
  return fields;
}

export type Transmission = "standard" | "overdrive" | "fordomatic";
type Engine = "six" | "v8";

// Standard ratio first, then options. Over-Drive's table; Ford's sheet p.15 agrees except V8 Fordomatic (see conflict).
const AXLE_RATIOS: Record<Engine, Record<Transmission, number[]>> = {
  six: { standard: [3.9, 4.1], overdrive: [4.1, 3.9, 3.31], fordomatic: [3.3, 3.54] },
  v8: { standard: [3.9, 4.1], overdrive: [4.1, 3.9, 3.31], fordomatic: [3.54, 3.31] },
};
const TRANS_NAMES: Record<Transmission, string> = { standard: "3-speed", overdrive: "overdrive", fordomatic: "Fordomatic" };

/** Rear axle tag: a ratio such as 3.90, or ring/pinion tooth counts such as 39/10 or 39:10. */
export function decodeAxleTag(input: string): Field[] | null {
  const code = clean(input).replace(/\s/g, "");
  let ratio: number;
  let teeth: string | null = null;
  const t = /^(\d{2})[/:X](\d{1,2})$/.exec(code);
  if (t) {
    const ring = Number(t[1]);
    const pinion = Number(t[2]);
    if (!pinion || ring <= pinion) return null;
    ratio = Math.round((ring / pinion) * 100) / 100;
    teeth = `${ring}/${pinion}`;
  } else if (/^\d\.\d{1,2}$/.test(code)) {
    ratio = Number(code);
  } else return null;

  const matches: string[] = [];
  for (const engine of ["six", "v8"] as const)
    for (const trans of ["standard", "overdrive", "fordomatic"] as const) {
      const list = AXLE_RATIOS[engine][trans];
      const i = list.findIndex((r) => Math.abs(r - ratio) < 0.015);
      if (i >= 0) matches.push(`${engine === "v8" ? "V8" : "six"} ${TRANS_NAMES[trans]} (${i === 0 ? "standard" : "optional"})`);
    }
  const read: Field = teeth
    ? { label: "Ratio", code, value: ratio.toFixed(2), certainty: "inferred", source: null, note: `Ring gear teeth divided by pinion teeth (${teeth}).` }
    : { label: "Ratio", code, value: ratio.toFixed(2), certainty: "sourced", source: sources.axleTagTruck, note: "As stamped on the tag. The source on tags is a 1954 truck thread." };
  const fit: Field = matches.length
    ? { label: "1954 cars with this ratio", code: ratio.toFixed(2), value: matches.join(", "), certainty: "sourced", source: sources.overDrive, note: "Ford's sheet gives 3.31 on p.1 and 3.54 on p.15 for the V8 Fordomatic standard ratio." }
    : { label: "1954 cars with this ratio", code: ratio.toFixed(2), value: null, certainty: "unknown", source: null, note: "Not a 1954 car ratio in any source found; the axle or gears may have been changed." };
  return [read, fit];
}

/** Expected axle ratios for an engine and transmission, standard first. */
export function expectedAxleRatios(engine: Engine, trans: Transmission): number[] {
  return AXLE_RATIOS[engine][trans];
}

const TRANSMISSIONS: Record<Transmission, Row> = {
  standard: { value: "3-speed manual: 2.79, 1.614, 1.00, reverse 3.635", source: sources.overDrive },
  overdrive: { value: "3-speed with Borg-Warner overdrive, about 0.70 in overdrive. Pull handle under the dash", source: sources.overDrive, note: "Overdrive cars also have a solenoid on the transmission, a relay and a kickdown switch under the accelerator (fordification, all years 1949-67)." },
  fordomatic: { value: "Fordomatic automatic: 2.44, 1.48, 1.00, reverse 2.00", source: sources.overDrive },
};

export function decodeTransmission(input: string): Field[] | null {
  const code = input.trim().toLowerCase().replace(/[\s-]/g, "");
  const key = ({ standard: "standard", manual: "standard", "3speed": "standard", overdrive: "overdrive", od: "overdrive", fordomatic: "fordomatic", automatic: "fordomatic" } as Record<string, Transmission>)[code];
  if (!key) return null;
  return [known("Transmission", key, TRANSMISSIONS[key])];
}

// ---------- Registry ----------

export const DECODERS = {
  serial: null, // handled by decodeSerial in serial.ts; kept here so profile.json can name it
  body_type: decodeBodyType,
  paint: decodePaint,
  trim: decodeTrim,
  production_date: decodeProductionDate,
  casting_number: decodeCastingNumber,
  casting_date: decodeCastingDate,
  engine_plant: decodeEnginePlant,
  distributor: decodeDistributor,
  carburetor: decodeCarburetor,
  axle_tag: decodeAxleTag,
  transmission: decodeTransmission,
  photo: null, // a photo to look at, no code to decode
} as const;

export type DecoderId = keyof typeof DECODERS;
