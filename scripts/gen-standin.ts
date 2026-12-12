// Builds public/models/car-standin.glb, the whole car in meters, from the shapes in scripts/car/ (see public/models/README.md),
// and its entry in src/three/models.json (label, note, mesh names, what each shape is based on). Imported models there are kept.
// Node names equal part ids where a part exists; "__rh" marks a right-hand twin of the same part; others start with "standin_".
// Run: npm run gen:standin
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { body } from "./car/body";
import { cabin } from "./car/cabin";
import { drivetrainAndBrakes } from "./car/drivetrain-brakes";
import { electrical } from "./car/electrical";
import { engine } from "./car/engine";
import { fuelAndCooling } from "./car/fuel-cooling";
import { entries, FINISH, info, notModeled } from "./car/kit";
import { suspensionAndSteering } from "./car/suspension-steering";
import { optimizeGlb } from "./optimize-glb";

// shortcut: GLTFExporter's binary path only needs FileReader.readAsArrayBuffer; Node has Blob but no FileReader.
(globalThis as Record<string, unknown>).FileReader = class {
  result: ArrayBuffer | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
};

engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); electrical(); body(); cabin();

const IN = 0.0254, FILE = "public/models/car-standin.glb";
const car = new THREE.Scene(), groups: Record<string, THREE.Group> = {};
// One material per finish, so the file stays small. Colors sit on the vertices.
const materials = Object.fromEntries(Object.entries(FINISH).map(([k, f]) => [k, new THREE.MeshStandardMaterial({ ...f, color: 0xffffff, vertexColors: true, side: THREE.DoubleSide })]));
for (const e of entries) {
  if (!groups[e.system]) { groups[e.system] = new THREE.Group(); groups[e.system].name = `sys_${e.system}`; car.add(groups[e.system]); }
  const m = new THREE.Mesh(e.geometry.scale(IN, IN, IN), materials[e.finish]);
  m.name = e.name;
  m.userData.out = e.out.map((v) => Number((v * 0.8 * IN).toFixed(3))); // exploded view offset, meters
  groups[e.system].add(m);
}

mkdirSync("public/models", { recursive: true });
writeFileSync(FILE, Buffer.from(await new GLTFExporter().parseAsync(car, { binary: true }) as ArrayBuffer));
await optimizeGlb(FILE, FILE, 1); // compress only, no simplifying
const models = JSON.parse(readFileSync("src/three/models.json", "utf8"));
models.car = {
  label: "Car", url: "/models/car-standin.glb",
  note: "Crestline Victoria hardtop with the 239 V8. Published dimensions are used where they exist; everything else is estimated. Colors are not factory paint matches. Wires are left out until their routes are known.",
  nodes: entries.map((e) => e.name), parts: info, notModeled,
};
writeFileSync("src/three/models.json", JSON.stringify(models, null, 2) + "\n");
console.log(`wrote ${FILE} and src/three/models.json: ${entries.length} meshes`);
