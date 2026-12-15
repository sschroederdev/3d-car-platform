import type { Assembly, Connection, Group, KbEntry, Part, System, Vehicle, Walkthrough } from "./types";

export type Meta = Pick<Vehicle, "id" | "name" | "system_voltage" | "ground_polarity">;

/** Per-system JSON arrays keyed by file path ending in `<system>.json`. */
export type Files<T> = Record<string, T[]>;

/** Raw contents of `data/<vehicle>/`, as read by Vite (import.meta.glob) or by fs in scripts. */
export interface VehicleFiles {
  meta: Meta;
  systems: System[];
  groups: Group[];
  parts: Files<Part>;
  connections: Files<Connection>;
  kb: KbEntry[];
  /** One file per walkthrough under walkthroughs/, keyed by path. */
  walkthroughs: Record<string, Walkthrough>;
  assemblies: Assembly[];
}

export const systemOfPath = (path: string) => path.split("/").pop()!.replace(/\.json$/, "");

/** Concatenate in path order so results don't depend on glob or readdir order. */
export const flatten = <T>(files: Files<T>): T[] =>
  Object.keys(files).sort().flatMap((k) => files[k]);

export function loadVehicle(f: VehicleFiles): Vehicle {
  const walkthroughs = Object.keys(f.walkthroughs).sort((a, b) => systemOfPath(a).localeCompare(systemOfPath(b))).map((k) => f.walkthroughs[k]);
  return { ...f.meta, systems: f.systems, groups: f.groups, parts: flatten(f.parts), connections: flatten(f.connections), kb: f.kb, walkthroughs, assemblies: f.assemblies };
}
