// Fuel, cooling and exhaust. Tank outline, hose sizes, fan diameter and pipe diameter are sourced; see each part.
import { C, arc, box, circle, crisp, cyl, deg, hex, ink, inFrame, lathe, notModeled, part, pipe, ring, rod, rrect, skin, slab, spring, turn, v3, type P2, type P3 } from "./kit";
import * as THREE from "three";
import { BELT_X, FAN_Y } from "./engine";
import { ENGINE, XR } from "./layout";

const onEngine = (p: P3): P3 => [p[0] + ENGINE[0], p[1] + ENGINE[1], p[2] + ENGINE[2]];

function fuelOnEngine() {
  inFrame([0.2 + ENGINE[0], 13.2 + ENGINE[1], 0], () => {
    part("fuel", "carburetor", "steel", [0, 16, 0], [
      ink(C.cast, box([0, 0.2, 0], [4.4, 0.4, 3.9], 0.12), box([0, 0.75, 0], [3.0, 0.8, 3.4], 0.2)),
      ink(C.alu, box([0, 1.9, 0], [3.0, 1.7, 3.3], 0.35, 2), box([2.0, 2.0, 0], [2.0, 1.9, 3.0], 0.35, 2), box([1.0, 3.0, 0], [4.2, 0.35, 3.1], 0.12),
        lathe(crisp([[1.22, 0], [1.22, 1.15], [1.32, 1.15], [1.32, 1.35], [1.12, 1.35], [1.12, 0]]), [-0.3, 3.1, 0], "y", 28),
        lathe(crisp([[0, 0], [0.75, 0], [0.75, 0.25], [0.4, 0.4], [0, 0.4]]), [1.9, 1.5, 1.5], "z", 18)),
      ink(C.steel, rod([-0.35, 0.75, 0], "z", 0.16, 5.0, 10), box([-0.35, 1.25, -2.4], [0.35, 1.5, 0.12], 0.04), cyl([-0.35, 1.9, -2.7], [-0.35, 1.9, -2.2], 0.17, 0.17, 10),
        rod([-0.3, 3.9, 0], "z", 0.1, 3.1, 8), box([0.1, 3.7, -1.6], [1.1, 0.2, 0.1], 0.03), cyl([2.9, 2.5, 0.8], [3.6, 2.5, 0.8], 0.28, 0.28, 12),
        ...[[-1.7, -1.5], [-1.7, 1.5], [1.7, -1.5], [1.7, 1.5]].map(([x, z]) => hex([x, 0.4, z], "y", 0.55, 0.3)),
        ...[[2.7, -1.2], [2.7, 1.2], [1.0, -1.35], [1.0, 1.35]].map(([x, z]) => cyl([x, 3.15, z], [x, 3.28, z], 0.14, 0.14, 8))),
      ink(C.brass, turn(rod([-0.3, 3.9, 0], "y", 1.08, 0.06, 24), "z", deg(70), [-0.3, 3.9, 0])),
      ink(C.copper, spring([-0.35, 2.0, -2.5], [1.4, 1.0, -2.5], 0.14, 0.03, 8, 8, 4)),
    ], { sourced: "Two barrels, Holley-Ford AA-1 with a manual choke.", need: "Photos from the front, left and above, and the height from base to air horn.", value: 1 });
    const pleats = Array.from({ length: 72 }, (_, i): P2 => { const r = i % 2 ? 4.5 : 4.05, a = (i / 72) * Math.PI * 2; return [r * Math.cos(a), r * Math.sin(a)]; });
    part("fuel", "fuel_air_cleaner", "paint", [0, 27, 0], [
      ink(C.black, lathe([[1.36, 0], [1.4, 0.5], [2.2, 0.75], [4.7, 0.8], [5.0, 0.95], [5.05, 1.2], [5.05, 2.7], [5.0, 2.9]], [-0.3, 4.1, 0], "y", 40),
        pipe([[3.2, 6.0, 2.6], [5.0, 6.0, 4.1], [6.6, 5.9, 5.4]], 0.85, 8, 16, false), lathe([[0.84, 0], [1.2, 0.5], [1.25, 0.5]], [6.6, 5.9, 5.4], [0.78, -0.04, 0.63], 18),
        lathe([[0, 4.5], [1.1, 4.45], [1.5, 4.2], [3.9, 4.1], [4.9, 3.85], [5.25, 3.5], [5.25, 3.3], [4.8, 3.45], [0, 3.8]], [-0.3, 4.1, 0], "y", 40)),
      ink(C.gasket, slab(pleats, "y", 5.1, 2.45, { holes: [circle(0, 0, 3.4, 24)] }).translate(-0.3, 0, 0)),
      ink(C.steel, cyl([-0.3, 8.5, 0], [-0.3, 8.95, 0], 0.16, 0.16, 10), box([-0.3, 8.95, 0], [0.2, 0.35, 1.2], 0.08)),
    ], { sourced: "Dry type, as standard.", need: "Diameter and height, and whether the car has the dry or the oil bath type.", value: 1 });
  });
  // Pump: lower left front of the engine, with a glass bowl that holds the filter.
  inFrame(onEngine([6.9, 0.6, -5.0]), () => {
    const lobes = (r: number, n: number) => circle(0, -2.5, r, n);
    part("fuel", "fuel_pump_v8", "steel", [6, -4, -16], [
      ink(C.alu, box([0, 0.3, -0.15], [3.4, 2.0, 0.35], 0.1), box([0, 0.3, -1.0], [1.8, 1.5, 1.7], 0.3, 2), slab(lobes(1.95, 28), "y", -0.6, 0.45, { bevel: 0.08 }), slab(lobes(1.95, 28), "y", -0.12, 0.35, { bevel: 0.06 }),
        lathe([[0, 1.2], [0.7, 1.1], [1.5, 0.6], [1.75, 0.2]], [0, 0, -2.5], "y", 26), lathe(crisp([[0, -0.6], [1.6, -0.6], [1.6, -1.2], [1.25, -1.35], [0, -1.35]]), [0, 0, -2.5], "y", 26)),
      ink(C.steel, ...circle(0, -2.5, 1.72, 8).map(([x, z]) => hex([x, 0.22, z], "y", 0.3, 0.16)), hex([1.5, -0.9, -2.5], "x", 0.6, 0.5), hex([-1.5, -0.9, -2.5], [-1, 0, 0], 0.6, 0.5),
        pipe([[-1.15, -1.0, -2.5], [-1.4, -2.2, -2.5], [-1.2, -3.5, -2.5], [0, -3.75, -2.5], [1.2, -3.5, -2.5], [1.4, -2.2, -2.5], [1.15, -1.0, -2.5]], 0.05, 30, 5), cyl([0, -3.75, -2.5], [0, -3.35, -2.5], 0.3, 0.3, 14)),
      ink(C.castDark, box([0, 0.2, 0.9], [0.5, 0.45, 2.0], 0.1)),
    ], { sourced: "Mechanical, at the lower left front of the engine.", need: "Photo of the pump from the left side, and whether it has the second (vacuum) chamber.", value: 1 });
    part("fuel", "standin_fuel_pump_bowl", "glass", [6, -13, -16], ink(C.glass, lathe([[1.2, -1.35], [1.2, -2.9], [1.0, -3.25], [0, -3.3]], [0, 0, -2.5], "y", 28)));
    part("fuel", "fuel_filter", "cloth", [6, -10, -24], ink(0xd8c79c, slab(Array.from({ length: 40 }, (_, i): P2 => { const a = (i / 40) * Math.PI * 2, r = i % 2 ? 0.92 : 0.76; return [r * Math.cos(a), r * Math.sin(a) - 2.5]; }), "y", -2.95, 1.45, { holes: [circle(0, -2.5, 0.4, 14)] })),
      { sourced: "Laminated paper, in the sediment bowl of the pump.", need: "Diameter and height of one element.", value: 3 });
  });
}

