// Converts the owner's downloaded 1954 Crestline Sunliner GLB into local-models/crestline.glb for the dev server only.
// The model's license can't be trusted, so the output folder is gitignored and production builds never reference it.
// Usage: npm run local:car -- <path to glb>
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRMaterialsClearcoat } from "@gltf-transform/extensions";
import { transformMesh } from "@gltf-transform/functions";
import { externalUris } from "./glb-uris";
import { optimizeGlb } from "./optimize-glb";

const OUT = "local-models/crestline.glb";
type Vec3 = [number, number, number];
type Piece = { material: string; min: Vec3; max: Vec3 };

/** Source: centimeters, Z up, front toward -Y. App: meters, +X forward, +Y up, +Z to the car's right. */
export const toApp = ([x, y, z]: Vec3): Vec3 => [-(y + 20.1) / 100, z / 100, -x / 100];

/** `coat`: roughness of a clear coat over the finish, as on the stand-in's paint (scripts/car/kit.ts). */
const FINISH: Record<string, { metal: number; rough: number; alpha?: number; coat?: number }> = {
  shell: { metal: 0, rough: 0.35, coat: 0.03 },
  trim: { metal: 1, rough: 0.1 },
  soft_top: { metal: 0, rough: 0.95 },
  glass: { metal: 0, rough: 0.05, alpha: 0.3 },
  lamp_glass: { metal: 0, rough: 0.05, alpha: 0.2 },
  interior: { metal: 0, rough: 0.8 },
  fittings: { metal: 0, rough: 0.8 },
  tire: { metal: 0, rough: 0.85 },
  wheel_cover: { metal: 1, rough: 0.16 },
  tail: { metal: 0, rough: 0.08, alpha: 0.6 },
};
// Anything else with these materials is black or enamel bits: floor, wheel wells, rubber seals, badge fills.
const BY_MATERIAL: Record<string, string> = { carpaint: "shell", chrome: "trim", mirror: "trim", windowglass: "glass", clearglass: "lamp_glass", interior: "interior", black: "fittings", blue: "fittings", material: "fittings" };

/** System, node name and finish for one connected piece, in app axes. Null leaves it out. */
export function place({ material, min, max }: Piece): { sys: string; node: string; finish: string } | null {
  if (material.startsWith("LicPlate_")) return null; // another company's brand
  if (material === "brakedisk") return null; // discs hidden behind the wheel covers; this car has drums, which the app shows
  const left = max[2] < 0;
  if (material === "redglass") return { sys: "electrical", node: left ? "tail_l" : "tail_r", finish: "tail" };
  const front = min[0] > 0;
  const wheel = Math.min(Math.abs(min[2]), Math.abs(max[2])) > 0.6 && min[2] * max[2] > 0 && max[1] < 0.66
    && Math.max(Math.abs(Math.abs(min[0]) - 1.472), Math.abs(Math.abs(max[0]) - 1.472)) < 0.345;
  if (wheel && material !== "carpaint") {
    const finish = material === "chrome" || material === "material_14" ? "wheel_cover" : "tire";
    return { sys: "suspension", node: `standin_${finish}_${left ? "l" : "r"}${front ? "f" : "r"}`, finish };
  }
  // The soft top and its piping share materials with the seals and badges. Only the windshield seal sits as high, and it is further forward.
  const finish = (material === "black" || material === "material") && min[1] > 1 && max[0] < 0.65 ? "soft_top" : BY_MATERIAL[material];
  if (!finish) throw new Error(`no node for material ${material} at ${min} to ${max}`);
  return { sys: "body", node: `standin_body_${finish}`, finish };
}

/** Splits an indexed triangle list into connected pieces. Vertices at the same position count as one. */
function pieces(pos: ArrayLike<number>, index: ArrayLike<number>): number[][] {
  const first = new Map<string, number>(), root: number[] = [];
  const find = (i: number) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  const ids = Array.from({ length: pos.length / 3 }, (_, i) => {
    root[i] = i;
    const key = `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`;
    return first.get(key) ?? (first.set(key, i), i);
  });
  for (let t = 0; t < index.length; t += 3) for (const k of [1, 2]) root[find(ids[index[t + k]])] = find(ids[index[t]]);
  const out = new Map<number, number[]>();
  for (let t = 0; t < index.length; t += 3) {
    const r = find(ids[index[t]]);
    if (!out.has(r)) out.set(r, []);
    out.get(r)!.push(index[t], index[t + 1], index[t + 2]);
  }
  return [...out.values()];
}

