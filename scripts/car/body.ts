// Crestline Victoria hardtop (60B): body panels, glass and inner sheet metal. The chrome, lamps and seals are in body-trim.ts.
// Sourced: length, width, height, overhangs, bumper heights, windshield and rear window slope and width, trunk opening (Ford's 1954 sheet).
// The profile between those numbers was read off freely licensed side photos (credits in public/models/README.md) and is estimated.
// None of it comes from another 3D model.
import { C, arc, bothSides, box, circle, deg, ink, mirror, part, pipe, rrect, skin, slab, type Geo, type P2, type P3 } from "./kit";
import { HEIGHT, XF, XR } from "./layout";

const s = "body";
export const PAINT = 0x2f7f86, ROOF = 0xefe6d2, DARK = 0x151516, GOLD = 0xb9a15a;
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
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

// ---- curves along the car: x to height or half width ----
const crown = curve([88, 39.6], [84, 40.3], [80, 40.6], [70, 41.1], [50, 41.5], [30, 41.6], [20, 41.1], [0, 40.8], [-20, 40.3], [-40, 39.4], [-60, 38.4], [-80, 36.9], [-95, 35.9]);
const wide = curve([88, 33.4], [78, 34.8], [65, 35.4], [45, 35.8], [20, 35.95], [-20, 35.9], [-50, 35.7], [-75, 35.2], [-95, 33.8]); // at y 28
const shoulder = curve([88, 34.3], [70, 34.6], [45, 34.3], [20, 34.0], [-20, 34.2], [-50, 34.2], [-75, 33.9], [-95, 33.5]); // 3 in below the crown
const sill = curve([88, 31.5], [60, 34.2], [30, 34.6], [-20, 34.6], [-60, 34.4], [-95, 31.8]); // at y 11
const round = curve([88, 5], [50, 4.6], [40, 3.2], [31, 2.2], [-30, 2.2], [-45, 3], [-70, 4.6], [-95, 4]);
export const innerZ = curve([88, 22.5], [75, 24], [60, 25.5], [45, 27], [38, 29.5], [31, 31.2], [0, 31.2], [-38, 31.2], [-46, 30], [-60, 27.6], [-69, 25.6], [-95, 25.2]);
export const innerY = curve([88, 37.8], [80, 39.4], [75, 40], [60, 40.6], [45, 41.2], [38, 42], [31, 42.2], [0, 41.9], [-38, 41.4], [-46, 41.6], [-60, 41.4], [-69, 41.2], [-80, 39.2], [-88, 37.2], [-95, 34.6]);

