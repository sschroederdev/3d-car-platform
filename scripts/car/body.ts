// Crestline Victoria hardtop (60B): body panels, glass and inner sheet metal. The chrome, lamps and seals are in body-trim.ts.
// Sourced: length, width, height, overhangs, bumper heights, windshield and rear window slope and width, trunk opening (Ford's 1954 sheet).
// The profile between those numbers was read off freely licensed side photos (credits in public/models/README.md) and is estimated.
// None of it comes from another 3D model.
import { Color, Matrix4 } from "three";
import { EXTERIOR, INTERIOR } from "./colors";
import { C, bothSides, box, circle, deg, flip, fuse, hex, ink, lathe, part, rrect, skin, slab, soft as smooth, solid, type Geo, type P2, type P3 } from "./kit";
import { DEFLECTOR_X, HEIGHT } from "./layout";

const s = "body";
/** Lower edge of the side windows: top of the chrome belt. */
export const BELT = 41.9;
const PAINT = EXTERIOR, ROOF = EXTERIOR;
export const DARK = 0x151516, GOLD = 0xb9a15a;
/** Stands for "painted" in the SolidCraft files. `painted` swaps it for the car's color, so a new shade needs no new solids. */
export const PAINT_MARK = 0x2f7f86, ROOF_MARK = 0xefe6d2, INNER_MARK = 0x7fd0b0;
/** `cabin` tells from its normal whether a painted face is seen from the seats. Those get the inside color. */
const painted = (name: string, cabin?: (x: number, y: number) => boolean, from?: "blender") => {
  const g = solid(name, from), c = g.getAttribute("color"), n = g.getAttribute("normal"), inside = new Color(INTERIOR);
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
export const windshieldBase = bow([39.9, 44.7, 0], [30.9, 42.9, 30.4], 2.4);
export const header = bow([26.7, 58.1, 0], [18.3, 56.9, 25.2], 2.4);
export const rearBase = bow([-65.5, 43.6, 0], [-47.4, 41.9, 30.4], 3.8);
export const railY = curve([18.3, 56.8], [0, 56.6], [-15, 56.3], [-30, 56], [-42, 56], [-48.8, 56.2]), railZ = curve([18.3, 25.2], [0, 25.6], [-15, 25.5], [-30, 24.9], [-42, 23.8], [-48.8, 22.5]);
const roofY = curve([26.7, 58.1], [25, 58.9], [22, 59.9], [18, 60.7], [12, 61.5], [4, 62], [-9, HEIGHT], [-21, 62.1], [-31, 61.65], [-38, 60.95], [-43, 60.1], [-48, 58.85], [-54, 56.2], [-58, 53.9]);
// Rear edge of the quarter window.
const along = (pts: P3[]): ((t: number) => P3) => { const f = [0, 1, 2].map((k) => curve(...pts.map((p, i): P2 => [i / (pts.length - 1), p[k]]))); return (t) => [f[0](t), f[1](t), f[2](t)]; };
export const windowRear = along([[-15, 56.2, 25.6], [-20, 55.7, 25.8], [-25, 54.5, 26.5], [-29.3, 51.8, 27.7], [-33, 48, 29], [-35.7, 44.6, 30.2], [-37.6, 41.9, 31]]);
// ---- rear window opening ----
// On the car the molding over the rear window is straight seen from the side and one arc seen from behind: its lower edge lies in a single
// tilted plane, from the foot of the rear post over the glass to the other foot. So it is drawn here as one curve in that plane, and the roof
// is rounded down onto it. Read by eye from the photos credited in public/models/README.md, not measured.
const TOP: P2 = [-54, 56.2], FOOT: P2 = [-35.6, 45.2], FOOT_Z = 29.6, RUN = Math.hypot(TOP[0] - FOOT[0], TOP[1] - FOOT[1]);
/** The arc, from the center of the roof (0) to the foot of the right post (1). */
export const rearArc = (q: number): P3 => {
  const a = Math.abs(q), b1 = 3 * a * (1 - a) ** 2, b2 = 3 * a * a * (1 - a), b3 = a ** 3, A = 19, B = 11.5;
  const k = (b2 * (RUN - B) + b3 * RUN) / RUN, z = b1 * A + b2 * (FOOT_Z - 0.2 * B) + b3 * FOOT_Z;
  return [mix(TOP[0], FOOT[0], k), mix(TOP[1], FOOT[1], k), (q < 0 ? -1 : 1) * z];
};
/** The value in [lo, hi] where a rising function reaches a target. */
export const solve = (f: (v: number) => number, want: number, lo: number, hi: number) => { for (let i = 0; i < 36; i++) { const m = (lo + hi) / 2; if (f(m) < want) lo = m; else hi = m; } return (lo + hi) / 2; };
/** Where on the arc the glass leaves it and turns down its own side edge. From here to the foot the chrome panel with the medallion lies below it. */
export const ARC_END = solve((q) => rearArc(q)[0], -40.2, 0, 1);
const SIDE = rearArc(ARC_END);
/** Top edge of the rear window: t from the center (0) to the right corner (1), even steps across the car. */
export const rearTop = (t: number): P3 => { const q = solve((k) => rearArc(k)[2], Math.abs(t) * SIDE[2], 0, ARC_END); return rearArc(t < 0 ? -q : q); };
/** Side edge of the rear window, from its upper corner on the arc (0) down and back to the belt (1). */
export const glassEdge = along([SIDE, [-41.0, 46.1, 29.2], [-42.3, 44.1, 29.85], [-44.5, 42.6, 30.25], [-47.4, 41.9, 30.4]]);
/** The painted roof ends on the rest of the arc, from the corner of the glass (0) to the quarter window (1). */
export const roofEnd = (s: number): P3 => rearArc(mix(ARC_END, 1, s));

// ---- the cabin's outer surface, as a distance from a line along the car at this height, by the angle from upright (degrees) ----
export const AXIS = 40;
export const angleOf = (p: P3) => (Math.atan2(Math.abs(p[2]), p[1] - AXIS) * 180) / Math.PI;
const roofBase = (x: number, z: number) => railY(x) + (roofY(x) - railY(x)) * (1 - Math.min(1, Math.abs(z) / railZ(x)) ** 2.5) ** 0.72;
/** The roof out to the drip rail, then the side leaning down to the belt. */
const plainReach = (x: number, a: number) => {
  const zr = railZ(x), yr = railY(x), side = (k: number): P3 => [x, mix(yr, 41.5, k), mix(zr, 31.2, k ** 0.92)], top = (z: number): P3 => [x, roofBase(x, z), z];
  const p = a <= angleOf(top(zr)) ? top(solve((z) => angleOf(top(z)), a, 0, zr)) : side(solve((k) => angleOf(side(k)), a, 0, 1.15));
  return Math.hypot(p[1] - AXIS, p[2]);
};
/** The same surface behind the door glass, where the edge along the drip rail fades into a round shoulder. Averaging over the angle rounds the
 * shoulder, averaging along the car evens out the bends in the curves above, so a reflection runs over the panel without a step. */
const SOFT = { x: -62, a: -12, dx: 0.5, da: 1, nx: 97, na: 105 };
let soft: number[][] | undefined;
const softTable = () => {
  const raw = range(0, SOFT.nx - 1, SOFT.nx - 1).map((i) => range(0, SOFT.na - 1, SOFT.na - 1).map((k) => plainReach(SOFT.x + i * SOFT.dx, Math.abs(SOFT.a + k * SOFT.da))));
  const blur = (get: (k: number) => number, n: number, at: number, w: number) => { let sum = 0, all = 0; for (let k = Math.max(0, Math.floor(at - 3 * w)); k <= Math.min(n - 1, at + 3 * w); k++) { const g = Math.exp(-(((k - at) / w) ** 2) / 2); sum += g * get(k); all += g; } return sum / all; };
  const round = raw.map((row, i) => row.map((v, k) => { const w = 9 * ease((-14 - SOFT.x - i * SOFT.dx) / 22) * ease((86 - Math.abs(SOFT.a + k)) / 14); return w < 0.2 ? v : blur((q) => row[q], SOFT.na, k, w); }));
  return round.map((row, i) => row.map((_, k) => blur((q) => round[q][k], SOFT.nx, i, 5)));
};
/** Smooth value between four neighbors. */
const between4 = (p: number[], t: number) => p[1] + 0.5 * t * (p[2] - p[0] + t * (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3] + t * (3 * (p[1] - p[2]) + p[3] - p[0])));
const softReach = (x: number, a: number) => {
  soft ??= softTable();
  const table = soft, u = clamp((x - SOFT.x) / SOFT.dx, 1, SOFT.nx - 2.001), v = clamp((a - SOFT.a) / SOFT.da, 1, SOFT.na - 2.001), i = Math.floor(u), k = Math.floor(v);
  const smooth = between4([-1, 0, 1, 2].map((d) => between4([-1, 0, 1, 2].map((e) => table[i + d][k + e]), v - k)), u - i), w = ease((-14 - x) / 8);
  return w < 1 ? mix(plainReach(x, a), smooth, w) : smooth;
};
/** Angle of the foot of the post, where the painted roof ends. */
export const FOOT_ANGLE = angleOf(rearArc(1));
/** The arc at an angle. */
export const arcAt = (a: number): P3 => rearArc(solve((q) => angleOf(rearArc(q)), a, 0, 1));
/** Rear edge of the quarter window at an angle. */
export const windowAt = (a: number): P3 => windowRear(solve((v) => angleOf(windowRear(v)), a, 0, 1));
/** The smaller of two values, rounded over about `w` where they cross, so a line drawn from it has no corner. */
const softMin = (p: number, q: number, w: number) => -w * Math.log(Math.exp(-p / w) + Math.exp(-q / w));
const rolls = new Map<number, { from: number; to: number; drop: number }>();
/** Over its last 16 inches the roof bends down onto the arc, so it runs into the glass on the same curve the glass wraps on. The bend starts with no
 * curvature and grows, so a reflection passes from the flat of the roof into it without a break. */
