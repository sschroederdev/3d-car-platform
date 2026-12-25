// Crestline Victoria hardtop (60B): chrome, grille, bumpers, emblems and seals. Most are solids from solidcraft/trim-parts.ts; moldings that
// have to follow the body are swept here along the surfaces body.ts exports, and loose pieces are set down on its panels, so they move with it.
// Widths, bumper heights and overhangs are from Ford's 1954 sheet. The rest is estimated from photos. None of it comes from another 3D model.
import * as THREE from "three";
import { EXTERIOR } from "./colors";
import { C, bothSides, box, cyl, beam, deg, entries, flip, fuse, ink, lathe, mirror, move, notModeled, part, pipe, skin, soft, solid, spring, turn, v3, type Geo, type P2, type P3 } from "./kit";
import { DARK, FRONT_OPENING, REAR_OPENING, between, bottom, curve, doorFront, doorRear, glassZ, grilleTop, header, hoodAt, innerY, innerZ, lidAt, lidWidth, mix, noseX, onSide, quarterGlassEdge, railY, railZ, range, rearBase, rearGlassAt, rearTop, sideZ, ventOutline, windowRear, windshieldAt, windshieldBase, windshieldOpening, roundLoop, roundHalf, WS_CORNER, WS_GLASS_CORNER } from "./body";

const s = "body";
/** Grille lamps, from photos: center of the right parking lamp at the front edge of its ring, and the front of the ring in the middle. */
export const PARKING: P3 = [84.6, 23.3, 29.8];
const RING: P3 = [90.4, 23.4, 0];
/** Half the width of the gap around the door, as it is cut in the panels (solidcraft/body-parts.ts). */
const GAP = 0.09;

// ---- placing things on the body ----
interface Spot { p: THREE.Vector3; n: THREE.Vector3 }
/** Where a straight line first meets a panel that body.ts has already added, and the direction facing back out. */
function spot(panel: string, from: P3, dir: P3): Spot | undefined {
  const e = entries.find((q) => q.name === panel);
  if (!e) throw new Error(`${panel} has to be built before the trim`);
  const d = v3(dir).normalize(), hit = new THREE.Raycaster(v3(from), d).intersectObject(new THREE.Mesh(e.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })))[0];
  if (!hit) return;
  const n = hit.face!.normal.clone();
  return { p: hit.point, n: n.dot(d) > 0 ? n.negate() : n };
}
function on(panel: string, from: P3, dir: P3): Spot {
  const h = spot(panel, from, dir);
  if (!h) throw new Error(`nothing of ${panel} in line with ${from}`);
  return h;
}
/** Sets a shape down on a spot: its own `face` axis points off the panel, its y axis stays as upright (or as close to `up`) as it can. */
function seat(g: Geo, { p, n }: Spot, face: "x" | "y" | "z", lift = 0, up: P3 = [0, 1, 0]): Geo {
  const u = v3(up).addScaledVector(n, -n.dot(v3(up))).normalize(), side = u.clone().cross(n);
  const m = face === "x" ? new THREE.Matrix4().makeBasis(n, u, side.clone().negate()) : face === "z" ? new THREE.Matrix4().makeBasis(side, u, n) : new THREE.Matrix4().makeBasis(u, n, u.clone().cross(n));
  return g.applyMatrix4(m.setPosition(p.clone().addScaledVector(n, lift)));
}
/** Moves every point of a shape drawn flat onto a curved surface. */
function wrap(g: Geo, to: (x: number, y: number, z: number) => P3): Geo {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...(to(p.getX(i), p.getY(i), p.getZ(i)) as [number, number, number]));
  return soft(g);
}

// ---- moldings ----
const facing = (g: Geo, d: THREE.Vector3) => { const n = g.getAttribute("normal"), q = new THREE.Vector3(); for (let i = 0; i < n.count; i++) q.add(new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i))); return q.dot(d) < 0 ? flip(g) : g; };
/** Skin over rows of points with both ends closed. `out` is roughly the side one sees. */
function molding(rows: P3[][], out: P3): Geo {
  const cap = (row: P3[], d: THREE.Vector3) => { const c = row.reduce((a, b) => a.add(v3(b)), new THREE.Vector3()).divideScalar(row.length).toArray() as unknown as P3; return facing(skin([row, row.map(() => c)]), d); };
  const a = v3(rows[0][0]), b = v3(rows[rows.length - 1][0]), along = v3(rows[1][0]).sub(a), end = b.clone().sub(v3(rows[rows.length - 2][0]));
  return soft(fuse([facing(skin(rows), v3(out)), cap(rows[0], along.negate()), cap(rows[rows.length - 1], end)]));
}
type Profile = readonly P2[] | ((i: number) => readonly P2[]);
/** Profile of [across, off the surface] carried along a path; `off` is the direction away from the surface at each point. */
function sweep(path: readonly P3[], off: (i: number) => P3, profile: Profile): Geo {
  const rows = path.map((p, i) => {
    const d = v3(path[Math.min(i + 1, path.length - 1)]).sub(v3(path[Math.max(i - 1, 0)])).normalize(), o = v3(off(i)), n = o.addScaledVector(d, -o.dot(d)).normalize(), u = n.clone().cross(d);
    return (typeof profile === "function" ? profile(i) : profile).map(([a, b]) => v3(p).addScaledVector(u, a).addScaledVector(n, b).toArray() as unknown as P3);
  });
  return molding(rows, off(Math.floor(path.length / 2)));
}
/** Profile of ribs side by side, each as [from, to, height], resting on the surface. */
const ribs = (list: readonly (readonly [number, number, number])[], n = 8, foot = -0.12): P2[] => [[list[0][0], foot], ...list.flatMap(([a, b, h]) => range(0, Math.PI, n).map((t): P2 => [(a + b) / 2 - (Math.cos(t) * (b - a)) / 2, 0.05 + h * Math.sin(t) ** 0.8])), [list[list.length - 1][1], foot]];
/** Half round bead of a width and height. */
const bead = (w: number, h: number) => ribs([[-w / 2, w / 2, h - 0.05]], 10);
const offSide = (x: number, y: number): P3 => [(sideZ(x - 0.5, y) - sideZ(x + 0.5, y)), (sideZ(x, y - 0.5) - sideZ(x, y + 0.5)), 1];
const length = (a: P3, b: P3) => v3(a).distanceTo(v3(b));
/** Line of the gutter along the rear edge of the quarter window, and the way its profile stands off that line. The rear roof molding
 * (blender/build.ts) ends inside it. */
