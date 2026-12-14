// SolidCraft designs for the outside trim and lamps. Frames are the ones ../body-trim.ts and lamps() in ../electrical.ts place them in.
// Bumper heights and overhangs are Ford's (research/factory-spec-sheet-1954.md). Every other size is an estimate, read off photos of
// two 1954 Crestline Victorias (credits in public/models/README.md) by matching the camera to the wheels.
import { arc, at, both as mirrored, Design, mm, rect, type P2, type P3 } from "./sc";

const CHROME = 0xe4e6e8, GROOVE = 0xb4b7ba, BLACK = 0x17171a, RED = 0xa81414, BLUE = 0x1c3f8c, WHITE = 0xe9e6da, STEEL = 0xa9adb1, RUBBER = 0x232325, CLEAR = 0xdfe6e6, MIRROR = 0xc4d2d8;
const dir = ([x, y, z]: P3) => [x, -z, y], range = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Outline from its right half, without doubling points on the center line. */
const both = (half: P2[]) => { const p = mirrored(half); return p.filter((q, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(q[0] - b[0], q[1] - b[1]) > 1e-6; }); };

/** Comes with Windows. Needed only to rebuild the crest, the V8 emblem and the plate. */
const FONT = "Arial Bold";

/** One cross section: origin, the two directions its points are given in, an outer curve and, for sheet metal, the way back. */
interface Section { o: P3; h: P3; v?: P3; outer: P2[]; inner?: P2[] }

class Trim extends Design {
  private k = 0;
  color(color: number, ...bodies: string[]) { this.run("appearance.assign", { bodies, color: `#${color.toString(16).padStart(6, "0")}` }); }
  /** Smooth body through cross sections. A section with only `outer` is one closed curve. */
  loft(name: string, color: number, sections: Section[], join?: string) {
    const names = sections.map(({ o, h, v = [0, 1, 0], outer, inner }) => {
      const n = `L${++this.k}`, p = (q: P2) => [mm(q[0]), mm(q[1])];
      this.run("sketch.create", { plane: { origin: at(o), x_dir: dir(h), y_dir: dir(v) }, name: n });
      if (!inner) this.run("sketch.spline.fit_point", { points: outer.map(p), periodic: true });
      else {
        this.run("sketch.spline.fit_point", { points: outer.map(p) });
        this.run("sketch.line", { points: [p(outer[outer.length - 1]), p(inner[0])] });
        this.run("sketch.spline.fit_point", { points: inner.map(p) });
        this.run("sketch.line", { points: [p(inner[inner.length - 1]), p(outer[0])] });
      }
      this.run("sketch.finish");
      return n;
    });
    this.run("solid.loft", { sections: names.map((sketch) => ({ sketch })), ...(join ? { operation: "join", targets: [join] } : { operation: "new", body_name: name }) });
    if (!join) this.color(color, name);
  }
  /** Raised letters on a plane: baseline center, reading direction, up. */
  letters(text: string, o: P3, right: P3, up: P3, height: number, depth: number, name: string, color: number) {
    const n = `T${++this.k}`;
    this.run("sketch.create", { plane: { origin: at(o), x_dir: dir(right), y_dir: dir(up) }, name: n });
    this.run("sketch.text", { text, at: [0, 0], height: mm(height), font: FONT, align: "center" });
    this.run("sketch.finish");
    this.run("solid.extrude", { distance: mm(depth), operation: "new", body_name: name });
    this.color(color, ...range(text.length).map((i) => (i ? `${name} (${i + 1})` : name)));
  }
  mirrorZ(...bodies: string[]) { this.run("solid.mirror", { bodies, plane: "XZ" }); }
  /** Copies about the x axis. */
  aroundX(count: number, features: string[]) { this.run("solid.pattern.circular", { features, axis: "X", count }); }
}

/** The same curve moved inward by the thickness of the sheet, running back. */
const back = (p: P2[], t: number): P2[] => p.map((q, i): P2 => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [q[0] + ((b[1] - a[1]) / l) * t, q[1] - ((b[0] - a[0]) / l) * t];
}).reverse();
/** Stations along a plan view path [x, z], each with the direction pointing out of the car. */
const along = (p: P2[], out: 1 | -1 = 1) => p.map((q, i) => {
  const a = i ? p[i - 1] : [q[0], -p[1][1]] as P2, b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { o: [q[0], 0, q[1]] as P3, h: [(out * Math.abs(b[1] - a[1])) / l, 0, Math.abs(b[0] - a[0]) / l] as P3 };
});
/** Rounded closed outline, between an ellipse (n 2) and a box. */
const oval = (cx: number, cy: number, a: number, b: number, n = 2.6, count = 12): P2[] => range(count).map((i) => {
  const t = (i / count) * 2 * Math.PI + Math.PI / count, c = Math.cos(t), s = Math.sin(t);
  return [cx + a * Math.sign(c) * Math.abs(c) ** (2 / n), cy + b * Math.sign(s) * Math.abs(s) ** (2 / n)];
});
/** Outline with its corners rounded off, for castings. */
const worn = (p: P2[], turns = 2): P2[] => (turns ? worn(p.flatMap((q, i): P2[] => { const b = p[(i + 1) % p.length]; return [[q[0] * 0.8 + b[0] * 0.2, q[1] * 0.8 + b[1] * 0.2], [q[0] * 0.2 + b[0] * 0.8, q[1] * 0.2 + b[1] * 0.8]]; }), turns - 1) : p);
const spoke = (m: Trim, name: string, r0: number, r1: number, w: number, x: number, d: number, color: number) => [90, 210, 330].forEach((a, i) => {
  const t = (a * Math.PI) / 180, [c, s] = [Math.cos(t), Math.sin(t)], p = (r: number, k: number): P2 => [r * c - k * s, r * s + k * c];
  m.extrude("x", [p(r0, -w / 2), p(r1, -w * 0.7), p(r1, w * 0.7), p(r0, w / 2)], x, d, { new: `${name}${i}`, color });
});