const rollAt = (a: number) => {
  let r = rolls.get(a);
  if (!r) { const e = arcAt(Math.min(a, FOOT_ANGLE)), from = e[0] + softMin(16, Math.max(0.5, 0.8 * (windowAt(a)[0] - e[0])), 2.5); r = { from, to: e[0], drop: Math.hypot(e[1] - AXIS, e[2]) - softReach(e[0], Math.min(a, FOOT_ANGLE)) }; rolls.set(a, r); }
  return r;
};
export const cabinReach = (x: number, a: number) => { if (x > -14) return plainReach(x, a); const r = rollAt(a); const k = clamp((r.from - x) / (r.from - r.to)); return softReach(x, a) + r.drop * k * k * k * (2 - k); };
/** Point of the cabin's outer surface on the right side, `inset` inches in. */
export const cabinPoint = (x: number, a: number, inset = 0): P3 => { const r = cabinReach(x, a) - inset, t = (a * Math.PI) / 180; return [x, AXIS + r * Math.cos(t), r * Math.sin(t)]; };
/** Roof height at a place, between the drip rails. */
export const roofOver = (x: number, z: number) => (x > -14 ? roofBase(x, z) : cabinPoint(x, solve((a) => cabinPoint(x, a)[2], Math.abs(z), 0, 80))[1]);
/** Side glass leans in toward the roof. */
export const glassZ = (y: number) => 31 - ((y - 42) / 14.6) * 5.5;
/** Vent glass perimeter from the bottom of the divider around to its top, with a round lower front corner. Width measured on side photos of a
 * 1954 Crestline Victoria (Sakowski Motors listing, DSCI3949 and DSCI3965) against the length of the door. */