export const quarterGutter = () => range(0.02, 1, 18).map((v): P3 => { const p = windowRear(v); return [p[0], p[1], p[2] + 0.15]; });
export const GUTTER_OFF: P3 = [0, 0.5, 1];

function brightwork() {
  // Side molding: two ribs with a groove between, 1.7 in tall at the front and slimmer toward the tail. Behind the door the skin steps out
  // just below it, so there it stands on the step with a deeper upper edge.
  const line = curve([75, 31.0], [30.6, 30.3], [0, 29.65], [-15.9, 29.35], [-27.3, 28.95], [-52.5, 28.45], [-89, 27.4]), tall = curve([72, 1.7], [-15, 1.65], [-40, 1.35], [-89, 1.1]);
  const trim = (a: number, b: number, n: number) => { const X = range(a, b, n); return sweep(X.map((x) => [x, line(x), Math.max(...[-0.5, 0, 0.5].map((k) => sideZ(x, line(x) + k * tall(x))))]), (i) => [offSide(X[i], line(X[i]))[0], 0.03, 1], (i) => { const h = tall(X[i]); return ribs([[-0.5 * h, -0.05 * h, 0.22], [0.05 * h, 0.5 * h, 0.3]], 8, X[i] < -24 ? -0.9 : -0.2); }); };
  // Pointed front end.
  const tip = molding(range(0, 1, 5).map((t) => { const x = 72.6 + 2.6 * t, k = 1 - t ** 1.6; return ribs([[-0.85, -0.085, 0.22], [0.085, 0.85, 0.3]]).map(([u, d]): P3 => onSide(x, line(x) + 0.25 * t + u * Math.max(0.04, k), d * Math.max(0.2, k))); }), [0, 0, 1]);
  const under = curve([-15.9, 0], [-18.4, 0.5], [-20.7, 1.35], [-22.1, 2.5], [-22.96, 3.35], [-23.8, 2.95], [-24.4, 1.9], [-24.95, 1.0], [-26.0, 0.45], [-27.3, 0.05]);
  const X = range(doorRear(29) - GAP, -27.3, 36), low = (x: number) => line(x) - tall(x) / 2 - under(x), carried = (x: number, y: number, lift = 0): P3 => [x, y, Math.max(...range(-0.6, 0.6, 6).map((k) => sideZ(x + k, y))) + lift], edge = X.map((x) => carried(x, low(x))); // it bridges the crease
  const wedge = [molding(X.map((x) => range(0, 1, 6).map((v) => carried(x, mix(line(x) - tall(x) * 0.4, low(x), v), 0.1 + 0.1 * (2 * v - 1) ** 2))), [0, 0, 1]), sweep(edge, (i) => offSide(X[i], low(X[i])), bead(0.3, 0.26))];
  // Rocker molding under the door: a convex upper half over four fine ribs.
  const sillY = bottom(0) + 0.45, rocker = ribs([[0.15, 1.15, 0.42], [-0.15, 0.15, 0.16], [-0.46, -0.15, 0.16], [-0.77, -0.46, 0.16], [-1.15, -0.77, 0.14]]), R = [...range(FRONT_OPENING[0][0] - 0.8, -32.3, 36), ...range(-32.7, -34.9, 8), ...range(-35.5, REAR_OPENING[13][0] + 0.4, 4)]; // close together where it climbs the crease
  bothSides(s, "standin_body_side_trim", "chrome", [0, 0, 44], ink(C.chrome, tip, trim(72.6, doorFront(30.3) + GAP, 30), trim(doorFront(30.3) - GAP, doorRear(29.3) + GAP, 36), trim(doorRear(29.3) - GAP, -27.2, 10), trim(-27.3, -88.6, 48), ...wedge,
    sweep(R.map((x): P3 => [x, sillY, range(-1.2, 1.2, 8).reduce((a, k) => a + carried(x + k, sillY)[2] / 9, 0)]), () => [0, offSide(0, sillY)[1], 1], rocker), wrap(solid("stoneShield"), (x, y, z) => onSide(x, y, z))),
  { need: "Height of the molding on the door and at the tail lamp, and a straight-on photo of the wedge behind the door and of the stone shield.", value: 2 });

  // Belt cap, drip rail, window frames, and the molding and panel where the roof post meets the body.
  const cap: P2[] = [[0.2, -1.2], [0.75, -1.15], [0.84, -0.98], [0.78, -0.75], [0.62, -0.45], [0.52, -0.2], [0.36, 0.1], [0.16, 0.27], [-0.1, 0.32], [-0.3, 0.2]];
  // Past the side windows it rises to the lower corner of the rear window.
  const corner = rearBase(1), rise = (x: number) => Math.max(0, Math.min(1, (x + 37) / (corner[0] + 37))) ** 1.6;
  // At the door it is cut along the slanted gap, not square.
  const gapF = doorFront(41.3), gapR = doorRear(41.3), cut = (x: number, y: number) => [[gapF, doorFront] as const, [gapR, doorRear] as const].reduce((a, [g, line]) => a + (line(y) - g) * Math.max(0, 1 - Math.abs(x - g) / 4), 0);
  const belt = (a: number, b: number, n: number) => molding(range(a, b, n).map((x) => cap.map(([dz, dy]): P3 => { const y = mix(innerY(x), corner[1] + 0.5, rise(x)) + dy; return [x + cut(x, y), y, mix(innerZ(x), corner[2], rise(x)) + dz]; })), [0, 0.4, 1]);
  // Two ribs under the rear window, with a lip up under its seal. Around the corner the belt cap takes on the same section, so one runs into the other.
  const reveal = ribs([[-1.18, -0.78, 0.3], [-0.72, -0.34, 0.22], [-0.32, -0.02, 0.08]], 24), across = range(-1, 1, 160).map((t) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.8));
  /** Where the reveal runs at t, and its frame: `u` up the glass, `n` off the body, `d` toward the right corner. */
  const revealAt = (t: number) => {
    const p = v3(rearBase(t)), d = v3(rearBase(t + 0.004)).sub(v3(rearBase(t - 0.004))).normalize(), up = v3(rearTop(Math.max(-1, Math.min(1, t)))).sub(p), n = d.clone().cross(up).normalize();
    if (n.x > 0) n.negate();
    const u = n.clone().cross(d);
    if (u.y < 0) u.negate();
    return { p, d, u, n };
  };
  const revealRow = (t: number): P3[] => { const { p, u, n } = revealAt(t); return reveal.map(([a, b]) => p.clone().addScaledVector(u, a).addScaledVector(n, b).toArray() as unknown as P3); };
  // The belt runs on into the reveal as one sweep. Its path bends through the corner over a few inches either side, and its section turns
  // and changes shape over the last 8 in of the belt and the first 4 in under the glass. Every blend eases in and out with no step in
  // curvature, which chrome would show as a crease in the reflections.
  const LEAD = 8, TAIL = 4, BEND = 4, ease = (k: number) => { const t = Math.max(0, Math.min(1, k)); return t * t * t * (t * (6 * t - 15) + 10); };
  const lane: { t: number; s: number }[] = [];
  for (const t of range(1, 0.7, 600)) { const q = lane[lane.length - 1]; lane.push({ t, s: q ? q.s + v3(rearBase(t)).distanceTo(v3(rearBase(q.t))) : 0 }); }
  /** t on the reveal a distance s from the corner. */
  const tUnder = (s: number) => { const k = Math.max(1, lane.findIndex((q) => q.s >= s)); return mix(lane[k - 1].t, lane[k].t, (s - lane[k - 1].s) / (lane[k].s - lane[k - 1].s)); };
  const T0 = tUnder(TAIL);
  const beltEnd = (() => {
    // Both sections as [across, off the body]: across runs out from the glass, off the body is up on the belt.
    const fine2 = reveal.map(([a, b]): P2 => [-a, b]);
    const runOf = (q: readonly P2[]) => q.reduce<number[]>((a, p, i) => [...a, i ? a[i - 1] + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0], []);
    const rr = runOf(fine2), rc = runOf(cap);
    const capFine = rr.map((r): P2 => { const w = (r / rr[rr.length - 1]) * rc[rc.length - 1], k = Math.max(1, rc.findIndex((c) => c >= w - 1e-9)), t = (w - rc[k - 1]) / (rc[k] - rc[k - 1]); return [mix(cap[k - 1][0], cap[k][0], t), mix(cap[k - 1][1], cap[k][1], t)]; });
    const on = (x: number) => v3([x, mix(innerY(x), corner[1], rise(x)), mix(innerZ(x), corner[2], rise(x))]);
    const c = v3(corner), inB = c.clone().sub(on(corner[0] + 0.02)).normalize(), outR = revealAt(1).d.negate();
    const basis = (t: THREE.Vector3, a: THREE.Vector3, n: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, a, n));
    const qBelt = basis(v3([-1, 0, 0]), v3([0, 0, 1]), v3([0, 1, 0]));
    const S = [...range(-(gapR - GAP - corner[0]), -LEAD, 48), ...range(-LEAD, TAIL, 160).slice(1)];
    return molding(S.map((s) => {
      const t = s > 0 ? tUnder(s) : 1, r = revealAt(t), belt = s > 0 ? c.clone().addScaledVector(inB, s) : on(corner[0] - s), under = s > 0 ? r.p : c.clone().addScaledVector(outR, s);
      const p = belt.lerp(under, ease((s + BEND) / (2 * BEND))), w = ease((s + LEAD) / (LEAD + TAIL)), q = qBelt.clone().slerp(basis(r.d.clone().negate(), r.u.clone().negate(), r.n), w);
      const A = v3([0, 1, 0]).applyQuaternion(q), N = v3([0, 0, 1]).applyQuaternion(q);
      return fine2.map(([ra, rb], i): P3 => {
        const a = mix(capFine[i][0], ra, w), b = mix(capFine[i][1], rb, w), o = p.clone().addScaledVector(A, a).addScaledVector(N, b);
        return [o.x + (s < 0 ? cut(o.x, o.y) : 0), o.y, o.z];
      });
    }), [0, 0.4, 1]);
  })();
  const windows = quarterGutter();
  // Its lower end runs on down behind the belt molding.
  windows.push(between(windows[windows.length - 2], windows[windows.length - 1], 1.5));
  const drip = [...range(18.3, windowRear(0)[0] + 0.5, 26).map((x): P3 => [x, railY(x) - 0.1, railZ(x) + 0.2]), ...windows], gutter: P2[] = [[-0.42, -0.1], [-0.42, 0.2], [-0.34, 0.42], [-0.18, 0.5], [-0.02, 0.44], [0.04, 0.3], [0.02, 0.16], [0.14, 0.1], [0.34, 0.12], [0.42, -0.1]];
  // From a little above where the rear roof molding (blender/build.ts) runs in under the gutter down past the post panel, the outer wall of the
  // gutter's bead runs down onto the body, so one does not look into the hollow under the gutter there. Higher up it stays as it was.
  const offAt = (i: number): P3 => (i > 26 ? GUTTER_OFF : [0, 0.1, 1]), seated = (i: number): P2[] => {
    if (i <= 26) return gutter;
    const d = v3(drip[Math.min(i + 1, drip.length - 1)]).sub(v3(drip[i - 1])).normalize(), o = v3(offAt(i)), n = o.addScaledVector(d, -o.dot(d)).normalize(), u = n.clone().cross(d);
    const from = v3(drip[i]).addScaledVector(u, -0.42).addScaledVector(n, 0.3).toArray() as unknown as P3, down = n.clone().negate().toArray() as unknown as P3;
    const below = ["standin_body_roof", "standin_body_roof_post__rh"].flatMap((p) => spot(p, from, down) ?? []).map((h) => h.p.distanceTo(v3(from)) - 0.3);
    const gap = below.length ? Math.min(...below) : 0, k = Math.max(0, Math.min(1, (49.5 - drip[i][1]) / 1.5));
    return [[-0.42, -mix(0.1, Math.max(0.1, gap + 0.06), k)], ...gutter.slice(1)];
  };
  const post = range(-0.05, 1, 10).map((v): P3 => { const p = between(windshieldBase(1), header(1), v); return [p[0] - 0.4, p[1], p[2] + 0.15]; });
  const upright = (low: number, high: number, w: number) => sweep(range(0, 1, 6).map((t): P3 => { const x = mix(low, high, t), y = mix(42, railY(high) - 0.4, t); return [x, y, glassZ(y)]; }), () => [0, 0.36, 1], [[-w / 2, -0.15], [-w / 2, 0.16], [-w / 2 + 0.1, 0.26], [w / 2 - 0.1, 0.26], [w / 2, 0.16], [w / 2, -0.15]]);
  const vent = ([[28.9, 42.4], [25.2, 46.9], [21.5, 51.4], [17.9, 55.8]] as P2[]).map(([x, y]): P3 => [x, y, glassZ(y)]);
  // Chrome over the panel at the foot of the post.
  const sheet = entries.find((e) => e.name === "standin_body_roof_post__rh")!.geometry.clone(), up = sheet.getAttribute("position"), un = sheet.getAttribute("normal");
  // A point the sheet holds twice across a soft crease moves along the mean of both normals, so the chrome stays closed there; its edges stay square.
  const same = new Map<string, number[]>(), key = (i: number) => [up.getX(i), up.getY(i), up.getZ(i)].map((v) => v.toFixed(4)).join();
  for (let i = 0; i < up.count; i++) same.set(key(i), [...(same.get(key(i)) ?? []), i]);
  const normalOf = (i: number) => new THREE.Vector3(un.getX(i), un.getY(i), un.getZ(i)), moved = Array.from({ length: up.count }, (_, i) => {
    const n = normalOf(i), d = same.get(key(i))!.map(normalOf).filter((m) => m.dot(n) > 0.5).reduce((a, m) => a.add(m), new THREE.Vector3()).normalize();
    return [up.getX(i) + d.x * 0.05, up.getY(i) + d.y * 0.05, up.getZ(i) + d.z * 0.05] as const;
  });
  moved.forEach(([x, y, z], i) => up.setXYZ(i, x, y, z));
  // Small "Victoria" on the door belt.
  const tiny = (side: 1 | -1) => strokes(VICTORIA, (u, v) => { const x = side === 1 ? -2.4 + u : 0.2 - u; return [x, innerY(x) - 0.95 + v * 0.9, side * (innerZ(x) + 0.8 - v * 0.28)]; }, 0.035);
  const frames = [belt(33.4, gapF + GAP, 8), belt(gapF - GAP, gapR + GAP, 30), beltEnd, sweep(drip, offAt, seated), sweep(post, () => [0.35, 0.3, 1], ribs([[-0.55, 0.05, 0.26], [0.05, 0.6, 0.32]])), upright(11.2, 11.2, 0.62), upright(-16.3, -15.2, 0.55), sweep(vent, () => [0, 0.36, 1], bead(0.5, 0.3)), sheet];
  bothSides(s, "standin_body_window_trim", "chrome", [0, 14, 30], ink(C.chrome, ...frames), { need: "Photo of the molding at the foot of the rear roof post, and the height of the belt molding.", value: 2 });
  part(s, "standin_body_belt_script", "chrome", [0, 14, -34], ink(C.chrome, ...tiny(-1)), { need: "Length of the small Victoria script on the door belt and its distance from the door edge.", value: 3 });
  part(s, "standin_body_belt_script__rh", "chrome", [0, 14, 34], ink(C.chrome, ...tiny(1)));
  part(s, "standin_body_glass_trim", "chrome", [0, 26, 0], [ink(C.chrome, gasket(windshieldOpening, WINDSHIELD_REVEAL, [0, 40, 0], WS_CORNER), molding(across.map((t) => revealRow(t * T0)), [-1, 0.5, 0])), solid("rearMolding", "blender")]);

  grille();
  // Bumpers, with their guards. The rear ones are drawn facing forward and turned around.
  const pair = (name: string, z = 0) => { const g = move(solid(name), [0, 0, z]); return [g, mirror(g)]; }, around = (g: Geo) => turn(g, "y", Math.PI);
  part(s, "standin_body_front_bumper", "chrome", [44, -6, 0], [...pair("frontBumper"), ...pair("frontGuard", 15.2)], { sourced: "Lower edge 14.3 in above the road, guards 13.4 in, 35.1 in ahead of the front axle.", need: "Height of the bumper face and distance between the guards.", value: 2 });
  part(s, "standin_body_rear_bumper", "chrome", [-44, -6, 0], [...pair("rearBumper"), ...pair("rearGuard", 20)].map(around), { sourced: "Lower edge 12.8 in above the road, guards 12.0 in, 47.6 in behind the rear axle.", need: "Height of the bumper face and distance between the guards.", value: 2 });
  part(s, "standin_body_plate", "steel", [-40, 4, 0], move(around(solid("plate")), [-98.3, 22.5, 0]), { need: "Photo of the plate bracket.", value: 3 });

  // Hood ornament, door handles and locks, mirror, wipers.
  const hood = on("standin_body_hood", [78, 80, 0], [0, -1, 0]);
  part(s, "standin_body_hood_ornament", "chrome", [18, 44, 0], seat(solid("hoodRocket"), { p: hood.p, n: hood.n.setZ(0).normalize() }, "y", 0.3, [1, 0, 0]), { need: "Length of the ornament and its distance from the front edge of the hood.", value: 3 });
  const door = (x: number, y: number) => on("standin_body_door__rh", [x, y, 80], [0, 0, -1]);
  bothSides(s, "standin_body_door_handle", "chrome", [0, 0, 52], [seat(solid("doorHandle"), door(-14.4, 38.2), "z"), seat(solid("doorLock"), door(-13.7, 34.7), "z")], { need: "Distance from the handle to the rear edge of the door and to the belt molding.", value: 3 });
  const ledge = on("standin_body_door", [25, 80, -(innerZ(25) + 1.4)], [0, -1, 0]);
  part(s, "standin_body_mirror", "chrome", [6, 16, -40], solid("mirror").translate(ledge.p.x, ledge.p.y, ledge.p.z), { need: "Whether your car has an outside mirror, on which side, and its diameter.", value: 3 });
  // Wipers lie along the lower edge of the glass: x runs along it, y off it, z across it.
  const arc = range(0, 1, 200).reduce<number[]>((a, t) => [...a, a.length ? a[a.length - 1] + length(windshieldBase(t - 0.005), windshieldBase(t)) : 0], []), from = 0.65, tAt = (d: number) => { const want = arc[Math.round(from * 200)] - d, i = Math.max(1, arc.findIndex((l) => l >= want)); return (i - 1 + (want - arc[i - 1]) / (arc[i] - arc[i - 1])) / 200; };
  const onGlass = (x: number, y: number, z: number): P3 => {
    const t = tAt(x), a = windshieldBase(t), b = header(t), l = length(a, b), rise = -1.1 + 2.7 * Math.min(1, Math.max(0, x) / 5) + 0.12 * x, v = (rise - z) / l, p = between(a, b, v), up = v3(b).sub(v3(a)), n = v3(windshieldBase(t + 0.01)).sub(v3(windshieldBase(t - 0.01))).cross(up).normalize();
    if (n.x < 0) n.negate();
    return [p[0] + 0.7 * Math.sin(Math.PI * Math.max(0, v)) + n.x * (y + 0.2), p[1] + n.y * (y + 0.2), p[2] + n.z * (y + 0.2)];
  };
  bothSides(s, "standin_body_wiper", "chrome", [14, 24, 4], wrap(solid("wiper"), onGlass), { need: "Length of the wiper arm and blade.", value: 3 });
}

