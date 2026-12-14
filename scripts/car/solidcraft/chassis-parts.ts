// SolidCraft versions of the distributor, starter, oil pump, road draft tube, heater blower and front suspension. Frames are the ones in
// ../electrical.ts, ../engine.ts and ../suspension-steering.ts. Shapes follow Ford's 1954 shop manual supplement 7098-54: the engine on
// page 5, the distributor on page 41 and the front suspension on page 67. Sizes nobody published are estimated. The blower follows a photo
// of a 1954 Victoria engine bay (credit in public/models/README.md).
import { arc, Design, hexagon, type P2, type P3 } from "./sc";

const CAST = 0x77797b, STEEL = 0xa9adb1, BLACK = 0x1c1c1e, BROWN = 0x5d2a1a, ALU = 0xb9bcbe, ARM = 0x3a3c3f, COPPER = 0xa8643a;
const around = (r: number, n: number, a0 = 0): P2[] => arc(0, 0, r, a0, a0 + 360 - 360 / n, n - 1);

/** Axis upright, drive end down. The vacuum can points to +z. */
export function distributor() {
  const m = new Design(0.6);
  m.lathe([[0, -4.3], [0.47, -4.3], [0.55, -1.3], [0.95, -1.15], [0.95, -0.75], [0.8, -0.6], [0.85, 0.35], [1.9, 1.05], [2.0, 1.3], [2.0, 2.2], [0, 2.2]], [0, 0, 0], [0, 1, 0], { new: "Body", color: CAST });
  m.box([1.3, -0.95, 0], [1.9, 0.14, 0.8], { new: "Clamp", color: STEEL });
  m.extrude("y", hexagon(0.5, 1.9, 0), -0.9, 0.25, { new: "ClampBolt", color: STEEL });
  m.lathe([[0, 2.2], [2.1, 2.2], [2.1, 2.5], [1.98, 2.6], [1.9, 3.15], [1.6, 3.45], [0, 3.5]], [0, 0, 0], [0, 1, 0], { new: "Cap", color: BROWN });
  for (const [i, [x, z]] of [...around(1.32, 8), [0, 0] as P2].entries()) {
    const top = i === 8 ? 4.75 : 4.35;
    m.lathe([[0, 3.2], [0.42, 3.2], [0.34, 3.6], [0.32, top], [0, top]], [x, 0, z], [0, 1, 0], { new: `Tower${i}`, color: BROWN });
    m.cyl([x, top + 0.1, z], [0, -1, 0], 0.19, 0.6, { cut: `Tower${i}` });
  }
  // Vacuum can, the only advance this distributor has, on an arm bolted to the body; primary terminal across from it.
  m.box([0.4, 1.55, 2.3], [0.95, 0.5, 1.5], { new: "Arm", color: ALU });
  m.lathe([[0, 0], [0.95, 0], [1.4, 0.35], [1.48, 0.42], [1.48, 0.52], [1.4, 0.6], [0.9, 0.95], [0.32, 1.02], [0.3, 1.45], [0, 1.45]], [0.4, 1.55, 2.8], [0, 0, 1], { new: "Can", color: ALU });
  m.cyl([-0.6, 1.65, -1.8], [0, 0, -1], 0.24, 0.55, { new: "Boot", color: BLACK });
  m.cyl([-0.6, 1.65, -2.3], [0, 0, -1], 0.1, 0.3, { new: "Terminal", color: COPPER });
  return m;
}

