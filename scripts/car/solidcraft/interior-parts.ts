// SolidCraft designs for the cabin: instrument panel, controls, seat frames and hardware. See engine-parts.ts for the pattern.
// Shapes were read off photos of two 1954 Crestline Victorias (credits in public/models/README.md). Every size here is an estimate.
// Panel parts: x = 0 is the face of the instrument panel, the driver is at -x, and the origin is the middle of the part.
// Door parts: drawn for the right-hand door, z = 0 is the door panel and the cabin is at -z.
import { COLUMN, INTERIOR } from "../colors";
import { arc, Design, mm, type P2, type P3 } from "./sc";

/** A darker tone of the cabin color, for cloth, vinyl and carpet: k = 1 is the paint itself. */
export const tone = (k: number) => [16, 8, 0].reduce((c, s) => c | (Math.round(((INTERIOR >> s) & 255) * k) << s), 0);

const BLACK = 0x141416, DIAL = 0x10151a, CHROME = 0xe4e6e8, STEEL = 0xa9adb1, RUBBER = 0x1b1b1d, TRIM = tone(0.68), RED = 0xb01818, WHITE = 0xf2efe6, SILVER = 0xc4c9cc;
type Op = Parameters<Design["cyl"]>[4];
const IN: P3 = [-1, 0, 0]; // out of the panel, toward the driver

/** Outline turned half way round an axis along x, from the left side over the top to the right. Profile as [radius, x]. */
function arch(m: Design, name: string, profile: P2[], o: Op) {
  m.run("sketch.create", { plane: { origin: [0, 0, 0], x_dir: [0, 0, 1], y_dir: [1, 0, 0] }, name });
  m.run("sketch.line", { points: profile.map(([r, x]) => [mm(r), mm(x)]), closed: true });
  m.run("sketch.finish");
  m.run("solid.revolve", { sketch: name, axis: { origin: [0, 0, 0], dir: [1, 0, 0] }, angle: 180, direction: "symmetric", ...("new" in o ? { operation: "new", body_name: o.new } : "join" in o ? { operation: "join", targets: [o.join] } : { operation: "cut", targets: [o.cut] }) });
  if ("new" in o) (m as unknown as { note(o: Op): void }).note(o);
}
/** Flat plate on the panel with rounded corners and a rounded front edge. w along z, h along y. */
function plate(m: Design, c: P3, [w, h, t]: P3, r: number, edge: number, o: { new: string; color: number }) {
  m.box([c[0] - t / 2, c[1], c[2]], [t, h, w], o);
  m.fillet(o.new, r, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [c[0] - t / 2, c[1] + (a * h) / 2, c[2] + (b * w) / 2])));
  if (edge) m.fillet(o.new, edge, [c[0] - t, c[1] + h / 2, c[2]]);
}
/** Window cut through a plate, with a dark face behind it. */
function window(m: Design, plateName: string, [y, z]: P2, [w, h]: P2, depth: number, back: { new: string; color: number }) {
  m.box([-1, y, z], [4, h, w], { cut: plateName });
  m.box([-depth, y, z], [0.06, h + 0.04, w + 0.04], back);
}