function grille() {
  const bar = solid("grilleBar"), end = solid("grilleEnd"), lamp = move(solid("parkingLamp", (b) => b === "Housing" || b === "Dish"), PARKING); // the rest of the lamp is in electrical-lamps.ts
  // Molding around the upper edge of the opening, and the thin return along its lower edge.
  const Z = range(-33.9, 33.9, 60);
  const lip = sweep(Z.map((z): P3 => [noseX(Math.abs(z)) + 0.15, grilleTop(Math.abs(z)), z]), (i) => [1, 0.25, Z[i] / 90], [[-0.34, -0.5], [-0.36, 0], [-0.26, 0.2], [-0.05, 0.3], [0.14, 0.24], [0.26, 0.08], [0.3, -0.12], [0.3, -0.5]]);
  part(s, "standin_body_grille", "chrome", [30, 0, 0], [move(solid("grilleCenter"), RING), bar, mirror(bar), end, mirror(end), lamp, mirror(lamp), ink(C.chrome, lip)], { need: "Photo straight from the front, the height of the bar, and the outside diameter of the center ring.", value: 1 });
}

// ---- lettering ----
/** Chrome in its own shadow. */
const CAST = 0x4c4f52;
/** Strokes of the Crestline script in inches from the start of the C and up from its foot, read off a photo. */
const CRESTLINE: P2[][] = [
  [[3.02, 0.89], [3.17, 1.17], [2.83, 1.26], [2.05, 1.2], [1.28, 1.01], [0.65, 0.73], [0.19, 0.39], [0, 0.11], [0.16, 0], [1.2, 0], [3.06, 0], [3.33, 0.45], [3.5, 0.4], [3.61, 0.34], [3.45, 0.03], [3.8, 0], [4.23, 0], [4.15, 0.11], [4.31, 0.34], [4.62, 0.42], [4.73, 0.3], [4.46, 0.16], [4.26, 0.11], [4.39, 0], [5.16, 0], [5.68, 0.5], [5.82, 0.19], [5.71, 0], [5.44, 0]],
  [[5.71, 0], [6.6, 0], [8.2, 0], [9.4, 0], [10.1, 0], [11.31, 0.03]],
  [[6.95, 0.65], [6.56, 0]], [[6.44, 0.39], [7.03, 0.39]], [[8.2, 1.09], [7.5, 0]], [[8.54, 0.42], [8.27, 0]],
  [[9.05, 0.42], [8.82, 0]], [[8.9, 0.16], [9.2, 0.38], [9.45, 0.42], [9.4, 0.25], [9.24, 0]], [[9.98, 0.11], [10.11, 0.34], [10.45, 0.42], [10.53, 0.31], [10.14, 0.14], [10.11, 0]],
];
const DOT: P2 = [8.56, 0.61];
const VICTORIA: P2[][] = [[[0, 0.62], [0.12, 0.68], [0.2, 0.5], [0.24, 0], [0.4, 0.3], [0.62, 0.66], [0.78, 0.68]], [[0.66, 0.34], [0.6, 0.04], [0.72, 0.02]], [[1.06, 0.28], [0.96, 0.35], [0.84, 0.2], [0.88, 0.02], [1.06, 0.06]], [[1.3, 0.56], [1.18, 0.08], [1.32, 0.02]], [[1.12, 0.38], [1.42, 0.4]], [[1.6, 0.34], [1.46, 0.2], [1.52, 0.02], [1.68, 0.1], [1.66, 0.3], [1.6, 0.34]], [[1.8, 0.34], [1.78, 0.02], [1.84, 0.22], [1.98, 0.34]], [[2.1, 0.34], [2.06, 0.04], [2.16, 0.02]], [[2.5, 0.28], [2.38, 0.35], [2.26, 0.18], [2.32, 0.02], [2.46, 0.12], [2.52, 0.34], [2.5, 0.04], [2.62, 0.04]]];
const strokes = (list: P2[][], at: (u: number, v: number) => P3, r: number): Geo[] => list.map((l) => pipe(l.map(([u, v]) => at(u, v)), r, l.length * 6, 8));

