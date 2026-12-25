// The single fuel pump of the 239 V8, piece by piece. The outside is measured off fig. 26 (p. 52) of the 1954 shop manual supplement
// (Ford 7098-54), the order of the pieces inside comes from fig. 28 (p. 53, fuel side) and from fig. J-9 of Fix Your Ford (p. 133).
// How sizes were read and what is estimated: research/carburetor-fuel-pump-pictures-2026-12-25.md.
// Origin in the middle of the mounting face. +x is forward, +z into the engine, so the pump hangs out to -z with its glass bowl on top.
import { hull } from "./carburetor";
import { arc, ball, box, C, circle, crisp, cyl, deg, hex, ink, lathe, part, pipe, ring, slab, spring, turn, type P2, type P3 } from "./kit";

const ZINC = 0xb4b6b4, PLATE = 0xa9adb1, HOLE = 0x3c3e41;
const FIG26 = "Shop manual supplement, fig. 26, p. 52.", FIG28 = "Shop manual supplement, fig. 28, p. 53.", J9 = "Fix Your Ford, fig. J-9, p. 133.";
/** Centerline of bowl and diaphragm; the joint between body and cover; the seat of the bowl; the pin the rocker arm turns on. */
const Z = -2.1, SPLIT = 1.3, RIM = 2.68, PIN: P2 = [-0.48, 0];
/** The two mounting bolts, from the middle of the face. Fig. 26 looks along this distance, so it is the most the front of the engine leaves room for. */
const BOLT = 1.2;
/** Port ends in this frame: one faces forward, the other away from the engine (fig. 26). */
export const FRONT_PORT: P3 = [1.35, 2.2, Z - 0.67], SIDE_PORT: P3 = [0.3, 2.2, Z - 1.62];
/** Camshaft eccentric in this frame (z, y), its radius and the middle of its width. */
export interface Cam { z: number; y: number; r: number; x: number }

