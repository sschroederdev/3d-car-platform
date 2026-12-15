import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, it } from "vitest";
import { pistonSkirt } from "./engine";

it("clears the wrist pin through both walls while retaining two supporting bosses", () => {
  const y = -(9.75 - 3.1 / 2 - 6.322 - 0.02);
  const mesh = new Mesh(pistonSkirt(), new MeshBasicMaterial({ side: DoubleSide }));
  for (let i = 0; i < 48; i++) {
    const a = i * Math.PI / 24;
    const hits = (r: number) => new Raycaster(
      new Vector3(-2, y + r * Math.cos(a), r * Math.sin(a)), new Vector3(1, 0, 0),
    ).intersectObject(mesh);
    expect(hits(0.456)).toHaveLength(0);
    const wall = hits(0.53);
    expect(wall.length).toBeGreaterThanOrEqual(4);
    for (const side of [-1, 1]) expect(wall.some(h => Math.abs(h.point.x - side * 0.96) < 1e-5)).toBe(true);
  }
});
