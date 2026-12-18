// Crestline Victoria hardtop (60B): body panels, glass and inner sheet metal. The chrome, lamps and seals are in body-trim.ts.
// Sourced: length, width, height, overhangs, bumper heights, windshield and rear window slope and width, trunk opening (Ford's 1954 sheet).
// The profile between those numbers was read off freely licensed side photos (credits in public/models/README.md) and is estimated.
// None of it comes from another 3D model.
import { Color } from "three";
import { EXTERIOR, INTERIOR } from "./colors";
import { bothSides, part, solid, type P2, type P3 } from "./kit";
import { HEIGHT } from "./layout";

const s = "body";
/** Lower edge of the side windows: top of the chrome belt. */
export const BELT = 41.9;
const PAINT = EXTERIOR, ROOF = EXTERIOR;
export const DARK = 0x151516, GOLD = 0xb9a15a;
/** Stands for "painted" in the SolidCraft files. `painted` swaps it for the car's color, so a new shade needs no new solids. */
export const PAINT_MARK = 0x2f7f86, ROOF_MARK = 0xefe6d2, INNER_MARK = 0x7fd0b0;
/** `cabin` tells from its normal whether a painted face is seen from the seats. Those get the inside color. */
const painted = (name: string, cabin?: (x: number, y: number) => boolean) => {
  const g = solid(name), c = g.getAttribute("color"), n = g.getAttribute("normal"), inside = new Color(INTERIOR);
  for (const [mark, color] of [[PAINT_MARK, PAINT], [ROOF_MARK, ROOF], [INNER_MARK, INTERIOR]]) { const m = new Color(mark), paint = new Color(color); for (let i = 0; i < c.count; i++) if (Math.abs(c.getX(i) - m.r) + Math.abs(c.getY(i) - m.g) + Math.abs(c.getZ(i) - m.b) < 0.02) { const p = cabin?.(n.getX(i), n.getY(i)) ? inside : paint; c.setXYZ(i, p.r, p.g, p.b); } }
  return g;
};
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));

/** Smooth curve through points, flat beyond the ends. */
export function curve(...pts: P2[]) {
  const p = [...pts].sort((a, b) => a[0] - b[0]), n = p.length, m = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
  return (x: number) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    const i = p.findIndex((q) => q[0] > x) - 1, h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h;
    return p[i][1] * (2 * t ** 3 - 3 * t ** 2 + 1) + h * m[i] * (t ** 3 - 2 * t ** 2 + t) + p[i + 1][1] * (3 * t ** 2 - 2 * t ** 3) + h * m[i + 1] * (t ** 3 - t ** 2);
  };
}

// ---- the master surface ----
// Eight public photos of three 1954 Victorias were solved together with Ford's wheelbase, track and headlamp position (34 common points,
// all within a few pixels), and the outlines were read off in inches. Two cars agree to about 0.4 in. Those numbers are estimates.
/** Center of the right headlamp. Height 34 9/16 in and 29 5/16 in from the center line: Ford manual 7098-54, page 159 (page 108 gives the same pair as 58 11/16 in apart). The distance along the car is estimated. */
export const HEADLAMP: P3 = [85.5, 34.5625, 29.3125];
/** Center of the right tail lamp, on the end of the rear fender. The radius of the hole is TAILLAMP_R. */
export const TAILLAMP: P3 = [-95.3, 34.0, 29.4], TAILLAMP_R = 2.6;
/** The front fender ends here, in a round nose of this radius about the headlamp; the rear one the same way about the tail lamp. */
export const NOSE_X = 82.6, NOSE_R = 4.45, TAIL_R = 3.25;

// Curves along the car: x to height or half width.
const crown = curve([86, 38.7], [82.5, 39.1], [77, 39.6], [70, 40.1], [61, 40.5], [48, 40.9], [36, 41.2], [10, 41.2], [-20, 41.1], [-38, 40.7], [-56, 39.9], [-71, 39.1], [-78, 38.8], [-85, 38.4], [-90, 38], [-95.5, 37.25]);
const wide = curve([88, 33.8], [78, 34.5], [65, 35.3], [45, 35.8], [20, 35.95], [-20, 35.9], [-50, 35.6], [-70, 34.8], [-80, 33.9], [-88, 32.9], [-95.5, 32.4]); // at y 28
const shoulder = curve([88, 33.3], [82.6, 33.65], [76, 34], [70, 34.2], [45, 34.2], [20, 34.0], [-20, 34.1], [-50, 34.0], [-70, 33.6], [-80, 33.2], [-88, 32.8], [-95.5, 32.4]); // 3 in below the crown
const sill = curve([88, 32.4], [60, 34.1], [30, 34.5], [-20, 34.5], [-60, 34.2], [-80, 33.1], [-95, 31.6]); // at y 11
const round = curve([88, 5], [60, 4.2], [45, 3.2], [31, 2.2], [-30, 2.2], [-45, 2.6], [-70, 4], [-95, 4]);
/** Inner edge of the sheet metal on top of the side: hood gap, belt, then the trunk lid gap. */
export const innerZ = curve([84, 23.3], [82, 23.3], [80, 23.4], [77.5, 23.8], [74, 24.1], [68, 25], [57.5, 26.1], [47, 27.3], [38, 29.3], [35.5, 29.9], [33, 30.8], [31, 31.2], [0, 31.2], [-38, 31.2], [-46, 30.9], [-56, 30], [-64, 28.8], [-70.5, 27.2], [-74.6, 27.2], [-79.3, 27.9], [-84, 27.4], [-88, 26.5], [-91, 25.6], [-93.4, 25], [-95.3, 24.6]);
export const innerY = curve([84, 30.3], [82, 30.8], [81.6, 33.4], [80, 35.6], [77.5, 37], [74, 38.4], [68, 39.7], [57.5, 40.4], [47, 40.9], [38, 41.5], [31, 41.8], [0, 41.8], [-38, 41.3], [-46, 41.1], [-56, 40.9], [-64, 40.6], [-70.5, 40.1], [-74.6, 39.7], [-79.3, 39.4], [-84, 38.7], [-88, 37.8], [-91, 36.4], [-93.4, 34.3], [-94.5, 31.4], [-95.3, 30.6]);

