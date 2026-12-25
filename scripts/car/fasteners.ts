// Bolts, nuts, studs and washers in inch sizes, for parts that are fasteners of their own. Heads and nuts follow the standard hex sizes for
// each diameter. Threads are drawn as a plain shank: at the size of an engine they would only add weight to the file.
import { C, cyl, fuse, hex, ink, lathe, crisp, plain, ring, turn, v3, type Geo, type P3 } from "./kit";
import { Quaternion, Vector3 } from "three";

/** Diameter, width across the flats, head height, nut height, washer outside diameter. */
const SIZE = {
  "1/4": [0.25, 0.4375, 0.163, 0.219, 0.625], "5/16": [0.3125, 0.5, 0.21, 0.266, 0.6875], "3/8": [0.375, 0.5625, 0.243, 0.328, 0.8125],
  "7/16": [0.4375, 0.625, 0.291, 0.375, 0.92], "1/2": [0.5, 0.75, 0.323, 0.4375, 1.06], "5/8": [0.625, 0.9375, 0.403, 0.547, 1.31],
} as const;
export type Size = keyof typeof SIZE;
export type Under = "none" | "lock" | "flat";
const THICK: Record<Under, number> = { none: 0, lock: 0.075, flat: 0.065 };

const along = (at: P3, dir: P3, t: number): P3 => { const d = v3(dir).normalize(); return [at[0] + d.x * t, at[1] + d.y * t, at[2] + d.z * t]; };
/** Hexagon with its top corners turned off, as on every machined head and nut. */
function hexagon(at: P3, dir: P3, af: number, h: number): Geo[] {
  return [hex(at, dir, af, h * 0.86), lathe(crisp([[af / 1.732, h * 0.86], [af * 0.47, h], [0, h]]), at, dir, 6)];
}
const washer = (at: P3, dir: P3, d: number, od: number, w: Under): Geo[] =>
  w === "none" ? [] : [ring(along(at, dir, THICK[w] / 2), dir, d / 2 + 0.012, w === "lock" ? d * 0.86 : od / 2, THICK[w], 20)];

/** A bolt seated at a point. `dir` points from the seat to the head; the shank runs the other way, `length` measured from under the head. */
export function bolt(at: P3, dir: P3, size: Size, length: number, under: Under = "none"): Geo {
  const [d, af, h, , od] = SIZE[size], seat = along(at, dir, THICK[under]);
  return ink(C.steel, ...washer(at, dir, d, od, under), ...hexagon(seat, dir, af, h), cyl(along(seat, dir, -length), seat, d / 2 - 0.012, d / 2 - 0.004, 14));
}
/** A nut seated at a point, with the end of its stud or bolt showing `past` it. An acorn nut covers the end. */
export function nut(at: P3, dir: P3, size: Size, o: { under?: Under; past?: number; acorn?: boolean } = {}): Geo {
  const [d, af, , h, od] = SIZE[size], under = o.under ?? "none", seat = along(at, dir, THICK[under]), top = along(seat, dir, h);
  const dome = o.acorn ? [lathe([[af * 0.47, 0], [af * 0.45, af * 0.2], [af * 0.33, af * 0.38], [af * 0.16, af * 0.47], [0, af * 0.5]], along(seat, dir, h * 0.98), dir, 20)] : [];
  return ink(C.steel, ...washer(at, dir, d, od, under), ...hexagon(seat, dir, af, h), ...(o.past ? [cyl(top, along(top, dir, o.past), d / 2 - 0.01, d / 2 - 0.03, 14)] : []), ...dome);
}
/** Threaded rod between two points. */
export const stud = (a: P3, b: P3, size: Size): Geo => ink(C.steel, cyl(a, b, SIZE[size][0] / 2 - 0.006, SIZE[size][0] / 2 - 0.006, 14));
/** Cotter pin through `at`: two legs side by side along `dir`, the eye at the near end. `side` is square to it. */
export function cotter(at: P3, dir: P3, side: P3, r = 0.045, reach = 0.5): Geo {
  const b = v3(side).normalize(), pt = (t: number, k: number): P3 => { const p = along(at, dir, t); return [p[0] + b.x * k * r, p[1] + b.y * k * r, p[2] + b.z * k * r]; };
  return ink(C.bright, fuse([cyl(pt(-reach - 0.05, -1), pt(reach - 0.05, -1), r, r, 6), cyl(pt(-reach - 0.05, 1), pt(reach * 0.6, 1), r, r, 6), ring(pt(-reach - 0.12, 0), b.toArray() as unknown as P3, r * 1.1, r * 2.7, r * 2, 12)]));
}
/** Castle nut with its cotter pin: seat, direction, thread diameter, width across the flats and full height. The stud ends level with the crown. */
export function castle(at: P3, dir: P3, d: number, af: number, h: number): Geo {
  const low = h * 0.62, q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), v3(dir).normalize());
  const crown = Array.from({ length: 6 }, (_, i) => turn(plain([(d / 2 + af / 2) / 2, (low + h) / 2, 0], [af / 2 - d / 2 - 0.02, h - low, af * 0.3]), "y", (i * Math.PI) / 3 + Math.PI / 6).applyQuaternion(q).translate(...at));
  const [x, z] = [new Vector3(1, 0, 0), new Vector3(0, 0, 1)].map((v) => v.applyQuaternion(q).toArray() as unknown as P3);
  return fuse([ink(C.bright, hex(at, dir, af, low), ...crown), cotter(along(at, dir, (low + h) / 2), x, z, 0.04, af * 0.62)]);
}
