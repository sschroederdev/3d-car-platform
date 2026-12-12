// Crestline Victoria hardtop (60B): panels, glass, trim, emblems and seals.
// Sourced: length, width, height, overhangs, bumper heights, windshield and rear window slope and width, trunk opening (Ford's 1954 sheet).
// The profile between those numbers was read off freely licensed side photos (credits in public/models/README.md) and is estimated.
// None of it comes from another 3D model.
import { C, arc, beam, bothSides, box, circle, cyl, deg, fuse, ink, lathe, mirror, notModeled, part, pipe, rrect, skin, slab, spring, turn, type Geo, type P2, type P3 } from "./kit";
import { HEIGHT, X_FRONT, X_REAR, XF, XR } from "./layout";

const s = "body";
export const PAINT = 0x2f7f86, ROOF = 0xefe6d2, DARK = 0x151516, GOLD = 0xb9a15a;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));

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

/** Lower edge of the side: wheel openings, sill, and the run up to the bumpers. */
function bottom(x: number) {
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
const onSide = (x: number, y: number, lift = 0): P3 => [x, y, sideZ(x, y) + lift];
/** The front of the fender leans back below the headlamp. */
const leanBack = ([x, y, z]: P3): P3 => [x > 74 ? x - ((x - 74) / 11.5) * 5.5 * ease((33 - y) / 9) : x, y, z];
function section(x: number, inset = 0): P3[] {
  const yb = bottom(x), top = crown(x), d = round(x), zs = sideZ(x, top - 3), zi = innerZ(x), yi = innerY(x);
  const pts: P3[] = [...[...range(yb, 28.4, 5), ...range(28.4, top - 3, 5).slice(1)].map((y) => onSide(x, y, -inset)), ...[18, 36, 54, 72, 90].map((a): P3 => [x, top - 3 + (3 - inset) * Math.sin(deg(a)), zs - d + (d - inset) * Math.cos(deg(a))])];
  for (const t of [0.35, 0.7, 1]) pts.push([x, mix(top - inset, yi, t ** 1.4), mix(zs - d, zi, t)]);
  return pts.map(leanBack);
}
const panel = (xs: number[]) => skin(xs.map((x) => section(x)));
const arch = (c: number, r: number, n = 24) => Array.from({ length: n + 1 }, (_, i) => c + r * 0.9999 * Math.cos((i / n) * Math.PI));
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
const rearTop = bow([-54, 57.5, 0], [-49.5, 55.9, 23.2], 2.6), rearBase = bow([-67.4, 43.5, 0], [-43.6, 43.1, 30], 3);
const railY = curve([18.3, 57.5], [0, 58.1], [-15, 58.0], [-30, 57.4], [-42, 56.8], [-49.5, 55.9]), railZ = curve([18.3, 24.6], [0, 25.3], [-15, 25.4], [-30, 25], [-42, 24.2], [-49.5, 23.2]);
const roofY = curve([26.9, 58.9], [18, 60.9], [5, 62.0], [-8, HEIGHT], [-30, 61.5], [-42, 59.9], [-54, 57.5]);
// Rear edge of the quarter window, and front edge of the rear window: the roof panel between them comes down to the belt.
const along = (pts: P3[]): ((t: number) => P3) => { const f = [0, 1, 2].map((k) => curve(...pts.map((p, i): P2 => [i / (pts.length - 1), p[k]]))); return (t) => [f[0](t), f[1](t), f[2](t)]; };
const windowRear = along([[-16, 58.0, 25.4], [-20.5, 56.6, 25.7], [-25.5, 54.2, 26.4], [-30.5, 50.8, 27.6], [-35, 46.6, 29.3], [-38.2, 42.4, 31]]);
const glassEdge = along([[-49.5, 55.9, 23.2], [-48.6, 53.6, 24.4], [-47.4, 51, 25.6], [-46, 48.4, 26.9], [-44.6, 45.8, 28.4], [-43.6, 43.1, 30]]);
/** Side glass leans in toward the roof. */
export const glassZ = (y: number) => 31 - ((y - 42) / 16) * 5.7;
const T = range(-1, 1, 24), between = (a: P3, b: P3, t: number): P3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const flipZ = ([x, y, z]: P3): P3 => [x, y, -z];
const reverse = (p: P3[]) => [...p].reverse();

/** Roof surface: u from the windshield (0) to the rear window (1), t across. */
export const roofAt = (u: number, t: number): P3 => { const a = Math.abs(t), f = header(t), r = rearTop(t), x = mix(f[0], r[0], u), xs = mix(18.3, -49.5, u); return [x, railY(xs) + (roofY(mix(26.9, -54, u)) - railY(xs)) * (1 - a ** 2.5) ** 0.72, railZ(xs) * t]; };

function panels() {
  const fender = [...range(31.15, XF - 15.35, 6), ...arch(XF, 15.3).reverse(), ...range(XF + 15.35, 84.5, 6)];
  const nose = [0.25, 0.5, 0.75, 1].map((u) => section(84.5 + u, 1.0 * (1 - Math.sqrt(1 - u * u))));
  const lip = (c: number, r: number, lift = -0.15) => pipe(arch(c, r, 30).map((x) => leanBack(onSide(x, bottom(x), lift))), 0.3, 48, 6, false);
  bothSides(s, "standin_body_front_fender", "paint", [14, 4, 26], [ink(PAINT, panel(fender), skin([section(84.5), ...nose]), face(85.5, 1.0, [29.5, 36.5], 3.5), lip(XF, 15.3))], { sourced: "The front and the width of the car match the published overhang and width.", need: "Photo straight from the side, taken from far away.", value: 1 });
  bothSides(s, "standin_body_door", "paint", [0, 0, 34], ink(PAINT, panel(range(-16.5, 30.9, 14))), { need: "Length of the door at the belt and at the sill.", value: 2 });
  const quarter = [...range(-16.8, -23, 4), ...range(-24, -38, 18), ...range(-39, XR + 15.25, 2), ...arch(XR, 15.2), ...range(XR - 15.25, -93.8, 7)];
  const tail = [0.4, 0.75, 1].map((u) => section(-93.8 - u, 1.1 * (1 - Math.sqrt(1 - u * u))));
  bothSides(s, "standin_body_quarter_panel", "paint", [-14, 4, 26], [ink(PAINT, panel(quarter), skin([section(-93.8), ...tail]), face(-94.8, 1.1, [30.3, 32.7], 2.6, (p) => p), lip(XR, 15.2))], { sourced: "The tail matches the published rear overhang.", need: "Length from the door to the tail lamp.", value: 2 });

  // Hood: edges follow the fenders, the nose bows forward.
  const mid = curve([44, 47], [55, 46.9], [62, 46.5], [70, 45.7], [77, 44.6], [82, 43.2], [86, 40.9], [88.4, 37.6]);
  const hoodAt = (u: number, t: number): P3 => { const a = Math.abs(t), x = mix(44.4 - 4 * a ** 2.4, 88.4 - 3.4 * a * a, u), xc = mix(44.4, 88.4, u), e = innerY(x) + 0.15; return [x, e + (mid(xc) - e) * (1 - a ** 2.3), (innerZ(x) - 0.25) * t]; };
  part(s, "standin_body_hood", "paint", [10, 34, 0], ink(PAINT, skin([...range(0, 0.8, 14), ...range(0.83, 1, 7)].map((u) => T.map((t) => hoodAt(u, t))))), { need: "Length of the hood and its width at the back.", value: 2 });

  // Front between the fenders: panel above the grille, the dark opening, and the pan below.
  const nosX = (z: number) => 88.4 - 3.4 * (z / 22.3) ** 2, Z = range(-23.4, 23.4, 20), strip = (rows: [number, number][]) => skin(rows.map(([y, dx]) => Z.map((z): P3 => [nosX(z) + dx, y === 38 ? hoodAt(1, z / 22.3)[1] - 0.12 : y, z])));
  part(s, "standin_body_front_panel", "paint", [20, 0, 0], ink(PAINT, strip([[38, -0.1], [36, 0.3], [34, 0.1], [32.2, -0.9], [31.6, -1.8]]), strip([[20.6, -3.4], [19.4, -2.6], [17, -3.2], [14.5, -6]])));
  part(s, "standin_body_grille_opening", "cloth", [18, 0, 0], ink(DARK, strip([[31.6, -1.8], [31, -7], [21, -7.5], [20.6, -3.4]])));

  // Cowl, between the hood and the windshield.
  part(s, "standin_body_cowl", "paint", [0, 20, 0], [ink(PAINT, skin([0, 0.35, 0.7, 1].map((v) => T.map((t) => { const a = hoodAt(0, t), b = windshieldBase(t); return [mix(a[0] - 0.15, b[0], v), mix(a[1] - 0.5, b[1], v), mix(a[2], b[2], v)] as P3; })))),
    ink(DARK, ...range(-11, 11, 22).map((z) => box([42.6, mix(46.4, 45.6, Math.abs(z) / 11), z], [1.5, 0.14, 0.5], 0.05)))]);

  // Roof, with the panels that come down behind the side windows.
  const TR = [...range(-1, -0.86, 5), ...range(-0.8, 0.8, 18), ...range(0.86, 1, 5)];
  const sail = [0, 0.12, 0.28, 0.46, 0.64, 0.82, 1].map((v) => range(0, 1, 8).map((w): P3 => {
    const p = between(windowRear(v), glassEdge(v), w), top = between(windowRear(0), glassEdge(0), w), k = (1 - v) ** 4;
    return [p[0], p[1] + (railY(top[0]) - top[1]) * k, p[2] + (railZ(top[0]) - top[2]) * k + 0.55 * Math.sin(Math.PI * w) * Math.sin(Math.PI * v)];
  }));
  part(s, "standin_body_roof", "paint", [0, 40, 0], ink(ROOF, skin(range(0, 1, 26).map((u) => TR.map((t) => roofAt(u, t)))), skin(sail), mirror(skin(sail))), { sourced: `Highest point ${HEIGHT} in above the road.`, need: "Photo straight from the side, taken from far away.", value: 1 });

  // Trunk lid: 50.1 in wide at the top of the opening and 44.0 at the bottom.
  const lid = along([[-69, 43.4, 25.05], [-76, 42.8, 25.05], [-84, 41.5, 24.9], [-91, 39.3, 24.7], [-94.6, 36.4, 24.2], [-96.2, 32, 23.4], [-97, 27, 22.6], [-96.8, 21.2, 22]]);
  const lidAt = (v: number, t: number, lift = 0): P3 => { const p = lid(v), a = Math.abs(t), drop = curve([0, 2.2], [0.4, 2.4], [0.56, 1.5], [0.75, 0.2], [1, 0])(v), fwd = curve([0, 0], [0.4, 0.6], [0.6, 1.8], [1, 1.6])(v); return [p[0] + fwd * a ** 2.4 - (v > 0.6 ? lift : 0), p[1] - drop * a ** 2.2 + (v > 0.6 ? 0 : lift), p[2] * t]; };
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

function trim() {
  const bar = (pts: P3[], h: number, w = 0.4) => skin([[-0.5, -0.1], [-0.42, 0.55], [-0.2, 0.92], [0.05, 1], [0.3, 0.8], [0.45, 0.4], [0.5, -0.1]].map(([v, d]) => pts.map(([x, y, z]): P3 => [x, y + v * h, z + d * w])));
  // Side molding with the dip behind the door, sill strip, stone shields and gold panel.
  const line = curve([75, 31.8], [30, 30.8], [0, 29.6], [-30, 28.6], [-85, 27.1], [-93, 26.9]);
  const patch = (a: P2, b: P2, c: P2, d: P2, lift: number, n = 6) => skin(range(0, 1, n).map((v) => range(0, 1, 4).map((u): P3 => onSide(mix(mix(a[0], b[0], u), mix(d[0], c[0], u), v), mix(mix(a[1], b[1], u), mix(d[1], c[1], u), v), lift))));
  const wedge: P2[] = [[-16.7, 0.3], [-18.6, 0.7], [-20.4, 1.5], [-22.0, 2.7], [-23.3, 4.0], [-24.2, 4.0], [-24.6, 2.9], [-25.4, 1.6], [-26.4, 0.8], [-28.0, 0.3]];
  const ridge = (p: P2[], r = 0.2) => fuse(p.slice(1).map((b, i) => pipe(range(0, 1, 2).map((t) => onSide(mix(p[i][0], b[0], t), mix(p[i][1], b[1], t), 0.12)), r, 4, 8)));
  const run = (a: number, b: number, n: number) => range(a, b, n).map((x) => onSide(x, line(x), 0.12));
  bothSides(s, "standin_body_side_trim", "chrome", [0, 0, 44], [
    ink(C.chrome, bar(run(75, -93, 60), 0.95), bar(range(43, -42, 18).map((x) => onSide(x, 10.7, 0.15)), 2.2, 0.5),
      // Wedge behind the door, under the molding.
      skin(range(0, 1, 4).map((v) => wedge.map(([x, drop]) => onSide(x, line(x) - drop * v, 0.08)))), ridge(wedge.map(([x, drop]): P2 => [x, line(x) - drop]), 0.14),
      // Stone shield ahead of the rear wheel: a framed panel and three rounded bars.
      patch([-27.5, 17.6], [-31.7, 17.4], [-35.1, 12.8], [-31.1, 12.9], 0.17, 8), ridge([[-31.1, 12.9], [-27.4, 17.65], [-31.2, 17.5], [-32.0, 17.1], [-35.2, 12.7], [-31.1, 12.9]]), ...[0, 1, 2].map((k) => ridge([[-32.5 - k * 1.4, 17.45], [-33.2 - k * 1.4, 17.1], [-36.6 - k * 1.4, 12.75]]))),
  ], { sourced: "Follows the published width over the moldings.", need: "Photo of the trim behind the door.", value: 2 });
  // Belt, drip rail, window frames and the panel under the rear roof post.
  const belt = (a: number, b: number) => range(a, b, 12).map((x): P3 => [x, innerY(x) + 0.15, innerZ(x) + 0.1]), tube = (p: P3[], r: number, n = p.length * 3) => pipe(p, r, n, 6);
  const post: P3[] = range(0, 1, 6).map((v) => { const p = between([31.2, 43.8, 30.3], [18.3, 57.5, 24.6], v); return [p[0] - 0.4, p[1], p[2] + 0.15]; });
  bothSides(s, "standin_body_window_trim", "chrome", [0, 14, 30], ink(C.chrome, tube(belt(30.5, -38), 0.42, 30), tube(range(18.3, -16, 12).map((x): P3 => [x, railY(x) - 0.1, railZ(x) + 0.25]), 0.36, 24), tube(range(0.02, 1, 10).map((v) => { const p = windowRear(v); return [p[0], p[1], p[2] + 0.15]; }), 0.36, 24), tube(post, 0.5, 10),
    tube(range(42.2, 56.9, 4).map((y): P3 => [11, y, glassZ(y) + 0.1]), 0.34, 8), tube(range(42.2, 57.1, 4).map((y): P3 => [-16.6, y, glassZ(y) + 0.1]), 0.3, 8), tube([[29.8, 42.7, 31], [24, 50.2, 28.2], [18, 56.6, 25.4]], 0.28, 8), tube(range(0, 1, 10).map((v) => { const p = glassEdge(v); return [p[0] + 0.3, p[1], p[2] + 0.3]; }), 0.42, 24)));
  part(s, "standin_body_glass_trim", "chrome", [0, 26, 0], ink(C.chrome, tube(T.map((t) => { const p = windshieldBase(t); return [p[0] + 0.15, p[1] + 0.15, p[2]]; }), 0.4, 48), tube(T.map((t) => { const p = header(t); return [p[0] + 0.3, p[1] + 0.05, p[2]]; }), 0.4, 48), tube(T.map((t) => { const p = rearBase(t); return [p[0], p[1] + 0.1, p[2]]; }), 0.45, 60), tube(T.map((t) => { const p = rearTop(t); return [p[0] - 0.2, p[1] + 0.1, p[2]]; }), 0.4, 48)));

  // Grille: one bar with a ringed center, two spinners, round parking lamps, ends wrapped around the fenders.
  const barY = 25.4, barX = curve([0, 89], [14, 88], [24, 86.2], [30, 83.6], [34, 80.6], [35.4, 78]);
  const half = [...range(0, 30, 10), 32, 34, 35.4].map((z): P3 => [barX(z) - 0.8, barY, z]), whole = [...reverse(half).map(flipZ), ...half.slice(1)];
  const bullet = (z: number, r: number, l: number) => lathe([[r * 1.25, 0.3], [r * 1.32, 0.9], [r * 1.18, 1.3], [r * 0.95, 1.1], [r * 0.9, 1.2], [r * 0.72, l * 0.6], [r * 0.4, l * 0.9], [0, l]], [barX(Math.abs(z)) - 0.6, barY, z], "x", 32);
  part(s, "standin_body_grille", "chrome", [30, 0, 0], [
    ink(C.chrome, skin([[-1.7, -0.9], [-1.5, 0.5], [0, 1.1], [1.5, 0.5], [1.7, -0.9]].map(([y, d]) => whole.map(([x, yy, z]): P3 => { const k = clamp((Math.abs(z) - 24) / 10); return [x + d * (1 - k * 0.8), yy + y, z + Math.sign(z) * d * k * 0.9]; }))), bullet(0, 3.1, 4.4), bullet(11.5, 1.3, 2.6), bullet(-11.5, 1.3, 2.6),
      ...[-1, 1].map((k) => lathe([[1.9, 0.6], [2.2, 1.3], [2.5, 0.9], [2.6, 0]], [barX(27) - 0.4, barY, k * 27], [0.9, 0, k * 0.42], 28)), pipe(range(-23, 23, 20).map((z): P3 => [88.4 - 3.4 * (z / 22.3) ** 2 - 1.2, 31.6, z]), 0.45, 40, 8), pipe(range(-23, 23, 20).map((z): P3 => [88.4 - 3.4 * (z / 22.3) ** 2 - 3.0, 20.5, z]), 0.4, 40, 8)),
    ink(0xf3ecd8, ...[-1, 1].map((k) => lathe([[1.95, 0.6], [1.6, 1.15], [0.8, 1.45], [0, 1.5]], [barX(27) - 0.4, barY, k * 27], [0.9, 0, k * 0.42], 24))),
  ], { need: "Photo straight from the front.", value: 1 });

  // Bumpers: ends, guards and heights follow the published overhangs and ground clearances.
  const bumper = (xs: [number, number][], y0: number, y1: number, dir: 1 | -1) => {
    const p = [...xs.slice(1).reverse().map(([x, z]): P2 => [x, -z]), ...xs.map(([x, z]): P2 => [x, z])], n = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [((b[1] - a[1]) / l) * dir, (-(b[0] - a[0]) / l) * dir]; });
    return skin([[0, -1.6], [0.03, -0.5], [0.2, 0.55], [0.42, 0.9], [0.62, 0.62], [0.8, 0.95], [0.95, 0.3], [1, -1.2]].map(([v, d]) => p.map(([x, z], i): P3 => [x + n[i][0] * d * dir, mix(y0, y1, v), z + n[i][1] * d * dir])));
  };
  const guard = (x: number, y0: number, y1: number, z: number, d: 1 | -1) => skin(range(0, 1, 8).map((v) => range(-1, 1, 8).map((u): P3 => { const r = Math.sin(Math.PI * clamp(0.06 + v * 0.88)) ** 0.45; return [x - d * (3.4 - 3.4 * Math.sqrt(1 - (u * 0.97) ** 2) * r), mix(y0, y1, v), z + u * 1.55 * (0.75 + 0.25 * r)]; })));
  part(s, "standin_body_front_bumper", "chrome", [44, -6, 0], ink(C.chrome, bumper([[90.6, 0], [90.4, 8], [89.8, 16], [88.6, 23], [86.4, 29], [82.8, 33.6], [78, 35.8], [73.5, 36.15]], 14.3, 20.4, 1), ...[-14, 14].map((z) => guard(X_FRONT, 13.4, 23.4, z, 1))), { sourced: "Lower edge 14.3 in above the road, guards 13.4 in, 35.1 in ahead of the front axle.", need: "Height of the bumper face.", value: 3 });
  part(s, "standin_body_rear_bumper", "chrome", [-44, -6, 0], ink(C.chrome, bumper([[-103.2, 0], [-103, 8], [-102.5, 16], [-101.6, 24], [-99.8, 30], [-96.6, 34], [-92, 35.4], [-87.5, 35.5]], 12.8, 19, -1), ...[-17, 17].map((z) => guard(X_REAR, 12.0, 21.6, z, -1))), { sourced: "Lower edge 12.8 in above the road, guards 12.0 in, 47.6 in behind the rear axle.", need: "Height of the bumper face.", value: 3 });
  part(s, "standin_body_plate", "paint", [-40, 4, 0], [ink(0xf0ead6, slab(rrect(12, 6, 0.4, 3, 0, 25.4), "x", -98.6, 0.06)), ink(C.chrome, pipe([...rrect(12.4, 6.4, 0.5, 3, 0, 25.4), [6.2, 28.1] as P2].map(([z, y]): P3 => [-98.5, y, z]), 0.14, 50, 6), box([-98.3, 29.2, 0], [1.0, 0.9, 3], 0.25))]);

  // Hood ornament, door handles and locks.
  part(s, "standin_body_hood_ornament", "chrome", [18, 44, 0], ink(C.chrome, lathe([[0, 0], [0.3, 0.4], [0.55, 1.8], [0.6, 4], [0.45, 7], [0.2, 9.5], [0, 10]], [88.9, 44.3, 0], [-1, 0.14, 0], 20), skin([[83, 45.3, 0.4], [80.5, 45.7, 3.6], [78.6, 46.0, 5.6]].map(([x, y, z]) => [0, 1].map((t): P3 => [x - t * 2.4, y, z]))), skin([[83, 45.3, -0.4], [80.5, 45.7, -3.6], [78.6, 46.0, -5.6]].map(([x, y, z]) => [0, 1].map((t): P3 => [x - t * 2.4, y, z]))), box([81.4, 44.3, 0], [4.8, 1.5, 0.8], 0.25)));
  bothSides(s, "standin_body_door_handle", "chrome", [0, 0, 52], ink(C.chrome, beam([[-9.2, 37.6, sideZ(-9, 37.6) + 0.2], [-9.6, 37.6, sideZ(-9, 37.6) + 1.5], [-14.6, 37.5, sideZ(-14.6, 37.5) + 1.5]], 0.45, 0.8), lathe([[0.75, 0], [0.8, 0.4], [0.5, 0.9], [0, 1.0]], onSide(-14.4, 37.4), "z", 18), lathe([[0.5, 0], [0.48, 0.2], [0, 0.25]], onSide(-13.6, 34.4), "z", 16)));
}

