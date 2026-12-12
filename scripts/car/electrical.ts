// Electrical parts. Sourced: battery case (group 2), pinion teeth and gear mesh, belt length (which places the generator),
// plug thread, bulb numbers. Locations of the regulator, relay and coil are estimated. No wires: none of their routes are sourced.
import { C, ball, bothSides, box, circle, crisp, cyl, deg, gear, hex, ink, inFrame, lathe, mirror, part, pipe, ring, rod, slab, spring, turn, type P3 } from "./kit";
import { BELT_X, GEN_PULLEY, GEN_Y, GEN_Z } from "./engine";
import { DASH_X, ENGINE } from "./layout";

const s = "electrical";
/** Inner fender face the relay and regulator hang on. */
const APRON = 26.4;

function engineBay() {
  // Group 2 case: 10 3/8 x 7 1/8 x 9 3/8 in over everything.
  inFrame([61.5, 26.6, 21.6], () => {
    const cap = (x: number, z = 0.9) => lathe(crisp([[0, 0], [0.62, 0], [0.55, 0.35], [0, 0.35]]), [x, 8.6, z], "y", 16);
    part(s, "battery", "rubber", [0, 18, 12], [
      ink(0x1a1a1b, box([0, 4.15, 0], [10.1, 8.3, 6.9], 0.15), box([0, 8.15, 0], [10.375, 0.9, 7.125], 0.15), ...[-3.4, 0, 3.4].map((x) => box([x, 8.65, 0], [3.1, 0.12, 6.4], 0.05)), ...Array.from({ length: 9 }, (_, i) => box([-4.4 + i * 1.1, 3.8, 0], [0.18, 6.4, 7.0], 0.04))),
      ink(0x3a3a3c, ...[-3.4, 0, 3.4].map((x) => cap(x))),
      ink(0x9a9ea2, cyl([-4.3, 8.5, -2.3], [-4.3, 9.375, -2.3], 0.37, 0.33, 16), cyl([4.3, 8.5, -2.3], [4.3, 9.375, -2.3], 0.33, 0.29, 16), box([-1.7, 8.75, -1.8], [2.6, 0.25, 0.7], 0.08), box([1.7, 8.75, -1.8], [2.6, 0.25, 0.7], 0.08)),
    ], { sourced: "Group 2 case, 10 3/8 x 7 1/8 x 9 3/8 in, at the right front of the engine bay.", need: "Distance from the battery to the radiator and to the fender.", value: 3 });
    part(s, "standin_battery_tray", "iron", [0, -8, 12], ink(C.black, box([0, -0.12, 0], [11, 0.15, 7.7], 0.05), box([0, 0.3, 3.8], [11, 0.9, 0.12], 0.04), box([0, 0.3, -3.8], [11, 0.9, 0.12], 0.04), ...[-5.45, 5.45].map((x) => cyl([x, -0.2, 0], [x, 9.6, 0], 0.14, 0.14, 8)), box([0, 9.15, 0], [11.4, 0.14, 0.7], 0.04)));
  });

  // Relay: round can on a bracket, two large studs and one small one.
  inFrame([50.5, 33.5, APRON], () => part(s, "starter_relay", "steel", [0, 10, 14], [
    ink(C.black, lathe(crisp([[0, -2.6], [1.05, -2.6], [1.15, -2.3], [1.15, -0.5], [0, -0.5]]), [0, 0, 0], "z", 26), box([0, 0, -0.25], [3.9, 1.3, 0.12], 0.05)), ink(C.bakelite, lathe(crisp([[0, -3.1], [0.95, -3.1], [1.05, -2.6], [0, -2.6]]), [0, 0, 0], "z", 24)),
    ink(C.copper, ...[-1, 1].map((k) => cyl([k * 1.0, 0, -1.5], [k * 2.0, 0, -1.5], 0.2, 0.2, 12))), ink(C.brass, ...[-1, 1].flatMap((k) => [hex([k * 1.15, 0, -1.5], [k, 0, 0], 0.6, 0.25), hex([k * 1.6, 0, -1.5], [k, 0, 0], 0.6, 0.22)]), cyl([0, 0.2, -3.1], [0, 0.2, -3.5], 0.1, 0.1, 8)),
    ink(C.steel, ...[-1.6, 1.6].map((x) => hex([x, 0, -0.32], [0, 0, -1], 0.5, 0.2))),
  ], { sourced: "6 volt solenoid switch.", need: "Photo of the right inner fender showing the relay and the regulator.", value: 1 }));
  // Regulator: three coils under one cover.
  inFrame([44.2, 33.5, APRON], () => part(s, "regulator", "paint", [0, 22, 14], [
    ink(C.black, box([0, 0.3, -1.5], [5.3, 3.6, 2.4], 0.35, 3), box([0, 0, -0.25], [6.6, 4.4, 0.16], 0.05)), ink(C.bakelite, box([0, -1.95, -0.7], [5.0, 0.7, 0.8], 0.1)),
    ink(C.brass, ...[-1.8, 0, 1.8].flatMap((x) => [hex([x, -1.95, -1.1], [0, 0, -1], 0.45, 0.25), cyl([x, -1.95, -1.1], [x, -1.95, -1.6], 0.1, 0.1, 8)])),
    ink(C.steel, ...[[-3.0, 1.8], [3.0, 1.8], [-3.0, -1.8], [3.0, -1.8]].map(([x, y]) => hex([x, y, -0.33], [0, 0, -1], 0.5, 0.2)), ...[-2.2, 2.2].map((x) => hex([x, 0.4, -2.7], [0, 0, -1], 0.35, 0.12))),
  ], { sourced: "Three coils.", need: "Length, width and height of the cover.", value: 2 }));

  inFrame(ENGINE, () => {
    // Generator: the sourced 44.0 in belt fixes where its pulley is.
    inFrame([0, GEN_Y, GEN_Z], () => {
      const X = BELT_X, b = X - 1.3;
      part(s, "generator", "steel", [10, -6, 18], [
        ink(0x9a2320, lathe(crisp([[0.6, 0], [1.9, 0], [2.2, -0.3], [2.2, -1.1]]), [b, 0, 0], "x", 32), cyl([b - 1.1, 0, 0], [b - 7.2, 0, 0], 2.15, 2.15, 34), lathe(crisp([[2.2, 0], [2.2, -1.2], [1.8, -1.5], [0, -1.5]]), [b - 7.2, 0, 0], "x", 32)),
        ink(C.black, ...circle(0, 0, 1.35, 8).map(([z, y]) => rod([b - 0.02, y, z], "x", 0.3, 0.06, 12)), ...[0.5, 1.5, 2.5].map((a) => turn(box([b - 8, 2.2, 0], [0.8, 0.1, 1.3], 0.03), "x", a * 1.2))),
        ink(C.cast, ...[0, 1].flatMap((k) => [box([b - 0.6 - k * 7.4, -2.5, 0], [0.45, 1.1, 1.1], 0.12), ring([b - 0.6 - k * 7.4, -2.95, 0], "x", 0.2, 0.5, 0.5, 16)]), box([b - 0.5, 2.4, 0], [0.4, 0.7, 0.8], 0.1)),
        ink(C.steel, ...[-1, 1].map((k) => cyl([b + 0.05, 0, k * 1.65], [b - 8.8, 0, k * 1.65], 0.1, 0.1, 8)), lathe(crisp([[0.34, 0.45], [GEN_PULLEY + 0.02, 0.28], [GEN_PULLEY - 0.4, 0.04], [GEN_PULLEY - 0.4, -0.04], [GEN_PULLEY + 0.02, -0.28], [0.34, -0.4]]), [X, 0, 0], "x", 34), cyl([b, 0, 0], [X + 0.6, 0, 0], 0.33, 0.33, 14), hex([X + 0.45, 0, 0], "x", 0.95, 0.35),
          ...Array.from({ length: 10 }, (_, i) => turn(box([X - 0.75, 1.15, 0], [0.5, 1.2, 0.06], 0.02), "x", (i / 10) * Math.PI * 2))),
        ink(C.brass, ...[-0.5, 0.5].map((z) => cyl([b - 7.9, 2.0, z], [b - 7.9, 2.65, z], 0.12, 0.12, 8))),
      ], { sourced: "The 44.0 in belt and the pulley ratio set where it sits: it turns at twice crank speed.", need: "Length and diameter of the body, and a photo of its bracket.", value: 1 });
    });
    part(s, "standin_generator_bracket", "iron", [4, -10, 8], ink(C.cast, ...[12.7, 5.3].map((x) => slab([[4.6, -3.4], [GEN_Z + 0.5, GEN_Y - 3.45], [GEN_Z + 0.5, GEN_Y - 2.5], [4.6, -0.8]], "x", x - 0.75, 0.3)), box([9.2, -2.1, 4.8], [8.2, 2.6, 0.4], 0.1), cyl([13.2, GEN_Y - 2.95, GEN_Z], [4.3, GEN_Y - 2.95, GEN_Z], 0.19, 0.19, 10)));

    // Starter: nine teeth in mesh with the 146 on the flywheel, so its center line is 7.56 in from the crank.
    const ringX = -10.75 - 0.42, cd = (7.12 * (146 + 9)) / 146, y = -2.7, z = Math.sqrt(cd * cd - y * y);
    part(s, "starter", "steel", [0, -12, 20], [
      ink(C.black, cyl([ringX + 1.9, 0, 0], [ringX + 8.6, 0, 0], 2.2, 2.2, 34), lathe(crisp([[2.25, 0], [2.25, 1.0], [1.9, 1.25], [0, 1.25]]), [ringX + 8.6, 0, 0], "x", 32), ring([ringX + 7.4, 0, 0], "x", 2.2, 2.28, 1.6, 34)),
      ink(C.cast, lathe(crisp([[0.5, 0.75], [2.3, 0.75], [2.4, 1.1], [2.25, 1.9], [0.5, 1.9]]), [ringX, 0, 0], "x", 30), slab([[-3.4, -0.7], [-2.6, -1.3], [2.6, -1.3], [3.4, -0.7], [3.4, 0.7], [2.6, 1.3], [-2.6, 1.3], [-3.4, 0.7]], "x", ringX + 0.75, 0.4, { bevel: 0.08 })),
      ink(C.alu, gear([ringX, 0, 0], "x", (7.12 * 9) / 146, 9, 0.7, 0.16)), ink(C.steel, cyl([ringX - 0.9, 0, 0], [ringX + 0.8, 0, 0], 0.22, 0.22, 12), ...[-2.85, 2.85].map((k) => hex([ringX + 1.15, 0, k], "x", 0.75, 0.35)), ...[-1, 1].map((k) => cyl([ringX + 1.9, k * 1.5, 0], [ringX + 10.1, k * 1.5, 0], 0.13, 0.13, 8))),
      ink(C.copper, cyl([ringX + 4.2, 0.9, 2.0], [ringX + 4.2, 1.3, 2.9], 0.19, 0.19, 12)), ink(C.brass, hex([ringX + 4.2, 1.1, 2.45], [0, 0.4, 0.9], 0.6, 0.25)),
    ].map((g) => g.translate(0, y, z)), { sourced: "Nine-tooth pinion in mesh with the 146-tooth flywheel.", need: "Length and diameter of the body.", value: 2 });

    // Distributor at the rear of the engine, leaning to the passenger side, driven by the gear at the back of the cam.
    inFrame([-8.95, 9.0, 1.9], () => part(s, "distributor", "steel", [-6, 22, 8], [
      ink(C.cast, lathe(crisp([[0, -4.4], [0.48, -4.4], [0.55, -1.2], [1.25, -1.0], [1.25, -0.8], [0.8, -0.6], [0.85, 0.5], [2.0, 1.0], [2.05, 2.2], [0, 2.2]]), [0, 0, 0], "y", 30)), ink(C.steel, gear([0, -4.6, 0], "y", 0.5, 14, 0.8, 0.14), box([1.5, -0.95, 0], [1.6, 0.14, 0.7], 0.04), hex([2.0, -0.9, 0], "y", 0.5, 0.25)),
      ink(0x5d2a1a, lathe(crisp([[2.0, 2.2], [2.02, 3.0], [1.75, 3.5], [0, 3.6]]), [0, 0, 0], "y", 32), ...circle(0, 0, 1.3, 8).map(([x, zz]) => lathe(crisp([[0.34, 3.4], [0.32, 4.3], [0.2, 4.3], [0.2, 4.0]]), [x, 0, zz], "y", 14)), lathe(crisp([[0.36, 3.5], [0.34, 4.6], [0.2, 4.6], [0.2, 4.3]]), [0, 0, 0], "y", 14)),
      // Vacuum can: the only advance this distributor has.
      ink(C.alu, lathe([[0, -0.5], [1.0, -0.4], [1.35, -0.1], [1.35, 0.1], [1.0, 0.45], [0.3, 0.6], [0.2, 1.1]], [0.6, 1.5, 3.2], "z", 26), box([0.4, 1.5, 2.2], [0.8, 0.16, 1.6], 0.04)), ink(C.steel, ...[-1, 1].map((k) => pipe([[0, 1.9, k * 2.08], [0, 2.5, k * 2.2], [0, 3.1, k * 2.06], [0, 3.25, k * 1.9]], 0.06, 10, 6))),
    ], { sourced: "Vacuum advance only. Fourteen-tooth gear and points for a V8.", need: "Photo from the passenger side with the air cleaner off.", value: 1 }), [deg(17), 0, 0]);

    // Coil on the intake manifold beside the distributor.
    inFrame([-4.6, 12.6, 4.4], () => part(s, "coil", "steel", [0, 18, 14], [
      ink(C.black, lathe(crisp([[0, -2.6], [1.05, -2.6], [1.1, -2.5], [1.1, 2.3], [0.95, 2.45]]), [0, 0, 0], "x", 28)), ink(C.bakelite, lathe(crisp([[1.0, 2.4], [0.9, 2.75], [0.5, 2.9], [0.4, 3.5], [0.24, 3.5], [0.24, 3.1], [0, 3.1]]), [0, 0, 0], "x", 24)), ink(C.brass, ...[-0.68, 0.68].flatMap((k) => [cyl([2.6, 0, k], [3.2, 0, k], 0.1, 0.1, 8), hex([2.8, 0, k], "x", 0.36, 0.16)])),
      ink(C.steel, ring([0, 0, 0], "x", 1.1, 1.18, 1.1, 28), box([0, -1.3, -0.3], [1.1, 0.5, 1.6], 0.06)),
    ], { need: "Photo showing where the coil is bolted.", value: 1 }));
  });
}

