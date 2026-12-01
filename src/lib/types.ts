// Data model for one vehicle's wiring. Components are nodes, pins are ports, wires are edges.
// Every fact carries a source_ref so owners can see where it came from.

export type ComponentType =
  | "battery" | "generator" | "regulator" | "starter" | "solenoid" | "coil" | "distributor"
  | "switch" | "lamp" | "gauge" | "sender" | "fuse" | "circuit_breaker" | "horn" | "motor" | "radio"
  | "ground" | "splice" | "connector";

/** Pass-through nodes: highlighting continues through them instead of stopping. */
export const PASS_THROUGH: ReadonlySet<ComponentType> = new Set(["splice", "connector"]);

/** e.g. "MP0114 p3" or "owner:stefan 2026-12-01" */
export type SourceRef = string;

export interface Component {
  id: string;
  type: ComponentType;
  name: string;
  location?: string;
  part_numbers?: string[];
  notes?: string;
  pins: string[];
  source_ref: SourceRef;
}

/** Two-letter codes borrowed from WireViz. */
export type ColorCode =
  | "BK" | "WH" | "GY" | "PK" | "RD" | "OG" | "YE" | "GN" | "BU" | "VT" | "BN" | "TN" | "NC";

export interface Wire {
  id: string;
  /** "componentId:pin" */
  from: string;
  to: string;
  base_color: ColorCode;
  tracer_color?: ColorCode;
  gauge?: number;
  circuit_id: string;
  source_ref: SourceRef;
  confidence: "factory" | "verified" | "unverified";
}

export interface Circuit {
  id: string;
  name: string;
  fuse?: string;
}

export interface KbEntry {
  id: string;
  title: string;
  body: string;
  related_ids: string[];
  source_type: "factory" | "catalog" | "owner";
  source_ref: SourceRef;
  contributed_by?: string;
  verified_by?: string;
  status: "draft" | "published";
}

export interface Vehicle {
  id: string;
  name: string;
  /** Confirm from the shop manual, not memory. */
  system_voltage: number | null;
  ground_polarity: "positive" | "negative" | null;
  components: Component[];
  wires: Wire[];
  circuits: Circuit[];
  kb: KbEntry[];
}

export const COLOR_NAMES: Record<ColorCode, string> = {
  BK: "black", WH: "white", GY: "gray", PK: "pink", RD: "red", OG: "orange", YE: "yellow",
  GN: "green", BU: "blue", VT: "violet", BN: "brown", TN: "tan", NC: "no color",
};
