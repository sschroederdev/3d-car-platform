import type { Part, System, Vehicle } from "./types";

/** What lists, the 3D view and page titles need to know about a part. The rest loads with the page that shows it. */
export type CatalogPart = Pick<Part, "id" | "name" | "system_id" | "ford_numbers" | "basic_number" | "geometry_node" | "more_nodes" | "confidence">;

export interface Catalog {
  parts: CatalogPart[];
  systems: System[];
  /** Titles of the service guides by id. */
  guides: Record<string, string>;
  /** Whether any real wires are entered. The wiring page stays hidden until then. */
  hasWires: boolean;
}

export function catalogOf(v: Vehicle): Catalog {
  return {
    parts: v.parts.map(({ id, name, system_id, ford_numbers, basic_number, geometry_node, more_nodes, confidence }) => ({ id, name, system_id, ford_numbers, basic_number, geometry_node, more_nodes, confidence })),
    systems: v.systems,
    guides: Object.fromEntries(v.walkthroughs.map((w) => [w.id, w.title])),
    hasWires: v.connections.some((c) => c.kind === "wire"),
  };
}