/** Outlines of the wheel openings, from the rear lower corner forward (x, y). */
export const FRONT_OPENING: P2[] = [[41.9, 9.4], [42.6, 11.2], [43.2, 13.6], [43.8, 16.4], [44.6, 19], [45.8, 21.4], [47.6, 23.6], [50.1, 25.4], [53.2, 26.5], [57, 27], [61, 27], [64.4, 26.4], [67.2, 25.2], [69.4, 23.3], [71, 21], [72.2, 18.4], [73, 15.8]];
export const REAR_OPENING: P2[] = [[-73.9, 11.4], [-73.4, 13.6], [-72.7, 15.4], [-71.6, 16.7], [-69.8, 17.4], [-66, 17.9], [-60, 18.2], [-53.4, 18.2], [-48, 17.9], [-45.2, 17.2], [-43.7, 16], [-42.9, 14.2], [-42.3, 12.2], [-41.4, 10.7], [-39.8, 9.9]];
const openF = curve(...FRONT_OPENING), openR = curve(...REAR_OPENING), low = curve([88, 17], [80, 16.4], [73, 15.8], [72.9, 9.6], [41.9, 9.4], [30, 9.4], [0, 9.9], [-39.8, 9.9], [-74, 12.4], [-80, 12.8], [-88, 13.8], [-93, 14.8], [-98, 15.2]);
/** Lower edge of the side: wheel openings, sill, and the run up to the bumpers. */
export function bottom(x: number) { return x > FRONT_OPENING[0][0] && x < FRONT_OPENING[16][0] ? openF(x) : x > REAR_OPENING[0][0] && x < REAR_OPENING[14][0] ? openR(x) : low(x); }
/** Distance from a point to a line of points. */
const away = (x: number, y: number, l: P2[]) => Math.min(...l.slice(1).map(([bx, by], i) => { const [ax, ay] = l[i], k = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)); return Math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay)); }));
/** Upper edge of the raised rear quarter, just under the side molding. */
const pocketTop = curve([-24.5, 28.6], [-27, 29.4], [-45, 29.3], [-61, 29], [-75, 28.5], [-90, 28]);
/** Width of the slanted crease behind the door, measured along the car. */
const CREASE = 0.8;
/** Skin of the side at a height, with the lip over the front wheel and the raised rear quarter that starts in a slanted crease. */
export function sideZ(x: number, y: number) {
  const y2 = crown(x) - 3, [a, b, c] = [sill(x), wide(x), shoulder(x)];
  let z = (a * (y - 28) * (y - y2)) / ((11 - 28) * (11 - y2)) + (b * (y - 11) * (y - y2)) / ((28 - 11) * (28 - y2)) + (c * (y - 11) * (y - 28)) / ((y2 - 11) * (y2 - 28));
  z -= 0.35 * Math.max(0, 11.4 - y) ** 2; // rolls under at the sill
  if (x > 37 && x < 78 && y < 31) z += 0.5 * ease((3.5 - (x > FRONT_OPENING[0][0] && x < FRONT_OPENING[16][0] && y < openF(x) ? 0 : away(x, y, FRONT_OPENING))) / 2.6) * mix(ease((y - 13) / 8), 1, ease((x - 45) / 9));
  const slant = -24.1 - (26.8 - y) * 0.56 + 0.35 * Math.max(0, y - 27) ** 2;
  return z + 0.85 * ease((slant - x) / CREASE) * ease((pocketTop(x) - y) / 1.3) * ease((x + 93) / 22);
}
export const onSide = (x: number, y: number, lift = 0): P3 => [x, y, sideZ(x, y) + lift];
const YS = [8.6, 9.6, 10.8, 12.4, 14, 16, 18, 19.5, 21, 22.5, 24, 25.2, 26.2, 27, 27.7, 28.3, 28.9, 29.5, 30.2];
/** The same heights, closer together around the upper edge of the raised rear quarter, so the step there stays a step and does not ripple up the side. */
export const YS_STEP = [...YS.slice(0, 13), 26.7, 27.1, 27.5, 27.9, 28.3, 28.7, 29.1, 29.5, 29.9, 30.4, 31.1];
/** Lower edge of the panels, with the wheel openings bridged: those are cut afterwards. */
export const lower = (x: number) => (x > FRONT_OPENING[0][0] ? mix(9.4, 15.8 + 0.085 * Math.max(0, x - 73), ease((x - 46) / 25)) : x < REAR_OPENING[14][0] ? (x < REAR_OPENING[0][0] ? low(x) : mix(9.9, 11.3, ease((-45 - x) / 27))) : low(x));
/** Cross section of the side at x, from the sill over the crown to the inner edge. Near the lamps it turns into a circle around them. */
export function section(x: number, from = YS[0], ys = YS): P2[] {
  const last = ys[ys.length - 1];
  const top = crown(x), d = round(x), zs = sideZ(x, top - 3), zi = innerZ(x), yi = innerY(x);
  const pts: P2[] = [...[...ys.map((y) => mix(from, last, (y - ys[0]) / (last - ys[0]))), ...range(last, top - 3, 4).slice(1)].map((y): P2 => [sideZ(x, y), y]), ...[18, 36, 54, 72, 90].map((a): P2 => [zs - d * (1 - Math.cos((a * Math.PI) / 180)), top - 3 + 3 * Math.sin((a * Math.PI) / 180)])];
  for (const t of [0.35, 0.7, 1]) pts.push([mix(zs - d, zi, t), mix(top, yi, t ** 1.6)]);
  const w = x > 0 ? ease((x - 72) / (NOSE_X - 72)) : ease((-84 - x) / 10), [lamp, r] = x > 0 ? [HEADLAMP, NOSE_R] : [TAILLAMP, TAIL_R];
  if (!w) return pts;
  const n = pts.length, start = pts.findIndex((p) => p[1] > lamp[1] - 0.8), across = n - 2 - start;
  // The circle stops short of the inner edge, wherever that is.
  const turn = (Math.atan2(yi - lamp[1], zi - lamp[2]) * 180) / Math.PI, end = Math.min(178, (turn < 0 ? turn + 360 : turn) - 30);
  return pts.map(([z, y], i): P2 => {
    if (i < start - 2 || i === n - 1) return [z, y];
    const k = w * ease((i - start + 3) / 4), a = mix(-10, end, (i - start) / across) * (Math.PI / 180), t: P2 = [lamp[2] + r * Math.cos(a), lamp[1] + r * Math.sin(a)];
    return i < start ? [mix(z, lamp[2] + r * 0.985, k), y] : [mix(z, t[0], k), mix(y, t[1], k)];
  });
}
/** Gaps in front of and behind the door, as x for a height. */
export const doorFront = curve([9, 29.1], [12.3, 29.4], [16, 29.9], [20, 30.2], [25, 30.3], [31, 30.3], [35, 30], [38, 29], [40, 28], [41.5, 26.9], [43, 25.8]);
export const doorRear = curve([9, -16.1], [12.5, -16.1], [24, -16.3], [31, -16.3], [36, -16.1], [39.6, -15.7], [41.3, -14.9], [43, -14]);
export const DOOR_BOTTOM = 12.3;