function emblems() {
  // The script reads forward on both sides of the car, so the right one is not a mirror image.
  const script = (side: 1 | -1) => {
    const at = (lift: number) => (u: number, v: number): P3 => { const x = side === 1 ? -40.2 + u : -28.8 - u, y = 24.65 + v, h = on("standin_body_quarter_panel__rh", [x, y, 80], [0, 0, -1]); return [x, y, side * (h.p.z + lift)]; }, dot = (r: number, lift: number) => lathe([[0, 0.09], [r * 0.6, 0.08], [r, 0], [r, -0.14], [0, -0.14]], at(lift)(...DOT), [0, 0, side], 16);
    // Bright face over the shaded foot of the casting, which keeps the thin strokes readable on light paint.
    return [ink(CAST, ...strokes(CRESTLINE, at(0.04), 0.1), dot(0.12, 0.0)), ink(C.chrome, ...strokes(CRESTLINE, at(0.14), 0.066), dot(0.085, 0.1))];
  };
  part(s, "body_crestline_script", "chrome", [-6, 0, -56], script(-1), { sourced: "Two, one on each rear quarter.", need: "Length of the script and its distance from the door.", value: 2 });
  part(s, "body_crestline_script__rh", "chrome", [-6, 0, 56], script(1));

  // Round medallion on the chrome panel under each rear roof post, and a crest in the middle of the rear seat back.
  const foot = on("standin_body_roof_post__rh", [-39.3, 44.1, 80], [0, 0, -1]), badge = seat(solid("medallion"), foot, "z", 0.05), other = seat(solid("medallion"), { p: foot.p.clone().setZ(-foot.p.z), n: foot.n.clone().setZ(-foot.n.z) }, "z", 0.05);
  part(s, "body_crest_emblem", "chrome", [-4, 14, 0], [badge, other, turn(solid("crest").scale(0.62, 0.62, 0.62), "z", deg(18)).translate(-37.0, 33.2, 0)], { sourced: "Used on the doors, the quarters and the rear seat.", need: "Which of those places carry one on your car, and its height.", value: 2 });

  // Hood crest, 4 in up from the front edge of the hood.
  const up: Spot[] = range(26, 46, 200).flatMap((y) => spot("standin_body_hood", [130, y, 0], [-1, 0, 0]) ?? []);
  let k = 0;
  for (let d = 0; k < up.length - 1 && d < 4; k++) d += up[k].p.distanceTo(up[k + 1].p);
  part(s, "body_hood_emblem_bezel", "chrome", [26, 10, 0], seat(solid("crest"), { p: up[k].p, n: up[k].n.setZ(0).normalize() }, "x", -0.04), { need: "Height and width of the crest and its distance from the front edge of the hood.", value: 3 });
  bothSides(s, "body_fender_emblem_v8", "chrome", [8, 0, 50], seat(solid("vEight"), on("standin_body_front_fender__rh", [72.6, 28.2, 80], [0, 0, -1]), "z", -0.03), { need: "Height of the emblem and its distance from the headlamp.", value: 3 });
  const lid = (y: number) => { const h = on("standin_body_trunk_lid", [-140, y, 0], [1, 0, 0]); return { p: h.p, n: h.n.setZ(0).normalize() }; }, wing = solid("trunkWing");
  part(s, "body_trunk_emblem", "chrome", [-22, 30, 0], [seat(solid("crest"), lid(32.4), "x", -0.04), seat(fuse([wing, mirror(wing)]), lid(29.4), "x")], { need: "Width across the emblem and its height above the plate.", value: 3 });
}

