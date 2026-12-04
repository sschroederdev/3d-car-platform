// Shrinks a scanned GLB for the web: dedup, weld, simplify, meshopt compress.
// Usage: tsx scripts/optimize-glb.ts <in.glb> [ratio=0.5]   (writes public/models/<name>.glb)
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { basename } from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, simplify, weld } from "@gltf-transform/functions";
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from "meshoptimizer";
import { externalUris } from "./glb-uris";

const [input, ratioArg = "0.5"] = process.argv.slice(2);
const ratio = Number(ratioArg);
if (!input || !(ratio > 0 && ratio <= 1)) {
  console.error("usage: tsx scripts/optimize-glb.ts <in.glb> [ratio 0-1, default 0.5]");
  process.exit(2);
}
if (!input.toLowerCase().endsWith(".glb")) {
  console.error(`${input}: only .glb input is accepted`);
  process.exit(2);
}
const external = externalUris(readFileSync(input));
if (external.length) {
  console.error(`${input}: refusing external uris (only data: or embedded allowed): ${external.join(", ")}`);
  process.exit(1);
}

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });

const doc = await io.read(input);
// Node names are part ids; dedup/weld/simplify keep nodes, so ids survive.
await doc.transform(
  dedup(),
  weld(),
  simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.001 }),
  meshopt({ encoder: MeshoptEncoder, level: "medium" }),
);

mkdirSync("public/models", { recursive: true });
const out = `public/models/${basename(input, ".glb")}.glb`;
await io.write(out, doc);
const kb = (p: string) => (statSync(p).size / 1024).toFixed(1);
console.log(`${input}: ${kb(input)} KB -> ${out}: ${kb(out)} KB`);
