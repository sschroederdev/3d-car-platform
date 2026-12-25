// SolidCraft versions of the parts bolted to the engine, the radiator tanks and the brakes. Frames are the ones in
// ../fuel-cooling.ts, ../electrical.ts and ../drivetrain-brakes.ts. Published sizes are named there. The shapes of the
// water pump and radiator were read off a photo of a 1954 Victoria engine bay (credit in public/models/README.md).
import { arc, Design, rect, type P2, type P3 } from "./sc";

const IRON = 0x4b4d50, CAST = 0x77797b, STEEL = 0xa9adb1, BLACK = 0x1c1c1e, BLOCK = 0xc08a2c, BRASS = 0xb8963f, GENERATOR = 0x202022;
const corners = (x: number, y: number, z: number, w: number, d: number): P3[] => [-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [x + (a * w) / 2, y, z + (b * d) / 2]));
const ringAt = (r: number, n: number, a0 = 0): P2[] => arc(0, 0, r, a0, a0 + 360 - 360 / n, n - 1);

/** Water pump casting on the front of the timing cover: round chamber, lug on top, inlet running down the left side. Engine frame. */
function waterPump() {
  const m = new Design(0.6), Y = 6.3, X = 12.1, o = { new: "Pump", color: BLOCK }, join = { join: "Pump" };
  m.lathe([[0, 0], [2.75, 0], [2.75, 0.55], [2.6, 0.75], [0, 0.75]], [X, Y, 0], [1, 0, 0], o);
  const lugs: P2[] = [[2.45, 8.35], [-2.45, 8.35], [3.2, 5.6], [2.1, 3.7], [-2.1, 3.7]];
  for (const [z, y] of lugs) {
    const l = Math.hypot(z, y - Y), w: P2 = [(-(y - Y) / l) * 0.47, (z / l) * 0.47];
    m.extrude("x", [[w[0], Y + w[1]], [z + w[0], y + w[1]], [z - w[0], y - w[1]], [-w[0], Y - w[1]]], X, 0.55, join);
    m.cyl([X, y, z], [1, 0, 0], 0.48, 0.62, join);
  }
  m.extrude("x", [[-1.25, 8.5], [1.25, 8.5], [0.62, 10.1], [-0.62, 10.1]], X, 0.95, join); // lug that carries the bypass and heater fittings
  m.lathe([[0, 0.5], [2.35, 0.5], [2.2, 1.0], [1.15, 1.65], [0.98, 2.1], [0, 2.1]], [X, Y, 0], [1, 0, 0], join);
  m.pipe([X + 0.95, 0, 0], [0, 0, -1], [0, 1, 0], [[0.4, Y - 1.2], [2.75, 4.5], [3.3, 1.3]], 1.9, 1.6, { new: "Leg", color: BLOCK });
  m.cyl([X + 0.95, 1.2, -3.32], [0.0, 1, 0.17], 0.75, 0.9, { cut: "Leg" });
  m.cyl([X + 0.95, 4.35, -2.4], [0, 0, -1], 0.62, 1.35, { new: "Boss", color: BLOCK });
  m.extrude("z", arc(X + 0.95, 4.35, 0.42, 0, 300, 5), -4.05, 0.32, { new: "Plug", color: BLOCK });
  m.box([X - 0.12, 9.45, 0], [0.3, 1.0, 1.9], { new: "Bypass", color: BLOCK });
  m.fillet("Bypass", 0.3, [X - 0.12, 9.95, 0.95], [X - 0.12, 9.95, -0.95], [X - 0.12, 8.95, 0.95], [X - 0.12, 8.95, -0.95]);
  for (const [z, y] of lugs) m.extrude("x", arc(z, y, 0.32, 0, 300, 5), X + 0.62, 0.26, { new: `Bolt${z}_${y}`, color: STEEL });
  return m;
}

