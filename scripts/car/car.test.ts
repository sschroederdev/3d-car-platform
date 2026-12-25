import { Box3, Color, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Triangle, Vector3 } from "three";
import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import models from "../../src/three/models.json";
import { body, doorFront, doorRear, glassZ, mix, range, rearGlassAt, ventOutline, windshieldAt, roundLoop, WS_GLASS_CORNER } from "./body";
import { rearSealLine, trim } from "./body-trim";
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
  expect(vehicle.parts.flatMap((p) => p.more_nodes ?? []).filter((n) => !nodes.includes(n))).toEqual([]);
  expect(readFileSync("public/models/car-standin.glb").length).toBeLessThan(25 * 1024 ** 2); // Cloudflare Pages refuses a larger file
});

it("draws no power options and says why: the car has manual steering, brakes, windows and seat", () => {
  const { notModeled } = models.car as unknown as { notModeled: Record<string, string> };
  const options = vehicle.parts.filter((p) => /^(brake_booster|steering_ps_|steering_idler_arm_power|body_pw_|body_ps_)/.test(p.id));
  expect(options.length).toBeGreaterThan(150);
  for (const p of options) {
    expect(p.geometry_node, p.id).toBeUndefined();
    expect(notModeled[p.id], p.id).toMatch(/^Only with (a )?power .* This car has/);
  }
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
        .filter(([x, y]) => y > 55 || (pane === "quarter" && x < -17 && y > 42.1));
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
  for (const [v, t] of roundLoop(WS_GLASS_CORNER, 96)) {
    const [x, y, z] = windshieldAt(v, t), crossings = hits(["body_windshield_seal_hardtop"], [x + 2, y, z], [-1, 0, 0]);
    expect(crossings.some(h => h.distance < 2)).toBe(true);
    expect(crossings.some(h => h.distance > 2)).toBe(true);
  }
});

// ---- rear window: pane, seal and roof share one edge line (rearGlassAt at |t| = 1) ----
const MM = 1 / 25.4;
/** Triangles of a mesh, with its welded edges (two triangles each on a closed solid, listed with the way each one runs along it). */
function welded(name: string) {
  const g = shape(name), p = g.getAttribute("position"), n = g.index?.count ?? p.count, at = (k: number) => new Vector3().fromBufferAttribute(p, g.index ? g.index.getX(k) : k);
  const tris: Triangle[] = [], key = (v: Vector3) => `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`, ids = new Map<string, number>(), id = (v: Vector3) => ids.get(key(v)) ?? (ids.set(key(v), ids.size), ids.size - 1);
  const edges = new Map<string, { a: Vector3; b: Vector3; faces: number[]; runs: number[] }>();
  for (let i = 0; i < n; i += 3) {
    const t = new Triangle(at(i), at(i + 1), at(i + 2)), vs = [t.a, t.b, t.c];
    tris.push(t);
    for (let k = 0; k < 3; k++) {
      const a = id(vs[k]), b = id(vs[(k + 1) % 3]), name = a < b ? `${a}|${b}` : `${b}|${a}`;
      const e = edges.get(name) ?? { a: vs[k], b: vs[(k + 1) % 3], faces: [], runs: [] };
      e.faces.push(tris.length - 1); e.runs.push(a < b ? 1 : -1); edges.set(name, e);
    }
  }
  return { tris, edges: [...edges.values()] };
}
const pane = welded("standin_body_rear_window");
/** Edges of the pane's outer face where it turns down into its thickness: the visible edge of the glass. */
const rim = (() => {
  // The outer face is everything reached from its middle without turning a corner of 45 degrees or more; the rim is where that stops.
  const normals = pane.tris.map((t) => t.getNormal(new Vector3())), middle = new Vector3(...rearGlassAt(0.5, 0)), next = pane.tris.map((): number[] => []);
  const turns = (e: (typeof pane.edges)[number]) => normals[e.faces[0]].dot(normals[e.faces[1]]) < Math.cos(Math.PI / 4), pairs = pane.edges.filter((e) => e.faces.length === 2);
  for (const e of pairs) if (!turns(e)) { next[e.faces[0]].push(e.faces[1]); next[e.faces[1]].push(e.faces[0]); }
  const gap = (t: Triangle) => t.closestPointToPoint(middle, new Vector3()).distanceTo(middle), gaps = pane.tris.map(gap), face = new Set([gaps.indexOf(Math.min(...gaps))]);
  for (const i of face) for (const j of next[i]) face.add(j);
  return pairs.filter((e) => turns(e) && e.faces.filter((i) => face.has(i)).length === 1).map((e): [Vector3, Vector3] => [e.a, e.b]);
})();
const toRim = (p: Vector3) => {
  let best = Infinity; const q = new Vector3();
  for (const [a, b] of rim) { const d = b.clone().sub(a), c = a.clone().addScaledVector(d, Math.max(0, Math.min(1, p.clone().sub(a).dot(d) / d.lengthSq()))); if (c.distanceTo(p) < best) { best = c.distanceTo(p); q.copy(c); } }
  return { d: best, q };
};
const toMesh = (p: Vector3, tris: Triangle[]) => tris.reduce((d, t) => Math.min(d, t.closestPointToPoint(p, new Vector3()).distanceTo(p)), Infinity);

