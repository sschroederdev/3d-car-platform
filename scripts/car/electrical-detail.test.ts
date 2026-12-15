import { Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, it } from "vitest";
import { batteryTray } from "./electrical";

it("seats the case on the tray and contacts all three panels without covering the caps", () => {
  const mesh = new Mesh(batteryTray(), new MeshBasicMaterial());
  for (const x of [-3.4, 0, 3.4]) {
    const cast = (dy: number, z = 0) =>
      new Raycaster(new Vector3(x, 4, z), new Vector3(0, dy, 0)).intersectObject(mesh);
    expect(cast(-1)[0].point.y).toBeCloseTo(0);
    expect(cast(1)[0].point.y).toBeCloseTo(8.71);
    expect(cast(1, 1.05 - 0.62)).toHaveLength(0);
  }
});
