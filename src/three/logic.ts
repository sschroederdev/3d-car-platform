import type { Part } from "../lib/types";

export type Vec3 = [number, number, number];

/** Exploded-view offset per node: push each node center away from the assembly center by `factor`. */
export function explodeOffsets(centers: Record<string, Vec3>, factor: number): Record<string, Vec3> {
  const names = Object.keys(centers);
  const mid = [0, 1, 2].map((i) => names.reduce((s, n) => s + centers[n][i], 0) / (names.length || 1));
  return Object.fromEntries(names.map((n) => {
    const d = centers[n].map((v, i) => v - mid[i]);
    const len = Math.hypot(...d);
    // A node sitting on the center has no direction; send it out along +Z (the axle axis in the stand-in).
    return [n, (len < 1e-6 ? [0, 0, factor] : d.map((v) => (v / len) * factor)) as Vec3];
  }));
}

/** Part for a 3D node: explicit geometry_node wins, else a part whose id equals the node name. */
export function partForNode(node: string, parts: Part[]): Part | undefined {
  return parts.find((p) => p.geometry_node === node) ?? parts.find((p) => p.id === node);
}