// ---- cabin glass lines, as functions of t from center (0) to the right side (1) ----
type Line = (t: number) => P3;
/** A bowed line that stays in one plane, so it can be one station of a loft. */
const bow = (c: P3, e: P3, k: number): Line => (t) => { const a = Math.abs(t) ** k; return [mix(c[0], e[0], a), mix(c[1], e[1], a), e[2] * t]; };
export const windshieldBase = bow([39.9, 44.7, 0], [30.9, 42.9, 30.4], 2.4), header = bow([26.7, 58.1, 0], [18.3, 56.9, 25.2], 2.4);
const squareTop = bow([-54, 56.2, 0], [-48.8, 56.2, 22.5], 2.6);
export const rearBase = bow([-65.5, 43.6, 0], [-47.4, 41.9, 30.4], 3.8);
export const railY = curve([18.3, 56.8], [0, 56.6], [-15, 56.3], [-30, 56], [-42, 56], [-48.8, 56.2]), railZ = curve([18.3, 25.2], [0, 25.6], [-15, 25.5], [-30, 24.9], [-42, 23.8], [-48.8, 22.5]);
const roofY = curve([26.7, 58.1], [25, 58.9], [22, 59.9], [18, 60.7], [12, 61.5], [4, 62], [-9, HEIGHT], [-21, 62.1], [-31, 61.5], [-38, 60.6], [-43, 59.6], [-48, 58.3], [-54, 56.2]);
// Rear edge of the quarter window, and the line where roof paint and rear window end: the panel between them comes down to the belt.
const along = (pts: P3[]): ((t: number) => P3) => { const f = [0, 1, 2].map((k) => curve(...pts.map((p, i): P2 => [i / (pts.length - 1), p[k]]))); return (t) => [f[0](t), f[1](t), f[2](t)]; };
export const windowRear = along([[-15, 56.2, 25.6], [-20, 55.7, 25.8], [-25, 54.5, 26.5], [-29.3, 51.8, 27.7], [-33, 48, 29], [-35.7, 44.6, 30.2], [-37.6, 41.9, 31]]);
const squareEdge = along([[-48.8, 56.2, 22.5], [-46.6, 54.5, 24.2], [-44.2, 52.2, 26], [-41.9, 49.8, 27.6], [-41.2, 47.6, 28.7], [-43, 44.8, 29.7], [-47.4, 41.9, 30.4]]);
const squareEnd = along([[-48.8, 56.2, 22.5], [-45.6, 53.7, 25], [-42.4, 51, 27.1], [-39.2, 48.4, 28.7], [-35.6, 45.2, 30]]);
// The roof rolls over into the rear window. Over the last ROLL inches it comes down to the top edge of the window (EDGE below),
// and across the middle its fall steepens to about the glass's own slope, so roof and glass read as one curve. Shape by eye from photos, not measured.
const ROLL = 14, ROLL_SLOPE = 0.42;
// Where the top edge of the rear window lies, as x and height for a distance from the center: the straight run across the top and the
// start of the round corners below (rearTop), sampled. The roof comes down to this line, so it meets the glass along the whole edge.
// An earlier guess put the edge up to 0.6 in ahead of the glass in the corners: the roof dipped there and the molding over it waved.
const EDGE: P3[] = [[0.00, -54.00, 56.20], [2.25, -53.99, 56.20], [4.50, -53.92, 56.20], [6.75, -53.77, 56.20], [9.00, -53.52, 56.20], [11.25, -53.14, 56.20], [13.50, -52.62, 56.20], [15.14, -52.18, 56.20], [16.56, -51.79, 56.22], [17.80, -51.45, 56.23], [18.86, -51.14, 56.24], [19.76, -50.86, 56.23], [20.53, -50.60, 56.22], [21.17, -50.35, 56.18], [21.70, -50.09, 56.12], [22.15, -49.83, 56.02], [22.53, -49.56, 55.89], [22.85, -49.25, 55.72]];
const edgeX = curve(...EDGE.map(([z, x]): P2 => [z, x])), edgeY = curve(...EDGE.map(([z, , y]): P2 => [z, y]));
const roofBase = (x: number, z: number) => railY(x) + (roofY(x) - railY(x)) * (1 - Math.min(1, Math.abs(z) / railZ(x)) ** 2.5) ** 0.72;
const rollOver = (x: number, z: number) => {
  const a = Math.abs(z), e = edgeX(a), u = clamp((x - e) / ROLL), w = 1 - ease((a - 12) / 11), drop = roofBase(e, z) - edgeY(a);
  return -drop * (2 * u ** 3 - 3 * u ** 2 + 1) + w * ROLL * ROLL_SLOPE * (u ** 3 - 2 * u ** 2 + u);
};
const roofIn = (x: number, z: number) => roofBase(x, z) + rollOver(x, z);
/** The cabin before its rear edge is rolled over (shoulder below): the roof out to the drip rail, then the side leaning down to the belt. */
const cabinIn = (x: number, z: number) => {
  const zr = railZ(x), yr = railY(x), a = Math.abs(z);
  return a <= zr ? roofIn(x, z) : mix(yr, 41.5, Math.min(1, (a - zr) / (31.2 - zr)) ** (1 / 0.92));
};
// The top corners of the rear window are round: the top edge leaves its line at T0 and turns down into the side edge at V0 on one smooth curve,
// heading the way each line runs where it meets them. Both ends lie on the cabin surface, so the roof ends on the edge without a lip.
// Radius by eye from photos, not measured.
const onCabin = (x: number, z: number): P3 => [x, cabinIn(x, z), z];
/** Nearest point of the cabin surface seen from a line along the car 36 in up: out from that line through p. Trim that lies on the roof uses it. */
export const toCabin = (p: P3): P3 => {
  const a = Math.atan2(Math.abs(p[2]), p[1] - 36), at = (r: number): P3 => [p[0], 36 + r * Math.cos(a), (p[2] < 0 ? -1 : 1) * r * Math.sin(a)];
  let lo = 5, hi = 45;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, q = at(m); if (q[1] < cabinY(q[0], q[2])) lo = m; else hi = m; }
  return at((lo + hi) / 2);
};
const T0 = 0.6, V0 = 0.35, A0 = squareTop(T0), A = onCabin(A0[0], A0[2]), B0 = squareEdge(V0), B = onCabin(B0[0], B0[2]);
const unit = (p: P3, q: P3): P3 => { const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d, (q[2] - p[2]) / d]; };
/** Side edge of the rear window glass, from the end of the round corner (0) down to the belt (1). */
export const glassEdge = (v: number): P3 => { const p = squareEdge(mix(V0, 1, v)), k = (1 - v) ** 2; return [p[0], p[1] + (B[1] - B0[1]) * k, p[2]]; };
/** Where the roof paint would end before its start is turned to follow the corner. */
const endLine = (s: number): P3 => { const p = squareEnd(s), e = squareEnd(0), k = (1 - s) ** 2; return [p[0] + (B[0] - e[0]) * k, p[1] + (B[1] - e[1]) * k, p[2] + (B[2] - e[2]) * k]; };
/** Way the corner runs where it reaches the side: along the glass edge, so the corner stays on the cabin surface and the glass meets the roof
 * all the way round. The end of the paint leaves the corner the same way, so the molding over both turns down without a step. */
