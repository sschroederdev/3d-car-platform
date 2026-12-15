// Node-side twin of src/data.ts: reads data/<vehicle>/ with fs.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { VehicleFiles } from "../src/lib/load";
import type { Walkthrough } from "../src/lib/types";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));

/** Every JSON file in dir/sub, keyed by "sub/<name>.json". */
function readDir<T>(dir: string, sub: string): Record<string, T> {
  const files: Record<string, T> = {};
  for (const f of readdirSync(join(dir, sub)).filter((f) => f.endsWith(".json"))) files[`${sub}/${f}`] = read(join(dir, sub, f));
  return files;
}

export function readVehicleFiles(dir: string): VehicleFiles {
  return {
    meta: read(join(dir, "vehicle.json")),
    systems: read(join(dir, "systems.json")),
    groups: read(join(dir, "groups.json")),
    parts: readDir(dir, "parts"),
    connections: readDir(dir, "connections"),
    kb: read(join(dir, "kb.json")),
    walkthroughs: readDir<Walkthrough>(dir, "walkthroughs"),
    assemblies: read(join(dir, "assemblies.json")),
  };
}