/** Closed line around a pane's edge. Sample each corner once so the spline follows both posts; closer samples (`across`, `down`) keep it on
 * a tightly curved edge. */
function beadLine(at: (v: number, t: number) => P3, n: [number, number] = [80, 32]) {
  const across = range(-1, 1, n[0]), down = range(0, 1, n[1]);
  const loop = [
    ...across.slice(0, -1).map((t) => at(0, t)),
    ...down.slice(0, -1).map((v) => at(v, 1)),
    ...across.slice(1).reverse().map((t) => at(1, t)),
    ...down.slice(1).reverse().map((v) => at(v, -1)),
  ];
  return new THREE.CatmullRomCurve3(loop.map(v3), true);
}
/** Center line of the rear window seal: the pane's edge (rearGlassAt at |t| = 1), which is the edge of the opening too. It is sampled closely,
 * so through the round corners and into the lower corners the seal stays on that edge. */
export const rearSealLine = (sink = 0) => beadLine(sink ? (v, t) => sunk(rearGlassAt, v, t, sink) : rearGlassAt, [640, 160]);
/** Slim seal: its tube sits this far behind the face of the glass, so only a thin line of rubber shows beside the molding (blender/build.ts). */
export const REAR_SEAL_RADIUS = 0.28, REAR_SEAL_SINK = 0.2;
/** A point of a pane f(v, t), moved this far in behind its outer face. */
function sunk(f: (v: number, t: number) => P3, v: number, t: number, depth: number): P3 {
  const p = v3(f(v, t)), e = 0.01, a = v3(f(Math.min(1, v + e), t)).sub(v3(f(Math.max(0, v - e), t)));
  const b = v3(f(v, Math.min(1, t + e))).sub(v3(f(v, Math.max(-1, t - e)))), n = a.cross(b).normalize();
  if (n.dot(p.clone().sub(new THREE.Vector3(-20, 40, 0))) < 0) n.negate();
  return p.addScaledVector(n, -depth).toArray() as unknown as P3;
}