// ---- grille ----
/** Ring with three spokes around a bullet. Axis x, the front of the ring at 0. */
function grilleCenter() {
  const m = new Trim(0.25), o: P3 = [0, 0, 0], X: P3 = [1, 0, 0];
  m.lathe([[2.2, -0.75], [2.22, -0.3], [2.4, -0.04], [2.7, 0.04], [3.0, -0.08], [3.2, -0.38], [3.32, -0.9], [3.5, -1.8], [3.72, -2.9], [3.8, -4.2], [3.6, -4.2], [3.1, -1.6]], o, X, { new: "Ring", color: CHROME });
  m.lathe([[0, 0.3], [0.5, 0.25], [1.0, 0.08], [1.45, -0.24], [1.75, -0.68], [1.9, -1.2], [1.9, -1.6], [0, -1.6]], o, X, { new: "Bullet", color: CHROME });
  m.lathe([[0, -1.6], [3.1, -1.6], [3.1, -1.8], [0, -1.8]], o, X, { new: "Back", color: BLACK });
  spoke(m, "Spoke", 1.5, 2.45, 0.42, -0.75, 0.6, CHROME);
  return m;
}

/** Front edge of the grille bar, seen from above, and its upper and lower edge: z -> x, top, bottom. */
const BAR: [number, number, number, number][] = [
  [1.5, 88.0, 26.8, 23.4], [6, 87.8, 26.75, 23.4], [12, 87.3, 26.6, 23.35], [16.4, 86.8, 26.35, 23.2], [18.6, 86.5, 26.2, 22.75], [20.2, 86.2, 26.05, 21.95], [21.8, 85.9, 25.9, 21.45], [23.6, 85.5, 25.65, 21.6], [25.6, 84.95, 25.4, 21.85], [27.6, 84.3, 25.2, 21.95], [29.2, 83.6, 25.05, 22.0],
];
/** Right half of the grille bar with the rib along its lower edge, the lower bar and its teeth. Car frame. */
function grilleBar() {
  const m = new Trim(0.25), st = along(BAR.map(([z, x]) => [x, z]));
  m.loft("Bar", CHROME, st.map((s, i) => {
    const [, , t, b] = BAR[i], outer: P2[] = [[-3.6, t], [-2.2, t - 0.18], [-1.0, t - 0.75], [-0.25, t - 1.6], [0, t - 2.4], [-0.05, b + 0.4], [-0.45, b]];
    return { ...s, outer, inner: back(outer, -0.1) };
  }));
  m.loft("Rib", CHROME, st.map((s, i) => ({ ...s, outer: oval(0.0, BAR[i][3] + 0.25, 0.24, 0.26, 2, 8) })));
  const low = along([1.5, 8, 15, 21.4].map((z): P2 => [BAR.reduce((p, q) => (Math.abs(q[0] - z) < Math.abs(p[0] - z) ? q : p))[1] - 0.7, z]));
  m.loft("Lower", CHROME, low.map((s) => ({ ...s, outer: oval(-0.6, 21.35, 0.75, 0.36, 2.6, 10) })));
  for (const [z, x] of [[6.6, 86.9], [10.2, 86.6], [13.8, 86.25], [17.6, 85.85]]) m.lathe([[0, 0], [0.2, 0], [0.22, 0.3], [0.14, 0.62], [0, 0.78]], [x, 21.55, z], [0, 1, 0], { new: `Tooth${z}`, color: CHROME });
  return m;
}

/** Parking lamp: housing, dark recess and stepped clear lens. Axis x, the front of the ring at 0. */
function parkingLamp() {
  const m = new Trim(0.25), o: P3 = [0, 0, 0], X: P3 = [1, 0, 0];
  m.lathe([[1.72, -0.7], [1.75, -0.25], [1.9, 0], [2.1, 0.03], [2.3, -0.12], [2.42, -0.45], [2.47, -1.0], [2.5, -2.2], [2.55, -3.8], [2.35, -3.8], [2.2, -1.3]], o, X, { new: "Housing", color: CHROME });
  m.lathe([[0, -0.95], [1.5, -0.95], [1.8, -0.7], [1.8, -1.15], [0, -1.15]], o, X, { new: "Dish", color: 0x3a3c3e });
  m.lathe([[0, -0.93], [0.42, -0.93], [0.4, -0.55], [0, -0.55]], o, X, { new: "Socket", color: STEEL });
  m.lathe([[0, -0.55], [0.3, -0.55], [0.36, -0.2], [0.22, 0.05], [0, 0.1]], o, X, { new: "Bulb", color: CLEAR });
  for (const a of [40, 220]) { const t = (a * Math.PI) / 180; m.lathe([[0, 0], [0.13, 0], [0.12, 0.05], [0, 0.07]], [0.02, 2.0 * Math.sin(t), 2.0 * Math.cos(t)], X, { new: `Screw${a}`, color: STEEL }); }
  return m;
}
/** Its stepped clear lens. Same frame. */
function parkingLens() {
  const m = new Trim(0.2), step = (i: number): P2[] => { const r = 1.72 - i * 0.16, h = -0.62 + i * 0.185; return [[r, h], [r - 0.03, h + 0.12], [r - 0.1, h + 0.185]]; };
  m.lathe([...range(10).flatMap(step), [0, 1.3], [0, 1.1], [0.2, 1.05], [1.6, -0.62]], [0, 0, 0], [1, 0, 0], { new: "Lens", color: CLEAR });
  return m;
}

