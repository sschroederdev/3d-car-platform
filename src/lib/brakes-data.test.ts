import { describe, expect, it } from "vitest";
import { vehicle } from "../data";

// shortcut: inline shape check until W5's partNumber parser lands.
const FORD_NUMBER = /^(?:[A-Z0-9]{2,3}-)?\d[A-Z]?\d{3,4}(?:-[A-Z]{1,2})?$/;

describe("brakes data", () => {
  const parts = vehicle.parts.filter((p) => p.system_id === "brakes");

  it("loads", () => {
    expect(parts.map((p) => p.id)).toContain("brake_front_wheel_cylinder");
    expect(vehicle.connections.some((c) => c.id === "brake_front_hose_to_wheel_cylinder")).toBe(true);
  });

  it("every ford_number is prefix-basic-suffix shaped", () => {
    const bad = parts.flatMap((p) => p.ford_numbers).filter((n) => !FORD_NUMBER.test(n));
    expect(bad).toEqual([]);
  });

  it("regex rejects vendor-style numbers", () => {
    expect(FORD_NUMBER.test("8A-2001-154-K")).toBe(false);
    expect(FORD_NUMBER.test("APK-260")).toBe(false);
    expect(FORD_NUMBER.test("8A-2A094")).toBe(true);
  });
});