const sideWay = unit(B, glassEdge(0.01));
const sweepDown = (() => {
  const a1 = squareTop(T0 + 0.01), ta = unit(A, onCabin(a1[0], a1[2])), tb = sideWay, c = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), k = 0.75 * c, kb = 0.6 * c;
  const P: P3[] = [A, [A[0] + ta[0] * k, A[1] + ta[1] * k, A[2] + ta[2] * k], [B[0] - tb[0] * kb, B[1] - tb[1] * kb, B[2] - tb[2] * kb], B];
  return (s: number): P3 => { const w = [(1 - s) ** 3, 3 * s * (1 - s) ** 2, 3 * s * s * (1 - s), s ** 3], f = (i: number) => w.reduce((n, b, j) => n + b * P[j][i], 0); return [f(0), f(1), f(2)]; };
})();
/** Top edge of the rear window, where the roof paint ends: t from the center (0) to the right side (1). */
export const rearTop = (t: number): P3 => { const a = Math.abs(t); if (a <= T0) { const q = squareTop(t); return onCabin(q[0], q[2]); } const p = sweepDown((a - T0) / (1 - T0)); return [p[0], p[1], Math.sign(t) * p[2]]; };
// The roof follows the bend of the glass: just ahead of the top edge it rounds over into a shoulder, so it comes down to the edge already
// turned most of the way toward the glass (SHOULDER_TURN of the angle between them), and the glass leaves the edge in the roof's plane (rollIn).
// Across the middle the two already meet almost flat; in the round corners, where the glass wraps down, the roof rounds down with it.
// The shoulder dies out SHOULDER inches ahead of the edge, measured in plan, most of it in the first third. Shape by eye from photos, not measured.
const SHOULDER = 8, SHOULDER_TURN = 0.6;
type Edge = { x: number; z: number; mx: number; mz: number; s: number };
let edgeLine: Edge[] | undefined;
const slopeIn = (x: number, z: number): [number, number] => { const g = 0.05; return [(cabinIn(x + g, z) - cabinIn(x - g, z)) / (2 * g), (cabinIn(x, z + g) - cabinIn(x, z - g)) / (2 * g)]; };
/** The top edge in plan, from the center out, with the way into the roof and the extra rise per inch the shoulder gives there. */
const shoulderLine = (): Edge[] => {
  if (edgeLine) return edgeLine;
  const T = range(0, 1, 81), P = T.map(rearTop);
  edgeLine = T.map((t, i) => {
    const p = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(T.length - 1, i + 1)], e = unit(a, b);
    // Way into the roof in plan: square to the edge, pointing forward.
    let mx = -(b[2] - a[2]), mz = b[0] - a[0]; const l = Math.hypot(mx, mz); mx /= l; mz /= l; if (mx < 0) { mx = -mx; mz = -mz; }
    const [dx, dz] = slopeIn(p[0] + 0.2, p[2] * 0.99), n = ((): P3 => { const k = Math.hypot(dx, 1, dz); return [-dx / k, 1 / k, -dz / k]; })();
    const g0 = glassRows(0, t), g1 = glassRows(0.01, t), w: P3 = [g1[0] - g0[0], g1[1] - g0[1], g1[2] - g0[2]];
    let ng = cross(e, w); const k = Math.hypot(...ng); ng = [ng[0] / k, ng[1] / k, ng[2] / k]; if (dot(ng, n) < 0) ng = [-ng[0], -ng[1], -ng[2]];
    const kink = Math.acos(Math.min(1, dot(ng, n))), rise = dx * mx + dz * mz, beta = Math.atan(rise), fade = 1 - ease((t - 0.8) / 0.06);
    // Never so much that the roof would dip again behind the shoulder (its fall there stays under the rise at the edge), and only along
    // the top: where the edge runs down the post the side is already steep, and the glass alone turns to meet it.
    const s = Math.min(1, 2.5 * rise, Math.tan(Math.min((75 * Math.PI) / 180, beta + SHOULDER_TURN * kink)) - rise) * fade;
    return { x: p[0], z: Math.abs(p[2]), mx, mz, s: Math.max(0, s) };
  });
  // Even out the rise along the edge, so neighbouring stretches of roof do not round over by different amounts.
  const raw = edgeLine.map((e) => e.s);
  edgeLine.forEach((e, i) => { let n = 0, w = 0; for (let j = -5; j <= 5; j++) { const k = i + j; if (k < 0 || k >= raw.length) continue; const c = 6 - Math.abs(j); n += raw[k] * c; w += c; } e.s = n / w; });
  return edgeLine;
};
/** Rise of the shoulder at a place on the cabin: none on the edge itself or more than SHOULDER inches ahead of it. */
const rollRise = (x: number, z: number) => {
  const L = shoulderLine(), a = Math.abs(z);
  let best = Infinity, s = 0, ahead = 0;
  for (let i = 1; i < L.length; i++) {
    const p = L[i - 1], q = L[i], vx = q.x - p.x, vz = q.z - p.z, k = Math.max(0, Math.min(1, ((x - p.x) * vx + (a - p.z) * vz) / (vx * vx + vz * vz || 1)));
    const cx = p.x + vx * k, cz = p.z + vz * k, d = Math.hypot(x - cx, a - cz);
    if (d < best) { best = d; s = mix(p.s, q.s, k); ahead = (x - cx) * mix(p.mx, q.mx, k) + (a - cz) * mix(p.mz, q.mz, k); }
  }
  if (best >= SHOULDER || ahead <= 0) return 0;
  return s * best * (1 - best / SHOULDER) ** 4;
};
/** Height of the cabin's outer surface at (x, z): the roof out to the drip rail, then the side leaning down to the belt, rounded over at the rear edge. */
export const cabinY = (x: number, z: number) => cabinIn(x, z) + rollRise(x, z);
/** Roof height at a place, between the drip rails. */
export const roofOver = (x: number, z: number) => roofIn(x, z) + rollRise(x, z);
/** The painted roof ends on this line, from the end of the round corner (0) down to the quarter window (1). Below it sits the chrome panel with the medallion.
 * It leaves the corner the way the corner runs, then settles onto its own line. */