/** Along +x, the pinion at the origin. */
export function starter() {
  const m = new Design(0.6);
  m.cyl([1.15, 0, 0], [1, 0, 0], 2.2, 7.4, { new: "Case", color: BLACK });
  m.fillet("Case", 0.12, [1.15, 2.2, 0]);
  m.lathe([[0, 8.5], [2.26, 8.5], [2.26, 9.4], [1.95, 9.75], [0.75, 9.85], [0.7, 10.1], [0, 10.1]], [0, 0, 0], [1, 0, 0], { new: "End", color: CAST });
  m.lathe([[2.1, 7.2], [2.29, 7.2], [2.29, 8.4], [2.1, 8.4]], [0, 0, 0], [1, 0, 0], { new: "Band", color: BLACK }); // covers the brushes
  m.extrude("x", [...arc(2.85, 0, 0.62, -80, 80, 8), ...arc(-2.85, 0, 0.62, 100, 260, 8)], 0.75, 0.42, { new: "Mount", color: CAST });
  m.cyl([0.75, 0, 0], [1, 0, 0], 2.3, 0.42, { join: "Mount" });
  for (const k of [-1, 1]) m.cyl([0.6, 0, k * 2.9], [1, 0, 0], 0.21, 0.8, { cut: "Mount" });
  m.lathe([[0, -1.5], [0.9, -1.5], [1.45, -1.15], [1.65, 0.8], [0, 0.8]], [0, 0, 0], [1, 0, 0], { new: "Nose", color: CAST }); // open toward the ring gear
  m.cyl([-1.1, 0, 0], [1, 0, 0], 0.78, 2.1, { cut: "Nose" });
  m.box([-0.05, 0.3, -1.4], [1.5, 2.4, 1.7], { cut: "Nose" });
  for (const k of [-1, 1]) {
    m.extrude("x", hexagon(0.42, 0, k * 1.5), 9.75, 0.3, { new: `Bolt${k}`, color: STEEL });
    m.extrude("x", hexagon(0.75, k * 2.9, 0), 1.17, 0.32, { new: `MountBolt${k}`, color: STEEL });
  }
  m.cyl([3.1, 0.85, 1.95], [0, 0.4, 0.917], 0.34, 0.5, { new: "Insulator", color: BLACK });
  m.cyl([3.1, 0.85, 1.95], [0, 0.4, 0.917], 0.18, 1.05, { new: "Stud", color: COPPER });
  return m;
}

/** Shaft upright, cover plate down. The block is toward +z, the pickup tube leaves toward +x. */
export function oilPump() {
  const m = new Design(0.4);
  m.box([0, 0.35, 1.15], [2.9, 2.5, 0.5], { new: "Flange", color: CAST });
  m.fillet("Flange", 0.45, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [a * 1.45, 0.35 + b * 1.25, 1.15])));
  m.lathe([[0, -1.05], [1.3, -1.05], [1.3, 0.35], [1.1, 0.7], [0.78, 0.95], [0.72, 2.1], [0, 2.1]], [0, 0, 0], [0, 1, 0], { new: "Body", color: CAST });
  m.box([0, -0.1, 0.6], [2.0, 1.5, 1.1], { new: "Neck", color: CAST });
  m.box([1.0, -0.35, -0.2], [1.1, 1.1, 1.2], { new: "Inlet", color: CAST });
  m.cyl([1.5, -0.35, -0.2], [1, 0, 0], 0.5, 0.45, { new: "InletNeck", color: CAST });
  m.extrude("x", hexagon(1.1, -0.2, -0.35), 1.9, 0.5, { new: "TubeNut", color: STEEL });
  m.cyl([-1.1, -0.3, -0.5], [-1, 0, 0], 0.48, 1.1, { new: "Relief", color: CAST }); // pressure relief valve
  m.extrude("x", hexagon(0.8, -0.5, -0.3), -2.5, 0.35, { new: "ReliefPlug", color: STEEL });
  m.cyl([0, -1.05, 0], [0, -1, 0], 1.42, 0.28, { new: "Plate", color: CAST });
  for (const [i, [x, z]] of around(1.12, 4, 45).entries()) m.extrude("y", hexagon(0.42, x, z), -1.53, 0.2, { new: `Bolt${i}`, color: STEEL });
  for (const x of [-1.05, 1.05]) m.extrude("z", hexagon(0.5, x, 1.2), 0.65, 0.26, { new: `FlangeBolt${x}`, color: STEEL });
  return m;
}

/** Crankcase ventilation outlet on the side of the block (toward +z) with the road draft tube hanging from it. */
export function draftTube() {
  const m = new Design(0.4);
  m.extrude("z", [...arc(0, 0.75, 1.5, 0, 180, 16), ...arc(0, -0.75, 1.5, 180, 360, 16)], -1.1, 1.1, { new: "Cover", color: BLACK });
  m.fillet("Cover", 0.4, [1.5, 0, -1.1]);
  m.cyl([0, 0.85, -1.05], [0, 0, -1], 0.42, 0.1, { new: "Washer", color: STEEL });
  m.extrude("z", hexagon(0.55, 0, 0.85), -1.42, 0.3, { new: "Bolt", color: STEEL });
  m.pipe([0, 0, 0], [0, 0, 1], [0, 1, 0], [[-0.5, -0.6], [-1.55, -0.6], [-1.55, -9.3]], 1.45, 0.8, { new: "Tube", color: BLACK });
  m.box([0, -9.4, -1.55], [3, 0.6, 3], { cut: "Tube" });
  return m;
}