/** End of the grille that wraps around the right fender. Car frame. */
function grilleEnd() {
  const m = new Trim(0.25), p: [number, number, number, number, number][] = [ // x, z, half height, depth outward, depth inward
    [84.2, 31.6, 1.62, 0.2, 1.6], [83.2, 33.2, 1.62, 0.35, 1.6], [81.5, 34.8, 1.62, 0.45, 1.6], [79.0, 35.75, 1.6, 0.5, 1.5], [76.4, 36.05, 1.45, 0.5, 1.4], [74.4, 36.0, 1.12, 0.35, 1.3], [73.2, 35.85, 0.62, 0.05, 1.2],
  ];
  m.loft("End", CHROME, along(p.map(([x, z]) => [x, z])).map((s, i) => { const [, , hh, a, b] = p[i]; return { ...s, outer: oval((a - b) / 2, 23.6 - i * 0.03, (a + b) / 2, hh, 2.5) }; }));
  return m;
}

/** Bright edge of a sheet with a rolled top and a lip turned under, at the height of the station. */
const face = (t: number, b: number): P2[] => { const k = Math.min(1, (t - b) / 4.6); return [[-2.2, t - 0.35 * k], [-1.2, t], [-0.4, t - 0.4 * k], [0, t - 1.5 * k], [0.05, (t + b) / 2 + 0.1 * k], [-0.05, b + 1.35 * k], [-0.4, b + 0.6 * k], [-1.1, b + 0.1 * k], [-2.1, b]]; };
type Bump = [number, number, number, number]; // z, x of the face, top, bottom
const FRONT: Bump[] = [[0, 91.0, 19.2, 14.9], [8, 90.9, 19.2, 14.9], [15, 90.55, 19.25, 14.85], [19.5, 90.1, 19.35, 14.7], [22.8, 89.6, 19.95, 14.4], [26.2, 88.6, 20.2, 14.3], [30, 86.5, 20.3, 14.3], [33.6, 83.3, 20.25, 14.4], [36.2, 79.0, 20.0, 14.5], [36.95, 75.2, 19.8, 14.6], [37.05, 72.4, 19.5, 14.8], [36.85, 70.6, 18.9, 15.3], [36.45, 69.9, 18.0, 16.0]];
const REAR: Bump[] = [[0, 102.4, 18.6, 13.6], [8, 102.3, 18.6, 13.6], [16, 102.05, 18.55, 13.5], [20.5, 101.75, 18.5, 13.2], [24, 101.3, 18.3, 12.9], [27.5, 100.6, 18.3, 12.8], [31.2, 99.0, 18.6, 12.9], [34.4, 96.4, 19.1, 13.4], [36.0, 93.8, 19.5, 14.2], [36.5, 92.3, 19.6, 14.9], [36.4, 91.5, 19.5, 15.6]];
/** Right half of a bumper, drawn as if it faced forward, with its mounting bolts and the arm that holds it. */
function bumper(p: Bump[], bolts: P2[], arm: P3) {
  const m = new Trim(0.25);
  m.loft("Bumper", CHROME, along(p.map(([z, x]) => [x, z])).map((s, i) => { const outer = face(p[i][2], p[i][3]); return { ...s, outer, inner: back(outer, -0.13) }; }));
  const plan = along(p.map(([z, x]) => [x, z]));
  bolts.forEach(([z, y], i) => {
    const j = Math.max(1, p.findIndex((q) => q[0] >= z)), t = (z - p[j - 1][0]) / (p[j][0] - p[j - 1][0]), x = p[j - 1][1] + (p[j][1] - p[j - 1][1]) * t, h = plan[j].h;
    m.lathe([[0, -0.1], [0.42, -0.1], [0.4, 0.14], [0.24, 0.28], [0, 0.32]], [x, y, z], h, { new: `Bolt${i}`, color: CHROME });
  });
  m.box([arm[0] - 6, arm[1], arm[2]], [10, 2.2, 0.35], { new: "Arm", color: BLACK });
  m.box([arm[0] - 1.1, arm[1], arm[2]], [0.3, 3.0, 4.2], { new: "Pad", color: BLACK });
  return m;
}
/** Bumper guard, drawn as if it faced forward, cut out to fit over the bumper: height, front, back, half width. */
function guard(p: [number, number, number, number][], x: number, t: number, b: number) {
  const m = new Trim(0.25);
  m.loft("Guard", CHROME, p.map(([y, f, r, w]) => ({ o: [0, y, 0], h: [1, 0, 0], v: [0, 0, 1], outer: oval((f + r) / 2, 0, (f - r) / 2, w, 2.7) })));
  m.extrude("z", [...face(t, b).map(([d, y]): P2 => [x + d, y]), [x - 6, b], [x - 6, t - 0.35]], -3, 6, { cut: "Guard" });
  return m;
}