/** Half-round hood over the speedometer with the clear window behind its rim, and the ledge below with its two round ends. Origin in the middle of the dial's lower edge. */
function speedometerHood() {
  const m = new Design(0.18);
  arch(m, "rim", [[4.5, 0.7], [4.5, -0.75], [4.58, -0.95], [4.75, -1.05], [4.92, -1.0], [5.08, -0.8], [5.15, -0.4], [5.12, 0.9], [4.8, 0.9], [4.8, 0.7]], { new: "Rim", color: INTERIOR });
  arch(m, "rear", [[4.55, 2.5], [5.1, 2.5], [5.0, 4.2], [4.72, 6.2], [4.3, 8.2], [3.9, 9.4], [3.6, 9.4]], { new: "Rear", color: INTERIOR });
  for (const k of [-1, 1]) {
    const name = `Cheek${k}`;
    arch(m, `cheek${k + 1}`, [[4.6, 0.8], [5.12, 0.8], [5.1, 2.6], [4.6, 2.6]], { new: name, color: INTERIOR });
    m.box([1.7, 2, -k * 3], [2.4, 8, 6], { cut: name }); // one body per side
    m.box([1.7, 4.2, 0], [2.4, 3.0, 12], { cut: name }); // the clear part starts above this line
  }
  arch(m, "dial", [[0, 0.5], [4.6, 0.5], [4.6, 0.62], [0, 0.62]], { new: "Dial", color: DIAL });
  // Ledge, with a round socket at each end and the beam indicator in the middle.
  m.cyl([-0.35, -0.45, -5.6], [0, 0, 1], 0.6, 11.2, { new: "Ledge", color: INTERIOR });
  m.box([0.35, -0.42, 0], [1.5, 0.84, 11.0], { join: "Ledge" });
  const socket: P2[] = [[0.46, -0.2], [0.62, -0.15], [0.74, 0.1], [0.82, 0.8], [0.86, 2.4], [0, 2.4], [0, 0.7], [0.46, 0.7]];
  for (const k of [-1, 1]) {
    m.lathe(socket, [-1.75, -0.4, k * 5.6], [1, 0, 0], { new: `Socket${k}`, color: INTERIOR });
    m.lathe([[0, 0.35], [0.46, 0.35], [0.46, 0.75], [0, 0.75]], [-1.75, -0.4, k * 5.6], [1, 0, 0], { new: `Hole${k}`, color: BLACK });
  }
  m.lathe([[0.2, 0], [0.32, 0.05], [0.4, 0.3], [0.42, 0.9], [0, 0.9], [0, 0.25], [0.2, 0.25]], [-1.3, -0.42, 0], [1, 0, 0], { new: "Beam", color: INTERIOR });
  m.cyl([-1.12, -0.42, 0], [1, 0, 0], 0.2, 0.15, { new: "BeamLens", color: 0x7a1414 });
  // Cover of the odometer, standing out of the dial.
  m.box([0.2, 0.85, 0], [0.75, 0.72, 2.3], { new: "Odometer", color: 0x1d2328 });
  m.fillet("Odometer", 0.25, [-0.175, 1.21, 0], [0.2, 1.21, 1.15], [0.2, 1.21, -1.15]);
  return m;
}

/** Panel knob: lettered skirt, waist, round black grip and a chrome button. */
function panelKnob() {
  const m = new Design(0.12);
  m.lathe([[0, 0], [0.8, 0], [0.78, 0.08], [0.5, 0.2], [0, 0.2]], [0, 0, 0], IN, { new: "Skirt", color: BLACK });
  m.lathe([[0, 0.2], [0.3, 0.2], [0.3, 0.46], [0, 0.46]], [0, 0, 0], IN, { new: "Neck", color: CHROME });
  m.lathe([[0, 0.44], [0.4, 0.46], [0.5, 0.6], [0.52, 0.82], [0.45, 1.02], [0.3, 1.12], [0, 1.12]], [0, 0, 0], IN, { new: "Grip", color: BLACK });
  m.lathe([[0, 1.08], [0.24, 1.1], [0.2, 1.2], [0.1, 1.25], [0, 1.26]], [0, 0, 0], IN, { new: "Button", color: CHROME });
  return m;
}

/** Radio knob: a ribbed ring behind, and a grip with three lobes. */
function radioKnob() {
  const m = new Design(0.12), teeth = Array.from({ length: 72 }, (_, i): P2 => { const a = (i / 72) * 2 * Math.PI, r = i % 3 ? 0.84 : 0.77; return [r * Math.cos(a), r * Math.sin(a)]; });
  m.extrude("x", teeth, -0.24, 0.24, { new: "Ring", color: SILVER });
  m.lathe([[0, 0.24], [0.66, 0.24], [0.6, 0.36], [0, 0.36]], [0, 0, 0], IN, { new: "Skirt", color: BLACK });
  m.lathe([[0, 0.36], [0.5, 0.36], [0.5, 0.9], [0.4, 1.02], [0, 1.02]], [0, 0, 0], IN, { new: "Grip", color: BLACK });
  for (const a of [90, 210, 330]) { const t = (a * Math.PI) / 180; m.cyl([-0.36, 0.47 * Math.sin(t), 0.47 * Math.cos(t)], IN, 0.15, 0.55, { join: "Grip" }); }
  m.lathe([[0, 1.0], [0.26, 1.02], [0.2, 1.12], [0, 1.16]], [0, 0, 0], IN, { new: "Button", color: CHROME });
  return m;
}

