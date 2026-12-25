// The light version of the car that the 3D view shows first: the same meshes with the same names, each simplified until it is
// about 3 mm off at worst (0.3 mm on the brakes), which is around one screen pixel when the whole car is in view. The file in public/models stays as it is and
// is still what the viewer shows close up. Runs inside `vite build` (scripts/vite-plugin.ts), so there is nothing to regenerate by hand.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { compactPrimitive, dequantize, meshopt, prune, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

/** Largest distance a surface may move, in meters, and the largest share of a small part's own size. */
const MAX_ERROR = 0.003, MAX_RELATIVE = 0.1;
/** Painted panels, outside and in the cabin, are drawn as thin sheet with an inside and an outside. Any looser and the inside pokes through in patches. Wheels are painted too, but thick. */
const THIN_ERROR = 0.0008, SHINY_ERROR = 0.002;
/** Brakes are mostly large circles, seen from close by with the wheel off. At 3 mm a drum becomes a polygon. */
export const ROUND_ERROR = 0.0003, ROUND = /^(brake_|standin_brake_|standin_rear_(brake|backing|shoes)|standin_spindle)/;
/** How much a change in shading counts against moving the surface. Paint, chrome and glass mirror the studio, so a dent in their shading shows before one in their shape. */
const NORMAL_WEIGHT = 0.1, SHINY_WEIGHT = 0.5, COLOR_WEIGHT = 1;
const SHINY = new Set(["paint", "interior", "chrome", "enamel", "glass"]), THIN = new Set(["paint", "interior"]), WHEEL = /^standin_wheel_/;

export async function lightModel(bytes: Uint8Array): Promise<Uint8Array> {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder, "meshopt.decoder": MeshoptDecoder });
  const doc = await io.readBinary(bytes);
  await doc.transform(dequantize(), weld());
  for (const node of doc.getRoot().listNodes()) for (const p of node.getMesh()?.listPrimitives() ?? []) {
    const index = p.getIndices(), position = p.getAttribute("POSITION"), normal = p.getAttribute("NORMAL"), color = p.getAttribute("COLOR_0");
    if (!index || !position || !normal) continue;
    const n = position.getCount(), positions = new Float32Array(position.getArray()!), attributes = new Float32Array(n * 6), v: number[] = [];
    for (let i = 0; i < n; i++) {
      attributes.set(normal.getElement(i, v).slice(0, 3), i * 6);
      if (color) attributes.set(color.getElement(i, v).slice(0, 3), i * 6 + 3);
    }
    const finish = p.getMaterial()?.getName() ?? "", shiny = SHINY.has(finish), w = shiny ? SHINY_WEIGHT : NORMAL_WEIGHT;
    const size = MeshoptSimplifier.getScale(positions, 3) * Math.max(...node.getScale());
    const [simple] = MeshoptSimplifier.simplifyWithAttributes(
      new Uint32Array(index.getArray()!), positions, 3, attributes, 6,
      [w, w, w, COLOR_WEIGHT, COLOR_WEIGHT, COLOR_WEIGHT],
      null, 0, Math.min((ROUND.test(node.getName()) ? ROUND_ERROR : THIN.has(finish) && !WHEEL.test(node.getName()) ? THIN_ERROR : shiny ? SHINY_ERROR : MAX_ERROR) / size, MAX_RELATIVE), ["Permissive", "Prune"],
    );
    if (!simple.length) continue; // so small that nothing would be left: keep it whole
    index.setArray(new Uint32Array(simple));
    compactPrimitive(p);
  }
  await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: "high" }));
  return io.writeBinary(doc);
}

const CACHE = "node_modules/.cache/light-model";

/** lightModel, remembered by the model's contents and this script's, since it takes several seconds. */
export async function cachedLightModel(bytes: Uint8Array): Promise<Uint8Array> {
  const key = createHash("sha256").update(bytes).update(readFileSync("scripts/light-model.ts")).digest("hex").slice(0, 16), file = `${CACHE}/${key}.glb`;
  if (existsSync(file)) return readFileSync(file);
  const light = await lightModel(bytes);
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(file, light);
  return light;
}
