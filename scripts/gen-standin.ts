// Generates the STAND-IN models from three.js primitives:
// - public/models/front-brake-standin.glb: not to scale, arbitrary units.
// - public/models/car-standin.glb: whole car in meters, sized from sourced overall dimensions where we have them
//   (see public/models/README.md), everything else approximate.
// Also updates the stand-in entries in src/three/models.json (label, url, note, mesh node names); imported models are kept.
// Node names equal part ids where a part exists; "__rh" marks a right-hand twin of the same part; others start with "standin_".
// Run: npm run gen:standin
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildBody, tailLamp, type Finish } from "./car-body";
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

/** Front brake assembly. Axle axis is +Z (outboard). Arbitrary units, backing plate radius 1.1. */
function addBrake(parent: THREE.Object3D, suffix = "") {
  const add = (name: string, g: THREE.BufferGeometry, c: number, s?: (m: THREE.Mesh) => void) => mesh(parent, name + suffix, g, c, s);
  add("brake_front_backing_plate", new THREE.CylinderGeometry(1.1, 1.1, 0.06, 48), 0x555a60, (m) => {
    m.rotation.x = Math.PI / 2;
    m.position.z = -0.1;
  });
  add("brake_front_drum", new THREE.CylinderGeometry(1.05, 1.05, 0.5, 48, 1, true), 0x3a3a3a, (m) => {
    m.rotation.x = Math.PI / 2;
    m.position.z = 0.25;
    (m.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  });
  // Shoes: arcs on each side, gap at the top for the wheel cylinder.
  const shoe = () => new THREE.TorusGeometry(0.9, 0.07, 8, 32, Math.PI * 0.8);
  add("brake_front_shoe_primary", shoe(), 0x8a6d3b, (m) => { m.rotation.z = Math.PI * 0.6; m.position.z = 0.15; });
  add("brake_front_shoe_secondary", shoe(), 0x8a6d3b, (m) => { m.rotation.z = -Math.PI * 0.4; m.position.z = 0.15; });
  add("brake_front_wheel_cylinder", new THREE.CylinderGeometry(0.1, 0.1, 0.45, 16), 0x9aa0a6, (m) => {
    m.rotation.z = Math.PI / 2;
    m.position.set(0, 0.8, 0.15);
  });
  const hosePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.85, -0.15), new THREE.Vector3(0.3, 1.3, -0.35), new THREE.Vector3(0.9, 1.6, -0.5),
  ]);
  add("brake_front_hose", new THREE.TubeGeometry(hosePath, 24, 0.05, 8), 0x1f1f1f);
}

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

// ---- front brake ----
const brakeScene = new THREE.Scene();
addBrake(brakeScene);

// ---- whole car ----
// Axes: +X forward, +Y up, +Z to the right (RH). Origin on the ground at mid-wheelbase, car centerline.
const IN = 0.0254;
// Sourced (research/3d-models-dimensions-scanning.md, Over-Drive 1954 fact sheet):
// Wheelbase CONFLICT: 115.5 in (Over-Drive, HowStuffWorks) vs 115 in (Wikipedia 1952 Ford). Using 115.5 until the shop manual settles it.
const WHEELBASE = 115.5, LENGTH = 198.3, WIDTH = 74.2, HEIGHT = 62.3, TRACK_F = 58.0, TRACK_R = 56.0;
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
/** Cylinder in inches along an axis. */
const cyl = (parent: THREE.Object3D, name: string, c: number, [x, y, z]: number[], r: number, len: number, axis: "x" | "y" | "z") =>
  mesh(parent, name, new THREE.CylinderGeometry(r * IN, r * IN, len * IN, 24), c, (m) => {
    m.position.set(x * IN, y * IN, z * IN);
    if (axis === "x") m.rotation.z = Math.PI / 2;
    if (axis === "z") m.rotation.x = Math.PI / 2;
  });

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
for (const [side, z] of [["lh", -17], ["rh", 17]] as const) {
  box(S.body, `standin_frame_rail_${side}`, 0x2b2b2b, [-6, 13, z], [WHEELBASE + 40, 5, 2.5]);
}
box(S.body, "standin_frame_crossmember_front", 0x2b2b2b, [XF + 6, 11, 0], [4, 4, 34]);
box(S.body, "standin_frame_crossmember_rear", 0x2b2b2b, [XR - 14, 13, 0], [3, 4, 34]);