/** Fuel and temperature gauges in one chrome frame, with the oil and charge lamps between them. */
function gaugeCluster() {
  const m = new Design(0.15), o = { new: "Frame", color: CHROME };
  plate(m, [0, 0, 0], [6.8, 1.25, 0.3], 0.22, 0.1, o);
  for (const k of [-1, 1]) {
    window(m, "Frame", [0, k * 2.15], [2.05, 0.82], 0.08, { new: `Face${k}`, color: DIAL });
    m.cyl([0.2, 0, k * 0.5], IN, 0.29, 1, { cut: "Frame" });
    m.lathe([[0, 0.05], [0.29, 0.05], [0.27, 0.2], [0, 0.22]], [0, 0, k * 0.5], IN, { new: `Lamp${k}`, color: 0x4a1012 });
    m.box([-0.13, -0.02, k * 2.15 - 0.25], [0.04, 0.7, 0.07], { new: `Needle${k}`, color: RED });
  }
  return m;
}

/** Radio: tuning dial above, six buttons in a dark bar below. */
function radio() {
  const m = new Design(0.15);
  plate(m, [0, 0, 0], [5.35, 2.1, 0.34], 0.16, 0.1, { new: "Frame", color: CHROME });
  window(m, "Frame", [0.5, 0], [4.95, 0.78], 0.1, { new: "Scale", color: DIAL });
  window(m, "Frame", [-0.5, 0], [4.95, 0.82], 0.16, { new: "Bar", color: BLACK });
  m.box([-0.15, 0.5, 0.55], [0.05, 0.74, 0.07], { new: "Pointer", color: RED });
  for (let i = 0; i < 6; i++) m.lathe([[0, 0.14], [0.24, 0.14], [0.24, 0.5], [0.16, 0.6], [0, 0.63]], [0, -0.5, -2.1 + i * 0.84], IN, { new: `Button${i}`, color: CHROME });
  return m;
}

/** Electric clock with its setting knob. */
function clock() {
  const m = new Design(0.14);
  plate(m, [0, 0, 0], [2.8, 2.05, 0.34], 0.16, 0.1, { new: "Frame", color: CHROME });
  window(m, "Frame", [0, 0], [2.45, 1.72], 0.08, { new: "Face", color: DIAL });
  m.box([-0.13, 0, 0], [0.04, 1.02, 1.4], { new: "Center", color: SILVER });
  const hand = (n: string, a: number, l: number, x: number) => { const t = (a * Math.PI) / 180, d: P2 = [Math.sin(t), Math.cos(t)], s: P2 = [d[1] * 0.04, -d[0] * 0.04]; m.extrude("x", [[s[0], s[1]], [d[0] * l, d[1] * l], [-s[0], -s[1]]], x, 0.03, { new: n, color: RED }); };
  hand("Hour", 10, 0.5, -0.19); hand("Minute", 152, 0.72, -0.23);
  m.cyl([-0.12, 0, 0], IN, 0.07, 0.16, { new: "Post", color: RED });
  m.lathe([[0, 0.1], [0.06, 0.1], [0.06, 0.4], [0.16, 0.42], [0.16, 0.55], [0, 0.58]], [0, -0.82, 0.32], IN, { new: "Set", color: CHROME });
  return m;
}

/** Heater control: chrome frame that narrows downward, dark lettered face, two levers and the name bar. */
function heaterControl() {
  const m = new Design(0.15), outline = (g: number): P2[] => [[-2.5 + g, 1.05 - g], [2.5 - g, 1.05 - g], [2.22 - g * 0.8, -1.05 + g], [-2.22 + g * 0.8, -1.05 + g]];
  m.extrude("x", outline(0), -0.3, 0.6, { new: "Frame", color: CHROME });
  m.extrude("x", outline(0.14), -0.4, 0.3, { cut: "Frame" });
  m.extrude("x", outline(0.14), -0.14, 0.1, { new: "Well", color: BLACK });
  m.box([-0.2, 0.28, 0], [0.16, 0.92, 3.5], { new: "Face", color: 0x22262a });
  for (const y of [0.83, -0.28]) m.box([-0.24, y, 0], [0.2, 0.09, 4.1], { new: `Rail${y}`, color: CHROME });
  m.extrude("x", [[-2.2, -0.5], [2.2, -0.5], [2.08, -0.93], [-2.08, -0.93]], -0.36, 0.3, { new: "Name", color: CHROME });
  for (const [n, y, z] of [["A", 0.42, 0.42], ["B", -0.62, -0.92]] as const) {
    m.box([-0.62, y, z], [0.8, 0.95, 0.4], { new: `Lever${n}`, color: BLACK });
    m.fillet(`Lever${n}`, 0.12, [-1.02, y + 0.475, z], [-1.02, y - 0.475, z]);
  }
  return m;
}