/** License plate with its frame, four screws and the hinged bracket. Faces -x when turned around; drawn facing +x, centered. */
function plate() {
  const m = new Trim(0.25), ring = (w: number, h: number, r: number): P2[] => [[w, h], [-w, h], [-w, -h], [w, -h]].flatMap(([z, y], i) => arc(z - Math.sign(z) * r, y - Math.sign(y) * r, r, i * 90, i * 90 + 90, 4));
  m.extrude("x", ring(6, 3, 0.4), 0, 0.06, { new: "Plate", color: WHITE });
  m.extrude("x", ring(6.2, 3.2, 0.5), -0.05, 0.2, { new: "Frame", color: CHROME });
  m.extrude("x", ring(5.75, 2.75, 0.35), -0.2, 0.6, { cut: "Frame" });
  m.letters("1954", [0.06, -0.95, 0], [0, 0, -1], [0, 1, 0], 2.1, 0.05, "Year", 0x1b2a4a);
  for (const z of [-3.5, 3.5]) for (const y of [-2.35, 2.35]) m.lathe([[0, 0], [0.26, 0], [0.24, 0.12], [0.1, 0.2], [0, 0.2]], [0.06, y, z], [1, 0, 0], { new: `Screw${z}${y}`, color: CHROME });
  m.box([-0.25, -1.6, 0], [0.14, 4.0, 3.6], { new: "Bracket", color: STEEL });
  m.box([-1.1, -3.55, 0], [1.9, 0.12, 3.6], { new: "Foot", color: STEEL });
  m.cyl([-0.25, -3.45, -1.9], [0, 0, 1], 0.17, 3.8, { new: "Hinge", color: CHROME });
  return m;
}

// ---- lamps ----
/** Headlamp door. electrical.ts paints it in the color of the body. Axis x, 0 at the front edge of the fender. */
function headlampDoor() {
  const m = new Trim(0.2);
  m.lathe([[3.76, 0.8], [3.8, 1.0], [3.94, 1.1], [4.12, 1.02], [4.28, 0.7], [4.37, 0.2], [4.41, -0.6], [4.41, -1.2], [4.25, -1.2], [4.2, 0.2], [3.95, 0.75]], [0, 0, 0], [1, 0, 0], { new: "Door", color: STEEL });
  return m;
}
/** Bright cone and retaining ring inside the door. */
function headlampRim() {
  const m = new Trim(0.2), o: P3 = [0, 0, 0], X: P3 = [1, 0, 0];
  m.lathe([[3.8, 0.95], [3.66, 0.55], [3.5, 0.14], [3.46, -0.2], [3.6, -0.2], [3.95, 0.75]], o, X, { new: "Cone", color: CHROME });
  m.lathe([[3.24, -0.02], [3.3, 0.1], [3.42, 0.12], [3.5, 0.0], [3.5, -0.4], [3.4, -0.4]], o, X, { new: "Retainer", color: CHROME });
  for (const a of [90, 210, 330]) { const t = (a * Math.PI) / 180; m.lathe([[0, 0], [0.13, 0], [0.12, 0.06], [0, 0.08]], [0.06, 3.5 * Math.sin(t), 3.5 * Math.cos(t)], X, { new: `Screw${a}`, color: STEEL }); }
  return m;
}
/** Radius of the sealed beam's face and the ball it is cut from. */
const BALL = 5.3, LENS = 3.36;
/** Glass of the 7 in sealed beam with its flutes. The face is a ball; every flute is a ring around the ball's side axis, cut to the lens. */
function headlampLens() {
  const m = new Trim(0.25), flat = Math.sqrt(BALL ** 2 - LENS ** 2), X: P3 = [1, 0, 0], cx = -flat - 0.1;
  const dome = (r: number, lift = 0, n = 10) => range(n + 1).map((i): P2 => { const k = r * (1 - i / n); return [k, Math.sqrt((BALL + lift) ** 2 - k * k) + cx]; });
  m.lathe([[LENS, -0.24], ...dome(LENS), ...dome(LENS - 0.1, -0.12).reverse(), [LENS - 0.1, -0.24]], [0, 0, 0], X, { new: "Lens", color: CLEAR });
  const w = 0.2, names: string[] = [];
  for (let i = -16; i <= 16; i++) {
    const z = i * w, ring = (k: number): P2 => [Math.sqrt(BALL ** 2 - (z + k) ** 2), k], a = ring(-w * 0.46), b = ring(w * 0.46), c = Math.sqrt(BALL ** 2 - z * z);
    const n = `Flute${i + 16}`; names.push(n);
    m.lathe([[a[0] - 0.06, a[1]], a, [c + 0.035, -w * 0.25], [c + 0.05, 0], [c + 0.035, w * 0.25], b, [b[0] - 0.06, b[1]]], [cx, 0, z], [0, 0, 1], { new: n, color: CLEAR });
  }
  // Keep only what lies on the face of the lens.
  for (const [i, n] of names.entries()) {
    const half = Math.sqrt(3.3 ** 2 - ((i - 16) * w) ** 2);
    m.run("solid.box", { center: at([0.6, 0, (i - 16) * w]), length: mm(2.6), width: mm(w), height: mm(2 * half), operation: "new", body_name: `Keep${i}` });
    m.run("solid.combine", { target: n, tools: [`Keep${i}`], operation: "intersect" });
  }
  m.lathe([[0, BALL + cx - 0.02], [0.5, BALL + cx - 0.04], [0.5, BALL + cx + 0.03], [0.44, BALL + cx + 0.07], [0, BALL + cx + 0.08]], [0, 0, 0], X, { new: "Mark", color: CLEAR });
  return m;
}
/** Reflector of the sealed beam with its filament guard, and the bucket behind it. Same frame. */
function headlampBeam() {
  const m = new Trim(0.25), o: P3 = [0, 0, 0], X: P3 = [1, 0, 0], bowl = range(13).map((i): P2 => { const r = 3.3 - (2.9 * i) / 12; return [r, (r * r) / 4.2 - 2.85]; });
  m.lathe([...bowl, [0, -2.8], [0, -3.0], [0.5, -3.0], ...bowl.map(([r, x]): P2 => [r + 0.07, x - 0.1]).reverse(), [3.4, -0.24], [3.3, -0.24]], o, X, { new: "Reflector", color: 0xd2d5d8 });
  m.lathe([[0, -1.75], [0.36, -1.75], [0.52, -1.45], [0.5, -1.4], [0.34, -1.65], [0, -1.65]], o, X, { new: "Guard", color: STEEL });
  for (const z of [-0.3, 0.3]) m.cyl([-2.85, 0, z], [1, 0, 0], 0.05, 1.15, { new: `Post${z}`, color: STEEL });
  m.cyl([-1.95, 0, -0.3], [0, 0, 1], 0.03, 0.6, { new: "Filament", color: 0xd9b13a });
  m.lathe([[3.62, -0.45], [3.62, -1.3], [3.0, -2.8], [1.9, -3.9], [0, -4.1], [0, -4.0], [1.85, -3.8], [2.9, -2.7], [3.5, -1.3], [3.5, -0.45]], o, X, { new: "Bucket", color: BLACK });
  for (const z of [-0.45, 0, 0.45]) m.box([-4.3, z ? -0.2 : 0.35, z], [0.5, z ? 0.32 : 0.08, z ? 0.08 : 0.32], { new: `Blade${z}`, color: 0xb8963f });
  return m;
}