export const roofEnd = (s: number): P3 => {
  const p = endLine(s), h = 0.01, q = endLine(h), v = Math.hypot(q[0] - B[0], q[1] - B[1], q[2] - B[2]) / h, f = s * (1 - s) ** 2;
  const r: P3 = [p[0] + (sideWay[0] * v - (q[0] - B[0]) / h) * f, p[1] + (sideWay[1] * v - (q[1] - B[1]) / h) * f, p[2] + (sideWay[2] * v - (q[2] - B[2]) / h) * f];
  // Laid onto the cabin surface (it stood up to 0.6 in off it), except at its foot, which meets the quarter window frame.
  return between(r, toCabin(r), 1 - s ** 3);
};
/** Side glass leans in toward the roof. */
export const glassZ = (y: number) => 31 - ((y - 42) / 14.6) * 5.5;
/** Vent glass perimeter from the bottom of the divider around to its top. */
export const ventOutline: P2[] = [[11.6, 42.2], [28.6, 42.4], [17.6, 55.8], [11.6, railY(11.6) - 0.7]];
/** Common edge of the quarter pane and its roof rail seal. */
export const quarterGlassEdge = (v: number): P2 => {
  const [x, y] = windowRear(v);
  return [x + 0.35, y - 0.3];
};
export const between = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Roof surface: u from the windshield (0) to the rear window (1), t across. */
export const roofAt = (u: number, t: number): P3 => { const f = header(t), r = rearTop(t), x = mix(f[0], r[0], u), z = railZ(mix(18.3, -48.8, u)) * t; return [x, roofOver(x, z), z]; };

