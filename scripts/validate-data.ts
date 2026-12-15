// Fails the build if the data and the SVG disagree.
// Usage: tsx scripts/validate-data.ts <data-dir> <svg-file>
import { existsSync, readFileSync } from "node:fs";
import { loadVehicle, systemOfPath, type Files } from "../src/lib/load";
import { CONNECTION_KINDS } from "../src/lib/types";
import { SYSTEM_ID, UNSAFE_SVG, assemblyErrors, fordNumberIssues, partErrors, recordErrors, walkthroughErrors } from "./data-checks";
import { readVehicleFiles } from "./read-vehicle";
import { profileErrors } from "../src/lib/profile";
import type { CarProfile } from "../src/lib/types";
import { join } from "node:path";

const [dir, svgPath] = process.argv.slice(2);
const files = readVehicleFiles(dir);
const v = loadVehicle(files);
// No diagram until it is traced from the factory sheet; wires without one still fail below.
const svg = existsSync(svgPath) ? readFileSync(svgPath, "utf8") : "";
const svgIds = new Set([...svg.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]));

const errors: string[] = [];
if (UNSAFE_SVG.test(svg)) errors.push(`${svgPath}: script, event handler, javascript: or foreignObject not allowed`);
for (const s of v.systems) if (!SYSTEM_ID.test(s.id)) errors.push(`system id "${s.id}" must match ${SYSTEM_ID}`);
for (const x of [...v.parts, ...v.connections]) errors.push(...recordErrors(x, true));
for (const k of v.kb) errors.push(...recordErrors(k, false));
const warnings: string[] = [];
for (const p of v.parts) {
  errors.push(...partErrors(p));
  const r = fordNumberIssues(p.id, p.ford_numbers);
  errors.push(...r.errors);
  warnings.push(...r.warnings);
}
const systems = new Set<string>(v.systems.map((s) => s.id));
const kinds = new Set<string>(CONNECTION_KINDS);

// File names must be known systems; parts must live in their own system's file.
const checkFiles = (f: Files<{ id: string; system_id?: string }>) => {
  for (const [path, rows] of Object.entries(f)) {
    const sys = systemOfPath(path);
    if (!systems.has(sys)) errors.push(`${path}: unknown system "${sys}"`);
    for (const r of rows) if (r.system_id !== undefined && r.system_id !== sys) errors.push(`${r.id}: system_id ${r.system_id} but stored in ${path}`);
  }
};
checkFiles(files.parts);
checkFiles(files.connections);

const seen = new Set<string>();
const all = [...v.systems, ...v.parts, ...v.connections, ...v.groups, ...v.kb, ...v.walkthroughs, ...v.assemblies];
for (const x of all) {
  if (seen.has(x.id)) errors.push(`duplicate id: ${x.id}`);
  seen.add(x.id);
}
const parts = new Map(v.parts.map((p) => [p.id, p]));
const groups = new Set(v.groups.map((g) => g.id));
for (const p of v.parts) if (!systems.has(p.system_id)) errors.push(`${p.id}: unknown system ${p.system_id}`);
for (const g of v.groups) if (!systems.has(g.system_id)) errors.push(`${g.id}: unknown system ${g.system_id}`);
for (const c of v.connections) {
  if (!kinds.has(c.kind)) errors.push(`${c.id}: unknown kind "${c.kind}"`);
  if (c.kind !== "wire" && (c.base_color || c.tracer_color || c.gauge)) errors.push(`${c.id}: wire attributes on a ${c.kind}`);
  for (const end of [c.from, c.to]) {
    const [pid, pin] = end.split(":");
    const p = parts.get(pid);
    if (!p) errors.push(`${c.id}: unknown part ${pid}`);
    else if (pin === undefined ? p.pins?.length : !p.pins?.includes(pin)) errors.push(`${c.id}: ${pid} has no pin "${pin ?? ""}"`);
  }
  if (c.group_id !== undefined && !groups.has(c.group_id)) errors.push(`${c.id}: unknown group ${c.group_id}`);
}

// The SVG is the wiring diagram: it must hold exactly the electrical parts and the wires.
const wires = v.connections.filter((c) => c.kind === "wire");
const inSvg = new Set(!svg && !wires.length ? [] : [...v.parts.filter((p) => p.system_id === "electrical").map((p) => p.id), ...wires.map((w) => w.id)]);
for (const id of inSvg) if (!svgIds.has(id)) errors.push(`${id}: missing from SVG`);
for (const id of svgIds) if (!inSvg.has(id)) errors.push(`SVG data-id ${id} not in data`);
const partIds = new Set(parts.keys());
for (const w of v.walkthroughs) errors.push(...walkthroughErrors(w, systems, partIds));
errors.push(...assemblyErrors(v.assemblies, systems, partIds));
// One file per walkthrough, named by its id, so links and file names never drift apart.
for (const [path, w] of Object.entries(files.walkthroughs)) if (systemOfPath(path) !== w.id) errors.push(`${path}: file name must be ${w.id}.json`);
// The owner's car profile: decoders must exist, values must decode, affected parts must exist.
const profilePath = join(dir, "profile.json");
if (existsSync(profilePath)) errors.push(...profileErrors(JSON.parse(readFileSync(profilePath, "utf8")) as CarProfile, partIds));
for (const k of v.kb) for (const r of k.related_ids) if (!seen.has(r)) errors.push(`${k.id}: related id ${r} not found`);

for (const w of warnings) console.warn(`warning: ${w}`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`ok: ${v.parts.length} parts, ${v.connections.length} connections (${wires.length} wires), ${v.groups.length} groups, ${v.systems.length} systems, ${v.walkthroughs.length} walkthroughs, ${v.assemblies.length} assemblies`);
