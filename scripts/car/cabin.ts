// Cabin of the Victoria: instrument panel, controls, seats, door and quarter trim, headliner and floor.
// Sourced (Ford's 1954 sheet): cushion edge heights and depths, wheel to seat back and cushion, gauge and lamp types, where the switches sit.
// Painted metal is the owner's Skyhaze Green (colors.ts). The greens of cloth, vinyl and carpet are tones of it, not known colors.
// Shapes and layout were read off photos of two 1954 Crestline Victorias (credits in public/models/README.md) and are estimated.
// Switches, frames and hardware are SolidCraft solids (solidcraft/interior-parts.ts). Stretched cloth, pleats, the panel skin and everything
// that has to follow the body shell are surfaces built here, because they take their shape from the functions in body.ts.
import * as THREE from "three";
import { C, arc, ball, beam, bothSides, box, crisp, cyl, deg, fuse, ink, lathe, mirror, part, pipe, skin, slab, solid, turn, type Geo, type P2, type P3 } from "./kit";
import { GOLD, curve, doorFront, doorRear, firewallX, flat, angleOf, arcAt, cabinPoint, glassEdge, glassZ, header, leaning, mix, rearBase, rearGlassAt, rearTop, ridge, roofAt, sideZ, solve, ventPost, windowAt, windshieldBase } from "./body";
import { INTERIOR } from "./colors";
import { DASH_X } from "./layout";
import { tone } from "./solidcraft/interior-parts";
import { WHEEL } from "./steering-column";

const s = "body", FLOOR = 13.1, TRIM = tone(0.68), RIBBED = tone(0.74), LINER = tone(0.8), VINYL = 0xece5d3, MAT = tone(0.4), SILVER = 0xc9ced1;
export const BAND = 0x17181a, GLYPH = 0xdfe3c8;
export const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const ease = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
const merge = (...l: number[][]) => [...new Set(l.flat().map((v) => +v.toFixed(3)))].sort((a, b) => a - b);

// ---- lettering: each character is a few strokes on a 0.56 x 1 field ----
const STROKES: Record<string, P2[][]> = (() => {
  const a: P2 = [0, 1], b: P2 = [0.56, 1], c: P2 = [0.56, 0.5], d: P2 = [0.56, 0], e: P2 = [0, 0], f: P2 = [0, 0.5], m: P2 = [0.28, 0.5], g: P2 = [0.44, 0.5], t: P2 = [0.28, 1], u: P2 = [0.28, 0];
  return { 0: [[a, b, d, e, a]], 1: [[t, u]], 2: [[a, b, c, f, e, d]], 3: [[a, b, d, e], [f, c]], 4: [[a, f, c], [b, d]], 5: [[b, a, f, c, d, e]], 6: [[b, a, e, d, c, f]], 7: [[a, b, u]], 8: [[a, b, d, e, a], [f, c]], 9: [[d, b, a, f, c]],
    A: [[e, a, b, d], [f, c]], C: [[b, a, e, d]], D: [[a, b, d, e, a]], E: [[b, a, e, d], [f, g]], F: [[b, a, e], [f, g]], G: [[b, a, e, d, c, m]], H: [[a, e], [b, d], [f, c]], I: [[t, u]], L: [[a, e, d]], M: [[e, a, m, b, d]], O: [[a, b, d, e, a]], P: [[e, a, b, c, f]], R: [[e, a, b, c, f], [m, d]], S: [[b, a, f, c, d, e]], T: [[a, b], [t, u]], V: [[a, u, b]], U: [[a, e, d, b]], B: [[a, b, d, e, a], [f, c]], K: [[a, e], [b, f, d]], N: [[e, a, d, b]], X: [[a, d], [e, b]], Y: [[a, m, b], [m, u]], ".": [[[0.24, 0], [0.32, 0]]], "-": [[f, c]], W: [[a, e, m, d, b]], " ": [] };
})();
type Place = (u: number, v: number) => P3;
/** Flat strokes of text, centered on (0, 0): u runs to the reader's right, v up. */
export function text(t: string, h: number, at: Place, w = 0.13, narrow = 1): Geo[] {
  const step = 0.82, x0 = -((t.length - 1) * step + 0.56) / 2;
  return [...t].flatMap((ch, i) => (STROKES[ch] ?? []).flatMap((line) => line.slice(1).map((q, j) => {
    const p = line[j], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: P2 = [(-(q[1] - p[1]) / l) * (w / 2), ((q[0] - p[0]) / l) * (w / 2)], e: P2 = [((q[0] - p[0]) / l) * (w / 2), ((q[1] - p[1]) / l) * (w / 2)];
    const put = (x: number, y: number) => at((x0 + i * step + x) * h * narrow, (y - 0.5) * h);
    return skin([[put(p[0] - e[0] - n[0], p[1] - e[1] - n[1]), put(p[0] - e[0] + n[0], p[1] - e[1] + n[1])], [put(q[0] + e[0] - n[0], q[1] + e[1] - n[1]), put(q[0] + e[0] + n[0], q[1] + e[1] + n[1])]]);
  })));
}

// ---- upholstery ----
/** Curve through points, resampled; `at(s)` gives the point and the direction out of the cushion at a length along it. side -1: the outside is to the right of the curve. */
function track(pts: P2[], side = 1) {
  const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))), len = c.getLength();
  return { len, at: (d: number) => { const t = Math.max(0, Math.min(1, d / len)), p = c.getPointAt(t), q = c.getTangentAt(t); return { p: [p.x, p.y] as P2, out: [-q.y * side, q.x * side] as P2 }; } };
}
/** Stations between seams, close together next to each seam so the stitching shows. */
const stations = (seams: number[], near = 0.22, far = 1.1) => merge(...seams.slice(1).map((b, i) => { const a = seams[i], l = b - a; return l > far * 2.6 ? [a, a + near, a + far, (a + b) / 2, b - far, b - near, b] : [a, a + Math.min(near, l / 4), (a + b) / 2, b - Math.min(near, l / 4), b]; }));
/** Stuffed panel sewn along `across` (lengths on the track) and `down` (z), with the outer edges tucked in. `warp` bends the upper edge. */
function tufted(t: ReturnType<typeof track>, across: number[], down: number[], o: { fine?: boolean; puff?: number; buttons?: P2[]; warp?: (z: number) => number } = {}): Geo {
  const puff = o.puff ?? 0.42, S = o.fine ? merge(stations(across), range(across[0], across[across.length - 1], 18)) : stations(across), Z = o.fine ? merge(stations(down), range(-11, 11, 22)) : stations(down), last = across[across.length - 1], near = (v: number, l: number[]) => Math.min(...l.map((q) => Math.abs(v - q)));
  return skin(S.map((d) => Z.map((z): P3 => {
    const edge = Math.min(d - across[0], last - d, z - down[0], down[down.length - 1] - z), gap = Math.min(near(d, across), near(z, down));
    const dimple = (o.buttons ?? []).reduce((a, [bs, bz]) => a + 0.34 * Math.exp(-(((d - bs) ** 2 + (z - bz) ** 2) / 1.3)), 0);
    const lift = edge < 0.01 ? -0.12 : 0.12 + puff * Math.sqrt(Math.min(1, gap / 1.5)) - dimple, { p, out } = t.at(d * (1 - (o.warp?.(z) ?? 0) * (d / last) ** 2));
    return [p[0] + out[0] * lift, p[1] + out[1] * lift, z];
  })));
}
/** Cord sewn into a seam: along z at one length, or up the track at one z. */
const piping = (t: ReturnType<typeof track>, d: (z: number) => number, Z: number[], r = 0.15, lift = 0.16) => pipe(Z.map((z): P3 => { const { p, out } = t.at(d(z)); return [p[0] + out[0] * lift, p[1] + out[1] * lift, z]; }), r, Z.length * 2, 6);
const button = (t: ReturnType<typeof track>, [d, z]: P2) => { const { p, out } = t.at(d); return lathe([[0.42, 0.05], [0.36, 0.26], [0.2, 0.34], [0, 0.36]], [p[0], p[1], z], [out[0], out[1], 0], 10); };
/** Smooth closed outline through points. */
const round = (pts: P2[], n = 30): P2[] => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal").getPoints(n).slice(0, -1).map((p): P2 => [p.x, p.y]);
const padded = (outline: P2[], z0: number, z1: number, bevel = 1.3) => slab(round(outline), "z", z0, z1 - z0, { bevel, seg: 4 });

