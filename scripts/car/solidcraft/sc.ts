// Writes SolidCraft command scripts in the car's own terms: inches, x forward, y up, z to the right.
// SolidCraft works in mm with z up, so (x, y, z) here is (x, -z, y) there.
export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];
export const mm = (n: number) => +(n * 25.4).toFixed(4);
export const at = ([x, y, z]: P3) => [mm(x), mm(-z), mm(y)];
/** The same direction in SolidCraft's frame. */
export const dir = ([x, y, z]: P3) => [x, -z, y];
export const both = (half: P2[]): P2[] => [...half, ...half.map(([z, y]) => [-z, y] as P2).reverse()];
export const arc = (x: number, y: number, r: number, a0: number, a1: number, n = 12): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)] as const; });
export const rect = (w: number, h: number, x = 0, y = 0): P2[] => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
export const hexagon = (af: number, x = 0, y = 0): P2[] => arc(x, y, af / Math.sqrt(3), 0, 300, 5);
type Op = { new: string; color: number } | { join: string } | { cut: string };
const op = (o: Op) => ("new" in o ? { operation: "new", body_name: o.new } : "join" in o ? { operation: "join", targets: [o.join] } : { operation: "cut", targets: [o.cut] });

export class Design {
  /** Largest gap in mm between a curve and the flat faces drawn for it. Coarser keeps the file small. */
  constructor(readonly chord = 0.35) {}
  commands: { command: string; params: object }[] = [];
  private colors = new Map<number, string[]>();
  private n = 0;
  run(command: string, params: object = {}) { this.commands.push({ command, params }); }
  private note(o: Op) { if ("new" in o) this.colors.set(o.color, [...(this.colors.get(o.color) ?? []), o.new]); }
  /** Outline pushed along an axis from `from`: axis x takes (z, y), y takes (x, z), z takes (x, y). */
  extrude(axis: "x" | "y" | "z", outline: P2[], from: number, length: number, o: Op) {
    const plane = { x: "YZ", y: "XY", z: "XZ" }[axis], offset = axis === "z" ? -(from + length) : from;
    this.run("sketch.create", { plane, offset: `${mm(offset)} mm`, name: `S${++this.n}` });
    this.run("sketch.line", { points: outline.map(([a, b]) => (axis === "x" ? [mm(-a), mm(b)] : [mm(a), mm(-b)])), closed: true });
    this.run("sketch.finish");
    this.run("solid.extrude", { distance: mm(length), ...op(o) });
    this.note(o);
  }
  cyl(base: P3, axis: P3, r: number, h: number, o: Op) {
    this.run("solid.cylinder", { base: at(base), axis: dir(axis), radius: mm(r), height: mm(h), ...op(o) });
    this.note(o);
  }
  box([x, y, z]: P3, [w, h, d]: P3, o: Op) {
    this.run("solid.box", { center: at([x, y, z]), length: mm(w), width: mm(d), height: mm(h), ...op(o) });
    this.note(o);
  }
  /** Turned shape: closed half section as [radius, distance along the axis] from `base`. */
  lathe(profile: P2[], base: P3, axis: P3, o: Op) {
    const name = `S${++this.n}`, side: P3 = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], k = axis[0] * side[0] + axis[1] * side[1] + axis[2] * side[2];
    const r = [0, 1, 2].map((i) => side[i] - axis[i] * k), l = Math.hypot(...r), out: P3 = [r[0] / l, r[1] / l, r[2] / l];
    this.run("sketch.create", { plane: { origin: at(base), x_dir: dir(out), y_dir: dir(axis) }, name });
    this.run("sketch.line", { points: profile.map(([a, b]) => [mm(a), mm(b)]), closed: true });
    this.run("sketch.line", { points: [[0, mm(-40)], [0, mm(-41)]] });
    this.run("sketch.finish");
    this.run("solid.revolve", { sketch: name, axis: { sketch: name, curve: `l${profile.length + 1}` }, ...op(o) });
    this.note(o);
  }
  fillet(body: string, r: number, ...edges: P3[]) { this.run("solid.fillet", { body, radius: mm(r), edges: edges.map(at) }); }
  shell(body: string, thickness: number, ...faces: P3[]) { this.run("solid.shell", { faces: faces.map((f) => ({ point: at(f), body })), thickness: mm(thickness) }); }
  /** Round bar with bent corners, in the plane through `origin` spanned by `h` and `v`. Path points are (h, v); every inner corner is rounded to `bend`. */
  pipe(origin: P3, h: P3, v: P3, path: P2[], diameter: number, bend: number, o: Op) {
    const name = `S${++this.n}`, ids: string[] = [], p = (q: P2) => [mm(q[0]), mm(q[1])];
    this.run("sketch.create", { plane: { origin: at(origin), x_dir: dir(h), y_dir: dir(v) }, name });
    let from = path[0];
    for (let i = 1; i < path.length; i++) {
      const c = path[i], next = path[i + 1];
      if (!next) { ids.push(`l${i}`); this.run("sketch.line", { points: [p(from), p(c)] }); break; }
      const un = (a: P2, b: P2): P2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
      const a = un(c, path[i - 1]), b = un(c, next), half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2, t = bend / Math.tan(half), m = un([0, 0], [a[0] + b[0], a[1] + b[1]]), reach = bend / Math.sin(half) - bend;
      const t0: P2 = [c[0] + a[0] * t, c[1] + a[1] * t], t1: P2 = [c[0] + b[0] * t, c[1] + b[1] * t];
      this.run("sketch.line", { points: [p(from), p(t0)] });
      this.run("sketch.arc.three_point", { start: p(t0), through: p([c[0] + m[0] * reach, c[1] + m[1] * reach]), end: p(t1) });
      ids.push(`l${i}`, `a${i}`);
      from = t1;
    }
    this.run("sketch.finish");
    this.run("solid.pipe", { path_sketch: name, path: ids, diameter: mm(diameter), ...op(o) });
    this.note(o);
  }
  toScript() {
    const paint = [...this.colors].map(([c, bodies]) => ({ command: "appearance.assign", params: { bodies, color: `#${c.toString(16).padStart(6, "0")}` } }));
    return { commands: [...this.commands, ...paint] };
  }
}