/** Text strokes as [right, up] with lower-case letters one unit high. */
const SCRIPT: P2[][] = [
  [[1.5, 1.7], [1.1, 2.05], [0.5, 1.7], [0.2, 0.9], [0.5, 0.15], [1.1, 0.05], [1.6, 0.4], [1.95, 1.08], [2.1, 0.98], [2.38, 0.95], [2.35, 0.3], [2.55, 0.05], [2.85, 0.35], [3.2, 0.78], [3.12, 1.04], [2.9, 0.88], [2.88, 0.35], [3.15, 0.04], [3.5, 0.3],
    [3.86, 1.05], [4.06, 0.5], [3.94, 0.06], [3.66, 0.12], [4.05, 0.1], [4.35, 0.4], [4.68, 1.2], [4.82, 1.95], [4.66, 1.0], [4.66, 0.2], [4.86, 0.04], [5.12, 0.35], [5.5, 1.4], [5.5, 2.12], [5.3, 1.95], [5.26, 0.6], [5.42, 0.06], [5.7, 0.35], [5.94, 1.0], [5.92, 0.3], [6.07, 0.05],
    [6.3, 0.35], [6.46, 1.0], [6.46, 0.05], [6.68, 0.78], [6.95, 1.0], [7.06, 0.6], [7.02, 0.15], [7.2, 0.05], [7.48, 0.35], [7.85, 0.78], [7.78, 1.04], [7.56, 0.88], [7.54, 0.35], [7.85, 0.04], [8.5, 0.4]],
  [[4.35, 1.4], [5.15, 1.45]], [[5.98, 1.42], [6.04, 1.52]],
];