/** Fuel tank: 28.5 x 23 in over the flange, 26.5 x 21 in body, 7.5 in deep. Wide side across the car. */
export const TANK = { x: -77.5, top: 19.4 };
function tank() {
  inFrame([TANK.x, TANK.top, 0], () => {
    const half = (inset: number): P2[] => rrect(21 - inset, 26.5 - inset, 3.2 - inset / 4, 6);
    const ribs = [-7, 0, 7].map((z) => box([0.5, -0.02, z], [13, 0.35, 1.1], 0.17)), foot = [-6, 6].map((z) => box([0, -7.45, z], [15, 0.3, 1.6], 0.14));
    part("fuel", "fuel_tank", "steel", [0, 0, 0], [
      ink(0x9a9c98, slab(half(0), "y", -3.6, 3.6, { bevel: 1.1, seg: 4 }), slab(half(0), "y", -7.5, 3.9, { bevel: 1.4, seg: 4 }), ...ribs, ...foot),
      ink(0x8a8c88, slab(rrect(23, 28.5, 3.6, 6), "y", -3.68, 0.14)),
      ink(0x9a9c98, pipe([[-8.6, -1.6, 0], [-11.6, -0.9, 0], [-14.6, 2.0, 0], [-17.6, 5.0, 0]], 1.12, 18, 16), ring([-9.7, -1.5, 0], [-0.9, 0.2, 0], 0.9, 1.6, 0.25)),
      ink(C.steel, ring([1.2, 0.1, 0], "y", 1.15, 1.75, 0.2), hex([4, -7.5, 5], [0, -1, 0], 0.8, 0.3)),
    ], { sourced: "28.5 x 23 in over the flange, 26.5 x 21 in without it, 7.5 in deep, measured by two sellers on the reproduction tank.", need: "Where the filler neck leaves the tank, and how far the tank sits behind the axle.", value: 1 });
    const strap = (z: number) => {
      const p: P2[] = [[-11.8, 1.0], [-11.75, -3.6], [-10.8, -6.4], [-9.4, -7.75], [9.4, -7.75], [10.8, -6.4], [11.75, -3.6], [11.8, 1.0]];
      return skin(p.map(([x, y]) => [[x, y, z - 0.75], [x, y, z + 0.75]]));
    };
    part("fuel", "fuel_tank_straps", "steel", [0, -9, 0], [ink(C.steel, strap(-9.2), strap(9.2)), ink(C.black, ...[-9.2, 9.2].map((z) => box([0, -7.68, z], [12, 0.1, 1.9], 0.04))),
      ink(C.steel, ...[-9.2, 9.2].flatMap((z) => [-11.8, 11.8].map((x) => cyl([x, 0.2, z], [x, 2.2, z], 0.19, 0.19, 8))))],
    { sourced: "One pair, with pads and bolts.", need: "Width and spacing of the two straps.", value: 2 });
    part("fuel", "fuel_sending_unit", "steel", [0, 12, 0], [
      ink(C.steel, lathe(crisp([[0, 0], [1.62, 0], [1.62, 0.1], [0, 0.1]]), [1.2, 0.2, 0], "y", 26), ...circle(1.2, 0, 1.35, 5).map(([x, z]) => hex([x, 0.3, z], "y", 0.3, 0.12)), box([1.2, -1.7, 0], [0.5, 3.6, 0.12], 0.04), box([1.2, -2.8, 0.2], [1.1, 1.2, 0.5], 0.12)),
      ink(C.brass, cyl([1.2, 0.3, 0], [1.2, 0.75, 0], 0.1, 0.1, 10), pipe([[1.2, -2.8, 0.5], [0, -3.0, 0.6], [-3, -3.7, 0.6], [-5.8, -4.2, 0.6]], 0.06, 16, 6)),
    ], { sourced: "Round, on top of the tank, 6 volt.", need: "Flange diameter and bolt circle.", value: 2 });
    part("fuel", "fuel_sending_unit_float", "steel", [-9, 9, 0], ink(C.brass, lathe([[0, 0], [0.6, 0.05], [0.7, 0.2], [0.7, 0.8], [0.6, 0.95], [0, 1]], [-5.8, -4.2, 0.1], "z", 20)), { need: "Diameter and length of the float.", value: 3 });
    const mouth: P3 = [-17.6, 5.0, 0], away: P3 = [-0.72, 0.69, 0];
    part("fuel", "fuel_filler_neck_grommet", "rubber", [-7, 7, 0], ink(C.rubber, lathe([[1.13, -0.35], [1.75, -0.4], [1.85, -0.15], [1.5, 0], [1.85, 0.15], [1.75, 0.4], [1.13, 0.35]], [-16.4, 3.85, 0], away, 28)), { need: "Hole size in the rear panel.", value: 3 });
    part("fuel", "fuel_cap", "chrome", [-13, 13, 0], ink(C.chrome, lathe([[1.0, -0.4], [1.45, -0.4], [1.5, 0.2], [1.35, 0.4], [0.6, 0.48], [0, 0.5]], mouth, away, 28), turn(box([0, 0, 0], [0.9, 0.35, 0.4], 0.12), "z", deg(135)).translate(mouth[0] - 0.35, mouth[1] + 0.34, 0)), { need: "Diameter of the cap.", value: 3 });
  });
}