/** A cross section swept around the edge of a pane f(v, t): rubber or a molding. Each point of `profile` is (out, up) in inches: `out` runs away
 * from the glass in its own plane (negative lies over the glass), `up` along the outward normal of the glass (0 is its outer face). The edge is
 * taken around the pane's parameter square with rounded corners (roundLoop), and `inside` is any point in the car, to tell outward from inward. */
function gasket(f: (v: number, t: number) => P3, profile: P2[], inside: P3, corner: P2, n = 900) {
  const loop = roundLoop(corner, n);
  const at = (v: number, t: number) => v3(f(Math.min(1, Math.max(0, v)), Math.min(1, Math.max(-1, t))));
  const mid = v3(inside), e = 1e-3, rows = loop.map(([v, t], i) => {
    const p = at(v, t), [nv, nt] = loop[(i + 1) % loop.length], [pv, pt] = loop[(i - 1 + loop.length) % loop.length];
    const d = at(nv, nt).sub(at(pv, pt)).normalize();
    const nrm = at(v + e, t).sub(at(v - e, t)).cross(at(v, t + e).sub(at(v, t - e))).normalize();
    if (nrm.dot(p.clone().sub(mid)) < 0) nrm.negate();
    const out = d.clone().cross(nrm).normalize(), toward = at(0.5, 0).sub(p);
    if (out.dot(toward) > 0) out.negate();
    return profile.map(([o, u]) => p.clone().addScaledVector(out, o).addScaledVector(nrm, u).toArray() as unknown as P3);
  });
  return soft(skin([...rows, rows[0]], true));
}
/** A pane of glass of thickness `thick` over a rounded parameter square of f(v, t), its outer face on f, its edge a closed wall. */
function roundedPane(f: (v: number, t: number) => P3, corner: P2, thick: number, inside: P3) {
  const vs = [...range(0, corner[0], 16), ...range(corner[0], 1 - corner[0], 24).slice(1, -1), ...range(1 - corner[0], 1, 16)], cols = 120;
  const mid = v3(inside), e = 1e-3, inward = (v: number, t: number) => {
    const n = v3(f(Math.min(1, v + e), t)).sub(v3(f(Math.max(0, v - e), t))).cross(v3(f(v, Math.min(1, t + e))).sub(v3(f(v, Math.max(-1, t - e))))).normalize();
    return n.dot(v3(f(v, t)).sub(mid)) > 0 ? n.negate() : n;
  };
  const grid = vs.map((v) => { const w = roundHalf(corner, v); return range(-w, w, cols).map((t): [number, number] => [v, t]); });
  const face = grid.map((r) => r.map(([v, t]) => f(v, t))), back = grid.map((r) => r.map(([v, t]) => v3(f(v, t)).addScaledVector(inward(v, t), thick).toArray() as unknown as P3));
  const ring = (g: P3[][]) => [...g.map((r) => r[0]).reverse(), ...g[0].slice(1), ...g.slice(1).map((r) => r[r.length - 1]), ...g[g.length - 1].slice(0, -1).reverse()];
  const a = ring(face), b = ring(back);
  return fuse([skin(face), flip(skin(back)), skin([[...a, a[0]], [...b, b[0]]])]);
}
/** Cross section of the windshield rubber: under the reveal molding but for a thin black line showing over the glass, as on the 1954 photos. Estimated: the shop manual drawing has not been found yet. */
const WINDSHIELD_RUBBER: P2[] = [[-0.32, 0.005], [-0.26, 0.05], [-0.1, 0.08], [0.1, 0.1], [0.45, 0.08], [0.7, 0.02], [0.8, -0.05], [0.8, -0.45], [0.3, -0.6], [-0.2, -0.3], [-0.22, -0.1]];
/** Cross section of the stainless reveal molding around the windshield, centered on the opening: it reaches in over the edge of the glass and
 * out onto the body, crowned. Estimated from photos. */
