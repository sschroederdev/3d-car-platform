// Builds public/models/car-standin.glb, the whole car in meters, from the shapes in scripts/car/ (see public/models/README.md),
// its entry in src/three/models.json (label, note, mesh names, what each shape is based on; imported models there are kept),
// and docs/3D-MEASUREMENTS.md, the list of what to measure on the real car.
// Node names equal part ids where a part exists; "__rh" marks a right-hand twin of the same part, and a finish such as "__chrome" the surfaces of a part made of something else; others start with "standin_".
// Run: npm run gen:standin
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { body } from "./car/body";
import { trim } from "./car/body-trim";
import { cabin } from "./car/cabin";
import { drivetrainAndBrakes } from "./car/drivetrain-brakes";
import { electrical } from "./car/electrical";
import { engine } from "./car/engine";
import { fuelAndCooling } from "./car/fuel-cooling";
import { split } from "./car/finishes";
import { entries, FINISH, info, notModeled } from "./car/kit";
import { NEEDS_PICTURE } from "./car/needs-picture";
import { suspensionAndSteering } from "./car/suspension-steering";
import { wheels } from "./car/wheels";
import { explainUnmodeled } from "./car/not-modeled";
import { optimizeGlb } from "./optimize-glb";
import { loadVehicle } from "../src/lib/load";
import type { Part } from "../src/lib/types";
import { partForNode } from "../src/three/logic";
import { readVehicleFiles } from "./read-vehicle";

// shortcut: GLTFExporter's binary path only needs FileReader.readAsArrayBuffer; Node has Blob but no FileReader.
(globalThis as Record<string, unknown>).FileReader = class {
  result: ArrayBuffer | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
};

engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); wheels(); electrical(); body(); trim(); cabin();
// Ford's sheet describes the Customline. The two emblem notes come from part listings, and some shapes from photos of a Crestline, instead.
for (const [n, i] of Object.entries(info)) if (/^(body|standin_(body|cabin))_(?!cr)/.test(n) && i.sourced && !/photos of a 1954 Crestline/.test(i.sourced)) i.sourced += " Ford gives this for the Customline sedan, so a Crestline may differ.";

const IN = 0.0254, FILE = "public/models/car-standin.glb";
const car = new THREE.Scene(), groups: Record<string, THREE.Group> = {};
// One material per finish, named after it, so the file stays small and the viewer knows which surface detail to add. Colors sit on the vertices.
const materials = Object.fromEntries(Object.entries(FINISH).map(([k, f]) => [k, new THREE.MeshPhysicalMaterial({ ...f, name: k, color: 0xffffff, vertexColors: true, side: THREE.DoubleSide })]));
const meshes = entries.flatMap(split);
for (const e of meshes) {
  if (!groups[e.system]) { groups[e.system] = new THREE.Group(); groups[e.system].name = `sys_${e.system}`; car.add(groups[e.system]); }
  const m = new THREE.Mesh(e.geometry.scale(IN, IN, IN), materials[e.finish]);
  m.name = e.name;
  m.userData.out = e.out.map((v) => Number((v * 0.8 * IN).toFixed(3))); // exploded view offset, meters
  groups[e.system].add(m);
}

mkdirSync("public/models", { recursive: true });
writeFileSync(FILE, Buffer.from(await new GLTFExporter().parseAsync(car, { binary: true }) as ArrayBuffer));
await optimizeGlb(FILE, FILE, 1); // compress only, no simplifying
const { parts } = loadVehicle(readVehicleFiles("data/1954-ford")), nameOf = (id: string) => (parts.find((p) => p.id === id) ?? partForNode(id, parts))?.name, shapeOf = (p: Part) => p.geometry_node ?? p.id;
explainUnmodeled(parts);
const models = JSON.parse(readFileSync("src/three/models.json", "utf8"));
models.car = {
  label: "Car", url: "/models/car-standin.glb",
  note: "Crestline Victoria hardtop with the 239 V8. Published dimensions are used where they exist; everything else is estimated. Colors are not factory paint matches. Wires are left out until their routes are known.",
  nodes: meshes.map((e) => e.name), parts: info, notModeled,
};
writeFileSync("src/three/models.json", JSON.stringify(models, null, 2) + "\n");
console.log(`wrote ${FILE} and src/three/models.json: ${meshes.length} meshes`);

// A published size, as opposed to a published description such as "one on each side".
const sized = (id: string) => /\d (in|mm|to 1|degrees?)\b|\d x \d|\d-tooth|-tooth/.test(info[id]?.sourced ?? ""), made = parts.filter((p) => !notModeled[p.id]);
const pretty = (id: string) => { const s = id.replace(/^standin_((body|cabin)_)?/, "").replace(/_/g, " "); return `${s[0].toUpperCase()}${s.slice(1)} (not in the parts list)`; };
const rows = (value: number) => Object.entries(info).filter(([, i]) => i.need && i.value === value).map(([id, i]) => `| ${nameOf(id) ?? pretty(id)} | ${i.need} |`).join("\n");
const table = (value: number) => `| Part | What would make it exact |\n|---|---|\n${rows(value)}\n`;
writeFileSync("docs/3D-MEASUREMENTS.md", `# What to measure on the car

Written by \`npm run gen:standin\`. Edit the \`need\` and \`value\` notes in \`scripts/car/\` instead of this file.

Of ${parts.length} parts in the list, ${made.length} have a shape in the 3D model and ${parts.length - made.length} do not. ${made.filter((p) => sized(shapeOf(p))).length} of the shapes are built to at least one published size. ${made.filter((p) => !sized(shapeOf(p)) && info[shapeOf(p)]?.sourced).length} follow a published description, with an estimated size. ${made.filter((p) => !info[shapeOf(p)]?.sourced).length} are estimated from the parts around them. No shape is exact in every detail.

Photos help most when they are taken straight on, from a few steps back, with a tape measure or ruler lying next to the part. Nothing here needs the car taken apart unless it says so.

Five sets of photos settle the most:
1. The whole car straight from the side, then straight from the front and the rear, from about 50 feet away with the zoom in.
2. The instrument panel straight on, with the doors open for light.
3. The engine from above, from both sides and from the front, with the air cleaner off.
4. Each side of the engine bay, showing where the coil, relay, regulator, battery and master cylinder sit.
5. Underneath: the brake lines, the exhaust and the frame.

## First: these change the most of what you see
${table(1)}
## Next
${table(2)}
## Small things, when a part is off the car anyway
${table(3)}
## Parts that run into each other until a picture shows where they go
| In the model | Picture needed |
|---|---|
${NEEDS_PICTURE.map((n) => `| ${n.what} | ${n.picture} |`).join("\n")}

## Parts without a shape
| Part | Why |
|---|---|
${Object.entries(notModeled).map(([id, why]) => `| ${nameOf(id) ?? id} | ${why} |`).join("\n")}
`);