/** Chrome parts of the tail lamp: slotted band, spokes and the ring around the center. Axis x pointing out of the lamp, 0 at the fender. */
function tailLampTrim() {
  const m = new Trim(0.25), o: P3 = [0, 0, 0], X: P3 = [1, 0, 0];
  m.lathe([[2.5, 0.1], [2.92, 0.1], [2.92, 0.4], [2.86, 1.5], [2.78, 2.15], [2.66, 2.36], [2.5, 2.36]], o, X, { new: "Band", color: CHROME });
  for (const i of range(18)) { const t = (i / 18) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), p = (r: number, k: number): P2 => [r * c - k * s, r * s + k * c]; m.extrude("x", [p(2.7, -0.26), p(2.905, -0.28), p(2.905, 0.28), p(2.7, 0.26)], 0.75, 0.75, { new: `Slot${i}`, color: BLACK }); }
  spoke(m, "Spoke", 1.1, 2.3, 0.2, 2.45, 0.35, CHROME);
  m.lathe([[1.08, 2.1], [1.2, 2.1], [1.2, 2.95], [1.14, 3.05], [1.08, 2.95]], o, X, { new: "Hoop", color: CHROME });
  m.lathe([[0, 3.5], [0.34, 3.5], [0.32, 3.72], [0.2, 3.85], [0, 3.9]], o, X, { new: "Jewel", color: CHROME });
  return m;
}
/** Red lens with its raised center, gasket and bucket. Same frame. */
function tailLampLens() {
  const m = new Trim(0.25), o: P3 = [0, 0, 0], X: P3 = [1, 0, 0];
  m.lathe([[2.55, 2.2], [2.52, 2.5], [2.38, 2.75], [2.15, 2.88], [1.95, 2.78], [1.8, 2.5], [1.62, 2.2], [1.1, 2.05], [1.07, 2.95], [0.98, 3.3], [0.75, 3.48], [0.4, 3.55], [0, 3.55], [0, 1.9], [2.5, 1.9]], o, X, { new: "Lens", color: RED });
  m.lathe([[2.4, -0.1], [3.04, -0.1], [3.04, 0.12], [2.4, 0.12]], o, X, { new: "Gasket", color: RUBBER });
  m.lathe([[2.48, 0.1], [2.45, -1.2], [0.95, -2.0], [0.8, -2.9], [0, -2.9], [0, -2.75], [0.65, -2.75], [0.8, -1.9], [2.3, -1.1], [2.35, 0.1]], o, X, { new: "Bucket", color: STEEL });
  return m;
}