/** Heater blower: drum with its axis along +x, motor on the front face, outlet toward -z. Origin at the middle of the back of the drum. */
export function heaterBlower() {
  const m = new Design(0.5);
  m.lathe([[0, 0], [4.0, 0], [4.3, 0.3], [4.3, 2.1], [4.5, 2.15], [4.5, 2.4], [4.3, 2.45], [4.3, 4.0], [3.9, 4.4], [2.1, 4.5], [2.0, 4.7], [0, 4.7]], [0, 0, 0], [1, 0, 0], { new: "Drum", color: BLACK });
  m.lathe([[0, 4.6], [1.45, 4.6], [1.5, 4.75], [1.5, 7.2], [1.3, 7.5], [0.45, 7.55], [0.4, 7.75], [0, 7.75]], [0, 0, 0], [1, 0, 0], { new: "Motor", color: 0x2a2a2c });
  for (const [i, [z, y]] of around(1.05, 3, 90).entries()) m.cyl([7.45, y, z], [1, 0, 0], 0.16, 0.14, { new: `Screw${i}`, color: STEEL });
  m.box([2.2, 1.9, -5.0], [3.9, 4.4, 5.4], { new: "Outlet", color: BLACK });
  m.fillet("Outlet", 0.4, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [2.2 + a * 1.95, 1.9 + b * 2.2, -5.0])));
  for (let i = 0; i < 6; i++) { // ribbed duct
    m.box([2.2, 1.9, -8.1 - i * 0.95], [4.5, 5.0, 0.5], { new: `Rib${i}`, color: BLACK });
    m.fillet(`Rib${i}`, 0.6, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [2.2 + a * 2.25, 1.9 + b * 2.5, -8.1 - i * 0.95])));
  }
  m.box([2.2, 1.9, -10.4], [4.0, 4.5, 6.0], { new: "Duct", color: BLACK });
  m.box([0.6, 1.9, -14.2], [7.4, 4.9, 2.6], { new: "Elbow", color: BLACK }); // into the firewall
  m.fillet("Elbow", 0.5, [4.3, 4.35, -14.2], [4.3, -0.55, -14.2], [0.6, 4.35, -15.5], [0.6, -0.55, -15.5]);
  return m;
}

/** Upper arm lying flat: the shaft along x through the origin, the ball joint `reach` outboard and `back` behind its middle. */
export const UPPER = { reach: 10.15, back: 1.15, eyes: 4.95 };
export function upperArm() {
  const m = new Design(0.45), D = UPPER.reach, sweep = (p: P2[]): P2[] => p.map(([x, z]) => [x - (UPPER.back * Math.max(0, z)) / D, z]);
  const half: P2[] = [[5.75, 0.2], [5.55, 2.4], [3.6, 6.4], [2.3, D - 1.2], [1.9, D + 1.25]];
  m.extrude("y", sweep([...half, ...[...half].reverse().map(([x, z]) => [-x, z] as P2)]), -0.85, 1.6, { new: "Arm", color: ARM });
  const open: P2[] = [[4.15, -0.5], [4.0, 1.9], [2.2, 5.0], [1.3, 6.0]];
  m.extrude("y", sweep([...open, ...[...open].reverse().map(([x, z]) => [-x, z] as P2)]), -1.2, 2.4, { cut: "Arm" });
  m.fillet("Arm", 0.22, ...sweep([[4.57, 4.4], [2.95, 7.7], [2.1, D], [-4.57, 4.4], [-2.95, 7.7], [-2.1, D]]).map(([x, z]): P3 => [x, 0.75, z]));
  m.shell("Arm", 0.17, [-UPPER.back * 0.9, -0.85, D - 1.5]); // pressed steel, open underneath
  for (const k of [-1, 1]) {
    m.cyl([k * UPPER.eyes - 0.8, 0, 0], [1, 0, 0], 1.2, 1.6, { new: `Eye${k}`, color: ARM });
    m.cyl([k * UPPER.eyes - 1, 0, 0], [1, 0, 0], 0.98, 2, { cut: `Eye${k}` });
  }
  return m;
}

/**
 * Lower arm lying flat: pivot line along x through the origin, abreast of the wheel center. The beam carries the spring and bolts to the
 * second crossmember; the long leg runs forward to the front one. The pivots are 20.7 in apart, from the frame drawing.
 */
