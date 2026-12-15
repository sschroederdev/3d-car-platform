// SolidCraft designs for the running gear: frame, rear axle and springs, drive line, brakes, steering linkage and muffler.
// Printed sizes come from Ford's shop manual supplement 7098-54, read by hand: frame p. 66 fig. 4, rear spring p. 73 fig. 19, brakes p. 99 fig. 1
// and the tables on p. 151-153. Whatever the manual does not print is scaled off its drawings or estimated.
import { arc, Design, hexagon, type P2, type P3 } from "./sc";
import { keepInside, rounded, tip, twin } from "./tools";

const FRAME = 0x2a2a2c;
/** Front end of the frame, in front of the middle of the car. Ford's drawing counts distances back from here. */
export const X0 = 80.25;

/**
 * Victoria and Skyliner frame. x is the car's own, y is measured from the top of the rails amidships, like the drawing does.
 * Each rail is its side view and its top view pushed through each other. Corners in those outlines are [inches behind the front end, height or width].
 */
export function carFrame() {
  const m = new Design(0.35), at = (p: P2[]): P2[] => p.map(([d, v]) => [X0 - d, v]);
  const TOP: P2[] = [[0, 5], [7, 5.2], [13, 6.4], [17, 7.9], [26, 7.9], [49, 0.3], [53, 0], [108, 0], [111.2, 0.5], [125.7, 7.5], [133.8, 9.9], [137.5, 10.5], [141, 10.5], [149.3, 8.4], [172, 4.375], [178.8, 4.375]];
  const LOW: P2[] = [[0, 1.72], [5.7, 1.65], [10.6, 2.0], [15.2, 2.5], [18, 3.2], [25.7, 2.95], [43.9, -3.5], [48.3, -4.25], [108, -4.25], [112.2, -3.6], [114.9, -2.4], [125.7, 2.1], [128.7, 3.6], [135, 6.4], [138.5, 6.9], [149.3, 5.4], [170, 1.9], [178.8, 1.4]];
  const OUTER: P2[] = [[0, 17.9], [8, 17.9], [15, 18.3], [24, 18.3], [33, 17.6], [40, 17.7], [46, 18.0], [62, 20.6], [70, 21.1], [105, 21.25], [131, 21.2], [143, 20.9], [159, 21.0], [164.5, 22.1], [178.8, 22.12]];
  const INNER: P2[] = [[2.2, 15.9], [8, 15.9], [15, 15.0], [24, 14.6], [33, 14.8], [40, 14.9], [46, 14.8], [62, 16.85], [70, 17.35], [105, 17.5], [131, 17.5], [143, 18.9], [159, 18.8], [164.5, 20.2], [178.8, 20.25]];
  const soft = (p: P2[], r: number) => rounded(p, r, 4, false), grow = (p: P2[], by: number): P2[] => p.map(([d, v]) => [d, v + by]);
  const ring = (a: P2[], b: P2[]): P2[] => [...a, ...[...b].reverse()];
  // Rail: a 4 in box with a capping strip above and below, a little narrower, so the edge of each strip shows.
  const run = (name: string, top: P2[], low: P2[], outer: P2[], inner: P2[]) => {
    m.extrude("z", at(ring(soft(top, 9), soft(low, 9))), 13, 11, { new: name, color: FRAME });
    m.extrude("y", at(ring(soft(outer, 12), soft(inner, 12))), -6, 20, { cut: name });
    keepInside(m);
  };
  run("Rail", grow(TOP, -0.125), grow(LOW, 0.125), OUTER, INNER);
  const strip = (p: P2[], k: number): P2[] => p.filter(([d]) => d > 47 && d < 172).map(([d, v]) => [d, v + k] as P2);
  run("CapTop", strip(TOP, 0), strip(TOP, -0.125), grow(OUTER, -0.2), grow(INNER, 0.2));
  run("CapLow", strip(LOW, 0.125), strip(LOW, 0), grow(OUTER, -0.2), grow(INNER, 0.2));
  // The bumper arms go into the open ends.
  m.box([X0 - 1, 3.36, 16.95], [5, 2.75, 1.5], { cut: "Rail" });
  m.box([X0 - 178, 2.9, 21.18], [5, 2.55, 1.5], { cut: "Rail" });
  // Spring tower: a housing around the spring, closed at the top, with the bracket for the upper arm shaft on its roof.
  const XF = 57.75, Z = 17, tower = (r: number, e: number): P2[] => [[XF + 5.1 - e, 14 + e], [XF + 3.5 - e, 19.6 - e], ...arc(XF, Z, r, 50, 130, 10), [XF - 3.7 + e, 19.6 - e], [XF - 5.4 + e, 14 + e]];
  m.extrude("y", rounded(tower(3.42, 0), 0.5, 4), 2.6, 5.65, { new: "Tower", color: FRAME });
  for (const b of ["Rail", "Tower"]) m.extrude("y", rounded(tower(3.2, 0.18), 0.4, 4), 1, b === "Rail" ? 9 : 7.05, { cut: b });
  m.run("appearance.assign", { bodies: ["Rail (1)"], color: "#2a2a2c" }); // the tower splits the rail in two
  m.cyl([XF, 7, Z], [0, 1, 0], 0.85, 3, { cut: "Tower" });
  const sx = XF + 1.15;
  m.box([sx, 9.3, 15.45], [7.4, 2.5, 1.7], { new: "ArmBracket", color: FRAME });
  m.fillet("ArmBracket", 0.35, [sx + 3.7, 10.55, 15.45], [sx - 3.7, 10.55, 15.45], [sx, 10.55, 14.6], [sx, 10.55, 16.3]);
  m.box([sx, 9.0, 15.75], [7.0, 2.7, 1.9], { cut: "ArmBracket" });
  for (const k of [-1, 1]) m.extrude("x", [[14.7, 10.2], [16.2, 10.2], [19, 8.2], [14.7, 8.2]], sx + k * 3.45 - 0.09, 0.18, { new: `ArmRib${k}`, color: FRAME });
  for (const k of [-1, 1]) m.cyl([sx + k * 2.65, 10.5, 14], [0, 0, 1], 0.3, 3, { cut: "ArmBracket" });
  // Stop for the rebound bumper of the upper arm.
  m.extrude("z", [[XF - 3.2, 2.9], [XF + 0.2, 2.9], [XF + 0.5, 5.75], [XF - 3.2, 5.75]], 18.2, 4.2, { new: "Stop", color: FRAME });
  m.extrude("x", [[17, 5.57], [22.22, 5.57], [22.22, 4.6], [18, 1]], XF - 3.02, 3.04, { cut: "Stop" });
  // Holes the manual prints, and the ones it only draws.
  for (const [d, z] of [[39.53, 33.125 / 2], [51.7, 17.4], [69.8, 19.2], [88, 18.75], [99.53, 18.7], [111.72, 18.6], [125.72, 40.25 / 2], [152.22, 39.6875 / 2], [175.58, 42.75 / 2]]) for (const b of d > 47 && d < 172 ? [d > 24 ? "Rail (1)" : "Rail", "CapTop"] : [d > 24 ? "Rail (1)" : "Rail"]) m.cyl([X0 - d, d < 130 ? -1.5 : 1, z], [0, 1, 0], 0.28, 14, { cut: b });
  for (const [d, h, r] of [[1.4, 3.7, 0.28], [28.1, 4.9, 1.15], [91, -2, 0.3], [139.5, 8.7, 0.32], [160.5, 4.9, 0.32], [173.8, 2.75, 0.28], [175.8, 2.75, 0.2], [177.8, 2.75, 0.28]]) m.cyl([X0 - d, h, 13], [0, 0, 1], r, 11, { cut: d > 24 ? "Rail (1)" : "Rail" });
  // Brackets under the body: pressed, open below, on flanges riveted to the rail. Distance, half the width between the holes, drop: all printed.
  for (const [i, [d, half, drop, rail]] of ([[51.6875, 49.8125 / 2, 0.8125, 18.75], [88, 25.5, 1.125, 21.15], [99.53, 25.5, 1.125, 21.2], [111.72, 53.375 / 2, 1.25, 21.22]] as const).entries()) {
    const b = `Arm${i}`, x = X0 - d, z0 = rail - 0.25, z1 = half + 1.05;
    m.extrude("x", rounded([[z0, -drop], [z1, -drop], [z1, -drop - 0.8], [z0 + 1.6, -4.05], [z0, -4.05]], 0.25, 3), x - 1.4, 2.8, { new: b, color: FRAME });
    m.extrude("x", [[z0 - 1, -drop - 0.15], [z1 - 0.15, -drop - 0.15], [z1 - 0.15, -5], [z0 - 1, -5]], x - 1.25, 2.5, { cut: b });
    m.cyl([x, -drop - 1, half], [0, 1, 0], 0.34, 2, { cut: b });
    m.box([x, -2.45, rail + 0.06], [4.5, 2.7, 0.14], { new: `${b}Foot`, color: FRAME });
    for (const sx of [-1.85, 1.85]) for (const y of [-1.5, -3.4]) m.lathe([[0, 0], [0.3, 0], [0.24, 0.12], [0, 0.18]], [x + sx, y, rail + 0.12], [0, 0, 1], { new: `${b}Rivet${sx}${y}`, color: FRAME });
    if (i === 0) tip(m, [b, `${b}Foot`, ...[-1.85, 1.85].flatMap((s) => [-1.5, -3.4].map((y) => `${b}Rivet${s}${y}`))], [0, 1, 0], 9, [x, 0, half]);
  }
  // Hanger for the front eye of the rear spring, 3 1/8 in below the top of the frame.
  const ex = X0 - 114.9, ey = -3.125, ez = 20.9;
  for (const b of ["Rail (1)", "CapLow"]) m.cyl([ex, ey, ez - 1.15], [0, 0, 1], 0.95, 2.3, { cut: b });
  for (const k of [-1, 1]) {
    m.extrude("z", [...arc(ex, ey, 0.95, 180, 360, 12), [ex + 1.9, -1.2], [ex + 1.6, -0.4], [ex - 2.2, 0.6], [ex - 2.2, -0.6]], ez + k * 1.22 - 0.1, 0.2, { new: `Hanger${k}`, color: FRAME });
    m.cyl([ex, ey, ez - 2], [0, 0, 1], 0.3, 4, { cut: `Hanger${k}` });
  }
  m.cyl([-57.75 + REAR_SPRING.rear[0] + 2.3, 3.6, 19], [0, 0, 1], 0.62, 4, { cut: "Rail (1)" }); // upper pivot of the rear shackle, over the rear eye
  // Pad for the axle bumper, ears inside the rail ahead of the kick, and braces at both ends.
  m.box([-57.75, 6.75, 19.95], [3.2, 0.3, 1.9], { new: "BumperPad", color: FRAME });
  m.extrude("y", [[X0 - 119, 17.6], [X0 - 122, 17.6], [X0 - 120.6, 14.4], [X0 - 119.6, 14.4]], 1.6, 0.18, { new: "Ear", color: FRAME });
  const brace = (name: string, a: P2, b: P2, w: number, y: number, h: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; m.extrude("y", [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], y, h, { new: name, color: FRAME }); };
  brace("FrontBrace", [X0 - 6.3, 11.9], [X0 - 13, 15.8], 0.7, 1.75, 1.15);
  brace("TailBrace", [X0 - 171.5, 20.4], [X0 - 177.8, 16.2], 0.6, 2.0, 2.0);
  brace("Leg", [X0 - 40.8, 15.6], [X0 - 64, 7.3], 0.95, -3.55, 3.0); // one leg of the K
  m.box([X0 - 40.5, -2.05, 15], [3, 4, 1.2], { cut: "Leg" });
  const rightSide = [...new Set(m.commands.flatMap((c) => ("body_name" in c.params ? [String(c.params.body_name)] : []))), "Rail (1)"];
  twin(m, rightSide, "XZ");

  // Crossmembers. Front one: 20.86 in ahead of the second, between their faces, with four slots and a pocket for the front eye of each lower arm.
  const across = (name: string, p: P2[], half: number, wall: number) => {
    m.extrude("z", p, -half, 2 * half, { new: name, color: FRAME });
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, fx = 1 - (2 * wall) / (Math.max(...xs) - Math.min(...xs)), fy = 1 - (2 * wall) / (Math.max(...ys) - Math.min(...ys));
    m.extrude("z", p.map(([x, y]): P2 => [cx + (x - cx) * fx, cy + (y - cy) * fy]), -half - 1, 2 * half + 2, { cut: name });
  };
  across("CrossFront", rounded([[78.35, 1.6], [78.35, -0.3], [77.2, -1.75], [75.2, -1.8], [73.85, -0.9], [73.85, 1.6]], 0.6, 5), 16.5, 0.16);
  for (const z of [-15, -6.4, 6.4, 15]) m.extrude("y", rounded([[76.3, z - 1.2], [76.3, z + 1.2], [75.7, z + 1.2], [75.7, z - 1.2]], 0.28, 4), 1, 1, { cut: "CrossFront" });
  for (const k of [-1, 1]) { m.box([74.5, -1, k * 7.1], [2.8, 3.1, 3.1], { cut: "CrossFront" }); m.box([76.0, -0.2, k * 7.1], [0.2, 3.2, 3.6], { new: `ArmPlate${k}`, color: FRAME }); }
  // Second one, which dips under the oil pan. Its front face carries the rear eye of each lower arm.
  const dip: P2[] = [[15.6, 4.4], [11.4, 2.0], [8.4, 0.5], [5.9, -2.2], [4.6, -2.45]], under: P2[] = [[15.6, 1.6], [11.4, -1.5], [8.8, -2.7], [6.6, -3.8], [4.8, -3.9]];
  const bow = (a: P2[], b: P2[]): P2[] => { const t = rounded([...a, ...[...a].reverse().map(([z, y]): P2 => [-z, y])], 1.6, 5, false), u = rounded([...b, ...[...b].reverse().map(([z, y]): P2 => [-z, y])], 1.6, 5, false); return [...t, ...u.reverse()]; };
  m.extrude("x", bow(dip, under), 50.25, 3.3, { new: "CrossSecond", color: FRAME });
  for (const k of [-1, 1]) { m.box([53.6, -1, k * 7.1], [2.2, 3.1, 3.1], { cut: "CrossSecond" }); m.box([52.6, -1.2, k * 7.1], [0.2, 3.6, 3.5], { new: `EyePlate${k}`, color: FRAME }); }
  for (const z of [-2.6, 0, 2.6]) m.cyl([51.9, -5, z], [0, 1, 0], 0.5, 4, { cut: "CrossSecond" });
  // Tube between the legs of the K, under the transmission.
  m.pipe([X0 - 58, 0, 0], [0, 0, 1], [0, 1, 0], [[-9.6, -2.0], [-5.5, -2.0], [-3.8, -2.6], [3.8, -2.6], [5.5, -2.0], [9.6, -2.0]], 2.6, 2.2, { new: "Tube", color: FRAME });
  m.box([X0 - 58, -1.25, 0], [3.4, 0.25, 6.4], { new: "TubePad", color: FRAME });
  const hat = (x0: number, x1: number, top: number, low: number): P2[] => { const t = 0.15, f = 0.55; return [[x0, top], [x1, top], [x1, low + t], [x1 + f, low + t], [x1 + f, low], [x1 - t, low], [x1 - t, top - t], [x0 + t, top - t], [x0 + t, low], [x0 - f, low], [x0 - f, low + t], [x0, low + t]]; };
  m.extrude("z", hat(X0 - 65.6, X0 - 63.7, -0.75, -3.4), -17.1, 34.2, { new: "CrossThird", color: FRAME });
  // Rear one, ahead of the axle, with an ear for the top of each shock.
  m.extrude("x", bow([[18.2, 7.4], [13.5, 8.3], [9, 8.7]], [[18.2, 4.6], [13.5, 5.6], [9, 6.1]]), X0 - 131.5, 3.9, { new: "CrossRear", color: FRAME });
  for (const k of [-1, 1]) {
    m.extrude("x", rounded([[k * 8.6 - 1.2, 6.4], [k * 8.6 + 1.2, 6.4], [k * 8.6 + 0.8, 9.6], [k * 8.6 - 0.8, 9.6]], 0.5, 4), X0 - 131.7, 0.2, { new: `ShockEar${k}`, color: FRAME });
    m.cyl([X0 - 132, 9.0, k * 8.6], [1, 0, 0], 0.27, 1, { cut: `ShockEar${k}` });
  }
  across("CrossTail", rounded([[X0 - 177.4, 4.25], [X0 - 178.75, 4.25], [X0 - 178.75, 1.45], [X0 - 177.4, 1.45]], 0.25, 4), 20.2, 0.14);
  // Shelf for the front engine mounts.
  m.extrude("x", [[-3.8, -2.4], [-3.8, -0.5], [3.8, -0.5], [3.8, -2.4], [3.62, -2.4], [3.62, -0.68], [-3.62, -0.68], [-3.62, -2.4]], 64.3, 9.6, { new: "Shelf", color: FRAME });
  return m;
}

