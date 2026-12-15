import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, it } from "vitest";
import { radiatorHose } from "./fuel-cooling";

it("leaves both hose ends open with inward bore normals and outward cut faces", () => {
  const mesh = new Mesh(radiatorHose([[0, 0, 0], [5, 0, 0]]), new MeshBasicMaterial());
  const cast = (p: Vector3, d: Vector3) => new Raycaster(p, d).intersectObject(mesh);
  for (const sign of [-1, 1]) {
    const x = sign > 0 ? -1 : 6, dir = new Vector3(sign, 0, 0);
    expect(cast(new Vector3(x, 0.71, 0), dir)).toHaveLength(0);
    expect(cast(new Vector3(x, 0.83, 0), dir)[0].distance).toBeCloseTo(1);
  }
  expect(cast(new Vector3(2, 0, 0), new Vector3(0, 1, 0))[0].distance).toBeCloseTo(0.75);
});
