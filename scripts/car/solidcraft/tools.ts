// Extra shape helpers for the wheels and running gear, on top of sc.ts. Same terms: inches, x forward, y up, z to the right.
import { at, mm, type Design, type P2, type P3 } from "./sc";

export type Body = { new: string; color: number };
/** The same direction in SolidCraft's frame. */
export const turned = ([x, y, z]: P3): P3 => [x, -z, y];
/** Outline with every corner replaced by a short arc, so pressed steel and castings do not look cut with a knife. */
export function rounded(p: readonly P2[], r: number, n = 3, closed = true): P2[] {
  const out: P2[] = [], un = (a: P2, b: P2): [number, number, number] => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
  p.forEach((c, i) => {
    if (!closed && (i === 0 || i === p.length - 1)) return out.push(c);
    const a = un(c, p[(i + p.length - 1) % p.length]), b = un(c, p[(i + 1) % p.length]), half = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) / 2;
    if (half > 1.53) return out.push(c); // nearly straight
    const t = Math.min(r / Math.tan(half), a[2] * 0.45, b[2] * 0.45), P0: P2 = [c[0] + a[0] * t, c[1] + a[1] * t], P1: P2 = [c[0] + b[0] * t, c[1] + b[1] * t];
    for (let k = 0; k <= n; k++) { const u = k / n, v = 1 - u; out.push([v * v * P0[0] + 2 * u * v * c[0] + u * u * P1[0], v * v * P0[1] + 2 * u * v * c[1] + u * u * P1[1]]); }
  });
  return out;
}
/** Repeat features or bodies around an axis. */
export const around = (m: Design, what: { features?: string[]; bodies?: string[]; name?: string }, count: number, origin: P3 = [0, 0, 0], axis: P3 = [0, 0, 1], more: object = {}) =>
  m.run("solid.pattern.circular", { ...what, axis: { origin: at(origin), dir: turned(axis) }, count, ...more });
/** Name the feature made last, so a pattern or mirror can repeat it. */
export const label = (m: Design, name: string) => { const c = m.commands[m.commands.length - 1]; c.params = { ...c.params, name }; return name; };
/** Turn bodies about a line, in degrees (right hand rule around `axis`). */
export const tip = (m: Design, bodies: string[], axis: P3, angle: number, origin: P3 = [0, 0, 0]) => m.run("solid.move", { bodies, axis: turned(axis), angle: `${angle} deg`, origin: at(origin) });
export const shift = (m: Design, bodies: string[], by: P3) => m.run("solid.move", { bodies, translate: at(by) });
/** Bevel or round edges picked by a point on each. */
export const bevel = (m: Design, body: string, d: number, ...edges: P3[]) => m.run("solid.chamfer", { body, distance: mm(d), edges: edges.map(at) });
export const mids = (p: readonly P2[], to: (q: P2) => P3): P3[] => p.map((a, i) => { const b = p[(i + 1) % p.length]; return to([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); });
/** Twin of bodies across a plane: "XZ" is left to right, "YZ" front to back, "XY" top to bottom. */
export const twin = (m: Design, bodies: string[], plane: "XZ" | "YZ" | "XY" | { origin: P3; normal: P3 }) =>
  m.run("solid.mirror", { bodies, plane: typeof plane === "string" ? plane : { origin: at(plane.origin), normal: turned(plane.normal) } });
export const join = (m: Design, target: string, ...tools: string[]) => m.run("solid.combine", { target, tools, operation: "join", touching: "one_body" });
export const cut = (m: Design, target: string, ...tools: string[]) => m.run("solid.combine", { target, tools, operation: "cut" });
export const common = (m: Design, target: string, ...tools: string[]) => m.run("solid.combine", { target, tools, operation: "intersect" });