function emblems() {
  // The script reads forward on both sides of the car, so the right one is not a mirror image.
  const script = (side: 1 | -1) => ink(C.chrome, ...SCRIPT.map((stroke) => pipe(stroke.map(([u, v]): P3 => { const x = side === 1 ? -40.4 + u * 1.3 : -29.4 - u * 1.3, y = 24.7 + v * 1.25 + 0.028 * (x + 35); return [x, y, side * (sideZ(x, y) + 0.2)]; }), 0.13, stroke.length * 5, 6)));
  part(s, "body_crestline_script", "chrome", [-6, 0, -56], script(-1), { sourced: "Two, one on each rear quarter.", need: "Length of the script and its distance from the door.", value: 2 });
  part(s, "body_crestline_script__rh", "chrome", [-6, 0, 56], script(1));

  /** Shield with three fields, facing +x and upright around the origin. */
  const shield: P2[] = [[-0.8, 1], [0, 0.86], [0.8, 1], [0.95, 0.85], [0.86, 0], [0.55, -0.7], [0, -1.1], [-0.55, -0.7], [-0.86, 0], [-0.95, 0.85]];
  const crest = (k: number) => [ink(C.chrome, slab(shield.map(([z, y]) => [z * k, y * k] as P2), "x", 0, 0.18 * k, { bevel: 0.05 * k })), ink(0x1c3f8c, slab([[0.08, 0.72], [0.78, 0.78], [0.72, 0.1], [0.08, 0.1]].map(([z, y]) => [z * k, y * k] as P2), "x", 0.18 * k, 0.02)), ink(C.red, slab([[-0.08, 0.72], [-0.78, 0.78], [-0.72, 0.1], [-0.08, 0.1]].map(([z, y]) => [z * k, y * k] as P2), "x", 0.18 * k, 0.02)), ink(C.black, slab([[-0.7, 0], [0.7, 0], [0.45, -0.6], [0, -0.9], [-0.45, -0.6]].map(([z, y]) => [z * k, y * k] as P2), "x", 0.18 * k, 0.02))];
  const place = (g: Geo[], p: P3, yaw: number, pitch = 0) => fuse(g.map((h) => turn(turn(h, "z", pitch), "y", yaw).translate(p[0], p[1], p[2])));
  // On the panel under each rear roof post, and in the middle of the rear seat back.
  part(s, "body_crest_emblem", "chrome", [-4, 14, 0], [place(crest(0.95), [-41.2, 46.2, 29.0], deg(-90), deg(16)), place(crest(0.95), [-41.2, 46.2, -29.0], deg(90), deg(16)), place(crest(1.1), [-37.0, 33.2, 0], 0, deg(18))], { sourced: "Used on the doors, the quarters and the rear seat.", need: "Which of those places carry one on your car, and its height.", value: 2 });
  part(s, "body_hood_emblem_bezel", "chrome", [26, 10, 0], place([ink(C.chrome, slab([[-2.3, 1.5], [0, 1.2], [2.3, 1.5], [2.5, 1.1], [1.9, -0.6], [0, -2.0], [-1.9, -0.6], [-2.5, 1.1]], "x", 0, 0.5, { bevel: 0.14, holes: [[[-1.8, 1.0], [0, 0.75], [1.8, 1.0], [1.4, -0.4], [0, -1.35], [-1.4, -0.4]]] })), ink(0x1c3f8c, slab([[-1.9, 1.05], [0, 0.8], [1.9, 1.05], [1.45, -0.45], [0, -1.45], [-1.45, -0.45]], "x", 0.02, 0.2)), ...crest(0.7).map((g) => g.translate(0.2, 0, 0))], [87.1, 40.2, 0], 0, deg(26)), { need: "Height and width of the bezel.", value: 3 });
  const eight = ink(C.chrome, pipe(Array.from({ length: 25 }, (_, i): P3 => { const a = (i / 24) * Math.PI * 2; return [0.62 * Math.sin(2 * a), 0.95 * Math.cos(a), 0.3]; }), 0.14, 48, 6)), vee = ink(C.chrome, beam([[-1.9, 1.2, 0.12], [0, -1.5, 0.12]], 0.2, 0.42), beam([[1.9, 1.2, 0.12], [0, -1.5, 0.12]], 0.2, 0.42));
  bothSides(s, "body_fender_emblem_v8", "chrome", [8, 0, 50], fuse([eight, vee]).translate(...(onSide(72, 35.0, 0.3) as [number, number, number])), { need: "Height of the emblem and its distance from the headlamp.", value: 3 });
  const wing = (k: number) => skin([[0.8, 0.5, -0.3], [2.4, 0.75, 0.15], [4.0, 0.95, 0.6], [5.2, 1.1, 1.0]].map(([z, t, b]): P3[] => [[0.1, t, k * z], [0.28, (t + b) / 2, k * z], [0.1, b, k * z]]));
  part(s, "body_trunk_emblem", "chrome", [-22, 30, 0], place([...crest(1.2), ink(C.chrome, wing(1), wing(-1))], [-93.6, 38.1, 0], Math.PI, deg(38)), { need: "Width across the emblem and its height above the plate.", value: 3 });
}

