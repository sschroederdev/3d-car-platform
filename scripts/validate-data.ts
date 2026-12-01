// Fails the build if the data and the SVG disagree.
// Usage: tsx scripts/validate-data.ts <data-dir> <svg-file>
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadVehicle } from "../src/lib/load";

const [dir, svgPath] = process.argv.slice(2);
const read = (f: string) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const v = loadVehicle(read("vehicle.json"), read("components.json"), read("wires.json"), read("circuits.json"), read("kb.json"));
const svgIds = new Set([...readFileSync(svgPath, "utf8").matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]));

const errors: string[] = [];
const seen = new Set<string>();
const all = [...v.components, ...v.wires, ...v.circuits, ...v.kb];
for (const x of all) {
  if (seen.has(x.id)) errors.push(`duplicate id: ${x.id}`);
  seen.add(x.id);
}
const comps = new Map(v.components.map((c) => [c.id, c]));
const circuits = new Set(v.circuits.map((c) => c.id));
for (const w of v.wires) {
  for (const end of [w.from, w.to]) {
    const [cid, pin] = end.split(":");
    const c = comps.get(cid);
    if (!c) errors.push(`${w.id}: unknown component ${cid}`);
    else if (!c.pins.includes(pin)) errors.push(`${w.id}: ${cid} has no pin "${pin}"`);
  }
  if (!circuits.has(w.circuit_id)) errors.push(`${w.id}: unknown circuit ${w.circuit_id}`);
  if (!svgIds.has(w.id)) errors.push(`${w.id}: missing from SVG`);
}
for (const c of v.components) if (!svgIds.has(c.id)) errors.push(`${c.id}: missing from SVG`);
for (const id of svgIds) if (!comps.has(id) && !v.wires.some((w) => w.id === id)) errors.push(`SVG data-id ${id} not in data`);
for (const k of v.kb) for (const r of k.related_ids) if (!seen.has(r)) errors.push(`${k.id}: related id ${r} not found`);

const placeholders = all.filter((x) => "source_ref" in x && x.source_ref === "PLACEHOLDER").length;
if (placeholders) console.warn(`warning: ${placeholders} records still PLACEHOLDER`);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`ok: ${v.components.length} components, ${v.wires.length} wires, ${v.circuits.length} circuits`);
