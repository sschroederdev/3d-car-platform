// Generates the STAND-IN model from three.js primitives:
// public/models/car-standin.glb: whole car in meters, sized from sourced overall dimensions where we have them
//   (see public/models/README.md), everything else approximate.
// Also updates the stand-in entries in src/three/models.json (label, url, note, mesh node names); imported models are kept.
// Node names equal part ids where a part exists; "__rh" marks a right-hand twin of the same part; others start with "standin_".
// Run: npm run gen:standin
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { buildBody, tailLamp, type Finish } from "./car-body";
import { drivetrainAndBrakes } from "./car/drivetrain-brakes";
import { engine } from "./car/engine";
import { fuelAndCooling } from "./car/fuel-cooling";
import { entries, FINISH as FINISHES, info, notModeled } from "./car/kit";
import { suspensionAndSteering } from "./car/suspension-steering";
import { optimizeGlb } from "./optimize-glb";

// shortcut: GLTFExporter's binary path only needs FileReader.readAsArrayBuffer; Node has Blob but no FileReader.
(globalThis as Record<string, unknown>).FileReader = class {
  result: ArrayBuffer | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
};

const mat = (color: number) => new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.6 });
const mesh = (parent: THREE.Object3D, name: string, geometry: THREE.BufferGeometry, color: number, setup?: (m: THREE.Mesh) => void) => {
  const m = new THREE.Mesh(geometry, mat(color));
  m.name = name;
  setup?.(m);
  parent.add(m);
  return m;
};

const meshNames = (root: THREE.Object3D) => {
  const names: string[] = [];
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) names.push(o.name); });
  return names;
};

async function write(scene: THREE.Scene, path: string) {
  const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
  writeFileSync(path, Buffer.from(glb as ArrayBuffer));
  console.log(`wrote ${path}`);
}

// ---- whole car ----
// Axes: +X forward, +Y up, +Z to the right (RH). Origin on the ground at mid-wheelbase, car centerline.
const IN = 0.0254;
// Sourced (research/3d-models-dimensions-scanning.md, Over-Drive 1954 fact sheet):
// Wheelbase CONFLICT: 115.5 in (Over-Drive, HowStuffWorks) vs 115 in (Wikipedia 1952 Ford). Using 115.5 until the shop manual settles it.
const WHEELBASE = 115.5, LENGTH = 198.3, WIDTH = 74.2, HEIGHT = 62.3;
const RIM = 15, SECTION = 6.70; // 6.70x15 tire
// Approximate (not sourced): section height ratio, overhangs, ride height, and every placement below.
const TIRE_D = RIM + 2 * SECTION * 0.92;
const FRONT_OH = 34, REAR_OH = LENGTH - WHEELBASE - FRONT_OH;
const XF = WHEELBASE / 2, XR = -WHEELBASE / 2, WY = TIRE_D / 2;

const car = new THREE.Scene();
const sys = (id: string) => { const g = new THREE.Group(); g.name = `sys_${id}`; car.add(g); return g; };
const S = Object.fromEntries(["body", "engine", "cooling", "fuel", "drivetrain", "steering", "suspension", "brakes", "electrical"].map((id) => [id, sys(id)]));
/** Box in inches: center (x, y, z), size (lx, ly, lz). Geometry stays in place; mesh carries the position. */
const box = (parent: THREE.Object3D, name: string, c: number, [x, y, z]: number[], [lx, ly, lz]: number[]) =>
  mesh(parent, name, new RoundedBoxGeometry(lx * IN, ly * IN, lz * IN, 2, Math.min(lx, ly, lz) * 0.15 * IN), c, (m) => m.position.set(x * IN, y * IN, z * IN));


const xFront = XF + FRONT_OH, xRear = XR - REAR_OH;
// Body: hardtop shape lofted by eye inside the sourced length, width and height. Colors are not factory paint matches.
const FINISH: Record<Finish, THREE.MeshStandardMaterialParameters> = {
  paint: { color: 0x2f7f86, metalness: 0.15, roughness: 0.28, side: THREE.DoubleSide },
  roof: { color: 0xefe6d2, metalness: 0.05, roughness: 0.32, side: THREE.DoubleSide },
  chrome: { color: 0xe4e6e8, metalness: 1, roughness: 0.14 },
  glass: { color: 0x2a3a3c, metalness: 0.1, roughness: 0.06, transparent: true, opacity: 0.42, side: THREE.DoubleSide },
  dark: { color: 0x141414, metalness: 0.1, roughness: 0.8, side: THREE.DoubleSide },
  seat: { color: 0xd9ccb0, metalness: 0, roughness: 0.8 },
  lamp: { color: 0xf3f1e6, metalness: 0.2, roughness: 0.12 },
};
for (const p of buildBody({ xFront, xRear, axleF: XF, axleR: XR, wheelY: WY, width: WIDTH, height: HEIGHT })) {
  p.geometry.scale(IN, IN, IN);
  mesh(S.body, p.name, p.geometry, 0xffffff, (m) => { m.material = new THREE.MeshStandardMaterial(FINISH[p.finish]); });
}
box(S.electrical, "battery", 0x222222, [XF + 6, 32, 22], [10, 9, 7]);
for (const [name, side] of [["tail_l", -1], ["tail_r", 1]] as const) {
  mesh(S.electrical, name, tailLamp(xRear, side).scale(IN, IN, IN), 0xb01818, (m) => { (m.material as THREE.MeshStandardMaterial).roughness = 0.2; });
}
// Bake per-mesh transforms too, so the GLB nodes carry only names (keeps explode offsets in world space).
car.traverse((o) => {
  const m = o as THREE.Mesh;
  if (!m.isMesh) return;
  m.updateMatrix();
  m.geometry.applyMatrix4(m.matrix);
  m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
});

// Parts modeled in scripts/car. Materials are shared between meshes with the same finish, so the file stays small.
engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering();
const shared = Object.fromEntries(Object.entries(FINISHES).map(([k, f]) => [k, new THREE.MeshStandardMaterial({ ...f, color: 0xffffff, vertexColors: true, side: THREE.DoubleSide })]));
for (const e of entries) {
  const m = new THREE.Mesh(e.geometry.scale(IN, IN, IN), shared[e.finish]);
  m.name = e.name;
  m.userData.out = e.out.map((v) => Number((v * 0.8 * IN).toFixed(3))); // exploded view offset, meters
  S[e.system].add(m);
}

mkdirSync("public/models", { recursive: true });
await write(car, "public/models/car-standin.glb");
await optimizeGlb("public/models/car-standin.glb", "public/models/car-standin.glb", 1); // compress only, no simplifying
const models = JSON.parse(readFileSync("src/three/models.json", "utf8"));
models.car = { label: "Car", url: "/models/car-standin.glb", note: "Stand-in hardtop, shaped by eye. Overall size, wheelbase, track and tire size follow published specs. Body shape, trim, colors and every placement are approximate.", nodes: meshNames(car), parts: info, notModeled };
delete models.brake;
writeFileSync("src/three/models.json", JSON.stringify(models, null, 2) + "\n");
console.log("wrote src/three/models.json");
