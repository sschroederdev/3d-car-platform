import { Box3, Color, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import models from "../../src/three/models.json";
import { body, doorFront, doorRear, glassZ, mix, quarterGlassEdge, range, rearGlassAt, ventOutline, windshieldAt } from "./body";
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

it("holds the entire vent perimeter in rubber on both sides", () => {
  for (const side of [-1, 1]) {
    const suffix = side > 0 ? "__rh" : "";
    ventOutline.forEach(([x0, y0], i) => {
      const closing = i === ventOutline.length - 1;
      const [x1, y1] = ventOutline[closing ? 0 : i + 1];
      const seal = closing ? "body_vent_window_back_edge_seals" : "body_vent_window_seals_hardtop";
      for (const u of range(0, 1, 24)) {
        const x = mix(x0, x1, u), y = mix(y0, y1, u);
        const crossings = hits([seal + suffix], [x, y, side * (glassZ(y) - 1)], [0, 0, side]);
        const label = `${seal}${suffix} at ${x}, ${y}`;
        expect(crossings.some(h => h.distance < 0.90), label).toBe(true);
        expect(crossings.some(h => h.distance > 1.14), label).toBe(true);
      }
    });
  }
});

it("seats both faces of the side glass in the roof rail seals", () => {
  for (const side of ["", "__rh"]) {
    const seal = ["body_roof_rail_seal_hardtop" + side];
    for (const pane of ["vent", "door", "quarter"]) {
      const edge = corners("standin_body_" + pane + "_glass" + side)
        // Only the outline: the curved corner of the quarter pane also has points inside its face.
        .filter(([x, y]) => y > 55 || (pane === "quarter" && x < -17 && y > 42.1 && range(0, 1, 200).some((v) => { const [ex, ey] = quarterGlassEdge(v); return Math.hypot(ex - x, ey - y) < 0.3; })));
      expect(edge.length).toBeGreaterThan(0);
      for (const [x, y, z] of edge) {
        const crossings = hits(seal, [x, y, z - 1], [0, 0, 1]);
        const label = `${pane}${side} at ${x}, ${y}, ${z}`;
        expect(crossings.some(h => h.distance < 1), label).toBe(true);
        expect(crossings.some(h => h.distance > 1), label).toBe(true);
      }
    }
  }
});

it("keeps the windshield seal in contact with all four pane edges", () => {
  for (const u of range(0, 1, 24)) {
    for (const side of [-1, 1]) {
      for (const [x, y, z] of [windshieldAt(u, side), windshieldAt((side + 1) / 2, 2 * u - 1)]) {
        const crossings = hits(["body_windshield_seal_hardtop"], [x + 2, y, z], [-1, 0, 0]);
        expect(crossings.some(h => h.distance < 2)).toBe(true);
        expect(crossings.some(h => h.distance > 2)).toBe(true);
      }
    }
  }
});

it("extends the SolidCraft rear pane into both lower seal corners", () => {
  const pane = corners("standin_body_rear_window");
  for (const side of [-1, 1]) {
    const [x, y, z] = rearGlassAt(1, side * 0.99);
    const nearest = pane.reduce((d, p) => Math.min(d, Math.hypot(p[0] - x, p[1] - y, p[2] - z)), Infinity);
    expect(nearest).toBeLessThan(0.44);
  }
});

it("covers the rear glass inset along both posts and across the top and bottom", () => {
  const seal = ["standin_body_rear_window_seal"];
  for (const v of range(0, 1, 20)) {
    for (const side of [-1, 1]) {
      for (const [x, y, z] of [rearGlassAt(v, side * 0.995), rearGlassAt((side + 1) / 2, 1.99 * v - 0.995)]) {
        expect(hits(seal, [x - 2, y, z], [1, 0, 0]).some(h => Math.abs(h.distance - 2) < 1)).toBe(true);
      }
    }
  }
});

it("keeps the hood hinges, their springs and pads under the hood", { timeout: 30000 }, () => {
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
    // The rear window wraps forward to the post, so near the belt behind it the view meets the glass or its seal, as on the car.
    const glass = hits(["standin_body_rear_window", "standin_body_rear_window_seal"], [eye[0], eye[1], k * eye[2]], [x - eye[0], y - eye[1], k * (32 - eye[2])])[0];
    if (glass && (!h || glass.distance < h.distance)) continue;
    expect(h, at).toBeDefined();
    const c = shape(h.object.name).getAttribute("color"), i = h.face!.a, paint = new Color(EXTERIOR);
    expect(Math.hypot(c.getX(i) - paint.r, c.getY(i) - paint.g, c.getZ(i) - paint.b), `${h.object.name} ${at}`).toBeGreaterThan(0.1);
  }
}, 60_000);