/** Upper and lower radiator tanks. Origin below the cap at the bottom of the upper tank, x through the core. */
function radiatorTanks() {
  const m = new Design(0.6), H = 4.15, R = 2.2, top = (g: number): P2[] => [[R + g, 0], ...arc(0, H - R, R + g, 0, 180, 20), [-R - g, 0]]; // (x, y)
  m.cyl([0, H - R, -12], [0, 0, 1], R, 24, { new: "Top", color: BLACK });
  m.box([0, (H - R) / 2, 0], [2 * R, H - R, 24], { join: "Top" });
  m.fillet("Top", 1.0, ...[12, -12].map((z): P3 => [R * Math.SQRT1_2, H - R + R * Math.SQRT1_2, z]));
  for (const z of [-7.4, -2.5, 4.0, 8.3]) m.extrude("z", top(0.07), z - 0.2, 0.4, { new: `Band${z}`, color: BLACK });
  m.box([0, -0.02, 0], [5.0, 0.2, 25], { new: "Seam", color: BLACK });
  m.cyl([0.3, H - 0.4, 1.5], [0, 1, 0], 1.0, 0.75, { new: "Filler", color: BLACK });
  m.cyl([-1.2, 2.0, 1.5], [-1, 0, 0], 0.75, 1.9, { new: "UpperNeck", color: BLACK });
  m.cyl([-3.2, 2.0, 1.5], [1, 0, 0], 0.66, 1.2, { cut: "UpperNeck" });
  const low = -17.6;
  m.extrude("z", [[-1.8, low], [1.8, low], [1.8, low - 2.5], [-1.8, low - 2.5]], -12, 24, { new: "Bottom", color: BLACK });
  m.fillet("Bottom", 0.7, [0, low - 2.5, 12], [0, low - 2.5, -12], [1.8, low - 2.5, 0], [-1.8, low - 2.5, 0]);
  m.box([0, low, 0], [4.2, 0.2, 25], { new: "LowerSeam", color: BLACK });
  m.cyl([-1.0, low - 1.25, -8.6], [-1, 0, 0], 0.75, 2.0, { new: "LowerNeck", color: BLACK });
  m.cyl([-3.1, low - 1.25, -8.6], [1, 0, 0], 0.66, 1.2, { cut: "LowerNeck" });
  m.cyl([-1.5, low - 1.6, 8], [-1, 0, 0], 0.22, 0.9, { new: "Drain", color: BRASS });
  // Side channels, with the holes that bolt them to the support.
  for (const s of [-1, 1]) {
    const side = `Side${s}`;
    m.extrude("y", [[-1.6, s * 12.0], [1.6, s * 12.0], [1.6, s * 13.2], [1.45, s * 13.2], [1.45, s * 12.15], [-1.45, s * 12.15], [-1.45, s * 13.2], [-1.6, s * 13.2]], low, -low, { new: side, color: BLACK });
    for (const y of [-2, -9, -16]) m.cyl([1.8, y, s * 12.75], [-1, 0, 0], 0.17, 0.5, { cut: side });
  }
  return m;
}

