import { MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import { expect, it } from "vitest";
import { FINISH } from "../../scripts/car/kit";
import { addDetail, DETAILS, fbm, hash, heights, noise, normalMap, roughnessMap, weave } from "./detail";

it("hashes the same way every time, into [0, 1)", () => {
  expect(hash(3, 4, 1)).toBe(hash(3, 4, 1));
  expect(hash(3, 4, 1)).not.toBe(hash(4, 3, 1));
  for (let i = 0; i < 200; i++) { const h = hash(i, i * 7, i % 5); expect(h).toBeGreaterThanOrEqual(0); expect(h).toBeLessThan(1); }
});

it("makes noise that wraps at the tile's edges", () => {
  for (const v of [0, 0.13, 0.5, 0.91]) {
    expect(noise(0, v, 16, 1)).toBeCloseTo(noise(1, v, 16, 1), 9);
    expect(noise(v, 0, 16, 1)).toBeCloseTo(noise(v, 1, 16, 1), 9);
    expect(fbm(0, v, 8, 4, 2)).toBeCloseTo(fbm(1, v, 8, 4, 2), 9);
    expect(weave(0, v, 8)).toBeCloseTo(weave(1, v, 8), 9);
  }
});

it("keeps every height in [0, 1]", () => {
  for (const d of Object.values(DETAILS)) {
    const h = heights(d, 32);
    expect(Math.min(...h)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...h)).toBeLessThanOrEqual(1);
  }
});

it("points a flat surface's normal straight out, and tilts it on a slope", () => {
  expect([...normalMap(new Float32Array(16).fill(0.5), 4).slice(0, 4)]).toEqual([128, 128, 255, 255]);
  const ramp = Float32Array.from({ length: 64 }, (_, i) => Math.sin((2 * Math.PI * (i % 8)) / 8)), n = normalMap(ramp, 8);
  expect(n[0]).toBeLessThan(128); // rising to the right tips the normal left
});

it("scales roughness between the low and high points", () => {
  const r = roughnessMap(Float32Array.from([0, 1]), [0.5, 1]);
  expect(r[1]).toBe(128);
  expect(r[5]).toBe(255);
});

it("names only finishes the car model has", () => {
  for (const name of Object.keys(DETAILS)) expect(Object.keys(FINISH)).toContain(name);
});

it("adds detail by material name, and leaves smooth finishes alone", () => {
  const carpet = new MeshPhysicalMaterial({ name: "carpet" });
  expect(addDetail(carpet)).toBe(true);
  expect(carpet.normalMap).not.toBeNull();
  expect(carpet.roughnessMap).not.toBeNull();
  const steel = new MeshStandardMaterial({ name: "steel" });
  expect(addDetail(steel)).toBe(true);
  expect(steel.normalMap).toBeNull();
  // Shared, so every carpeted mesh uses the same texture.
  const again = new MeshPhysicalMaterial({ name: "carpet" });
  addDetail(again);
  expect(again.normalMap).toBe(carpet.normalMap);
  for (const name of ["paint", "interior", "enamel", "chrome", "glass", "lens", "plastic", "dial", "shell"]) expect(addDetail(new MeshStandardMaterial({ name }))).toBe(false);
});

it("raises a weave only on upholstery, and no bumps on rolled or painted sheet metal", () => {
  const ridged = (name: string) => { const d = DETAILS[name]; return Array.from({ length: 8 }, (_, i) => d.height((i + 0.5) / 8, 0.5 / 8)).every((h) => h > 0.8); }; // the top of every thread
  expect(Object.keys(DETAILS).filter(ridged)).toEqual(["cloth"]);
  for (const name of ["steel", "sheet", "chassis"]) expect(DETAILS[name].normal, name).toBeUndefined();
});