/** Hood: center line and edge, from the cowl to the nose. The front edge is at the height the photos give, just above the grille. */
const hoodC = along([[44, 44.9, 0], [52, 44.6, 0], [62, 44.2, 0], [72, 43.6, 0], [78, 43, 0], [82, 41.9, 0], [85, 40.1, 0], [86.9, 36.6, 0], [87.5, 31.6, 0]]), hoodE = along([[35.5, 41.75, 29.9], [47, 40.9, 27.3], [57.5, 40.4, 26.1], [68, 39.7, 25], [74, 38.4, 24.1], [77.5, 37, 23.8], [80, 35.6, 23.4], [81.6, 33.4, 23.3], [82, 30.8, 23.3]]);
/** Hood surface: u from the cowl (0) to the nose (1), t across. */
export const hoodAt = (u: number, t: number): P3 => { const a = Math.abs(t), c = hoodC(u), e = hoodE(u); return [mix(c[0], e[0], a ** 2.4), mix(c[1], e[1], a ** 2.4), (e[2] - 0.12) * t]; };
/** Front panel between the fenders: how far forward it stands at a distance from the center line. */
export const noseX = curve([0, 88.4], [12, 87.6], [20, 85.9], [26, 84.5], [30, 83.75], [32.4, 83.35], [33.4, 83.05], [33.95, 82.75], [34.3, 82.4]);
/** Upper edge of the grille opening: it drops at both ends, behind the bumper wrap. */
export const grilleTop = curve([0, 29.2], [12, 29], [20, 28.6], [26, 28], [30, 27.2], [32.6, 26.2], [34, 25.3]);
/** Trunk lid: center line and edge, from the front edge over the bend to the lower edge. */
const lidC = along([[-69.6, 42.5, 0], [-74, 42.1, 0], [-79, 41.3, 0], [-84, 40.2, 0], [-88.5, 38.8, 0], [-92, 36.9, 0], [-94.4, 34.5, 0], [-95.6, 31.4, 0], [-95.9, 26.9, 0]]), lidE = along([[-70.5, 40.1, 27], [-74.6, 39.7, 27], [-79.3, 39.4, 27.7], [-84, 38.7, 27.2], [-88, 37.8, 26.3], [-91, 36.4, 25.4], [-93.4, 34.3, 24.8], [-94.5, 31.4, 24], [-94.7, 27, 23]]);
/** Trunk lid surface: v from the front edge (0) to the lower edge (1), t across. */
export const lidAt = (v: number, t: number, lift = 0): P3 => { const a = Math.abs(t), c = lidC(v), e = lidE(v); return [mix(c[0], e[0], a ** 2.4) - (v > 0.6 ? lift : 0), mix(c[1], e[1], a ** 2.4) + (v > 0.6 ? 0 : lift), e[2] * t]; };