/** Rear axle, origin on the axle line in the middle of the car. A fixed carrier with a cover at the back is an inference: the manual lists carrier nuts for wagons only. */
export function rearAxle() {
  const m = new Design(0.3), IRON = 0x303234, STEEL = 0xa9adb1, N = 10;
  m.lathe(rounded([[0, -1.9], [5.2, -1.9], [5.2, -1.45], [4.95, -1.4], [4.9, 0.5], [4.3, 2.2], [3.2, 3.5], [2.45, 4.3], [2.05, 5.6], [2.0, 7.2], [2.3, 7.3], [2.3, 7.95], [1.5, 8.1], [0, 8.1]], 0.35, 3), [0, 0.1, 0], [1, 0, 0], { new: "Carrier", color: IRON });
  m.lathe(rounded([[0, -3.95], [2.2, -3.9], [3.6, -3.5], [4.25, -2.5], [4.35, -2.05], [5.15, -2.03], [5.15, -1.93], [0, -1.93]], 0.3, 3), [0, 0.1, 0], [1, 0, 0], { new: "Cover", color: IRON });
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * 2 * Math.PI; m.extrude("x", hexagon(0.5, 4.76 * Math.cos(a), 0.1 + 4.76 * Math.sin(a)), -2.3, 0.27, { new: `Bolt${i}`, color: STEEL }); }
  m.extrude("x", hexagon(0.75, 1.6, -0.9), -4.2, 0.6, { new: "FillPlug", color: STEEL });
  for (const [i, a] of [35, 145, 215, 325].entries()) { m.extrude("z", [[1.2, 4.4], [2.9, 3.9], [6.8, 2.05], [6.8, 1.4], [1.2, 1.4]], -0.16, 0.32, { new: `Web${i}`, color: IRON }); tip(m, [`Web${i}`], [1, 0, 0], a, [0, 0.1, 0]); }
  // Tube, its socket in the carrier, the flange for the backing plate and the pad the spring bolts against.
  m.lathe(rounded([[0, 2], [3.5, 2], [3.3, 4.6], [2.4, 5.9], [2.1, 7.6], [1.5, 7.7], [0, 7.7]], 0.3, 3), [0, 0, 0], [0, 0, 1], { new: "Socket", color: IRON });
  m.cyl([0, 0, 7], [0, 0, 1], 1.5, 18.2, { new: "Tube", color: IRON });
  m.lathe([[0, 24.5], [1.55, 24.5], [1.85, 25.1], [1.85, 25.2], [0, 25.2]], [0, 0, 0], [0, 0, 1], { new: "FlangeNeck", color: IRON });
  const corner: P2[] = [[1.55, 1.55], [-1.55, 1.55], [-1.55, -1.55], [1.55, -1.55]];
  m.extrude("z", rounded([[2.2, 2.2], [-2.2, 2.2], [-2.2, -2.2], [2.2, -2.2]], 0.7, 5), 25.2, 0.36, { new: "Flange", color: IRON });
  for (const [i, [x, y]] of corner.entries()) m.extrude("z", hexagon(0.62, x, y), 24.88, 0.32, { new: `FlangeNut${i}`, color: STEEL });
  m.extrude("z", [[2.1, -3.05], [1.75, -0.6], [-1.75, -0.6], [-2.1, -3.05]], 19.65, 2.5, { new: "Perch", color: IRON });
  m.extrude("z", [[1.7, -2.85], [1.45, -1.2], [-1.45, -1.2], [-1.7, -2.85]], 19.85, 2.1, { cut: "Perch" });
  m.cyl([0, 0, 19], [0, 0, 1], 1.49, 4, { cut: "Perch" });
  twin(m, ["Socket", "Tube", "FlangeNeck", "Flange", "Perch", ...corner.map((_, i) => `FlangeNut${i}`)], "XZ");
  // Companion flange on the pinion: the wings of the joint bolt to its two ears.
  m.lathe([[0, 8.1], [1.15, 8.1], [1.15, 8.6], [1.45, 8.7], [1.45, 9.25], [0, 9.25]], [0, 0.4, 0], [1, 0, 0], { new: "Hub", color: STEEL });
  for (const k of [-1, 1]) {
    m.extrude("y", rounded([[8.75, k * 0.5], [8.75, k * 1.95], [10.45, k * 1.95], [10.45, k * 1.62], [9.4, k * 1.5], [9.25, k * 0.5]], 0.15, 3), -0.95, 2.7, { new: `Ear${k}`, color: STEEL });
    m.cyl([11, 0.4, k * 1.0], [-1, 0, 0], 0.62, 1.6, { cut: `Ear${k}` });
    for (const y of [-0.46, 1.26]) m.extrude("x", hexagon(0.5, k * 1.72, y), 8.5, 0.25, { new: `WingBolt${k}${y}`, color: STEEL });
  }
  // Vent, and the block where the brake hose divides.
  m.cyl([0.4, 1.4, 12], [0, 1, 0], 0.2, 0.55, { new: "Vent", color: STEEL });
  m.box([1.1, 3.4, -3.4], [0.9, 0.8, 1.3], { new: "BrakeTee", color: 0xb8963f });
  return m;
}