/** Center of the right headlamp, on the front edge of the fender opening. Height 34 9/16 in and 29 5/16 in from the center line: Ford manual 7098-54, page 159 (page 108 gives the same pair as 58 11/16 in apart). The distance along the car is estimated. */
export const HEADLAMP: P3 = [85.5, 34.5625, 29.3125];
/** Center of the right tail lamp, on the end of the rear fender. The radius of the hole is TAILLAMP_R. */
export const TAILLAMP: P3 = [-94.8, 32.7, 30.3], TAILLAMP_R = 2.6;
/** Lower edge of the side: wheel openings, sill, and the run up to the bumpers. */
export function bottom(x: number) {
  const f = (x - XF) / 15.3, r = (x - XR) / 15.2;
  if (Math.abs(f) < 1) return mix(11.8, 15.5, (f + 1) / 2) + (27 - mix(11.8, 15.5, (f + 1) / 2)) * (1 - Math.abs(f) ** 2.3) ** 0.55;
  if (Math.abs(r) < 1) return 11.7 + (17.0 - 11.7) * (1 - Math.abs(r) ** 5) ** 0.5;
  return curve([88, 19.5], [80, 18], [73, 15.5], [72, 11.8], [-72, 11.8], [-74, 11.6], [-92, 14], [-95, 14.6])(x);
}
/** Skin of the side at a height, with the raised rear quarter that starts in a slanted crease. */
export function sideZ(x: number, y: number) {
  const y2 = crown(x) - 3, [a, b, c] = [sill(x), wide(x), shoulder(x)];
  const z = (a * (y - 28) * (y - y2)) / ((11 - 28) * (11 - y2)) + (b * (y - 11) * (y - y2)) / ((28 - 11) * (28 - y2)) + (c * (y - 11) * (y - 28)) / ((y2 - 11) * (y2 - 28));
  const crease = -25 - (29 - y) * 0.46;
  return z + 0.6 * ease((crease - x) / 1.6) * ease((x + 92) / 45) * ease((29.6 - y) / 1.4);
}
export const onSide = (x: number, y: number, lift = 0): P3 => [x, y, sideZ(x, y) + lift];
/** The front of the fender leans back below the headlamp. */
export const leanBack = ([x, y, z]: P3): P3 => [x > 74 ? x - ((x - 74) / 11.5) * 5.5 * ease((33 - y) / 9) : x, y, z];
function section(x: number, inset = 0): P3[] {
  const yb = bottom(x), top = crown(x), d = round(x), zs = sideZ(x, top - 3), zi = innerZ(x), yi = innerY(x);
  const pts: P3[] = [...[...range(yb, 28.4, 5), ...range(28.4, top - 3, 5).slice(1)].map((y) => onSide(x, y, -inset)), ...[18, 36, 54, 72, 90].map((a): P3 => [x, top - 3 + (3 - inset) * Math.sin(deg(a)), zs - d + (d - inset) * Math.cos(deg(a))])];
  for (const t of [0.35, 0.7, 1]) pts.push([x, mix(top - inset, yi, t ** 1.4), mix(zs - d, zi, t)]);
  return pts.map(leanBack);
}
const panel = (xs: number[]) => skin(xs.map((x) => section(x)));
export const arch = (c: number, r: number, n = 24) => Array.from({ length: n + 1 }, (_, i) => c + r * 0.9999 * Math.cos((i / n) * Math.PI));
/** Closed end of a fender, with a round hole for the lamp. */
const face = (x: number, inset: number, hole: P2, r: number, back = leanBack): Geo => {
  const edge = section(x, inset).map((p): P2 => [p[2], p[1]]), end = edge[edge.length - 1], start = edge[0];
  const inner = range(end[1], start[1], 8).slice(1).map((y): P2 => [end[0], y]);
  const g = slab([...edge, ...inner, ...range(end[0], start[0], 4).slice(1, -1).map((z): P2 => [z, start[1]])], "x", -0.04, 0.08, { holes: [circle(hole[0], hole[1], r, 28)] });
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + back([x, p.getY(i), 0])[0]);
  return g;
};

// ---- cabin glass lines, as functions of t from center (0) to the right side (1) ----
type Line = (t: number) => P3;
const bow = (c: P3, e: P3, k: number, ky = 2): Line => (t) => { const a = Math.abs(t); return [mix(c[0], e[0], a ** k), mix(c[1], e[1], a ** ky), e[2] * t]; };
export const windshieldBase = bow([41, 44.6, 0], [31.2, 43.8, 30.3], 2.4), header = bow([26.9, 58.9, 0], [18.3, 57.5, 24.6], 2.4, 2.6);
export const rearTop = bow([-54, 57.5, 0], [-49.5, 55.9, 23.2], 2.6), rearBase = bow([-67.4, 43.5, 0], [-43.6, 43.1, 30], 3);
export const railY = curve([18.3, 57.5], [0, 58.1], [-15, 58.0], [-30, 57.4], [-42, 56.8], [-49.5, 55.9]), railZ = curve([18.3, 24.6], [0, 25.3], [-15, 25.4], [-30, 25], [-42, 24.2], [-49.5, 23.2]);
const roofY = curve([26.9, 58.9], [18, 60.9], [5, 62.0], [-8, HEIGHT], [-30, 61.5], [-42, 59.9], [-54, 57.5]);
// Rear edge of the quarter window, and front edge of the rear window: the roof panel between them comes down to the belt.
const along = (pts: P3[]): ((t: number) => P3) => { const f = [0, 1, 2].map((k) => curve(...pts.map((p, i): P2 => [i / (pts.length - 1), p[k]]))); return (t) => [f[0](t), f[1](t), f[2](t)]; };
export const windowRear = along([[-16, 58.0, 25.4], [-20.5, 56.6, 25.7], [-25.5, 54.2, 26.4], [-30.5, 50.8, 27.6], [-35, 46.6, 29.3], [-38.2, 42.4, 31]]);
export const glassEdge = along([[-49.5, 55.9, 23.2], [-48.6, 53.6, 24.4], [-47.4, 51, 25.6], [-46, 48.4, 26.9], [-44.6, 45.8, 28.4], [-43.6, 43.1, 30]]);
/** Side glass leans in toward the roof. */
export const glassZ = (y: number) => 31 - ((y - 42) / 16) * 5.7;
export const T = range(-1, 1, 24), between = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const flipZ = ([x, y, z]: P3): P3 => [x, y, -z];
export const reverse = (p: P3[]) => [...p].reverse();