const WINDSHIELD_REVEAL: P2[] = [[-0.62, 0.06], [-0.62, 0.14], [-0.52, 0.25], [-0.35, 0.33], [-0.1, 0.34], [0.15, 0.26], [0.3, 0.12], [0.34, -0.02], [0.34, -0.2], [-0.62, -0.2]];
/** Sheet metal filling the four corners of the windshield opening outside its rounded outline, under the molding: the body opening is square at
 * the corners, so without it the cabin would show past the round. */
function windshieldCorners() {
  const [rv, rs] = WS_CORNER, loop = roundLoop([rv * 0.98, rs * 0.98], 900), mid = v3([0, 40, 0]);
  const outer = loop.map(([v, t]): P2 => {
    const q = (t + 1) / 2, cv = v < rv ? 0 : v > 1 - rv ? 1 : -1, cs = q < rs ? 0 : q > 1 - rs ? 1 : -1;
    // At the two lower corners it reaches on down past the base, to the cowl, which falls away below the opening toward the posts.
    return cv >= 0 && cs >= 0 ? [cv === 0 ? -0.07 : cv, cs * 2 - 1] : [v, t];
  });
  const sheet = (lift: number) => [loop, outer].map((l) => l.map(([v, t]) => { const p = v3(windshieldOpening(v, t)), n = p.clone().sub(mid).normalize(); return p.addScaledVector(n, lift).toArray() as unknown as P3; }));
  const close = (r: P3[][]) => r.map((l) => [...l, l[0]]), a = skin(close(sheet(-0.05)), false), b = flip(skin(close(sheet(-0.12)), false));
  return fuse([a, b]);
}
const windshieldSeal = () => ink(C.rubber, gasket(windshieldAt, WINDSHIELD_RUBBER, [0, 40, 0], WS_GLASS_CORNER));

