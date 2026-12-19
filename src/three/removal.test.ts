import { describe, expect, it } from "vitest";
import { pieceOf, removalOffset, withCompanions } from "./logic";

describe("service step removal", () => {
  it("keeps twins apart and materials together", () => {
    expect(pieceOf("brake_front_drum__steel__rh")).toBe("brake_front_drum__rh");
    expect(pieceOf("brake_front_drum__steel")).toBe("brake_front_drum");
    expect(pieceOf("coil__plastic")).toBe("coil");
  });

  it("moves a part away from the middle of the car, scaled to its size", () => {
    const pan = removalOffset([1, 0.2, 0], [0, 0.7, 0], 0.3);
    expect(pan[1]).toBeLessThan(0);
    expect(Math.hypot(...pan)).toBeCloseTo(0.48);
    expect(Math.hypot(...removalOffset([0, 0, 0], [0, 0, 0], 0.01))).toBeCloseTo(0.25);
    expect(removalOffset([0, 0, 0], [0, 0, 0], 0.01)).toEqual([0, 0.25, 0]);
  });

  it("prefers the part's own exploded direction", () => {
    const o = removalOffset([1, 0.5, 0.7], [0, 0.7, 0], 0.4, [0, 0, 2]);
    expect(o[0]).toBe(0);
    expect(o[2]).toBeCloseTo(0.64);
  });
});

describe("companions", () => {
  it("takes the tire and hubcap off with the wheel", () => {
    expect(withCompanions(["standin_wheel_front", "coil"])).toEqual(["standin_wheel_front", "standin_tire_front", "standin_wheel_cover_front", "coil"]);
  });
});