/** Roof surface: u from the windshield (0) to the rear window (1), t across. */
export const roofAt = (u: number, t: number): P3 => { const a = Math.abs(t), f = header(t), r = rearTop(t), x = mix(f[0], r[0], u), xs = mix(18.3, -49.5, u); return [x, railY(xs) + (roofY(mix(26.9, -54, u)) - railY(xs)) * (1 - a ** 2.5) ** 0.72, railZ(xs) * t]; };

const hoodMid = curve([44, 47], [55, 46.9], [62, 46.5], [70, 45.7], [77, 44.6], [82, 43.2], [86, 40.9], [88.4, 37.6]);
/** Hood surface: u from the cowl (0) to the nose (1), t across. */
export const hoodAt = (u: number, t: number): P3 => { const a = Math.abs(t), x = mix(44.4 - 4 * a ** 2.4, 88.4 - 3.4 * a * a, u), xc = mix(44.4, 88.4, u), e = innerY(x) + 0.15; return [x, e + (hoodMid(xc) - e) * (1 - a ** 2.3), (innerZ(x) - 0.25) * t]; };
/** Front panel between the fenders: how far forward it stands at a distance from the center line. */
export const noseX = (z: number) => 88.4 - 3.4 * (z / 22.3) ** 2;
/** Heights of the upper and lower edge of the grille opening. */
export const GRILLE = { top: 31.6, bottom: 20.6 };
const lidLine = along([[-69, 43.4, 25.05], [-76, 42.8, 25.05], [-84, 41.5, 24.9], [-91, 39.3, 24.7], [-94.6, 36.4, 24.2], [-96.2, 32, 23.4], [-97, 27, 22.6], [-96.8, 21.2, 22]]);
/** Trunk lid surface: v from the front edge (0) to the lower edge (1), t across. */
export const lidAt = (v: number, t: number, lift = 0): P3 => { const p = lidLine(v), a = Math.abs(t), drop = curve([0, 2.2], [0.4, 2.4], [0.56, 1.5], [0.75, 0.2], [1, 0])(v), fwd = curve([0, 0], [0.4, 0.6], [0.6, 1.8], [1, 1.6])(v); return [p[0] + fwd * a ** 2.4 - (v > 0.6 ? lift : 0), p[1] - drop * a ** 2.2 + (v > 0.6 ? 0 : lift), p[2] * t]; };
/** Roof panel between the side window and the rear window: v from the roof (0) down to the belt (1), w from windowRear (0) to glassEdge (1). */
export const sailAt = (v: number, w: number): P3 => {
  const p = between(windowRear(v), glassEdge(v), w), top = between(windowRear(0), glassEdge(0), w), k = (1 - v) ** 4;
  return [p[0], p[1] + (railY(top[0]) - top[1]) * k, p[2] + (railZ(top[0]) - top[2]) * k + 0.55 * Math.sin(Math.PI * w) * Math.sin(Math.PI * v)];
};

