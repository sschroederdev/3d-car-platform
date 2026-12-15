import { expect, it } from "vitest";
import { entries } from "./kit";
import { wheels } from "./wheels";

wheels();

it("clears the tire, rim and cover on all four corners at half travel", () => {
  for (const axle of ["front", "rear"]) for (const side of [-1, 1]) {
    let previous = 0;
    for (const layer of ["tire", "wheel", "wheel_cover"]) {
      const name = "standin_" + layer + "_" + axle + (side > 0 ? "__rh" : "");
      const { geometry, out } = entries.find(e => e.name === name)!;
      geometry.computeBoundingBox();
      const bounds = geometry.boundingBox!;
      const ends = [bounds.min.z, bounds.max.z].map(z => side * (z + out[2] / 2));
      expect(Math.min(...ends), name).toBeGreaterThan(previous);
      previous = Math.max(...ends);
    }
  }
});