/** Ash tray door under the radio. It follows the panel as it curls under. */
function ashTrayDoor() {
  const m = new Design(0.15);
  const out: P2[] = [[-0.14, 1.05], [-0.16, 0.3], [-0.02, -0.4], [0.35, -0.95], [0.95, -1.25]], inner: P2[] = [[1.05, -1.1], [0.5, -0.8], [0.18, -0.3], [0.1, 0.3], [0.1, 1.05]];
  m.extrude("z", [...out, ...inner], -3.05, 6.1, { new: "Door", color: INTERIOR });
  for (const k of [-1, 1]) m.extrude("x", [[k * 3.06, 1.1], [k * 3.3, 1.1], [k * 3.3, -1.4], [k * 2.72, -1.4]], -1, 3, { cut: "Door" });
  return m;
}

/** Lock button of the glove box: chrome ring, dark barrel, key slot. */
function gloveLock() {
  const m = new Design(0.12);
  m.lathe([[0.24, 0], [0.5, 0], [0.48, 0.1], [0.38, 0.17], [0.28, 0.14], [0.24, 0.05]], [0, 0, 0], IN, { new: "Ring", color: CHROME });
  m.cyl([0, 0, 0], IN, 0.25, 0.08, { new: "Barrel", color: 0x55595d });
  m.box([-0.09, 0, 0], [0.03, 0.26, 0.06], { new: "Slot", color: BLACK });
  return m;
}

/** Ignition switch from the driver's side: domed black bezel in a bright ring, and the key barrel. */
function ignitionBezel() {
  const m = new Design(0.12);
  m.lathe([[0.82, -0.05], [0.98, -0.05], [0.98, 0.12], [0.9, 0.2], [0.82, 0.2]], [0, 0, 0], IN, { new: "Ring", color: CHROME });
  m.lathe([[0.4, 0], [0.84, 0], [0.82, 0.22], [0.5, 0.4], [0.4, 0.4]], [0, 0, 0], IN, { new: "Bezel", color: BLACK });
  m.lathe([[0, 0], [0.4, 0], [0.4, 0.5], [0.32, 0.56], [0, 0.56]], [0, 0, 0], IN, { new: "Barrel", color: CHROME });
  m.box([-0.56, 0, 0], [0.04, 0.44, 0.1], { new: "Slot", color: BLACK });
  return m;
}

/** Speaker grille pressed into the top of the panel: a frame with a row of slots. y = 0 is the panel. */
function speakerGrille() {
  const m = new Design(0.18), plan: P2[] = [[-1.9, -6.55], [-1.75, -6.75], [1.4, -5.9], [1.85, -5.5], [1.85, 5.5], [1.4, 5.9], [-1.75, 6.75], [-1.9, 6.55]], inner = plan.map(([x, z]): P2 => [x * 0.88, z * 0.965]);
  m.extrude("y", plan, -0.1, 0.2, { new: "Frame", color: INTERIOR });
  m.extrude("y", inner, -0.2, 0.6, { cut: "Frame" });
  m.extrude("y", inner, -0.14, 0.08, { new: "Dark", color: 0x3a3833 });
  const n = 46;
  for (let i = 0; i < n; i++) { const z = -5.95 + (11.9 * (i + 0.5)) / n, front = 1.62 - Math.max(0, Math.abs(z) - 5.3) * 2.2; m.box([(front - 1.66) / 2, 0.01, z], [front + 1.66, 0.12, 0.15], { new: `Bar${i}`, color: INTERIOR }); }
  return m;
}