// The file's colors are 8-bit sRGB values stored unconverted in fields that glTF defines as linear.
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** The glTF material for a finish, named after it. Colors stay on the vertices. */
export function material(doc: Document, finish: string) {
  const { metal, rough, alpha = 1, coat } = FINISH[finish];
  const m = doc.createMaterial(finish).setBaseColorFactor([1, 1, 1, alpha]).setAlphaMode(alpha < 1 ? "BLEND" : "OPAQUE")
    .setMetallicFactor(metal).setRoughnessFactor(rough).setDoubleSided(true);
  if (coat !== undefined) m.setExtension("KHR_materials_clearcoat", doc.createExtension(KHRMaterialsClearcoat).createClearcoat().setClearcoatFactor(1).setClearcoatRoughnessFactor(coat));
  return m;
}

async function convert(input: string) {
  const src = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(input);
  const merged = new Map<string, { sys: string; finish: string; pos: number[]; normal: number[]; color: number[] }>();
  for (const node of src.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    transformMesh(mesh, node.getWorldMatrix());
    for (const prim of mesh.listPrimitives()) {
      const mat = prim.getMaterial()!, pos = prim.getAttribute("POSITION")!, normal = prim.getAttribute("NORMAL")!;
      const at = (i: number) => toApp(pos.getElement(i, [0, 0, 0]));
      for (const tri of pieces(pos.getArray()!, prim.getIndices()!.getArray()!)) {
        const min: Vec3 = [Infinity, Infinity, Infinity], max: Vec3 = [-Infinity, -Infinity, -Infinity];
        for (const i of tri) at(i).forEach((v, k) => { min[k] = Math.min(min[k], v); max[k] = Math.max(max[k], v); });
        const to = place({ material: mat.getName(), min, max });
        if (!to) continue;
        const m = merged.get(to.node) ?? { ...to, pos: [], normal: [], color: [] };
        merged.set(to.node, m);
        const metal = FINISH[to.finish].metal === 1; // chrome reflects about this much already, so it stays as stored
        const color = mat.getBaseColorFactor().slice(0, 3).map(metal ? (c) => c : toLinear);
        for (const i of tri) {
          const [nx, ny, nz] = normal.getElement(i, [0, 0, 0]);
          m.pos.push(...at(i));
          m.normal.push(-ny, nz, -nx);
          m.color.push(...color);
        }
      }
    }
  }

  const doc = new Document();
  doc.getRoot().getAsset().extras = src.getRoot().getAsset().extras; // title, author, license and source, for the credit line
  const buffer = doc.createBuffer(), scene = doc.createScene();
  const groups = new Map<string, ReturnType<typeof doc.createNode>>();
  for (const [name, { sys, finish, pos, normal, color }] of merged) {
    if (!groups.has(sys)) { groups.set(sys, doc.createNode(`sys_${sys}`)); scene.addChild(groups.get(sys)!); }
    const attr = (a: number[]) => doc.createAccessor().setType("VEC3").setArray(new Float32Array(a)).setBuffer(buffer);
    const prim = doc.createPrimitive().setAttribute("POSITION", attr(pos)).setAttribute("NORMAL", attr(normal)).setAttribute("COLOR_0", attr(color))
      .setMaterial(material(doc, finish));
    groups.get(sys)!.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
    console.log(name.padEnd(28), `${pos.length / 9} triangles`);
  }
  mkdirSync("local-models", { recursive: true });
  await new NodeIO().write(OUT, doc);
  await optimizeGlb(OUT, OUT, 1); // weld and compress only, no simplifying
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const input = process.argv[2];
  if (!input?.toLowerCase().endsWith(".glb")) {
    console.error("usage: npm run local:car -- <path to glb>");
    process.exit(2);
  }
  const external = externalUris(readFileSync(input));
  if (external.length) {
    console.error(`${input}: refusing external uris: ${external.join(", ")}`);
    process.exit(1);
  }
  await convert(input);
  console.log(`wrote ${OUT}: ${(statSync(OUT).size / 1048576).toFixed(1)} MB. Restart the dev server if it was running before this file existed.`);
}
