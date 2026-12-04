// Generates public/models/front-brake-standin.glb from three.js primitives.
// STAND-IN geometry, not to scale and not traced from any drawing. Node names equal part ids.
// Run: npm run gen:standin
import { writeFileSync, mkdirSync } from "node:fs";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// shortcut: GLTFExporter's binary path only needs FileReader.readAsArrayBuffer; Node has Blob but no FileReader.
(globalThis as Record<string, unknown>).FileReader = class {
  result: ArrayBuffer | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
};

const mat = (color: number) => new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.6 });
const scene = new THREE.Scene();
const add = (name: string, geometry: THREE.BufferGeometry, color: number, setup?: (m: THREE.Mesh) => void) => {
  const m = new THREE.Mesh(geometry, mat(color));
  m.name = name;
  setup?.(m);
  scene.add(m);
};

// Axle axis is +Z (outboard). Arbitrary units.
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

const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
mkdirSync("public/models", { recursive: true });
writeFileSync("public/models/front-brake-standin.glb", Buffer.from(glb as ArrayBuffer));
console.log("wrote public/models/front-brake-standin.glb");