/** Steering wheel, drawn level around its hub: +x is the top of the wheel, y runs up the column. 18 in across, two flat spokes. */
function steeringWheel() {
  const m = new Design(0.22), CR = 0xefe6cf;
  m.run("solid.torus", { center: [0, 0, mm(-0.35)], major: mm(8.57), minor: mm(0.43), operation: "new", body_name: "Rim" });
  (m as unknown as { note(o: Op): void }).note({ new: "Rim", color: CR });
  m.lathe([[0.45, -2.5], [1.95, -2.5], [2.3, -2.2], [2.42, -1.5], [2.38, -0.5], [2.1, -0.1], [0.45, -0.1]], [0, 0, 0], [0, 1, 0], { new: "Hub", color: CR });
  for (const k of [-1, 1]) {
    const n = `Spoke${k}`;
    m.extrude("y", [[0.95, k * 1.6], [0.62, k * 8.5], [-0.62, k * 8.5], [-0.95, k * 1.6]], -0.75, 0.62, { new: n, color: CR });
    m.fillet(n, 0.2, [0.785, -0.13, k * 5.05], [-0.785, -0.13, k * 5.05], [0.785, -0.75, k * 5.05], [-0.785, -0.75, k * 5.05]);
  }
  return m;
}

/** Steering column jacket with its bowl under the wheel, the clamp to the panel, the shift lever on the right and the turn signal lever on the left.
 * Same frame as the wheel: y runs up the column and the hub is at 0. It ends at the steering box, 37 in down. */
function steeringColumn() {
  const m = new Design(0.15), low = -37.0;
  m.lathe([[0.86, low], [0.95, low], [0.95, -5.6], [1.2, -5.2], [1.75, -4.6], [2.35, -3.5], [2.55, -2.75], [2.55, -2.6], [2.4, -2.6], [2.2, -3.3], [1.6, -4.4], [1.1, -5.1], [0.86, -5.6]], [0, 0, 0], [0, 1, 0], { new: "Jacket", color: COLUMN });
  m.lathe([[0.95, -35.6], [1.25, -35.5], [1.25, -34.4], [0.95, -34.3]], [0, 0, 0], [0, 1, 0], { new: "LowerCollar", color: COLUMN });
  m.lathe([[0.95, -7.6], [1.15, -7.5], [1.15, -6.2], [0.95, -6.1]], [0, 0, 0], [0, 1, 0], { new: "ShiftCollar", color: COLUMN });
  // Clamp where the jacket passes under the instrument panel.
  m.lathe([[0.95, -14.3], [1.3, -14.3], [1.3, -12.9], [0.95, -12.9]], [0, 0, 0], [0, 1, 0], { new: "Clamp", color: 0x232427 });
  for (const k of [-1, 1]) m.box([0.3, -13.6, k * 1.55], [1.0, 1.2, 0.9], { join: "Clamp" });
  // Shift lever: boss on the bowl, thin rod, long tapered grip.
  m.cyl([0.25, -4.5, 1.2], [0.08, 0.05, 1], 0.42, 1.5, { new: "ShiftBoss", color: COLUMN });
  const A: P3 = [0.37, -4.42, 2.7], D: P3 = [0.09, 0.13, 1];
  m.lathe([[0, 0], [0.19, 0], [0.16, 5.2], [0.27, 5.5], [0.36, 6.6], [0.34, 8.0], [0.2, 8.5], [0, 8.6]], A, D, { new: "ShiftLever", color: COLUMN });
  // Turn signal lever, shorter, with a small knob.
  m.cyl([0.1, -3.9, -1.5], [0, 0.04, -1], 0.3, 1.1, { new: "SignalBoss", color: COLUMN });
  m.lathe([[0, 0], [0.12, 0], [0.11, 2.2], [0.2, 2.35], [0.28, 2.9], [0.22, 3.3], [0, 3.42]], [0.1, -3.86, -2.6], [0.02, 0.1, -1], { new: "SignalLever", color: COLUMN });
  return m;
}