// ---- emblems ----
/** Walking lion with its tail over its back, facing left as seen from outside, about 0.6 wide. */
const LION = worn([[0.33, 0.07], [0.29, 0.16], [0.2, 0.2], [0.13, 0.14], [-0.02, 0.1], [-0.14, 0.11], [-0.17, 0.2], [-0.08, 0.27], [0.04, 0.24], [0.05, 0.29], [-0.1, 0.33], [-0.23, 0.24], [-0.22, 0.06], [-0.24, -0.08], [-0.28, -0.2], [-0.18, -0.2], [-0.12, -0.04], [-0.05, -0.2], [0.02, -0.2], [0.0, -0.03], [0.1, -0.03], [0.1, -0.2], [0.17, -0.2], [0.18, -0.02], [0.3, -0.1], [0.34, -0.04], [0.24, 0.05]], 1);
const SHIELD: P2[] = [[0, 1.68], [0.6, 1.64], [0.98, 1.5], [1.09, 1.2], [1.1, 0.74], [1.52, 0.68], [1.46, 0.3], [0.98, -1.18], [0, -1.62]];
/** Ford crest: name on black, three fields with a lion each, chevron with rivets. Faces +x, centered. */
function crest() {
  const m = new Trim(0.2), outline = worn(both(SHIELD), 2), scale = (k: number): P2[] => outline.map(([z, y]) => [z * k, y * k]);
  // Stepped edge of the casting.
  m.extrude("x", outline, 0, 0.2, { new: "Shield", color: CHROME });
  m.extrude("x", scale(0.975), 0.2, 0.06, { join: "Shield" });
  m.extrude("x", scale(0.95), 0.26, 0.05, { join: "Shield" });
  const inlay = (name: string, p: P2[], color: number, d = 0.035) => m.extrude("x", p, 0.31, d, { new: name, color });
  inlay("Name", worn(both([[0, 1.5], [0.54, 1.46], [0.84, 1.34], [0.94, 1.14], [0.95, 0.78], [0, 0.78]]), 1), BLACK);
  m.letters("FORD", [0.345, 0.92, 0], [0, 0, -1], [0, 1, 0], 0.4, 0.04, "Letters", WHITE);
  // Facing the car, red is on the left, which is the car's right.
  inlay("Red", [[0.12, 0.56], [1.3, 0.54], [1.24, 0.24], [0.86, -0.88], [0.72, -0.6]], RED);
  inlay("Blue", [[-0.12, 0.56], [-1.3, 0.54], [-1.24, 0.24], [-0.86, -0.88], [-0.72, -0.6]], BLUE);
  inlay("Band", both([[0, 0.62], [0.1, 0.56], [0.88, -0.98], [0.64, -1.12], [0, 0.14]]), BLACK, 0.05);
  inlay("White", both([[0, 0.06], [0.59, -1.12], [0, -1.4]]), WHITE);
  for (const [z, y] of [[0, 0.36], [0.28, -0.1], [0.54, -0.62], [-0.28, -0.1], [-0.54, -0.62]]) m.lathe([[0, 0], [0.06, 0], [0.045, 0.035], [0, 0.05]], [0.36, y, z], [1, 0, 0], { new: `Rivet${z}${y}`, color: CHROME });
  for (const [i, [z, y, k]] of ([[0.86, 0.13, 0.95], [-0.86, 0.13, 0.95], [0, -0.88, 0.95]] as P3[]).entries()) inlay(`Lion${i}`, LION.map(([a, b]) => [z + a * k, y + b * k]), 0xd8b24a, 0.065);
  return m;
}

/** Round medallion at the base of the rear roof post. Faces +z, centered. */
function medallion() {
  const m = new Trim(0.2), o: P3 = [0, 0, 0], Z: P3 = [0, 0, 1], k = 0.36, shield = worn(both(SHIELD), 1).map(([x, y]): P2 => [x * k, y * k]);
  m.lathe([[0, 0], [1.06, 0], [1.06, 0.12], [0.98, 0.22], [0.86, 0.22], [0.78, 0.1], [0, 0.06]], o, Z, { new: "Dish", color: CHROME });
  m.extrude("z", shield, 0.06, 0.12, { new: "Shield", color: CHROME });
  m.extrude("z", [[-0.36, 0.5], [0.36, 0.5], [0.36, 0.28], [-0.36, 0.28]], 0.18, 0.02, { new: "Name", color: BLACK });
  m.letters("FORD", [0, 0.32, 0.2], [1, 0, 0], [0, 1, 0], 0.15, 0.015, "Letters", WHITE);
  m.extrude("z", [[-0.46, 0.2], [-0.05, 0.2], [-0.3, -0.3]], 0.18, 0.02, { new: "Red", color: RED });
  m.extrude("z", [[0.46, 0.2], [0.05, 0.2], [0.3, -0.3]], 0.18, 0.02, { new: "Blue", color: BLUE });
  m.extrude("z", [[0, 0.12], [0.24, -0.4], [0, -0.5], [-0.24, -0.4]], 0.18, 0.02, { new: "White", color: WHITE });
  return m;
}

/** V8 emblem on the front fender. Faces +z, centered. */
function vEight() {
  const m = new Trim(0.2);
  m.extrude("z", [[-1.5, 1.0], [-1.02, 1.02], [0, -0.42], [1.02, 1.02], [1.5, 1.0], [0.3, -1.12], [-0.3, -1.12]], 0, 0.2, { new: "Vee", color: CHROME });
  m.extrude("z", [[0, -0.5], [0.34, -0.05], [0.62, 0.36], [0.82, 0.36], [0.2, -0.98], [-0.2, -0.98], [-0.82, 0.36], [-0.62, 0.36], [-0.34, -0.05]], 0.2, 0.03, { new: "Red", color: RED });
  m.extrude("z", worn(rect(0.84, 1.18, 0, 0.72), 2), 0, 0.26, { new: "Back", color: BLACK });
  m.letters("8", [0, 0.2, 0.26], [1, 0, 0], [0, 1, 0], 1.04, 0.08, "Eight", CHROME);
  return m;
}