/** Where the rear spring sits, measured from the axle line: eyes, the middle of the main leaf and the line of the spring across the car. */
/** Eyes 53 in apart (p. 153), the line between them 0.34 in above the middle of the main leaf at the axle, near the 0.38 in load opening Ford prints. */
export const REAR_SPRING = { front: [23.1, -4.515], rear: [-29.79, -1.09], mid: -3.36, z: 20.9, leaf: 0.24, width: 2 } as const;
/** Five leaves, 53 x 2 in, with fabric between their ends, drawn around z = 0. */
export function rearSpring() {
  const m = new Design(0.2), { front: F, rear: B, mid, leaf: T, width: W } = REAR_SPRING, DARK = 0x3b3d40, STEEL = 0x606468, CLOTH = 0x8a7a5c;
  const e0 = F[1] - 0.39 - T / 2, e1 = B[1] - 0.39 - T / 2, y = (x: number) => { const line = x > 0 ? mid + (e0 - mid) * (x / F[0]) : mid + (e1 - mid) * (x / B[0]), u = x / (x > 0 ? F[0] : B[0]); return line - 0.25 * u * (1 - u); };
  const strip = (x0: number, x1: number, top: number, t: number): P2[] => { const xs = Array.from({ length: 25 }, (_, i) => x0 + ((x1 - x0) * i) / 24); return [...xs.map((x): P2 => [x, y(x) + top]), ...xs.reverse().map((x): P2 => [x, y(x) + top - t])]; };
  for (const [i, k] of [1, 0.87, 0.67, 0.47, 0.28].entries()) {
    const x0 = B[0] * k, x1 = F[0] * k, name = `Leaf${i + 1}`, top = T / 2 - i * T;
    m.extrude("z", strip(i ? x0 : x0 + 0.1, i ? x1 : x1 - 0.1, top - 0.01, T - 0.02), -W / 2, W, { new: name, color: DARK });
    if (!i) continue;
    for (const [x, s] of [[x0, -1], [x1, 1]] as const) {
      for (const z of [-1, 1]) m.extrude("y", [[x + s * 0.1, z * 0.55], [x + s * 0.1, z * 1.1], [x - s * 0.9, z * 1.1]], -9, 9, { cut: name }); // clipped corners
      m.extrude("z", strip(Math.min(x - s * 4, x + s * 0.12), Math.max(x - s * 4, x + s * 0.12), top + 0.03, 0.05), -0.8, 1.6, { new: `${name}Cloth${s}`, color: CLOTH });
    }
  }
  for (const [i, [x, yy]] of [F, B].entries()) m.lathe([[0.5, -W / 2], [0.74, -W / 2], [0.74, W / 2], [0.5, W / 2]], [x, yy, 0], [0, 0, 1], { new: `Eye${i}`, color: DARK });
  // Rebound clips: a strap around the leaves, closed by a bolt over the top one.
  for (const [i, x, n] of [[0, 12.4, 3], [1, -15.4, 3], [2, 7.6, 4], [3, -10.2, 4]] as const) {
    const top = y(x) + T / 2 + 0.4, low = y(x) + T / 2 - n * T - 0.14;
    m.extrude("x", rounded([[-1.2, top], [-1.2, low], [1.2, low], [1.2, top], [1.05, top], [1.05, low + 0.13], [-1.05, low + 0.13], [-1.05, top]], 0.1, 3), x - 0.45, 0.9, { new: `Clip${i}`, color: STEEL });
    m.cyl([x, top - 0.2, -1.4], [0, 0, 1], 0.13, 2.8, { new: `ClipBolt${i}`, color: STEEL });
    m.extrude("z", hexagon(0.45, x, top - 0.2), 1.2, 0.2, { new: `ClipNut${i}`, color: STEEL });
  }
  return m;
}
/** The stack that clamps the spring under the axle, around the axle line at z = 0: pads in their retainers, the plate with the shock's stud, two U clips. */
export function springClamp() {
  const m = new Design(0.2), STEEL = 0xa9adb1, RUB = 0x232325, PLATE = 0x2f3133, { mid, leaf: T } = REAR_SPRING, top = mid + T / 2, low = top - 5 * T;
  for (const [i, [a, s]] of ([[top, 1], [low, -1]] as const).entries()) {
    m.box([0, a + s * 0.07, 0], [4.6, 0.14, 2.2], { new: `Pad${i}`, color: RUB });
    m.extrude("x", s > 0 ? [[-1.28, a - 0.3], [-1.28, a + 0.19], [1.28, a + 0.19], [1.28, a - 0.3], [1.18, a - 0.3], [1.18, a + 0.14], [-1.18, a + 0.14], [-1.18, a - 0.3]] : [[-1.28, a + 0.3], [-1.28, a - 0.19], [1.28, a - 0.19], [1.28, a + 0.3], [1.18, a + 0.3], [1.18, a - 0.14], [-1.18, a - 0.14], [-1.18, a + 0.3]], -2.4, 4.8, { new: `Retainer${i}`, color: PLATE });
  }
  const p = low - 0.19, t = 0.28;
  m.extrude("y", rounded([[-2.4, 1.9], [2.4, 1.9], [2.4, -1.9], [4.1, -2.4], [4.1, -3.4], [2.2, -3.4], [-0.2, -1.9], [-2.4, -1.9]], 0.4, 4), p - t, t, { new: "Plate", color: PLATE });
  for (const z of [-1.55, 1.55]) {
    m.pipe([0, 0, z], [1, 0, 0], [0, 1, 0], [[-1.78, p - t - 0.36], [-1.78, 1.79], [1.78, 1.79], [1.78, p - t - 0.36]], 0.5, 1.77, { new: `UClip${z}`, color: STEEL });
    for (const x of [-1.78, 1.78]) m.extrude("y", hexagon(0.8, x, z), p - t - 0.36, 0.36, { new: `Nut${x}${z}`, color: STEEL });
  }
  return m;
}

/** Rear shock standing on its lower stem, `length` in to the upper eye, whose bolt runs along x. */
export const REAR_SHOCK = 15.45;
export function rearShock() {
  const m = new Design(0.2), BODY = 0x4a5a66, STEEL = 0xa9adb1, RUB = 0x232325, L = REAR_SHOCK, UP: P3 = [0, 1, 0];
  m.lathe(rounded([[0, 0.7], [0.85, 0.75], [0.95, 1.0], [0.95, 8.4], [0, 8.4]], 0.12, 3), [0, 0, 0], UP, { new: "Body", color: BODY });
  m.lathe(rounded([[0.98, 5.4], [1.12, 5.4], [1.12, L - 1.35], [0.9, L - 1.1], [0, L - 1.05], [0, L - 1.2], [0.85, L - 1.25], [0.98, L - 1.45]], 0.08, 3), [0, 0, 0], UP, { new: "Dust", color: BODY });
  m.cyl([0, 8, 0], UP, 0.31, L - 9, { new: "Rod", color: 0xd2d5d8 });
  m.lathe([[0, -1.15], [0.17, -1.15], [0.19, -1.1], [0.19, 0.75], [0, 0.75]], [0, 0, 0], UP, { new: "Stem", color: STEEL });
  for (const [i, y] of [0.22, -0.55].entries()) m.lathe(rounded([[0.2, y - 0.2], [0.62, y - 0.2], [0.7, y], [0.62, y + 0.2], [0.2, y + 0.2]], 0.08, 3), [0, 0, 0], UP, { new: `Grommet${i}`, color: RUB });
  for (const [i, y] of [0.46, -0.79].entries()) m.lathe([[0.2, y - 0.04], [0.72, y - 0.04], [0.72, y + 0.04], [0.2, y + 0.04]], [0, 0, 0], UP, { new: `Washer${i}`, color: STEEL });
  m.extrude("y", hexagon(0.56, 0, 0), -1.1, 0.27, { new: "Nut", color: STEEL });
  m.lathe([[0.5, -0.55], [0.68, -0.55], [0.68, 0.55], [0.5, 0.55]], [0, L, 0], [1, 0, 0], { new: "Eye", color: BODY });
  m.lathe(rounded([[0.27, -0.68], [0.6, -0.68], [0.49, -0.5], [0.49, 0.5], [0.6, 0.68], [0.27, 0.68]], 0.06, 3), [0, L, 0], [1, 0, 0], { new: "Bush", color: RUB });
  m.cyl([-0.95, L, 0], [1, 0, 0], 0.25, 2.35, { new: "Bolt", color: STEEL });
  m.extrude("x", hexagon(0.75, 0, L), -0.98, 0.3, { new: "BoltHead", color: STEEL });
  return m;
}
/** Rear shackle around the spring's rear eye at the origin; its upper pivot runs through the rail. Includes the bolt of the front eye, drawn at `front`. */
export function rearShackle() {
  const m = new Design(0.2), STEEL = 0x55585a, RUB = 0x232325, NUT = 0xa9adb1, up: P2 = [2.3, 3.3], a = (Math.atan2(up[1], up[0]) * 180) / Math.PI, [fx, fy] = [REAR_SPRING.front[0] - REAR_SPRING.rear[0], REAR_SPRING.front[1] - REAR_SPRING.rear[1]];
  const pin = (n: string, x: number, y: number, z0: number, z1: number) => {
    m.cyl([x, y, z0], [0, 0, 1], 0.27, z1 - z0, { new: `${n}Pin`, color: NUT });
    m.extrude("z", hexagon(0.8, x, y), z0 - 0.05, 0.3, { new: `${n}Head`, color: NUT });
    m.extrude("z", hexagon(0.8, x, y), z1 - 0.42, 0.34, { new: `${n}Nut`, color: NUT });
  };
  for (const z of [-1.28, 1.28]) m.extrude("z", [...arc(up[0], up[1], 0.58, a - 90, a + 90, 10), ...arc(0, 0, 0.58, a + 90, a + 270, 10)], z - 0.1, 0.2, { new: `Plate${z}`, color: STEEL });
  for (const [i, [x, y]] of ([[0, 0], up] as P2[]).entries()) {
    pin(`P${i}`, x, y, -1.75, 1.9);
    for (const k of [-1, 1]) m.lathe(rounded([[0.28, k * 0.05], [0.49, k * 0.05], [0.49, k * 1.02], [0.8, k * 1.02], [0.8, k * 1.17], [0.28, k * 1.17]], 0.05, 2), [x, y, 0], [0, 0, 1], { new: `Rubber${i}${k}`, color: RUB });
  }
  pin("F", fx, fy, -1.75, 1.9);
  m.lathe([[0.28, -1.05], [0.49, -1.05], [0.49, 1.05], [0.28, 1.05]], [fx, fy, 0], [0, 0, 1], { new: "FrontBush", color: RUB });
  return m;
}