/** Chrome on the steering wheel: the bell over the hub, a bar on each spoke and the half ring that sounds the horn. Same frame as the wheel. */
function hornRing() {
  const m = new Design(0.15), chrome = (n: string) => ({ new: n, color: CHROME });
  m.lathe([[1.45, -0.12], [2.2, -0.12], [2.32, 0.1], [2.25, 0.5], [2.0, 0.82], [1.7, 0.95], [1.5, 0.92], [1.42, 0.7]], [0, 0, 0], [0, 1, 0], chrome("Bell"));
  m.lathe([[0, 0.45], [1.45, 0.45], [1.42, 0.72], [1.0, 0.86], [0, 0.92]], [0, 0, 0], [0, 1, 0], { new: "Medallion", color: 0xbfc3c2 });
  for (const k of [-1, 1]) {
    const n = `Bar${k}`;
    m.extrude("y", [[0.52, k * 2.0], [0.36, k * 5.75], [-0.36, k * 5.75], [-0.52, k * 2.0]], -0.16, 0.42, chrome(n));
    m.fillet(n, 0.14, [0.44, 0.26, k * 3.875], [-0.44, 0.26, k * 3.875]);
  }
  // Half ring below the hub, from one bar to the other.
  m.run("sketch.create", { plane: { origin: [0, 0, mm(0.12)], x_dir: [1, 0, 0], y_dir: [0, -1, 0] }, name: "half" });
  m.run("sketch.arc.three_point", { start: [mm(-0.1), mm(-5.55)], through: [mm(-5.75), 0], end: [mm(-0.1), mm(5.55)] });
  m.run("sketch.finish");
  m.run("solid.pipe", { path_sketch: "half", path: ["a1"], diameter: mm(0.36), operation: "new", body_name: "Ring" });
  (m as unknown as { note(o: Op): void }).note(chrome("Ring"));
  // Ford crest: a small shield in three colors.
  m.extrude("y", [[0.55, -0.5], [-0.15, -0.5], [-0.6, 0], [-0.15, 0.5], [0.55, 0.5]], 0.9, 0.07, { new: "Crest", color: 0x1c3f8c });
  m.extrude("y", [[0.05, -0.5], [-0.15, -0.5], [-0.6, 0], [-0.15, 0.5], [0.05, 0.5]], 0.93, 0.07, { new: "Crest2", color: RED });
  m.box([0.05, 0.96, 0], [0.16, 0.1, 0.98], { new: "Crest3", color: WHITE });
  return m;
}

/** Frame under the front seat, 56 in wide: painted skirt with three pressed grooves at each end and the name plate. Origin at the floor under the middle of the cushion. */
function seatBase() {
  const m = new Design(0.3), side: P2[] = [[-9.6, 1.2], [8.2, 1.2], [9.3, 2.0], [9.7, 4.6], [9.3, 6.3], [-10.2, 6.3], [-10.4, 3.0]];
  for (const k of [-1, 1]) { // one half each side of the hump over the transmission
    const name = `Skirt${k}`, from = (a: number, b: number): [number, number] => [Math.min(a * k, b * k), b - a];
    m.extrude("z", side, ...from(7.2, 28), { new: name, color: INTERIOR });
    m.extrude("z", side.map(([x, y]): P2 => [x * 0.93, y - (y < 3 ? 0.6 : -0.4)]), ...from(7, 26.8), { cut: name }); // open underneath, to the seat tracks
    m.extrude("x", [[k * 7, -0.5], [k * 10.6, -0.5], [k * 7.4, 6.8], [k * 7, 6.8]], -12, 24, { cut: name });
    for (const [i, y] of [2.2, 3.0, 3.8].entries()) m.box([-0.2 + i * 0.25, y, k * 28], [15.4 - i * 0.5, 0.26, 0.3], { cut: name });
    m.box([5.4, 5.2, k * 28.02], [2.5, 0.75, 0.14], { new: `Plate${k}`, color: CHROME });
    m.box([0, 0.75, k * 21], [17, 1.5, 1.3], { new: `Track${k}`, color: BLACK });
    m.box([0, 1.6, k * 21], [15, 0.4, 2.0], { new: `Slide${k}`, color: STEEL });
  }
  return m;
}

/** Arm rest on the dark band of the door, its rear end drawn out to a point. */
function armRest() {
  const m = new Design(0.25);
  m.extrude("y", [[5.2, 0], [5.1, -1.3], [4.4, -2.0], [0, -2.15], [-3.0, -1.7], [-5.4, 0]], -0.95, 1.9, { new: "Rest", color: 0x18181a });
  m.fillet("Rest", 0.5, [2.2, 0.95, -2.075], [2.2, -0.95, -2.075]);
  m.box([0.6, -1.0, -1.0], [6.5, 0.25, 1.1], { new: "Shadow", color: 0x0c0c0d });
  return m;
}