/** Half width of the trunk lid, as a share of its edge: the four corners are round. */
export const lidWidth = (v: number) => {
  // A touch less than a full quarter circle, so the edge never runs along the front or lower edge.
  const turn = (u: number) => (1 - Math.sqrt(1 - 0.97 * u * u)) / (1 - Math.sqrt(0.03));
  return v < 0.12 ? 1 - 0.26 * turn((0.12 - v) / 0.12) : v > 0.86 ? 1 - 0.3 * turn((v - 0.86) / 0.14) : 1;
};
const glassBlend = (v: number, t: number): P3 => { const c = between(rearTop(0), rearBase(0), v), e = glassEdge(v), a = Math.abs(t) ** mix(2.6, 3.8, v); return [mix(c[0] - 0.9 * Math.sin(Math.PI * v), e[0], a), mix(c[1] + 0.5 * Math.sin(Math.PI * v), e[1], a), e[2] * t]; };
/** Inset pane from base to header. */
export const windshieldAt = (v: number, t: number): P3 => { const p = between(windshieldBase(t * 0.975), header(t * 0.975), mix(0.02, 0.98, v)), b = 0.7 * Math.sin(Math.PI * v); return [p[0] + b * 0.7, p[1] + b * 0.7, p[2]]; };

/** Rear window glass: v from the top (0) to the base (1), t across. The top row lies on rearTop, so the glass follows the round corners. */
/** Top edge of the glass: the top of the opening, set in 0.3 in, so the glass stays under the molding where the round corners stand a little off the roof. */
const glassTop = (t: number): P3 => { const p = rearTop(t), r = Math.hypot(p[1] - 36, p[2]), k = 0.3 / r; return [p[0], p[1] - (p[1] - 36) * k, p[2] - p[2] * k]; };
const glassRows = (v: number, t: number): P3 => { const p = glassBlend(v, t), top = glassTop(t), q = glassBlend(0, t), k = (1 - v) ** 3; return [p[0] + (top[0] - q[0]) * k, p[1] + (top[1] - q[1]) * k, p[2] + (top[2] - q[2]) * k]; };
// The glass leaves its top edge the way the roof runs off it, so roof and glass read as one surface. Each row is turned about the edge
// until it lies in the plane of the roof there, keeping its length, and the turn dies out over ROLL_IN inches down the glass.
const ROLL_IN = 4;
const rollIn = (t: number): [P3, number] => {
  const p = rearTop(t), h = 0.004, e = unit(rearTop(Math.max(-1, t - h)), rearTop(Math.min(1, t + h))), g = 0.05;
  const x = p[0] + 0.2, z = p[2] * 0.99, dx = (cabinY(x + g, z) - cabinY(x - g, z)) / (2 * g), dz = (cabinY(x, z + g) - cabinY(x, z - g)) / (2 * g);
  const l = Math.hypot(dx, 1, dz), n: P3 = [-dx / l, 1 / l, -dz / l], c = cross(e, n), s = c[0] < 0 ? 1 : -1, d: P3 = [c[0] * s, c[1] * s, c[2] * s];
  const a = glassRows(0, t), b = glassRows(0.01, t), w: P3 = [(b[0] - a[0]) / 0.01, (b[1] - a[1]) / 0.01, (b[2] - a[2]) / 0.01];
  const off = dot(w, d), up = dot(w, n), keep = Math.sqrt(off * off + up * up), m = Math.hypot(...w);
  return [[d[0] * (keep - off) - n[0] * up, d[1] * (keep - off) - n[1] * up, d[2] * (keep - off) - n[2] * up], Math.min(1, ROLL_IN / Math.max(1e-6, m))];
};
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const rearGlassAt = (v: number, t: number): P3 => {
  const p = glassRows(v, t);
  if (v <= 0) return p;
  const [D, vb] = rollIn(t), f = v < vb ? v * (1 - v / vb) ** 3 : 0;
  return [p[0] + D[0] * f, p[1] + D[1] * f, p[2] + D[2] * f];
};

