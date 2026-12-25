// Finds car parts that run through each other. Every mesh gets sample points on its surface; a point that lies inside another mesh is an
// overlap, and its distance to that mesh's surface is how deep. Used by overlaps.test.ts and scripts/check-overlaps.ts.
import { Box3, BufferGeometry, DoubleSide, Ray, Triangle, Vector3 } from "three";
import { MeshBVH } from "three-mesh-bvh";
import type { Entry } from "./kit";

export interface Overlap { a: string; b: string; /** Inches from the deepest point on the surface of one part to the surface of the other. */ depth: number; at: readonly [number, number, number] }

/** Shallower than this is contact: seats, press fits, paint-thick gaps in the drawing. */
export const TOUCH = 0.12;
/** Sample spacing on a part this long: fine on small parts, coarser on the frame and body panels. */
const spacing = (box: Box3) => Math.min(0.5, Math.max(0.1, box.min.distanceTo(box.max) / 150));
/** Meshes that are one layer of cloth, carpet or sheet metal. They have no inside, so a part is through one when it has points on both sides. */
export const SHEETS = /^(standin_cabin_(headliner|carpet|firewall_pad|kick_panel|package_shelf|instrument_panel|door_trim(__vinyl)?|quarter_trim(__vinyl)?)|fuel_tank_straps)(__rh)?$/;
/** How far from a sheet a point still counts as near it. */
const REACH = 3;
// Three skewed directions, so a ray does not run along the flat faces and edges that most parts have.
const RAYS = [[0.5377, 0.7213, 0.4366], [-0.6118, 0.3517, -0.7085], [0.2361, -0.8124, -0.5332]].map((d) => new Vector3(...d as [number, number, number]).normalize());

interface Solid { name: string; box: Box3; bvh: MeshBVH; points: Float32Array }

/** Points all over the surface: triangles are halved across their longest edge until no edge is over `grid`, then one point is kept per cube of that size. */
function samples(g: BufferGeometry, grid: number): Float32Array {
  const p = g.getAttribute("position").array, i = g.index!.array, out: number[] = [], seen = new Set<number>();
  const add = (x: number, y: number, z: number) => {
    const k = (Math.round(x / grid) + 4096) * 2 ** 26 + (Math.round(y / grid) + 4096) * 2 ** 13 + Math.round(z / grid) + 4096;
    if (!seen.has(k)) { seen.add(k); out.push(x, y, z); }
  };
  const split = (ax: number, ay: number, az: number, bx: number, by: number, bz: number, cx: number, cy: number, cz: number) => {
    const ab = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2, bc = (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2, ca = (cx - ax) ** 2 + (cy - ay) ** 2 + (cz - az) ** 2, most = Math.max(ab, bc, ca);
    if (most <= grid * grid) { add(ax, ay, az); add(bx, by, bz); add(cx, cy, cz); add((ax + bx + cx) / 3, (ay + by + cy) / 3, (az + bz + cz) / 3); return; }
    if (most === ab) { const x = (ax + bx) / 2, y = (ay + by) / 2, z = (az + bz) / 2; split(ax, ay, az, x, y, z, cx, cy, cz); split(x, y, z, bx, by, bz, cx, cy, cz); }
    else if (most === bc) { const x = (bx + cx) / 2, y = (by + cy) / 2, z = (bz + cz) / 2; split(ax, ay, az, bx, by, bz, x, y, z); split(ax, ay, az, x, y, z, cx, cy, cz); }
    else { const x = (cx + ax) / 2, y = (cy + ay) / 2, z = (cz + az) / 2; split(ax, ay, az, bx, by, bz, x, y, z); split(x, y, z, bx, by, bz, cx, cy, cz); }
  };
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3];
    split(p[a], p[a + 1], p[a + 2], p[b], p[b + 1], p[b + 2], p[c], p[c + 1], p[c + 2]);
  }
  return new Float32Array(out);
}

/**
 * Inside when every ray leaves through more walls than it enters, or the other way round for a mesh wound inside out. Counting ways in and
 * out, not just crossings, keeps this right where one mesh is made of several solids that overlap.
 */
function inside(s: Solid, p: Vector3): boolean {
  return RAYS.every((d) => {
    let turns = 0;
    for (const h of s.bvh.raycast(new Ray(p, d), DoubleSide)) turns += Math.sign(h.face!.normal.dot(d));
    return turns !== 0;
  });
}

