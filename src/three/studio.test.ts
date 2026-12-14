import { Mesh, MeshLambertMaterial, PointLight, Raycaster, Scene, Vector3 } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { expect, it } from "vitest";
import { disposeStudio, LIGHTS, studioScene, wallRadiance } from "./studio";

/** Evenly spread directions over the sphere. */
const directions = (n: number) => Array.from({ length: n }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
  return new Vector3(r * Math.cos(a), y, r * Math.sin(a));
});

/** Average brightness seen from the middle of a scene, split above and below the horizon. */
function brightness(scene: Scene, shade: (hit: ReturnType<Raycaster["intersectObjects"]>[number], dir: Vector3) => number) {
  scene.updateMatrixWorld(true);
  const ray = new Raycaster(), meshes = scene.children.filter((c) => (c as Mesh).isMesh), sum = { up: 0, down: 0 }, count = { up: 0, down: 0 };
  for (const d of directions(6000)) {
    ray.set(new Vector3(), d);
    const hit = ray.intersectObjects(meshes, false)[0], k = d.y > 0 ? "up" : "down";
    sum[k] += hit ? shade(hit, d) : 0;
    count[k]++;
  }
  return { mean: (sum.up + sum.down) / (count.up + count.down), up: sum.up / count.up, down: sum.down / count.down };
}
const emitted = (m: unknown) => ((m as MeshLambertMaterial).emissiveIntensity ?? 0);

it("is as bright overall as the room it replaces, with the light from above", () => {
  // RoomEnvironment: its lights are emissive; its walls and boxes are lit by one point light (lit white, so radiance = irradiance / pi).
  const room = new RoomEnvironment(), bulb = room.children.find((c) => (c as PointLight).isPointLight) as PointLight;
  room.updateMatrixWorld(true);
  const at = bulb.getWorldPosition(new Vector3());
  const old = brightness(room, (hit) => {
    const e = emitted((hit.object as Mesh).material);
    if (e > 1) return e;
    const n = hit.face!.normal.clone().transformDirection(hit.object.matrixWorld), to = at.clone().sub(hit.point), d = to.length();
    if (n.dot(to) < 0) n.negate();
    return (bulb.intensity * Math.max(0, n.dot(to.normalize())) * Math.max(0, 1 - (d / bulb.distance) ** 4) ** 2) / (d * d) / Math.PI;
  });
  const studio = studioScene();
  const now = brightness(studio, (hit, dir) => (hit.object.name ? emitted((hit.object as Mesh).material) : wallRadiance(dir.y)));
  disposeStudio(studio);
  expect(now.mean / old.mean).toBeGreaterThan(0.85);
  expect(now.mean / old.mean).toBeLessThan(1.15);
  expect(now.up).toBeGreaterThan(now.down * 2);
});

it("puts every light inside the wall, facing the car", () => {
  const scene = studioScene();
  for (const l of LIGHTS) {
    const m = scene.getObjectByName(l.name) as Mesh;
    expect(new Vector3(...l.at).length()).toBeLessThan(40);
    const normal = new Vector3(0, 0, 1).applyQuaternion(m.quaternion);
    expect(Math.abs(normal.dot(new Vector3(...l.at).normalize()))).toBeGreaterThan(0.9);
  }
  disposeStudio(scene);
});