function panels() {
  const fender = [...range(31.15, XF - 15.35, 6), ...arch(XF, 15.3).reverse(), ...range(XF + 15.35, 84.5, 6)];
  const nose = [0.25, 0.5, 0.75, 1].map((u) => section(84.5 + u, 1.0 * (1 - Math.sqrt(1 - u * u))));
  const lip = (c: number, r: number, lift = -0.15) => pipe(arch(c, r, 30).map((x) => leanBack(onSide(x, bottom(x), lift))), 0.3, 48, 6, false);
  bothSides(s, "standin_body_front_fender", "paint", [14, 4, 26], [ink(PAINT, panel(fender), skin([section(84.5), ...nose]), face(HEADLAMP[0], 1.0, [HEADLAMP[2], HEADLAMP[1]], 3.5), lip(XF, 15.3))], { sourced: "The front and the width of the car match the published overhang and width.", need: "Photo straight from the side, taken from far away.", value: 1 });
  bothSides(s, "standin_body_door", "paint", [0, 0, 34], ink(PAINT, panel(range(-16.5, 30.9, 14))), { need: "Length of the door at the belt and at the sill.", value: 2 });
  const quarter = [...range(-16.8, -23, 4), ...range(-24, -38, 18), ...range(-39, XR + 15.25, 2), ...arch(XR, 15.2), ...range(XR - 15.25, -93.8, 7)];
  const tail = [0.4, 0.75, 1].map((u) => section(-93.8 - u, 1.1 * (1 - Math.sqrt(1 - u * u))));
  bothSides(s, "standin_body_quarter_panel", "paint", [-14, 4, 26], [ink(PAINT, panel(quarter), skin([section(-93.8), ...tail]), face(-94.8, 1.1, [30.3, 32.7], 2.6, (p) => p), lip(XR, 15.2))], { sourced: "The tail matches the published rear overhang.", need: "Length from the door to the tail lamp.", value: 2 });

  // Hood: edges follow the fenders, the nose bows forward.
  part(s, "standin_body_hood", "paint", [10, 34, 0], ink(PAINT, skin([...range(0, 0.8, 14), ...range(0.83, 1, 7)].map((u) => T.map((t) => hoodAt(u, t))))), { need: "Length of the hood and its width at the back.", value: 2 });

  // Front between the fenders: panel above the grille, the dark opening, and the pan below.
  const Z = range(-23.4, 23.4, 20), strip = (rows: [number, number][]) => skin(rows.map(([y, dx]) => Z.map((z): P3 => [noseX(z) + dx, y === 38 ? hoodAt(1, z / 22.3)[1] - 0.12 : y, z])));
  part(s, "standin_body_front_panel", "paint", [20, 0, 0], ink(PAINT, strip([[38, -0.1], [36, 0.3], [34, 0.1], [32.2, -0.9], [31.6, -1.8]]), strip([[20.6, -3.4], [19.4, -2.6], [17, -3.2], [14.5, -6]])));
  part(s, "standin_body_grille_opening", "cloth", [18, 0, 0], ink(DARK, strip([[31.6, -1.8], [31, -7], [21, -7.5], [20.6, -3.4]])));

  // Cowl, between the hood and the windshield.
  part(s, "standin_body_cowl", "paint", [0, 20, 0], [ink(PAINT, skin([0, 0.35, 0.7, 1].map((v) => T.map((t) => { const a = hoodAt(0, t), b = windshieldBase(t); return [mix(a[0] - 0.15, b[0], v), mix(a[1] - 0.5, b[1], v), mix(a[2], b[2], v)] as P3; })))),
    ink(DARK, ...range(-11, 11, 22).map((z) => box([42.6, mix(46.4, 45.6, Math.abs(z) / 11), z], [1.5, 0.14, 0.5], 0.05)))]);

  // Roof, with the panels that come down behind the side windows.
  const TR = [...range(-1, -0.86, 5), ...range(-0.8, 0.8, 18), ...range(0.86, 1, 5)];
  const sail = [0, 0.12, 0.28, 0.46, 0.64, 0.82, 1].map((v) => range(0, 1, 8).map((w) => sailAt(v, w)));
  part(s, "standin_body_roof", "paint", [0, 40, 0], ink(ROOF, skin(range(0, 1, 26).map((u) => TR.map((t) => roofAt(u, t)))), skin(sail), mirror(skin(sail))), { sourced: `Highest point ${HEIGHT} in above the road.`, need: "Photo straight from the side, taken from far away.", value: 1 });

  // Trunk lid: 50.1 in wide at the top of the opening and 44.0 at the bottom.
  const V = [...range(0, 0.45, 8), ...range(0.5, 0.75, 7), ...range(0.82, 1, 3)];
  part(s, "standin_body_trunk_lid", "paint", [-14, 30, 0], ink(PAINT, skin(V.map((v) => T.map((t) => lidAt(v, t * 0.993))))), { sourced: "Opening 50.1 in wide at the top and 44.0 in at the bottom.", need: "Length of the lid over the curve.", value: 3 });
  const frontOfLid: Line = (t) => { const a = Math.abs(t); if (a < 0.75) { const p = lidAt(0, t / 0.75); return [p[0] + 0.2, p[1], p[2]]; } const x = mix(-69, -44.5, (a - 0.75) / 0.25); return [x, innerY(x), Math.sign(t) * innerZ(x)]; };
  const T2 = [...range(-1, -0.75, 8), ...range(-0.66, 0.66, 12), ...range(0.75, 1, 8)];
  const jamb = (k: number) => skin(V.map((v) => [0, 0.5, 1].map((w): P3 => { const a = lidAt(v, 1), y = a[1]; return [mix(a[0], Math.max(a[0], -94.8), w), y - 0.1, k * mix(a[2] + 0.1, 25.4, w)]; })));
  part(s, "standin_body_rear_panel", "paint", [-14, 6, 0], ink(PAINT, skin([0, 0.3, 0.65, 1].map((v) => T2.map((t) => { const a = rearBase(t), b = frontOfLid(t); return between([a[0], a[1] - 0.2, a[2]], b, v); }))), jamb(1), jamb(-1),
    skin([[21, -96.7], [19, -96.3], [16, -95.6], [13.8, -93]].map(([y, x]) => range(-31, 31, 16).map((z): P3 => [x + 2.4 * (z / 31) ** 2, y, z])))));

  // Windows.
  const pane = (a: Line, b: Line, bulge: number) => skin(range(0, 1, 8).map((v) => T.map((t) => { const p = between(a(t * 0.985), b(t * 0.985), v); return [p[0] + bulge * Math.sin(Math.PI * v), p[1], p[2]] as P3; })));
  part(s, "standin_body_windshield", "glass", [20, 18, 0], ink(C.glass, pane(windshieldBase, header, 0.7)), { sourced: "56.0 in wide and 44 degrees from upright, one piece." });
  part(s, "standin_body_rear_window", "glass", [-20, 18, 0], ink(C.glass, skin(range(0, 1, 10).map((v) => T.map((t) => {
    const a = Math.abs(t), c = between([-54, 57.5, 0], [-67.4, 43.5, 0], v), e = glassEdge(v); return [mix(c[0], e[0], a ** mix(2.6, 3, v)) - 0.7 * Math.sin(Math.PI * v) * (1 - a), mix(c[1], e[1], a * a), e[2] * t * 0.99] as P3;
  })))), { sourced: "43 degrees from upright, as published." });
  const sideGlass = (pts: P2[]) => { const g = slab(pts, "z", -0.1, 0.2), p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + glassZ(p.getY(i))); return g; };
  const rail = (a: number, b: number) => range(a, b, 6).map((x): P2 => [x, railY(x) - 0.7]), rearEdge = range(1, 0.06, 8).map((v): P2 => { const p = windowRear(v); return [p[0] + 0.7, p[1] - 0.3]; });
  bothSides(s, "standin_body_vent_glass", "glass", [8, 0, 40], ink(C.glass, sideGlass([[11.4, 42.2], [29.6, 42.6], ...range(17.6, 11.4, 2).map((x): P2 => [x, railY(x) - 0.7])])));
  bothSides(s, "standin_body_door_glass", "glass", [0, 6, 44], ink(C.glass, sideGlass([[-16.2, 42], [10.6, 42.2], ...rail(10.6, -16.2)])));
  bothSides(s, "standin_body_quarter_glass", "glass", [-8, 6, 40], ink(C.glass, sideGlass([[-17, 42], [-17, railY(-17) - 0.9], ...[...rearEdge].reverse().filter((p) => p[0] < -17.4)])));
}