/** Curve through points, bowed until the centerline has the wanted length. */
function hose(from: P3, to: P3, dirA: P3, dirB: P3, length: number): P3[] {
  const a = v3(from), b = v3(to);
  const at = (k: number) => [a, a.clone().addScaledVector(v3(dirA).normalize(), k), b.clone().addScaledVector(v3(dirB).normalize(), k), b];
  let lo = 0.1, hi = length;
  for (let i = 0; i < 30; i++) { const k = (lo + hi) / 2; const [p, q, r, s] = at(k); if (new THREE.CubicBezierCurve3(p, q, r, s).getLength() < length) lo = k; else hi = k; }
  const [p, q, r, s] = at(lo);
  return new THREE.CubicBezierCurve3(p, q, r, s).getPoints(12).map((v) => v.toArray() as unknown as P3);
}

function cooling() {
  const RX = 66.9; // radiator center
  const topNeck: P3 = [RX - 2.2, 39.6, 4.6], lowNeck: P3 = [RX - 2.0, 19.4, -8.6], outlet = onEngine([10.2, 15.0, 0.7]), inlet = onEngine([13.0, 3.1, -3.9]);
  const fins = Array.from({ length: 46 }, (_, i) => box([RX, 21.2 + i * 0.375, 0], [2.3, 0.07, 23], 0.02));
  const tubes = Array.from({ length: 24 }, (_, i) => box([RX, 29.6, -11.2 + i * 0.974], [2.5, 17.4, 0.14], 0.03));
  part("cooling", "cooling_radiator", "steel", [20, 0, 0], [
    ink(0x3a3a3c, ...fins), ink(0x6f5a35, ...tubes),
    ink(C.black, box([RX, 39.9, 0], [4.2, 3.6, 24], 0.9, 3), box([RX, 19.3, 0], [3.6, 2.6, 24], 0.7, 2), ...[-7.5, -2.5, 2.5, 7.5].map((z) => box([RX, 40.1, z], [4.35, 3.5, 0.5], 0.25)),
      ...[-12.2, 12.2].map((z) => box([RX, 29.6, z], [3.0, 23, 0.6], 0.1)), cyl(topNeck, [RX, topNeck[1], topNeck[2]], 0.75, 0.75, 20), cyl(lowNeck, [RX, lowNeck[1], lowNeck[2]], 0.75, 0.75, 20), cyl([RX + 0.4, 41.4, 0], [RX + 0.4, 42.2, 0], 1.0, 1.0, 22)),
    ink(C.steel, lathe([[0, 0.5], [0.6, 0.48], [1.2, 0.35], [1.35, 0.1], [1.35, -0.15]], [RX + 0.4, 42.2, 0], "y", 26), box([RX + 0.4, 42.75, 0], [0.5, 0.25, 2.2], 0.1)),
    ink(C.brass, pipe([[RX + 1.3, 41.9, 0.9], [RX - 1.8, 41.2, 1.2], [RX - 2.3, 37, 1.2], [RX - 2.0, 22, 1.2]], 0.13, 24, 6)),
  ], { sourced: "Tube and fin, with a pressure cap. The size is estimated.", need: "Height, width and thickness of the core, and the distance from core to fan.", value: 1 });
  const clamps = (pts: P3[], R: number) => [1, pts.length - 2].flatMap((i) => { const d = v3(pts[i + 1]).sub(v3(pts[i - 1])).toArray() as unknown as P3; return [ring(pts[i], d, R, R + 0.07, 0.45, 24)]; });
  const upper = hose(outlet, topNeck, [0.75, 0.66, 0], [-1, 0.05, 0], 11.8), lower = hose(inlet, lowNeck, [0.1, -0.55, -1], [-1, 0.05, 0.2], 10.6);
  part("cooling", "cooling_upper_hose", "rubber", [10, 12, 0], [ink(C.rubber, pipe(upper, 0.92, 30, 18)), ink(C.steel, ...clamps(upper, 0.93))], { sourced: "1.50 in inside, 11.8 in long, molded L shape." });
  part("cooling", "cooling_lower_hose", "rubber", [10, -10, -4], [ink(C.rubber, pipe(lower, 0.92, 30, 18)), ink(C.steel, ...clamps(lower, 0.93))], { sourced: "1.50 in inside, 10.6 in long, molded S shape." });

  inFrame(ENGINE, () => {
    part("cooling", "cooling_thermostat_housing", "iron", [3, 14, 0], [
      ink(C.block, slab([...arc(0, 0.0, 1.45, deg(-60), deg(60), 8), [0.6, 2.1], [-0.6, 2.1], ...arc(0, 0, 1.45, deg(120), deg(240), 8), [-0.6, -2.1], [0.6, -2.1]], "y", 12.55, 0.4, { bevel: 0.08 }).translate(8.2, 0, 0),
        pipe([[8.2, 12.8, 0], [8.3, 13.7, 0.1], [9.0, 14.4, 0.4], [10.4, 15.15, 0.7]], 0.78, 16, 18, false), lathe([[1.3, 0], [1.1, 0.5], [0.8, 1.0]], [8.2, 12.9, 0], "y", 22)),
      ink(C.steel, ...[-1.75, 1.75].map((z) => hex([8.2, 12.95, z], "y", 0.55, 0.3))),
    ], { need: "Photo of the water outlet from the front and from the side.", value: 2 });
    part("cooling", "cooling_thermostat", "steel", [3, 8, 0], [ink(C.brass, lathe(crisp([[0.55, 0], [1.05, 0], [1.05, 0.07], [0.55, 0.07]]), [8.2, 12.45, 0], "y", 26), cyl([8.2, 11.4, 0], [8.2, 12.2, 0], 0.36, 0.36, 16), cyl([8.2, 12.42, 0], [8.2, 12.5, 0], 0.56, 0.56, 20)),
      ink(C.steel, spring([8.2, 11.7, 0], [8.2, 12.4, 0], 0.5, 0.04, 4, 10, 5), ...[-1, 1].map((s) => pipe([[8.2, 12.5, s * 0.62], [8.2, 13.0, s * 0.35], [8.2, 13.05, 0]], 0.06, 8, 6)))], { need: "Flange diameter.", value: 3 });
    part("cooling", "cooling_temp_sender", "steel", [3, 5, -13], [ink(C.brass, hex([7.2, 10.7, -3.9], [0, 0, -1], 0.75, 0.35), lathe(crisp([[0, 0.35], [0.36, 0.35], [0.36, 1.0], [0, 1.0]]), [7.2, 10.7, -3.9], [0, 0, -1], 18)), ink(C.black, cyl([7.2, 10.7, -4.9], [7.2, 10.7, -5.05], 0.24, 0.24, 12)), ink(C.brass, cyl([7.2, 10.7, -5.05], [7.2, 10.7, -5.35], 0.08, 0.08, 8))], { sourced: "One prong.", need: "Photo showing where it screws in.", value: 2 });
    // Water pump on the front of the timing cover.
    const volute: P2[] = [...arc(0, FAN_Y, 3.0, deg(-35), deg(215), 26), [-4.3, 3.3], [-3.3, 1.9], [3.3, 1.9], [4.3, 3.3]];
    part("cooling", "cooling_water_pump_v8", "iron", [16, 0, 0], [
      ink(C.block, slab(volute, "x", 12.1, 1.0, { bevel: 0.2 }), lathe([[2.4, 0], [2.1, 0.5], [1.1, 0.9], [0.95, 1.3]], [13.0, FAN_Y, 0], "x", 26), pipe([[12.8, 3.6, -2.2], [13.0, 3.2, -3.3], [13.0, 3.1, -4.0]], 0.75, 8, 16), cyl([12.8, 3.2, 2.9], [13.5, 3.2, 2.9], 0.7, 0.6, 16)),
      ink(C.steel, cyl([11.2, FAN_Y, 0], [BELT_X + 0.9, FAN_Y, 0], 0.32, 0.32, 16), ...[[-3.5, 2.5], [3.5, 2.5], [-2.2, 8.2], [2.2, 8.2], [0, 9.0]].map(([z, y]) => hex([13.1, y, z], "x", 0.55, 0.28))),
      ink(C.cast, lathe(crisp([[0.3, 0], [2.0, 0], [2.0, 0.1], [0.3, 0.1]]), [11.5, FAN_Y, 0], "x", 26), ...Array.from({ length: 6 }, (_, i) => turn(box([11.3, FAN_Y + 1.25, 0], [0.5, 1.4, 0.14], 0.04), "x", (i * Math.PI) / 3, [0, FAN_Y, 0]))),
    ], { sourced: "4 in impeller. One pump on the V8.", need: "Photo of the front of the engine with the fan off, and the distance between pump shaft and crankshaft.", value: 1 });
    const R = 2.95 / 0.97;
    part("cooling", "standin_fan_pulley", "steel", [24, 0, 0], ink(C.black, lathe(crisp([[0.33, 0.5], [0.9, 0.5], [0.9, 0.2], [R - 0.5, -0.1], [R, 0.2], [R - 0.42, 0.03], [R - 0.42, -0.03], [R, -0.2], [R - 0.5, -0.3], [0.33, -0.1]]), [BELT_X, FAN_Y, 0], "x", 36)));
    // Three blades, unequally spaced. The exact angles are not published.
    const blade = (a: number) => {
      const rows = [2.2, 3.4, 5.5, 7.6, 9.25].map((r, i) => [-1, -0.5, 0, 0.5, 1].map((t): P3 => { const w = [1.1, 2.1, 2.6, 2.75, 2.5][i], p = deg(30 - i * 2.5); return [w * t * Math.sin(p) + 0.35 * (1 - t * t), Math.sqrt(r * r - (i === 4 ? (w * t * Math.cos(p)) ** 2 : 0)), w * t * Math.cos(p)]; }));
      return turn(skin(rows), "x", a);
    };
    part("cooling", "cooling_fan_v8", "steel", [32, 0, 0], [
      ink(0x8f9498, ...[0, 112, 236].map((a) => blade(deg(a))), slab(circle(0, 0, 2.5, 30), "x", -0.1, 0.14), ...[0, 112, 236].map((a) => turn(box([0, 2.8, 0], [0.16, 2.2, 1.9], 0.05), "x", deg(a)))),
      ink(C.steel, ...circle(0, 0, 1.0, 4).map(([z, y]) => hex([0.04, y, z], "x", 0.5, 0.25)), ...[0, 112, 236].flatMap((a) => [-0.5, 0.5].map((z) => turn(rod([0.12, 3.3, z], "x", 0.16, 0.2, 10), "x", deg(a))))),
    ].map((g) => g.translate(BELT_X + 1.6, FAN_Y, 0)), { sourced: "Three unequally spaced blades, 18.50 in across.", need: "Angles between the blades, and blade width.", value: 2 });
  });
}

