// SolidCraft designs for the body shell. Every panel is sheet metal with real thickness, lofted through stations of the master surface in
// ../body.ts and cut along the panel gaps read off photos. Sizes without a source there are estimates.
import { C } from "../kit";
import { BELT, DARK, DOOR_BOTTOM, FRONT_OPENING, HEADLAMP, NOSE_R, NOSE_X, PAINT, REAR_OPENING, ROOF, TAILLAMP, TAILLAMP_R, TAIL_R, between, curve, doorFront, doorRear, glassEdge, glassZ, grilleTop, header, hoodAt, innerY, innerZ, lidAt, lidWidth, mix, noseX, railY, railZ, range, rearBase, rearGlassAt, rearTop, roofEnd, roofOver, section, sideZ, windowRear, windshieldBase } from "../body";
import { Design, at, mm, type P2, type P3 } from "./sc";

/** Thickness of the sheet. Ford's panels are about 0.036 in; a little more keeps both faces apart on screen. */
const SHEET = 0.05, GAP = 0.09;
const dir = ([x, y, z]: P3) => [x, -z, y], sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
/** Where a flat outline lies: origin and the two directions its points count along. */
interface Plane { o: P3; u: P3; v: P3 }
const X = (x: number): Plane => ({ o: [x, 0, 0], u: [0, 0, 1], v: [0, 1, 0] }), Y = (y: number): Plane => ({ o: [0, y, 0], u: [0, 0, 1], v: [1, 0, 0] }), Z = (z: number): Plane => ({ o: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0] });
type Edge = P2[];

