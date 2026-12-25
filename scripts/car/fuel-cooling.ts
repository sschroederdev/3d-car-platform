// Fuel, cooling and exhaust. Tank outline, hose sizes, fan diameter and pipe diameter are sourced; see each part.
import { C, arc, beam, box, circle, crisp, cyl, deg, hex, hose, ink, inFrame, lathe, notModeled, part, pipe, plain, ring, rod, skin, slab, solid, spring, turn, v3, type Geo, type P2, type P3 } from "./kit";
import * as THREE from "three";
import { BELT_X, FAN_Y, PUMP_BOLT } from "./engine";
import { bolt } from "./fasteners";
import { heater } from "./heater";
import { ENGINE, XR } from "./layout";
import { MUFFLER } from "./solidcraft/running-gear-parts";
import { fuelLines } from "./fuel-lines";

const onEngine = (p: P3): P3 => [p[0] + ENGINE[0], p[1] + ENGINE[1], p[2] + ENGINE[2]];

function fuelOnEngine() {
  inFrame([0.2 + ENGINE[0], 13.2 + ENGINE[1], 0], () => {
    part("fuel", "carburetor", "aluminum", [0, 16, 0], [
      solid("carburetor"),
      ink(C.steel, rod([-0.3, 0.75, 0], "z", 0.16, 5.2, 10), box([-0.3, 1.25, -2.55], [0.35, 1.5, 0.12], 0.04), cyl([-0.3, 1.9, -2.85], [-0.3, 1.9, -2.4], 0.17, 0.17, 10), box([-0.3, 0.75, 2.5], [0.5, 1.1, 0.12], 0.04),
        rod([-0.3, 5.0, 0], "z", 0.1, 3.0, 8), box([0.1, 4.8, -1.5], [1.1, 0.2, 0.1], 0.03), pipe([[-0.2, 1.1, 2.6], [0.4, 2.2, 2.5], [0.75, 3.7, 1.9], [0.75, 3.75, 1.5]], 0.07, 12, 6),
        ...[[2.9, -1.0], [2.9, 1.0], [0.9, -1.55], [0.9, 1.65], [-1.2, -1.45], [-1.2, 1.45]].map(([x, z]) => lathe(crisp([[0.17, 0], [0.17, 0.1], [0, 0.14]]), [x, 3.23, z], "y", 10))),
      ink(C.brass, turn(rod([-0.3, 5.0, 0], "y", 1.07, 0.06, 24), "z", deg(70), [-0.3, 5.0, 0])),
      ink(C.copper, spring([-0.3, 2.0, -2.65], [1.4, 1.0, -2.65], 0.14, 0.03, 8, 8, 4)),
    ], { sourced: "Two barrels, Holley-Ford AA-1 with a manual choke, 1 1/4 in throttle bores. Outline read off a photo of the same type.", need: "Photos from the front, left and above, the height from base to air horn, and how many studs hold it.", value: 1 });
    part("fuel", "carb_v8_mounting_nuts", "steel", [0, 12, 0], ink(C.steel, ...[[-0.3, 1.75], [-0.3, -1.75], [-1.95, 0]].flatMap(([x, z]) => [hex([x, 0.36, z], "y", 0.55, 0.3), cyl([x, 0.66, z], [x, 0.8, z], 0.13, 0.11, 8), ring([x, 0.31, z], "y", 0.15, 0.33, 0.05, 14)])),
      { need: "How many hold-down nuts there are and where. The shop manual says only to tighten them evenly.", value: 3 });
    part("fuel", "fuel_air_cleaner", "enamel", [0, 27, 0], [
      ink(C.black, lathe([[1.36, 0], [1.4, 0.5], [3.9, 0.55], [4.35, 0.7], [4.5, 1.0], [4.5, 3.2], [4.68, 3.25], [4.68, 3.4], [4.5, 3.45], [4.5, 5.0], [4.35, 5.25], [3.8, 5.32], [3.72, 5.4], [3.72, 5.85], [3.95, 5.9], [4.05, 6.05], [3.95, 6.2], [3.2, 6.35], [3.05, 6.6], [1.2, 6.72], [0.9, 6.6], [0, 6.55]], [-0.3, 4.75, 0], "y", 48)),
      ink(C.steel, hex([-0.3, 11.28, 0], "y", 0.5, 0.16)),
    ], { sourced: "Dry type, as standard. Tall can with a smaller lid standing clear of it, dished in the middle: shop manual supplement, p. 5, and photos of a 1954 Victoria.", need: "Diameter and height, and the gap between its lid and the hood. In the manual's picture the can is about 0.4 in taller than drawn, which would touch the hood where the engine now sits.", value: 1 });
  });
  // Pump: on the left of the timing cover, upside down, with the glass bowl that holds the filter on top.
  inFrame(onEngine([10.9, 1.2, -3.95]), () => {
    const z = -2.3, seat = 1.5;
    part("fuel", "fuel_pump_v8", "aluminum", [6, -4, -16], [
      solid("fuelPump"),
      ink(C.steel, cyl([0, 0, 0], [0, 2.3, 3.0], 0.26, 0.2, 12)), // the straight arm, up to the cam
    ], { sourced: "Mechanical, at the front left of the engine. The 1954 pump sits upside down, with its glass bowl on top and a straight arm.", need: "Photo of the pump from the left side, and whether it has the second (vacuum) chamber.", value: 1 });
    // Glass bowl on its gasket, held by the wire bail and its thumb screw.
    part("fuel", "fuel_pump_v8_sediment_bowl", "glass", [6, 8, -16], [
      ink(C.glass, lathe([[1.0, 0], [1.0, 0.75], [0.9, 1.1], [0.6, 1.38], [0.25, 1.48], [0, 1.5]], [0, seat, z], "y", 28)),
      ink(C.gasket, ring([0, seat - 0.03, z], "y", 0.86, 1.04, 0.06, 28)),
      ink(C.steel, pipe([[-1.2, 0.95, z], [-1.3, 2.0, z], [-1.15, 3.0, z], [0, 3.4, z], [1.15, 3.0, z], [1.3, 2.0, z], [1.2, 0.95, z]], 0.05, 30, 5), cyl([0, 2.95, z], [0, 3.35, z], 0.22, 0.22, 14), box([0, 3.45, z], [0.8, 0.25, 0.14], 0.06)),
    ], { sourced: "Glass bowl on a gasket, held by a wire bail: shop manual supplement, p. 52 and p. 53.", need: "Diameter and height of the bowl.", value: 3 });
    // Two screws through the pump flange into the front cover (p. 52), with the gasket behind the flange.
    part("fuel", "fuel_pump_v8_mounting_bolts", "steel", [6, -2, -20], ink(C.steel, ...[-1.3, 1.3].flatMap((x) => [hex([x, 0, -0.32], [0, 0, -1], 0.5, 0.3), ring([x, 0, -0.33], "z", 0.17, 0.33, 0.04, 14)])),
      { sourced: "Two, per the shop manual supplement, p. 52.", need: "Thread size and length.", value: 3 });
    part("fuel", "fuel_pump_v8_mounting_gasket", "felt", [6, -2, -12], ink(C.gasket, slab([...arc(1.3, 0, 0.55, deg(-90), deg(90), 10), ...arc(-1.3, 0, 0.55, deg(90), deg(270), 10)], "z", 0, 0.04, { holes: [circle(1.3, 0, 0.17, 10), circle(-1.3, 0, 0.17, 10)] })),
      { need: "Outline of the gasket.", value: 3 });
    part("fuel", "fuel_filter", "felt", [6, 5, -24], ink(0xd8c79c, slab(Array.from({ length: 40 }, (_, i): P2 => { const a = (i / 40) * Math.PI * 2, r = i % 2 ? 0.78 : 0.66; return [r * Math.cos(a), r * Math.sin(a) + z]; }), "y", seat + 0.03, 1.0, { holes: [circle(0, z, 0.32, 14)] })),
      { sourced: "Laminated paper, in the sediment bowl of the pump.", need: "Diameter and height of one element.", value: 3 });
  });
}