/** Generator without its pulley, fan and shaft. Origin on the drive end face, body to the rear. */
function generator() {
  const m = new Design(0.6), o = (name: string) => ({ new: name, color: GENERATOR }), L = 8.7;
  m.cyl([-1.05, 0, 0], [-1, 0, 0], 2.15, 6.2, o("Frame"));
  m.lathe([[0.36, 0], [0.8, 0.12], [1.0, 0], [1.9, 0], [2.2, -0.3], [2.2, -1.1], [0.36, -1.1]], [0, 0, 0], [1, 0, 0], o("DriveEnd"));
  for (const [z, y] of ringAt(1.45, 6, 30)) m.cyl([0.2, y, z], [-1, 0, 0], 0.3, 0.8, { cut: "DriveEnd" });
  m.lathe([[0, -7.2], [2.18, -7.2], [2.18, -8.35], [1.85, -L], [0.8, -L], [0.7, -L - 0.2], [0, -L - 0.2]], [0, 0, 0], [1, 0, 0], o("RearEnd"));
  m.cyl([-5.55, 0, 0], [-1, 0, 0], 2.22, 1.55, o("Band")); // cover over the brushes
  m.box([-6.3, 2.3, 0], [0.5, 0.35, 0.8], { new: "Clamp", color: STEEL });
  for (const k of [0, 1]) {
    const x = -0.45 - k * 7.5, ear = `Ear${k}`;
    m.extrude("x", [[-0.62, -1.9], [0.62, -1.9], [0.5, -2.95], ...arc(0, -2.95, 0.5, -20, -160, 8), [-0.5, -2.95]], x - 0.25, 0.5, { new: ear, color: GENERATOR });
    m.cyl([x - 0.4, -2.95, 0], [1, 0, 0], 0.2, 0.8, { cut: ear });
  }
  m.extrude("x", [[-0.4, 1.9], [0.4, 1.9], [0.32, 2.9], [-0.32, 2.9]], -0.65, 0.4, o("TopEar"));
  m.cyl([-0.8, 2.6, 0], [1, 0, 0], 0.17, 0.7, { cut: "TopEar" });
  for (const [x, a] of [[-3.0, 0], [-3.0, 180]]) m.cyl([x, 2.1 * Math.sin((a * Math.PI) / 180), 2.1 * Math.cos((a * Math.PI) / 180)], [0, Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)], 0.36, 0.14, { new: `PoleScrew${a}`, color: STEEL });
  for (const [z, y] of ringAt(1.65, 2)) { m.cyl([-L + 0.1, y, z], [-1, 0, 0], 0.2, 0.22, { new: `Through${z > 0 ? 1 : 0}`, color: STEEL }); }
  for (const z of [-0.55, 0.55]) m.cyl([-7.7, 2.0, z], [0, 1, 0], 0.13, 0.75, { new: `Terminal${z}`, color: BRASS });
  return m;
}

/** Brake drum, 10 in inside. Origin at the wheel center plane, +z away from the car. */
const drum = (w: number) => () => {
  const m = new Design(0.6), R = 5, f = 0.55;
  m.lathe([[R, f - 0.2], [R, f - 0.15 - w], [R + 0.16, f - 0.27 - w], [R + 0.5, f - 0.27 - w], [R + 0.5, f + 0.05 - w], [R + 0.36, f + 0.05 - w], [R + 0.36, f - 0.4], [R + 0.2, f - 0.12], [R, f - 0.12]], [0, 0, 0], [0, 0, 1], { new: "Ring", color: IRON });
  m.lathe([[1.42, f - 0.27], [3.2, f - 0.27], [3.45, f - 0.2], [R + 0.05, f - 0.2], [R + 0.05, f - 0.02], [3.4, f - 0.08], [3.15, f - 0.15], [1.42, f - 0.15]], [0, 0, 0], [0, 0, 1], { new: "Disc", color: 0x55585a });
  for (const [x, y] of ringAt(2.25, 5)) m.cyl([x, y, f + 0.1], [0, 0, -1], 0.27, 0.5, { cut: "Disc" });
  m.cyl([0, 4.1, f + 0.2], [0, 0, -1], 0.3, 0.6, { cut: "Disc" });
  return m;
};

/** Front backing plate. Same frame as the drum. */
function backingPlate() {
  const m = new Design(0.8), P = -2.75, cut = { cut: "Plate" };
  m.lathe([[1.6, -0.36], [2.55, -0.36], [2.85, -0.08], [5.72, -0.08], [5.72, 0.28], [5.86, 0.28], [5.86, -0.2], [2.9, -0.2], [2.6, -0.48], [1.6, -0.48]], [0, 0, P], [0, 0, 1], { new: "Plate", color: BLACK });
  for (const a of [45, 135, 225, 315]) { const [[x, y]] = arc(0, 0, 2.2, a, a, 1); m.cyl([x, y, P], [0, 0, -1], 0.2, 0.8, cut); }
  m.box([0, -4.55, P], [1.0, 0.45, 1.0], cut); // slot for the adjusting tool
  for (const a of [35, 145, 180, 215, 325, 0]) { const [[x, y]] = arc(0, 0, 4.55, a, a, 1); m.cyl([x, y, P - 0.12], [0, 0, 1], 0.36, 0.3, { new: `Ledge${a}`, color: BLACK }); }
  m.extrude("z", [...arc(0.95, 3.05, 0.5, -90, 90, 8), ...arc(-0.95, 3.05, 0.5, 90, 270, 8)], P - 0.15, 0.2, { new: "Pad", color: BLACK });
  return m;
}