export const ventOutline: P2[] = [[11.6, 42.0], ...[0, 1, 2, 3, 4, 5, 6].map((i) => i / 6).map((k): P2 => roundCorner([22.2, 42.05], [23.6, 42.1], [22.7, 43.8], k)), [15.0, 55.8], [11.6, railY(11.6) - 0.7]];
/** Point k (0 to 1) on a round corner from a to c, whose sides meet at b. */
function roundCorner(a: P2, b: P2, c: P2, k: number): P2 { const at = (i: 0 | 1) => mix(mix(a[i], b[i], k), mix(b[i], c[i], k), k); return [at(0), at(1)]; }
/** A flat plate cut to an outline of (x, height) and leaned in like the side glass, from `inner` to `outer` off the plane of the glass. */
export function leaning(outline: readonly P2[], inner: number, outer: number): Geo {
  const g = slab(outline, "z", inner, outer - inner), p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + glassZ(p.getY(i)));
  return smooth(g);
}
/** Outline of the post ahead of the vent window, down to a foot: its front edge lies under the windshield band, its rear edge along the vent rubber. */
export const ventPost = (foot: P2[]): P2[] => {
  const front = (y: number): P2 => [mix(windshieldBase(1)[0], header(1)[0], (y - windshieldBase(1)[1]) / (header(1)[1] - windshieldBase(1)[1])) - 0.7, y];
  return [...foot, front(42.4), front(56.2), [14.9, 56.2], ...ventOutline.slice(1, -1).reverse().map(([x, y]): P2 => [x + 0.2, y])];
};
/** Common edge of the quarter pane and its roof rail seal. */
export const quarterGlassEdge = (v: number): P2 => {
  const [x, y] = windowRear(v);
  return [x + 0.35, y - 0.3];
};
export const between = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** Roof surface: u from the windshield (0) to the rear window (1), t across. */
export const roofAt = (u: number, t: number): P3 => { const f = header(t), r = rearTop((railZ(-48.8) * t) / SIDE[2]), x = mix(f[0], r[0], u), z = railZ(mix(18.3, -48.8, u)) * t; return [x, roofOver(x, z), z]; };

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
/** Inset pane from base to header. */
export const windshieldAt = (v: number, t: number): P3 => {
  // Full in the middle, flat to the opening at the posts, so its side edges run along the posts.
  const p = between(windshieldBase(t * 0.975), header(t * 0.975), mix(0.02, 0.98, v)), b = 0.7 * Math.sin(Math.PI * v) * (1 - t ** 6);
  return [p[0] + b * 0.7, p[1] + b * 0.7, p[2]];
};
/** The windshield opening itself, v from the base (0) to the header (1). */
export const windshieldOpening = (v: number, t: number): P3 => between(windshieldBase(t), header(t), v);
/** Corner radius of the windshield opening, about 2.2 in, as shares of its height (v) and of its width (s = (t + 1) / 2). The glass corners are
 * 0.6 in less. Estimated from photos of a 1954 Crestline Victoria (Sakowski Motors listing, front three-quarter views). */