/** Lift anything that would sink into the floor or its hump. */
const above = (g: Geo) => { const p = g.getAttribute("position"); for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), floorAt(p.getX(i), p.getZ(i)) + 0.3)); g.computeVertexNormals(); return g; };
const inset = (o: P2[], d = 0.35): P2[] => { const c = [0, 1].map((k) => o.reduce((a, p) => a + p[k], 0) / o.length); return o.map(([x, y]) => { const l = Math.hypot(c[0] - x, c[1] - y); return [x + ((c[0] - x) / l) * d, y + ((c[1] - y) / l) * d]; }); };
/** Seat cushion stuffing: two padded ends and a middle that clears the hump. */
const stuffing = (outline: P2[], w: number) => { outline = inset(outline); const ring = round(outline); return [padded(outline, 10.6, w), padded(outline, -w, -10.6), above(skin(range(-11.4, 11.4, 24).map((z) => [...ring, ring[0]].map(([x, y]): P3 => [x, y, z]))))]; };

// The viewer gives each mesh one material, so the vinyl is a mesh of its own. The "__vinyl" suffix keeps it the same part when tapped (baseNode in src/three/logic.ts).
function seats() {
  // Front cushion edge 13.0 in above the floor and 18.2 in deep; the seat back starts 13.8 in behind the wheel.
  const top = FLOOR + 13.0, back = WHEEL[0] - 4.7 - 13.8, x1 = back + 18.2 - 1.5, W = 27.6;
  const tiles = (z0: number, z1: number, n: number) => range(z0, z1, n), mids = (l: number[]) => l.slice(1).map((v, i) => (v + l[i]) / 2);
  const cushion: P2[] = [[x1 - 1.2, top - 7.2], [x1 + 0.3, top - 5], [x1, top - 2], [x1 - 1.6, top - 0.5], [x1 - 4.5, top - 0.2], [back + 6, top - 1.3], [back - 1, top - 2.2], [back - 3.6, top - 3.5], [back - 3.6, top - 7.2], [back + 5, top - 7.6]];
  const ct = track([[back - 1, top - 2.2], [back + 3, top - 1.75], [back + 8, top - 1.0], [x1 - 4.5, top - 0.2], [x1 - 1.6, top - 0.5], [x1, top - 2.0], [x1 + 0.3, top - 5], [x1 - 0.2, top - 6.6]]);
  const roll = ct.len - 9.6, cz = tiles(-W + 0.4, W - 0.4, 8), cb = mids(cz).map((z): P2 => [roll * 0.52, z]);
  const squab: P2[] = [[back - 0.4, top - 3], [back - 0.5, top + 1.5], [back - 1.5, top + 8], [back - 2.6, top + 13.5], [back - 4.4, top + 16.6], [back - 6.4, top + 17.6], [back - 8.3, top + 16.4], [back - 8.6, top + 13], [back - 7.6, top + 5], [back - 6.4, top - 3], [back - 3.4, top - 4]];
  const bt = track([[back + 0.1, top - 4.0], [back - 0.1, top + 1.5], [back - 1.2, top + 8], [back - 2.0, top + 11]], -1), drop = (z: number) => 0.3 * ease((Math.abs(z) - 17.5) / 8.2);
  const half = (k: number): { shell: Geo; vinyl: Geo } => {
    const z = tiles(1.1, W - 1.9, 4).map((v) => v * k).sort((a, b) => a - b), b = mids(z).map((v): P2 => [bt.len * 0.54, v]), Z = range(z[0], z[4], 14), lo = Math.min(k * 0.35, k * W), hi = Math.max(k * 0.35, k * W);
    return { shell: ink(TRIM, padded(squab, lo, hi)), vinyl: ink(VINYL, tufted(bt, [0, bt.len * 0.54, bt.len], z, { buttons: b.map(([d, v]): P2 => [d * (1 - drop(v) * 0.22), v]), warp: drop }), ...b.map(([d, v]) => button(bt, [d * (1 - drop(v) * 0.22), v])), piping(bt, (v) => bt.len * (1 - drop(v)), Z, 0.14, 0.1)) };
  };
  const halves = [half(1), half(-1)];
  part(s, "standin_cabin_front_seat", "cloth", [0, 14, 0], halves.map((h) => h.shell), { sourced: "Cushion edge 13.0 in above the floor, cushion 18.2 in deep, seat back 13.8 in behind the wheel.", need: "Width of the cushion, height of the seat back above it, and a photo of the seat covers: their greens are only matched to the Skyhaze Green paint.", value: 1 });
  part(s, "standin_cabin_front_seat__vinyl", "vinyl", [0, 14, 0], [
    ink(VINYL, ...stuffing(cushion, W), tufted(ct, [0, roll * 0.52, roll], cz, { buttons: cb }), above(tufted(ct, [roll, ct.len], [cz[0], cz[2], cz[4], cz[6], cz[8]], { puff: 0.5, fine: true })), piping(ct, () => roll, range(cz[0], cz[8], 10)), ...cb.map((b) => button(ct, b))), ...halves.map((h) => h.vinyl),
  ]);
  part(s, "standin_cabin_seat_frame", "interior", [0, 8, 0], [solid("seatBase").translate(back + 8.1, FLOOR + 0.3, 0), ink(C.chrome, ...[-1, 1].flatMap((k) => [box([back - 3.2, top - 2.3, k * 27.75], [4.0, 1.5, 0.3], 0.1), cyl([back - 4.2, top - 2.3, k * 27.7], [back - 4.2, top - 2.3, k * 28.1], 0.55, 0.5, 14)]))], { need: "Height of the painted skirt under the front seat, and its length.", value: 3 });

  // The cushion fits between the arm rests. The back fills the width between the side trim.
  const rTop = FLOOR + 13.5, f = -18.6, b = f - 19, R = 26.8, WIDE = 29.8;
  const rc: P2[] = [[f - 0.8, rTop - 7], [f + 0.2, rTop - 4.5], [f, rTop - 2], [f - 1.6, rTop - 0.5], [f - 4.5, rTop - 0.2], [b + 4, rTop - 2.4], [b - 2, rTop - 3.2], [b - 2.4, rTop - 6], [b + 8, rTop - 7.4]];
  const rt = track([[b + 0.2, rTop - 2.9], [b + 5, rTop - 2.1], [f - 9, rTop - 0.9], [f - 4.5, rTop - 0.2], [f - 1.6, rTop - 0.5], [f, rTop - 2.0], [f + 0.2, rTop - 4.5], [f - 0.3, rTop - 6.2]]), rr = rt.len - 9.4;
  const rz = tiles(-R + 0.4, R - 0.4, 8), rb = mids(rz).map((z): P2 => [rr * 0.5, z]);
  const rs: P2[] = [[b + 0.5, rTop - 3.4], [b + 0.05, rTop + 2], [b - 1.55, rTop + 8], [b - 3.3, rTop + 13.4], [b - 5.4, rTop + 15.4], [b - 7.6, rTop + 15.5], [b - 8.2, rTop + 14], [b - 6.8, rTop + 4], [b - 4, rTop - 3.4]];
  const st = track([[b + 0.9, rTop - 4.6], [b + 0.5, rTop + 2], [b - 1.2, rTop + 8]], -1), sz = [-WIDE, ...rz.slice(1, -1), WIDE], sb = mids(sz).map((z): P2 => [st.len * 0.55, z]);
  // Seam down the middle of the painted-color shell, just proud of it.
  const seam = round(rs, 60).filter(([x, y]) => y > rTop + 8.6 && x > b - 7.4).map(([x, y]): P3 => [x + 0.02, y + 0.02, 0]).sort((p, q) => q[0] - p[0]);
  part(s, "standin_cabin_rear_seat", "cloth", [-10, 14, 0], [ink(TRIM, padded(rs, -WIDE, WIDE, 1.2)), ink(tone(0.55), pipe(seam, 0.1, 24, 6))], { sourced: "Cushion edge 13.5 in above the floor, cushion 19.0 in deep.", need: "Width of the cushion, height of the seat back, and a photo of the covers for their color.", value: 2 });
  part(s, "standin_cabin_rear_seat__vinyl", "vinyl", [-10, 14, 0], [
    ink(VINYL, ...stuffing(rc, R), tufted(rt, [0, rr * 0.5, rr], rz, { buttons: rb }), above(tufted(rt, [rr, rt.len], [rz[0], rz[2], rz[4], rz[6], rz[8]], { puff: 0.5, fine: true })), piping(rt, () => rr, range(rz[0], rz[8], 10)), ...rb.map((q) => button(rt, q))),
    ink(VINYL, tufted(st, [0, st.len * 0.55, st.len], sz, { buttons: sb }), piping(st, () => st.len, range(sz[0], sz[8], 10)), ...sb.map((q) => button(st, q))),
  ]);
  // Shelf from the top of the seat back to the rear window.
  part(s, "standin_cabin_package_shelf", "headliner", [-14, 18, 0], ink(TRIM, skin(range(0, 1, 4).map((v) => range(-1, 1, 18).map((t): P3 => { const g = rearBase(t), x = Math.max(b - 5.2 - 2.8 * ease((Math.abs(g[2]) - 26.5) / 1.5), g[0] + 0.9); return [x + (g[0] + 0.7 - x) * v, (g[1] - 0.9) * v + Math.min(rTop + 15.3, g[1] - 0.4) * (1 - v) - 0.2 * Math.sin(Math.PI * v), Math.max(-30, Math.min(30, g[2] * 0.995))]; })))));
}