function seals() {
  part(s, "standin_body_rear_window_seal", "rubber", [-20, 18, 0], solid("rearSeal", "blender"), { need: "Cross section of the rear window seal.", value: 2 });
  const rope = (p: P3[], r: number, n = p.length * 3) => ink(C.rubber, pipe(p, r, n, 7));
  part(s, "standin_body_windshield", "glass", [20, 18, 0], ink(C.glass, roundedPane(windshieldAt, WS_GLASS_CORNER, 0.22, [0, 40, 0])), { sourced: "56.0 in wide and 44 degrees from upright, one piece." });
  part(s, "standin_body_windshield_corners", "paint", [16, 22, 0], ink(EXTERIOR, windshieldCorners()), { need: "Photo of a lower corner of the windshield opening.", value: 3 });
  part(s, "body_windshield_seal_hardtop", "rubber", [12, 24, 0], windshieldSeal(), { sourced: "Fits the 56.0 in wide glass.", need: "Length around the windshield opening.", value: 2 });
  part(s, "body_cowl_lace", "felt", [4, 26, 0], ink(0x2b2621, pipe(range(-0.95, 0.95, 18).map((t): P3 => { const [x, y, z] = hoodAt(0, t); return [x + 0.4, y - 0.42, z]; }), 0.2, 60, 6)), { need: "Width of the lace.", value: 3 });
  // Follow the inclined glass plane from the vent to the foot of the rear post.
  const railSeal = (x: number, y: number): P3 => [x, y + 0.14, glassZ(y) - 0.09];
  const railPath = [
    railSeal(18, 55.8),
    ...range(11.6, -15.05, 12).map(x => railSeal(x, railY(x) - 0.7)),
    ...range(0.06, 0.97, 10).map(v => railSeal(...quarterGlassEdge(v))),
    railSeal(...quarterGlassEdge(1)),
  ];
  bothSides(s, "body_roof_rail_seal_hardtop", "rubber", [0, 20, 22], rope(railPath, 0.4, 100), { need: "Length from the windshield post to the end of the quarter window.", value: 2 });
  // Door seal: it lies in the recess of the hinge post and the lock post and along the raised edge of the sill, against the inner panel of the door.
  const front = (y: number): P3 => [doorFront(y) + 0.17, y, 31.42], rear = (y: number): P3 => [doorRear(y) - 0.17, y, 31.42];
  bothSides(s, "body_door_seals_hardtop", "rubber", [0, 0, 22], rope([[doorFront(41.7) + 0.17, 41.65, 31.0], ...[41.2, 40.6, 39.6, 38, 35, 31, 26, 21, 17, 14.6].map(front), ...range(28.9, -15.6, 10).map((x): P3 => [x, 13.54, 31.06]), ...[14.6, 17, 21, 26, 31, 35, 38, 39.6, 40.6, 41.2].map(rear), [doorRear(41.7) - 0.17, 41.65, 31.0]], 0.34, 170), { need: "Length around the door opening.", value: 3 });
  // Straight rubber runs with rounded joints at the two bends.
  const ventPath = ventOutline.map(([x, y]): P3 => [x, y, glassZ(y)]);
  const [postX, low] = ventOutline[0], high = ventOutline[3][1];
  const radius = 0.26;
  const runs = ventPath.slice(1).map((p, i) => pipe([ventPath[i], p], radius, 1, 16));
  const joints = ventPath.map(p => move(new THREE.SphereGeometry(radius, 16, 12), p));
  bothSides(s, "body_vent_window_seals_hardtop", "rubber", [8, 0, 34], ink(C.rubber, ...runs, ...joints), { need: "Height and length of the vent window.", value: 3 });
  // Rubber along the front edge of the vent frame, closing the slot to the windshield post so the post garnish inside does not show through.
  const ventFront = range(0.02, 0.98, 12).map((k): P3 => { const [x0, y0] = ventOutline[1], [x1, y1] = ventOutline[2], x = mix(x0, x1, k), y = mix(y0, y1, k); return [x + 0.773 * 0.35, y + 0.634 * 0.35, glassZ(y) - 0.35]; });
  bothSides(s, "body_vent_window_front_edge_seals", "rubber", [8, 0, 36], ink(C.rubber, beam(ventFront, 0.5, 1.3)), { need: "Photo of the vent window front edge against the windshield post.", value: 3 });
  // Felt strip along the top of the belt molding, against the outside of the door and quarter glass, so the glass meets the chrome on a dark line.
  const beltFelt = (a: number, b: number) => beam(range(a, b, 14).map((x): P3 => { const y = innerY(x) + 0.08; return [x, y, Math.max(glassZ(y + 0.3) + 0.24, innerZ(x) + 0.02)]; }), 0.24, 0.62);
  bothSides(s, "body_belt_weatherstrips", "felt", [0, 4, 34], ink(0x1d1b19, beltFelt(10.6, -15.3), beltFelt(-16.0, -36.4)), { need: "Photo of the belt weatherstrip on the door and quarter panel.", value: 3 });
  bothSides(s, "body_vent_window_back_edge_seals", "rubber", [4, 0, 36], ink(C.rubber, beam([low - 0.3, high + 0.18].map((y): P3 => [postX - 0.4, y, glassZ(y)]), 1.02, 0.44)), { need: "Height of the vent window post.", value: 3 });
  const channel = ink(0x4a4c4e, ...[[-0.34, 0, 0.08, 0.95], [0.1, 0.43, 0.8, 0.09], [0.1, -0.43, 0.8, 0.09]].map(([dx, dz, w, d]) => box([-15.6 + dx, 29.5, 31.1 + dz], [w, 23, d], 0.03))), felt = ink(0x2b2621, box([-15.75, 29.5, 31.1], [0.2, 22.8, 0.7], 0.05));
  part(s, "body_door_glass_channel_lh", "steel", [0, 0, -18], mirror(fuse([channel, felt])), { need: "Length of the channel.", value: 3 });
  bothSides(s, "body_quarter_window_front_seals", "felt", [-6, 0, 34], ink(0x2b2621, beam(range(42.4, 55.7, 4).map((y): P3 => [mix(-16.7, -15.6, (y - 42) / 14), y, glassZ(y) - 0.1]), 0.45, 0.4)), { need: "Height of the front edge of the quarter window.", value: 3 });
  bothSides(s, "body_quarter_window_lower_pad", "rubber", [-6, -8, 30], ink(C.rubber, box([-17.8, 41.0, 30.8], [1.6, 1.1, 0.7], 0.15)), { need: "Photo of the lower front corner of the quarter window.", value: 3 });
  bothSides(s, "body_quarter_window_anti_rattlers", "felt", [-10, -10, 26], ink(0x2b2621, ...[-23, -33].map((x) => box([x, 40.7, 30.5], [1.8, 0.8, 0.35], 0.08))), { need: "Photo showing where the pads sit.", value: 3 });

  // Hood hardware.
  const hook = (a: P3, b: P3) => [spring(a, b, 0.5, 0.1, 16, 10, 5), pipe([a, [a[0] - 0.5, a[1] - 0.2, a[2]], [a[0] - 0.9, a[1], a[2]]], 0.1, 6, 5), pipe([b, [b[0] + 0.5, b[1] + 0.2, b[2]], [b[0] + 0.9, b[1], b[2]]], 0.1, 6, 5)];
  bothSides(s, "standin_body_hood_hinge", "chassis", [0, 22, 8], ink(DARK, beam([[38.4, 38.2, 25.0], [43.4, 40.8, 25.0], [50, 40.4, 24.6]], 0.2, 1.3), beam([[38.8, 36.6, 25.4], [44.6, 38.8, 25.4], [47.6, 40.2, 25]], 0.2, 1.0), box([38.6, 37.2, 25.2], [0.4, 4.0, 2.2], 0.1)));
  bothSides(s, "body_hood_hinge_spring", "steel", [0, 30, 10], ink(C.steel, ...hook([39.4, 37.4, 24.2], [45.6, 39.6, 24.2])), { need: "Length of the spring with the hood open.", value: 3 });
  // The pads lie flat against the underside of the hood, on the ends of the hinge arms.
  bothSides(s, "body_hood_hinge_pads", "rubber", [0, 26, 10], seat(ink(C.rubber, box([0, 0, 0], [3.4, 0.22, 1.4], 0.08)), on("standin_body_hood", [50.6, 90, 24.95], [0, -1, 0]), "y", -0.21, [1, 0, 0]), { need: "Photo of the hinge with the hood open.", value: 3 });
  const bump = (p: P3) => [ink(C.rubber, lathe([[0, 0], [0.5, 0], [0.52, 0.2], [0.4, 0.5], [0, 0.6]], p, "y", 16)), ink(C.steel, cyl([p[0], p[1] - 0.8, p[2]], p, 0.15, 0.15, 8))];
  part(s, "body_hood_bumper_kit", "rubber", [4, 24, 0], [[78, 20.5], [66, 23.4], [50, 25.2]].flatMap(([x, z]) => [z, -z].flatMap((k) => bump([x, on("standin_body_hood", [x, 90, k], [0, -1, 0]).p.y - 1.1, k]))), { need: "How many there are, and where.", value: 3 });

  // Trunk and wheel opening.
  const edge = [...range(-1, 1, 20).map((u) => lidAt(0, u * lidWidth(0))), ...range(0.02, 0.98, 30).map((v) => lidAt(v, lidWidth(v))), ...range(1, -1, 20).map((u) => lidAt(1, u * lidWidth(1))), ...range(0.98, 0.02, 30).map((v) => lidAt(v, -lidWidth(v)))].map(([x, y, z]): P3 => [x + 0.8, y - 0.9, z * 0.96]);
  part(s, "body_trunk_lid_seal", "rubber", [-8, 18, 0], rope(edge, 0.4, 260), { sourced: "Follows the trunk opening, 50.1 in wide at the top and 44.0 in at the bottom.", need: "Length around the lid.", value: 3 });
  bothSides(s, "body_fender_skirt_seal", "rubber", [0, -10, 30], rope(REAR_OPENING.map(([x, y]): P3 => [x, y + 0.25, sideZ(x, y + 0.25) - 0.55]), 0.24, 60), { need: "Whether your car has fender skirts. The seal sits where one would close the opening.", value: 3 });
  notModeled.body_door_quarter_anti_rattler_kit = "A kit of small pads with no published contents.";
  notModeled.body_interior_trim_screw_kit_victoria = "A kit of screws.";
}

export function trim() { brightwork(); emblems(); seals(); }
