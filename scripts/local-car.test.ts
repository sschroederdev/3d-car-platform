import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, type Clearcoat } from "@gltf-transform/extensions";
import { describe, expect, it } from "vitest";
import { material, place, toApp } from "./local-car";

describe("toApp", () => {
  it("puts the front at +X, the car's left at -Z and height at +Y, without mirroring", () => {
    expect(toApp([0, -120.1, 0])[0]).toBeCloseTo(1);
    expect(toApp([100, -20.1, 50])).toEqual([expect.closeTo(0), 0.5, -1]);
    const [x, y, z] = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as const).map((v) => toApp([...v]).map((c, i) => (c - toApp([0, 0, 0])[i]) * 100));
    const det = x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]);
    expect(det).toBeCloseTo(1);
  });
});

describe("place", () => {
  const at = (material: string, min: [number, number, number], max: [number, number, number]) => place({ material, min, max })?.node;
  it("sorts pieces by material and position", () => {
    expect(at("tire", [1.14, 0, -0.86], [1.8, 0.65, -0.66])).toBe("standin_tire_lf");
    expect(at("chrome", [-1.6, 0.2, 0.8], [-1.3, 0.45, 0.86])).toBe("standin_wheel_cover_rr");
    expect(at("chrome", [1.8, 0.35, -0.9], [2.3, 0.76, 0.9])).toBe("standin_body_trim");
    expect(at("redglass", [-2.5, 0.8, -0.79], [-2.4, 0.9, -0.7])).toBe("tail_l");
    expect(at("black", [-1.56, 1.02, -0.75], [0.61, 1.53, 0.75])).toBe("standin_body_soft_top");
    expect(at("black", [0.47, 1.09, -0.71], [0.87, 1.44, 0.71])).toBe("standin_body_fittings");
  });
  it("leaves out the other company's plates and stops on an unknown material", () => {
    expect(place({ material: "LicPlate_blue", min: [0, 0, 0], max: [0, 0, 0] })).toBeNull();
    expect(() => at("mystery", [0, 0, 0], [1, 1, 1])).toThrow(/mystery/);
  });
});

describe("material", () => {
  it("puts a clear coat on the paint only, and keeps it through a write", async () => {
    const doc = new Document();
    for (const f of ["shell", "trim", "glass"]) material(doc, f);
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
    const back = await io.readBinary(await io.writeBinary(doc));
    const coat = Object.fromEntries(back.getRoot().listMaterials().map((m) => [m.getName(), m.getExtension<Clearcoat>("KHR_materials_clearcoat")?.getClearcoatFactor()]));
    expect(coat).toEqual({ shell: 1, trim: undefined, glass: undefined });
  });
});