/** Hub and right wing of the trunk emblem; body-trim.ts mirrors it. Faces +x, the hub at the origin. */
function trunkWing() {
  const m = new Trim(0.2), p: [number, number, number, number][] = [[0.2, -0.05, 0.4, 0.5], [1.4, 0.16, 0.5, 0.46], [3.4, 0.42, 0.44, 0.4], [5.8, 0.62, 0.34, 0.32], [7.7, 0.72, 0.22, 0.22], [8.5, 0.74, 0.1, 0.12]];
  m.loft("Wing", CHROME, p.map(([z, y, hh, d]) => ({ o: [0, 0, z], h: [1, 0, 0], outer: oval(d / 2 - 0.08, y, d / 2 + 0.08, hh, 2.2, 10) })));
  // Feather lines along the wing.
  for (const k of [-0.5, 0, 0.5]) m.loft(`Feather${k}`, CHROME, p.slice(0, 5).map(([z, y, hh, d]) => ({ o: [0, 0, z], h: [1, 0, 0], outer: oval(d * (1 - 0.14 * Math.abs(k)), y + hh * k, 0.08, hh * 0.14, 2, 8) })));
  m.lathe([[0, 0], [0.62, 0], [0.6, 0.3], [0.42, 0.58], [0, 0.72]], [0, -0.12, 0], [1, 0, 0], { new: "Hub", color: CHROME });
  return m;
}

/** Hood ornament: a jet on a low foot. x forward, the hood at y 0 under the middle. */
function hoodRocket() {
  const m = new Trim(0.2), p: [number, number, number, number][] = [[4.55, 1.2, 0.07, 0.07], [4.35, 1.2, 0.2, 0.17], [3.6, 1.22, 0.38, 0.32], [2.2, 1.26, 0.54, 0.44], [0.4, 1.3, 0.62, 0.5], [-1.6, 1.34, 0.56, 0.46], [-3.4, 1.38, 0.36, 0.34], [-4.4, 1.4, 0.16, 0.18]];
  m.loft("Body", CHROME, p.map(([x, y, a, b]) => ({ o: [x, y, 0], h: [0, 0, 1], outer: oval(0, 0, a, b, 2, 10) })));
  const wing: [number, number, number, number, number][] = [[0.3, 1.15, 1.3, -3.4, 0.17], [1.8, 1.28, -0.9, -3.75, 0.12], [3.4, 1.45, -3.2, -4.2, 0.06]]; // z, y, leading and trailing edge, half thickness
  m.loft("Wing", CHROME, wing.map(([z, y, a, b, t]) => ({ o: [0, y, z], h: [1, 0, 0], outer: oval((a + b) / 2, 0, (a - b) / 2, t, 2, 10) })));
  m.mirrorZ("Wing");
  m.color(CHROME, "Wing (2)");
  m.extrude("z", [[-1.2, 1.6], [-3.3, 2.75], [-4.1, 2.8], [-4.0, 1.4]], -0.08, 0.16, { new: "Fin", color: CHROME });
  m.extrude("z", [[1.9, 1.0], [-3.0, 1.1], [-2.4, 0.1], [-2.6, -0.35], [1.3, -0.35], [1.1, 0.1]], -0.28, 0.56, { new: "Foot", color: CHROME });
  return m;
}

// ---- sides ----
/** Stone shield ahead of the rear wheel, drawn flat as (x, y) with z standing off the skin; body-trim.ts lays it on the car. */
function stoneShield() {
  const m = new Trim(0.25), lean = (x: number, y: number): P2 => [x - (16.6 - y) * 0.84, y];
  m.extrude("z", [lean(-28.5, 16.6), lean(-32.9, 16.6), lean(-32.9, 12.1), lean(-28.5, 12.1)], 0, 0.5, { new: "Panel", color: CHROME });
  m.fillet("Panel", 0.22, [lean(-30.7, 16.6)[0], 16.6, 0.5], [lean(-30.7, 12.1)[0], 12.1, 0.5], [lean(-28.5, 14.35)[0], 14.35, 0.5], [lean(-32.9, 14.35)[0], 14.35, 0.5]);
  for (const i of [0, 1, 2]) {
    const a = -33.15 - i * 1.42, n = `Rib${i}`;
    m.extrude("z", [lean(a, 16.6), lean(a - 1.18, 16.6), lean(a - 1.18, 12.1), lean(a, 12.1)], 0, 0.6, { new: n, color: CHROME });
    m.fillet(n, 0.34, [lean(a, 14.35)[0], 14.35, 0.6], [lean(a - 1.18, 14.35)[0], 14.35, 0.6]);
  }
  return m;
}

/** Right door handle: the grip ends in a block at the rear and a small foot at the front. x forward, z off the door, origin at the block. */
function doorHandle() {
  const m = new Trim(0.2), p: [number, number, number, number, number][] = [[-0.5, 0.02, 1.42, 0.5, 0.36], [0.9, 0.04, 1.5, 0.44, 0.34], [3.0, 0.14, 1.52, 0.36, 0.26], [5.2, 0.3, 1.3, 0.3, 0.22], [6.5, 0.4, 0.95, 0.22, 0.18]];
  m.loft("Grip", CHROME, p.map(([x, y, z, a, b]) => ({ o: [x, y, z], h: [0, 0, 1], outer: oval(0, 0, b, a, 2.2, 10) })));
  m.box([0, -0.1, 0.7], [1.25, 1.15, 1.5], { new: "Block", color: CHROME });
  m.fillet("Block", 0.3, [0.625, -0.1, 1.45], [-0.625, -0.1, 1.45], [0, 0.475, 1.45], [0, -0.675, 1.45]);
  m.lathe([[0, -0.3], [0.85, -0.3], [0.85, 0.06], [0.74, 0.14], [0, 0.14]], [0, -0.1, 0], [0, 0, 1], { new: "Base", color: CHROME });
  m.lathe([[0, 0], [0.34, 0], [0.32, 0.12], [0, 0.14]], [0, -0.1, 1.45], [0, 0, 1], { new: "Button", color: GROOVE });
  m.lathe([[0, -0.3], [0.4, -0.3], [0.38, 0.1], [0.22, 0.3], [0.2, 1.0], [0, 1.0]], [6.35, 0.4, 0], [0, 0, 1], { new: "Foot", color: CHROME });
  return m;
}
/** Door lock below it: bezel, cylinder with the key slot. Faces +z. */
function doorLock() {
  const m = new Trim(0.2), o: P3 = [0, 0, 0], Z: P3 = [0, 0, 1];
  m.lathe([[0.36, -0.3], [0.52, -0.3], [0.52, 0.05], [0.46, 0.17], [0.4, 0.19], [0.36, 0.14]], o, Z, { new: "Bezel", color: CHROME });
  m.lathe([[0, -0.3], [0.35, -0.3], [0.35, 0.1], [0.3, 0.14], [0, 0.14]], o, Z, { new: "Cylinder", color: GROOVE });
  m.box([0, 0, 0.14], [0.09, 0.36, 0.02], { new: "Slot", color: BLACK });
  return m;
}