export const LOWER = { reach: 17.8, rear: -3.9, front: 16.8, seat: 10.2 };
export function lowerArm() {
  const m = new Design(0.5), D = LOWER.reach;
  m.extrude("y", [[-5.1, 0.3], [-4.6, 5.5], [-3.6, 9.5], [-3.1, 12.8], [-1.9, D - 1.6], [-1.6, D + 1.4], [1.6, D + 1.4], [1.9, D - 1.6], [3.3, 13.0], [3.5, 9.5], [1.6, 6.6], [-1.6, 4.6], [-2.7, 0.3]], -2.0, 2.4, { new: "Beam", color: ARM });
  m.fillet("Beam", 0.25, [-4.85, 0.4, 2.9], [-4.1, 0.4, 7.5], [-3.35, 0.4, 11.15], [-2.5, 0.4, 14.5]);
  m.shell("Beam", 0.2, [0, -2.0, 11]);
  m.cyl([0, 0.9, LOWER.seat], [0, -1, 0], 1.15, 2, { cut: "Beam" }); // the shock goes in from below
  m.lathe([[2.72, 0.25], [3.15, 0.25], [3.2, 1.05], [2.98, 1.1], [2.85, 0.5], [2.72, 0.5]], [0, 0, LOWER.seat], [0, 1, 0], { new: "Seat", color: ARM });
  // Long leg to the front crossmember.
  const a: P2 = [1.2, 13.2], b: P2 = [LOWER.front - 0.2, 0.7], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], side = (p: P2, w: number): P2 => [p[0] + n[0] * w, p[1] + n[1] * w];
  m.extrude("y", [side(a, 1.25), side(b, 0.95), side(b, -0.95), side(a, -1.25)], -1.35, 1.9, { new: "Leg", color: ARM });
  m.fillet("Leg", 0.25, ...[1, -1].map((k): P3 => { const p = side([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], k * 1.1); return [p[0], 0.55, p[1]]; }));
  for (const x of [LOWER.rear, LOWER.front]) {
    m.cyl([x - 0.95, 0, 0], [1, 0, 0], 1.3, 1.9, { new: `Eye${x}`, color: ARM });
    m.cyl([x - 1.1, 0, 0], [1, 0, 0], 1.08, 2.2, { cut: `Eye${x}` });
  }
  return m;
}

/** Forged spindle around the wheel center: +z outboard, ball joint eyes at `low` and `high` as [height, outboard]. */
export const SPINDLE = { low: [-4.39, -4.2], high: [6.21, -5.52] } as const;
export function spindle() {
  const m = new Design(0.4), [ly, lz] = SPINDLE.low, [hy, hz] = SPINDLE.high;
  const lean: P3 = [0, Math.cos(0.1243), -Math.sin(0.1243)];
  // Upright, seen from the front as (z, y), bowed outboard of the ball joints.
  m.extrude("x", [[lz - 0.8, ly + 1.75], [lz + 0.6, ly + 1.65], [-2.75, -1.6], [-2.6, 0], [-2.75, 1.7], [-3.5, 3.6], [hz + 0.8, hy - 2.05], [hz - 0.5, hy - 2.2], [-4.6, 3.1], [-3.9, 1.4], [-3.85, -1.2], [-4.3, -1.9]], -0.7, 1.4, { new: "Upright", color: CAST });
  m.fillet("Upright", 0.25, [0.7, 0.85, -2.675], [0.7, -0.8, -2.675], [-0.7, 0.85, -2.675], [-0.7, -0.8, -2.675]);
  m.cyl([0, ly + 1.45, lz - 1.45 * 0.1243], lean, 0.95, 0.85, { new: "LowEye", color: CAST });
  m.cyl([0, hy - 2.3, hz + 2.3 * 0.1243], lean, 0.9, 0.85, { new: "HighEye", color: CAST });
  // Plate the brake bolts to.
  m.extrude("z", [...arc(1.35, 1.35, 0.55, 0, 90, 4), ...arc(-1.35, 1.35, 0.55, 90, 180, 4), ...arc(-1.35, -1.35, 0.55, 180, 270, 4), ...arc(1.35, -1.35, 0.55, 270, 360, 4)], -3.05, 0.45, { new: "Plate", color: CAST });
  for (const [x, y] of [[1.35, 1.35], [-1.35, 1.35], [-1.35, -1.35], [1.35, -1.35]]) m.cyl([x, y, -3.3], [0, 0, 1], 0.24, 1, { cut: "Plate" });
  m.lathe([[0, -3.3], [1.35, -3.3], [1.2, -2.5], [0.85, -2.2], [0, -2.2]], [0, 0, 0], [0, 0, 1], { new: "Root", color: CAST });
  return m;
}
export const chassis = { distributor, starter, oilPump, draftTube, heaterBlower, upperArm, lowerArm, spindle };
