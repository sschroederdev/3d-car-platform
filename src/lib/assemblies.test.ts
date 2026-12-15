import { describe, expect, it } from "vitest";
import { placeOfPart } from "./assemblies";
import type { Assembly } from "./types";
import { vehicle } from "../data";

const a = (id: string, part_ids: string[], parent_id?: string, quantities?: Assembly["quantities"]): Assembly =>
  ({ id, name: id, system_id: "engine", parent_id, part_ids, quantities, source_ref: "test", confidence: "unverified" });

describe("placeOfPart", () => {
  const list = [a("engine", ["block"]), a("heads", ["head", "bolt"], "engine", [{ part_id: "bolt", qty: 10, source_ref: "x", confidence: "unverified" }])];

  it("gives the path from the outermost assembly down", () => {
    expect(placeOfPart(list, "bolt")?.path.map((x) => x.id)).toEqual(["engine", "heads"]);
    expect(placeOfPart(list, "block")?.path.map((x) => x.id)).toEqual(["engine"]);
  });

  it("gives the quantity only where one is stated", () => {
    expect(placeOfPart(list, "bolt")?.quantity?.qty).toBe(10);
    expect(placeOfPart(list, "head")?.quantity).toBeUndefined();
  });

  it("is undefined for a part in no assembly and survives a parent loop", () => {
    expect(placeOfPart(list, "nope")).toBeUndefined();
    expect(placeOfPart([a("x", ["p"], "y"), a("y", [], "x")], "p")?.path.map((x) => x.id)).toEqual(["y", "x"]);
  });
});

describe("manual data", () => {
  const specs = vehicle.parts.flatMap((p) => (p.specs ?? []).map((s) => ({ p: p.id, ...s })));

  it("every part spec cites a page and stays unverified until checked", () => {
    expect(specs.length).toBeGreaterThan(400);
    expect(specs.filter((s) => !s.source_ref.trim() || !s.label.trim() || !s.value.trim())).toEqual([]);
    expect(specs.filter((s) => s.confidence !== "unverified" && s.confidence !== "factory" && s.confidence !== "verified")).toEqual([]);
  });

  it("values from the shop manual supplement name the book page and the scan page", () => {
    const bad = specs.filter((s) => s.source_ref.includes("7098-54") && !/7098-54 p\.\d+(?:-\d+)? \(scan PDF p\.\d+/.test(s.source_ref));
    expect(bad.map((s) => `${s.p}: ${s.source_ref}`)).toEqual([]);
  });

  it("Fix Your Ford is cited by book page and nothing from it is marked factory", () => {
    const fyf = specs.filter((s) => s.source_ref.includes("Fix Your Ford"));
    expect(fyf.filter((s) => s.confidence === "factory")).toEqual([]);
    expect(fyf.filter((s) => !/Toboldt, Fix Your Ford \(1962\) p\.\d+/.test(s.source_ref))).toEqual([]);
  });

  it("fasteners exist toward the nut and bolt list, each in an assembly", () => {
    const fasteners = vehicle.parts.filter((p) => p.type === "fastener");
    expect(fasteners.length).toBeGreaterThan(100);
    expect(fasteners.filter((p) => !placeOfPart(vehicle.assemblies, p.id)).map((p) => p.id)).toEqual([]);
  });

  it("key factory values read from the manual are in the data", () => {
    const val = (id: string, label: RegExp) => vehicle.parts.find((p) => p.id === id)?.specs?.find((s) => label.test(s.label))?.value;
    expect(vehicle.assemblies.find((x) => x.id === "asm_power_steering")).toBeDefined();
    expect(vehicle.assemblies.filter((x) => x.parent_id === "asm_power_steering").length).toBe(3);
    expect(vehicle.assemblies.find((x) => x.id === "asm_distributor_v8")?.parent_id).toBe("asm_ignition");
    expect(val("spark_plugs", /gap/i)).toBeDefined();
  });
});