function atTheDash() {
  // Ignition switch at the lower left of the panel, light switch on the panel. Drawn with +x toward the firewall.
  inFrame([DASH_X, 35.4, -21.6], () => part(s, "ign_switch", "steel", [8, 6, 0], [
    ink(C.alu, lathe(crisp([[0, 0.1], [0.75, 0.1], [0.8, 0.3], [0.8, 1.4], [0, 1.4]]), [0, 0, 0], "x", 24)), ink(C.bakelite, lathe(crisp([[0, 1.4], [0.85, 1.4], [0.85, 1.9], [0, 1.9]]), [0, 0, 0], "x", 24)), ink(C.brass, ...[0, 120, 240].map((a) => turn(cyl([1.9, 0.5, 0], [2.3, 0.5, 0], 0.09, 0.09, 8), "x", deg(a)))),
    ink(C.chrome, lathe(crisp([[0.55, -0.25], [0.8, -0.15], [0.85, 0.05], [0.55, 0.05]]), [0, 0, 0], "x", 26)), ink(C.steel, cyl([-0.2, 0, 0], [0.1, 0, 0], 0.52, 0.52, 20)), ink(C.black, box([-0.21, 0, 0], [0.03, 0.42, 0.1], 0.01)),
  ], { sourced: "At the lower left of the instrument panel. Four positions.", need: "Distance from the steering column to the key.", value: 2 }));
  inFrame([DASH_X, 39.4, -25.2], () => part(s, "light_switch", "steel", [9, 10, 0], [
    ink(C.steel, box([1.3, 0, 0], [1.5, 1.5, 1.9], 0.15), cyl([-1.0, 0, 0], [0.6, 0, 0], 0.13, 0.13, 10)), ink(C.bakelite, box([2.2, 0, 0], [0.4, 1.4, 1.8], 0.06)), ink(0xb9965a, spring([1.9, 0.95, -0.7], [1.9, 0.95, 0.7], 0.22, 0.04, 8, 8, 4)),
    ink(C.brass, ...[-0.6, 0, 0.6].map((z) => cyl([2.4, -0.3, z], [2.8, -0.3, z], 0.08, 0.08, 8))), ink(C.cream, lathe([[0, -1.75], [0.45, -1.7], [0.62, -1.45], [0.55, -1.1], [0.3, -0.95]], [0, 0, 0], "x", 22)),
  ], { sourced: "Pull switch with two stops; turning the knob dims the instruments.", need: "Photo of the instrument panel straight on.", value: 1 }));
}

