// Builds the rear of the roof, the rear window and what frames it in Blender, into scripts/car/blender/<name>.glb, which `npm run gen:standin`
// puts in the car. The outline comes from ../body.ts; rear.py turns it into sheet, glass, rubber and molding.
// Needs Blender 5 (https://www.blender.org): set BLENDER to its path if it is not in the usual place.
// Run: npm run gen:rear   (set REAR_KEEP to a .blend path to keep the scene for a look)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { PAINT_MARK, ROOF_MARK, angleOf, arcAt, between, cabinPoint, glassEdge, header, mix, range, rearArc, rearGlassAt, roofOver, solve, windowAt, windowRear, ARC_END, FOOT_ANGLE, AXIS, cabinReach } from "../body";
import { REAR_SEAL_RADIUS, REAR_SEAL_SINK, rearSealLine } from "../body-trim";
import { C, type P2, type P3 } from "../kit";

const flip = ([x, y, z]: P3): P3 => [x, y, -z];
/** Rows drawn on the right side, starting on the center line, mirrored to run from the left edge to the right one. */
const whole = (rows: P3[][]): P3[][] => [...rows.slice(1).reverse().map((r) => r.map(flip)), ...rows];
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; }, add = (a: P3, b: P3, k: number): P3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// ---- roof: rows at an angle from upright, each from the windshield back to the arc. Both sheets share their points where they meet. ----
const RAIL = 57.6, angles = range(0, RAIL, 96), low = range(RAIL, FOOT_ANGLE - 0.4, 40).slice(1), split = windowAt(RAIL)[0];
/** Where the windshield opening crosses an angle. */
const front = (a: number) => header(solve((t) => angleOf(header(t)), a, 0, 1))[0];
const back = range(0, 1, 70).map((t) => 1 - (1 - t) ** 1.25), fore = range(0, 1, 60);
const rearRow = (a: number) => { const x0 = Math.min(split, windowAt(a)[0]), x1 = arcAt(a)[0]; return back.map((t) => cabinPoint(mix(x0, x1, t), a)); };
const roofFront = whole(angles.map((a) => fore.map((t) => cabinPoint(mix(front(a), split, t), a)))), roofRear = whole([...angles, ...low].map(rearRow));
/** A narrow strip of sheet off an edge. */
const strip = (line: P3[], to: (p: P3, i: number) => P3) => [line, line.map(to)];
const brow = range(-1, 1, 80).map((t) => ({ h: header(t), y: roofOver(header(t)[0], header(t)[2] * 0.999) - 0.03 }));
const rail = range(18.2, -15.4, 24).map((x): P3 => { const r = (RAIL * Math.PI) / 180, q = cabinReach(x, RAIL); return [x, AXIS + q * Math.cos(r) + 0.02, q * Math.sin(r)]; }), under = (p: P3): P3 => add(p, unit([0, -0.2, Math.sign(p[2])]), 0.42);

// ---- glass: closer together toward the corners, where its edge turns fastest ----
const T = range(-1, 1, 180).map((t) => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.8)), V = range(0, 1, 48);
const pane = V.map((v) => T.map((t) => rearGlassAt(v, t)));

// ---- chrome panel at the foot of the post: from the quarter window back to the glass ----
const atHeight = (f: (v: number) => P3, y: number) => f(solve((v) => -f(v)[1], -y, 0, 1)), FOOT_Y = rearArc(1)[1], TOP_Y = rearArc(ARC_END)[1];
const post = [...range(TOP_Y, FOOT_Y, 12), ...range(FOOT_Y, 41.9, 16).slice(1), 41.2].map((y) => {
  const a = y > FOOT_Y ? atHeight(rearArc, y) : atHeight(windowRear, Math.max(y, 41.9)), b = atHeight(glassEdge, Math.max(y, 41.9));
  return range(0, 1, 16).map((k): P3 => { const p = between(a, b, k); return [p[0], y, p[2] + 0.12 * Math.sin(Math.PI * k) * Math.min(1, (TOP_Y - y) / 2)]; });
});

// ---- molding over the edge of the roof: at each place along the arc, points on the roof's surface going up from the edge ----
const RIBS: P2[] = [[-0.16, -0.2]];
for (const [a, b, h] of [[-0.16, 0.3, 0.2], [0.34, 1.26, 0.27], [1.3, 1.72, 0.2]]) for (const t of range(0, Math.PI, 12)) RIBS.push([(a + b) / 2 - (Math.cos(t) * (b - a)) / 2, 0.05 + h * Math.sin(t) ** 0.8]);
RIBS.push([1.72, -0.2]);
// Its foot runs a little past the end of the arc, under the gutter of the quarter window.
const molding = range(0, 1.008, 150).map((q) => {
  const p = rearArc(q), a = angleOf(p), e = 0.02, d = unit(sub(rearArc(Math.min(1.01, q + e)), rearArc(q - e)));
  // Off the roof at this place. The points either side may lie across the center line.
  const on2 = (x: number, at: number): P3 => (at < 0 ? flip(cabinPoint(x, -at)) : cabinPoint(x, at)), x0 = p[0] + 0.4;
  const n0 = unit(cross(sub(on2(x0, a + 0.5), on2(x0, a - 0.5)), sub(on2(x0 + 0.3, a), on2(x0 - 0.3, a)))), up = unit(cross(n0, d)), out: P3 = up[0] < 0 ? [-up[0], -up[1], -up[2]] : up;
  return RIBS.map(([u, lift]) => { const s = add(p, out, u), at = angleOf(s), on = u < 0 ? s : cabinPoint(s[0], at); return add(on, n0, lift); });
});

const guides = {
  shapes: [
    { file: "bodyRoof", color: ROOF_MARK, sheet: 0.05, parts: [[roofFront, roofRear], [strip(brow.map(({ h, y }): P3 => [h[0] - 0.03, y, h[2]]), (p, i) => [p[0], p[1] - Math.max(0.2, brow[i].y - brow[i].h[1] + 0.1), p[2]])], [strip(rail, under)], [strip(rail.map(flip), under)]] },
    { file: "bodyRoofPost", color: PAINT_MARK, sheet: 0.05, parts: [[post]] },
    { file: "bodyRearWindow", color: C.glass, sheet: 0.22, parts: [[pane]] },
    { file: "rearMolding", color: C.chrome, closed: true, parts: [[whole(molding)]] },
  ],
  seal: { file: "rearSeal", color: C.rubber, radius: REAR_SEAL_RADIUS, line: rearSealLine(REAR_SEAL_SINK).getSpacedPoints(1400).slice(0, -1).map((p) => p.toArray()) },
};

const usual = "C:/Program Files/Blender Foundation", found = existsSync(usual) ? readdirSync(usual).sort().reverse().map((d) => join(usual, d, "blender.exe")).find(existsSync) : undefined;
const work = mkdtempSync(join(tmpdir(), "rear-")), data = join(work, "guides.json"), here = fileURLToPath(new URL(".", import.meta.url));
writeFileSync(data, JSON.stringify(guides));
try { execFileSync(process.env.BLENDER ?? found ?? "blender", ["--background", "--factory-startup", "--python-exit-code", "1", "--python", join(here, "rear.py"), "--", data, here, process.env.REAR_KEEP ?? ""], { stdio: "inherit" }); }
finally { rmSync(work, { recursive: true, force: true }); }
