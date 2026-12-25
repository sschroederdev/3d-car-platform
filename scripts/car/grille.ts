// Grille of the 1954 Crestline: ornament ring, grille bars, parking lamp housings and the ends that wrap around the fenders.
// Read off five photos of one Crestline Victoria (Sakowski Motors listing). Four of them were solved together as one camera setup, scaled by
// Ford's headlamp height and spacing (7098-54, p. 159), so points on the grille come out in inches: see research/grille-trunk-pictures-2026-12-25.md.
// Hidden brackets and screws are not drawn: only their names are known (7098-54, p. 115). The figure that shows them is on p. 116.
import { grilleTop, noseX, range, mix } from "./body";
import { C, crisp, fuse, ink, lathe, mirror, part, skin, slab, soft, v3, type Geo, type P2, type P3 } from "./kit";

const s = "body", X: P3 = [1, 0, 0];
/** Front of the ornament ring, on its axis. */
const RING: P3 = [91.5, 24.0, 0];
/** Center of the right parking lamp, at the front edge of its housing. */
export const PARKING: P3 = [86.6, 23.52, 29.55];

/** Closed skin through outlines with the same number of points, capped at the end and, unless `open`, at the start. */
function hull(rows: P3[][], open = false): Geo {
  const cap = (r: P3[]) => { const c = r.reduce((a, p) => a.add(v3(p)), v3([0, 0, 0])).divideScalar(r.length).toArray() as unknown as P3; return skin([r, r.map(() => c)], true); };
  return soft(fuse([skin(rows, true), ...(open ? [] : [cap([...rows[0]].reverse())]), cap(rows[rows.length - 1])]));
}
/** Smooth value along a table of [z, value], through every row. */
function along(rows: readonly (readonly number[])[], col: number) {
  const z = rows.map((r) => r[0]), y = rows.map((r) => r[col]), n = z.length, d = range(0, n - 2, n - 2).map((i) => (y[i + 1] - y[i]) / (z[i + 1] - z[i]));
  const m = y.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (q: number) => {
    const i = Math.max(0, Math.min(n - 2, z.findIndex((v) => v > q) - 1 < 0 && q > z[0] ? n - 2 : z.findIndex((v) => v > q) - 1)), h = z[i + 1] - z[i], t = (q - z[i]) / h;
    return (2 * t ** 3 - 3 * t ** 2 + 1) * y[i] + (t ** 3 - 2 * t ** 2 + t) * h * m[i] + (-2 * t ** 3 + 3 * t ** 2) * y[i + 1] + (t ** 3 - t ** 2) * h * m[i + 1];
  };
}

// ---- grille bar, right half: z, then x and y of each edge ----
/** Back edge of the sloping face, where the bright metal meets the dark opening. */
const TOP = [[3.6, 88.56, 25.97], [9, 86.56, 25.4], [15, 85.15, 24.95], [21, 84.18, 24.62], [27.5, 83.42, 24.29]];
/** Front edge of the face. Past the foot of the arch it is the crease over the hollow. */
const NOSE = [[3.6, 91.1, 25.0], [8, 90.45, 24.98], [13, 89.5, 24.82], [17, 88.45, 24.45], [21, 87.45, 23.95], [24, 86.65, 23.65], [27.5, 85.75, 23.38]];
/** Lower lip outside the arch. */
const LIP = [[19.4, 86.5, 22.6], [21, 86.15, 22.3], [24, 85.95, 22.5], [27.5, 85.7, 22.72]];
/** Rounded edge of the arch: along under the face, then down to its foot. */
const ARCH: P3[] = [[90.95, 24.68, 3.6], [90.3, 24.66, 8], [89.35, 24.45, 13], [88.6, 24.22, 16], [88.1, 23.85, 17.7], [87.65, 23.2, 18.9], [87.2, 22.35, 19.75], [86.85, 21.6, 20.4]];
/** Lower bar: back edge of its face, front edge. */
const LOW = [[3.6, 89.35, 22.38, 90.3, 21.98], [8, 88.3, 22.2, 89.2, 21.8], [13, 87.34, 22.05, 88.1, 21.66], [17, 86.85, 21.95, 87.4, 21.45], [20.2, 86.2, 21.8, 86.7, 21.35]];
/** The three studs on it. */
const STUDS: P3[] = [[89.0, 22.37, 7.43], [88.1, 22.28, 11.47], [87.2, 22.25, 15.44]];