const CAST = 0x77797b, CASTDARK = 0x4b4d50, BARE = 0xa9adb1, BLACK = 0x232325;
/** Bolt with a washer: base, direction (+1 or -1 along the axis), size across flats. */
const bolt = (m: Design, name: string, axis: "x" | "y" | "z", [x, y, z]: P3, s: 1 | -1, af = 0.56) => {
  const p: P2 = axis === "x" ? [z, y] : axis === "y" ? [x, z] : [x, y], v = axis === "x" ? x : axis === "y" ? y : z, h = af * 0.5;
  m.cyl([x, y, z], axis === "x" ? [s, 0, 0] : axis === "y" ? [0, s, 0] : [0, 0, s], af * 0.72, 0.07, { new: `${name}W`, color: BARE });
  m.extrude(axis, hexagon(af, ...p), s > 0 ? v + 0.07 : v - 0.07 - h, h, { new: name, color: BARE });
};
/** Clutch housing with the release fork. Origin on the crankshaft line at the face of the crank flange, +x toward the engine. */
export function clutchHousing() {
  const m = new Design(0.3), AX: P3 = [1, 0, 0];
  const skin = (e: number): P2[] => [[8.2 - e, 0.6], [8.2 - e, 0.1], [7.75 - e, -0.1], [7.6 - e, -2.6], [6.35 - e, -5.4], [4.9 - e, -6.9 + e], [4.75 - e, -7.65]];
  m.lathe([...rounded(skin(0), 0.4, 4, false), [0, -7.65], [0, 0.6]], [0, 0, 0], AX, { new: "Housing", color: CAST });
  m.lathe([...rounded([[7.3, 0.7], [7.3, -2.5], [6.05, -5.2], [4.6, -6.6], [4.6, -7.35]], 0.4, 4, false), [0, -7.35], [0, 0.7]], [0, 0, 0], AX, { cut: "Housing" });
  m.cyl([-9, 0, 0], AX, 2.35, 3, { cut: "Housing" });
  // Ears and bolts to the block; two lower ones carry the starter side and the dust cover.
  for (const a of [28, 62, 118, 152, 205, 335]) {
    const z = 7.85 * Math.cos((a * Math.PI) / 180), y = 7.85 * Math.sin((a * Math.PI) / 180);
    m.cyl([-0.35, y, z], AX, 0.62, 0.95, { new: `Ear${a}`, color: CAST });
    bolt(m, `Bolt${a}`, "x", [-0.35, y, z], -1, 0.62);
  }
  m.extrude("z", [[-0.2, 7.5], [-2.6, 7.85], [-5.4, 6.6], [-6.9, 5.2], [-6.9, 4.6], [-5, 5.6], [-2.6, 7.1], [-0.2, 7.2]], -0.14, 0.28, { new: "Rib", color: CAST });
  m.run("solid.pattern.circular", { bodies: ["Rib"], axis: { origin: [0, 0, 0], dir: [1, 0, 0] }, count: 10 });
  // Inspection cover underneath.
  m.box([-1.9, -7.72, 0], [3.6, 0.5, 5.2], { new: "Cover", color: CASTDARK });
  m.fillet("Cover", 0.15, [-1.9, -7.97, 2.6], [-1.9, -7.97, -2.6]);
  for (const z of [-2.1, 2.1]) for (const x of [-3.2, -0.6]) bolt(m, `CoverBolt${z}${x}`, "y", [x, -7.97, z], -1, 0.44);
  // Release fork through the left side, with its boot, and the bearing it pushes.
  m.box([-4.7, -0.2, -6.4], [1.7, 1.5, 3], { cut: "Housing" });
  m.extrude("y", [[-4.95, -0.6], [-4.45, -0.6], [-4.35, -5], [-4.75, -9.6], [-5.0, -9.6], [-5.2, -5]], -0.6, 0.8, { new: "Fork", color: BARE });
  m.extrude("z", rounded([[-5.75, -1.1], [-3.65, -1.1], [-3.65, 0.7], [-5.75, 0.7]], 0.3, 4), -7.05, 0.4, { new: "Boot", color: BLACK });
  m.extrude("z", rounded([[-5.3, -0.75], [-4.1, -0.75], [-4.1, 0.35], [-5.3, 0.35]], 0.25, 4), -7.7, 0.7, { new: "BootLip", color: BLACK });
  m.lathe([[0.9, -4.3], [1.75, -4.3], [1.75, -3.75], [1.4, -3.6], [1.4, -3.5], [0.9, -3.5]], [0, 0, 0], AX, { new: "Bearing", color: BARE });
  m.lathe([[0.9, -5.4], [1.25, -5.4], [1.25, -4.3], [0.9, -4.3]], [0, 0, 0], AX, { new: "BearingHub", color: CAST });
  return m;
}
/** Three speed transmission for the column shift. Origin on the shaft line at its front face, +x forward. `TAIL` is the end of the extension. */
export const TRANS = { case: 9.6, tail: 20.15 } as const;
export function transmission() {
  const m = new Design(0.3), AX: P3 = [1, 0, 0], E = -TRANS.case, T = -TRANS.tail;
  const shell = (a: number, b: number): P2[] => [...arc(0, 0, a, -18, 198, 22), ...arc(0, -3.0, b, 205, 335, 12)];
  m.extrude("x", shell(3.55, 2.55), E, TRANS.case, { new: "Case", color: CAST });
  for (const x of [E, -0.45]) m.extrude("x", shell(3.8, 2.8), x, 0.45, { new: `Lip${x}`, color: CAST });
  for (const x of [-3.4, -6.3]) m.extrude("x", shell(3.68, 2.68), x, 0.22, { new: `Band${x}`, color: CAST });
  // Front flange with four bolts into the clutch housing.
  m.extrude("x", rounded([[4.1, 3.6], [-4.1, 3.6], [-4.1, -4.4], [4.1, -4.4]], 0.9, 5), -0.55, 0.55, { new: "Flange", color: CAST });
  for (const z of [-3.4, 3.4]) for (const y of [2.9, -3.7]) bolt(m, `FlangeBolt${z}${y}`, "x", [-0.55, y, z], -1, 0.68);
  // Cover with the shift shafts on the driver's side.
  m.extrude("z", rounded([[-1.0, 1.9], [-8.6, 1.9], [-8.6, -3.6], [-1.0, -3.6]], 0.9, 5), -3.95, 0.6, { new: "SideCover", color: CASTDARK });
  m.extrude("z", rounded([[-1.8, 1.1], [-7.8, 1.1], [-7.8, -2.9], [-1.8, -2.9]], 0.8, 5), -4.25, 0.4, { new: "SideBulge", color: CASTDARK });
  for (const x of [-1.4, -4.8, -8.2]) for (const y of [1.5, -3.2]) bolt(m, `SideBolt${x}${y}`, "z", [x, y, -3.95], -1, 0.5);
  for (const x of [-1.35, -8.25]) bolt(m, `SideMid${x}`, "z", [x, -0.85, -3.95], -1, 0.5);
  for (const [i, [x, y, s]] of ([[-3.4, 0.2, 1], [-6.3, -1.4, -1]] as const).entries()) {
    m.lathe([[0, 0], [0.62, 0], [0.55, 0.3], [0.42, 0.35], [0.38, 0.95], [0, 0.95]], [x, y, -4.2], [0, 0, -1], { new: `ShiftShaft${i}`, color: BARE });
    m.extrude("z", [...arc(x, y, 0.5, s > 0 ? 180 : 0, s > 0 ? 360 : 180, 10), ...arc(x + 0.2, y + s * 3, 0.32, s > 0 ? 0 : 180, s > 0 ? 180 : 360, 8)], -5.08, 0.2, { new: `Lever${i}`, color: BARE });
    m.cyl([x + 0.2, y + s * 3, -6], [0, 0, 1], 0.17, 2, { cut: `Lever${i}` });
    bolt(m, `LeverNut${i}`, "z", [x, y, -5.08], -1, 0.56);
  }
  bolt(m, "FillPlug", "z", [-6.2, -2.6, 2.45], 1, 0.8);
  bolt(m, "DrainPlug", "y", [-5.2, -5.5, 0], -1, 0.8);
  // Extension housing with the pad of the rear engine mount and the speedometer drive.
  m.lathe([...rounded([[0, E + 0.05], [3.45, E + 0.05], [3.45, E - 0.45], [3.0, E - 0.65], [2.4, E - 2.2], [1.95, E - 4.5], [1.75, T + 2.3], [1.75, T + 1.7], [1.95, T + 1.5], [1.95, T]], 0.3, 3, false), [0, T]], [0, 0, 0], AX, { new: "Extension", color: CAST });
  m.lathe([[0, T - 0.3], [1.45, T - 0.3], [1.7, T - 0.1], [1.7, T + 0.1], [0, T + 0.1]], [0, 0, 0], AX, { new: "Seal", color: BLACK });
  for (const a of [40, 90, 140, 215, 325]) { const r = 3.05, z = r * Math.cos((a * Math.PI) / 180), y = r * Math.sin((a * Math.PI) / 180); m.cyl([E - 0.75, y, z], AX, 0.42, 0.5, { new: `ExtEar${a}`, color: CAST }); bolt(m, `ExtBolt${a}`, "x", [E - 0.75, y, z], -1, 0.56); }
  for (const a of [45, 135, 225, 315]) { m.extrude("z", [[E - 0.4, 2.9], [E - 2.2, 2.75], [E - 6.5, 1.9], [E - 6.5, 1.4], [E - 0.4, 1.4]], -0.12, 0.24, { new: `ExtRib${a}`, color: CAST }); tip(m, [`ExtRib${a}`], [1, 0, 0], a + 12); }
  m.cyl([E - 7.2, 0.9, -0.6], [0, 0, -1], 0.7, 2.0, { new: "SpeedoBoss", color: CAST });
  m.cyl([E - 7.2, 0.9, -2.5], [0, 0, -1], 0.42, 0.8, { new: "SpeedoNut", color: BARE });
  // Rear engine mount: bracket on the extension, rubber block, and the pad on the frame's tube.
  m.extrude("x", [[-2.1, -2.2], [2.1, -2.2], [2.1, -5.95], [-2.1, -5.95]], E - 1.75, 0.3, { new: "MountPlate", color: CASTDARK });
  m.extrude("z", [[E - 1.75, -5.65], [E - 1.75, -5.95], [E + 4.7, -6.05], [E + 4.7, -5.75]], -2.1, 4.2, { new: "MountArm", color: CASTDARK });
  for (const z of [-1.4, 1.4]) bolt(m, `MountBolt${z}`, "x", [E - 1.75, -2.75, z], -1, 0.62);
  m.extrude("z", rounded([[E + 1.9, -8.45], [E + 4.7, -8.45], [E + 4.5, -6.05], [E + 2.1, -6.05]], 0.25, 4), -1.7, 3.4, { new: "MountRubber", color: BLACK });
  // Input shaft with its ten splines, and the sleeve the release bearing slides on.
  m.lathe(rounded([[0.6, 0], [2.3, 0], [2.3, 0.3], [1.15, 0.5], [0.88, 0.8], [0.88, 3.6], [0.6, 3.6]], 0.1, 3), [0, 0, 0], AX, { new: "Sleeve", color: CAST });
  m.lathe([[0, 0], [0.5, 0], [0.5, 6.5], [0.33, 6.6], [0.33, 7.6], [0, 7.7]], [0, 0, 0], AX, { new: "Input", color: BARE });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI; m.extrude("x", [[0.08, 0.45], [0.08, 0.58], [-0.08, 0.58], [-0.08, 0.45]].map(([p, q]): P2 => [p * Math.cos(a) - q * Math.sin(a), p * Math.sin(a) + q * Math.cos(a)]), 4.1, 2.35, { new: `Spline${i}`, color: BARE }); }
  return m;
}
/** Fork of a universal joint at x = 0, opening toward -x·s, its ears on the `y` or `z` axis. */
const yoke = (m: Design, name: string, x: number, s: 1 | -1, axis: "y" | "z", color: number) => {
  const X = (d: number) => x + s * d, eye = arc(x, 0, 0.78, s > 0 ? 90 : -90, s > 0 ? 270 : 90, 12);
  for (const k of [-1, 1]) {
    m.extrude(axis, [...eye, [X(1.2), s > 0 ? -1.2 : 1.2], [X(1.9), s > 0 ? -1.2 : 1.2], [X(1.9), s > 0 ? 1.2 : -1.2], [X(1.2), s > 0 ? 1.2 : -1.2]], k > 0 ? 1.12 : -1.62, 0.5, { new: `${name}Ear${k}`, color });
    m.cyl(axis === "y" ? [x, 2 * k, 0] : [x, 0, 2 * k], axis === "y" ? [0, -k, 0] : [0, 0, -k], 0.5, 1.2, { cut: `${name}Ear${k}` });
  }
  m.lathe(rounded([[0, 1.35], [1.62, 1.35], [1.66, 1.8], [1.45, 2.2], [0, 2.2]], 0.15, 3), [x, 0, 0], [s, 0, 0], { new: `${name}Base`, color });
};
/** Drive shaft level along x, its rear joint at the origin. */
export const SHAFT_LENGTH = 53.06;
export function driveShaft() {
  const m = new Design(0.2), L = SHAFT_LENGTH, TUBE = 0x56585b;
  m.cyl([2.2, 0, 0], [1, 0, 0], 1.375, L - 4.4, { new: "Tube", color: TUBE });
  yoke(m, "Rear", 0, 1, "y", CAST); yoke(m, "Front", L, -1, "y", CAST);
  for (const [i, x] of [2.2, L - 2.2].entries()) m.lathe([[1.3, -0.14], [1.4, -0.13], [1.5, -0.05], [1.5, 0.05], [1.4, 0.13], [1.3, 0.14]], [x, 0, 0], [1, 0, 0], { new: `Weld${i}`, color: TUBE });
  for (const [i, x] of [4.2, L - 4.6].entries()) m.extrude("x", [...arc(0, 0, 1.5, 60, 100, 5), ...arc(0, 0, 1.36, 100, 60, 5)], x, 1.1, { new: `Balance${i}`, color: BARE });
  return m;
}
/** Cross with four caps. `wings`: the caps on z carry lugs that bolt to the pinion flange. */
const joint = (wings: boolean) => () => {
  const m = new Design(0.15);
  m.box([0, 0, 0], [0.95, 0.95, 0.95], { new: "Cross", color: BARE });
  m.fillet("Cross", 0.2, [0.475, 0.475, 0], [0.475, -0.475, 0], [-0.475, 0.475, 0], [-0.475, -0.475, 0]);
  for (const [i, d] of ([[0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as P3[]).entries()) {
    const lug = wings && i > 1;
    m.lathe([[0, 0.4], [0.36, 0.4], [0.32, 0.9], [0, 0.9]], [0, 0, 0], d, { new: `Arm${i}`, color: BARE });
    m.lathe(rounded([[0.31, 0.78], [0.47, 0.78], [0.47, 0.92], [0.31, 0.92]], 0.04, 2), [0, 0, 0], d, { new: `Seal${i}`, color: BLACK });
    m.lathe(rounded([[0, 0.92], [0.5, 0.92], [0.5, 1.5], [0.42, 1.5625], [0, 1.5625]], 0.04, 2), [0, 0, 0], d, { new: `Cap${i}`, color: 0xd2d5d8 });
    if (!lug) m.lathe([[0.3, 1.5625], [0.5, 1.5625], [0.5, 1.62], [0.3, 1.62]], [0, 0, 0], d, { new: `Ring${i}`, color: 0x55585a });
    else {
      const z = i === 2 ? 1 : -1;
      m.extrude("z", [...arc(0, 0.86, 0.36, 20, 160, 8), ...arc(0, 0, 0.64, 130, 230, 8).map((p) => p), ...arc(0, -0.86, 0.36, 200, 340, 8), ...arc(0, 0, 0.64, -50, 50, 8)], z > 0 ? 1.08 : -1.5, 0.42, { new: `Wing${i}`, color: CAST });
      for (const y of [-0.86, 0.86]) m.cyl([0, y, z * 1.8], [0, 0, -z], 0.17, 1, { cut: `Wing${i}` });
    }
  }
  return m;
};
/** Fork that slides on the transmission's output shaft. Origin at the front joint, ears on z. */
export function slipYoke() {
  const m = new Design(0.2);
  yoke(m, "Slip", 0, 1, "z", CAST);
  m.lathe(rounded([[0, 2], [1.05, 2], [0.95, 2.6], [0.95, 5.2], [0, 5.2]], 0.1, 3), [0, 0, 0], [1, 0, 0], { new: "Sleeve", color: 0xb9bcbe });
  return m;
}

/**
 * Brakes, around the wheel center with +z away from the car. Where things sit was measured in Ford's photo of a front brake (p. 99, fig. 1) after
 * turning it by BRAKE_TILT, which makes both shoes mirror images: the whole assembly leans that much to the rear on the square of its four bolts.
 */
export const BRAKE_TILT = 12.5;
export const BRAKE = { plate: -2.75, shoe: -1.25, r: 4.98, anchor: 4.75, cylinder: 2.95, screw: -4.5, hold: [4.5, -1.4], hook: [4.35, 2.4], low: [1.8, -4.1], eccentric: [-3.95, 0.2], adjust: [-4.72, 0.74] } as const;
const LINING = 10.84; // in long, p. 151
const brakePlate = (rear: boolean) => () => {
  const m = new Design(0.25), P = BRAKE.plate, n = (name: string) => ({ new: name, color: 0x1c1c1e }), c = { cut: "Plate" };
  m.lathe(rounded([[1.5, -0.36], [2.75, -0.36], [3.05, -0.08], [5.2, -0.08], [5.35, -0.2], [5.62, -0.2], [5.7, 0.28], [5.9, 0.28], [5.9, 0.16], [5.8, 0.12], [5.74, -0.32], [5.3, -0.32], [5.15, -0.2], [3.1, -0.2], [2.8, -0.48], [1.5, -0.48]], 0.06, 3), [0, 0, P], [0, 0, 1], n("Plate"));
  const t = rear ? 0 : (BRAKE_TILT * Math.PI) / 180, on = ([x, y]: P2): P2 => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
  for (const a of [45, 135, 225, 315]) { const [[x, y]] = arc(0, 0, 2.2, a, a, 1); m.cyl([x, y, P], [0, 0, -1], 0.24, 0.8, c); }
  m.extrude("z", rounded([[-0.5, -4.3], [0.5, -4.3], [0.5, -4.75], [-0.5, -4.75]], 0.2, 4).map(on), P - 0.5, 1, c); // slot for the adjusting tool
  for (const [i, p] of ([[4.6, 1.5], [4.55, -0.6], [3.2, -3.5], [-4.6, 1.5], [-4.55, -0.6], [-3.2, -3.5]] as P2[]).entries()) { const [x, y] = on(p); m.lathe(rounded([[0, -0.12], [0.5, -0.12], [0.36, 0.2], [0, 0.2]], 0.06, 3), [x, y, P], [0, 0, 1], n(`Ledge${i}`)); }
  for (const x of [-3.05, 3.05]) { const [a, b] = on([x, -1.9]); m.lathe(rounded([[0, -0.3], [0.45, -0.3], [0.7, -0.14], [0.7, -0.06], [0.5, -0.1], [0.4, -0.2], [0, -0.2]], 0.04, 2), [a, b, P], [0, 0, 1], n(`Boss${x}`)); }
  m.extrude("z", rounded([[-1.5, 2.45], [1.5, 2.45], [1.5, 3.5], [-1.5, 3.5]], 0.4, 5).map(on), P - 0.16, 0.32, n("CylinderSeat"));
  m.extrude("z", rounded([[-0.8, 4.2], [0.8, 4.2], [0.55, 5.3], [-0.55, 5.3]], 0.25, 4).map(on), P - 0.34, 0.5, n("AnchorSeat"));
  return m;
};
const brakeShoe = (thick: number, width: number, parking = false) => () => {
  const m = new Design(0.2), { r: R, shoe: Z } = BRAKE, half = (LINING / (2 * R)) * (180 / Math.PI), r1 = R - thick, r0 = r1 - 0.11, TABLE = 0x3a3a38;
  m.extrude("z", [...arc(0, 0, R, -half, half, 40), ...arc(0, 0, r1, half, -half, 40)], Z - width / 2, width, { new: "Lining", color: 0x6b5b48 });
  m.extrude("z", [...arc(0, 0, r1, -71, 74, 44), ...arc(0, 0, r0, 74, -71, 44)], Z - width / 2, width, { new: "Table", color: TABLE });
  const web: P2[] = [...arc(0, 0, r0 + 0.03, -70, 78, 40), [0.55, 5.1], ...arc(0, BRAKE.anchor, 0.33, 60, -50, 6), [0.75, 4.2], [1.75, 3.55], [2.3, 3.2], [2.2, 2.8], [2.55, 2.65], [2.75, 2.9], [3.45, 2.2], [3.35, 1.4], [3.85, 0.9], [3.95, 0], [3.85, -1.4], [3.2, -2.6], [2.1, -3.55], [1.5, -3.85], [1.35, -4.2], [1.75, -4.3], [1.75, -4.65]];
  m.extrude("z", web, Z - 0.1, 0.2, { new: "Web", color: TABLE });
  for (const [x, y, r] of [[2.85, 3.82, 0.2], [4.55, 0.8, 0.12], [2.74, -3.74, 0.24], [BRAKE.low[0], BRAKE.low[1], 0.12], [BRAKE.hold[0] - 0.15, BRAKE.hold[1], 0.16], [BRAKE.hook[0] - 0.12, BRAKE.hook[1] - 0.05, 0.12]]) m.cyl([x, y, -3], [0, 0, 1], r, 3, { cut: "Web" });
  // Rivets, sunk below the face of the lining.
  for (const [i, a] of [-54, -38, -21, 0, 21, 38, 54].entries()) for (const k of [-1, 1]) {
    const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), z = Z + k * width * 0.29, d: P3 = [-c, -s, 0];
    m.cyl([(R + 0.05) * c, (R + 0.05) * s, z], d, 0.19, 0.05 + thick * 0.55, { cut: "Lining" });
    m.lathe([[0, thick * 0.4], [0.17, thick * 0.45], [0.17, thick * 0.65], [0.08, thick * 0.65], [0.08, thick + 0.15], [0, thick + 0.15]], [R * c, R * s, z], d, { new: `Rivet${i}${k}`, color: 0xb8963f });
  }
  if (parking) { // lever on the back of the rear shoe, pulled by the cable at its lower end
    m.extrude("z", rounded([[2.75, 3.65], [3.2, 4.1], [3.6, 3.6], [3.75, 2.4], [3.55, 0.6], [2.6, -2.2], [2.2, -2.15], [2.35, -0.8], [3.0, 1.4], [3.05, 2.6]], 0.2, 4), Z - 0.27, 0.15, { new: "Lever", color: 0x55585a });
    m.lathe([[0, -0.36], [0.26, -0.36], [0.26, -0.3], [0.15, -0.28], [0.15, 0.12], [0.24, 0.14], [0.24, 0.2], [0, 0.2]], [3.2, 3.68, Z], [0, 0, 1], { new: "LeverPin", color: BARE });
  }
  return m;
};
/** Star wheel adjuster along x at the bottom of the shoes, its star toward +x. */
export function brakeAdjuster() {
  const m = new Design(0.15), AX: P3 = [1, 0, 0], o: P3 = [0, BRAKE.screw, BRAKE.shoe], cut = (b: string, x: number) => m.box([x, BRAKE.screw, BRAKE.shoe], [0.5, 0.7, 0.22], { cut: b });
  m.lathe(rounded([[0, -1.72], [0.22, -1.72], [0.27, -1.4], [0.3, -1.3], [0.3, 0.35], [0.24, 0.4], [0, 0.4]], 0.04, 2), o, AX, { new: "Tube", color: BARE });
  m.lathe([[0, 0.3], [0.19, 0.3], [0.19, 1.15], [0.26, 1.15], [0.26, 1.35], [0.2, 1.4], [0.2, 1.72], [0, 1.72]], o, AX, { new: "Screw", color: 0xd2d5d8 });
  const star: P2[] = Array.from({ length: 24 }, (_, i): P2[] => [[0, 0.44], [0.25, 0.54], [0.55, 0.54], [0.8, 0.44]].map(([f, r]): P2 => { const a = ((i + f) / 24) * 2 * Math.PI; return [BRAKE.shoe + r * Math.cos(a), BRAKE.screw + r * Math.sin(a)]; })).flat();
  m.extrude("x", star, 0.7, 0.22, { new: "Star", color: CAST });
  cut("Tube", -1.75); cut("Screw", 1.75);
  return m;
}
/** Pin, spring seat and cup that hold a shoe against the plate, along z at the origin of the shoe's web. */
export function brakeHoldDown() {
  const m = new Design(0.12), Z: P3 = [0, 0, 1], back = BRAKE.plate - BRAKE.shoe;
  m.lathe([[0, back - 0.26], [0.2, back - 0.24], [0.2, back - 0.18], [0.075, back - 0.16], [0.075, 0.78], [0.12, 0.8], [0.12, 0.86], [0, 0.88]], [0, 0, 0], Z, { new: "Pin", color: BARE });
  m.lathe(rounded([[0.09, 0.66], [0.22, 0.66], [0.3, 0.78], [0.42, 0.78], [0.42, 0.72], [0.34, 0.72], [0.25, 0.6], [0.09, 0.6]], 0.02, 2), [0, 0, 0], Z, { new: "Cup", color: BARE });
  m.lathe([[0.09, 0.1], [0.42, 0.1], [0.42, 0.18], [0.36, 0.18], [0.36, 0.15], [0.09, 0.15]], [0, 0, 0], Z, { new: "Seat", color: BARE });
  return m;
}
/** Front hub with its five studs and the grease cap. `face` is where the drum and wheel sit. */
export const HUB_FACE = 0.112;
export function frontHub() {
  const m = new Design(0.2), Z: P3 = [0, 0, 1], f = HUB_FACE;
  m.lathe(rounded([[1.0, -2.55], [1.5, -2.55], [1.5, -1.35], [1.3, -1.0], [1.3, f - 0.7], [1.5, f - 0.5], [2.85, f - 0.46], [2.95, f - 0.4], [2.95, f - 0.17], [1.45, f - 0.17], [1.36, f - 0.05], [1.36, 1.5], [1.22, 1.9], [0.8, 1.9], [0.8, 1.1], [0.65, 1.1], [0.65, -1.7], [1.0, -1.75]], 0.07, 3), [0, 0, 0], Z, { new: "Hub", color: CAST });
  for (let i = 0; i < 5; i++) { const [[x, y]] = arc(0, 0, 2.25, i * 72, i * 72, 1); m.lathe(rounded([[0, f - 0.62], [0.42, f - 0.62], [0.42, f - 0.45], [0.25, f - 0.43], [0.25, f + 0.85], [0.19, f + 0.93], [0, f + 0.93]], 0.03, 2), [x, y, 0], Z, { new: `Stud${i}`, color: BARE }); }
  m.lathe(rounded([[0, 3.05], [0.45, 3.02], [0.86, 2.75], [0.95, 2.3], [0.97, 2.02], [1.22, 2.0], [1.22, 1.9], [0.8, 1.9], [0.8, 1.75], [0, 1.75]], 0.06, 3), [0, 0, 0], Z, { new: "GreaseCap", color: BARE });
  return m;
}
/** Rear wheel cylinder, 7/8 in bore, with its boots and push rods. Origin on the bore. */
export function rearCylinder() {
  const m = new Design(0.2), AX: P3 = [1, 0, 0];
  m.lathe(rounded([[0, -1.0], [0.68, -1.0], [0.68, -0.78], [0.6, -0.7], [0.6, 0.7], [0.68, 0.78], [0.68, 1.0], [0, 1.0]], 0.05, 3), [0, 0, 0], AX, { new: "Body", color: CAST });
  m.box([0, 0, -0.75], [1.7, 0.9, 0.7], { new: "Pad", color: CAST });
  m.cyl([0.3, 0.5, -0.3], [0, 0.6, -0.8], 0.13, 0.9, { new: "Bleeder", color: BARE });
  for (const k of [-1, 1]) {
    m.lathe(rounded([[0, 0.8], [0.72, 0.8], [0.74, 1.02], [0.56, 1.14], [0.56, 1.26], [0.3, 1.42], [0.14, 1.42], [0, 1.42]], 0.05, 3), [0, 0, 0], [k, 0, 0], { new: `Boot${k}`, color: BLACK });
    m.cyl([k * 1.3, 0, 0], [k, 0, 0], 0.13, 1.0, { new: `Rod${k}`, color: BARE });
  }
  return m;
}

/**
 * Steering box around the middle of the worm: +y up the column, -x along the sector shaft to the pitman arm, -z to the frame rail.
 * The sector shaft passes the worm on the engine side. Its largest diameter, 1.1245 in, is printed on p. 152.
 */
export const STEER = { sector: 1.95, end: -6.9, arm: 3.4, ball: 0.9, shaft: 1.1245 / 2 } as const;
export function steeringBox() {
  const m = new Design(0.2), Y: P3 = [0, 1, 0], S = STEER.sector, n = (name: string, color = CASTDARK) => ({ new: name, color });
  m.lathe(rounded([[0, -2.75], [1.55, -2.75], [1.55, -2.4], [1.42, -2.3], [1.42, 2.2], [1.3, 2.7], [1.0, 3.0], [1.0, 3.35], [0, 3.35]], 0.12, 3), [0, 0, 0], Y, n("Barrel"));
  m.lathe(rounded([[0, -6.2], [0.95, -6.2], [0.95, -5.7], [0.86, -5.5], [0.9, -3.0], [1.15, -1.9], [1.75, -1.3], [1.75, 1.35], [0, 1.35]], 0.12, 3), [0, 0, S], [1, 0, 0], n("SectorHousing"));
  m.box([-0.05, 0, 0.95], [2.6, 3.2, 2.0], n("Bridge"));
  m.fillet("Bridge", 0.35, [1.25, 1.6, 0.95], [1.25, -1.6, 0.95], [-1.35, 1.6, 0.95], [-1.35, -1.6, 0.95]);
  for (const b of ["Barrel", "Bridge", "SectorHousing"]) { m.cyl([0, -4, 0], Y, 1.1, 8, { cut: b }); m.cyl([-1.1, 0, S], [1, 0, 0], 1.45, 2.3, { cut: b }); }
  m.cyl([-7, 0, S], [1, 0, 0], STEER.shaft + 0.01, 7, { cut: "SectorHousing" });
  // Foot on the frame, with its upper, center and lower bolts.
  const feet: P2[] = [[-1.9, 1.75], [-2.3, 0], [-0.9, -2.3]];
  m.extrude("z", rounded([[-2.6, 2.35], [0.6, 2.5], [1.3, 1.6], [1.3, -2.0], [0.2, -2.9], [-1.6, -2.9], [-2.95, -0.2]], 0.5, 5), -2.0, 0.45, n("Foot"));
  m.extrude("z", rounded([[-1.4, 1.7], [0.9, 1.7], [0.9, -1.9], [-1.0, -1.9]], 0.4, 4), -1.6, 1.0, n("FootWeb"));
  m.cyl([0, -4, 0], Y, 1.1, 8, { cut: "FootWeb" });
  for (const [i, [x, y]] of feet.entries()) { m.cyl([x, y, -2.1], [0, 0, 1], 0.45, 0.75, n(`Spot${i}`)); bolt(m, `FrameBolt${i}`, "z", [x, y, -1.35], 1, 0.75); }
  // Cover at the lower end of the worm, with the shims that set its bearings.
  m.lathe([[0, -2.83], [1.5, -2.83], [1.5, -2.75], [0, -2.75]], [0, 0, 0], Y, n("Shims", 0xb8963f));
  m.lathe(rounded([[0, -3.2], [0.8, -3.2], [0.95, -3.05], [1.55, -3.05], [1.55, -2.83], [0, -2.83]], 0.05, 3), [0, 0, 0], Y, n("EndCover"));
  for (const a of [45, 135, 225, 315]) { const [[x, z]] = arc(0, 0, 1.24, a, a, 1); bolt(m, `EndBolt${a}`, "y", [x, -3.05, z], -1, 0.44); }
  // Cover over the sector, with the lash adjuster and its lock nut, and the filler plug.
  m.extrude("x", rounded([[S - 1.85, -1.75], [S + 1.75, -1.75], [S + 1.75, 1.75], [S - 1.85, 1.75]], 0.55, 5).map(([z, y]): P2 => [z, y]), 1.35, 0.28, n("SideCover"));
  for (const y of [-1.35, 1.35]) for (const z of [S - 1.4, S + 1.35]) bolt(m, `SideBolt${y}${z}`, "x", [1.63, y, z], 1, 0.5);
  m.lathe(rounded([[0, 1.6], [0.75, 1.6], [0.65, 1.95], [0, 1.95]], 0.06, 3), [0, 0, S], [1, 0, 0], n("AdjusterBoss"));
  m.extrude("x", hexagon(0.8, S, 0), 1.95, 0.28, n("LockNut", BARE));
  m.cyl([1.95, 0, S], [1, 0, 0], 0.22, 0.6, n("Adjuster", BARE)); m.box([2.6, 0, S], [0.2, 0.06, 0.6], { cut: "Adjuster" });
  bolt(m, "Filler", "z", [0.55, 1.0, 1.95], 1, 0.6);
  // Clamp that holds the column jacket.
  m.lathe(rounded([[0.98, 3.0], [1.2, 3.0], [1.2, 3.75], [0.98, 3.75]], 0.04, 2), [0, 0, 0], Y, n("Clamp", BARE));
  for (const x of [-0.16, 0.16]) m.box([x, 3.37, 1.42], [0.12, 0.6, 0.6], n(`ClampEar${x}`, BARE));
  m.cyl([-0.5, 3.37, 1.48], [1, 0, 0], 0.12, 1, n("ClampBolt", BARE));
  return m;
}
/** Sector shaft with the two tooth roller in its fork. Same frame as the box. */
export function steeringSector() {
  const m = new Design(0.12), S = STEER.sector, r = STEER.shaft, AX: P3 = [1, 0, 0], roll: P3 = [0, 0, 1.36];
  m.lathe(rounded([[0, STEER.end - 0.55], [0.36, STEER.end - 0.55], [0.36, STEER.end], [0.5, STEER.end + 0.05], [0.53, STEER.end + 1.0], [r, STEER.end + 1.1], [r, -0.55], [0, -0.55]], 0.03, 2), [0, 0, S], AX, { new: "Shaft", color: BARE });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 360, [[y, z]] = arc(0, 0, 0.52, a, a, 1); m.cyl([STEER.end + 0.05, y, S + z], AX, 0.035, 0.95, { new: `Spline${i}`, color: BARE }); }
  m.box([0, 0, S + 0.05], [1.2, 1.5, 0.95], { new: "Head", color: BARE });
  m.fillet("Head", 0.25, [0.6, 0.75, S], [0.6, -0.75, S], [-0.6, 0.75, S], [-0.6, -0.75, S]);
  for (const y of [-0.62, 0.62]) m.box([0, y, 1.45], [0.75, 0.22, 0.75], { new: `Fork${y}`, color: BARE });
  m.cyl([0, -0.46, 1.36], [0, 1, 0], 0.66, 0.92, { cut: "Head" });
  m.lathe(rounded([[0.2, -0.45], [0.38, -0.45], [0.42, -0.4], [0.58, -0.28], [0.58, -0.2], [0.42, -0.06], [0.42, 0.06], [0.58, 0.2], [0.58, 0.28], [0.42, 0.4], [0.38, 0.45], [0.2, 0.45]], 0.03, 2), roll, [0, 1, 0], { new: "Roller", color: 0xb9bcbe });
  m.cyl([0, -0.78, 1.36], [0, 1, 0], 0.2, 1.56, { new: "RollerPin", color: BARE });
  for (const [i, x] of [-1.6, -5.2].entries()) for (let k = 0; k < 18; k++) { const [[y, z]] = arc(0, 0, r + 0.06, k * 20, k * 20, 1); m.cyl([x, y, S + z], AX, 0.055, 0.75, { new: `Needle${i}-${k}`, color: 0xd2d5d8 }); }
  return m;
}
/** Steering arm (pitman) or idler arm: hub at the origin with its shaft along y, the eye `STEER.arm` away along +x. */
const linkArm = (idler: boolean) => () => {
  const m = new Design(0.2), L = STEER.arm, n = (name: string) => ({ new: name, color: CAST });
  m.lathe(rounded([[0, -0.5], [0.88, -0.5], [0.98, -0.3], [0.98, 0.35], [0.85, 0.5], [0, 0.5]], 0.1, 3), [0, 0, 0], [0, 1, 0], n("Hub"));
  m.extrude("y", [...arc(0, 0, 0.8, 100, 260, 10), [1.4, -0.5], ...arc(L, 0, 0.6, -80, 80, 10), [1.4, 0.5]], -0.3, 0.6, n("Arm"));
  m.extrude("z", rounded([[-2, -0.35], [1.1, -0.35], [L - 0.9, 0.05], [5, 0.05], [5, 1], [-2, 1]], 0.4, 4), -2, 4, { cut: "Arm" }); keepInside(m);
  m.lathe(rounded([[0, -0.28], [0.62, -0.28], [0.66, 0], [0.62, 0.34], [0, 0.34]], 0.08, 3), [L, 0, 0], [0, 1, 0], n("Eye"));
  bolt(m, "HubNut", "y", [0, -0.5, 0], -1, idler ? 0.95 : 1.25);
  m.lathe(rounded([[0, -0.75], [0.2, -0.75], [0.22, -0.3], [0.32, 0.4], [0.3, 0.55], [0, 0.6]], 0.04, 2), [L, 0, 0], [0, 1, 0], { new: "Stud", color: BARE });
  m.extrude("y", hexagon(0.7, L, 0), -0.62, 0.32, { new: "StudNut", color: BARE });
  return m;
};
/** Bracket of the idler arm on the right rail: the arm's hub turns under it. Same tilt as the box, the rail at z = `RAIL_GAP`. */
export const RAIL_GAP = 3.95;
export function idlerBracket() {
  const m = new Design(0.2), G = RAIL_GAP, n = (name: string, color = CAST) => ({ new: name, color }), Y: P3 = [0, 1, 0];
  m.lathe(rounded([[0, 0.72], [0.82, 0.72], [0.78, 1.0], [0.78, 2.7], [0.6, 2.95], [0, 2.95]], 0.08, 3), [0, 0, 0], Y, n("Barrel"));
  m.cyl([0, 0.4, 0], Y, 0.42, 0.4, n("Pivot", BARE));
  for (const y of [0.5, 2.95]) m.lathe(rounded([[0.4, y], [0.86, y], [0.86, y + 0.2], [0.4, y + 0.2]], 0.06, 2), [0, 0, 0], Y, n(`Bush${y}`, BLACK));
  m.extrude("z", rounded([[-1.4, 1.2], [1.0, 1.7], [2.1, 2.6], [2.1, 3.7], [-0.2, 4.6], [-1.3, 4.0]], 0.45, 5), G - 0.32, 0.32, n("Plate"));
  m.extrude("y", [[-0.55, 0.3], [0.55, 0.3], [0.85, G - 0.2], [-0.85, G - 0.2]], 1.7, 1.0, n("Web"));
  m.extrude("z", [[-0.14, 1.3], [0.14, 1.3], [0.14, 4.3], [-0.14, 4.3]], 0.6, G - 0.8, n("Rib"));
  m.extrude("x", [[-1, 2.6], [0.9, 2.6], [G - 0.3, 4.4], [G + 1, 4.4], [G + 1, 0], [-1, 0]], -1, 2, { cut: "Rib" }); keepInside(m);
  for (const [i, [x, y]] of ([[-1.0, 1.55], [1.5, 3.1], [-0.5, 3.85]] as P2[]).entries()) bolt(m, `Bolt${i}`, "z", [x, y, G - 0.32], -1, 0.75);
  return m;
}
/** Rod from the steering arm to the idler arm, drawn level across the car around its middle, with `half` to each end stud and the ends bent up by `rise`. */
export const ROD = { half: 12.8 - STEER.sector, rise: 0.8, joints: 4.0 } as const;
export function crossRod() {
  const m = new Design(0.2), { half: H, rise: R, joints: J } = ROD, DARK = 0x3a3c3f;
  m.pipe([0, 0, 0], [0, 0, 1], [0, 1, 0], [[-H + 0.5, R], [-H + 1.3, R], [-H + 2.9, 0], [H - 2.9, 0], [H - 1.3, R], [H - 0.5, R]], 0.94, 1.2, { new: "Rod", color: DARK });
  for (const k of [-1, 1]) {
    m.lathe(rounded([[0, -0.42], [0.7, -0.42], [0.78, -0.2], [0.78, 0.3], [0.6, 0.52], [0, 0.55]], 0.08, 3), [0, R, k * H], [0, 1, 0], { new: `Socket${k}`, color: DARK });
    m.extrude("y", rounded([[-0.62, k * (J - 0.75)], [0.62, k * (J - 0.75)], [0.62, k * (J + 0.75)], [-0.62, k * (J + 0.75)]], 0.2, 4), -0.46, 0.92, { new: `Boss${k}`, color: DARK });
  }
  return m;
}
/** Inner half of a tie rod, ball at the origin, the wheel toward +z, its stud through the cross rod toward -x. Bent ahead of the rod by `bend`. */
export const TIE = { bend: 0.45, from: 3.4 } as const;
export function tieRodInner() {
  const m = new Design(0.2), X: P3 = [1, 0, 0], DARK = 0x3a3c3f;
  m.lathe(rounded([[0, 0.62], [0.5, 0.6], [0.7, 0.4], [0.72, -0.3], [0.5, -0.52], [0, -0.52]], 0.08, 3), [0, 0, 0], X, { new: "Socket", color: DARK });
  m.lathe(rounded([[0.2, -0.5], [0.6, -0.5], [0.62, -0.62], [0.34, -0.85], [0.2, -0.85]], 0.05, 3), [0, 0, 0], X, { new: "Seal", color: BLACK });
  m.lathe([[0, -0.4], [0.3, -0.5], [0.24, -1.8], [0.19, -1.85], [0.19, -2.4], [0, -2.4]], [0, 0, 0], X, { new: "Stud", color: BARE });
  m.extrude("x", hexagon(0.7, 0, 0), -2.2, 0.36, { new: "Nut", color: BARE });
  m.pipe([0, 0, 0], [0, 0, 1], [1, 0, 0], [[0.5, 0], [1.7, 0], [TIE.from, TIE.bend], [10.6, TIE.bend * (1 - (10.6 - TIE.from) / 16.83)]], 0.72, 2.2, { new: "Rod", color: DARK });
  return m;
}
/** Adjusting sleeve with its two clamps, along z around the origin. */
export function tieSleeve() {
  const m = new Design(0.2), Z: P3 = [0, 0, 1], L = 2.7;
  m.lathe([[0.36, -L], [0.5, -L], [0.5, L], [0.36, L]], [0, 0, 0], Z, { new: "Sleeve", color: 0x6f7376 });
  m.box([0, -0.45, 0], [0.12, 0.4, 2 * L + 1], { cut: "Sleeve" });
  for (const k of [-1, 1]) {
    const z = k * (L - 0.6);
    m.extrude("z", [...arc(0, 0, 0.64, -60, 240, 24), [-0.32, -1.1], [-0.17, -1.1], [-0.17, -0.5], ...arc(0, 0, 0.5, 250, -70, 24), [0.17, -0.5], [0.17, -1.1], [0.32, -1.1]], z - 0.24, 0.48, { new: `Clamp${k}`, color: BARE });
    m.cyl([-0.6, -0.85, z], [1, 0, 0], 0.14, 1.2, { new: `ClampBolt${k}`, color: BARE });
    m.extrude("x", hexagon(0.48, z, -0.85), 0.32, 0.2, { new: `ClampNut${k}`, color: BARE });
    m.extrude("x", hexagon(0.48, z, -0.85), -0.52, 0.2, { new: `ClampHead${k}`, color: BARE });
  }
  return m;
}
/** Outer end of a tie rod, ball at the origin, its stud up into the spindle arm, its thread toward -z. */
export function tieRodEnd() {
  const m = new Design(0.15), Y: P3 = [0, 1, 0], DARK = 0x3a3c3f;
  m.lathe(rounded([[0, -0.68], [0.45, -0.66], [0.68, -0.45], [0.72, 0.25], [0.52, 0.5], [0, 0.5]], 0.08, 3), [0, 0, 0], Y, { new: "Socket", color: DARK });
  m.lathe(rounded([[0.2, 0.48], [0.62, 0.48], [0.64, 0.6], [0.34, 0.86], [0.2, 0.86]], 0.05, 3), [0, 0, 0], Y, { new: "Seal", color: BLACK });
  m.lathe([[0, 0.4], [0.31, 0.5], [0.24, 1.75], [0.19, 1.8], [0.19, 2.35], [0, 2.35]], [0, 0, 0], Y, { new: "Stud", color: BARE });
  m.extrude("y", hexagon(0.7, 0, 0), 1.75, 0.42, { new: "Nut", color: BARE });
  m.lathe([[0, 0.4], [0.5, 0.5], [0.4, 1.2], [0.345, 1.25], [0.345, 6.4], [0, 6.45]], [0, 0, 0], [0, 0, -1], { new: "Shank", color: BARE });
  return m;
}

