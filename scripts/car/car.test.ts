import { Box3, Color, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import models from "../../src/three/models.json";
import { body, doorFront, doorRear, range } from "./body";
import { trim } from "./body-trim";
import { cabin } from "./cabin";
import { EXTERIOR } from "./colors";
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
  expect(vehicle.parts.filter((p) => (p.geometry_node ? !nodes.includes(p.geometry_node) : !notModeled[p.id])).map((p) => p.id)).toEqual([]);
  expect(readFileSync("public/models/car-standin.glb").length).toBeLessThan(25 * 1024 ** 2); // Cloudflare Pages refuses a larger file
});

// ---- gaps: what may not show through the body ----
type At = readonly [number, number, number];
const shape = (name: string) => { const e = entries.find((q) => q.name === name); if (!e) throw new Error(`no mesh ${name}`); return e.geometry; };
const corners = (name: string): At[] => { const p = shape(name).getAttribute("position"); return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)] as const); };
/** Every place a straight line meets these meshes, nearest first. */
const hits = (names: string[], from: At, dir: At) => new Raycaster(new Vector3(...from), new Vector3(...dir).normalize()).intersectObjects(names.map((n) => { const m = new Mesh(shape(n), new MeshBasicMaterial({ side: DoubleSide })); m.name = n; return m; }));

it("keeps the hood hinges, their springs and pads under the hood", () => {
  for (const part of ["standin_body_hood_hinge", "body_hood_hinge_spring", "body_hood_hinge_pads"]) for (const name of [part, `${part}__rh`]) {
    let over = -Infinity;
    for (const [x, y, z] of corners(name)) for (const h of hits(["standin_body_hood"], [x, 90, z], [0, -1, 0]).slice(0, 2)) over = Math.max(over, y - h.point.y);
    expect(over, name).toBeLessThan(0);
  }
});

it("hides the engine behind the inner fender when looking in over a front tire", () => {
  const engineBay = entries.filter((e) => ["engine", "cooling", "fuel", "electrical"].includes(e.system)).map((e) => e.name);
  for (const [k, rh] of [[1, "__rh"], [-1, ""]] as const) {
    const all = [`standin_body_front_fender${rh}`, `standin_tire_front${rh}`, `standin_wheel_front${rh}`, `standin_wheel_cover_front${rh}`, `standin_body_inner_fender${rh}`, ...engineBay];
    for (const eye of [[57.9, 28.3, 53], [68.9, 33.9, 79], [45, 33.9, 79]] as const) for (const x of range(44, 71, 12)) for (const y of range(21, 26.5, 5)) {
      const first = hits(all, [eye[0], eye[1], k * eye[2]], [x - eye[0], y - eye[1], k * (34 - eye[2])])[0]?.object.name ?? "";
      expect(engineBay, `${first} from ${eye} at ${x}, ${y}`).not.toContain(first);
    }
    // The arch stays off the tire.
    const tire = corners(`standin_tire_front${rh}`).filter(([, y, z], i) => i % 7 === 0 && y > 16 && Math.abs(z) < 29);
    for (const p of tire) for (const h of hits([`standin_body_inner_fender${rh}`], p, [0, 1, 0]).slice(0, 1)) expect(h.distance).toBeGreaterThan(0.3);
  }
}, 60_000);

it("gives the gap around the door a floor and the same width from the sill to the belt", () => {
  for (const [k, rh] of [[1, "__rh"], [-1, ""]] as const) for (const [line, ahead, behind] of [[doorFront, "standin_body_front_fender", "standin_body_door"], [doorRear, "standin_body_door", "standin_body_quarter_panel"]] as const) {
    for (const y of [16, 20, 26, 32, 36, 38, 39, 40, 40.5]) {
      const cabin = entries.filter((e) => e.name.startsWith("standin_cabin_")).map((e) => e.name), x = line(y);
      const z = hits([`${ahead}${rh}`], [x + 0.5, y, 60 * k], [0, 0, -k])[0].point.z;
      const through = hits([`${ahead}${rh}`, `${behind}${rh}`, `standin_body_door_opening${rh}`, `body_door_seals_hardtop${rh}`, ...cabin], [x, y, 60 * k], [0, 0, -k])[0];
      expect(through?.object.name ?? "nothing", `behind the gap at ${x}, ${y}`).not.toMatch(/^(nothing|standin_cabin_)/);
      const at = z - 0.03 * k, width = hits([`${ahead}${rh}`], [x, y, at], [1, 0, 0])[0].distance + hits([`${behind}${rh}`], [x, y, at], [-1, 0, 0])[0].distance;
      expect(Math.abs(width - 0.18), `gap at ${x}, ${y}`).toBeLessThan(0.07);
    }
  }
}, 60_000);

it("shows no daylight and no outside paint beside the seats, from the sill up to the glass", () => {
  const walls = entries.filter((e) => /^(standin_cabin_|body_door|body_quarter|body_vent|standin_body_(door|quarter_panel|front_fender|window_trim|floor))/.test(e.name) && !e.name.includes("glass")).map((e) => e.name);
  for (const k of [1, -1]) for (const eye of [[-7.9, 48, 0], [-17.7, 47.2, 7.9]] as const) for (const x of range(-50, 33, 30)) for (const y of [15, 20, 27, 34, 39, 41.6]) {
    if (x > 27 && y > 41) continue; // through the vent window, down onto the cowl
    const h = hits(walls, [eye[0], eye[1], k * eye[2]], [x - eye[0], y - eye[1], k * (32 - eye[2])])[0], at = `from ${eye} toward ${x}, ${y}, side ${k}`;
    expect(h, at).toBeDefined();
    const c = shape(h.object.name).getAttribute("color"), i = h.face!.a, paint = new Color(EXTERIOR);
    expect(Math.hypot(c.getX(i) - paint.r, c.getY(i) - paint.g, c.getZ(i) - paint.b), `${h.object.name} ${at}`).toBeGreaterThan(0.1);
  }
}, 60_000);

it("separates cabin layers even at the whole-car half travel", () => {
  function span(name: string, axis: "y" | "z") {
    const e = entries.find((part) => part.name === "standin_cabin_" + name)!;
    e.geometry.computeBoundingBox();
    const bounds = e.geometry.boundingBox!;
    const shift = e.out[axis === "y" ? 1 : 2] / 2;
    return [bounds.min[axis] + shift, bounds.max[axis] + shift];
  }
  expect(span("dome_lamp", "y")[1]).toBeLessThan(span("headliner", "y")[0]);
  expect(span("door_hardware__rh", "z")[1]).toBeLessThan(span("door_trim__rh", "z")[0]);
  expect(span("door_hardware", "z")[0]).toBeGreaterThan(span("door_trim", "z")[1]);
});

it("clears the headliner, plate, grille and lamps at half travel", () => {
  function edge(name: string, axis: "x" | "y", end: "min" | "max") {
    const e = entries.find((part) => part.name === "standin_" + name)!;
    e.geometry.computeBoundingBox();
    return e.geometry.boundingBox![end][axis] + e.out[axis === "x" ? 0 : 1] / 2;
  }
  for (const [behind, ahead] of [["body_front_panel", "body_grille"], ["body_grille", "parking_lamp_lens"], ["body_plate", "body_rear_bumper"]]) {
    expect(edge(behind, "x", "max"), behind).toBeLessThan(edge(ahead, "x", "min"));
  }
  expect(edge("cabin_headliner", "y", "max")).toBeLessThan(edge("body_roof", "y", "min"));
});