export const WS_CORNER: P2 = [2.2 / 18.8, 2.2 / 56], WS_GLASS_CORNER: P2 = [1.6 / 18, 1.6 / 54.6];
/** Closed loop in (v, t) around a unit parameter square with elliptic quarter turns of radius r (in v and in s = (t + 1) / 2) at its corners,
 * sampled evenly: along v = 0 with t rising, then t = 1, v = 1 and t = -1. */
export function roundLoop(r: P2, n: number): P2[] {
  const [rv, rs] = r, centers: P2[] = [[rv, 1 - rs], [1 - rv, 1 - rs], [1 - rv, rs], [rv, rs]], start = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
  const at = (c: P2, q: number): P2 => [c[0] + Math.cos(q) * rv, c[1] + Math.sin(q) * rs];
  const pieces: ((u: number) => P2)[] = [], lens: number[] = [];
  centers.forEach((c, k) => {
    const a = at(centers[(k + 3) % 4], start[k]), b = at(c, start[k]);
    pieces.push((u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)]); lens.push(Math.hypot(b[0] - a[0], b[1] - a[1]));
    pieces.push((u) => at(c, start[k] - (u * Math.PI) / 2)); lens.push((Math.PI / 4) * (rv + rs));
  });
  const total = lens.reduce((x, y) => x + y), loop: P2[] = [];
  for (let i = 0; i < n; i++) {
    let d = (i / n) * total, k = 0;
    while (d > lens[k] && k < lens.length - 1) d -= lens[k++];
    const [v, q] = pieces[k](Math.min(1, d / lens[k]));
    loop.push([v, 2 * q - 1]);
  }
  return loop;
}
/** Half the width in t of a rounded parameter square at height v. */
export const roundHalf = (r: P2, v: number) => { const [rv, rs] = r, d = Math.max(0, rv - Math.min(v, 1 - v)) / rv; return 1 - 2 * rs * (1 - Math.sqrt(Math.max(0, 1 - d * d))); };