/**
 * Reverse-flow muffler lying along x, its middle at the origin. Ford's specification sheet gives the type and the 2 in pipes; the size is estimated.
 * The inlet (+x) sits toward the car's middle and the outlet (-x) toward the rail, as the two passages of a reverse-flow muffler lie side by side.
 */
export const MUFFLER = { half: 10, w: 8, h: 4.4, inlet: -1.6, outlet: 1.6, neck: 1.9 } as const;
export function exhaustMuffler() {
  const m = new Design(0.2), { half: H, w, h } = MUFFLER, STEEL = 0x8f8b84, SEAM = 0x7d7973, r = h / 2, flat = w / 2 - r;
  const oval = (e: number): P2[] => [...arc(flat, 0, r + e, -90, 90, 20), ...arc(-flat, 0, r + e, 90, 270, 20)];
  m.extrude("x", oval(0), -H, 2 * H, { new: "Shell", color: STEEL });
  // Rolled seams at the ends, the pressed heads sunk behind them, and the lap along the top of the wrapper.
  for (const k of [-1, 1]) {
    m.extrude("x", oval(0.16), k > 0 ? H - 0.32 : -H, 0.32, { new: `Seam${k}`, color: SEAM });
    m.fillet(`Seam${k}`, 0.1, [k * H, r + 0.16, 0], [k * (H - 0.32), r + 0.16, 0]);
    for (const b of ["Shell", `Seam${k}`]) m.extrude("x", oval(-0.14), k > 0 ? H - 0.22 : -H - 0.1, 0.32, { cut: b });
  }
  for (const x of [-5, 0, 5]) { m.extrude("x", oval(0.07), x - 0.2, 0.4, { new: `Bead${x}`, color: STEEL }); m.fillet(`Bead${x}`, 0.06, [x + 0.2, r + 0.07, 0], [x - 0.2, r + 0.07, 0]); }
  m.box([0, r + 0.02, -0.6], [2 * H - 0.7, 0.09, 0.9], { new: "Lap", color: STEEL });
  for (let i = 0; i < 18; i++) m.lathe([[0, 0], [0.1, 0], [0.07, 0.035], [0, 0.045]], [-H + 1.1 + i * 1.05, r + 0.065, -0.6], [0, 1, 0], { new: `Spot${i}`, color: SEAM });
  // Necks, slit so the clamps can close them on the pipes.
  for (const [k, z] of [[1, MUFFLER.inlet], [-1, MUFFLER.outlet]] as const) {
    m.lathe(rounded([[1.0, H - 0.5], [1.35, H - 0.5], [1.35, H - 0.22], [1.12, H], [1.12, H + MUFFLER.neck], [1.0, H + MUFFLER.neck]], 0.06, 3), [0, 0, z], [k, 0, 0], { new: `Neck${k}`, color: STEEL });
    m.box([k * (H + MUFFLER.neck - 0.4), 0, z], [1.0, 3, 0.1], { cut: `Neck${k}` });
  }
  m.cyl([-H + 0.5, -r - 0.5, 0], [0, 1, 0], 0.07, 0.6, { cut: "Shell" }); // drain hole
  return m;
}
/** Guillotine clamp around a 2 in pipe along x: U-bolt from below, saddle and two nuts on top. */
export function pipeClamp() {
  const m = new Design(0.12), R = 1.14, n = (name: string, color = 0x9b9ea1) => ({ new: name, color });
  m.pipe([0, 0, 0], [0, 0, 1], [0, 1, 0], [[-R - 0.16, 2.0], [-R - 0.16, 0], [-0.9, -0.96], [0, -R - 0.16], [0.9, -0.96], [R + 0.16, 0], [R + 0.16, 2.0]], 0.3, 0.45, n("UBolt", BARE));
  m.extrude("x", [[-1.75, 1.55], [-1.75, 1.0], [-R, 0.35], ...arc(0, 0, R, 162, 18, 16), [R, 0.35], [1.75, 1.0], [1.75, 1.55], [0.9, 1.7], [-0.9, 1.7]], -0.36, 0.72, n("Saddle"));
  for (const k of [-1, 1]) bolt(m, `Nut${k}`, "y", [0, 1.55, k * (R + 0.16)], 1, 0.5);
  return m;
}
/** Hanger: bracket bolted up to the frame or floor at y = `HANG`, a strip of rubber fabric, and the strap around the pipe at the origin. */
export const HANG = 3.1;
export function pipeHanger() {
  const m = new Design(0.15), n = (name: string, color = CASTDARK) => ({ new: name, color });
  m.extrude("x", [...arc(0, 0, 1.12, 115, 425, 28), [0.48, 1.75], [0.36, 1.75], ...arc(0, 0, 1.02, 70, -250, 28), [-0.36, 1.75], [-0.48, 1.75]], -0.5, 1, n("Strap"));
  m.extrude("z", rounded([[-0.5, 1.15], [0.5, 1.15], [0.5, HANG - 0.2], [-0.5, HANG - 0.2]], 0.12, 3), -0.16, 0.32, n("Rubber", BLACK));
  m.extrude("x", [[0.18, 2.1], [0.3, 2.1], [0.3, HANG - 0.12], [1.5, HANG - 0.12], [1.5, HANG], [0.18, HANG]], -0.5, 1, n("Bracket"));
  m.cyl([0, 1.45, -0.65], [0, 0, 1], 0.13, 1.3, n("StrapBolt", BARE)); bolt(m, "StrapNut", "z", [0, 1.45, 0.48], 1, 0.5);
  m.cyl([0, 2.45, -0.4], [0, 0, 1], 0.13, 0.9, n("UpperBolt", BARE)); bolt(m, "UpperNut", "z", [0, 2.45, 0.3], 1, 0.5);
  bolt(m, "FrameBolt", "y", [0, HANG - 0.12, 0.95], -1, 0.56);
  return m;
}
/** Two-bolt flange for a 2 in pipe, its face at the origin looking along +x, bolts on the z = y diagonal. */
export function exhaustFlange() {
  const m = new Design(0.12), q = Math.SQRT1_2, n = (name: string, color = CAST) => ({ new: name, color });
  const lobes: P2[] = [...arc(1.62 * q, 1.62 * q, 0.48, -20, 110, 10), ...arc(0, 0, 1.45, 85, 185, 10), ...arc(-1.62 * q, -1.62 * q, 0.48, 160, 290, 10), ...arc(0, 0, 1.45, 265, 365, 10)];
  m.extrude("x", lobes, -0.42, 0.42, n("Flange"));
  m.cyl([-1, 0, 0], [1, 0, 0], 1.01, 2, { cut: "Flange" });
  m.lathe([[0.95, 0], [1.3, 0], [1.3, 0.09], [0.95, 0.09]], [0, 0, 0], [1, 0, 0], n("Gasket", 0x6b6a64));
  for (const k of [-1, 1]) { m.cyl([-0.95, k * 1.62 * q, k * 1.62 * q], [1, 0, 0], 0.16, 1.3, n(`Stud${k}`, BARE)); bolt(m, `Nut${k}`, "x", [-0.42, k * 1.62 * q, k * 1.62 * q], -1, 0.56); }
  return m;
}

export const runningGear: Record<string, () => Design> = { carFrame, rearAxle, rearSpring, springClamp, rearShock, rearShackle, clutchHousing, transmission, driveShaft, uJointRear: joint(true), uJointFront: joint(false), slipYoke,
  brakePlateFront: brakePlate(false), brakePlateRear: brakePlate(true), shoePrimary: brakeShoe(3 / 16, 2.25), shoeSecondary: brakeShoe(15 / 64, 2.25), shoeRear: brakeShoe(3 / 16, 1.75), shoeRearLever: brakeShoe(3 / 16, 1.75, true), brakeAdjuster, brakeHoldDown, frontHub, rearCylinder,
  steeringBox, steeringSector, steeringArm: linkArm(false), idlerArm: linkArm(true), idlerBracket, crossRod, tieRodInner, tieSleeve, tieRodEnd,
  exhaustMuffler, pipeClamp, pipeHanger, exhaustFlange };

