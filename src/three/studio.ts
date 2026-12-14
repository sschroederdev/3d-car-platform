// A car photo studio for reflections, made on the device: a curved wall that brightens toward the horizon over a darker floor,
// a large softbox overhead and a long strip light down each side. On paint and chrome this draws the long highlight lines
// and the clean horizon that show a body's shape. Its average brightness matches three.js's RoomEnvironment, which it replaces.
// Axes as in the car model: +X forward, +Y up, +Z to the right.
import { BackSide, Color, DoubleSide, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Scene, SphereGeometry } from "three";

const WALL = 40;
/** Brightness of the wall and floor by elevation (y of a unit direction): a dark floor, a bright band at the horizon fading toward the ceiling. */
export function wallRadiance(y: number): number {
  if (y < 0) return 0.4;
  const t = Math.min(1, y / 0.6), fade = t * t * (3 - 2 * t);
  return 0.35 + 0.65 * (1 - fade);
}

/**
 * The lights, in meters from the car: center, size and brightness. A light on the ceiling lies flat (size along x, then z),
 * one at a side faces across the car (along x, then y), one at an end faces along it (along z, then y).
 */
export const LIGHTS = [
  { name: "overhead", at: [0, 14, 0], size: [16, 6], on: "ceiling", radiance: 9 },
  { name: "strip_right", at: [0, 5, 14], size: [18, 1.2], on: "side", radiance: 16 },
  { name: "strip_left", at: [0, 5, -14], size: [18, 1.2], on: "side", radiance: 16 },
  { name: "front", at: [15, 4, 0], size: [4, 4], on: "end", radiance: 4 },
  { name: "rear", at: [-15, 4, 0], size: [4, 4], on: "end", radiance: 4 },
] as const;

const TURN = { ceiling: [-Math.PI / 2, 0], side: [0, 0], end: [0, Math.PI / 2] } as const;

export function studioScene(): Scene {
  const scene = new Scene();
  scene.name = "Studio";
  const wall = new SphereGeometry(WALL, 64, 32), pos = wall.getAttribute("position"), colors: number[] = [];
  for (let i = 0; i < pos.count; i++) { const l = wallRadiance(pos.getY(i) / WALL); colors.push(l, l, l); }
  wall.setAttribute("color", new Float32BufferAttribute(colors, 3));
  scene.add(new Mesh(wall, new MeshBasicMaterial({ side: BackSide, vertexColors: true })));
  for (const l of LIGHTS) {
    // Emissive only, as RoomEnvironment draws its lights, with the brightness as emissiveIntensity.
    const m = new Mesh(new PlaneGeometry(l.size[0], l.size[1]), new MeshLambertMaterial({ color: 0, emissive: new Color(1, 0.98, 0.95), emissiveIntensity: l.radiance, side: DoubleSide }));
    m.name = l.name;
    m.position.set(l.at[0], l.at[1], l.at[2]);
    const [rx, ry] = TURN[l.on];
    m.rotation.set(rx, ry, 0);
    scene.add(m);
  }
  return scene;
}

export function disposeStudio(scene: Scene) {
  scene.traverse((o) => { if ((o as Mesh).isMesh) { (o as Mesh).geometry.dispose(); ((o as Mesh).material as MeshBasicMaterial).dispose(); } });
}