/** Fuel tank: 28.5 x 23 in over the flange, 26.5 x 21 in body, 7.5 in deep. Wide side across the car. Its middle is left of the car's middle to make room for the
 * well in the trunk floor on the right, while the filler stays on the middle of the car: photos of a 1954 Victoria from below, scaled by the width of the tank.
 */
const TANK = { x: -77.5, top: 19.4, z: -5 };
/** Pressed ribs and rings on the bottom of the tank, half sunk in it. */
function tankRibs(): Geo[] {
  const y = -7.46, rib = (z: number, x0: number, x1: number) => beam([[x0, y, z], [x1, y, z]], 0.9, 0.3, true), round = (x: number, z: number, r: number) => ring([x, y, z], "y", r - 0.3, r + 0.3, 0.26, 32);
  return [rib(-5.3, -8.8, 6.5), rib(-0.5, -8.8, -3.4), round(-1.3, -0.5, 2.1), round(3.6, -0.7, 1.4), rib(5.4, -8.8, -7.6), round(-6.2, 5.4, 1.5), rib(5.4, -4.8, 8)];
}
function tank() {
  inFrame([TANK.x, TANK.top, TANK.z], () => {
    part("fuel", "fuel_tank", "sheet", [0, 0, 0], [solid("gasTank", (b) => !/^(Drain|Neck|Collar|Lip$|BeadB)/.test(b)), solid("gasTank", (b) => /^(Neck|Collar|Lip)$/.test(b)).translate(0, 0, -TANK.z),
      ink(0x9a9c98, ...tankRibs()), ink(C.steel, hex([8.2, -7.25, 11.2], [0.35, -0.85, 0.35], 0.9, 0.5))], { sourced: "28.5 x 23 in over the flange, 26.5 x 21 in without it, 7.5 in deep, measured by two sellers on the reproduction tank. Left of the middle of the car, ribbed underneath, filler on the middle: photos of a 1954 Victoria from below.", need: "How far the tank sits behind the axle.", value: 1 });
    const strap = (z: number) => {
      const p: P2[] = [[-11.8, 1.0], [-11.75, -3.6], [-10.8, -6.4], [-9.4, -7.75], [9.4, -7.75], [10.8, -6.4], [11.75, -3.6], [11.8, 1.0]];
      return skin(p.map(([x, y]) => [[x, y, z - 0.75], [x, y, z + 0.75]]));
    };
    part("fuel", "fuel_tank_straps", "steel", [0, -9, 0], ink(C.steel, strap(-10), strap(10)), { sourced: "One pair, running front to rear under the tank: photos of a 1954 Victoria from below.", need: "Width and spacing of the two straps.", value: 2 });
    part("fuel", "fuel_tank_strap_pads", "steel", [0, -12, 0], ink(C.black, ...[-10, 10].map((z) => box([0, -7.68, z], [12, 0.1, 1.9], 0.04))), { sourced: "Sold with the straps.", need: "Pad material and where the pads sit: under the straps, on top of the tank, or both.", value: 3 });
    // A bolt up through each strap end, with a nut above.
    part("fuel", "fuel_tank_strap_bolts", "steel", [0, -6, 0], ink(C.steel, ...[-10, 10].flatMap((z) => [-11.8, 11.8].flatMap((x) => [cyl([x, 0.2, z], [x, 2.2, z], 0.19, 0.19, 8), hex([x, 1.3, z], "y", 0.5, 0.3), ring([x, 1.26, z], "y", 0.2, 0.36, 0.04, 14)]))),
      { sourced: "Sold with the straps.", need: "Bolt size, and whether the front ends hook into the frame or bolt.", value: 3 });
    part("fuel", "fuel_sending_unit", "steel", [0, 12, 0], [
      ink(C.steel, lathe(crisp([[0, 0], [1.62, 0], [1.62, 0.1], [0, 0.1]]), [1.2, 0.2, 0], "y", 26), box([1.2, -1.7, 0], [0.5, 3.6, 0.12], 0.04), box([1.2, -2.8, 0.2], [1.1, 1.2, 0.5], 0.12)),
      ink(C.brass, cyl([1.2, 0.3, 0], [1.2, 0.75, 0], 0.1, 0.1, 10), pipe([[1.2, -2.8, 0.5], [0, -3.0, 0.6], [-3, -3.7, 0.6], [-5.8, -4.2, 0.6]], 0.06, 16, 6)),
    ], { sourced: "Round, on top of the tank, 6 volt.", need: "Flange diameter and bolt circle.", value: 2 });
    part("fuel", "fuel_sending_unit_screws", "steel", [0, 15, 0], ink(C.steel, ...circle(1.2, 0, 1.35, 5).map(([x, z]) => hex([x, 0.3, z], "y", 0.3, 0.12))), { sourced: "Sold with the sending unit.", need: "How many screws hold the sending unit, and their size.", value: 3 });
    part("fuel", "fuel_sending_unit_gasket", "felt", [0, 13.5, 0], ink(C.gasket, ring([1.2, 0.16, 0], "y", 1.25, 1.62, 0.08, 26)), { sourced: "Sold with the sending unit.", value: 3 });
    part("fuel", "fuel_sending_unit_float", "steel", [-9, 9, 0], ink(C.brass, lathe([[0, 0], [0.6, 0.05], [0.7, 0.2], [0.7, 0.8], [0.6, 0.95], [0, 1]], [-5.8, -4.2, 0.1], "z", 20)), { need: "Diameter and length of the float.", value: 3 });
    const mouth: P3 = [-17.6, 5.0, -TANK.z], away: P3 = [-0.72, 0.69, 0];
    part("fuel", "fuel_filler_neck_grommet", "rubber", [-7, 7, 0], ink(C.rubber, lathe([[1.13, -0.35], [1.75, -0.4], [1.85, -0.15], [1.5, 0], [1.85, 0.15], [1.75, 0.4], [1.13, 0.35]], [-16.4, 3.85, -TANK.z], away, 28)), { need: "Hole size in the rear panel.", value: 3 });
    part("fuel", "fuel_cap", "chrome", [-13, 13, 0], ink(C.chrome, lathe([[1.0, -0.4], [1.45, -0.4], [1.5, 0.2], [1.35, 0.4], [0.6, 0.48], [0, 0.5]], mouth, away, 28), turn(box([0, 0, 0], [0.9, 0.35, 0.4], 0.12), "z", deg(135)).translate(mouth[0] - 0.35, mouth[1] + 0.34, mouth[2])), { need: "Diameter of the cap.", value: 3 });
  });
}