/** Rocker arm in (z, y) as fig. 26 shows it off the engine, pivot at the pin. */
const ARM: P2[] = [[-0.95, 0.1], [-0.95, -0.08], [-0.6, -0.24], [0.02, -0.26], [0.42, -0.16], [3.6, 3.02], [3.68, 3.3], [3.2, 3.4], [0.14, 0.34], [-0.3, 0.3], [-0.6, 0.14]];
/** How far the arm must turn down for its upper edge to rest on the eccentric. */
function seatArm(cam: Cam): number {
  const clear = (t: number) => {
    const c = Math.cos(t), s = Math.sin(t), p = ARM.map(([z, y]): P2 => [PIN[0] + (z - PIN[0]) * c + y * s, y * c - (z - PIN[0]) * s]);
    return Math.min(...p.map((a, i) => { const b = p[(i + 1) % p.length], d = [b[0] - a[0], b[1] - a[1]], k = Math.max(0, Math.min(1, ((cam.z - a[0]) * d[0] + (cam.y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(a[0] + d[0] * k - cam.z, a[1] + d[1] * k - cam.y); })) - cam.r;
  };
  let lo = 0, hi = deg(40);
  for (let i = 0; i < 30; i++) { const t = (lo + hi) / 2; if (clear(t) > 0) hi = t; else lo = t; }
  return hi;
}

export function fuelPump(cam: Cam) {
  const sys = "fuel", axis: P3 = [0, 0, Z], both = <T,>(f: (s: 1 | -1) => T): T[] => [f(1), f(-1)];
  const gap = 0.62, open = Math.PI * 2 - 2 * gap; // the lower cylinder is open toward the engine, where the link comes in
  const screws = Array.from({ length: 6 }, (_, i): P2 => { const a = deg(5 + i * 60); return [1.42 * Math.cos(a), Z + 1.42 * Math.sin(a)]; });
  const flange = hull([[BOLT, 0, 0.42], [-BOLT, 0, 0.42], [0, 0.78, 0.5], [0, -0.78, 0.5]]), slot = [...arc(0, 0.5, 0.28, 0, Math.PI, 8), ...arc(0, -0.3, 0.28, Math.PI, Math.PI * 2, 8)];
  const eyes = both((s) => circle(s * BOLT, 0, 0.17, 14));

  part(sys, "fuel_pump_v8_body", "aluminum", [6, -10, -18], ink(ZINC,
    slab(flange, "z", -0.28, 0.28, { holes: [slot, ...eyes], bevel: 0.03 }),
    ...both((s) => slab([[-0.2, 1.24], [-0.62, 1.24], [-0.95, 0.44], [-1.75, 0.44], [-1.75, -0.66], [-0.2, -0.66]], "x", s * 0.36 - 0.06, 0.12, { holes: [circle(...PIN, 0.14, 16)] })), // side walls of the arm housing
    box([0, 1.02, -0.6], [0.72, 0.12, 0.8], 0.03), box([0, -0.66, -0.95], [0.72, 0.12, 1.5], 0.03), // its roof and floor
    slab([[-0.2, -1.2], [-0.2, -0.66], [-1.6, -0.66]], "x", -0.07, 0.14), // rib under it
    ...both((s) => slab(hull([[PIN[0], 0.02, 0.28]]), "x", s * 0.45 - 0.05, 0.1, { holes: [circle(...PIN, 0.14, 16)] })), // pads round the pin
    lathe([[0.42, -0.62], [0.42, 0.36], [0.53, 0.44], [0.53, -0.72], [0.42, -0.72], [0.42, -0.62]], axis, "y", 30, gap, open), cyl([0, -0.74, Z], [0, -0.62, Z], 0.5, 0.53, 30), // lower cylinder
    lathe(crisp([[0.16, 0.36], [0.8, 0.42], [1.09, 1.02], [1.62, 1.06], [1.62, SPLIT - 0.02], [1.0, SPLIT - 0.02], [0.72, 0.52], [0.16, 0.48], [0.16, 0.36]]), axis, "y", 44), // bell under the diaphragm
  ), { sourced: `Outline measured off ${FIG26} The inside, with a shelf for the spring and room below it for the link, follows from the order of the pieces in fig. 28, p. 53.`, need: "Photo of the pump from the front with a ruler, and one of the mounting face with the pump off.", value: 1 });

  const cover = lathe(crisp([[0, 1.84], [1.0, 1.84], [1.05, SPLIT + 0.04], [1.62, SPLIT + 0.04], [1.62, 1.54], [1.3, 1.6], [1.12, 1.72], [1.0, 2.0], [1.05, 2.4], [1.2, 2.46], [1.2, RIM], [1.06, RIM], [1.06, 2.56], [0.3, 2.56], [0.28, 3.4], [0.2, 3.44], [0.12, 3.44], [0.12, 2.5], [0, 2.5]]), axis, "y", 44);
  part(sys, "fuel_pump_v8_cover", "aluminum", [6, 4, -18], ink(ZINC, cover,
    ring([FRONT_PORT[0] - 0.5, FRONT_PORT[1], FRONT_PORT[2]], "x", 0.17, 0.29, 1.0, 22), box([0.4, 2.2, FRONT_PORT[2]], [0.9, 0.5, 0.5], 0.1),
    ring([SIDE_PORT[0], SIDE_PORT[1], SIDE_PORT[2] + 0.4], "z", 0.17, 0.27, 0.8, 22), box([SIDE_PORT[0], 2.2, SIDE_PORT[2] + 0.85], [0.5, 0.5, 0.5], 0.1),
    ...both((s) => cyl([s * 0.95, 2.28, Z], [s * 1.24, 2.28, Z], 0.12, 0.12, 12)), // ears for the bail
  ), { sourced: `Outline measured off ${FIG26} It holds the inlet and the outlet, one facing forward and one away from the engine. The post in the middle: ${FIG28} Which port is which is not labelled; the line to the carburetor leaves the outer one in fig. 1, p. 5.`, need: "Photo of the pump from above, with both fuel lines in view.", value: 1 });
  part(sys, "fuel_pump_v8_cover_screws", "steel", [6, 9, -18], screws.map(([x, z]) => ink(C.steel, ring([x, 1.565, z], "y", 0.095, 0.17, 0.05, 16), hex([x, 1.59, z], "y", 0.31, 0.15), cyl([x, 1.1, z], [x, 1.6, z], 0.085, 0.085, 10))),
    { sourced: `Hexagon heads with lock washers. ${FIG26} Three of them show over the near half, 60 degrees apart, which makes six.`, need: "Photo of the pump from above, to count them.", value: 3 });

  // Diaphragm between body and cover, pull rod down to the link.
  part(sys, "fuel_pump_v8_diaphragm", "steel", [6, -2, -18], [
    ink(0x2b2621, lathe(crisp([[0, -0.03], [1.6, -0.03], [1.6, 0.03], [0, 0.03]]), [0, SPLIT + 0.01, Z], "y", 44)),
    ink(PLATE, ...both((s) => lathe(crisp([[0, 0], [0.85, 0], [0.9, 0.04], [0, 0.05]]), [0, SPLIT + 0.01 + s * 0.03, Z], [0, s, 0], 32)), cyl([0, SPLIT + 0.06, Z], [0, SPLIT + 0.16, Z], 0.14, 0.12, 14),
      cyl([0, 0.16, Z], [0, SPLIT, Z], 0.085, 0.085, 12), ring([0, 0.03, Z], "x", 0.075, 0.16, 0.13, 20)),
  ], { sourced: `Round cloth disc between two metal plates, with an eye at the end of its rod that hooks on the link: p. 52. ${FIG28} ${J9}`, need: "The old diaphragm next to a ruler.", value: 3 });
  part(sys, "fuel_pump_v8_diaphragm_spring", "steel", [6, -6, -18], [ink(C.bright, spring([0, 0.51, Z], [0, 1.12, Z], 0.42, 0.045, 4, 20, 7)), ink(PLATE, lathe(crisp([[0.12, 0.05], [0.5, 0.05], [0.52, 0], [0.12, 0], [0.12, 0.05]]), [0, 1.15, Z], "y", 26))],
    { sourced: `Between a seat against the diaphragm and the body. ${FIG28} ${J9}`, need: "The spring next to a ruler.", value: 3 });
  part(sys, "fuel_pump_v8_valves", "steel", [6, 1, -18], [
    ink(C.gasket, ...both((s) => ring([s * 0.42, 1.81, Z], "y", 0.16, 0.33, 0.04, 22)), box([0, 1.81, Z], [0.3, 0.04, 0.16], 0.01)),
    ink(C.brass, ...both((s) => ring([s * 0.42, 1.71, Z], "y", 0.14, 0.31, 0.14, 24))), ink(HOLE, ...both((s) => cyl([s * 0.42, 1.69 + s * 0.04, Z], [s * 0.42, 1.72 + s * 0.04, Z], 0.15, 0.15, 18))),
    ink(PLATE, slab(hull([[0.42, Z, 0.3], [-0.42, Z, 0.3]]), "y", 1.59, 0.045, { holes: both((s) => circle(s * 0.42, Z, 0.17, 18)) }), slab(hull([[0, Z + 0.45, 0.1], [0, Z - 0.45, 0.1]]), "y", 1.59, 0.045)),
  ], { sourced: `Two round valves side by side on one gasket, held up into the cover by a plate. ${FIG28} Which way round they sit across the pump is not shown.`, need: "Photo of the underside of the cover.", value: 3 });
  part(sys, "fuel_pump_v8_valve_plate_screws", "steel", [6, -0.5, -18], both((s) => ink(C.steel, cyl([0, 1.5, Z + s * 0.45], [0, 1.59, Z + s * 0.45], 0.12, 0.14, 16), cyl([0, 1.59, Z + s * 0.45], [0, 1.95, Z + s * 0.45], 0.07, 0.07, 10))),
    { sourced: `Ford 26466-S. ${FIG28} The text says screws, the figure points at one: two is an estimate.`, need: "Photo of the underside of the cover.", value: 3 });

  // Rocker arm, link, spring and pin.
  const t = seatArm(cam), about: P3 = [0, PIN[1], PIN[0]], swing = (g: ReturnType<typeof ink>) => turn(g, "x", t, about);
  const rivets: P2[] = [[3.32, 3.12], [2.54, 2.3], [1.28, 0.97], [0.42, 0.05]];
  part(sys, "fuel_pump_v8_rocker_arm", "steel", [6, -4, -8], swing(ink(C.steel,
    slab(ARM, "x", cam.x - 0.11, 0.22, { holes: [circle(...PIN, 0.17, 18)], bevel: 0.02 }), ...rivets.map(([z, y]) => cyl([cam.x - 0.15, y, z], [cam.x + 0.15, y, z], 0.11, 0.11, 14)))),
  { sourced: `Straight flat arm up to the eccentric on the camshaft, with a rounded tip and rivet heads along it, measured off ${FIG26} It is turned down until it rests on the eccentric.`, need: "The arm from the front of the car, for its thickness.", value: 2 });
  const tail: P3 = [cam.x, 0.1 * Math.cos(t) + 0.47 * Math.sin(t) + 0.05, PIN[0] - 0.36];
  part(sys, "fuel_pump_v8_rocker_arm_spring", "steel", [6, 1, -10], ink(C.bright, spring([tail[0], tail[1], tail[2]], [tail[0], 0.96, tail[2]], 0.13, 0.022, 6, 12, 6)),
    { sourced: `Presses the inner end of the arm down, so its tip follows the eccentric. ${FIG28} ${J9}`, need: "The spring next to a ruler.", value: 3 });
  part(sys, "fuel_pump_v8_rocker_arm_pin", "steel", [16, -4, -12], ink(C.bright, cyl([-0.52, PIN[1], PIN[0]], [0.52, PIN[1], PIN[0]], 0.125, 0.125, 18), ...both((s) => ball([s * 0.52, PIN[1], PIN[0]], 0.13, [0.5, 1, 1], 14))),
    { sourced: `Across the arm housing, spread at one end to hold it: p. 52. ${FIG26}`, need: "Diameter of the pin.", value: 3 });
  part(sys, "fuel_pump_v8_link_bushing", "steel", [6, -8, -12], [
    ink(C.brass, ring([0, PIN[1], PIN[0]], "x", 0.128, 0.165, 0.56, 20)),
    ink(PLATE, slab([...arc(PIN[0], 0, 0.26, deg(60), deg(-60), 10), [-1.0, -0.2], [-1.75, -0.2], [-2.2, -0.16], [-2.26, 0.14], [-2.17, 0.16], [-2.13, -0.03], [-1.8, -0.03], [-1.1, 0.1], [-0.8, 0.12]], "x", -0.13, 0.1, { holes: [circle(...PIN, 0.166, 16)] })),
  ], { sourced: `The link turns on the bushing beside the arm and hooks the eye of the pull rod: p. 52. ${FIG28} ${J9}`, need: "Link and bushing next to a ruler.", value: 3 });

  // Glass bowl, bail and filter.
  const glass: P2[] = [[1.05, 0], [1.03, 0.45], [0.98, 0.88], [0.84, 1.24], [0.62, 1.44], [0.42, 1.52], [0, 1.53]];
  part(sys, "fuel_pump_v8_sediment_bowl", "glass", [6, 16, -18], [
    ink(C.glass, lathe(glass, [0, RIM, Z], "y", 40), lathe(glass.map(([r, y]): P2 => [Math.max(0, r - 0.09), Math.max(0, y - 0.09)]), [0, RIM, Z], "y", 40), ring([0, RIM + 0.005, Z], "y", 0.96, 1.05, 0.01, 40)),
    ink(C.gasket, ring([0, RIM - 0.05, Z], "y", 0.9, 1.05, 0.08, 36)),
    ink(C.steel, pipe([[-1.2, 2.28, Z], [-1.27, 2.34, Z], [-1.28, 2.6, Z], [-1.22, 3.4, Z], [-1.08, 4.2, Z], [-0.5, 4.95, Z], [-0.16, 5.16, Z], [0.16, 5.16, Z], [0.5, 4.95, Z], [1.08, 4.2, Z], [1.22, 3.4, Z], [1.28, 2.6, Z], [1.27, 2.34, Z], [1.2, 2.28, Z]], 0.055, 80, 8),
      lathe(crisp([[0.3, 0], [0.3, 0.08], [0.22, 0.14], [0.22, 0.32], [0, 0.32]]), [0, RIM + 1.53, Z], "y", 22), cyl([0, 4.5, Z], [0, 5.12, Z], 0.1, 0.1, 12), lathe(crisp([[0, 0], [0.24, 0], [0.24, 0.2], [0, 0.2]]), [0, 4.55, Z], "y", 20), slab(hull([[0.34, Z, 0.09], [-0.34, Z, 0.09]]), "y", 4.57, 0.16)),
  ], { sourced: `Glass bowl on a gasket, held by a wire bail with a thumb nut, measured off ${FIG26}`, need: "Diameter and height of the bowl.", value: 3 });
  part(sys, "fuel_filter", "felt", [6, 12, -26], ink(0xd8c79c, slab(Array.from({ length: 72 }, (_, i): P2 => { const a = (i / 72) * Math.PI * 2, r = i % 2 ? 0.85 : 0.78; return [r * Math.cos(a), Z + r * Math.sin(a)]; }), "y", RIM + 0.02, 0.92, { holes: [circle(0, Z, 0.42, 20)] })),
    { sourced: `Upright drum over the post in the sediment bowl. ${FIG26} ${FIG28}`, need: "Diameter and height of one element.", value: 3 });

  part(sys, "fuel_pump_v8_mounting_bolts", "steel", [6, -2, -22], both((s) => ink(C.steel, hex([s * BOLT, 0, -0.33], [0, 0, -1], 0.5, 0.26), ring([s * BOLT, 0, -0.305], "z", 0.16, 0.28, 0.05, 16), cyl([s * BOLT, 0, -0.32], [s * BOLT, 0, 0.4], 0.145, 0.145, 12))),
    { sourced: "Two: shop manual supplement, p. 52. They sit in front of and behind the arm, as the gasket in Fix Your Ford, fig. J-9, p. 133, shows.", need: "Thread size and length.", value: 3 });
  part(sys, "fuel_pump_v8_mounting_gasket", "felt", [6, -2, -11], ink(C.gasket, slab(flange, "z", 0, 0.04, { holes: [slot, ...eyes] })), { sourced: `Same outline as the mounting face, with a slot for the arm. ${J9}`, need: "Outline of the gasket.", value: 3 });
}