// ---- instrument panel ----
const bowOf = (z: number) => 2.0 * (z / 29) ** 2;
export const dashX = (z: number) => DASH_X + bowOf(z);
/** The bright strip: its ends, the edges of its polished upper lip, its plate and the lower lip. */
export const STRIP = { z0: -25.6, z1: 10.0, top: 39.25, plate: 38.3, low: 35.65, bottom: 35.2, deep: 0.55 }, MID = (STRIP.plate + STRIP.low) / 2;
/** How far the panel curls forward below the strip. */
const under = curve([32.45, 2.2], [32.75, 1.0], [33.4, 0.35], [34.3, 0.06], [35.2, 0], [39.3, 0]);
/** Set a part drawn around the origin on the panel, square to its curve. */
export const on = (g: Geo, y: number, z: number, deep = 0) => turn(g, "y", Math.atan((4 * z) / 841)).translate(dashX(z) + deep, y, z);
export const HOOD: P3 = [0, 40.5, -15.6]; // middle of the dial's lower edge; x follows the panel. The speedometer unit is in electrical-dash.ts.

function dash() {
  const END = 29.4;
  // The sheet rolls from the windshield down to the strip, with an opening for the speedometer unit: half its width goes with each row.
  const roll: [dx: number, y: number, open: number][] = [[0, STRIP.top, 4.85], [0.1, 40.2, 4.85], [0.5, 41.1, 4.85], [1.5, 42.0, 4.85], [3.2, 42.7, 4.4], [6, 43.3, 3.7], [8.6, 43.634, 2.5], [9.5, 43.75, 0], [13, 44.0, 0]];
  const top = (dx: number, y: number, z: number): P3 => { const w = windshieldBase(Math.abs(z) / 30.3); return [Math.min(dashX(z) + dx, w[0] - 1.1), Math.min(y, w[1] - 0.25), z]; };
  // The unit stands square to the panel's curve, so its middle moves over a little toward the windshield.
  const edge = (dx: number, z: number) => HOOD[2] + dx * ((-4 * HOOD[2]) / 841) + z;
  const beside = (k: number) => skin(roll.slice(0, 7).reverse().map(([dx, y, open]) => { const e = edge(dx, k * open); return (k < 0 ? range(-END, e, 10) : range(e, END, 24)).map((z) => top(dx, y, z)); }));
  const upper = [beside(-1), beside(1), skin(roll.slice(6).reverse().map(([dx, y]) => [...range(-END, edge(8.6, -2.5), 10), ...range(edge(8.6, 2.5), END, 24)].map((z) => top(dx, y, z)))), skin([[1.0, STRIP.top + 0.02], [0, STRIP.top]].map(([dx, y]) => range(HOOD[2] - 4.85, HOOD[2] + 4.85, 6).map((z) => top(dx, y, z))))];
  const sheet = (z0: number | ((y: number) => number), z1: number, ys: number[], n: number) => skin(ys.map((y) => range(typeof z0 === "number" ? z0 : z0(y), z1, n).map((z): P3 => [dashX(z) + under(y), y, z])));
  const shell = [...upper, sheet(-END, STRIP.z0, [STRIP.top, STRIP.bottom], 2), sheet((y) => (y > STRIP.plate ? STRIP.z1 : STRIP.z1 - 0.6), END, [STRIP.top, STRIP.bottom], 8), sheet(-END, END, [STRIP.bottom, 34.3, 33.8, 33.3, 32.9, 32.65, 32.45], 18)];
  part(s, "standin_cabin_instrument_panel", "interior", [10, 0, 0], ink(INTERIOR, ...shell), { need: "Width between the doors at the strip, and the height of the strip above the floor.", value: 1 });

  // Bright strip: polished lip leaning in at the top and the right end, engine-turned plate, rounded lip at the bottom.
  const zs = range(STRIP.z0, STRIP.z1, 16), lip = skin([[STRIP.top, 0], [STRIP.plate, STRIP.deep]].map(([y, d], i) => zs.map((z, k): P3 => [dashX(z) + d, y, k === 16 && i ? z - 0.9 : z])));
  const side = (z: number, dBottom: number, dPlate: number) => skin([[[dashX(z), STRIP.top, z], [dashX(z), STRIP.bottom, z + dBottom]], [[dashX(z) + STRIP.deep + 0.01, STRIP.plate, z + dPlate], [dashX(z) + STRIP.deep + 0.01, STRIP.low - 0.05, z + dPlate]]]);
  const sheetAt = (d: number) => skin([STRIP.plate, STRIP.low].map((y) => zs.map((z): P3 => [dashX(z) + d, y, Math.min(z, STRIP.z1 - 0.9)])));
  // Chrome edge with square corners: top, slanted right end, bottom, left end.
  const edgeAt = (y: number, z: number): P3 => [dashX(z) - 0.04, y, z], corners: P2[] = [[STRIP.top, STRIP.z0], [STRIP.top, STRIP.z1], [STRIP.bottom, STRIP.z1 - 0.6], [STRIP.bottom, STRIP.z0]];
  const rim = corners.flatMap(([y, z], i) => { const [y1, z1] = corners[(i + 1) % 4], n = Math.abs(z1 - z) > 2 ? 12 : 2; return [pipe(range(0, 1, n).map((k) => edgeAt(y + (y1 - y) * k, z + (z1 - z) * k)), 0.085, n * 3, 8, false), ball(edgeAt(y, z), 0.085, [1, 1, 1], 8)]; });
  const molding = range(STRIP.z1 + 0.5, END - 0.1, 8).map((z): P3 => [dashX(z) - 0.06, STRIP.top + 0.05, z]);
  part(s, "standin_cabin_panel_trim", "steel", [4, 0, 0], [
    ink(0xb6bbbe, lip), ink(0xd5d9db, side(STRIP.z0, 0, 0.02), side(STRIP.z1, -0.6, -0.9)), ink(0xb9bec1, sheetAt(STRIP.deep + 0.01)), turned(),
    ink(SILVER, skin([[STRIP.low, STRIP.deep], [STRIP.low - 0.04, 0.1], [STRIP.low - 0.16, -0.06], [STRIP.bottom + 0.1, -0.08], [STRIP.bottom, 0.02]].map(([y, d]) => zs.map((z): P3 => [dashX(z) + d, y, Math.min(z, STRIP.z1 - (d > 0.3 ? 0.9 : 0.6))])))),
    ink(C.chrome, ...rim, pipe(molding, 0.13, 16, 6)), ink(BAND, pipe(molding.map(([x, y, z]): P3 => [x + 0.02, y - 0.16, z]), 0.1, 16, 6)),
  ], { need: "Length and height of the bright strip.", value: 1 });

  // Gauge frame, knobs, radio and clock on the plate. The gauges and lamps in the frame are in electrical-dash.ts.
  const face = (g: Geo, z: number, y = MID) => on(g, y, z, STRIP.deep), say = (t: string, h: number, u0: number, v0: number, x: number) => text(t, h, (u, v) => [x, v0 + v, u0 + u], 0.14);
  // Behind the plate the frame is a peaked housing (shop manual supplement, p. 109, fig. 2).
  part(s, "standin_cabin_gauges", "chrome", [-6, 0, 0], [solid("gaugeCluster", (b) => b === "Frame"), ink(C.alu, slab([[-3.5, -1.24], [3.5, -1.24], [3.5, 1.0], [0, 1.75], [-3.5, 1.0]], "x", 0.03, 0.42, { bevel: 0.06, seg: 1 }))].map((g) => face(g, -16.6)), { sourced: "Peaked housing around both gauges and three lamps: shop manual supplement, p. 109.", need: "Width of the chrome frame around both gauges.", value: 2 });
  /** Word bent round the skirt of a knob, over its top. */
  const badge = (word: string) => ink(GLYPH, ...[...word].flatMap((ch, k) => { const a = deg(90) - (k - (word.length - 1) / 2) * 0.36, c = Math.cos(a), n = Math.sin(a); return text(ch, 0.2, (u, v) => [-0.1 - (0.78 - 0.655 - v) * 0.43, (0.655 + v) * n - u * c, (0.655 + v) * c + u * n], 0.18, 0.85); }));
  const knob = (word: string) => [solid("panelKnob"), badge(word)];
  part(s, "standin_cabin_panel_knobs", "plastic", [-5, 1, 0], [...knob("WIPERS").map((g) => face(g, -24.1)), face(badge("LIGHTS"), -21.25), ...knob("CHOKE").map((g) => face(g, -11.4)), ...knob("LIGHTER").map((g) => face(g, -8.4)), ...knob("LEFT AIR").map((g) => on(g, 34.15, -19.2, 0.1)), ...knob("OFF").map((g) => on(g, 34.15, -12.2, 0.1))], { sourced: "Wipers, lights, then right of the gauges choke and lighter: lettering read off photos of a 1954 Victoria.", need: "Photo of the two knobs under the bright strip with their lettering, and the distance between all six.", value: 3 });
  const marks = [["55", -2.0], ["7", -1.3], ["9", -0.6], ["11", 0.1], ["13", 0.9], ["15", 1.65], ["16", 2.15]] as const;
  part(s, "standin_cabin_radio", "chrome", [-5, 2, 0], [solid("radio"), ink(GLYPH, ...marks.flatMap(([t, u]) => say(t, 0.26, u, 0.56, -0.15))), ...[-3.7, 3.7].map((z) => solid("radioKnob").translate(0, 0, z))].map((g) => face(g, 0)), { need: "Distance between the two radio knobs.", value: 3 });
  part(s, "standin_cabin_clock", "chrome", [-5, 2, 0], [solid("clock"), ink(C.alu, cyl([0.03, -0.1, 0.15], [1.3, -0.1, 0.15], 0.85, 0.8, 18)), ink(C.white, ...([["12", 0, 0.68], ["3", 1.0, 0], ["6", 0, -0.68], ["9", -1.0, 0]] as const).flatMap(([t, u, v]) => say(t, 0.24, u, v, -0.12)))].map((g) => face(g, 6.55)), { need: "Width and height of the clock.", value: 3 });

  // Glove box: the lid follows the panel, with a dark gap around it.
  const lid = (z0: number, z1: number, y0: number, y1: number, lift: number) => { const Y = [y0, y0 + 0.07, 33.5, 34.2, 35.2, y1 - 0.07, y1], Z = [z0, z0 + 0.07, ...range(z0, z1, 6).slice(1, -1), z1 - 0.07, z1]; return skin(Y.map((y, i) => Z.map((z, j): P3 => [dashX(z) + under(y) - (i && j && i < Y.length - 1 && j < Z.length - 1 ? lift : 0.01), y, z]))); };
  part(s, "standin_cabin_glove_box", "interior", [-8, 0, 0], [ink(BAND, lid(10.65, 24.35, 32.78, 39.05, 0.03)), ink(INTERIOR, lid(10.75, 24.25, 32.88, 38.95, 0.12)), on(solid("gloveLock"), 36.9, 17.4, -0.12),
    on(ink(GOLD, slab([[-0.55, 0.45], [-0.18, 0.2], [0, 0.42], [0.18, 0.2], [0.55, 0.45], [0.2, -0.28], [0, -0.5], [-0.2, -0.28]], "x", -0.1, 0.1)), 41.0, 17.9, 0.42)], { need: "Width and height of the glove box door.", value: 3 });
  part(s, "standin_cabin_ash_tray", "interior", [-7, -2, 0], [on(solid("ashTrayDoor"), 33.95, 0)], { need: "Width of the ash tray door.", value: 3 });
  part(s, "standin_cabin_heater_control", "chrome", [-5, -4, 0], [solid("heaterControl"), ink(GLYPH, ...say("LOW", 0.2, -1.35, 0.5, -0.29), ...say("TEMP", 0.2, -0.35, 0.5, -0.29), ...say("HIGH", 0.2, 1.3, 0.5, -0.29), ...say("AIR", 0.17, -1.35, 0.08, -0.29), ...say("HEAT", 0.17, -0.35, 0.08, -0.29), ...say("DEFROST", 0.17, 1.22, 0.08, -0.29)), ink(BAND, ...say("FORD", 0.2, -1.6, -0.72, -0.37), ...say("MAGICAIRE", 0.19, 0.25, -0.72, -0.37), ...say("SYSTEM", 0.15, 1.55, -0.72, -0.37))].map((g) => on(g, 33.87, -8.4)), { need: "Width of the heater control.", value: 3 });
  part(s, "standin_cabin_speaker_grille", "interior", [0, 10, 0], turn(solid("speakerGrille"), "z", deg(8.5)).translate(DASH_X + 6.6, 43.44, 0), { need: "Width of the speaker grille.", value: 3 });
  part(s, "standin_cabin_parking_brake", "enamel", [-5, -6, -4], [solid("parkingBrake"), ink(C.white, ...text("BRAKE", 0.42, (u, v) => [-0.52, v, u], 0.14))].map((g) => g.translate(25.2, 31.5, -25.0)), { sourced: "Pull handle under the panel at the left.", need: "Distance from the steering column.", value: 3 });
}
/** Engine-turned plate: rows of overlapping swirls. Each is a shallow dish, so the light turns around it as it does on the brushed metal. */
function turned(): Geo {
  const pitch = 0.34, R = 0.25, n = 10, pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [], z0 = STRIP.z0 + 0.12, z1 = STRIP.z1 - 0.9, rows = Math.round((STRIP.plate - STRIP.low) / (pitch * 0.8)), cols = Math.round((z1 - z0) / pitch), shade = [0xaab0b4, 0xdfe3e5, 0xc3c8cb].map((c) => new THREE.Color(c));
  const put = (z: number, y: number, lift: number, t: THREE.Vector3, k: THREE.Color) => { pos.push(dashX(z) + STRIP.deep - lift, y, z); nor.push(t.x, t.y, t.z); col.push(k.r, k.g, k.b); return pos.length / 3 - 1; };
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const z = z0 + ((c + (r % 2) / 2) / cols) * (z1 - z0), y = STRIP.low + (r / rows) * (STRIP.plate - STRIP.low), up = 0.004 + ((c % 2) + (r % 2) * 2) * 0.002;
    const mid = put(Math.min(z, z1), y, up, new THREE.Vector3(-1, 0, 0), shade[2]), first = mid + 1;
    for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * Math.PI, t = new THREE.Vector3(-1, 0.42 * Math.cos(a * 2 + 0.6) * Math.sin(a), 0.42 * Math.cos(a * 2 + 0.6) * Math.cos(a)).normalize(); put(Math.max(z0, Math.min(z1, z + R * Math.cos(a))), Math.max(STRIP.low, Math.min(STRIP.plate, y + R * Math.sin(a))), up, t, shade[i % 2]); }
    for (let i = 0; i < n; i++) idx.push(mid, first + i, first + i + 1);
  }
  const g = new THREE.BufferGeometry();
  for (const [k, v] of [["position", pos], ["normal", nor], ["color", col]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  return g;
}

function controls() {
  // Accelerator: a long rubber treadle hinged at the floor, ribs along it and a triangle at the top. Drawn upright, its back at x = 0.
  const gas = turn(fuse([ink(C.rubber, box([-0.2, 4.4, 0], [0.4, 8.8, 2.1], 0.18, 2), ...range(-0.84, 0.84, 7).map((z) => box([-0.42, 4.1, z], [0.1, 7.4 - (0.84 - Math.abs(z)) * 1.4, 0.13], 0.03)),
    ...([[[8.35, -0.72], [8.35, 0.72]], [[8.35, 0.72], [7.25, 0]], [[7.25, 0], [8.35, -0.72]]] as P2[][]).map((l) => beam(l.map(([y, z]): P3 => [-0.42, y, z]), 0.12, 0.1))), ink(C.steel, cyl([0, 0.1, -1.0], [0, 0.1, 1.0], 0.22, 0.22, 14))]), "z", deg(-42)).translate(25.7, 14.8, -10.2);
  // Brake: one wide pad with upright ribs in a bright frame, its arm to the right of the middle so it passes the steering column.
  const PZ = -13.4, ARM = PZ + 1.6, bow = (z: number) => 1.62 - 0.14 * (z / 3.2) ** 2, pad = (k: number): P2[] => { const w = 3.25 * k, side = range(-w + 0.75, w - 0.75, 9), h = (z: number) => bow(z) - (1 - k) * 3.25; return [...side.map((z): P2 => [z, -h(z)]), ...arc(w - 0.75, -h(w) + 0.75, 0.75, deg(-80), 0, 5), ...arc(w - 0.75, h(w) - 0.75, 0.75, 0, deg(80), 5), ...[...side].reverse().map((z): P2 => [z, h(z)]), ...arc(-w + 0.75, h(w) - 0.75, 0.75, deg(100), deg(180), 5), ...arc(-w + 0.75, -h(w) + 0.75, 0.75, deg(180), deg(260), 5)]; };
  const brake = turn(fuse([ink(C.chrome, slab(pad(1), "x", -0.12, 0.42, { bevel: 0.05 })), ink(C.rubber, slab(pad(0.965), "x", -0.24, 0.2, { bevel: 0.05 }), ...range(-2.4, 2.4, 21).map((z) => box([-0.27, 0, z], [0.1, 2.75, 0.12], 0.03)))]), "z", deg(-28)).translate(28, 18.1, PZ);
  part(s, "standin_cabin_pedals", "chassis", [-6, -6, 0], [solid("pedal", (b) => b === "Arm").translate(28, 18.1, ARM), brake, gas], { sourced: "Wide brake pedal, no clutch pedal, and a long gas treadle: photos of a 1954 Victoria with automatic (Sakowski Motors DSCI3903, 3904, 4006), scaled by the treadle. That car has power brakes, and a bright strip across the pad that says so. It is left off here.", need: "Photo of the pedals on your car, straight on, with a ruler across the brake pad.", value: 2 });
  part("electrical", "dimmer_switch", "steel", [-4, -4, -4], [ink(C.steel, lathe(crisp([[0, 0], [0.8, 0], [0.8, 0.5], [0.4, 0.6], [0.4, 1.3], [0, 1.35]]), [31.9, floorAt(31.9, -24.6) - 0.1, -24.6], [-0.75, 0.66, 0], 20))], { sourced: "On the toe board: Ford's 1954 specification sheet, p. 10.", need: "Photo of the toe board left of the pedals, to place the switch and see its terminals.", value: 2 });
}

// ---- floor ----
/** Top of the carpet: the floor pan of body.ts with 0.35 in of padding and pile, flat over the pressed ribs. */
const floorAt = (x: number, z: number) => { const f = flat(x); return f + (Math.max(f, ridge(x)) - f) * ease((10.35 - Math.abs(z)) / 5) + 0.35; };
function floor() {
  // It runs out under the sill plates and to the inner body panels.
  const out = (x: number) => (x > 30.2 ? 30.2 : x > 27.05 ? 31.05 : x > -17.1 ? 29.6 : 30.35), X = [34.6, 34, 33.3, 32.6, 31.8, 31, 30.3, 30.1, 29.5, 28.9, 28, 27.1, 27, 25, 20, 14, 7, 0, -10, -17, -17.3, -20, -29, -33, -36];
  part(s, "standin_cabin_carpet", "carpet", [0, -8, 0], ink(MAT, skin(X.map((x) => [...range(-out(x), -10.3, 3), ...range(-9.4, 9.4, 14), ...range(10.3, out(x), 3)].map((z): P3 => [x, floorAt(x, z), z])))), { need: "Photo of the carpet or mats, for their color.", value: 3 });
  // Dark pad over the firewall, from the toe board up behind the panel.
  part(s, "standin_cabin_firewall_pad", "rubber", [6, 2, 0], ink(0x26282a, skin([19.2, 20.2, 21.5, 23, 24.5, 26, 27.2, 28.4, 31, 34, 37, 40].map((y) => merge(range(-29.9, 29.9, 14), range(-11, 11, 44)).map((z): P3 => [firewallX(y, z) - 0.6 - (y < 28.5 && Math.abs(z) < 10 ? 0.6 : 0), Math.max(y, floorAt(34, z) - 0.1), z])))), { need: "Photo of the firewall under the panel, to see what covers it.", value: 3 });
  // Ribbed rubber mats over the carpet in front.
  const mat = skin([31, 30, 29, 28, 27, 25, 20, 17].map((x, i, l) => range(11.2, 27.6, 54).map((z, j): P3 => [x, floorAt(x, z) + (i === 0 || i === l.length - 1 || j < 2 || j > 52 ? 0.12 : 0.22 + (j % 3 ? 0 : 0.13)), z])));
  part(s, "standin_cabin_floor_mats", "rubber", [0, -4, 0], ink(C.rubber, mat, mirror(mat)), { need: "Photo of the front floor.", value: 3 });
  bothSides(s, "standin_cabin_sill_plate", "aluminum", [0, -4, 14], [solid("sillPlate").translate(7, FLOOR + 0.55, 27.9), ink(C.rubber, pipe(range(-15.6, 28.9, 8).map((x): P3 => [x, Y.foot - 0.35, 31.1]), 0.24, 24, 8))], { need: "Length and width of the sill plate.", value: 3 });
  // Trim ahead of the doors: from the door gap, where it turns out to the seal, forward to the firewall, and down to the carpet on the floor and the toe board.
  const toe = range(29, 34.9, 60), reach = (y: number) => (y > 41.9 ? 30.6 : y > 40.9 ? 33 : y > 20.2 ? firewallX(y, 30) - 0.15 : Math.max(doorFront(y) + 0.3, ...toe.filter((x) => floorAt(x, 29) < y + 0.4)));
  // Above the instrument panel's lower edge it is painted like the panel, and turns out under the end of the cowl at the top.
  const lip = curve([40.8, 0], [41.2, 0.1], [41.7, 0.4], [42.02, 0.55]), sideOn = (x: number, y: number): number => 30.3 - Math.max(0, x - 30.4) * 0.05 + lip(y);
  const side = (ys: number[]) => skin(ys.map((y) => { const x0 = doorFront(y) + REVEAL, x1 = reach(y); return [[x0, y, 31.1] as P3, ...range(x0, x1, 5).map((x): P3 => [x, y, sideOn(x, y)])]; }));
  bothSides(s, "standin_cabin_kick_panel", "cloth", [6, 0, 10], [ink(MAT, side([13.7, 14.1, 14.4, 14.9, 15.6, 16.5, 17.5, 18.6, 19.6, 20.2, 20.3, 23, 26, 30, 32.5])), ink(INTERIOR, side([32.5, 34, 36, 38, 39.5, 40.8, 41.2, 41.5, 41.7, 42.02]))]);
}

// ---- doors, quarters, roof ----
/** Inner face of the doors and quarters: flat above the arm rest. The doors lean out toward the sill; the quarters stay inside the body's inner panel. */
const wall = (x: number, y: number) => Math.min(sideZ(x, 30) - 4.4, glassZ(42) - 0.9) + (y < 30 && x > doorRear(y) ? ((30 - y) / 16) * 1.2 : 0);
/** Door trim and quarter trim stop this far from the cut line of the door. The door seal fills the space behind. */
const REVEAL = 0.17;
/** A panel of side trim: its leading and trailing edge at a height, and the stations between them as shares of its length. */
interface Side { front: (y: number) => number; rear: (y: number) => number; at: number[] }
const along = (d: Side, t: number, y: number) => d.front(y) + (d.rear(y) - d.front(y)) * t;
/** Heights of the bands on the side trim, from the kick strip up to the painted sill. */
const Y = { foot: 13.9, kick: 15.0, strip: 26.3, band: 30.0, rib: 37.6, molding: 38.6, top: 41.4 };
const sheetOn = (d: Side, ys: number[], lift = 0) => skin(d.at.map((t) => ys.map((y): P3 => { const x = along(d, t, y); return [x, y, wall(x, y) - lift]; })));
const lineOn = (d: Side, y: number, r: number, lift = 0.1) => pipe(range(d.front(y), d.rear(y), 5).map((x): P3 => [x, y, wall(x, y) - lift]), r, 10, 6);
/** Painted metal from the trim up and over to the glass, with a lip that stands against it and covers the slot the glass drops into. */
const capOn = (d: Side, tuck: (x: number) => number = () => 0) => skin(d.at.map((t) => [[Y.band - 0.2, 0], [34, 0], [36, 0], [37.6, 0], [39, 0], [40, 0], [Y.top - 0.6, 0], [Y.top - 0.15, 0.12], [Y.top + 0.2, 0.45], [Y.top + 0.3, 0.68], [42.32, 0.66]].map(([y, out]): P3 => { const x = along(d, t, y); return [x, y, wall(x, Math.min(y, Y.top)) + mix(out, -0.35, y > 40 ? tuck(x) : 0)]; })));
/** Edge of a trim panel along the door gap, turned out to the door seal. */
const turnedEdge = (edge: (y: number) => number, ys: number[], out: number) => skin(ys.map((y) => [0, 0.5, 1].map((k): P3 => { const x = edge(y), z = wall(x, Math.min(y, Y.top)) + Math.max(0, Math.min(0.72, (y - 41.2) * 0.9)), to = y > 41.55 ? z + 0.1 : out; return [x, y, z + (to - z) * k]; })));
/** Cloth with fine ribs running along the car; `front` gives its leading edge at a height. */
const ribbedOn = (front: (y: number) => number, rear: (y: number) => number) => { const n = 17, rows = n * 2; return skin(range(Y.band, Y.rib, rows).map((y, i) => range(0, 1, 7).map((t): P3 => { const x = front(y) + (rear(y) - front(y)) * t; return [x, y, wall(x, y) - (i === 0 || i === rows || t === 0 ? 0.06 : i % 2 ? 0.2 : 0.07)]; }))); };
/** Sewn squares on the lower panel, `n` along its length. */
const squaresOn = (d: Side, n: number, ys: number[]) => { const l0 = d.front(ys[1]), l1 = d.rear(ys[1]), xs = range(l0, l1, n), X = stations(xs, 0.2, 1), V = stations(ys, 0.2, 1), near = (v: number, l: number[]) => Math.min(...l.map((q) => Math.abs(v - q))); return skin(X.map((q) => V.map((y): P3 => { const x = along(d, (q - l0) / (l1 - l0), y); return [x, y, wall(x, y) - 0.04 - 0.26 * Math.sqrt(Math.min(1, Math.min(near(q, xs), near(y, ys)) / 1.2))]; }))); };
const hang = (name: string, x: number, y: number) => solid(name).translate(x, y, wall(x, y) - 0.1);

function sides() {
  const F = 29.4, B = -15.9, at = (t: number) => F + (B - F) * t, rows = [Y.foot, 18, 22, 26, 30, 33, 35.5, 37.5, 39, 40, 41, 41.5, 41.6, 42.2];
  // The panel follows the outline of the door, so the same narrow gap shows from the sill up to the glass.
  const door: Side = { front: (y) => doorFront(y) - REVEAL, rear: (y) => doorRear(y) + REVEAL, at: range(0, 1, 8) };
  const front = curve([Y.band, at(0.075)], [32, at(0.1)], [34, at(0.135)], [36, at(0.165)], [Y.rib, at(0.23)]);
  bothSides(s, "standin_cabin_door_trim", "cloth", [0, 0, 14], [
    ink(INTERIOR, capOn(door), turnedEdge(door.front, rows, 31.4), turnedEdge(door.rear, rows, 31.4)), ink(RIBBED, ribbedOn(front, door.rear)), ink(BAND, sheetOn(door, [Y.strip, Y.band], 0.05), sheetOn(door, [Y.foot, Y.kick], 0.05)), hang("armRest", at(0.475), 28.2),
  ], { sourced: "Follows the published shoulder and hip room.", need: "Height of the chrome strip and of the arm rest above the sill, and a photo of the door panel for its cloth and colors.", value: 2 });
  bothSides(s, "standin_cabin_door_trim__vinyl", "vinyl", [0, 0, 14], ink(VINYL, squaresOn(door, 6, [Y.kick, (Y.kick + Y.strip) / 2, Y.strip])));
  bothSides(s, "standin_cabin_door_hardware", "chrome", [0, 0, 8], [ink(C.chrome, lineOn(door, Y.molding, 0.13), lineOn(door, Y.strip, 0.14)), hang("cabinDoorHandle", at(0.4), 34.7), hang("windowCrank", at(0.16), 28.6), ink(C.chrome, lathe([[0, 0], [0.2, 0.02], [0.17, 0.7], [0.3, 1.1], [0.26, 1.3], [0, 1.35]], [B + 2.2, Y.top + 0.2, wall(B, 41) + 0.1], "y", 12))], { need: "Distance from the front edge of the door to the window crank and to the door handle.", value: 3 });
  // The quarter trim starts at the lock post and runs back past the seat: the lower part to the wheelhouse, the upper part to behind the seat back.
  // Behind the quarter window the sill leans in, so that it stays inside the chrome panel at the foot of the roof post.
  const behindPost = (x: number) => { const k = Math.max(0, Math.min(1, (-37 - x) / 2.5)); return k * k * (3 - 2 * k); };
  const upper: Side = { front: (y) => doorRear(y) - REVEAL, rear: () => -46.5, at: range(0, 1, 7) }, lowerPart: Side = { ...upper, rear: () => -41, at: range(0, 1, 6) }, rest = slab([[0, 0], [-0.2, 3.1], [-1.2, 3.6], [-2.6, 3.4], [-2.9, 2.6], [-2.7, 0.2]].map(([z, y]): P2 => [z + wall(-27, 28), y + Y.strip + 0.1]), "x", -37.5, 15.5, { bevel: 0.4 });
  bothSides(s, "standin_cabin_quarter_trim", "cloth", [-6, 0, 14], [ink(INTERIOR, capOn({ ...upper, at: range(0, 1, 40) }, behindPost), turnedEdge(upper.front, rows, 31.15)), ink(RIBBED, ribbedOn(upper.front, upper.rear)), ink(BAND, sheetOn(upper, [Y.strip, Y.band], 0.05), above(sheetOn(lowerPart, [Y.foot, Y.kick], 0.05)), rest), ink(C.chrome, lineOn(upper, Y.molding, 0.13), lineOn(lowerPart, Y.strip, 0.14)), hang("windowCrank", -19.2, 31.6)], { need: "Photo of the panel beside the rear seat, for its cloth and colors.", value: 3 });
  bothSides(s, "standin_cabin_quarter_trim__vinyl", "vinyl", [-6, 0, 14], ink(VINYL, above(squaresOn(lowerPart, 3, [Y.kick, (Y.kick + Y.strip) / 2, Y.strip]))));
}

function roof() {
  // Cloth stretched over bows: each bow is a sewn seam, and the cloth sags a little between them.
  const bows = [0.006, 0.18, 0.34, 0.5, 0.62, 0.73, 0.83, 0.91, 0.995], U = stations(bows, 0.004, 0.03), V = [-1, ...range(-0.97, 0.97, 18), 1];
  const liner = (u: number, t: number, extra = 0): P3 => { const p = roofAt(u, t), i = Math.max(1, bows.findIndex((b) => b >= u - 1e-6)), a = bows[i - 1], b = bows[i], sag = 0.28 * Math.sin((Math.PI * (u - a)) / (b - a)); return [p[0], p[1] - 0.95 - (0.35 + sag * 0.6) * (1 - Math.abs(t) ** 3) + extra, p[2] * 0.985]; };
  part(s, "standin_cabin_headliner", "headliner", [0, 24, 0], [ink(LINER, skin(U.map((u) => V.map((t) => liner(u, t))))), ink(tone(0.55), ...bows.slice(1, -1).map((u) => pipe(V.filter((_, i) => i % 2 === 0).map((t) => liner(u, t, -0.03)), 0.07, 18, 4)))], { need: "Photo of the headliner, for its color and the number of seams.", value: 3 });
  // Trim on the windshield posts and around the rear window.
  const post = range(-0.07, 0.96, 6).map((v) => { const a = windshieldBase(1), b = header(1); return [a[0] + (b[0] - a[0]) * v - 1.3, a[1] + (b[1] - a[1]) * v - 0.2, a[2] + (b[2] - a[2]) * v - 1.1] as P3; });
  const lap = range(-0.07, 0.96, 6).map((v) => { const a = windshieldBase(0.95), b = header(0.95); return [a[0] + (b[0] - a[0]) * v - 0.75, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v] as P3; });
  const section = (p: P3, i: number): P3[] => { const w = 1.9 - i * 0.1; return [lap[i], [p[0] + 0.2, p[1], p[2] - 0.75], [p[0] - 0.5, p[1], p[2] - 0.8], [p[0] - w, p[1], p[2] - 0.35], [p[0] - w - 0.1, p[1], p[2] + 0.5]]; };
  const a = skin(post.map(section)), lining = leaning(ventPost([[22.2, 42.0]]), -0.02, 0.06); // and the inner face of the post ahead of the vent window
  /** Angle of the upper corner of the rear glass. */
  const CORNER = angleOf(rearTop(1));
  // Flange from the roof edge to just inside the edge of the rear glass.
  const flange = skin(range(0.02, 0.98, 12).map((v) => { const p = glassEdge(v), q = rearGlassAt(v, 0.972); return [[p[0] + 0.9, p[1] - 0.1, p[2] - 1.0], [q[0] + 0.55, q[1], q[2]]] as P3[]; }));
  part(s, "standin_cabin_garnish", "interior", [0, 14, 0], [ink(INTERIOR, a, mirror(a), lining, mirror(lining)), ink(INTERIOR, flange, mirror(flange))], { need: "Photo of the trim around the windshield from inside.", value: 3 });
  // Cloth from the quarter window back to the edge of the roof and the glass, just inside the sheet metal, and down behind the seat.
  // Its upper edge starts above the headliner and comes down through it at a clear angle, so the two meet in one clean line.
  const depth = (a: number) => 0.55 + 0.6 * Math.max(0, Math.min(1, (a - 49) / 12)) + Math.max(0, a - 73) * 0.05;
  const inside = (a: number, w: number, deep = depth(a)): P3 => { const x0 = windowAt(Math.min(a, 85))[0] + 0.6, e = a < CORNER ? arcAt(a) : glassEdge(solve((v) => angleOf(glassEdge(v)), a, 0, 1)); return cabinPoint(mix(x0, e[0] + 0.5, w), a, deep); };
  const sail = [...range(49, CORNER, 14), ...range(CORNER, 85, 12).slice(1)].map((a) => range(0, 1, 24).map((w) => inside(a, w)));
  sail.push(sail[sail.length - 1].map(([x, y, z]): P3 => [x, y - 2.6, z])); // over the bare metal
  bothSides(s, "standin_cabin_rear_post_trim", "cloth", [-8, 10, 12], ink(TRIM, skin(sail)), { need: "Photo of the rear roof post from inside.", value: 3 });
  // One lamp on each rear post.
  const lampAt = (() => { const u = inside(62, 0.45), d = inside(70, 0.45); return { at: inside(66, 0.45, depth(66) + 0.05), lean: Math.atan((d[2] - u[2]) / (u[1] - d[1])) }; })();
  const lamp = turn(solid("postLamp"), "x", -lampAt.lean).translate(...lampAt.at);
  part(s, "dome_lamp", "chrome", [0, 14, 0], [lamp, mirror(lamp)], { sourced: "One round lamp on each rear roof post, from photos of the hardtop.", need: "Photos of the lamps on the rear roof posts and of the middle of the headliner, and the diameter of a lamp. The shop manual supplement, p. 107, shows one oblong dome light with its own switch and does not say which bodies have it.", value: 2 });

  const v0 = header(0.5), v1 = header(0.88), yaw = Math.atan((v0[0] - v1[0]) / (v1[2] - v0[2])), visor = (k: number) => turn(turn(solid("sunVisor"), "z", deg(-9)), "y", -k * yaw).translate(v0[0] - 2.9, v0[1] - 2.0, k * 11.6);
  part(s, "standin_cabin_sun_visors", "headliner", [0, 18, 0], [visor(1), visor(-1)], { need: "Length and depth of a sun visor.", value: 3 });
  part(s, "standin_cabin_mirror", "chrome", [-4, 10, 0], solid("cabinMirror").translate(header(0)[0] - 3.3, header(0)[1] - 4.0, 0), { need: "Width of the mirror, and how far it hangs below the header.", value: 3 });
}

export function cabin() { seats(); dash(); controls(); floor(); sides(); roof(); }