/**
 * Lower end of the pump's inlet neck, in the engine's frame. In the left view of the engine in the shop manual supplement, p. 5, figure 1, it ends beside the glass bowl
 * of the fuel pump and leans forward; a photo of a 1954 Victoria's engine (public/models/README.md) shows the hose clamped on at the same height.
 */
const INLET = { x: 13.35, y: 2.5 };
/** Inlet neck: out of the pump's chamber to the left, around the plug at shaft height, then down and forward to the hose. The plug and the bend are in the same figure and photo. */
const inletNeck = () => [
  pipe([[12.75, FAN_Y - 0.6, -0.6], [12.75, FAN_Y - 0.35, -1.9], [12.78, FAN_Y - 0.55, -2.75], [12.95, FAN_Y - 1.8, -3.1], [13.2, 4.0, -3.16], [INLET.x, INLET.y, -3.16]], 0.9, 40, 24, true),
  cyl([12.75, FAN_Y - 0.15, -2.6], [12.75, FAN_Y - 0.15, -3.75], 0.62, 0.62, 24), hex([12.75, FAN_Y - 0.15, -3.75], [0, 0, -1], 0.84, 0.32),
];
/** The pump was drawn in SolidCraft with its shaft at this height. */
const PUMP_DRAWN_Y = 6.3;

