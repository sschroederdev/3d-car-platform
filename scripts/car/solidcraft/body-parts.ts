// SolidCraft designs for the body shell. Every panel is sheet metal with real thickness, lofted through stations of the master surface in
// ../body.ts and cut along the panel gaps read off photos. Sizes without a source there are estimates.
import { C } from "../kit";
import { BELT, CORNER_T, DARK, DOOR_BOTTOM, FRONT_OPENING, HEADLAMP, INNER_MARK, NOSE_R, NOSE_X, PAINT_MARK as PAINT, REAR_OPENING, ROOF_MARK as ROOF, TAILLAMP, TAILLAMP_R, TAIL_R, YS_STEP, between, curve, doorFront, doorRear, firewallX, floorAt, glassEdge, glassZ, grilleTop, header, hoodAt, innerY, innerZ, lidAt, lidWidth, lower, mix, noseX, quarterGlassEdge, railY, railZ, range, rearBase, rearGlassAt, rearTop, roofEnd, roofOver, section, sideZ, ventOutline, windowRear, windshieldAt, windshieldBase } from "../body";
import { WHEEL_Y, XF, XR } from "../layout";
import { Design, arc, at, mm, type P2, type P3 } from "./sc";

/** Thickness of the sheet. Ford's panels are about 0.036 in; a little more keeps both faces apart on screen. */
const SHEET = 0.05, GAP = 0.09, STEEL = 0x8b9196;
/** Outer face of the door's inner panel, from the center of the car. */
const DOOR_IN = 31.45;
const dir = ([x, y, z]: P3) => [x, -z, y], sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
/** Where a flat outline lies: origin and the two directions its points count along. */
interface Plane { o: P3; u: P3; v: P3 }
const X = (x: number): Plane => ({ o: [x, 0, 0], u: [0, 0, 1], v: [0, 1, 0] }), Y = (y: number): Plane => ({ o: [0, y, 0], u: [0, 0, 1], v: [1, 0, 0] }), Z = (z: number): Plane => ({ o: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0] });
/** Points of a line (two) or a smooth curve (more), or the control points of a spline with its knots. */
type Edge = P2[] | { cv: P2[]; knots: number[] };

/** Cubic splines through points, one per station, that all share one set of knots. The loft through them then stays a light, even surface. */
function splines(curves: P2[][]): { cv: P2[]; knots: number[] }[] {
  const n = curves[0].length, u = Array<number>(n).fill(0);
  for (const c of curves) { const l = c.map((p, i) => (i ? Math.hypot(p[0] - c[i - 1][0], p[1] - c[i - 1][1]) : 0)), sum = l.reduce((a, b) => a + b); let at = 0; l.forEach((v, i) => { at += v; u[i] += at / sum / curves.length; }); }
  u[n - 1] = 1;
  const knots = [0, 0, 0, 0, ...Array.from({ length: n - 4 }, (_, i) => (u[i + 1] + u[i + 2] + u[i + 3]) / 3), 1, 1, 1, 1];
  const basis = (i: number, k: number, t: number): number => {
    if (!k) return (t >= knots[i] && t < knots[i + 1]) || (t === 1 && knots[i] < 1 && knots[i + 1] === 1) ? 1 : 0;
    const a = knots[i + k] - knots[i], b = knots[i + k + 1] - knots[i + 1];
    return (a ? ((t - knots[i]) / a) * basis(i, k - 1, t) : 0) + (b ? ((knots[i + k + 1] - t) / b) * basis(i + 1, k - 1, t) : 0);
  };
  // One elimination for all stations: the matrix on the left, two columns per station on the right.
  const m = u.map((t, i) => [...u.map((_, j) => basis(j, 3, t)), ...curves.flatMap((c) => c[i])]);
  for (let i = 0; i < n; i++) {
    let best = i; for (let j = i + 1; j < n; j++) if (Math.abs(m[j][i]) > Math.abs(m[best][i])) best = j;
    [m[i], m[best]] = [m[best], m[i]];
    for (let j = 0; j < n; j++) if (j !== i && m[j][i]) { const f = m[j][i] / m[i][i]; for (let k = i; k < m[i].length; k++) m[j][k] -= f * m[i][k]; }
  }
  return curves.map((c, s) => ({ cv: c.map((p, i): P2 => (i === 0 || i === n - 1 ? p : [m[i][n + 2 * s] / m[i][i], m[i][n + 2 * s + 1] / m[i][i]])), knots }));
}

class Body extends Design {
  private k = 0;
  private paint = new Map<number, string[]>();
  constructor(chord = 0.25) { super(chord); }
  tint(color: number, name: string) { this.paint.set(color, [...(this.paint.get(color) ?? []), name]); }
  /** Closed outline from edges that meet end to end. Two points make a line, more a smooth curve. */
  outline({ o, u, v }: Plane, edges: Edge[]) {
    const name = `B${++this.k}`;
    this.run("sketch.create", { plane: { origin: at(o), x_dir: dir(u), y_dir: dir(v) }, name });
    for (const e of edges) if ("cv" in e) this.run("sketch.spline.control_knots", { points: e.cv.map(([a, b]) => [mm(a), mm(b)]), degree: 3, knots: e.knots }); else this.run(e.length === 2 ? "sketch.line" : "sketch.spline.fit_point", { points: e.map(([a, b]) => [mm(a), mm(b)]) });
    this.run("sketch.finish");
    return name;
  }
  /** `more` adds to the loft's parameters; with an operation of its own the loft joins an existing body and keeps its color. */
  loft(name: string, color: number, stations: [Plane, Edge[]][], more: object = {}) {
    this.run("solid.loft", { sections: stations.map(([p, e]) => ({ sketch: this.outline(p, e) })), operation: "new", body_name: name, ...more });
    if (!("operation" in more)) this.tint(color, name);
  }
  /** Sheet through open curves, one per station. `t` counts to the left of the curve's direction. */
  sheet(name: string, color: number, stations: [Plane, P2[], number?][], t: number, more: object = {}) {
    const inner = stations.map(([, c, k = 1]) => c.map((q, i): P2 => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - ((b[1] - a[1]) / l) * t * k, q[1] + ((b[0] - a[0]) / l) * t * k]; }));
    const out = splines(stations.map(([, c]) => c)), back = splines(inner.map((c) => [...c].reverse()));
    this.loft(name, color, stations.map(([p, c], i) => [p, [out[i], [c[c.length - 1], inner[i][c.length - 1]], back[i], [inner[i][0], c[0]]]]), more);
  }
  /** Sheet symmetrical about the center line, through stations at angles 0, A[1], ... and their mirror images. A loft takes at most 50
   * stations, so it is lofted as two halves that both leave the center square to it, which keeps the sheet smooth across the joint. */
  halves(name: string, color: number, A: number[], station: (a: number) => [Plane, P2[]], t: number) {
    const square = { continuity: ["g1", "g0"] };
    this.sheet(name, color, A.map(station), t, square);
    this.sheet(name, color, A.map((a) => station(-a)), t, { ...square, operation: "join", targets: [name] });
  }
  /** The same from straight pieces, for pressed shapes with sharp bends. Every station needs the same number of points. */
  folded(name: string, color: number, stations: [Plane, P2[]][], t: number) {
    this.loft(name, color, stations.map(([p, c]) => {
      const side = c.map((q, i): P2 => {
        const n = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, a = n(c[Math.max(0, i - 1)], c[Math.max(1, i)]), b = n(c[Math.min(c.length - 2, i)], c[Math.min(c.length - 1, i + 1)]);
        const k = t / Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]);
        return [q[0] + (a[0] + b[0]) * k, q[1] + (a[1] + b[1]) * k];
      }), q = [...c, ...side.reverse()];
      return [p, q.map((a, j): Edge => [a, q[(j + 1) % q.length]])];
    }));
  }
  /** Flat strip along a path: a rolled edge or flange. `to` is the direction it reaches. */
  strip(name: string, color: number, path: P3[], to: (p: P3, i: number) => P3, width: number | ((p: P3) => number), t = SHEET) {
    this.loft(name, color, path.map((p, i) => {
      const w = typeof width === "number" ? width : width(p);
      const u = unit(to(p, i)), along = sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]), v = unit(cross(along, u));
      const q: P2[] = [[0, 0], [w, 0], [w, t], [0, t]];
      return [{ o: p, u, v }, q.map((a, j): Edge => [a, q[(j + 1) % 4]])];
    }));
  }
  /** Cuts an outline through a body, square to its plane, both ways. */
  cut(body: string, plane: Plane, edges: Edge[], from: number, length: number) {
    const n = unit(cross(plane.u, plane.v)), o: P3 = [plane.o[0] + n[0] * from, plane.o[1] + n[1] * from, plane.o[2] + n[2] * from];
    this.outline({ ...plane, o }, edges);
    this.run("solid.extrude", { distance: mm(length), operation: "cut", targets: [body] });
  }
  toScript() {
    const s = super.toScript();
    return { commands: [...s.commands, ...[...this.paint].map(([c, bodies]) => ({ command: "appearance.assign", params: { bodies, color: `#${c.toString(16).padStart(6, "0")}` } }))] };
  }
}
/** Rectangle with round corners, as lines. */
const rounded = (x: number, y: number, w: number, h: number, r: number): Edge[] => { const p = [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([a, b, t]) => arc(x + a * (w / 2 - r), y + b * (h / 2 - r), r, t, t + 90, 4)); return p.map((q, i): Edge => [q, p[(i + 1) % p.length]]); };
const join = (...p: P2[]): P2[][] => p.slice(1).map((b, i) => [p[i], b]);
const IN = (): P3 => [0, 0, -1], DOWN = (): P3 => [0, -1, 0];