/** Outer panels, built in SolidCraft from the curves above (solidcraft/body-parts.ts). Painted parts take the car's color here. */
function panels() {
  bothSides(s, "standin_body_front_fender", "paint", [14, 4, 26], painted("bodyFender"), { sourced: "Headlamp center 34 9/16 in above the ground and 29 5/16 in from the center line (Ford manual 7098-54, page 159). The front and the width of the car match the published overhang and width.", need: "Height of the wheel opening above the ground, and its width at hub height.", value: 1 });
  bothSides(s, "standin_body_door", "paint", [0, 0, 34], painted("bodyDoor"), { need: "Length of the door at the belt and at the sill.", value: 2 });
  bothSides(s, "standin_body_quarter_panel", "paint", [-14, 4, 26], painted("bodyQuarter"), { sourced: "The tail matches the published rear overhang.", need: "Length from the door gap to the tail lamp, and height of the wheel opening.", value: 2 });
  part(s, "standin_body_hood", "paint", [10, 34, 0], painted("bodyHood"), { need: "Length of the hood along the center, and its width at the back and at the nose.", value: 2 });
  part(s, "standin_body_front_panel", "paint", [20, 0, 0], painted("bodyFrontPanel"), { need: "Height of the grille opening at the center and at the ends.", value: 2 });
  part(s, "standin_body_grille_opening", "chassis", [18, 0, 0], solid("bodyGrilleOpening"));
  part(s, "standin_body_cowl", "paint", [0, 20, 0], painted("bodyCowl", (_, y) => y < 0.4));
  part(s, "standin_body_roof", "paint", [0, 40, 0], painted("bodyRoof"), { sourced: `Highest point ${HEIGHT} in above the road.`, need: "Photo straight from the side, taken from far away.", value: 1 });
  bothSides(s, "standin_body_roof_post", "paint", [-6, 30, 16], painted("bodyRoofPost"));
  part(s, "standin_body_trunk_lid", "paint", [-14, 30, 0], painted("bodyTrunkLid"), { sourced: "The opening under it is 50.1 in wide at the top and 44.0 in at the bottom.", need: "Length of the lid over the curve, and its width at the widest point.", value: 3 });
  part(s, "standin_body_rear_panel", "paint", [-14, 6, 0], painted("bodyRearPanel"), { need: "Height of the lower edge of the trunk lid above the ground.", value: 3 });

  part(s, "standin_body_windshield", "glass", [20, 18, 0], solid("bodyWindshield"), { sourced: "56.0 in wide and 44 degrees from upright, one piece." });
  part(s, "standin_body_rear_window", "glass", [-20, 18, 0], solid("bodyRearWindow"), { sourced: "56.9 in wide and 43 degrees from upright, as published." });
  bothSides(s, "standin_body_vent_glass", "glass", [8, 0, 40], solid("bodyVentGlass"));
  bothSides(s, "standin_body_door_glass", "glass", [0, 6, 44], solid("bodyDoorGlass"));
  bothSides(s, "standin_body_quarter_glass", "glass", [-8, 6, 40], solid("bodyQuarterGlass"));
}

/** Top of the tunnel along the center line. It clears the drive shaft and the transmission by at least 3/4 in. */
export const ridge = curve([35, 27.8], [28, 27.6], [20, 25.1], [17.5, 24.4], [10, 22.9], [4, 22], [0, 21.5], [-10, 20.4], [-20, 19.4], [-30, 19.6], [-36, 21]);
/** Height of the floor pan beside the tunnel. */
export const flat = curve([35, 20], [31, 14.5], [27, 13.1], [-29, 13.1], [-33, 14.4], [-36, 15.4], [-40, 20.5], [-46, 24.5], [-62, 24.5], [-66, 22], [-88, 22], [-95, 21.8]);
const bead = (z: number, at: number, w: number) => ease((w - Math.abs(Math.abs(z) - at)) / (w * 0.6));
/** Floor: a flat pan with the tunnel over the drive shaft, the kick up over the rear axle, and the trunk floor. Ribs are pressed down in the cabin and up in the trunk. */
export function floorAt(x: number, z: number) {
  const f = flat(x), y = mix(f, x > -38 ? Math.max(f, ridge(x)) : f, ease((10 - Math.abs(z)) / 5));
  if (x > -38) return y - 0.2 * ease((23.5 - x) / 3) * ease((x + 27.5) / 3) * Math.max(...[14, 17.6, 21.2, 24.8].map((a) => bead(z, a, 1.1)));
  return y + 0.3 * ease((-69 - x) / 2.5) * ease((x + 92) / 2.5) * Math.max(...[3.6, 10, 16.4].map((a) => bead(z, a, 1.3)));
}
/** Firewall, as the distance along the car at a height and a distance from the center. */
export const firewallX = (y: number, z: number) => curve([20, 35], [28, 35.2], [36, 36.2], [42, 39.5], [45, 41])(y) - Math.max(0, Math.abs(z) - 20) * 0.35;

/** Sheet metal under and inside the body, and the openings the doors close against. Shapes and sizes are estimates that fit the frame, the engine and the wheels. */
function inner() {
  part(s, "standin_body_floor", "chassis", [0, -20, 0], solid("bodyFloor"), { need: "Height of the floor above the ground at the front seat, and width and height of the tunnel there.", value: 3 });
  part(s, "standin_body_firewall", "enamel", [4, 6, 0], painted("bodyFirewall", (x) => x < 0));
  bothSides(s, "standin_body_door_opening", "paint", [0, -6, 22], painted("bodyDoorOpening"));
  bothSides(s, "standin_body_inner_fender", "chassis", [0, 10, 12], solid("bodyInnerFender"), { need: "Photo into the front wheel opening with the wheel off, to see the shape of the inner fender.", value: 3 });
  part(s, "standin_body_radiator_support", "chassis", [26, 0, 0], solid("bodyRadiatorSupport"));
  bothSides(s, "standin_body_rear_wheelhouse", "chassis", [0, 10, -6], solid("bodyWheelhouse"));
}

export function body() { panels(); inner(); }