type Find = Pick<Overlap, "depth" | "at"> | undefined;
const nearest = { point: new Vector3(), distance: 0, faceIndex: 0 };
/** Deepest point of `a` inside the solid `b`, if deeper than `least`. */
function sunk(a: Solid, b: Solid, least: number): Find {
  let found: Find;
  const p = new Vector3(), room = b.box.clone().expandByScalar(-least);
  for (let k = 0; k < a.points.length; k += 3) {
    p.fromArray(a.points, k);
    if (!room.containsPoint(p)) continue;
    if (!inside(b, p)) continue;
    const depth = b.bvh.closestPointToPoint(p, nearest, least)?.distance ?? 0; // stops looking once something is nearer than `least`
    if (depth <= least) continue;
    found = { depth, at: [p.x, p.y, p.z] };
    least = depth;
  }
  return found;
}
/** How far `a` sticks out on the side of the sheet `b` where less of it is. */
function through(a: Solid, b: Solid, least: number): Find {
  const p = new Vector3(), out = new Vector3(), normal = new Vector3(), room = b.box.clone().expandByScalar(REACH), far = new Map<number, NonNullable<Find>>();
  const v = b.bvh.geometry.getAttribute("position"), i = b.bvh.geometry.index!, t = new Triangle();
  for (let k = 0; k < a.points.length; k += 3) {
    p.fromArray(a.points, k);
    if (!room.containsPoint(p) || !b.bvh.closestPointToPoint(p, nearest, 0, REACH)) continue;
    const f = nearest.faceIndex * 3;
    t.setFromAttributeAndIndices(v, i.getX(f), i.getX(f + 1), i.getX(f + 2)).getNormal(normal);
    const side = out.copy(p).sub(nearest.point).dot(normal);
    if (Math.abs(side) < nearest.distance * 0.95) continue; // beside the sheet's edge, not over it
    if (Math.abs(side) > (far.get(Math.sign(side))?.depth ?? 0)) far.set(Math.sign(side), { depth: Math.abs(side), at: [p.x, p.y, p.z] });
  }
  const [x, y] = [far.get(1), far.get(-1)], less = x && y ? (x.depth < y.depth ? x : y) : undefined;
  return less && less.depth > least ? less : undefined;
}

const solid = ({ name, geometry }: Pick<Entry, "name" | "geometry">): Solid => {
  const g = new BufferGeometry().setAttribute("position", geometry.getAttribute("position")).setIndex(geometry.index!.clone()); // the tree reorders the index
  g.computeBoundingBox();
  const points = samples(g, spacing(g.boundingBox!));
  return { name, box: g.boundingBox!, bvh: new MeshBVH(g), points };
};
function deepest(a: Solid, b: Solid): Overlap | undefined {
  let found: Overlap | undefined;
  for (const [p, q] of [[a, b], [b, a]]) {
    const hit = (SHEETS.test(q.name) ? through : sunk)(p, q, found?.depth ?? TOUCH);
    if (hit) found = { a: p.name, b: q.name, ...hit };
  }
  return found;
}
/** Deepest overlap of every pair of meshes, deepest first. */
export function overlaps(entries: readonly Pick<Entry, "name" | "geometry">[]): Overlap[] {
  const solids = entries.map(solid);
  return solids.flatMap((a, i) => solids.slice(i + 1).flatMap((b) => (a.box.intersectsBox(b.box) && deepest(a, b)) || [])).sort((x, y) => y.depth - x.depth);
}

/** One name for a pair, whichever side of the car and whichever way round. */
export const pairOf = ({ a, b }: Pick<Overlap, "a" | "b">) => [a, b].map((n) => n.replace("__rh", "")).sort().join(" | ");
/** The deepest overlap of each pair, by pair name. */
export function byPair(found: readonly Overlap[]): Map<string, Overlap> {
  const pairs = new Map<string, Overlap>();
  for (const o of found) if (o.depth > (pairs.get(pairOf(o))?.depth ?? 0)) pairs.set(pairOf(o), o);
  return pairs;
}
/** Allowed on top of a listed depth: the sample points land a little differently when a part changes. */
const SLACK = 0.15;
/** Overlaps that contacts.json does not list, or that got deeper than it says. */
export const unlisted = (found: readonly Overlap[], contacts: Readonly<Record<string, number>>) => [...byPair(found)].filter(([pair, o]) => o.depth > (contacts[pair] ?? 0) + (pair in contacts ? SLACK : 0)).map(([, o]) => o);
export const describe = (o: Overlap) => `${o.a} is ${o.depth.toFixed(2)} in ${SHEETS.test(o.b) ? "through" : "inside"} ${o.b} at ${o.at.map((v) => v.toFixed(1)).join(", ")}`;