/** Inside door handle: round base and a tapered lever that points forward. */
function cabinDoorHandle() {
  const m = new Design(0.14);
  m.lathe([[0, 0], [1.2, 0], [1.16, 0.16], [0.95, 0.34], [0.6, 0.5], [0.55, 0.95], [0.35, 1.1], [0, 1.12]], [0, 0, 0], [0, 0, -1], { new: "Base", color: CHROME });
  m.extrude("z", [[-0.45, 0.42], [-0.1, 0.5], [1.5, 0.28], [4.6, -0.12], [6.0, -0.42], [6.15, -0.66], [5.9, -0.8], [3.2, -0.62], [0.2, -0.48], [-0.4, -0.35]], -1.15, 0.42, { new: "Lever", color: CHROME });
  m.fillet("Lever", 0.12, [3.05, 0.08, -1.15]);
  return m;
}

/** Window crank, hanging down, with a black knob. */
function windowCrank() {
  const m = new Design(0.14);
  m.lathe([[0, 0], [1.1, 0], [1.06, 0.2], [0.8, 0.42], [0.55, 0.55], [0.5, 1.0], [0, 1.05]], [0, 0, 0], [0, 0, -1], { new: "Base", color: CHROME });
  m.extrude("z", [...arc(0, 0, 0.5, 0, 180, 8), ...arc(0.1, -3.9, 0.36, 180, 360, 8)], -1.2, 0.34, { new: "Arm", color: CHROME });
  m.lathe([[0, 1.1], [0.2, 1.1], [0.2, 1.35], [0.42, 1.5], [0.46, 2.0], [0.36, 2.4], [0, 2.5]], [0.1, -3.9, 0], [0, 0, -1], { new: "Knob", color: BLACK });
  return m;
}

/** Hanging pedal: forged arm, rubber pad with ribs in a bright frame. Origin at the middle of the pad, which faces -x. */
function pedal() {
  const m = new Design(0.18);
  m.pipe([0, 0, 0], [1, 0, 0], [0, 1, 0], [[0.45, 0], [2.6, 5.0], [5.2, 11.0], [6.2, 16.4]], 0.72, 1.6, { new: "Arm", color: 0x3a3c3f });
  const tilt = (x: number, y: number): P2 => [x * 0.883 - y * -0.469, y * 0.883 + x * -0.469]; // pad leans with the toe board
  const bar = (x0: number, x1: number, h: number, half: number, n: string, color: number, y = 0) => m.extrude("z", ([[x0, y - h], [x1, y - h], [x1, y + h], [x0, y + h]] as P2[]).map(([a, b]) => tilt(a, b)), -half, half * 2, { new: n, color });
  bar(0.12, 0.42, 1.42, 1.72, "Frame", CHROME);
  bar(-0.14, 0.2, 1.28, 1.58, "Pad", RUBBER);
  for (let i = 0; i < 5; i++) bar(-0.24, -0.1, 0.1, 1.4, `Rib${i}`, RUBBER, -0.92 + i * 0.46);
  return m;
}

/** Accelerator: ribbed rubber treadle hinged at the floor. Flat along y, back at x = 0. */
function accelerator() {
  const m = new Design(0.18);
  m.box([-0.2, 4.4, 0], [0.4, 8.8, 2.1], { new: "Treadle", color: RUBBER });
  m.fillet("Treadle", 0.18, [-0.4, 4.4, 1.05], [-0.4, 4.4, -1.05], [-0.4, 8.8, 0]);
  for (const z of [-0.66, -0.33, 0, 0.33, 0.66]) m.box([-0.44, 4.5, z], [0.12, 7.4, 0.14], { new: `Rib${z}`, color: RUBBER });
  m.cyl([0, 0.1, -1.0], [0, 0, 1], 0.22, 2.0, { new: "Hinge", color: STEEL });
  return m;
}

/** Inside mirror: dark shell, bright glass, and the arm up to the header. Origin at the ball behind the mirror. */
function cabinMirror() {
  const m = new Design(0.15);
  m.box([-0.75, 0, 0], [0.7, 2.3, 7.8], { new: "Shell", color: 0x2a2c2e });
  m.fillet("Shell", 0.8, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [-0.75, a * 1.15, b * 3.9])));
  m.fillet("Shell", 0.3, [-0.4, 1.15, 0]);
  m.box([-1.1, 0, 0], [0.06, 1.8, 7.1], { new: "Glass", color: 0xdfe6e6 });
  m.fillet("Glass", 0.6, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [-1.1, a * 0.9, b * 3.55])));
  m.lathe([[0, 0], [0.4, 0.05], [0.42, 0.4], [0.25, 0.6], [0, 0.6]], [-0.45, 0, 0], [1, 0, 0], { new: "Ball", color: CHROME });
  m.pipe([0, 0, 0], [1, 0, 0], [0, 1, 0], [[0, 0], [0.9, 0.35], [1.7, 2.7]], 0.42, 0.5, { new: "Arm", color: CHROME });
  m.box([1.85, 2.75, 0], [1.3, 0.25, 2.2], { new: "Foot", color: CHROME });
  return m;
}

