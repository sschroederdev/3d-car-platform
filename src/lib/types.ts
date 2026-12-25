// Part-centric data model for one vehicle. Parts are nodes, pins are ports, connections are edges
// (wires, brake lines, hoses...). Every fact carries a source_ref so owners can see where it came from.

type SystemId =
  | "electrical" | "brakes" | "fuel" | "cooling" | "engine" | "suspension" | "steering" | "body" | "drivetrain";

export interface System {
  id: SystemId;
  name: string;
}

/** Electrical part types used by the wiring view. Other systems may use any string. */
type ElectricalType =
  | "battery" | "generator" | "regulator" | "starter" | "solenoid" | "coil" | "distributor"
  | "switch" | "lamp" | "gauge" | "sender" | "fuse" | "circuit_breaker" | "horn" | "motor" | "radio"
  | "ground" | "splice" | "connector";

/** Pass-through nodes: highlighting continues through them instead of stopping. */
export const PASS_THROUGH: ReadonlySet<string> = new Set(["splice", "connector"]);

/** e.g. "MP0114 p3" or "owner:stefan 2026-12-01" */
type SourceRef = string;

export type Confidence = "factory" | "verified" | "unverified";

export interface Part {
  id: string;
  name: string;
  system_id: SystemId;
  type?: ElectricalType | (string & {});
  /** Full Ford numbers as printed, e.g. prefix-basic-suffix. */
  ford_numbers: string[];
  /** Ford basic number, the join key across years and vendors. */
  basic_number?: string;
  location?: string;
  /** Required when connections attach to a pin ("partId:pin"). */
  pins?: string[];
  notes?: string;
  /** Node name in the 3D model. */
  geometry_node?: string;
  /** Other shapes of the same part, e.g. the rear wheel, or the lens that is sealed into the headlamp. */
  more_nodes?: string[];
  /** Measured values for this part (clearances, torques, capacities, settings), each with its own source. */
  specs?: ServiceSpec[];
  source_ref: SourceRef;
  confidence: Confidence;
}
/** Two-letter codes borrowed from WireViz. */
export type ColorCode =
  | "BK" | "WH" | "GY" | "PK" | "RD" | "OG" | "YE" | "GN" | "BU" | "VT" | "BN" | "TN" | "NC";

export const CONNECTION_KINDS = ["wire", "brake_line", "fuel_line", "hose", "cable", "linkage"] as const;
type ConnectionKind = (typeof CONNECTION_KINDS)[number];

export interface Connection {
  id: string;
  kind: ConnectionKind;
  /** "partId:pin", or "partId" when the part has no pins */
  from: string;
  to: string;
  /** e.g. a circuit for wires */
  group_id?: string;
  /** Wire attributes, only on kind "wire". */
  base_color?: ColorCode;
  tracer_color?: ColorCode;
  gauge?: number;
  notes?: string;
  source_ref: SourceRef;
  confidence: Confidence;
}

/** A named set of connections. For electrical this is a circuit. */
export interface Group {
  id: string;
  name: string;
  system_id: SystemId;
  fuse?: string;
}

export interface KbEntry {
  id: string;
  title: string;
  body: string;
  related_ids: string[];
  source_type: "factory" | "catalog" | "web" | "owner";
  source_ref: SourceRef;
  contributed_by?: string;
  verified_by?: string;
  status: "draft" | "published";
}

/** One value a walkthrough needs, with its own source. */
export interface ServiceSpec {
  label: string;
  value: string;
  source_ref: SourceRef;
  confidence: Confidence;
  notes?: string;
}

export interface ServiceStep {
  title: string;
  /** Plain text; blank lines split paragraphs, lines starting with "- " are list items. */
  text: string;
  /** Parts handled in this step; each links to its part page and, when modeled, to the 3D view. */
  part_ids?: string[];
  /** Indexes into the walkthrough's specs. */
  spec_refs?: number[];
  caution?: string;
  /** Parts this step takes off the car (a subset of part_ids). In the 3D walk-through they lift out and stay off until a step refits them. */
  removes?: string[];
  /** Parts this step puts back (a subset of part_ids). */
  refits?: string[];
  /** Absent means general shop practice, shown as such. */
  source_ref?: SourceRef;
}

/** A step-by-step guide for a common service job, e.g. a tune-up or brake adjustment. */
export interface Walkthrough {
  id: string;
  title: string;
  system_id: SystemId;
  summary: string;
  /** Which engines or models the values apply to, e.g. "239 V8". */
  applies_to: string;
  interval?: string;
  difficulty: "easy" | "moderate" | "involved";
  tools: string[];
  supplies: string[];
  specs: ServiceSpec[];
  steps: ServiceStep[];
  source_ref: SourceRef;
  status: "draft" | "published";
}

/**
 * A named set of parts that come off the car together, e.g. a front brake or the valve train.
 * Assemblies nest through parent_id, so the car reads as system, assembly, sub-assembly, part. A part belongs to at most one.
 */
export interface Assembly {
  id: string;
  name: string;
  system_id: SystemId;
  parent_id?: string;
  part_ids: string[];
  /** How many of a part the assembly holds, only where a source states it. Each part_id must be in part_ids. */
  quantities?: AssemblyQuantity[];
  notes?: string;
  source_ref: SourceRef;
  confidence: Confidence;
}

export interface AssemblyQuantity {
  part_id: string;
  qty: number;
  source_ref: SourceRef;
  confidence: Confidence;
}

export interface Vehicle {
  id: string;
  name: string;
  /** Confirm from the shop manual, not memory. */
  system_voltage: number | null;
  ground_polarity: "positive" | "negative" | null;
  systems: System[];
  parts: Part[];
  connections: Connection[];
  groups: Group[];
  kb: KbEntry[];
  walkthroughs: Walkthrough[];
  assemblies: Assembly[];
}

export const COLOR_NAMES: Record<ColorCode, string> = {
  BK: "black", WH: "white", GY: "gray", PK: "pink", RD: "red", OG: "orange", YE: "yellow",
  GN: "green", BU: "blue", VT: "violet", BN: "brown", TN: "tan", NC: "no color",
};

/** One part group whose numbers or specs depend on a profile field. */
export interface ProfileDependency {
  /** Parts in data/<vehicle>/parts; empty when the affected parts are not entered yet. */
  part_ids: string[];
  why: string;
  source_ref: SourceRef;
}

/** One code or photo on the owner's car, e.g. the serial number or the distributor ID. */
export interface ProfileField {
  id: string;
  label: string;
  /** Key of DECODERS in src/lib/codes.ts. */
  decoder: string;
  /** Where on the car to find it. */
  where: string;
  /** What photo to take. */
  photo: string;
  /** As read off the car; null until read. */
  value: string | null;
  /** Required once value is set, e.g. "owner:stefan photo 2026-12-20". */
  source_ref?: SourceRef;
  affects: ProfileDependency[];
}

/** The owner's own car: its codes, decoded, and which parts each one decides. */
export interface CarProfile {
  id: string;
  name: string;
  vehicle_id: string;
  fields: ProfileField[];
}