function bar(): Geo[] {
  const [tx, ty, nx, ny, lx, ly] = [along(TOP, 1), along(TOP, 2), along(NOSE, 1), along(NOSE, 2), along(LIP, 1), along(LIP, 2)];
  const face = hull(range(3.6, 28.2, 60).map((z) => {
    const t: P2 = [tx(z), ty(z)], n: P2 = [nx(z), ny(z)], k = Math.max(0, Math.min(1, (z - 18.2) / 1.8)), w = k * k * (3 - 2 * k), out = Math.max(19.4, z);
    const lip: P2 = [mix(n[0] - 0.5, lx(out), w), mix(n[1] - 0.45, ly(out), w)], deep = mix(0.05, 0.55, w), mid = mix(n[1], lip[1], 0.55);
    return ([[t[0], t[1] - 0.45], [t[0] - 0.05, t[1] - 0.1], [t[0] + 0.06, t[1]], [mix(t[0], n[0], 0.35), mix(t[1], n[1], 0.35) + 0.1], [mix(t[0], n[0], 0.7), mix(t[1], n[1], 0.7) + 0.12], [n[0] - 0.14, n[1] + 0.08], [n[0], n[1] - 0.04], [n[0] - 0.12, n[1] - 0.16],
      [Math.min(n[0], lip[0]) - deep, mid], [lip[0] - 0.2, lip[1] + 0.32], [lip[0], lip[1] + 0.2], [lip[0] - 0.02, lip[1] + 0.05], [lip[0] - 0.25, lip[1]], [lip[0] - 0.9, lip[1] + 0.1], [lip[0] - 0.9, lip[1] + 0.35]] as P2[]).map(([x, y]): P3 => [x, y, z]);
  }));
  const low = [1, 2, 3, 4].map((c) => along(LOW, c));
  const lower = hull(range(3.6, 20.2, 30).map((z) => { const [bx, by, fx, fy] = low.map((f) => f(z)); return ([[bx, by - 0.3], [bx, by], [mix(bx, fx, 0.6), mix(by, fy, 0.6) + 0.07], [fx, fy], [fx - 0.03, fy - 0.12], [fx - 0.2, fy - 0.16], [bx, fy - 0.1]] as P2[]).map(([x, y]): P3 => [x, y, z]); }));
  // A stud is a small bullet lying on the face of the lower bar, its point forward.
  const studs = STUDS.map(([x, y, z]) => lathe([[0, -0.3], [0.2, -0.28], [0.29, -0.12], [0.3, 0.05], [0.24, 0.3], [0.12, 0.52], [0, 0.62]], [x, y, z], [0.94, 0.05, 0.3], 16));
  return [face, arch(), lower, ...studs];
}
/** The rounded edge as a band that keeps its flat back to the bar. */
function arch(): Geo {
  const pts = smooth(ARCH, 44);
  return hull(pts.map((p, i) => {
    const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), out = v3([1, 0, 0.25]).addScaledVector(d, -v3([1, 0, 0.25]).dot(d)).normalize(), across = d.clone().cross(out).normalize();
    // Widest over the curve, and drawn in to an edge at the foot.
    const k = i / (pts.length - 1), w = 0.31 + 0.06 * Math.sin(Math.PI * Math.min(1, k * 1.1)) - 0.12 * Math.max(0, (k - 0.85) / 0.15);
    return range(0, 15, 15).map((j): P3 => { const a = (j / 16) * 2 * Math.PI; return p.clone().addScaledVector(across, Math.cos(a) * w).addScaledVector(out, Math.sin(a) > 0 ? Math.sin(a) * 0.26 : Math.sin(a) * 0.45).toArray() as unknown as P3; });
  }));
}
/** Even points along a smooth line. */
function smooth(p: readonly P3[], n: number) {
  const rows = p.map((q, i) => [i, ...q]), f = [1, 2, 3].map((c) => along(rows, c));
  return range(0, p.length - 1, n).map((t) => v3([f[0](t), f[1](t), f[2](t)]));
}