/** Rear window glass: v from the top (0) to the base (1), t across. Its edge is rearTop, glassEdge and rearBase exactly: one line that the pane
 * runs out to, the seal is centered on and the roof ends on. Between them it is a straight blend, a little full in the middle. */
export const rearGlassAt = (v: number, t: number): P3 => {
  const k = t < 0 ? -1 : 1, a = rearTop(t), b = rearBase(t), c = between(SIDE, rearBase(1), v), e = glassEdge(v), w = Math.abs(t) ** 6, full = Math.sin(Math.PI * v) * (1 - Math.abs(t) ** 3);
  return [mix(a[0], b[0], v) + (e[0] - c[0]) * w - 0.9 * full, mix(a[1], b[1], v) + (e[1] - c[1]) * w + 0.5 * full, mix(a[2], b[2], v) + k * (e[2] - c[2]) * w];
};

/** Outer panels, built from the curves above in SolidCraft (solidcraft/body-parts.ts), and around the rear window in Blender (blender/). Painted parts take the car's color here. */
function panels() {
  bothSides(s, "standin_body_front_fender", "paint", [14, 4, 26], painted("bodyFender"), { sourced: "Headlamp center 34 9/16 in above the ground and 29 5/16 in from the center line (Ford manual 7098-54, page 159). The front and the width of the car match the published overhang and width.", need: "Height of the wheel opening above the ground, and its width at hub height.", value: 1 });
  bothSides(s, "standin_body_door", "paint", [0, 0, 34], painted("bodyDoor"), { need: "Length of the door at the belt and at the sill.", value: 2 });
  bothSides(s, "standin_body_quarter_panel", "paint", [-14, 4, 26], painted("bodyQuarter"), { sourced: "The tail matches the published rear overhang.", need: "Length from the door gap to the tail lamp, and height of the wheel opening.", value: 2 });
  part(s, "standin_body_hood", "paint", [10, 34, 0], painted("bodyHood"), { need: "Length of the hood along the center, and its width at the back and at the nose.", value: 2 });
  part(s, "standin_body_front_panel", "paint", [20, 0, 0], painted("bodyFrontPanel"), { need: "Height of the grille opening at the center and at the ends.", value: 2 });
  part(s, "standin_body_grille_opening", "chassis", [18, 0, 0], solid("bodyGrilleOpening"));
  part(s, "standin_body_cowl", "paint", [0, 20, 0], painted("bodyCowl", (_, y) => y < 0.4));
  part(s, "standin_body_roof", "paint", [0, 40, 0], painted("bodyRoof", undefined, "blender"), { sourced: `Highest point ${HEIGHT} in above the road.`, need: "Photo straight from the side, taken from far away.", value: 1 });
  bothSides(s, "standin_body_roof_post", "paint", [-6, 30, 16], painted("bodyRoofPost", undefined, "blender"));
  part(s, "standin_body_trunk_lid", "paint", [-14, 30, 0], painted("bodyTrunkLid"), { sourced: "The opening under it is 50.1 in wide at the top and 44.0 in at the bottom.", need: "Length of the lid over the curve, and its width at the widest point.", value: 3 });
  part(s, "standin_body_rear_panel", "paint", [-14, 6, 0], painted("bodyRearPanel"), { need: "Height of the lower edge of the trunk lid above the ground.", value: 3 });

  part(s, "standin_body_rear_window", "glass", [-20, 18, 0], solid("bodyRearWindow", "blender"), { sourced: "56.9 in wide and 43 degrees from upright, as published." });
  // Side glass: three flat panes in one leaning plane.
  const pane = (outline: P2[]) => ink(C.glass, leaning(outline, -0.11, 0.11));
  bothSides(s, "standin_body_vent_glass", "glass", [8, 0, 40], pane(ventOutline));
  bothSides(s, "standin_body_door_glass", "glass", [0, 6, 44], pane([[-16.2, 41], [10.8, 41], ...[10.8, 4, -3, -9, -15.05].map((x): P2 => [x, railY(x) - 0.7])]));
  bothSides(s, "standin_body_quarter_glass", "glass", [-8, 6, 40], pane([[-36.7, 41], [-16.6, 41], [-15.6, quarterGlassEdge(0.06)[1]], ...range(0.06, 0.97, 10).map(quarterGlassEdge)]));
}

