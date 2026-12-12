import { describe, expect, it } from "vitest";
import { vehicle } from "../data";
import { readVehicleFiles } from "../../scripts/read-vehicle";
import { flatten, loadVehicle, systemOfPath } from "./load";

describe("load", () => {
  it("Vite glob and fs loaders produce the same vehicle", () => {
    expect(loadVehicle(readVehicleFiles("data/1954-ford"))).toEqual(vehicle);
  });

  it("collects per-system files", () => {
    expect(vehicle.parts.some((p) => p.id === "battery")).toBe(true);
    expect(vehicle.connections.map((c) => c.id)).toContain("brake_front_hose_to_wheel_cylinder");
    expect(vehicle.systems.map((s) => s.id)).toContain("brakes");
  });

  it("flattens in path order regardless of key order", () => {
    expect(flatten({ "x/b.json": [2], "x/a.json": [1] })).toEqual([1, 2]);
    expect(systemOfPath("../data/1954-ford/parts/brakes.json")).toBe("brakes");
  });
});