// ---- parking lamp housing and the end around the fender ----
/** Stations from the mouth of the housing back and out to the joint: center, half height, half width, and the way the section faces (from straight ahead, 0, to straight out, 1). */
const HOUSING: [P3, number, number, number][] = [[[86.6, 23.52, 29.55], 2.06, 2.06, 0], [[86.45, 23.52, 29.55], 2.14, 2.14, 0], [[86.0, 23.52, 29.58], 2.16, 2.18, 0.02], [[85.4, 23.5, 29.72], 2.06, 2.14, 0.12], [[84.7, 23.47, 30.05], 1.82, 1.95, 0.35], [[84.05, 23.42, 30.6], 1.5, 1.6, 0.62], [[83.55, 23.37, 31.25], 1.24, 1.3, 0.85], [[83.2, 23.35, 31.85], 1.12, 1.15, 0.92]];
/** The end, joint to tip: outer face x and z, upper and lower edge, and how deep it reaches in behind the face. */
const END = [[84.3, 31.9, 24.5, 22.2, 2.0], [84.4, 32.8, 24.95, 22.0, 2.1], [84.2, 33.8, 25.35, 21.88, 2.1], [83.3, 34.75, 25.62, 21.9, 2.0], [81.8, 35.3, 25.68, 22.03, 1.8], [80.2, 35.5, 25.5, 22.22, 1.6], [78.5, 35.52, 25.15, 22.45, 1.4], [77.0, 35.4, 24.68, 22.65, 1.2], [75.9, 35.1, 24.2, 22.8, 1.0], [75.35, 34.6, 23.75, 22.95, 0.8]];

function lampHousing(): Geo[] {
  const shell = hull(HOUSING.map(([c, h, w, turn]) => {
    const a = (turn * Math.PI) / 2, side = v3([Math.sin(a), 0, Math.cos(a)]); // across the section, level
    return range(0, 31, 31).map((i): P3 => { const t = (i / 32) * 2 * Math.PI; return v3(c).addScaledVector(side, Math.cos(t) * w).add(v3([0, Math.sin(t) * h, 0])).toArray() as unknown as P3; });
  }), true);
  // Rolled edge around the mouth, then the dark well the lens sits in.
  const rim = lathe([[1.86, -0.05], [1.88, 0.05], [1.96, 0.11], [2.05, 0.08], [2.12, -0.04], [2.15, -0.2]], PARKING, X, 40);
  const well = lathe(crisp([[1.86, -0.05], [1.8, -0.88], [0, -0.88]]), PARKING, X, 40);
  return [ink(C.chrome, shell, rim), ink(C.black, well)];
}
function end(): Geo {
  const table = END.map((q, i) => [i, ...q]), f = [1, 2, 3, 4, 5].map((c) => along(table, c)), ease = (q: number[][]) => q.map((r, i) => (i && i < q.length - 1 ? r.map((v, k) => (q[i - 1][k] + 2 * v + q[i + 1][k]) / 4) : r));
  let stations = range(0, END.length - 1, 54).map((i) => f.map((g) => g(i)));
  for (let i = 0; i < 12; i++) stations = ease(stations);
  const rows = stations.map(([x, z, t, b, deep], i): P3[] => {
    const [p, q] = [stations[Math.max(0, i - 1)], stations[Math.min(stations.length - 1, i + 1)]], d = v3([q[0] - p[0], 0, q[1] - p[1]]).normalize(), inward = v3([-d.z, 0, d.x]);
    const h = t - b, at = (into: number, y: number): P3 => v3([x, y, z]).addScaledVector(inward, into).toArray() as unknown as P3;
    // Broad shoulder on top, a shallow hollow under it, and a rounded lower edge.
    return [at(deep, t - h * 0.12), at(deep * 0.6, t - h * 0.02), at(deep * 0.32, t), at(deep * 0.14, t - h * 0.09), at(0.05, t - h * 0.24), at(0, t - h * 0.45), at(0.06, t - h * 0.62), at(0.1, t - h * 0.72), at(0.05, t - h * 0.83), at(0.14, t - h * 0.94), at(deep * 0.3, b), at(deep * 0.6, b + h * 0.02), at(deep, b + h * 0.12)];
  });
  return hull(rows);
}