/** Top of the tunnel along the center line. It clears the drive shaft and the transmission by at least 3/4 in. */
export const ridge = curve([35, 27.8], [28, 27.6], [20, 25.1], [17.5, 24.4], [10, 22.9], [4, 22], [0, 21.5], [-10, 20.4], [-20, 19.4], [-30, 19.6], [-36, 21]);
/** Height of the floor pan beside the tunnel. */
export const flat = curve([35, 20], [31, 14.5], [27, 13.1], [-29, 13.1], [-33, 14.4], [-36, 15.4], [-40, 20.5], [-46, 24.5], [-62, 24.5], [-66, 22], [-88, 22], [-95, 21.8]);
const bead = (z: number, at: number, w: number) => ease((w - Math.abs(Math.abs(z) - at)) / (w * 0.6));
/** Floor: a flat pan with the tunnel over the drive shaft, the kick up over the rear axle, and the trunk floor. In the cabin, beads run across the car and over the tunnel, as in photos of a 1954 Victoria from below; how many and how deep is estimated. In the trunk, ribs are pressed up. */
const BEADS = [14, 8.5, 3, -2.5, -8, -13.5, -19];
export function floorAt(x: number, z: number) {
  const f = flat(x), y = mix(f, x > -38 ? Math.max(f, ridge(x)) : f, ease((10 - Math.abs(z)) / 5));
  if (x > -38) return y - 0.28 * ease((29 - Math.abs(z)) / 2) * Math.max(...BEADS.map((a) => ease((1.1 - Math.abs(x - a)) / 0.8)));
  return y + 0.3 * ease((-69 - x) / 2.5) * ease((x + 92) / 2.5) * Math.max(...[3.6, 10, 16.4].map((a) => bead(z, a, 1.3)));
}
/** Firewall, as the distance along the car at a height and a distance from the center. */
export const firewallX = (y: number, z: number) => curve([20, 35], [28, 35.2], [36, 36.2], [42, 39.5], [45, 41])(y) - Math.max(0, Math.abs(z) - 20) * 0.35;