function lamps() {
  // Headlamps: two 7 in sealed beams. Parking lamps are part of the grille.
  const h: P3 = [85.2, 36.5, 29.5];
  bothSides(s, "standin_headlamp", "steel", [16, 0, 4], [ink(0xdfe6e6, lathe([[3.5, 0], [3.45, 0.2], [2.6, 0.85], [1.4, 1.2], [0, 1.3]], h, "x", 36), ...[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((z) => box([h[0] + 1.12 - z * z * 0.1, h[1], h[2] + z], [0.05, 2 * Math.sqrt(8.4 - z * z), 0.08], 0.02))), ink(C.alu, lathe([[3.5, 0], [3.1, -1.1], [1.6, -2.6], [0.8, -3.0], [0, -3.0]], h, "x", 32))], { sourced: "Two 4030 sealed beam lamps." });
  bothSides(s, "standin_headlamp_ring", "chrome", [24, 0, 4], ink(C.chrome, lathe([[3.4, 0.35], [3.5, 0.85], [3.9, 1.0], [4.25, 0.6], [4.35, -0.2], [4.3, -0.6]], h, "x", 44)));

  // Tail lamp: round red lens in a chrome ring at the end of the fender, one 1154 bulb for tail, stop and turn.
  const at: P3 = [-94.2, 32.7, 30.3];
  const lamp = [
    ink(C.red, lathe([[2.55, 0.4], [2.5, 0.9], [2.2, 1.5], [1.5, 1.95], [0.75, 2.1], [0, 2.12]], at, [-1, 0, 0], 40), ...[0.9, 1.5, 2.05].map((r, i) => ring([at[0] - [2.1, 1.97, 1.62][i], at[1], at[2]], "x", r, r + 0.1, 0.1, 32))),
    ink(C.chrome, lathe([[2.5, 0.5], [2.6, 0.95], [2.95, 0.95], [3.2, 0.5], [3.25, -0.1], [3.15, -0.5]], at, [-1, 0, 0], 44)), ink(C.black, ring([at[0] + 0.45, at[1], at[2]], "x", 2.6, 3.3, 0.18, 40)),
    ink(C.steel, lathe([[2.6, -0.4], [2.5, -1.6], [0.9, -2.2], [0.75, -3.0], [0, -3.0]], at, [-1, 0, 0], 30), ring([at[0] + 2.7, at[1], at[2]], "x", 0.5, 0.8, 0.3, 20)), ink(C.glass, ball([at[0] + 0.1, at[1], at[2]], 0.55, [1.3, 1, 1], 14)),
  ];
  const about = { sourced: "One 1154 bulb for tail, stop and turn.", need: "Outside diameter of the chrome ring and how far the lens stands out.", value: 2 as const };
  part(s, "tail_r", "paint", [-16, 0, 6], lamp, about);
  part(s, "tail_l", "paint", [-16, 0, -6], lamp.map(mirror), about);
}

export function electrical() { engineBay(); atTheDash(); lamps(); }