class Body extends Design {
  private k = 0;
  private paint = new Map<number, string[]>();
  constructor(chord = 0.25) { super(chord); }
  tint(color: number, name: string) { this.paint.set(color, [...(this.paint.get(color) ?? []), name]); }
  /** Closed outline from edges that meet end to end. Two points make a line, more a smooth curve. */
  outline({ o, u, v }: Plane, edges: Edge[]) {
    const name = `B${++this.k}`;
    this.run("sketch.create", { plane: { origin: at(o), x_dir: dir(u), y_dir: dir(v) }, name });
    for (const e of edges) this.run(e.length === 2 ? "sketch.line" : "sketch.spline.fit_point", { points: e.map(([a, b]) => [mm(a), mm(b)]) });
    this.run("sketch.finish");
    return name;
  }
  loft(name: string, color: number, stations: [Plane, Edge[]][]) {
    this.run("solid.loft", { sections: stations.map(([p, e]) => ({ sketch: this.outline(p, e) })), operation: "new", body_name: name });
    this.tint(color, name);
  }
  /** Sheet through open curves, one per station. `t` counts to the left of the curve's direction. */
  sheet(name: string, color: number, stations: [Plane, P2[], number?][], t: number) {
    this.loft(name, color, stations.map(([p, c, k = 1]) => {
      const inner = c.map((q, i): P2 => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - ((b[1] - a[1]) / l) * t * k, q[1] + ((b[0] - a[0]) / l) * t * k]; });
      return [p, [c, [c[c.length - 1], inner[inner.length - 1]], [...inner].reverse(), [inner[0], c[0]]]];
    }));
  }
  /** Flat strip along a path: a rolled edge or flange. `to` is the direction it reaches. */
  strip(name: string, color: number, path: P3[], to: (p: P3, i: number) => P3, width: number, t = SHEET) {
    this.loft(name, color, path.map((p, i) => {
      const u = unit(to(p, i)), along = sub(path[Math.min(path.length - 1, i + 1)], path[Math.max(0, i - 1)]), v = unit(cross(along, u));
      const q: P2[] = [[0, 0], [width, 0], [width, t], [0, t]];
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
const join = (...p: P2[]): Edge[] => p.slice(1).map((b, i) => [p[i], b]);
const IN = (): P3 => [0, 0, -1], DOWN = (): P3 => [0, -1, 0];

/** Side panel between two places along the car. */
const side = (d: Body, name: string, xs: number[]) => d.sheet(name, PAINT, xs.map((x) => [X(x), section(x)]), SHEET);
const door = { front: range(8, 43, 14).map((y): P2 => [doorFront(y), y]), rear: range(8, 43, 14).map((y): P2 => [doorRear(y), y]) };
const shift = (l: P2[], dx: number) => l.map(([x, y]): P2 => [x + dx, y]);
/** Rolled edge along a gap, following the skin. */
const rolled = (d: Body, name: string, l: P2[], y0: number, y1: number) => d.strip(name, PAINT, l.filter(([, y]) => y >= y0 && y <= y1).map(([x, y]): P3 => [x, y, sideZ(x, y) - 0.02]), IN, 0.7);

function fender() {
  const d = new Body(), n = FRONT_OPENING.length;
  side(d, "Fender", [...range(25.4, 40, 9), ...range(41.2, 74, 27), ...range(75, NOSE_X, 8)]);
  d.cut("Fender", Z(0), [shift(door.front, GAP), ...join([door.front[14][0] + GAP, 43], [20, 43], [20, 8], [door.front[0][0] + GAP, 8])], 10, 35);
  d.cut("Fender", Z(0), [[...FRONT_OPENING], ...join(FRONT_OPENING[n - 1], [84, 16.6], [84, 0], [20, 0], [20, 9.4], FRONT_OPENING[0])], 10, 35);
  d.strip("ArchLip", PAINT, FRONT_OPENING.map(([x, y]): P3 => [x, y, sideZ(x, y) - 0.02]), IN, 0.9);
  rolled(d, "DoorEdge", shift(door.front, GAP), 10, 36);
  d.strip("HoodEdge", PAINT, range(36, 80, 16).map((x): P3 => [x, innerY(x), innerZ(x)]), DOWN, 0.9);
  // Round nose behind the headlamp door, closed but for the lamp bucket.
  d.lathe([[NOSE_R - SHEET, 0], [NOSE_R, 0], [NOSE_R, 1.45], [NOSE_R - 0.05, 1.5], [3.65, 1.5], [3.65, 1.45], [NOSE_R - SHEET, 1.45]], [NOSE_X + 0.04, HEADLAMP[1], HEADLAMP[2]], [1, 0, 0], { new: "Nose", color: PAINT });
  return d;
}

function doorPanel() {
  const d = new Body();
  side(d, "Door", range(-17, 30.8, 18));
  d.cut("Door", Z(0), [shift(door.front, -GAP), ...join([door.front[14][0] - GAP, 43], [36, 43], [36, 8], [door.front[0][0] - GAP, 8])], 10, 35);
  d.cut("Door", Z(0), [shift(door.rear, GAP), ...join([door.rear[14][0] + GAP, 43], [-22, 43], [-22, 8], [door.rear[0][0] + GAP, 8])], 10, 35);
  d.cut("Door", Z(0), join([-22, 5], [36, 5], [36, DOOR_BOTTOM], [-22, DOOR_BOTTOM + 0.35], [-22, 5]), 10, 35);
  rolled(d, "FrontEdge", shift(door.front, -GAP), 12.5, 38);
  rolled(d, "RearEdge", shift(door.rear, GAP), 12.8, 40);
  d.strip("LowerEdge", PAINT, range(doorRear(12.5) + GAP, doorFront(12.3) - GAP, 8).map((x): P3 => [x, mix(DOOR_BOTTOM + 0.3, DOOR_BOTTOM, (x + 16) / 45), sideZ(x, DOOR_BOTTOM) - 0.02]), IN, 0.9);
  return d;
}

/** The quarter panel ends here; the rear panel and the tail lamp housing take over. */
export const END = -92.9;
function quarter() {
  const d = new Body(), n = REAR_OPENING.length;
  side(d, "Quarter", [...range(-13.2, -22, 4), ...range(-22.7, -32, 14), ...range(-34, -84, 22), ...range(-85.2, END, 6)]);
  d.cut("Quarter", Z(0), [shift(door.rear, -GAP), ...join([door.rear[14][0] - GAP, 43], [-8, 43], [-8, 8], [door.rear[0][0] - GAP, 8])], 10, 35);
  d.cut("Quarter", Z(0), [[...REAR_OPENING], ...join(REAR_OPENING[n - 1], [-8, 9.9], [-8, 0], [-100, 0], [-100, 14.9]), [[-100, 14.9], [-93, 14.3], [-88, 13.6], [-82, 12.8], [-77, 12.3], REAR_OPENING[0]]], 10, 35);
  d.strip("ArchLip", PAINT, REAR_OPENING.map(([x, y]): P3 => [x, y, sideZ(x, y) - 0.02]), IN, 0.9);
  rolled(d, "DoorEdge", shift(door.rear, -GAP), 10, 40);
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

function hood() {
  const d = new Body();
  rows(d, "Hood", PAINT, hoodAt, [...range(0, 0.6, 9), ...range(0.65, 1, 13)], WIDE);
  for (const k of [-1, 1]) d.strip(`Side${k}`, PAINT, range(0.02, 0.94, 18).map((u) => hoodAt(u, k * 0.999)), DOWN, 0.8);
  d.strip("Nose", PAINT, range(-1, 1, 20).map((t) => { const p = hoodAt(1, t); return [p[0] - 0.02, p[1], p[2]]; }), () => [-1, 0, 0], 0.8);
  d.strip("Back", PAINT, range(-1, 1, 20).map((t) => hoodAt(0, t)), DOWN, 0.6);
  return d;
}

function frontPanel() {
  const d = new Body(), zs = range(-34, 34, 30), top = (z: number): P2 => { const a = Math.abs(z), p = hoodAt(1, Math.min(1, a / 23.2)); return [p[0] + 0.05, a < 23.2 ? p[1] - 0.16 : mix(p[1] - 0.16, 30.4, (a - 23.2) / 10.8)]; };
  const face = (z: number): P2[] => { const a = top(z), x = noseX(Math.abs(z)), y = grilleTop(Math.abs(z)); return [a, [mix(a[0], x, 0.45), mix(a[1], y, 0.25)], [mix(a[0], x, 0.85), mix(a[1], y, 0.65)], [x, y]]; };
  d.sheet("Panel", PAINT, zs.map((z) => [Z(z), face(z)]), -SHEET);
  d.strip("Edge", PAINT, zs.map((z): P3 => [noseX(Math.abs(z)), grilleTop(Math.abs(z)), z]), () => [-1, 0, 0], 1.2);
  // Pan behind the bumper.
  d.sheet("Pan", PAINT, range(-33, 33, 14).map((z) => { const x = noseX(Math.abs(z)); return [Z(z), [[x - 1.6, 17.6], [x - 1.3, 16.8], [x - 1.9, 15.6], [x - 4.5, 14.6], [x - 8, 14.4]]]; }), -SHEET);
  return d;
}
function grilleOpening() {
  const d = new Body(0.5);
  d.sheet("Opening", DARK, range(-33, 33, 22).map((z) => { const x = noseX(Math.abs(z)), y = grilleTop(Math.abs(z)); return [Z(z), [[x - 1.1, y], [x - 4, y - 0.4], [x - 6.4, y - 1.8], [x - 6.9, mix(y, 17.6, 0.5)], [x - 6.4, 19], [x - 4, 17.8], [x - 1.8, 17.5]]]; }), -SHEET);
  return d;
}

function cowl() {
  const d = new Body(), back = (t: number) => { const p = windshieldBase(t); return [p[0] + 0.2, p[1] - 0.45, p[2]] as P3; }, front = (t: number) => { const p = hoodAt(0, t); return [p[0] - 0.12, p[1] - 0.12, p[2]] as P3; };
  d.sheet("Cowl", PAINT, range(0, 1, 4).map((v) => row((t) => between(front(t), back(t), v), WIDE, [0.35, 0.94, 0])), SHEET);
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
  const d = new Body(), S = range(0, 1, 40), front = S.map(header), back = [...S.map(rearTop), ...S.slice(1).map(roofEnd)], post = S.map(windowRear);
  const along = (a: number, x0: number, x1: number, n: number): [Plane, P2[]] => { const r = (a * Math.PI) / 180, k = Math.abs(a); return [{ o: [0, AXIS, 0], u: [1, 0, 0], v: [0, Math.cos(r), Math.sin(r)] }, range(0, 1, n).map((t): P2 => { const x = mix(x0, x1, t < 0.5 ? t ** 1.15 * 2 ** 0.15 : t); return [x, reach(x, k)]; })]; };
  const A = [...range(0, 30, 6), ...range(34, 50, 5), 52, 54, 56, RAIL], all = [...A.slice(1).reverse().map((a) => -a), ...A];
  d.sheet("Roof", ROOF, all.map((a) => along(a, crossing(front, Math.abs(a)), crossing(back, Math.abs(a)), 26)), SHEET);
  const P = range(RAIL, angle(roofEnd(1)[2], roofEnd(1)[1]) - 1.2, 12);
  for (const k of [-1, 1]) {
    d.sheet(`Post${k}`, ROOF, P.map((a) => along(k * a, crossing(post, a), crossing(back, a), 10)), SHEET);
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
  d.sheet("Deck", PAINT, range(-44.5, -78.5, 18).map((x) => [X(x), range(1, -1, 30).map((t): P2 => [innerZ(x) * t, mix(yc(x), innerY(x), Math.abs(t) ** 2.3)])]), SHEET);
  const sill = range(-1, 1, 26).map((t): P2 => { const p = rearBase(t * 0.998); return [p[2], p[0] - 0.15]; });
  d.cut("Deck", Y(0), [sill, ...join(sill[26], [34, -40], [-34, -40], sill[0])], 36, 12);
  d.cut("Deck", plane, hole, -12, 24);
  // Between the fenders below the lid. It wraps around the rear corners to meet the quarter panels.
  const xc = curve([12.8, -96.3], [14, -96.8], [18, -97.2], [22, -96.7], [26.9, -95.9], [31.4, -95.6], [34.5, -94.4], [35.6, -93.5]), edge = curve([12.8, -95.6], [14, -96.1], [18, -96.5], [22, -95.9], [27, -94.8], [31.4, -94.5], [34.3, -93.4], [35.6, -92.4]), ridge = curve([12.8, -96.2], [15, -97.1], [19, -97.2], [22, -96.6], [26.5, -95.5], [30, -94.9], [35.6, -94.6]);
  d.sheet("Pan", PAINT, [12.9, 13.6, 15, 17, 19, 21, 23, 25, 27, 28.5, 30, 31.2, 32.4, 33.6, 34.6].map((y) => {
    const low = y < 30.6, zs = low ? sideZ(END, y) : 30.6, x0 = low ? END : mix(ridge(y), edge(y), 0.1), half: P2[] = [[zs, x0], [zs - 0.12, mix(x0, ridge(y), 0.45)], [zs - 0.6, mix(x0, ridge(y), 0.82)], [zs - 1.6, ridge(y) + 0.04], [zs - 3, ridge(y)], [27.6, mix(ridge(y), edge(y), 0.35)], [25.6, edge(y)], ...[22, 18, 13, 7].map((z): P2 => [z, mix(xc(y), edge(y), (z / 25.6) ** 2.4)])];
    return [Y(y), [...half, [0, xc(y)], ...[...half].reverse().map(([z, x]): P2 => [-z, x])]];
  }), -SHEET);
  d.cut("Pan", plane, hole, -14, 28);
  d.strip("PanEdge", PAINT, range(-30, 30, 14).map((z): P3 => [mix(xc(12.9), edge(12.9), (Math.abs(z) / 30) ** 2.4) , 12.9, z]), () => [1, 0, 0], 1.2);
  return d;
}

// ---- glass ----
const GLASS = 0.22;
function windshield() {
  const d = new Body(0.4);
  rows(d, "Glass", C.glass, (v, t) => { const p = between(windshieldBase(t * 0.975), header(t * 0.975), mix(0.02, 0.98, v)), b = 0.7 * Math.sin(Math.PI * v); return [p[0] + b * 0.7, p[1] + b * 0.7, p[2]]; }, range(0, 1, 8), WIDE, GLASS);
  return d;
}
function rearWindow() {
  const d = new Body(0.4);
  rows(d, "Glass", C.glass, (v, t) => rearGlassAt(v, t * 0.99), range(0, 1, 14), WIDE, -GLASS);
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
const under = (x: number): P2 => [x, railY(x) - 0.7], quarterEdge = range(0.06, 0.97, 10).map((v): P2 => { const p = windowRear(v); return [p[0] + 0.6, p[1] - 0.45]; });

export const bodyParts: Record<string, () => Design> = {
  bodyFender: fender, bodyDoor: doorPanel, bodyQuarter: quarter, bodyHood: hood, bodyFrontPanel: frontPanel, bodyGrilleOpening: grilleOpening, bodyCowl: cowl, bodyRoof: roof, bodyRoofPost: roofPost, bodyTrunkLid: trunkLid, bodyRearPanel: rearPanel,
  bodyWindshield: windshield, bodyRearWindow: rearWindow,
  bodyVentGlass: () => pane("Vent", join([11.6, 42.2], [28.6, 42.4], [17.6, 55.8], [11.6, under(11.6)[1]], [11.6, 42.2])),
  bodyDoorGlass: () => pane("Door", join([-16, 42], [10.8, 42.1], under(10.8), under(-3), under(-14.8), [-16, 42])),
  bodyQuarterGlass: () => pane("Quarter", [...join([-35.8, 42], [-16.6, 42], [-15.6, quarterEdge[0][1]], quarterEdge[0]), quarterEdge, [quarterEdge[10], [-35.8, 42]]]),
};