function exhaust() {
  const L: P3 = [37.1, 20.6, -10.4], R: P3 = [38.0, 20.6, 10.4], joint: P3 = [30, 11.0, 10.2];
  const flange = (p: P3) => ring(p, [0.1, -1, 0], 0.95, 1.5, 0.3);
  part("engine", "engine_exhaust_crossover_v8", "iron", [-8, -32, 0], [
    ink(0x8a7f74, pipe([L, [36.6, 17, -10.6], [35.5, 12.5, -9.2], [34.6, 10.4, -5], [33.6, 10.3, 2], [31.8, 10.6, 7.5], joint], 1.0, 44, 16), pipe([R, [37.2, 16.5, 10.6], [34.5, 12.6, 10.6], joint, [26, 10.4, 10.2]], 1.0, 30, 16), flange(L), flange(R)),
    ink(C.steel, ring([27, 10.45, 10.2], "x", 1.0, 1.12, 1.2)),
  ], { sourced: "2 in pipe. Single exhaust with a crossover on the V8.", need: "Photo from underneath showing which way the crossover runs.", value: 2 });
  const body = [-7, -27];
  part("engine", "engine_muffler", "iron", [-30, -30, 0], [
    ink(0x9a958c, lathe([[1.0, 0], [2.6, 0.5], [3.1, 1.2], [3.1, 18.8], [2.6, 19.5], [1.0, 20]], [body[1], 10.4, 12.5], "x", 30), ...[2, 18].map((d) => ring([body[1] + d, 10.4, 12.5], "x", 3.05, 3.2, 0.35, 30))),
    ink(0x8a7f74, pipe([[26, 10.4, 10.2], [14, 10.2, 10.6], [0, 10.4, 12.3], [-7.5, 10.4, 12.5]], 1.0, 24, 14), pipe([[-26.5, 10.4, 12.5], [-38, 10.8, 13.5], [-47, 15.2, 15], [XR, 20.2, 16], [-67, 17.5, 18], [-76, 13.4, 19.5], [-90, 12.4, 20], [-103, 11.4, 20]], 1.0, 60, 14, false), pipe([[-26.5, 10.4, 12.5], [-30, 10.4, 12.6]], 1.1, 2, 14, false)),
  ], { sourced: "2 in pipes and one reverse-flow muffler.", need: "Muffler length and diameter, and a photo of the tail pipe route over the axle.", value: 2 });
}

export function fuelAndCooling() {
  fuelOnEngine(); tank(); cooling(); exhaust();
  notModeled.fuel_pump_six = "Fits the 223 six. The model shows the V8, which has its own pump.";
  notModeled.cooling_water_pump_six = "Fits the 223 six. The model shows the V8, which has its own pump.";
}