/** Sun visor, 20 in wide: padded board with a bound edge, its rod along the top. Flat, hinge at x = 0, the board toward -x. */
function sunVisor() {
  const m = new Design(0.25);
  m.box([-3.1, 0, 0], [6.0, 0.5, 19.6], { new: "Board", color: TRIM });
  m.fillet("Board", 1.4, [-6.1, 0, 9.8], [-6.1, 0, -9.8]);
  m.fillet("Board", 0.5, [-0.1, 0, 9.8], [-0.1, 0, -9.8]);
  m.fillet("Board", 0.2, [-3.1, 0.25, 9.8], [-3.1, -0.25, 9.8]);
  m.cyl([0, 0, -10.4], [0, 0, 1], 0.17, 20.8, { new: "Rod", color: CHROME });
  for (const z of [-10.0, 10.0]) m.box([0.25, 0.3, z], [0.9, 0.5, 0.8], { new: `Clip${z}`, color: CHROME });
  return m;
}

/** Ribbed aluminum plate on the door sill, drawn along x, 40 in long. */
function sillPlate() {
  const m = new Design(0.25), ribs = Array.from({ length: 11 }, (_, i): P2[] => { const z = 0.35 + i * 0.22; return [[z, 0.1], [z + 0.06, 0.17], [z + 0.12, 0.1]]; }).flat();
  m.extrude("x", [[0, -0.5], [0, 0.06], [0.1, 0.1], ...ribs, [3.0, 0.1], [3.1, 0.04], [3.1, -0.04], [0.08, -0.04], [0.08, -0.5]], -20, 40, { new: "Plate", color: 0xb9bcbe });
  for (const x of [-18, -6, 6, 18]) m.cyl([x, 0.1, 0.2], [0, 1, 0], 0.11, 0.04, { new: `Screw${x}`, color: CHROME });
  return m;
}

/** Parking brake pull under the panel: lettered black grip on a bright rod. Origin at the grip, the rod runs toward +x. */
function parkingBrake() {
  const m = new Design(0.15);
  m.box([0, 0, 0], [1.0, 0.95, 4.6], { new: "Grip", color: BLACK });
  m.fillet("Grip", 0.3, [-0.5, 0.475, 0], [-0.5, -0.475, 0], [0.5, 0.475, 0], [0.5, -0.475, 0]);
  m.cyl([0.3, 0, 0], [1, 0, 0], 0.28, 8.2, { new: "Rod", color: STEEL });
  m.box([4.8, 0.5, 0], [2.6, 1.5, 1.3], { new: "Bracket", color: 0x2a2c2e });
  return m;
}

/** Small round lamp on the rear roof post. z = 0 is the trim, the cabin at -z. */
function postLamp() {
  const m = new Design(0.14);
  m.lathe([[0.95, 0], [1.35, 0], [1.32, 0.18], [1.15, 0.34], [0.95, 0.36]], [0, 0, 0], [0, 0, -1], { new: "Ring", color: CHROME });
  m.lathe([[0, 0.05], [0.98, 0.05], [0.98, 0.28], [0.8, 0.46], [0.4, 0.58], [0, 0.62]], [0, 0, 0], [0, 0, -1], { new: "Lens", color: 0xf3e3c0 });
  return m;
}

export const interiorParts: Record<string, () => Design> = {
  speedometerHood, panelKnob, radioKnob, gaugeCluster, radio, clock, heaterControl, ashTrayDoor, gloveLock, ignitionBezel, speakerGrille, steeringWheel, steeringColumn, hornRing,
  seatBase, armRest, cabinDoorHandle, windowCrank, pedal, accelerator, cabinMirror, sunVisor, sillPlate, parkingBrake, postLamp,
};