function seals() {
  const rope = (p: P3[], r: number, n = p.length * 3) => ink(C.rubber, pipe(p, r, n, 7));
  const inAt = (p: P3, d: number): P3 => [p[0] - d, p[1] - d * 0.2, p[2] * (1 - d * 0.006)];
  part(s, "body_windshield_seal_hardtop", "rubber", [12, 24, 0], rope([...range(-1, 1, 24).map((t) => inAt(windshieldBase(t), 0.5)), ...range(1, -1, 24).map((t) => inAt(header(t), 0.5)), inAt(windshieldBase(-1), 0.5)], 0.42, 120), { sourced: "Fits the 56.0 in wide glass.", need: "Length around the windshield opening.", value: 2 });
  part(s, "body_cowl_lace", "cloth", [4, 26, 0], ink(0x2b2621, pipe(range(-0.95, 0.95, 18).map((t): P3 => [44.0 - 4 * Math.abs(t) ** 2.4, 46.0 - 4.9 * Math.abs(t) ** 2.3, 26.6 * t]), 0.22, 60, 6)), { need: "Width of the lace.", value: 3 });
  bothSides(s, "body_roof_rail_seal_hardtop", "rubber", [0, 20, 22], rope([...range(18, -15, 10).map((x): P3 => [x, railY(x) - 0.5, railZ(x) - 0.5]), ...range(0.1, 0.96, 8).map((v): P3 => { const p = windowRear(v); return [p[0] + 0.4, p[1] - 0.4, p[2] - 0.5]; })], 0.4, 60), { need: "Length from the windshield post to the end of the quarter window.", value: 2 });
  bothSides(s, "body_door_seals_hardtop", "rubber", [0, 0, 22], rope([[30.6, 41.4, 30.6], [30.8, 34, 32.6], [30.6, 24, 33.2], [30.2, 14.4, 32.6], [28.6, 12.8, 32.2], [10, 12.6, 32.4], [-14.6, 12.6, 32.4], [-16.2, 14.2, 32.6], [-16.5, 24, 33.2], [-16.6, 34, 32.6], [-16.7, 41, 30.6]], 0.34, 80), { need: "Length around the door opening.", value: 3 });
  const atGlass = (p: P2[], d = 0): P3[] => p.map(([x, y]) => [x, y, glassZ(y) - d]);
  bothSides(s, "body_vent_window_seals_hardtop", "rubber", [8, 0, 34], rope(atGlass([[11.8, 42.6], [20, 42.6], [28.8, 43], [26.4, 46.6], [22, 52], [17.8, 56.4], [12.2, 56.9]]), 0.3, 50), { need: "Height and length of the vent window.", value: 3 });
  bothSides(s, "body_vent_window_back_edge_seals", "rubber", [4, 0, 36], ink(C.rubber, beam(range(42.4, 56.9, 4).map((y): P3 => [10.5, y, glassZ(y)]), 0.5, 0.45)), { need: "Height of the vent window post.", value: 3 });
  const channel = ink(0x4a4c4e, ...[[-0.34, 0, 0.08, 0.95], [0.1, 0.43, 0.8, 0.09], [0.1, -0.43, 0.8, 0.09]].map(([dx, dz, w, d]) => box([-15.6 + dx, 29.5, 31.1 + dz], [w, 23, d], 0.03))), felt = ink(0x2b2621, box([-15.75, 29.5, 31.1], [0.2, 22.8, 0.7], 0.05));
  part(s, "body_door_glass_channel_lh", "steel", [0, 0, -18], mirror(fuse([channel, felt])), { need: "Length of the channel.", value: 3 });
  bothSides(s, "body_quarter_window_front_seals", "cloth", [-6, 0, 34], ink(0x2b2621, beam(range(42.4, 57, 4).map((y): P3 => [-17.0, y, glassZ(y)]), 0.45, 0.4)), { need: "Height of the front edge of the quarter window.", value: 3 });
  bothSides(s, "body_quarter_window_lower_pad", "rubber", [-6, -8, 30], ink(C.rubber, box([-17.8, 41.0, 30.8], [1.6, 1.1, 0.7], 0.15)), { need: "Photo of the lower front corner of the quarter window.", value: 3 });
  bothSides(s, "body_quarter_window_anti_rattlers", "cloth", [-10, -10, 26], ink(0x2b2621, ...[-23, -33].map((x) => box([x, 40.7, 30.5], [1.8, 0.8, 0.35], 0.08))), { need: "Photo showing where the pads sit.", value: 3 });

  // Hood hardware.
  const hook = (a: P3, b: P3) => [spring(a, b, 0.5, 0.1, 16, 10, 5), pipe([a, [a[0] - 0.5, a[1] - 0.2, a[2]], [a[0] - 0.9, a[1], a[2]]], 0.1, 6, 5), pipe([b, [b[0] + 0.5, b[1] + 0.2, b[2]], [b[0] + 0.9, b[1], b[2]]], 0.1, 6, 5)];
  bothSides(s, "standin_body_hood_hinge", "iron", [0, 22, 8], ink(DARK, beam([[38.4, 38.2, 25.0], [43.4, 40.8, 25.0], [50, 40.4, 24.6]], 0.2, 1.3), beam([[38.8, 36.6, 25.4], [44.6, 38.8, 25.4], [47.6, 40.2, 25]], 0.2, 1.0), box([38.6, 37.2, 25.2], [0.4, 4.0, 2.2], 0.1)));
  bothSides(s, "body_hood_hinge_spring", "steel", [0, 30, 10], ink(C.steel, ...hook([39.4, 37.4, 24.2], [45.6, 39.6, 24.2])), { need: "Length of the spring with the hood open.", value: 3 });
  bothSides(s, "body_hood_hinge_pads", "rubber", [0, 26, 10], ink(C.rubber, box([50.6, 41.0, 24.6], [3.4, 0.22, 1.8], 0.08)), { need: "Photo of the hinge with the hood open.", value: 3 });
  const bump = (p: P3) => [ink(C.rubber, lathe([[0, 0], [0.5, 0], [0.52, 0.2], [0.4, 0.5], [0, 0.6]], p, "y", 16)), ink(C.steel, cyl([p[0], p[1] - 0.8, p[2]], p, 0.15, 0.15, 8))];
  part(s, "body_hood_bumper_kit", "rubber", [4, 24, 0], [[82, 37.6, 20], [66, 39.6, 24], [50, 40.2, 25.8]].flatMap(([x, y, z]) => [...bump([x, y, z]), ...bump([x, y, -z])]), { need: "How many there are, and where.", value: 3 });

  // Trunk and wheel opening.
  const edge = [...range(-24, 24, 10).map((z): P3 => [-69.6, 42.9 - 2.1 * (Math.abs(z) / 24) ** 2.2, z]), [-80, 39.4, 24.4], [-90, 36.6, 24], [-93.6, 32, 23.2], [-94.9, 25, 22.2], [-95, 21.4, 21.4], [-96, 21, 12], [-96, 21, -12], [-95, 21.4, -21.4], [-94.9, 25, -22.2], [-93.6, 32, -23.2], [-90, 36.6, -24], [-80, 39.4, -24.4], [-69.6, 40.8, -24]] as P3[];
  part(s, "body_trunk_lid_seal", "rubber", [-8, 18, 0], rope(edge, 0.4, 120), { sourced: "Follows the trunk opening, 50.1 in wide at the top and 44.0 in at the bottom.", need: "Length around the lid.", value: 3 });
  bothSides(s, "body_fender_skirt_seal", "rubber", [0, -10, 30], rope(arch(XR, 14.8, 26).map((x): P3 => [x, bottom(x) + 0.25, sideZ(x, bottom(x)) - 0.55]), 0.24, 60), { need: "Whether your car has fender skirts. The seal sits where one would close the opening.", value: 3 });
  notModeled.body_door_quarter_anti_rattler_kit = "A kit of small pads with no published contents.";
  notModeled.body_interior_trim_screw_kit_victoria = "A kit of screws.";
}

export function body() { panels(); inner(); trim(); emblems(); seals(); }