/** Wiper: pivot at the origin on the cowl, arm along +x, y off the glass. */
function wiper() {
  const m = new Trim(0.2), p: [number, number, number, number][] = [[-0.3, 0.75, 0.24, 0.16], [1.5, 0.95, 0.22, 0.14], [5, 1.0, 0.16, 0.1], [9.3, 0.75, 0.11, 0.07]];
  m.lathe([[0, -1.5], [0.4, -1.5], [0.42, -0.4], [0.5, -0.4], [0.5, 0], [0.42, 0.14], [0.3, 0.2], [0.3, 0.8], [0.22, 0.98], [0, 1.02]], [0, 0, 0], [0, 1, 0], { new: "Pivot", color: CHROME });
  m.loft("Arm", CHROME, p.map(([x, y, a, b]) => ({ o: [x, y, 0], h: [0, 0, 1], outer: oval(0, 0, a, b, 2.4, 8) })));
  m.box([9.2, 0.62, 0], [0.7, 0.3, 0.34], { new: "Clip", color: CHROME });
  m.extrude("z", [[3.9, 0.22], [14.3, 0.22], [14.3, 0.32], [11.6, 0.52], [9.2, 0.6], [6.8, 0.52], [3.9, 0.32]], -0.06, 0.12, { new: "Bridge", color: CHROME });
  m.extrude("z", [[3.7, -0.12], [14.5, -0.12], [14.5, 0.22], [3.7, 0.22]], -0.1, 0.2, { new: "Blade", color: RUBBER });
  return m;
}

/** Door mirror, left side: foot at the origin, glass facing back. */
function mirror() {
  const m = new Trim(0.25), head: P3 = [-0.6, 3.2, 0];
  m.extrude("y", oval(0, 0, 1.7, 0.58, 2.3, 28), -0.35, 0.5, { new: "Foot", color: CHROME });
  m.loft("Stem", CHROME, ([[0, 0.5, 0.36], [0.9, 0.3, 0.24], [2.0, 0.1, 0.2], [2.9, 0, 0.2]] as P3[]).map(([y, x, r]) => ({ o: [x, y, 0], h: [1, 0, 0], v: [0, 0, 1], outer: oval(0, 0, r * 1.3, r, 2, 8) })));
  m.lathe([[0, 1.0], [0.9, 0.88], [1.6, 0.55], [2.0, 0.1], [2.1, -0.25], [2.0, -0.32], [1.9, -0.28], [1.85, -0.1], [0, -0.1]], head, [1, 0, 0], { new: "Head", color: CHROME });
  m.lathe([[0, -0.2], [1.88, -0.2], [1.88, -0.1], [0, -0.1]], head, [1, 0, 0], { new: "Glass", color: MIRROR });
  return m;
}

export const trimParts: Record<string, () => Design> = {
  grilleCenter, grilleBar, parkingLamp, grilleEnd, plate, parkingLens, headlampDoor, headlampRim, headlampLens, headlampBeam, tailLampTrim, tailLampLens, crest, medallion, vEight, trunkWing, hoodRocket, stoneShield, doorHandle, doorLock, wiper, mirror,
  frontBumper: () => bumper(FRONT, [[7, 16.9], [25.3, 17.1], [36.2, 17.1]], [88.8, 17, 19]),
  rearBumper: () => bumper(REAR, [[7, 16], [27.8, 15.8], [35.4, 16.6]], [100.2, 16, 19]),
  frontGuard: () => guard([[13.4, 92.1, 91.0, 0.6], [13.75, 92.5, 90.3, 1.15], [15, 92.7, 89.6, 1.42], [16.8, 92.5, 89.0, 1.4], [18.6, 92.1, 88.2, 1.3], [20, 91.95, 87.4, 1.3], [21.4, 92.35, 87.6, 1.38], [22.5, 92.85, 88.2, 1.35], [23.4, 92.6, 89.2, 1.0], [23.8, 91.9, 90.0, 0.5]], 90.5, 19.3, 14.85),
  rearGuard: () => guard([[12.0, 103.8, 102.6, 0.6], [12.4, 104.3, 101.9, 1.15], [14, 104.6, 100.9, 1.42], [16, 104.4, 100.4, 1.4], [17.8, 104.05, 99.8, 1.3], [19.2, 104.05, 99.5, 1.3], [20.6, 104.6, 99.8, 1.38], [22, 105.35, 100.6, 1.38], [23, 105.1, 101.8, 1.05], [23.4, 104.4, 102.6, 0.5]], 101.8, 18.5, 13.25),
};