/** Front wheel cylinder, 1.125 in bore. Origin on the bore. */
function wheelCylinder() {
  const m = new Design(), join = { join: "Cylinder" };
  m.lathe([[0.5625, -1.05], [0.82, -1.05], [0.82, -0.8], [0.74, -0.72], [0.74, 0.72], [0.82, 0.8], [0.82, 1.05], [0.5625, 1.05]], [0, 0, 0], [1, 0, 0], { new: "Cylinder", color: CAST });
  m.box([0, 0, -0.95], [1.9, 1.05, 0.66], { new: "Pad", color: CAST });
  m.fillet("Pad", 0.3, [0.95, 0.525, -0.95], [-0.95, 0.525, -0.95], [0.95, -0.525, -0.95], [-0.95, -0.525, -0.95]);
  m.cyl([0.35, 0.55, -0.2], [0, 0.85, -0.5], 0.24, 0.45, join);
  m.cyl([0.35, 0.9, -0.4], [0, 0.85, -0.5], 0.13, 0.55, { new: "Bleeder", color: STEEL });
  return m;
}

/** Master cylinder, 1.00 in bore, reservoir cast on top. Origin on the bore at the firewall flange, +x to the front. */
function masterCylinder() {
  const m = new Design(0.6), c = (name: string) => ({ new: name, color: CAST });
  m.lathe([[0, 0], [0.86, 0], [0.86, 6.0], [0.62, 6.45], [0, 6.45]], [0, 0, 0], [1, 0, 0], c("Barrel"));
  m.cyl([-0.1, 0, 0], [1, 0, 0], 0.5, 5.9, { cut: "Barrel" });
  m.extrude("y", rect(4.6, 2.9, 3.2, 0), 0.5, 2.15, c("Reservoir"));
  m.fillet("Reservoir", 0.8, ...corners(3.2, 1.5, 0, 4.6, 2.9));
  m.fillet("Reservoir", 0.3, [3.2, 2.65, 1.45]);
  m.cyl([3.2, 2.5, 0], [0, 1, 0], 1.0, 0.32, c("Collar"));
  m.lathe([[0, 2.82], [0.95, 2.82], [0.95, 3.05], [0.8, 3.12], [0, 3.12]], [3.2, 0, 0], [0, 1, 0], { new: "Cap", color: STEEL });
  m.extrude("y", arc(3.2, 0, 0.6, 0, 300, 5), 3.1, 0.35, { new: "CapHex", color: STEEL });
  m.extrude("x", [...arc(1.7, 0, 0.55, -90, 90, 8), [0.6, 1.05], [-0.6, 1.05], ...arc(-1.7, 0, 0.55, 90, 270, 8), [-0.6, -1.05], [0.6, -1.05]], -0.1, 0.42, c("Flange"));
  m.cyl([-0.3, 0, 0], [1, 0, 0], 0.5, 1.0, { cut: "Flange" });
  for (const z of [-1.7, 1.7]) m.extrude("x", arc(z, 0, 0.33, 0, 300, 5), 0.32, 0.3, { new: `Nut${z}`, color: STEEL });
  m.cyl([5.4, 0, 0], [0, -1, 0], 0.42, 1.15, c("Outlet"));
  m.box([5.4, -1.3, 0], [0.7, 0.4, 0.7], { new: "Fitting", color: BRASS });
  return m;
}

export const accessories = { waterPump, radiatorTanks, generator, drumFront: drum(2.55), drumRear: drum(2.05), backingPlate, wheelCylinder, masterCylinder };