/** bodyFirewall.glb has an opening for a heater duct where the pictures of the car show none. This closes it until the panel is drawn again in SolidCraft. */
const closedHole = () => ink(PAINT, ...[0.005, 0.045].map((out) => skin([35.4, 37, 37.3, 37.6, 37.9, 38.2, 38.5, 38.8, 40, 41.4].map((y) => [2.5, 4.4, 6.3].map((z): P3 => [firewallX(y, z) + 0.28 * Math.max(0, 1 - Math.abs(y - 37.9) / 0.9) + out, y, z])))));

/** Floor pan of the cabin, from the toe board to the kick up over the rear axle. */
function cabinFloor(): Geo {
  const xs = [35, 33.6, 32.2, 30.8, 29, 27, 25, 22, 19, ...BEADS.flatMap((a) => [2.2, 1.2, 0.8, 0.4, 0, -0.4, -0.8, -1.2].map((d) => a + d)), -21.5, -24.5, -27.5, -29, -31, -33, -35, -37.5];
  const half = [2.5, 4.4, 5.2, 6.2, 7.5, 8.8, 9.8, 10.8, 14, 20, 26.8, 27.6, 28.4, 29.2, 30.8], zs = [...[...half].reverse().map((z) => -z), 0, ...half];
  const sheet = (down: number) => skin(xs.map((x) => zs.map((z): P3 => [x, floorAt(x, z) - down, z])));
  return ink(IRON, sheet(0), flip(sheet(0.05)));
}

/**
 * Deep well under the trunk floor, right of the tank, rounded at both ends and along the bottom. Read off photos of a 1954 Victoria from below, scaled by the width of the
 * tank. In the trunk of that car a flat panel covers it, so the floor above it is left closed.
 */
const IRON = 0x3c4245;
function trunkWell(): Geo {
  const ends = [-88.4, -67.4] as const, z = 14.2, half = 4.6, top = 21.2, depth = 8.6, R = 4.2;
  /** The well's outline at a height, drawn in by `t` toward the bottom. */
  const loop = (y: number, t: number): P3[] => rrect(ends[1] - ends[0] - 2 * t, 2 * (half - t), Math.max(0.6, R - t), 8, (ends[0] + ends[1]) / 2, z).map(([x, w]) => [x, y, w] as const);
  const rows = (t: number) => [loop(top, t), loop(top - depth + 2.6, t + 0.3), ...[15, 35, 55, 75, 90].map((a) => loop(top - depth + t + 2.6 * (1 - Math.sin(deg(a))), t + 0.3 + 2.6 * (1 - Math.cos(deg(a)))))];
  const under = rows(0), inner = rows(0.06), base = (r: P3[][]) => slab(r[r.length - 1].map(([x, , w]) => [x, w] as const), "y", r[r.length - 1][1][1], 0.03);
  return ink(IRON, skin(under, true), base(under), flip(skin(inner, true)), base(inner), skin([under[0], inner[0]], true));
}

/** Sheet metal under and inside the body, and the openings the doors close against. Shapes and sizes are estimates that fit the frame, the engine and the wheels. */
function inner() {
  part(s, "standin_body_floor", "chassis", [0, -20, 0], [solid("bodyFloor", (b) => !/^(Brace|Front)/.test(b)), cabinFloor(), ink(IRON, ...[-15, 5].map((z) => box([-82, 22.4, z], [20, 0.5, 1.6]))), trunkWell()], { need: "Height of the floor above the ground at the front seat, and width and height of the tunnel there. Depth of the well on the right of the trunk floor.", value: 3 });
  part(s, "standin_body_firewall", "enamel", [4, 6, 0], [painted("bodyFirewall", (x) => x < 0), closedHole()]);
  bothSides(s, "standin_body_door_opening", "paint", [0, -6, 22], painted("bodyDoorOpening"));
  bothSides(s, "standin_body_inner_fender", "chassis", [0, 10, 12], solid("bodyInnerFender"), { need: "Photo into the front wheel opening with the wheel off, to see the shape of the inner fender.", value: 3 });
  part(s, "standin_body_radiator_support", "chassis", [26, 0, 0], solid("bodyRadiatorSupport").translate(DEFLECTOR_X - 69.5, 0, 0) /* drawn at 69.5 */);
  bothSides(s, "standin_body_rear_wheelhouse", "chassis", [0, 10, -6], solid("bodyWheelhouse"));
}