// Engine: box from the sourced Y-block envelope, about 29 L x 29 H x 28 W in.
// The shape inside that envelope (block, two heads, pan, air cleaner, fan) is approximate.
const tint = (g: THREE.BufferGeometry, color: number) => {
  const c = new THREE.Color(color), n = g.getAttribute("position").count;
  g.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  return g.index ? g.toNonIndexed() : g;
};
const rbox = (x: number, y: number, z: number, lx: number, ly: number, lz: number) => new RoundedBoxGeometry(lx, ly, lz, 2, 0.8).translate(x, y, z);
const rod = (x: number, y: number, z: number, r: number, len: number, axis: "x" | "y") => {
  const g = new THREE.CylinderGeometry(r, r, len, 32);
  return (axis === "x" ? g.rotateZ(Math.PI / 2) : g).translate(x, y, z);
};
const painted = (parent: THREE.Object3D, name: string, gs: THREE.BufferGeometry[], at: number[], rough = 0.5) => {
  const g = mergeGeometries(gs).scale(IN, IN, IN);
  return mesh(parent, name, g, 0xffffff, (m) => {
    m.material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: 0.25, roughness: rough });
    m.position.set(at[0] * IN, at[1] * IN, at[2] * IN);
  });
};
const ENGINE = 0x8f2f24, DARK = 0x26262a, METAL = 0x8d9196;
painted(S.engine, "engine_block_239", [
  tint(rbox(0, -1, 0, 23, 11, 14), ENGINE),
  tint(rbox(-1, -10.5, 0, 21, 8, 10), DARK),
  ...[-1, 1].flatMap((side) => [
    tint(new RoundedBoxGeometry(22, 7, 7, 2, 0.8).rotateX(side * 0.78).translate(0, 4.6, side * 8), ENGINE),
    tint(new RoundedBoxGeometry(20, 3.2, 5, 2, 1.2).rotateX(side * 0.78).translate(0, 8.2, side * 11.4), METAL),
    tint(rod(0, 1, side * 12.2, 1.3, 20, "x"), DARK),
  ]),
  tint(rbox(0, 7.6, 0, 16, 3, 9), ENGINE),
  tint(rod(0, 10, 0, 2, 3, "y"), METAL),
  tint(rod(0, 12.4, 0, 6, 3.8, "y"), DARK),
  tint(rod(12.4, -5, 0, 3.4, 1.8, "x"), DARK),
  tint(rod(12.4, 3, 0, 2.6, 1.8, "x"), METAL),
  ...[0, 1, 2, 3].map((i) => tint(new THREE.BoxGeometry(0.5, 14, 2.6).rotateY(0.4).rotateX((i * Math.PI) / 4).translate(14, 3, 0), METAL)),
], [XF - 14, 25, 0]);
box(S.cooling, "standin_radiator", 0x8b4a2b, [XF + 16, 27, 0], [3, 20, 26]);
// Tank size from the C&G BA-9002 repro note, 30 L x 23 W x 7-1/2 in deep (its specs table says 12/33/24, no units).
// Under the trunk floor, centered: inferred from a forum post on the sender access panel. Which axis is "L" is a guess.
box(S.fuel, "fuel_tank", 0x777766, [XR - 28, 18, 0], [23, 7.5, 30]);
box(S.drivetrain, "standin_transmission", 0x4a4a4a, [XF - 42, 20, 0], [20, 11, 11]);
cyl(S.drivetrain, "standin_driveshaft", 0x3d3d3d, [(XF - 52 + XR + 6) / 2, 17, 0], 1.5, XF - 52 - XR - 6, "x");
cyl(S.drivetrain, "standin_rear_axle", 0x3d3d3d, [XR, WY, 0], 1.8, TRACK_R - 10, "z");
mesh(S.drivetrain, "standin_rear_axle_center", new THREE.SphereGeometry(5.5 * IN, 20, 14), 0x3d3d3d, (m) => m.position.set(XR * IN, WY * IN, 0));
// Steering box on the left frame rail ahead of the axle; worm and shaft run up the column to the wheel.
box(S.steering, "standin_steering_gear", 0x6d6d6d, [XF + 3, 18, -19], [6, 8, 5]);
const colFrom = new THREE.Vector3(XF + 3, 20, -19).multiplyScalar(IN), colTo = new THREE.Vector3(XF - 50, 40, -16).multiplyScalar(IN);
mesh(S.steering, "steering_worm_shaft", new THREE.TubeGeometry(new THREE.LineCurve3(colFrom, colTo), 1, 1 * IN, 12), 0x6d6d6d);
mesh(S.steering, "standin_steering_wheel", new THREE.TorusGeometry(8.5 * IN, 0.5 * IN, 8, 32), 0x1f1f1f, (m) => {
  m.position.copy(colTo);
  m.rotation.y = Math.PI / 2;
  m.rotation.x = -0.35;
});
box(S.electrical, "battery", 0x222222, [XF + 6, 32, 22], [10, 9, 7]);
for (const [name, side] of [["tail_l", -1], ["tail_r", 1]] as const) {
  mesh(S.electrical, name, tailLamp(xRear, side).scale(IN, IN, IN), 0xb01818, (m) => { (m.material as THREE.MeshStandardMaterial).roughness = 0.2; });
}
box(S.brakes, "brake_master_cylinder", 0x9aa0a6, [XF - 34, 15, -14], [8, 4, 4]);