/** Sheet metal under and inside the body. */
function inner() {
  const ridge = curve([35, 27.8], [28, 27.6], [20, 24.6], [10, 22], [0, 19.6], [-20, 18.4], [-36, 21]), flat = curve([35, 20], [31, 14.5], [27, 13.1], [-29, 13.1], [-33, 14.4], [-36, 15.4], [-40, 20.5], [-46, 24.5], [-62, 24.5], [-66, 22], [-88, 22], [-95, 20.4]);
  const Z = [...range(-31, -10, 4), ...range(-9, 9, 12), ...range(10, 31, 4)], X = [35, 33, 31, 29, 27, 22, 16, 8, 0, -10, -20, -29, -33, -36, -38, -40, -43, -46, -54, -62, -64, -66, -80, -88, -95];
  part(s, "standin_body_floor", "iron", [0, -20, 0], ink(0x3c4245, skin(X.map((x) => Z.map((z): P3 => { const f = flat(x), r = Math.max(f, x > -38 ? ridge(x) : f); return [x, mix(f, r, ease((10 - Math.abs(z)) / 5)), z]; })))));
  const wall = (y: number) => curve([20, 35], [28, 35.2], [36, 36.2], [42, 39.5], [45, 41])(y);
  part(s, "standin_body_firewall", "paint", [4, 6, 0], [ink(PAINT, skin([20, 24, 28, 32, 36, 39, 42, 44.4].map((y) => range(-30, 30, 14).map((z): P3 => [wall(y) - (y < 28.5 && Math.abs(z) < 10 ? 0.6 : 0) - Math.max(0, Math.abs(z) - 20) * 0.35, Math.min(y, 44.2 - Math.abs(z) * 0.06), z]))))]);
  // Inner fenders, radiator support and rear wheelhouses.
  const apron = skin([[36, 41], [46, 40.6], [56, 40.2], [66, 39.8], [78, 38.6]].map(([x, y]) => [1, 0.8, 0.55, 0.3, 0].map((v): P3 => { const low = 16 + 11.6 * Math.max(0, 1 - Math.abs((x - XF) / 16) ** 2.2); return [x, mix(low, y, v), 26.7 + (v > 0.9 ? (innerZ(x) - 26.7) * 0.8 : 0)]; })));
  bothSides(s, "standin_body_inner_fender", "iron", [0, 10, 12], ink(DARK, apron));
  part(s, "standin_body_radiator_support", "iron", [26, 0, 0], ink(DARK, slab(rrect(53, 22, 1, 2, 0, 28.5), "x", 69.4, 0.2, { holes: [rrect(22.5, 16.8, 0.6, 2, 0, 29.6)] }), box([70.6, 39.6, 0], [2.6, 0.5, 53], 0.1)));
  bothSides(s, "standin_body_rear_wheelhouse", "iron", [0, 10, -6], ink(0x3c4245, skin(range(-100, 100, 14).map((a) => [[15.6, 23.2], [15.6, 32.6]].map(([r, z]): P3 => [XR + r * Math.sin(deg(a)), 13.4 + r * Math.cos(deg(a)), z]))), slab([...arc(XR, 13.4, 15.6, deg(-10), deg(190), 16), ...arc(XR, 13.4, 4, deg(190), deg(-10), 8)], "z", 23.2, 0.1)));
}

export function body() { panels(); inner(); }