/**
 * Sloping panel that closes the gap between the radiator and the front panel under the hood, with the hood latch opening in it. Read off photos of a 1954 Victoria and a
 * 1954 Skyliner with the hood up; scaled by the width between the fenders. The heights of its two edges are estimates.
 */
function radiatorPanel() {
  const rear = DEFLECTOR_X + 2.9, fall = 0.3, high = 36.9 - fall * (rear - 72.4), side = 22.4, lip = (z: number) => hoodAt(1, Math.min(1, Math.abs(z) / 23.2));
  const y = (x: number) => high - fall * (x - rear), zs = Array.from({ length: 29 }, (_, i) => -side + (i * side) / 14);
  const fold = (z: number) => lip(z)[0] - 2.4, long = Math.hypot(1, fall); // where the panel turns down to the front panel
  // Drawn flat with z across and the distance from the rear edge along it, then sloped.
  const flat: P2[] = [[side, 0], ...[...zs].reverse().map((z): P2 => [z, (fold(z) - rear) * long]), [-side, 0]], latch = 8.3 - (rear - 72.4) * long, slot: P2[] = [[-2.3, latch - 1.3], [-2.7, latch - 1.3], [-2.7, latch + 0.8], [-2.3, latch + 0.8]];
  const lay = (g: Geo) => g.applyMatrix4(new Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1)).rotateZ(-Math.atan(fall)).translate(rear, high, 0);
  const sheet = slab(flat, "z", -0.03, 0.06, { holes: [circle(0, latch, 0.7, 24), slot, circle(2.9, latch - 0.1, 0.25, 14)] });
  const dimple = lathe([[0.25, 0], [0.45, 0.22], [0.8, 0.2], [0.95, 0]], [2.9, latch - 0.1, 0.03], [0, 0, 1], 22), boss = lathe([[0, 0.2], [0.7, 0.2], [0.85, 0]], [1.2, latch - 1.4, 0.03], [0, 0, 1], 22);
  const skirt = skin([zs.map((z): P3 => [fold(z), y(fold(z)), z]), zs.map((z): P3 => [fold(z) + 0.25, lip(z)[1] - 0.1, z]), zs.map((z): P3 => [lip(z)[0] - 0.6, lip(z)[1] - 0.25, z])]);
  const tabs = [-16.4, -9, 9, 16.4].map((z) => box([lip(z)[0] - 0.75, lip(z)[1] - 0.2, z], [1.1, 0.1, 1.1], 0.03));
  part(s, "standin_body_radiator_panel", "chassis", [20, 8, 0], [ink(DARK, lay(fuse([sheet, dimple, boss])), skirt, ...tabs), ink(0x5b5a57, box([rear - 0.15, high + 0.05, 0], [0.7, 0.16, 23], 0.05)),
    ink(0xa9adb1, ...[-11, -4, 4, 11].map((z) => box([rear + 0.1, high + 0.12, z], [0.8, 0.12, 0.5], 0.03)), ...[-16.4, -9, 9, 16.4].map((z) => hex([lip(z)[0] - 0.75, lip(z)[1] - 0.15, z], "y", 0.5, 0.2)))],
  { sourced: "Black panel from the radiator to the front panel, with the hood latch opening in the middle and a cloth seal clipped along its rear edge: photos of a 1954 Victoria and a 1954 Skyliner with the hood up.", need: "Height of its rear and front edges, and photos of it from above and from below.", value: 2 });
}

export function body() { panels(); inner(); radiatorPanel(); }