it("keeps the rear pane a closed solid with consistent normals, no folds and no self-intersection", { timeout: 120000 }, () => {
  // Every edge between exactly two triangles that run along it in opposite ways: closed, and wound the same way all round.
  expect(pane.edges.filter((e) => e.faces.length !== 2 || e.runs[0] + e.runs[1] !== 0).length).toBe(0);
  // Wound outward: positive volume.
  expect(pane.tris.reduce((v, t) => v + t.a.dot(t.b.clone().cross(t.c)) / 6, 0)).toBeGreaterThan(0);
  // No triangle turned back on its neighbour.
  expect(pane.edges.filter((e) => { const [n0, n1] = e.faces.map((i) => pane.tris[i].getNormal(new Vector3())); return n0.dot(n1) < Math.cos((154 * Math.PI) / 180); }).length).toBe(0);
  // No edge of one triangle passes through another triangle that it does not share a corner with.
  const cell = 0.5, grid = new Map<string, number[]>(), box = new Box3();
  pane.tris.forEach((t, i) => {
    box.setFromPoints([t.a, t.b, t.c]);
    for (let x = Math.floor(box.min.x / cell); x <= Math.floor(box.max.x / cell); x++) for (let y = Math.floor(box.min.y / cell); y <= Math.floor(box.max.y / cell); y++) for (let z = Math.floor(box.min.z / cell); z <= Math.floor(box.max.z / cell); z++) {
      const k = `${x},${y},${z}`; (grid.get(k) ?? grid.set(k, []).get(k)!).push(i);
    }
  });
  const shares = (s: Triangle, t: Triangle) => [s.a, s.b, s.c].some((p) => [t.a, t.b, t.c].some((q) => p.distanceTo(q) < 1e-6));
  const ray = new Raycaster(), hit = new Vector3(), crossings = new Set<string>();
  for (const list of grid.values()) for (const i of list) for (const j of list) {
    if (i === j) continue;
    const s = pane.tris[i], t = pane.tris[j];
    if (shares(s, t)) continue;
    for (const [a, b] of [[s.a, s.b], [s.b, s.c], [s.c, s.a]]) {
      const len = a.distanceTo(b);
      ray.ray.set(a, b.clone().sub(a).normalize());
      if (ray.ray.intersectTriangle(t.a, t.b, t.c, false, hit) && hit.distanceTo(a) < len - 1e-6 && hit.distanceTo(a) > 1e-6) crossings.add(`${Math.min(i, j)}|${Math.max(i, j)}`);
    }
  }
  expect(crossings.size).toBe(0);
});

it("runs the rear pane's edge along the seal's center line: no more than 1 mm short of it and 0.5 mm past it", { timeout: 60000 }, () => {
  const axis = rearSealLine().getSpacedPoints(1600), centre = new Vector3(...rearGlassAt(0.5, 0));
  let short = 0, past = 0;
  for (const [a, b] of rim) {
    const p = a.clone().add(b).multiplyScalar(0.5);
    let k = 0;
    axis.forEach((c, i) => { if (c.distanceTo(p) < axis[k].distanceTo(p)) k = i; });
    const q = axis[k], along = axis[(k + 1) % axis.length].clone().sub(axis[(k + axis.length - 1) % axis.length]).normalize();
    const inward = centre.clone().sub(q), out = inward.sub(along.multiplyScalar(inward.dot(along))).normalize().negate(), s = p.clone().sub(q).dot(out);
    short = Math.max(short, -s); past = Math.max(past, s);
  }
  expect(rim.length).toBeGreaterThan(100);
  expect(short).toBeLessThan(1 * MM);
  expect(past).toBeLessThan(0.5 * MM);
  // And the other way: every point of the edge line along both posts, into the lower corners, and across the top has the pane's edge
  // within 1 mm of it.
  for (const side of [-1, 1]) for (const v of range(0, 1, 40)) expect(toRim(new Vector3(...rearGlassAt(v, side))).d, `post ${side} at ${v}`).toBeLessThan(1 * MM);
  for (const t of range(-1, 1, 80)) expect(toRim(new Vector3(...rearGlassAt(0, t))).d, `top at ${t}`).toBeLessThan(1 * MM);
});

it("keeps both rounded upper corners of the rear pane within 0.01 inches of the design", () => {
  for (const side of [-1, 1]) {
    const design = [...range(0.59, 1, 100).map((t) => rearGlassAt(0, side * t)), ...range(0, 0.3, 40).map((v) => rearGlassAt(v, side))];
    expect(Math.max(...design.map((p) => toRim(new Vector3(...p)).d)), `side ${side}`).toBeLessThan(0.01);
  }
});

it("brings the roof down onto the top of the rear pane: within 0.5 mm all along rearTop", { timeout: 60000 }, () => {
  const roof = welded("standin_body_roof").tris;
  for (const t of range(-1, 1, 81)) {
    const edge = toRim(new Vector3(...rearGlassAt(0, t))).q;
    expect(toMesh(edge, roof), `t ${t}`).toBeLessThan(0.5 * MM);
  }
});

it("covers the rear pane's edge with the seal along both posts and across the top and bottom", () => {
  const seal = ["standin_body_rear_window_seal"];
  for (const v of range(0, 1, 20)) {
    for (const side of [-1, 1]) {
      for (const [x, y, z] of [rearGlassAt(v, side), rearGlassAt((side + 1) / 2, 2 * v - 1)]) {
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
    expect(h, at).toBeDefined();
    const c = shape(h.object.name).getAttribute("color"), i = h.face!.a, paint = new Color(EXTERIOR);
    expect(Math.hypot(c.getX(i) - paint.r, c.getY(i) - paint.g, c.getZ(i) - paint.b), `${h.object.name} ${at}`).toBeGreaterThan(0.1);
  }
}, 60_000);
