import { expect, it } from "vitest";
import { wormSurfaces } from "./suspension-steering";

it("closes the steering worm around the shaft with outward faces and an inward bore", () => {
  const [thread, bottom, top, bore] = wormSurfaces();
  for (const [face, sign] of [[bottom, -1], [top, 1]] as const) {
    const normal = face.getAttribute("normal");
    for (let i = 0; i < normal.count; i++) expect(normal.getY(i)).toBeCloseTo(sign);
  }
  const p = bore.getAttribute("position"), n = bore.getAttribute("normal");
  for (let i = 0; i < p.count; i++) {
    expect(Math.hypot(p.getX(i), p.getZ(i))).toBeCloseTo(0.36);
    expect(p.getX(i) * n.getX(i) + p.getZ(i) * n.getZ(i)).toBeLessThan(0);
  }
  thread.computeBoundingBox();
  expect(thread.boundingBox!.min.y).toBeCloseTo(-1.35);
  expect(thread.boundingBox!.max.y).toBeCloseTo(1.35);
});