// ---- ornament ring ----
function ring(): Geo {
  const body = lathe([[2.2, -1.5], [2.42, -1.1], [2.5, -0.62], [2.6, -0.22], [2.78, -0.02], [2.98, 0.05], [3.18, -0.02], [3.33, -0.2], [3.4, -0.5], [3.4, -0.95], [3.28, -1.7], [3.02, -2.6], [2.62, -3.4], [2.2, -3.9], [0, -3.9]], RING, X, 64);
  const dome = lathe([[2.44, -1.12], [2.31, -1.16], [2.28, -0.95], [2.14, -0.62], [1.84, -0.33], [1.4, -0.11], [0.86, 0.04], [0.43, 0.1], [0, 0.12]], RING, X, 56);
  // Three lugs between the dome and the ring, one at the top.
  const lugs = [90, 210, 330].map((deg) => {
    const a = (deg * Math.PI) / 180, [c, k] = [Math.cos(a), Math.sin(a)], w = 0.33, u = (r: number, q: number): P2 => [r * c - q * k + RING[2], r * k + q * c + RING[1]];
    const outline = [u(2.72, -w), u(2.72, w), ...range(0, Math.PI, 8).map((t) => u(2.05 - Math.sin(t) * 0.3, w * Math.cos(t)))];
    return slab(outline, "x", RING[0] - 1.05, 0.98, { bevel: 0.08 });
  });
  return ink(C.chrome, body, dome, ...lugs);
}

export function grille(sweepLip: (path: readonly P3[], off: (i: number) => P3, profile: P2[]) => Geo) {
  const right = [ink(C.chrome, ...bar(), end()), ...lampHousing()];
  part(s, "body_grille_bar_parking_lamp_housing", "chrome", [30, 0, 0], [...right, ...right.map(mirror)], { sourced: "Two bars with a rounded edge that turns down at each end, a slim bar under it with three studs a side, a round housing for each parking lamp and an end around each fender: photos of a 1954 Crestline Victoria. Places measured from four of the photos, good to about half an inch.", need: "Page 116 of the shop manual supplement: its figure 1 shows how the bars, the lamp housings and their brackets fit together.", value: 1 });
  part(s, "body_grille_ornament_ring", "chrome", [38, 0, 0], ring(), { sourced: "Ring around a dome on three lugs: photos of a 1954 Crestline Victoria. Diameter measured from three of the photos, 6.8 in, good to about a quarter inch.", need: "Outside diameter of the ring, and how deep it is from front to back.", value: 2 });
  // Black plate behind the ring, between the inner ends of the bars. Its outline is measured, its depth is not visible.
  part(s, "standin_body_grille_backing", "enamel", [26, 0, 0], ink(C.black, slab([[-2.85, 28.3], [2.85, 28.3], [3.62, 25.7], [3.5, 23.6], [2.7, 21.4], [-2.7, 21.4], [-3.5, 23.6], [-3.62, 25.7]], "x", 87.2, 0.3)), { sourced: "Black plate seen around the ring in photos of a 1954 Crestline Victoria.", need: "Photo of the back of the grille ring, from above with the hood open or from below.", value: 2 });
  // Molding around the upper edge of the opening.
  const Z = range(-33.9, 33.9, 60);
  part(s, "standin_body_grille_molding", "chrome", [28, 2, 0], ink(C.chrome, sweepLip(Z.map((z): P3 => [noseX(Math.abs(z)) + 0.15, grilleTop(Math.abs(z)), z]), (i) => [1, 0.25, Z[i] / 90], [[-0.34, -0.5], [-0.36, 0], [-0.26, 0.2], [-0.05, 0.3], [0.14, 0.24], [0.26, 0.08], [0.3, -0.12], [0.3, -0.5]])), { need: "Height of the grille opening at the center, from the molding to the bumper.", value: 2 });
}