function cooling() {
  const RX = 66.9; // radiator center
  const NECK_Y = 39.1, NECK_Z = 5; // the upper hose meets the tank low and to the right of the cap: photos of two 1954 Victorias
  const topNeck: P3 = [RX - 2.2, NECK_Y, NECK_Z], lowNeck: P3 = [RX - 2.0, 19.35, -8.6], outlet = onEngine([8.95, 13.55, 0.4]), inlet = onEngine([INLET.x, INLET.y + 0.95, -3.16]); // the hose slides up over the neck
  const fins = Array.from({ length: 46 }, (_, i) => plain([RX, 21.2 + i * 0.375, 0], [2.3, 0.07, 23]));
  const tubes = Array.from({ length: 24 }, (_, i) => plain([RX, 29.6, -11.2 + i * 0.974], [2.5, 17.4, 0.14]));
  part("cooling", "cooling_radiator", "steel", [20, 0, 0], [
    ink(0x3a3a3c, ...fins), ink(0x6f5a35, ...tubes),
    solid("radiatorTanks", (b) => b !== "UpperNeck").translate(RX, 38.2, 0), ink(C.black, cyl([RX - 1.2, NECK_Y, NECK_Z], [RX - 3.1, NECK_Y, NECK_Z], 0.75, 0.75, 28)),
    ink(C.bright, lathe([[0, 0.5], [0.6, 0.48], [1.2, 0.35], [1.35, 0.1], [1.35, -0.15]], [RX + 0.3, 42.75, 1.5], "y", 26), box([RX + 0.3, 42.9, 1.5], [3.3, 0.18, 1.1], 0.08)), // cap with two ears
    ink(C.steel, pipe([[RX + 0.3, 42.45, 0.6], [RX - 0.1, 42.6, -0.6], [RX - 0.2, 42.65, -3], [RX - 0.2, 42.6, -10.5], [RX - 0.2, 41.6, -12.4], [RX - 0.4, 37, -13.5], [RX - 0.4, 22, -13.5]], 0.14, 40, 7)),
  ], { sourced: "Tube and fin, with a pressure cap. Rounded upper tank with pressed bands, read off a photo of a 1954 Victoria. The size is estimated.", need: "Height, width and thickness of the core, and the distance from core to fan.", value: 1 });
  const clamps = (pts: P3[], R: number) => [1, pts.length - 2].flatMap((i) => { const d = v3(pts[i + 1]).sub(v3(pts[i - 1])).toArray() as unknown as P3; return [ring(pts[i], d, R, R + 0.07, 0.45, 24)]; });
  const upper = hose(outlet, topNeck, [0.5, 1, 0.2], [-1, 0, 0], 11.8), lower = hose(inlet, lowNeck, [0.3, -1, -0.6], [-1, 0.05, 0.2], 10.6);
  part("cooling", "cooling_upper_hose", "rubber", [10, 12, 0], [ink(C.rubber, pipe(upper, 0.92, 30, 18)), ink(C.steel, ...clamps(upper, 0.93))], { sourced: "1.50 in inside, 11.8 in long, molded L shape. It rises from the outlet and turns forward to the radiator, to the right of the cap, as in photos of two 1954 Victorias." });
  part("cooling", "cooling_lower_hose", "rubber", [10, -10, -4], [ink(C.rubber, pipe(lower, 0.92, 30, 18)), ink(C.steel, ...clamps(lower, 0.93))], { sourced: "1.50 in inside, 10.6 in long, molded S shape. Its upper end is on the pump's inlet beside the fuel pump, as in the shop manual supplement, p. 5, and a photo of a 1954 Victoria.", need: "Photo of the lower hose from the left front, showing its bends and where it meets the radiator.", value: 2 });

  inFrame(ENGINE, () => {
    part("cooling", "cooling_thermostat_housing", "engine", [3, 14, 0], ink(C.block,
      slab([...arc(0, 0.0, 1.45, deg(-60), deg(60), 8), [0.6, 2.1], [-0.6, 2.1], ...arc(0, 0, 1.45, deg(120), deg(240), 8), [-0.6, -2.1], [0.6, -2.1]], "y", 12.55, 0.4, { bevel: 0.08 }).translate(8.2, 0, 0),
      lathe([[1.3, 0], [1.1, 0.3], [0.8, 0.6]], [8.2, 12.9, 0], "y", 22), pipe([[8.2, 12.8, 0], [8.3, 13.1, 0.05], [8.7, 13.4, 0.25], [9.3, 13.85, 0.55]], 0.73, 20, 24, false), pipe([[8.2, 12.8, 0], [8.3, 13.1, 0.05], [8.7, 13.4, 0.25], [9.3, 13.85, 0.55]], 0.62, 20, 24, false), ring([9.28, 13.835, 0.54], [0.8, 0.6, 0.4], 0.62, 0.76, 0.1, 24)),
    { sourced: "A short neck, open up and forward to the right: shop manual supplement, p. 5, figure 2. The flange under it is estimated.", need: "Photo of the water outlet with the hose off, from the front and from the side, showing its bolts.", value: 2 });
    part("cooling", "cooling_thermostat", "steel", [3, 8, 0], [ink(C.brass, lathe(crisp([[0.55, 0], [1.05, 0], [1.05, 0.07], [0.55, 0.07]]), [8.2, 12.45, 0], "y", 26), cyl([8.2, 11.4, 0], [8.2, 12.2, 0], 0.36, 0.36, 16), cyl([8.2, 12.42, 0], [8.2, 12.5, 0], 0.56, 0.56, 20)),
      ink(C.steel, spring([8.2, 11.7, 0], [8.2, 12.4, 0], 0.5, 0.04, 4, 10, 5), ...[-1, 1].map((s) => pipe([[8.2, 12.5, s * 0.62], [8.2, 13.0, s * 0.35], [8.2, 13.05, 0]], 0.06, 8, 6)))], { need: "Flange diameter.", value: 3 });
    part("cooling", "cooling_temp_sender", "steel", [3, 5, -13], [ink(C.brass, hex([7.2, 10.7, -3.9], [0, 0, -1], 0.75, 0.35), lathe(crisp([[0, 0.35], [0.36, 0.35], [0.36, 1.0], [0, 1.0]]), [7.2, 10.7, -3.9], [0, 0, -1], 18)), ink(C.black, cyl([7.2, 10.7, -4.9], [7.2, 10.7, -5.05], 0.24, 0.24, 12)), ink(C.brass, cyl([7.2, 10.7, -5.05], [7.2, 10.7, -5.35], 0.08, 0.08, 8))], { sourced: "One prong.", need: "Photo showing where it screws in.", value: 2 });
    // Water pump on the front of the timing cover.
    part("cooling", "cooling_water_pump_v8", "engine", [16, 0, 0], [
      solid("waterPump", (b) => b === "Pump").translate(0, FAN_Y - PUMP_DRAWN_Y, 0), ink(C.block, ...inletNeck()), ink(C.steel, cyl([11.2, FAN_Y, 0], [BELT_X + 0.9, FAN_Y, 0], 0.32, 0.32, 16)),
      ink(C.cast, lathe(crisp([[0.3, 0], [2.0, 0], [2.0, 0.1], [0.3, 0.1]]), [11.5, FAN_Y, 0], "x", 26), ...Array.from({ length: 6 }, (_, i) => turn(box([11.3, FAN_Y + 1.25, 0], [0.5, 1.4, 0.14], 0.04), "x", (i * Math.PI) / 3, [0, FAN_Y, 0]))),
    ], { sourced: "4 in impeller. One pump on the V8. Shaft 7.4 in above the crankshaft, plug beside it and the inlet down the left side: shop manual supplement, p. 5, figures 1 and 2, and a photo of a 1954 Victoria.", need: "Photo of the front of the engine with the fan off, and the distance between pump shaft and crankshaft.", value: 1 });
    // Only the two upper bolts show in a picture. The lower ones are behind the pulley in all of them.
    part("cooling", "cooling_water_pump_bolt_v8", "steel", [20, 2, 0], [-1, 1].map((k) => bolt([12.72, PUMP_BOLT[1], k * PUMP_BOLT[0]], [1, 0, 0], "5/16", 3.6)),
      { sourced: "The two long upper ones, through sleeves to the engine: shop manual supplement, p. 5, figures 1 and 2. The size is estimated from Ford's torque figure.", need: "How many there are below, and where: photo of the pump with the fan and pulley off.", value: 2 });
    // Bypass: a fitting on the back of the pump's upper lug, a short hose with two clamps, and a nipple on the intake manifold.
    const by = FAN_Y + 3.5;
    part("cooling", "cooling_bypass_hose", "rubber", [8, 8, 0], [
      ink(C.rubber, cyl([11.35, by, 0], [9.95, by, 0], 0.5, 0.5, 24)), ink(C.steel, ring([11.15, by, 0], "x", 0.5, 0.56, 0.32, 24), ring([10.15, by, 0], "x", 0.5, 0.56, 0.32, 24)),
      ink(C.block, slab([...arc(0.35, by + 0.35, 0.42, deg(-45), deg(135), 8), ...arc(-0.35, by - 0.35, 0.42, deg(135), deg(315), 8)], "x", 11.88, 0.22), cyl([11.9, by, 0], [11.36, by, 0], 0.42, 0.42, 20), cyl([9.94, by, 0], [9.5, by, 0], 0.42, 0.42, 20)),
    ], { sourced: "From the top of the water pump back to the intake manifold, a clamp at each end: shop manual supplement, p. 5, figure 2, and photos of two 1954 Victorias.", need: "Inside diameter and length of the hose.", value: 3 });
    const R = 2.95 / 0.97;
    part("cooling", "standin_fan_pulley", "enamel", [24, 0, 0], ink(C.black, lathe(crisp([[0.33, 0.5], [0.9, 0.5], [0.9, 0.2], [R - 0.5, -0.1], [R, 0.2], [R - 0.42, 0.03], [R - 0.42, -0.03], [R, -0.2], [R - 0.5, -0.3], [0.33, -0.1]]), [BELT_X, FAN_Y, 0], "x", 36)));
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
  // Out of the front of the left manifold, up and across ahead of the engine, into the front of the right one. One pipe leaves the right rear.
  const left: P3[] = [[8.87, 6.72, -13.43], [10.1, 7.4, -13.1], [11.4, 10.2, -11.4], [12.2, 12.3, -8.2], [12.45, 12.9, -4]], R: P3 = [38.28, 22.27, 13.43], down: P3[] = [R, [38.2, 19, 13.1], [37.2, 13, 11], [34.5, 8.8, 9.8], [30, 7.3, 9.7], [20, 7.1, 10], [10, 7.2, 10.5], [0, 8.8, 10.6], [-5, 9.8, 10.6], [-7.3, 9.8, 10.6]];
  const across: P3[] = [...left, ...[...left].reverse().map(([x, y, z], i): P3 => [i === 4 ? 9.77 : x, y, -z])];
  const RUST = 0x8a7f74, flange = (p: P3, d: P3) => solid("exhaustFlange").applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), v3(d).normalize())).translate(...p);
  part("engine", "engine_exhaust_crossover_v8", "sheet", [18, 10, 0], [
    ink(RUST, pipe(across.map(onEngine), 1.0, 90, 24), pipe(down, 1.0, 70, 24)),
    flange(onEngine([8.87, 6.72, -13.43]), [-1, 0, 0]), flange(onEngine([9.77, 6.72, 13.43]), [-1, 0, 0]), flange([R[0], R[1], R[2]], [0, 1, 0]),
  ], { sourced: "2 in pipe. It crosses over the front of the engine, and a single pipe leaves the right manifold at the rear: shop manual supplement, p. 5.", need: "Photo of the front of the engine with the pipe in view.", value: 2 });
  // Muffler inside the right rail, and the tail pipe over the axle, between shock and rail, then out under the bumper.
  const M: P3 = [-17, 9.8, 12.2], rear = M[0] - MUFFLER.half, zi = M[2] + MUFFLER.inlet, zo = M[2] + MUFFLER.outlet;
  const tail: P3[] = [[rear + 0.3, M[1], zo], [rear - 3, M[1], zo], [-36, 10.0, 14.3], [-43, 12, 15.6], [-49, 14.2, 16.2], [-53.5, 16.6, 16.3], [XR, 18.2, 16.3], [-61, 17.6, 16.3], [-64.4, 14.9, 16.3], [-66.8, 12.2, 16.3], [-70, 11.2, 16.3], [-76, 11, 16.3], [-90, 10.6, 16.3], [-104, 10.4, 16.3]];
  const clamp = (x: number, z: number) => solid("pipeClamp").translate(x, M[1], z);
  part("engine", "engine_muffler", "sheet", [-30, -30, 0], [
    solid("exhaustMuffler").translate(...M), clamp(M[0] + MUFFLER.half + 1.3, zi), clamp(rear - 1.3, zo),
    ink(RUST, pipe(tail, 1.0, 130, 24, false), pipe(tail, 0.93, 130, 24, false), ring(tail[tail.length - 1], "x", 0.93, 1.0, 0.04, 24)),
    solid("pipeHanger").translate(-33.5, 9.9, 14.05), solid("pipeHanger").translate(-84, 10.75, 16.3),
    ink(C.steel, box([-84, 13.91, 18.0], [1, 0.12, 1.9], 0.03), box([-84, 14.75, 18.83], [1, 1.8, 0.12], 0.03), hex([-84, 15.1, 18.77], [0, 0, -1], 0.56, 0.28)), // to the side of the rail
  ], { sourced: "2 in pipes and one reverse-flow muffler. The tail pipe dips under the well in the trunk floor.", need: "Muffler length and diameter, and a photo of the tail pipe route over the axle.", value: 2 });
}

export function fuelAndCooling() {
  fuelOnEngine(); tank(); fuelLines(); cooling(); heater(); exhaust();
  notModeled.fuel_pump_six = "Fits the 223 six. The model shows the V8, which has its own pump.";
  notModeled.cooling_water_pump_six = "Fits the 223 six. The model shows the V8, which has its own pump.";
}
