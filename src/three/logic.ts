import type { Part } from "../lib/types";

export type Vec3 = [number, number, number];

/** Exploded-view offset per node: push each node center away from the assembly center by `factor`. */
export function explodeOffsets(centers: Record<string, Vec3>, factor: number): Record<string, Vec3> {
  const names = Object.keys(centers);
  if (names.length < 2) return Object.fromEntries(names.map((n) => [n, [0, 0, 0] as Vec3])); // nothing to spread apart
  const mid = [0, 1, 2].map((i) => names.reduce((s, n) => s + centers[n][i], 0) / (names.length || 1));
  return Object.fromEntries(names.map((n) => {
    const d = centers[n].map((v, i) => v - mid[i]);
    const len = Math.hypot(...d);
    // A node sitting on the center has no direction; send it out along +Z (the axle axis in the stand-in).
    return [n, (len < 1e-6 ? [0, 0, factor] : d.map((v) => (v / len) * factor)) as Vec3];
  }));
}

/**
 * Explode by system first (each sys_ group moves out from the model center by `factor`), then by part inside its group.
 * A part with its own offset in `own` (from the model file) uses that, at half length when several systems are in view.
 */
export function explodeBySystem(centers: Record<string, Vec3>, systemOf: Record<string, string>, factor: number, own: Record<string, Vec3> = {}): Record<string, Vec3> {
  const groups: Record<string, Record<string, Vec3>> = {};
  for (const [n, c] of Object.entries(centers)) (groups[systemOf[n]] ??= {})[n] = c;
  const ids = Object.keys(groups);
  const mean = (cs: Vec3[]) => [0, 1, 2].map((i) => cs.reduce((s, c) => s + c[i], 0) / cs.length) as Vec3;
  const groupOff = explodeOffsets(Object.fromEntries(ids.map((id) => [id, mean(Object.values(groups[id]))])), factor);
  const many = ids.length > 1;
  return Object.fromEntries(ids.flatMap((id) => Object.entries(explodeOffsets(groups[id], many ? factor * 0.3 : factor))
    .map(([n, o]) => [n, (own[n]?.map((v) => v * (many ? 0.5 : 1)) ?? o).map((v, i) => v + groupOff[id][i]) as Vec3])));
}

/** Body panels and the cabin wrap everything. See-through mode fades them and lets taps reach the parts inside. */
export const isBody = (node: string) => /^standin_(body|cabin)_/.test(node);

/** What sits under the roof: the cabin, and the steering wheel with its column and horn ring. */
export const inCabin = (node: string) => /^standin_(cabin|steering_(wheel|column)|horn_ring)/.test(node);

/** Node name without its suffixes: "brake_front_drum__rh" is the RH twin of "brake_front_drum", "coil__plastic" the plastic of "coil". */
export const baseNode = (node: string) => node.split("__")[0];

/** Part for a 3D node: explicit geometry_node wins, else a part whose id equals the node name. */
export function partForNode(node: string, parts: Part[]): Part | undefined {
  const n = baseNode(node);
  return parts.find((p) => p.geometry_node === n) ?? parts.find((p) => p.id === n);
}

/** First model (in the given order) whose node list holds the node. */
export function modelForNode<K extends string>(node: string, models: Record<K, { nodes: string[] }>): K | undefined {
  return (Object.keys(models) as K[]).find((k) => models[k].nodes.includes(node));
}

/** Group node names by the nearest ancestor named sys_<id>; nodes outside any system go under "other". */
export function groupBySystem(nodes: { name: string; ancestors: string[] }[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const { name, ancestors } of nodes) {
    const id = ancestors.find((a) => a.startsWith("sys_"))?.slice(4) ?? "other";
    (out[id] ??= []).push(name);
  }
  return out;
}

/** A twin and its materials share one piece: "drum__steel__rh" and "drum__rh" move together, apart from the LH "drum". */
export const pieceOf = (node: string) => baseNode(node) + (node.endsWith("__rh") ? "__rh" : "");

/**
 * Where a part goes when a service step takes it off: out along its own exploded offset when the model gives one,
 * else straight away from the middle of the car, so a head lifts up and out, an oil pan drops and a wheel comes off sideways.
 * The distance grows with the part, so a small one clears its neighbors and a big one does not fly off the screen.
 */
export function removalOffset(center: Vec3, carCenter: Vec3, radius: number, own?: Vec3): Vec3 {
  const dist = Math.min(0.9, Math.max(0.25, radius * 1.6));
  let d: number[] = own && Math.hypot(...own) > 1e-6 ? own : center.map((v, i) => v - carCenter[i]);
  if (Math.hypot(...d) < 1e-6) d = [0, 1, 0];
  const len = Math.hypot(...d);
  return d.map((v) => (v / len) * dist) as Vec3;
}

/** Shapes that come off with a part's own shape: a wheel brings its tire and hubcap. */
export const MOVES_WITH: Record<string, string[]> = {
  standin_wheel_front: ["standin_tire_front", "standin_wheel_cover_front"],
  standin_wheel_rear: ["standin_tire_rear", "standin_wheel_cover_rear"],
};
/** A node and whatever comes off with it. */
export const withCompanions = (nodes: string[]) => [...new Set(nodes.flatMap((n) => [n, ...(MOVES_WITH[n] ?? [])]))];
