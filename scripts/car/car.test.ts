import { Box3 } from "three";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import models from "../../src/three/models.json";
import { body } from "./body";
import { trim } from "./body-trim";
import { cabin } from "./cabin";
import { drivetrainAndBrakes } from "./drivetrain-brakes";
import { electrical } from "./electrical";
import { engine } from "./engine";
import { fuelAndCooling } from "./fuel-cooling";
import { entries } from "./kit";
import { HEIGHT, WIDTH, X_FRONT, X_REAR } from "./layout";
import { suspensionAndSteering } from "./suspension-steering";
import { wheels } from "./wheels";
import { vehicle } from "../../src/data";

engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); wheels(); electrical(); body(); trim(); cabin();

it("fills Ford's published length, width and height, and stands on the ground", () => {
  const box = new Box3();
  for (const e of entries) { e.geometry.computeBoundingBox(); box.union(e.geometry.boundingBox!); }
  for (const [got, want] of [[box.max.x, X_FRONT], [box.min.x, X_REAR], [box.max.z - box.min.z, WIDTH], [box.max.y, HEIGHT], [box.min.y, 0]]) expect(Math.abs(got - want)).toBeLessThan(0.3);
});

it("has only finite vertices", () => {
  for (const e of entries) expect(Array.from(e.geometry.getAttribute("position").array).every(Number.isFinite), e.name).toBe(true);
});

it("gives every part a shape or a reason it has none", () => {
  const { nodes, notModeled } = models.car as { nodes: string[]; notModeled: Record<string, string> };
  expect([...nodes].sort()).toEqual(entries.map((e) => e.name).sort()); // the committed model is the one these scripts build
  expect(vehicle.parts.filter((p) => (p.geometry_node ? !nodes.includes(p.geometry_node) : !notModeled[p.id])).map((p) => p.id)).toEqual([]);
  expect(readFileSync("public/models/car-standin.glb").length).toBeLessThan(25 * 1024 ** 2); // Cloudflare Pages refuses a larger file
});

it("keeps the cloth weave off vinyl and sheet metal", () => {
  const finish = (name: string) => entries.find((e) => e.name === name)?.finish;
  expect(finish("standin_body_grille_opening")).toBe("iron");
  for (const n of ["front_seat", "rear_seat", "door_trim", "quarter_trim"]) {
    expect(finish(`standin_cabin_${n}`), n).toBe("cloth");
    expect(finish(`standin_cabin_${n}__vinyl`), n).toBe("vinyl");
  }
});