/** Side panel between two places along the car. */
const side = (d: Body, name: string, xs: number[]) => d.sheet(name, PAINT, xs.map((x) => [X(x), section(x, lower(x))]), SHEET);
const door = { front: range(8, 43, 35).map((y): P2 => [doorFront(y), y]), rear: range(8, 43, 35).map((y): P2 => [doorRear(y), y]) };
const shift = (l: P2[], dx: number) => l.map(([x, y]): P2 => [x + dx, y]);
/** Rolled edge along a gap, following the skin. */
const rolled = (d: Body, name: string, l: P2[], y0: number, y1: number, width: number | ((p: P3) => number) = 0.7) => d.strip(name, PAINT, l.filter(([, y]) => y >= y0 && y <= y1).map(([x, y]): P3 => [x, y, sideZ(x, y) - 0.02]), IN, width);
/** Where the skin is at a place on the side, up to its inner edge, and the direction to the inside there. */
const skinAt = (x: number, y: number): { p: P3; inside: P3 } => {
  const s = section(x, lower(x)), i = Math.max(1, s.findIndex((q) => q[1] >= y)), [a, b] = [s[i - 1], s[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { p: [x, y, mix(a[0], b[0], (y - a[1]) / (b[1] - a[1]))], inside: [0, (b[0] - a[0]) / l, -(b[1] - a[1]) / l] };
};
/** The same edge carried on over the crown of the side to the belt, so the gap has a bottom all the way up. `reach` is the plane it ends on, if it has to meet an inner panel. */
const overCrown = (d: Body, name: string, gap: (y: number) => number, dx: number, y0: number, reach?: number) => {
  const up = range(y0, 40.75, 8).map((y) => skinAt(gap(y) + dx, y).p), over = [40.55, 40.75, 40.95, 41.15, 41.4, 41.6].map((y) => skinAt(gap(y) + dx, y));
  d.strip(name, PAINT, up.map(([x, y, z]): P3 => [x, y, z - 0.02]), IN, ([, , z]) => (reach ? z - reach : 0.7));
  d.strip(`${name}Over`, PAINT, over.map(({ p, inside: n }): P3 => [p[0], p[1] + n[1] * 0.02, p[2] + n[2] * 0.02]), (_, i) => over[i].inside, 0.6);
};

function fender() {
  const d = new Body();
  side(d, "Fender", [...range(25.4, 40, 6), ...range(41.4, 73.8, 26), ...range(75, NOSE_X, 7)]);
  d.cut("Fender", Z(0), [[[41.5, 8.4], ...FRONT_OPENING, [73.4, 14.4]], ...join([73.4, 14.4], [73.4, 2], [41.5, 2], [41.5, 8.4])], 10, 35);
  d.cut("Fender", Z(0), [shift(door.front, GAP), ...join([door.front[35][0] + GAP, 43], [19, 43], [19, 8], [door.front[0][0] + GAP, 8])], 10, 35);
  d.strip("ArchLip", PAINT, FRONT_OPENING.map(([x, y]): P3 => [x, y, sideZ(x, y) - 0.02]), IN, 0.9);
  rolled(d, "DoorEdge", shift(door.front, GAP), 10, 36);
  overCrown(d, "DoorEdgeTop", doorFront, GAP, 35.4);
  d.strip("FrontEdge", PAINT, range(16.7, 30, 8).map((y): P3 => [NOSE_X + 0.05, y, sideZ(NOSE_X, y) - 0.02]), () => [-0.35, 0, -1], 1.6);
  d.strip("HoodEdge", PAINT, range(35.3, 80, 16).map((x): P3 => [x, innerY(x), innerZ(x)]), DOWN, 0.9);
  // Round nose behind the headlamp door, closed but for the lamp bucket.
  d.lathe([[NOSE_R - SHEET, 0], [NOSE_R, 0], [NOSE_R, 1.45], [NOSE_R - 0.05, 1.5], [3.65, 1.5], [3.65, 1.45], [NOSE_R - SHEET, 1.45]], [NOSE_X + 0.04, HEADLAMP[1], HEADLAMP[2]], [1, 0, 0], { new: "Nose", color: PAINT });
  return d;
}

function doorPanel() {
  const d = new Body();
  side(d, "Door", range(-17, 30.8, 14));
  d.cut("Door", Z(0), [shift(door.front, -GAP), ...join([door.front[35][0] - GAP, 43], [36, 43], [36, 8], [door.front[0][0] - GAP, 8])], 10, 35);
  d.cut("Door", Z(0), [shift(door.rear, GAP), ...join([door.rear[35][0] + GAP, 43], [-22, 43], [-22, 8], [door.rear[0][0] + GAP, 8])], 10, 35);
  d.cut("Door", Z(0), join([-22, 5], [36, 5], [36, DOOR_BOTTOM], [-22, DOOR_BOTTOM + 0.35], [-22, 5]), 10, 35);
  // The edges reach in to the inner panel, which carries the trim and has holes for the window works.
  const deep = ([x, y]: P3) => sideZ(x, y) - DOOR_IN - 0.02, front = shift(door.front, -GAP), rear = shift(door.rear, GAP);
  rolled(d, "FrontEdge", front, 12.5, 38, deep);
  rolled(d, "RearEdge", rear, 12.8, 40, deep);
  overCrown(d, "FrontEdgeTop", doorFront, -GAP, 37.8, DOOR_IN); overCrown(d, "RearEdgeTop", doorRear, GAP, 37.8, DOOR_IN);
  d.strip("LowerEdge", PAINT, range(doorRear(12.5) + GAP, doorFront(12.3) - GAP, 8).map((x): P3 => [x, mix(DOOR_BOTTOM + 0.3, DOOR_BOTTOM, (x + 16) / 45), sideZ(x, DOOR_BOTTOM) - 0.02]), IN, deep);
  const ys = range(12.8, 41, 10), f = ys.map((y): P2 => [doorFront(y) - GAP - 0.02, y]), b = ys.map((y): P2 => [doorRear(y) + GAP + 0.02, y]);
  d.outline(Z(DOOR_IN), [f, [f[10], b[10]], [...b].reverse(), [b[0], f[0]]]);
  d.run("solid.extrude", { distance: -mm(SHEET), operation: "new", body_name: "Inner" });
  d.tint(INNER_MARK, "Inner");
  for (const [x, y, w, h] of [[-6, 22, 13, 9], [8.5, 21, 8, 10], [20, 23, 9, 11], [3, 34.5, 16, 4.5]]) d.cut("Inner", Z(DOOR_IN - 1), rounded(x, y, w, h, 1.2), 0, 2);
  return d;
}

/** Sill, hinge post and lock post: what shows when the door is open. */
function doorOpening() {
  const d = new Body();
  d.folded("Sill", PAINT, range(doorRear(11) - 0.2, doorFront(11) + 0.2, 8).map((x) => { const o = sideZ(x, 11.2), l = sideZ(x, 9.6); return [X(x), [[28.6, 9.4], [l - 1.4, 9.2], [l - 0.1, 9.6], [sideZ(x, 10.4), 10.4], [o, 11.5], [o - 0.35, 11.95], [31.4, 12.1], [31.1, 13.2], [30.4, 13.3], [29.6, 13.1]]]; }), SHEET);
  const post = (name: string, l: P2[], dx: number, y1: number) => {
    const line = dx > 0 ? doorFront : doorRear, at = [...l.filter(([, y]) => y >= 11.5 && y <= y1).map(([, y]) => y), 39, 39.8, 40.5].map((y): P3 => [line(y) + dx, y, skinAt(line(y), y).p[2] - 0.6]);
    d.folded(name, PAINT, at.map(([x, y, z]) => [{ o: [x, y, 0], u: [0, 0, 1], v: [1, 0, 0] }, [[z, 0], [32.4, 0], [32.4, dx * 4], [30.5, dx * 4], [30.5, dx * 18]]]), dx > 0 ? SHEET : -SHEET);
    return at;
  };
  post("HingePost", door.front, GAP + 0.06, 38); post("LockPost", door.rear, -GAP - 0.06, 38);
  // Two hinges and the striker. Their places are estimates.
  for (const y of [18.5, 33.5]) d.box([doorFront(y) + 0.02, y, sideZ(28, y) - 2.2], [0.36, 2.6, 1.7], { new: `Hinge${y}`, color: STEEL });
  d.box([doorRear(30) - 0.02, 30, sideZ(-16, 30) - 1.9], [0.3, 2.4, 1.3], { new: "Striker", color: STEEL });
  return d;
}

/** The quarter panel ends here; the rear panel and the tail lamp housing take over. */
export const END = -92.9;
function quarter() {
  const d = new Body();
  // The raised rear quarter starts in a slanted crease. Stations lean with it there, so it runs along one of them and stays straight.
  const lean = curve([-5, 0], [-6, 0], [-14, 0.28], [-21, 0.53], [-22.8, 0.56], [-29, 0.56], [-34, 0.42], [-44, 0.1], [-50, 0]), Y0 = 26.8;
  const leaning = (x0: number): [Plane, P2[]] => { const k = x0 > -50 ? Math.max(0, lean(x0)) : 0, l = Math.hypot(1, k); return [{ o: [x0, Y0, 0], u: [0, 0, 1], v: [k / l, 1 / l, 0] }, section(x0, lower(x0), YS_STEP).map(([, y], i): P2 => { const p = section(x0 + k * (y - Y0), lower(x0), YS_STEP)[i]; return [p[0], (p[1] - Y0) * l]; })]; };
  d.sheet("Quarter", PAINT, [-6, -8.5, -11, -13.5, -16, -18.5, -20.5, -22, -23, -23.6, -23.9, -24.05, -24.2, -24.35, -24.5, -24.65, -24.8, -24.95, -25.1, -25.4, -26, -27, -28.6, -31, -34, -38, ...range(-43, -84, 11), ...range(-86, END, 5)].map(leaning), SHEET);
  d.cut("Quarter", Z(0), [[[-74.4, 9.4], ...REAR_OPENING, [-38.6, 9.3]], ...join([-38.6, 9.3], [-38.6, 2], [-74.4, 2], [-74.4, 9.4])], 10, 35);
  d.cut("Quarter", Z(0), [shift(door.rear, -GAP), ...join([door.rear[35][0] - GAP, 43], [-2, 43], [-2, 8], [door.rear[0][0] - GAP, 8])], 10, 35);
  d.strip("ArchLip", PAINT, REAR_OPENING.map(([x, y]): P3 => [x, y, sideZ(x, y) - 0.02]), IN, 0.9);
  rolled(d, "DoorEdge", shift(door.rear, -GAP), 10, 40);
  overCrown(d, "DoorEdgeTop", doorRear, -GAP, 37.8);
  d.lathe([[TAIL_R - SHEET, 0], [TAIL_R, 0], [TAIL_R, 2.35], [TAIL_R - 0.05, 2.4], [TAILLAMP_R, 2.4], [TAILLAMP_R, 2.35], [TAIL_R - SHEET, 2.35]], [TAILLAMP[0] + 2.4, TAILLAMP[1], TAILLAMP[2]], [-1, 0, 0], { new: "Tail", color: PAINT });
  return d;
}

/** Bowed row of a surface that is symmetrical about the center line, as a flat station. */
function row(f: (t: number) => P3, ts: number[], normal: P3): [Plane, P2[], number] {
  const c = f(0), e = f(1), v = unit([e[0] - c[0], e[1] - c[1], 0]), pts = ts.map((t): P2 => { const p = f(t); return [p[2], (p[0] - c[0]) * v[0] + (p[1] - c[1]) * v[1]]; });
  return [{ o: [c[0], c[1], 0], u: [0, 0, 1], v }, pts, 1 / Math.max(0.35, Math.abs(dot(normal, v)))];
}
/** Sheet through rows f(v, t), v running along the car. The thickness goes to the inside. */
function rows(d: Body, name: string, color: number, f: (v: number, t: number) => P3, vs: number[], ts: number[], t = SHEET) {
  d.sheet(name, color, vs.map((v) => { const a = f(Math.max(0, v - 0.01), 0), b = f(Math.min(1, v + 0.01), 0); return row((q) => f(v, q), ts, unit(cross(sub(b, a), [0, 0, 1]))); }), t);
}
const WIDE = range(-1, 1, 30);
/** Pressed brace, a hat in section, along a path on the inside of a surface. Two flanges lie on the skin. */
function brace(d: Body, name: string, f: (v: number, t: number) => P3, path: P2[], wide: number, deep: number) {
  const at = path.map(([v, t]) => f(v, t));
  d.folded(name, PAINT, path.map(([v, t], i) => {
    const e = 0.004, n = unit(cross(sub(f(Math.min(1, v + e), t), f(Math.max(0, v - e), t)), sub(f(v, Math.min(1, t + e)), f(v, Math.max(-1, t - e))))), inside: P3 = n[1] > 0 ? [-n[0], -n[1], -n[2]] : n;
    const along = unit(sub(at[Math.min(at.length - 1, i + 1)], at[Math.max(0, i - 1)])), u = unit(cross(inside, along)), v2 = unit(cross(along, u));
    // Where the skin is, a distance to either side of the path.
    const dv = sub(f(Math.min(1, v + e), t), f(Math.max(0, v - e), t)), dt = sub(f(v, Math.min(1, t + e)), f(v, Math.max(-1, t - e))), [a, b, c, p, q] = [dot(dv, dv), dot(dv, dt), dot(dt, dt), dot(dv, u), dot(dt, u)], k = a * c - b * b;
    const skin = (s: number, lift: number): P2 => { const g = sub(f(Math.min(1, Math.max(0, v + ((p * c - q * b) / k) * s * 2 * e)), Math.min(1, Math.max(-1, t + ((q * a - p * b) / k) * s * 2 * e))), at[i]); return [dot(g, u), dot(g, v2) + lift]; }, w = wide / 2;
    return [{ o: at[i], u, v: v2 }, [skin(-w - 0.5, 0.09), skin(-w, 0.09), skin(-w + 0.25, deep), skin(w - 0.25, deep), skin(w, 0.09), skin(w + 0.5, 0.09)]];
  }), SHEET);
}

function hood() {
  const d = new Body();
  rows(d, "Hood", PAINT, hoodAt, [...range(0, 0.6, 9), ...range(0.65, 1, 13)], WIDE);
  for (const k of [-1, 1]) d.strip(`Side${k}`, PAINT, range(0.02, 0.94, 18).map((u) => hoodAt(u, k * 0.999)), DOWN, 0.8);
  d.strip("Nose", PAINT, range(-1, 1, 20).map((t) => { const p = hoodAt(1, t); return [p[0] - 0.02, p[1], p[2]]; }), () => [-1, 0, 0], 0.8);
  d.strip("Back", PAINT, range(-1, 1, 20).map((t) => hoodAt(0, t)), DOWN, 0.6);
  for (const k of [-1, 1]) brace(d, `Rail${k}`, hoodAt, range(0.04, 0.9, 16).map((u): P2 => [u, k * 0.86]), 1.6, 0.5);
  brace(d, "Cross", hoodAt, range(-0.8, 0.8, 14).map((t): P2 => [0.64, t]), 1.8, 0.45);
  brace(d, "Front", hoodAt, range(-0.8, 0.8, 14).map((t): P2 => [0.9, t]), 1.8, 0.45);
  return d;
}

function frontPanel() {
  const d = new Body(), half = [...range(0, 22, 10), 23.2, 23.7, 24.3, 25, 26, 27.3, 29.3, 31, 32.2, 33, 33.5, 33.9, 34.2], zs = [...half.slice(1).reverse().map((z) => -z), ...half];
  // Up to the hood, then around the headlamp housing to the side of the fender.
  const [, ly, lz] = HEADLAMP, lamp = (a: number) => Math.min(33.9, ly + 0.06 - Math.sqrt(Math.max(0, NOSE_R ** 2 - (a - lz) ** 2)));
  const top = (z: number): P2 => { const a = Math.abs(z), p = hoodAt(1, Math.min(1, a / 23.2)), e = hoodAt(1, 1)[1] - 0.16; return a <= 23.2 ? [p[0] + 0.05, p[1] - 0.16] : [mix(p[0] + 0.05, Math.min(82.7, noseX(a)), Math.min(1, (a - 23.2) / 2)), a < 25 ? mix(e, lamp(25), (a - 23.2) / 1.8) + 0.35 * Math.sin((Math.PI * (a - 23.2)) / 1.8) : lamp(a)]; };
  const face = (z: number): P2[] => { const a = top(z), x = noseX(Math.abs(z)), y = grilleTop(Math.abs(z)); return [a, [mix(a[0], x, 0.45), mix(a[1], y, 0.25)], [mix(a[0], x, 0.85), mix(a[1], y, 0.65)], [x, y]]; };
  d.sheet("Panel", PAINT, zs.map((z) => [Z(z), face(z)]), -SHEET);
  d.strip("Edge", PAINT, zs.map((z): P3 => [noseX(Math.abs(z)), grilleTop(Math.abs(z)), z]), () => [-1, 0, 0], 1.2);
  // Pan behind the bumper.
  d.sheet("Pan", PAINT, range(-33, 33, 14).map((z) => { const x = noseX(Math.abs(z)); return [Z(z), [[x - 1.6, 17.6], [x - 1.3, 16.8], [x - 1.9, 15.6], [x - 4.2, 14.9]]]; }), -SHEET);
  return d;
}
function grilleOpening() {
  const d = new Body(0.5);
  d.sheet("Opening", DARK, range(-33, 33, 22).map((z) => { const x = noseX(Math.abs(z)), y = grilleTop(Math.abs(z)); return [Z(z), [[x - 1.1, y], [x - 4, y - 0.4], [x - 6.4, y - 1.8], [x - 6.9, mix(y, 17.6, 0.5)], [x - 6.4, 19], [x - 4, 17.8], [x - 1.8, 17.5]]]; }), -SHEET);
  return d;
}

function cowl() {
  const d = new Body(), back = (t: number) => { const p = windshieldBase(t); return [p[0] + 0.2, p[1] - 0.38, p[2]] as P3; }, front = (t: number) => { const p = hoodAt(0, t); return [p[0] - 0.12, p[1] - 0.12, p[2]] as P3; };
  d.sheet("Cowl", PAINT, range(0, 1, 4).map((v) => row((t) => between(front(t), back(t), v), WIDE, [0.35, 0.94, 0])), SHEET);
  // Each end turns down to the inner edge of the fender, and runs on past the windshield post to the door gap, under the belt molding.
  for (const k of [-1, 1]) d.sheet(`End${k}`, PAINT, [35.42, 34.3, 33.2, 32.1, 31.1, 30, 28.8, doorFront(41.6) + GAP].map((x) => {
    const [a, b] = [front(0.998), back(0.998)].map(([p, q, r]): P3 => [p, q - 0.005, r]), e = x > b[0] ? between(a, b, (a[0] - x) / (a[0] - b[0])) : [x, curve([26.9, 42.1], [28, 42.3], [29, 42.42], [b[0], b[1]])(x), curve([26.9, 30.75], [28.8, 30.7], [b[0], b[2]])(x)] as P3, o: P2 = [innerZ(x) + 0.25, innerY(x) - 0.2];
    return [X(x), range(0, 1, 4).map((v): P2 => [k * mix(e[2], o[0], v), mix(e[1], o[1], v)])];
  }), -k * SHEET);
  for (const [i, z] of range(-11, 11, 22).entries()) { const t = z / 30, a = between(front(t), back(t), 0.45); d.box([a[0], a[1] + 0.01, z], [1.5, 0.06, 0.5], { new: `Vent${i}`, color: DARK }); }
  return d;
}

/** Cross section of the cabin at x: the roof down to the drip rail, then the leaning side. */
const cabin = (x: number): P2[] => {
  const zr = railZ(x), yr = railY(x);
  return [...range(0, 0.9, 18), ...range(0.91, 1, 12)].map((a): P2 => [zr * a, roofOver(x, zr * a)]).concat(range(0, 1, 14).slice(1).map((k): P2 => [mix(zr, 31.2, k ** 0.92), mix(yr, 41.5, k)]));
};
const AXIS = 40, RAIL = 57.6;
const angle = (z: number, y: number) => (Math.atan2(z, y - AXIS) * 180) / Math.PI;
/** Distance of the cabin surface from a line along the car, 40 in up, in a direction from upright. */
const reach = (x: number, a: number) => {
  const c = cabin(x); let best = 0;
  for (let i = 1; i < c.length; i++) { const a0 = angle(...c[i - 1]), a1 = angle(...c[i]); if (a >= a0 - 1e-9 && a <= a1 + 1e-9) { const r = (p: P2) => Math.hypot(p[0], p[1] - AXIS); best = mix(r(c[i - 1]), r(c[i]), (a - a0) / Math.max(1e-9, a1 - a0)); break; } }
  return best || Math.hypot(c[c.length - 1][0], c[c.length - 1][1] - AXIS);
};
/** Place along the car where a line, given as points, crosses a direction. */
const crossing = (pts: P3[], a: number) => { const l = pts.map((p): P2 => [angle(p[2], p[1]), p[0]]), i = l.findIndex((p) => p[0] >= a); if (i === 0) return l[0][1]; if (i < 0) return l[l.length - 1][1]; return mix(l[i - 1][1], l[i][1], (a - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); };

function roof() {
  const d = new Body(), S = range(0, 1, 40), front = S.map(header), post = S.map(windowRear);
  // The back edge at an angle, found on the curve itself: the rear window's top edge up to the top of its post, then the end of the paint.
  const corner = angle(rearTop(1)[2], rearTop(1)[1]);
  const backAt = (a: number): P3 => { const f = a <= corner ? rearTop : roofEnd; let lo = 0, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (angle(f(m)[2], f(m)[1]) < a) lo = m; else hi = m; } return f((lo + hi) / 2); };
  // Over the last few inches the panel comes down onto the rear window's edge: through the round corners that edge runs under the shoulder
  // of the cabin, and the panel ending on it keeps the glass flush with the roof. Elsewhere the edge lies on the cabin and nothing moves.
  const along = (a: number, x0: number, n: number): [Plane, P2[]] => {
    const r = (a * Math.PI) / 180, k = Math.abs(a), e = backAt(k), x1 = e[0], drop = k <= corner ? Math.hypot(e[2], e[1] - AXIS) - reach(x1, k) : 0, roll = Math.min(9, 0.6 * (x0 - x1)), xs = x1 + roll;
    const xsMain = range(0, 1, n).map((t) => mix(x0, xs, t < 0.5 ? t ** 1.15 * 2 ** 0.15 : t)), xsRoll = range(0, 1, 10).slice(1).map((t) => mix(xs, x1, t));
    return [{ o: [0, AXIS, 0], u: [1, 0, 0], v: [0, Math.cos(r), Math.sin(r)] }, [...xsMain, ...xsRoll].map((x): P2 => { const u = Math.min(1, Math.max(0, (xs - x) / roll)); return [x, reach(x, k) + drop * u * u * (3 - 2 * u)]; })];
  };
  // Close together where the edge turns down through the corner.
  const A = [...range(0, 30, 6), 34, 37, ...range(38, 57, 19), RAIL];
  d.halves("Roof", ROOF, A, (a) => along(a, crossing(front, Math.abs(a)), 26), SHEET);
  // The front edge turns down to the windshield opening.
  const brow = range(-1, 1, 40).map((t) => { const h = header(t); return { h, y: roofOver(h[0], h[2] * 0.999) - 0.03 }; });
  d.strip("Header", ROOF, brow.map(({ h, y }): P3 => [h[0] - 0.03, y, h[2]]), DOWN, ([x, y, z]) => { const h = brow.find((b) => b.h[2] === z && b.h[0] - 0.03 === x)!.h; return Math.max(0.2, y - h[1] + 0.1); });
  const P = [...range(RAIL, corner, 9), ...range(corner, angle(roofEnd(1)[2], roofEnd(1)[1]) - 1.2, 8).slice(1)];
  for (const k of [-1, 1]) {
    d.sheet(`Post${k}`, ROOF, P.map((a) => along(k * a, crossing(post, a), 10)), SHEET);
    d.strip(`Rail${k}`, ROOF, range(18.2, -15.4, 12).map((x): P3 => { const r = (RAIL * Math.PI) / 180, q = reach(x, RAIL); return [x, AXIS + q * Math.cos(r) + 0.02, k * q * Math.sin(r)]; }), () => [0, -0.2, k], 0.42);
  }
  return d;
}
/** Panel under the painted roof, at the foot of the rear post. */
function roofPost() {
  const d = new Body(), S = range(0, 1, 60), at = (f: (t: number) => P3, y: number) => { const l = S.map(f), i = l.findIndex((p) => p[1] <= y); return i < 1 ? l[Math.max(0, i)] : between(l[i - 1], l[i], (l[i - 1][1] - y) / (l[i - 1][1] - l[i][1])); };
  d.sheet("Panel", PAINT, range(BELT, 49.4, 10).map((y) => { const a = y < 45.2 ? at(windowRear, y) : at(roofEnd, y), b = at(glassEdge, y); return [Y(y), range(0, 1, 4).map((k): P2 => { const p = between(a, b, k); return [p[2] + 0.2 * Math.sin(Math.PI * k), p[0]]; })]; }), -SHEET);
  return d;
}

function trunkLid() {
  const d = new Body(), f = (v: number, t: number) => lidAt(v, t * lidWidth(v)), V = [0, 0.01, 0.03, 0.06, 0.09, 0.12, ...range(0.18, 0.84, 14), 0.88, 0.92, 0.95, 0.975, 0.992, 1];
  rows(d, "Lid", PAINT, f, V, WIDE);
  for (const k of [-1, 1]) d.strip(`Side${k}`, PAINT, V.slice(2, -2).map((v) => f(v, k)), () => [0.45, -0.6, -k * 0.5], 0.7);
  for (const k of [-1, 1]) { brace(d, `Rail${k}`, f, range(0.14, 0.84, 16).map((v): P2 => [v, k * 0.88]), 1.8, 0.6); brace(d, `Rib${k}`, f, range(0.16, 0.8, 14).map((v): P2 => [v, k * 0.36]), 1.6, 0.6); }
  for (const v of [0.1, 0.86]) brace(d, `Cross${v}`, f, range(-0.8, 0.8, 16).map((t): P2 => [v, t]), 1.8, 0.6);
  return d;
}
/** Outline of the lid seen from behind and above, grown by the gap. */
const lidHole = (grow: number): [Plane, Edge[]] => {
  const s = Math.SQRT1_2, V = [0, 0.004, 0.015, 0.035, 0.06, 0.09, 0.12, ...range(0.18, 0.84, 12), 0.89, 0.93, 0.96, 0.98, 0.993, 1], flat = (p: P3): P2 => [p[2], (p[0] + 69.6) * s + (p[1] - 42.5) * s];
  const half = V.map((v): P2 => { const [z, h] = flat(lidAt(v, lidWidth(v))); return [z + grow, h + (v < 0.1 ? grow * (1 - v / 0.1) : v > 0.9 ? -grow * ((v - 0.9) / 0.1) : 0)]; }), w = half[0], e = half[half.length - 1];
  const mid = (p: P2, q: P3): P2[] => range(1, -1, 10).map((t): P2 => [p[0] * t, mix(flat(q)[1] + (p === w ? grow : -grow), p[1], Math.abs(t) ** 2.4)]);
  return [{ o: [-69.6, 42.5, 0], u: [0, 0, 1], v: [s, s, 0] }, [half, mid(e, lidAt(1, 0)), [...half].reverse().map(([z, h]): P2 => [-z, h]), mid(w, lidAt(0, 0)).reverse()]];
};

function rearPanel() {
  const d = new Body(), yc = curve([-44, 41.7], [-56, 42.4], [-65.5, 42.9], [-69.6, 42.5], [-74, 42.1], [-79, 41.3]), [plane, hole] = lidHole(0.13);
  d.sheet("Deck", PAINT, range(-44.5, -78.5, 18).map((x) => [X(x), range(1, -1, 30).map((t): P2 => [(innerZ(x) + 0.05) * t, mix(yc(x), innerY(x) - 0.02, Math.abs(t) ** 2.3)])]), SHEET);
  const sill = range(-1, 1, 26).map((t): P2 => { const p = rearBase(t * 0.998); return [p[2], p[0] - 0.15]; });
  d.cut("Deck", Y(0), [sill, ...join(sill[26], [34, -40], [-34, -40], sill[0])], 36, 12);
  d.cut("Deck", plane, hole, -12, 24);
  // The front edge of the deck turns up to the rear window opening.
  const foot = range(-0.97, 0.97, 30).map((t) => { const p = rearBase(t), x = p[0] - 0.16; return { top: p[1], p: [x, mix(yc(x), innerY(x), Math.min(1, Math.abs(p[2]) / innerZ(x)) ** 2.3) - 0.06, p[2]] as P3 }; });
  d.strip("WindowSill", PAINT, foot.map((f) => f.p), () => [0, 1, 0], ([, y, z]) => Math.max(0.15, foot.find((f) => f.p[2] === z)!.top - y));
  // Between the fenders below the lid. It wraps around the rear corners to meet the quarter panels.
  const xc = curve([12.8, -96.3], [14, -96.8], [18, -97.2], [22, -96.7], [26.9, -95.9], [31.4, -95.6], [34.5, -94.4], [35.6, -93.5]), edge = curve([12.8, -95.6], [14, -96.1], [18, -96.5], [22, -95.9], [27, -94.8], [31.4, -94.5], [34.3, -93.4], [35.6, -92.4]), ridge = curve([12.8, -96.2], [15, -97.1], [19, -97.2], [22, -96.6], [26.5, -95.5], [30, -94.9], [35.6, -94.6]);
  const across = (y: number, z: number) => mix(xc(y), edge(y), (z / 25.6) ** 2.4), [, ly, lz] = TAILLAMP, ring = (y: number) => Math.sqrt(Math.max(0, (TAIL_R - 0.03) ** 2 - (ly - y) ** 2));
  d.sheet("Pan", PAINT, [12.9, 13.6, 15, 17, 19, 21, 23, 25, 27, 28.5, 29.8, 30.8].map((y) => {
    const zs = sideZ(END, y), half: P2[] = [...[0, 18, 36, 54, 72, 90].map((a): P2 => { const t = (a * Math.PI) / 180; return [zs - 2.9 * (1 - Math.cos(t) ** 0.85), mix(END, ridge(y), Math.sin(t) ** 0.85)]; }), [27.6, mix(ridge(y), edge(y), 0.45)], [25.6, edge(y)], ...[22, 18, 13, 7].map((z): P2 => [z, across(y, z)])];
    return [Y(y), [...half, [0, xc(y)], ...[...half].reverse().map(([z, x]): P2 => [-z, x])]];
  }), -SHEET);
  // Beside the tail lamp housings: between the lid and the housing, and the small corner out to the side.
  for (const k of [-1, 1]) d.sheet(`PanTop${k}`, PAINT, [30.3, 30.7, 31.2, 32, 32.8, 33.6, 34.3].map((y) => { const e = lz - ring(Math.min(y, ly)), half: P2[] = [[e, mix(edge(y), ridge(y), (e - 25.6) / 3.4)], [25.6, edge(y)], [24.4, across(y, 24.4)], [23, across(y, 23)]]; half[0] = [Math.max(e, 25.9), half[0][1]]; return [Y(y), half.map(([z, x]): P2 => [k * z, x + 0.012])]; }), k * -SHEET);
  const tail = section(END, lower(END)), top = tail.slice(tail.findIndex((p) => p[1] > 37)).sort((a, b) => a[0] - b[0]), edgeY = (z: number) => { const i = Math.max(1, top.findIndex((p) => p[0] >= z)); return mix(top[i - 1][1], top[i][1], (z - top[i - 1][0]) / (top[i][0] - top[i - 1][0])); };
  for (const k of [-1, 1]) d.sheet(`Web${k}`, PAINT, [25.14, 25.5, 25.9, 26.4, 26.9, 27.4, 27.9].map((z) => { const y = edgeY(z) - 0.02, x = mix(edge(34.2), ridge(34.2), Math.max(0, z - 25.6) / 3.4) + 0.012, low = Math.min(34.2, y - 0.4); return [Z(k * z), [[END + 0.06, y], [mix(END, x, 0.5), y - 0.04 - (y - low) * 0.12], [mix(END, x, 0.9), mix(y, low, 0.5)], [x, low]]]; }), SHEET);
  for (const k of [-1, 1]) d.sheet(`Corner${k}`, PAINT, [30.3, 30.7, 31.2, 31.9, 32.5, 33.2].map((y) => { const zs = sideZ(END, y), e = Math.min(zs - 0.15, lz + ring(y)), x = mix(ridge(30.8) + 0.012, END - 0.6, (y - 30.3) / 2.9); return [Y(y), [0, 30, 60, 90].map((a): P2 => { const t = (a * Math.PI) / 180; return [k * (zs - (zs - e) * (1 - Math.cos(t))), mix(END, x, Math.sin(t))]; })]; }), k * -SHEET);
  for (const b of ["Pan", "PanTop-1", "PanTop1"]) d.cut(b, plane, hole, -14, 28);
  // Room for the end of the frame, hidden by the bumper.
  d.cut("Pan", X(0), join([-22.6, 5], [22.6, 5], [22.6, 16.7], [-22.6, 16.7], [-22.6, 5]), 85, 25);
  d.strip("PanEdge", PAINT, range(-22.6, 22.6, 14).map((z): P3 => [across(16.7, Math.abs(z)), 16.7, z]), () => [1, 0, 0], 1);
  return d;
}

// ---- inside and underneath ----
const IRON = 0x3c4245;
function floor() {
  const d = new Body(0.4), half = [0, 2.5, 4.4, 5.2, 6.2, 7.5, 8.8, 9.8, 10.8, 12.4], ribs = [14, 17.6, 21.2, 24.8].flatMap((a) => [-1.15, -0.8, -0.45, 0, 0.45, 0.8, 1.15].map((b) => a + b)), trunk = [0, 1.8, ...[3.6, 10, 16.4].flatMap((a) => [-1.35, -0.9, -0.5, 0, 0.5, 0.9, 1.35].map((b) => a + b)), 20, 24, 28, 31].sort((p, q) => p - q);
  const pan = (name: string, xs: number[], zs: number[]) => d.sheet(name, IRON, xs.map((x) => [X(x), [...[...zs].reverse().filter((z) => z > 0).map((z) => -z), ...zs].map((z): P2 => [z, floorAt(x, z)])]), -SHEET);
  pan("Front", [35, 33.6, 32.2, 30.8, 29, 27, 25, 23.5, 22, 20.5, 14, 6, -2, -10, -18, -24.5, -26, -27.5, -29, -31, -33, -35, -37.5], [...half, ...ribs, 27.6, 31]);
  pan("Kick", [-37.5, -39, -41, -43, -45, -47, -51, -56, -60, -62, -64, -66, -67.5], [0, 8, 16, 24, 31]);
  pan("Trunk", [-67.5, -69, -70.3, -71.5, -76, -82, -88, -89.5, -90.8, -92, -95], trunk);
  // Room for the wheelhouses.
  for (const body of ["Kick", "Trunk"]) for (const k of [-1, 1]) d.cut(body, Y(0), join([k * 23.3, -73.4], [k * 40, -73.4], [k * 40, -42.1], [k * 23.3, -42.1], [k * 23.3, -73.4]), 8, 30);
  d.cut("Trunk", Y(0), join([-2, -90.6], [2, -90.6], [2, -99], [-2, -99], [-2, -90.6]), 8, 30); // fuel filler
  for (const z of [-9.5, 9.5]) d.box([-82, 22.4, z], [20, 0.5, 1.6], { new: `Brace${z}`, color: IRON });
  return d;
}
function firewall() {
  const d = new Body(0.4), ys = [20, 22, 24, 26, 28, 29.4, 30, 30.6, 31.2, 33, 35, 37, 37.6, 38.2, 38.8, 40, 41.5, 43, 45], zs = range(-30.5, 30.5, 36);
  // Two pressed ribs across the panel make it stiff.
  const rib = (y: number) => 0.28 * Math.max(0, 1 - Math.abs(y - 30.3) / 0.9, 1 - Math.abs(y - 37.9) / 0.9);
  d.sheet("Firewall", PAINT, ys.map((y) => [Y(y), zs.map((z): P2 => [z, firewallX(y, z) + rib(y) * Math.min(1, Math.max(0, (27 - Math.abs(z)) / 3))])]), SHEET);
  const under = range(-1, 1, 24).map((t): P2 => { const p = hoodAt(0, t); return [p[2], p[1] - 0.75]; });
  d.cut("Firewall", X(0), [under, ...join(under[24], [34, 41], [34, 50], [-34, 50], [-34, 41], under[0])], -50, 25);
  d.cut("Firewall", X(0), [...join([-9.4, 21], [-9.4, 15], [9.4, 15], [9.4, 21]), [[9.4, 21], [8.8, 24], [6.8, 26.6], [4, 27.7], [0, 28], [-4, 27.7], [-6.8, 26.6], [-8.8, 24], [-9.4, 21]]], -50, 25);
  d.cut("Firewall", X(0), rounded(-13.7, 25.5, 4, 4.4, 1.9), -50, 25); // steering column
  d.cut("Firewall", X(0), rounded(4.4, 38.4, 3.4, 5.6, 0.5), -50, 25); // heater duct
  d.cut("Firewall", X(0), rounded(-13.1, 32.4, 5.2, 2.6, 0.5), -50, 25); // brake master cylinder
  return d;
}
/** Apron between the engine and the front wheel: a flange under the fender edge, a pressed rib, and an arch over the tire that reaches in to a wall beside it.
    No source shows its shape. The arch is drawn plain, clear of the tire, under the battery tray and above the upper arm. */
function innerFender() {
  const d = new Body(0.4), low = (x: number) => 16 + 11.8 * Math.max(0, 1 - Math.abs((x - XF) / 16) ** 2.2);
  d.folded("Apron", DARK, [36.4, 39, 41, 42, 43, 44.5, 46.5, 49, 52, 55, 57.75, 60.5, 63.5, 66.5, 69, 71, 72.5, 73.5, 74.5].map((x) => {
    const t = innerY(x) - 0.95, z = innerZ(x), w = Math.max(26.7, z - 0.6), b = low(x), m = (k: number) => mix(b, t, k);
    return [X(x), [[z + 0.12, t + 0.7], [z + 0.12, t], [w, t - 0.8], [26.75, m(0.78)], [26.75, m(0.64)], [26.45, m(0.6)], [26.45, m(0.5)], [26.75, m(0.46)], [26.75, b], [27.5, b - 0.02]]];
  }), -SHEET);
  d.folded("Arch", DARK, range(XF - 15.9, XF + 15.9, 26).map((x) => {
    const b = low(x), under = Math.min(b - 0.15, 26.1), foot = 15.2 + 6.8 * Math.max(0, 1 - Math.abs((x - XF) / 14) ** 3);
    return [X(x), [[26.77, b], [25.55, under], [21.2, under - 0.05], [21, under - 0.3], [21, foot], [20.5, foot - 0.02]]];
  }), -SHEET);
  return d;
}
function radiatorSupport() {
  const d = new Body(0.4), T = 0.1, at = 69.5;
  const half: P2[] = [[0, 39.2], [19.5, 39.2], [23.6, 37.6], [26.6, 37.2], [26.6, 23], [25.2, 21], [25.2, 18.4], [0, 18.4]];
  d.outline(X(at), join(...half, ...[...half].reverse().slice(1).map(([z, y]): P2 => [-z, y])));
  d.run("solid.extrude", { distance: mm(T), operation: "new", body_name: "Support" });
  d.tint(DARK, "Support");
  for (const e of [rounded(0, 29.6, 22.5, 16.8, 0.6), ...[-1, 1].flatMap((k) => [rounded(k * 19, 24, 5.5, 7, 1), rounded(k * 19.2, 33, 4, 3.4, 1.2)])]) d.cut("Support", X(at), e, -2, 4);
  // Edges turned forward, and the shelf the hood closes on.
  for (const [n, a, b] of [["Top", [-19.5, 39.2], [19.5, 39.2]], ["Bottom", [25.2, 18.4], [-25.2, 18.4]], ["Left", [-26.6, 23], [-26.6, 37.2]], ["Right", [26.6, 37.2], [26.6, 23]]] as [string, P2, P2][]) d.strip(n, DARK, [[at + 0.02, a[1], a[0]], [at + 0.02, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2], [at + 0.02, b[1], b[0]]], () => [1, 0, 0], n === "Top" ? 2.4 : 1.1);
  for (const [n, x, y, w, h] of [["U", 0, 38.15, 22.5, 0.35], ["D", 0, 21.05, 22.5, 0.35], ["L", -11.4, 29.6, 0.35, 16.8], ["R", 11.4, 29.6, 0.35, 16.8]] as [string, number, number, number, number][]) d.box([at + 0.3, y, x], [0.5, h, w], { new: `Rim${n}`, color: DARK });
  return d;
}
/** Wheelhouse over the rear tire. The outer side follows the wheel opening. */
function wheelhouse() {
  const d = new Body(0.4), z0 = 23.25, z1 = 33.5, R = 15.5, t = SHEET, c: P3 = [XR, WHEEL_Y, 0], n = REAR_OPENING.length;
  const out: P2[] = [[6.5, z0], [R - 1.6, z0], ...arc(R - 1.6, z0 + 1.6, 1.6, -60, 0, 4), [R, (z0 + z1) / 2 - 0.6], [R + 0.22, (z0 + z1) / 2 - 0.2], [R + 0.22, (z0 + z1) / 2 + 0.2], [R, (z0 + z1) / 2 + 0.6], ...arc(R - 0.9, z1 - 0.9, 0.9, 0, 90, 4), [8, z1]];
  const back = out.map(([r, z]): P2 => [r - (r > R - 1.7 ? t : 0), z < z0 + 1.6 ? z + t : z > z1 - 0.95 ? z - t : z]);
  d.lathe([...out, ...back.reverse()], c, [0, 0, 1], { new: "House", color: IRON });
  d.cut("House", Z(0), join([XR - 20, -10], [XR + 20, -10], [XR + 20, 11.4], [XR - 20, 11.4], [XR - 20, -10]), 20, 20);
  d.cut("House", Z(0), join([XR - 20, -10], [XR + 20, -10], [XR + 20, 12.3], [XR - 20, 12.3], [XR - 20, -10]), 20, 4.5); // clear of the parking brake cable
  d.cut("House", Z(0), [[...REAR_OPENING].map(([x, y]): P2 => [x, y - 0.05]), ...join([REAR_OPENING[n - 1][0], REAR_OPENING[n - 1][1] - 0.05], [-38, 2], [-76, 2], [REAR_OPENING[0][0], REAR_OPENING[0][1] - 0.05])], 30, 8);
  return d;
}

// ---- glass ----
const GLASS = 0.22;
function windshield() {
  const d = new Body(0.4);
  rows(d, "Glass", C.glass, windshieldAt, range(0, 1, 8), WIDE, GLASS);
  return d;
}
const TIP = 0.6;
function rearWindow() {
  // Fine facets, so the edge stays within a few thousandths of an inch of the line the seal and the roof follow.
  const d = new Body(0.1);
  // Stations stand on lines out from the roof's axis, like the roof's own, so the round top corners keep their shape: a flat row across
  // the glass would have to squash them into its plane. The pane runs out to its edge line (|t| = 1), the same line the seal and roof use.
  const g = rearGlassAt, of = (p: P3) => angle(p[2], p[1]), end = (v: number) => of(g(v, 1));
  const tAt = (v: number, a: number) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (of(g(v, m)) < a) lo = m; else hi = m; } return (lo + hi) / 2; };
  const vFrom = (a: number) => { if (a <= end(0)) return 0; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (end(m) < a) lo = m; else hi = m; } return hi; };
  const station = (a: number): [Plane, P2[]] => {
    const r = (a * Math.PI) / 180, k = Math.abs(a), v0 = vFrom(k);
    return [{ o: [0, AXIS, 0], u: [1, 0, 0], v: [0, Math.cos(r), Math.sin(r)] }, range(v0, 1, 16).map((v): P2 => { const p = g(v, tAt(v, k)); return [p[0], Math.hypot(p[2], p[1] - AXIS)]; })];
  };
  // Stations evenly spaced along the edge (center of the top, 0; start of the round corner, CORNER_T; top of the post, 1; base, 2), and no
  // two more than `most` degrees apart: the loft's edge runs through every station's end, so it follows the round corner closely. No station
  // sits exactly on the top of the post, where the corner's curvature changes: the loft wrinkles there.
  const edge = (p: number) => (p <= 1 ? g(0, p) : g(p - 1, 1)), P = range(0, 2, 4000), turn = P.map((p) => of(edge(p))), run = [0];
  for (let i = 1; i < P.length; i++) run.push(run[i - 1] + Math.hypot(...sub(edge(P[i]), edge(P[i - 1]))));
  const stretch = (a0: number, a1: number, most: number) => {
    const i0 = turn.findIndex((a) => a >= a0), i1 = turn.findIndex((a) => a >= a1), angleAt = (s: number) => { const j = Math.max(i0 + 1, run.findIndex((r) => r >= s)); return mix(turn[j - 1], turn[j], (s - run[j - 1]) / (run[j] - run[j - 1])); };
    for (let n = Math.ceil((a1 - a0) / most); ; n++) {
      const A = range(run[i0], run[i1], n).map(angleAt);
      A[0] = a0; A[n] = a1;
      if (A.every((a, i) => !i || a - A[i - 1] <= most)) return A;
    }
  };
  const round = of(edge(CORNER_T)), foot = end(1);
  const A = [...stretch(0, round, 4), ...stretch(round, foot - 3, 1.9).slice(1), ...range(foot - 3, foot - TIP, 6).slice(1)];
  d.halves("Glass", C.glass, A, station, GLASS);
  // Short of the lower corners the stations get too short for the loft to stay smooth, so the last one ends 0.6 degrees early and the pane
  // is closed to a point exactly in each corner by a loft from that end face.
  for (const k of [-1, 1]) {
    const [{ o, u, v }, c] = station(k * A[A.length - 1]), q = c[8], n = unit([c[9][0] - c[7][0], c[9][1] - c[7][1], 0]);
    const on = ([a, b]: P2): P3 => [o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b];
    const face = on([q[0] - n[1] * GLASS * 0.5, q[1] + n[0] * GLASS * 0.5]), tip = `Tip${k}`; // halfway into the thickness, as Body.sheet offsets it
    d.run("sketch.create", { plane: { origin: at(g(1, k)), x_dir: dir(u), y_dir: dir(v) }, name: tip });
    d.run("sketch.point", { point: [0, 0] });
    d.run("sketch.finish");
    d.run("solid.loft", { sections: [{ face: at(face), body: "Glass" }, { sketch: tip, point: "p1" }], operation: "join", targets: ["Glass"] });
  }
  return d;
}
/** Flat side glass in its leaning plane. Points are (x, height). */
function pane(name: string, pts: P2[][]) {
  const d = new Body(0.4), v = unit([0, 14.6, -5.5]), o: P3 = [0, 42, glassZ(42) - 0.1];
  d.outline({ o, u: [1, 0, 0], v }, pts.map((e) => e.map(([x, y]): P2 => [x, (y - 42) / v[1]])));
  d.run("solid.extrude", { distance: mm(GLASS), operation: "new", body_name: name });
  d.tint(C.glass, name);
  return d;
}
const under = (x: number): P2 => [x, railY(x) - 0.7], quarterEdge = range(0.06, 0.97, 10).map(quarterGlassEdge);

export const bodyParts: Record<string, () => Design> = {
  bodyFender: fender, bodyDoor: doorPanel, bodyQuarter: quarter, bodyHood: hood, bodyFrontPanel: frontPanel, bodyGrilleOpening: grilleOpening, bodyCowl: cowl, bodyRoof: roof, bodyRoofPost: roofPost, bodyDoorOpening: doorOpening, bodyFloor: floor, bodyFirewall: firewall, bodyInnerFender: innerFender, bodyRadiatorSupport: radiatorSupport, bodyWheelhouse: wheelhouse, bodyTrunkLid: trunkLid, bodyRearPanel: rearPanel,
  bodyWindshield: windshield, bodyRearWindow: rearWindow,
  bodyVentGlass: () => pane("Vent", join(...ventOutline, ventOutline[0])),
  bodyDoorGlass: () => pane("Door", join([-16.2, 42], [10.8, 42.1], under(10.8), under(-3), under(-15.05), [-16.2, 42])),
  bodyQuarterGlass: () => pane("Quarter", [...join([-36.7, 42], [-16.6, 42], [-15.6, quarterEdge[0][1]], quarterEdge[0]), quarterEdge, [quarterEdge[10], [-36.7, 42]]]),
};
