import { describe, expect, it } from "vitest";
import { Box3 } from "three";
import { buildBody } from "./car-body";

const dims = { xFront: 91.75, xRear: -106.55, axleF: 57.75, axleR: -57.75, wheelY: 13.7, width: 74.2, height: 62.3 };
const body = buildBody(dims);

describe("buildBody", () => {
  it("fills the sourced length, width and height without exceeding them", () => {
    const box = new Box3();
    for (const p of body) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox!); }
    for (const [got, want] of [[box.max.x - box.min.x, 198.3], [box.max.z - box.min.z, 74.2], [box.max.y, 62.3]]) {
      expect(Math.abs(got - want)).toBeLessThan(0.75);
    }
    expect(box.min.y).toBeGreaterThan(0);
  });
  it("has finite vertices and unique names the viewer treats as body", () => {
    for (const p of body) {
      expect(p.name).toMatch(/^standin_body_/);
      expect(Array.from(p.geometry.getAttribute("position").array).every(Number.isFinite), p.name).toBe(true);
    }
    expect(new Set(body.map((p) => p.name)).size).toBe(body.length);
  });
});