// Tires and front shocks under suspension (there is no wheels system).
// Tire outline as [radius, half width] from the inner bead over the tread to the outer bead. Whitewalls are a style choice, not a spec.
const R = TIRE_D / 2, HW = SECTION / 2, BEAD = RIM / 2;
const wall: [number, number][] = [[BEAD, 0.72], [BEAD + 1.2, 0.88], [BEAD + 1.25, 0.885], [BEAD + 3.4, 1], [BEAD + 3.45, 1], [R - 1.1, 0.93], [R - 0.3, 0.8], [R, 0.6]];
const tireProfile = [...wall.map(([r, w]) => [r, -w * HW]), ...[...wall].reverse().map(([r, w]) => [r, w * HW])];
const tireGeometry = () => {
  const g = new THREE.LatheGeometry(tireProfile.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const p = g.getAttribute("position"), black = new THREE.Color(0x1b1b1c), white = new THREE.Color(0xeee9dc), colors: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i)), c = r > BEAD + 1.22 && r < BEAD + 3.42 ? white : black;
    colors.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return g.rotateX(Math.PI / 2).scale(IN, IN, IN);
};
// Full wheel cover: shallow dish with a raised center.
const coverGeometry = (side: number) => new THREE.LatheGeometry(
  [[0, 2.6], [1.6, 2.4], [2.6, 1.7], [3.4, 1.2], [5.6, 1.6], [6.6, 1.5], [7.4, 1.9], [7.7, 1.6], [7.5, 0.6]].map(([r, y]) => new THREE.Vector2(r, y)), 64,
).rotateX(side * Math.PI / 2).scale(IN, IN, IN);
for (const [corner, x, track] of [["lf", XF, -TRACK_F], ["rf", XF, TRACK_F], ["lr", XR, -TRACK_R], ["rr", XR, TRACK_R]] as const) {
  const at = new THREE.Vector3(x, WY, track / 2).multiplyScalar(IN);
  mesh(S.suspension, `standin_tire_${corner}`, tireGeometry(), 0xffffff, (m) => {
    m.material = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, metalness: 0, roughness: 0.85, side: THREE.DoubleSide });
    m.position.copy(at);
  });
  mesh(S.suspension, `standin_wheel_cover_${corner}`, coverGeometry(Math.sign(track)), 0xffffff, (m) => {
    m.material = new THREE.MeshStandardMaterial({ ...FINISH.chrome, side: THREE.DoubleSide });
    m.position.copy(at);
  });
}
cyl(S.suspension, "susp_front_shock", 0x7a7a7a, [XF - 2, 14, -TRACK_F / 2 + 11], 1, 10, "y");
cyl(S.suspension, "susp_front_shock__rh", 0x7a7a7a, [XF - 2, 14, TRACK_F / 2 - 11], 1, 10, "y");
cyl(S.brakes, "brake_rear_drum", 0x3a3a3a, [XR, WY, -TRACK_R / 2 + 3.5], 5, 2.5, "z");
cyl(S.brakes, "brake_rear_drum__rh", 0x3a3a3a, [XR, WY, TRACK_R / 2 - 3.5], 5, 2.5, "z");

// Front brake assembly at each front wheel: built in its own units, then baked into world meters so every
// mesh sits directly under an identity sys_ group (the viewer's explode math relies on that).
const BRAKE_SCALE = (5.5 * IN) / 1.1; // backing plate about 11 in across, approximate (front drum size is unsourced)
for (const [suffix, z, turn] of [["", -TRACK_F / 2 + 4, Math.PI], ["__rh", TRACK_F / 2 - 4, 0]] as const) {
  const rig = new THREE.Group();
  rig.position.set(XF * IN, WY * IN, z * IN);
  rig.rotation.y = turn; // LH: outboard is -Z
  rig.scale.setScalar(BRAKE_SCALE);
  addBrake(rig, suffix);
  rig.updateMatrixWorld(true);
  for (const m of [...rig.children] as THREE.Mesh[]) {
    m.geometry.applyMatrix4(m.matrixWorld);
    m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
    S.brakes.add(m);
  }
}
// Bake per-mesh transforms too, so the GLB nodes carry only names (keeps explode offsets in world space).
car.traverse((o) => {
  const m = o as THREE.Mesh;
  if (!m.isMesh) return;
  m.updateMatrix();
  m.geometry.applyMatrix4(m.matrix);
  m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1);
});

mkdirSync("public/models", { recursive: true });
await write(brakeScene, "public/models/front-brake-standin.glb");
await write(car, "public/models/car-standin.glb");
await optimizeGlb("public/models/car-standin.glb", "public/models/car-standin.glb", 1); // compress only, no simplifying
const models = JSON.parse(readFileSync("src/three/models.json", "utf8"));
models.car = { label: "Car", url: "/models/car-standin.glb", note: "Stand-in hardtop, shaped by eye. Overall size, wheelbase, track and tire size follow published specs. Body shape, trim, colors and every placement are approximate.", nodes: meshNames(car) };
models.brake = { label: "Front brake", url: "/models/front-brake-standin.glb", note: "Stand-in model built from simple shapes. Not to scale.", nodes: meshNames(brakeScene) };
writeFileSync("src/three/models.json", JSON.stringify(models, null, 2) + "\n");
console.log("wrote src/three/models.json");
