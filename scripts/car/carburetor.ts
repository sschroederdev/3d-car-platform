// The two-barrel carburetor of the 239 V8, piece by piece. Every shape is read off the 1954 shop manual supplement (Ford 7098-54): figs. 1 and 2
// (p. 5), 7 (p. 41), 20 (p. 48), 21 and 22 (p. 49), 23 to 25 (p. 50), with fig. J-3 and J-4 of Fix Your Ford (pp. 120 and 122) for what lies
// hidden inside. Which figure gives which part, how sizes were read and what is left out: research/carburetor-fuel-pump-pictures-2026-12-25.md.
// Origin in the middle of the base. +x is forward, so the fuel bowl; +z the car's right, where the choke and throttle levers are.
import { arc, ball, box, C, circle, crisp, cyl, deg, fuse, hex, ink, lathe, part, pipe, plain, ring, slab, spring, turn, type Geo, type P2, type P3 } from "./kit";

const ZINC = 0xb4b6b4, PLATE = 0xa9adb1, SLOT = 0x3c3e41;
const FIG = (n: string, p: string) => `Shop manual supplement, fig. ${n}, p. ${p}.`;

/** Outline round a set of circles (x, z, radius), as a string pulled tight round them. */
export function hull(circles: readonly (readonly [number, number, number])[], grow = 0): P2[] {
  const pts = circles.flatMap(([x, y, r]) => circle(x, y, r + grow, 32)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turnOf = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list: P2[]) => list.reduce<P2[]>((h, p) => { while (h.length > 1 && turnOf(h[h.length - 2], h[h.length - 1], p) <= 1e-9) h.pop(); h.push(p); return h; }, []);
  return [...half(pts).slice(0, -1), ...half([...pts].reverse()).slice(0, -1)];
}
/** Rectangle with round corners from its limits. */
const rect = (x0: number, x1: number, y0: number, y1: number, r: number): P2[] => [
  ...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, 5), ...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, 5), ...arc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, 5), ...arc(x1 - r, y0 + r, r, Math.PI * 1.5, Math.PI * 2, 5),
];
/** Slotted screw: seat under the head, direction from the seat to the head, thread radius, head radius and height, length under the head, with or without a lock washer. */
function screw(seat: P3, dir: P3, r: number, head: number, h: number, length: number, washer = true): Geo {
  const on = (t: number): P3 => [seat[0] + dir[0] * t, seat[1] + dir[1] * t, seat[2] + dir[2] * t], w = washer ? 0.045 : 0;
    const across: P3 = Math.abs(dir[1]) > 0.5 ? [head * 1.5, 0.03, 0.05] : Math.abs(dir[0]) > 0.5 ? [0.03, head * 1.5, 0.05] : [0.05, head * 1.5, 0.03];
  return fuse([ink(C.steel, ...(washer ? [ring(on(w / 2), dir, r + 0.01, head * 0.95, w, 18)] : []), lathe(crisp([[0, w], [head, w], [head, w + h * 0.7], [head * 0.8, w + h], [0, w + h]]), seat, dir, 18), cyl(on(-length), on(w), r * 0.9, r, 10)), ink(SLOT, plain(on(w + h), across))]);
}

/** Bores: 1 1/4 in, side by side across the car. The hole ahead of them holds the power valve (fig. 22). */
const BX = -0.3, BZ = 0.86, BORE = 0.625, POWER: P2 = [1.2, 0];
/** Joints between the three bodies, bottom to top. */
const LOW = 1.2, MID = 1.24, RIM = 2.92, TOP = 2.97;
/** Screws: throttle body to main body (fig. 22: three) and air horn to main body (fig. 22: five). */
const LOWER: P2[] = [[-1.4, 1.5], [-1.4, -1.5], [2.3, 0]], UPPER: P2[] = [[-1.45, 1.3], [-1.45, -1.3], [1.5, 1.62], [1.5, -1.62], [3.2, 0]];
const PUMP: P2 = [0.6, 1.97], ROD: P2 = [0.0, 1.97];
const both = <T,>(f: (s: 1 | -1) => T): T[] => [f(1), f(-1)];
const bores = (r: number) => both((s) => circle(BX, s * BZ, r, 28));

/** Outlines from above. */
const triangle = (grow = 0) => hull([[BX, BZ, 0.8], [BX, -BZ, 0.8], [POWER[0], 0, 0.86], ...LOWER.map(([x, z]) => [x, z, 0.27] as const)], grow);
const rim = (grow = 0) => hull([...UPPER.map(([x, z]) => [x, z, 0.26] as const), [2.35, 1.0, 0.5], [2.35, -1.0, 0.5]], grow);
const bowl = (grow = 0) => hull([[1.15, 1.37, 0.2], [1.15, -1.37, 0.2], [2.3, 0.95, 0.5], [2.3, -0.95, 0.5], [2.75, 0, 0.35]], grow).map(([x, z]): P2 => [Math.max(x, 1.0 - grow), z]);
const throat = () => rect(-1.35, 0.86, -1.52, 1.52, 0.35);
const pumpLug = (grow = 0) => hull([[PUMP[0], PUMP[1], 0.4], [ROD[0], ROD[1], 0.24], [0.5, 1.4, 0.2]], grow);

const FLOAT = { x: 1.76, y: TOP - 1.29 + 0.6, r: 0.6, half: 1.2 };
const SEAT_X = 2.62, CHOKE_Y = 4.56, SHAFT_Y = 0.9;
/** Seat of the fuel line's nut on the air horn, in this frame. Fuel comes in at the front of the top (figs. 1 and 2). */
export const INLET: P3 = [3.2, 4.1, 0];

export function carburetor() {
  const sys = "fuel";
  // ---- throttle body ----
  part(sys, "carb_v8_throttle_body", "iron", [0, 5, 0], ink(C.castDark,
    slab(hull([[BX, 1.75, 0.4], [BX, -1.75, 0.4], [-1.95, 0, 0.4], [0.5, 0.75, 0.3], [0.5, -0.75, 0.3]]), "y", 0, 0.31, { holes: [...bores(BORE), ...[[BX, 1.75], [BX, -1.75], [-1.95, 0]].map(([x, z]) => circle(x, z, 0.17, 14))], bevel: 0.03 }),
    slab(triangle(-0.04), "y", 0.28, 0.14, { holes: bores(BORE) }),
    slab(triangle(-0.04), "y", 0.4, LOW - 0.56, { holes: [...bores(BORE), circle(...POWER, 0.72, 28)] }),
    slab(triangle(), "y", LOW - 0.18, 0.18, { holes: [...bores(BORE), circle(...POWER, 0.72, 28), ...LOWER.map(([x, z]) => circle(x, z, 0.1, 12))], bevel: 0.03 }),
    ...both((s) => cyl([-0.9, 0.6, s * BZ], [-1.32, 0.6, s * BZ], 0.24, 0.2, 18)), // bosses of the idle needles
    ...both((s) => cyl([BX, SHAFT_Y, s * 1.5], [BX, SHAFT_Y, s * 1.92], 0.24, 0.22, 18)), // shaft bearings
    ring([-1.1, 0.62, 1.62], "x", 0.34, 0.45, 0.8, 24), cyl([-0.72, 0.62, 1.62], [-0.66, 0.62, 1.62], 0.45, 0.4, 24), box([-0.85, 0.62, 1.25], [0.6, 0.6, 0.5], 0.08), // chamber of the spark control valve
  ), { sourced: `Three round openings in a triangle, two for the 1 1/4 in bores and one for the power valve, three screw holes, idle needles and spark valve at the rear. ${FIG("20", "48")} ${FIG("22", "49")}`, need: "Photo of the throttle body from above and from below, with a ruler.", value: 2 });

  const plate = (s: number) => turn(cyl([BX, SHAFT_Y - 0.025, s * BZ], [BX, SHAFT_Y + 0.025, s * BZ], BORE - 0.012, BORE - 0.012, 32), "z", deg(-7), [BX, SHAFT_Y, s * BZ]);
  const LEVER_Z = 2.28, holes: P2[] = [0.36, 0.52, 0.68].map((d): P2 => [BX + d, SHAFT_Y + 0.02]);
  part(sys, "carb_v8_throttle_plates_shaft", "steel", [0, 2, 6], [
    ink(C.brass, ...both(plate)),
    ink(PLATE, cyl([BX, SHAFT_Y, -1.96], [BX, SHAFT_Y, LEVER_Z + 0.14], 0.125, 0.125, 18),
      slab(hull([[BX, SHAFT_Y, 0.27], [BX + 0.7, SHAFT_Y, 0.14]]), "z", LEVER_Z - 0.05, 0.1, { holes: holes.map(([x, y]) => circle(x, y, 0.055, 12)) }), // lever with the three holes for the pump link
      slab(hull([[BX, SHAFT_Y, 0.22], [-0.78, SHAFT_Y + 0.06, 0.12]]), "z", LEVER_Z - 0.05, 0.1), box([-0.78, SHAFT_Y + 0.15, LEVER_Z - 0.12], [0.26, 0.07, 0.34], 0.02), // tab under the idle speed screw
      slab([[BX - 0.14, SHAFT_Y], [BX + 0.14, SHAFT_Y], [BX - 0.12, 0.1], [BX - 0.34, 0.1]], "z", LEVER_Z + 0.05, 0.09), ball([BX - 0.23, 0.12, LEVER_Z + 0.26], 0.15, [1, 1, 1], 14), cyl([BX - 0.23, 0.12, LEVER_Z + 0.08], [BX - 0.23, 0.12, LEVER_Z + 0.24], 0.08, 0.08, 10)), // arm down to the throttle linkage
    ...both((s) => fuse([-0.27, 0.27].map((d) => screw([BX, SHAFT_Y + 0.12, s * BZ + d], [0, 1, 0], 0.045, 0.08, 0.05, 0.2, false)))),
  ], { sourced: `Round plates on one shaft across the car, two screws each, drawn closed. The lever has three holes for the pump link. ${FIG("20", "48")} Fix Your Ford, fig. J-3, p. 120.`, need: "Photo of the throttle lever from the car's right.", value: 2 });

  part(sys, "carb_v8_idle_needles", "steel", [-6, 2, 0], both((s) => fuse([
    ink(C.brass, cyl([-1.02, 0.6, s * BZ], [-1.3, 0.6, s * BZ], 0.02, 0.075, 12), cyl([-1.3, 0.6, s * BZ], [-1.72, 0.6, s * BZ], 0.075, 0.075, 12), cyl([-1.72, 0.6, s * BZ], [-1.88, 0.6, s * BZ], 0.19, 0.19, 20)),
    ink(SLOT, plain([-1.885, 0.6, s * BZ], [0.03, 0.34, 0.06])), ink(C.bright, spring([-1.33, 0.6, s * BZ], [-1.71, 0.6, s * BZ], 0.115, 0.02, 5, 10, 5)),
  ])), { sourced: `Two, facing the rear, one for each bore, each with a spring under a slotted head. ${FIG("20", "48")}`, need: "Length and thread of one needle.", value: 3 });

  const V: P3 = [-1.5, 0.62, 1.62], vx = (d: number): P3 => [V[0] - d, V[1], V[2]];
  part(sys, "carb_v8_spark_control_valve", "steel", [-9, 2, 3], [
    ink(ZINC, hex(vx(0.05), [-1, 0, 0], 1.1, 0.2), lathe(crisp([[0.44, 0.25], [0.44, 0.4], [0.36, 0.47], [0, 0.47]]), V, [-1, 0, 0], 28)),
    ink(SLOT, ...circle(0, 0, 0.25, 5).map(([y, z]) => cyl([V[0] - 0.465, V[1] + y, V[2] + z], [V[0] - 0.478, V[1] + y, V[2] + z], 0.045, 0.045, 10)), cyl(vx(0.02), vx(0.05), 0.32, 0.32, 24)), // breather holes, diaphragm
    ink(C.brass, ring(vx(-0.24), "x", 0.13, 0.3, 0.3, 22), cyl(vx(0.02), vx(-0.68), 0.06, 0.06, 10), lathe([[0.06, 0], [0.12, 0.08], [0.12, 0.2], [0.06, 0.24]], vx(-0.42), "x", 14)),
    ink(C.bright, spring(vx(0), vx(-0.38), 0.1, 0.014, 6, 10, 5)),
  ], { sourced: `Large hexagon with a round cap and five holes, facing the rear on the right side. Inside: a diaphragm, a stem with the valve on it, and a spring. ${FIG("7", "41")} ${FIG("20", "48")}`, need: "The valve next to a ruler.", value: 3 });
  part(sys, "carb_v8_spark_control_valve_gasket", "felt", [-7.5, 2, 3], ink(C.gasket, ring(vx(0.025), "x", 0.34, 0.5, 0.05, 28)), { sourced: `Between the valve and its seat. ${FIG("7", "41")}` });

  part(sys, "carb_v8_throttle_body_gasket", "felt", [0, 7, 0], ink(C.gasket, slab(triangle(), "y", LOW, MID - LOW, { holes: [...both((s) => circle(BX, s * BZ, 0.72, 28)), circle(...POWER, 0.74, 28), ...LOWER.map(([x, z]) => circle(x, z, 0.11, 12))] })),
    { sourced: `Triangle with three large holes and three screw holes. ${FIG("22", "49")}`, need: "The old gasket on a scanner or next to a ruler. It gives the spacing of the bores and screws.", value: 2 });
  part(sys, "carb_v8_throttle_body_screws", "steel", [0, 9, 0], [
    ...LOWER.slice(0, 2).map(([x, z]) => screw([x, MID + 0.36, z], [0, 1, 0], 0.09, 0.17, 0.15, 0.62)), screw([LOWER[2][0], LOW - 0.18, 0], [0, -1, 0], 0.09, 0.17, 0.15, 0.55),
  ], { sourced: `Three with lock washers. The two at the rear go in from above, the front one from below: ${FIG("20", "48")} Fix Your Ford, fig. J-3, p. 120.`, need: "Thread and length of each.", value: 3 });

  // ---- main body ----
  const wells = both((s) => circle(0.68, s * BZ, 0.13, 14));
  part(sys, "carb_v8_main_body", "aluminum", [0, 12, 0], ink(ZINC,
    slab(triangle(), "y", MID, 0.16, { holes: [...bores(BORE), circle(...POWER, 0.3, 24), ...LOWER.map(([x, z]) => circle(x, z, 0.1, 12))] }),
    ...both((s) => ring([-1.4, MID + 0.18, s * 1.5], "y", 0.1, 0.25, 0.36, 18)), // lugs under the two rear screws
    slab(rect(-1.22, 0.94, -1.6, 1.6, 0.6), "y", MID + 0.12, 1.09, { holes: [...bores(0.8), ...wells, circle(0.6, 0, 0.11, 14)] }),
    ...both((s) => lathe([[0.8, MID + 0.02], [BORE, MID + 0.02], [BORE, 1.42], [0.56, 1.75], [0.5, 2.12], [0.56, 2.28], [0.72, 2.45], [0.8, 2.45], [0.8, MID + 0.02]], [BX, 0, s * BZ], "y", 32)), // venturis
    slab(rect(-1.5, 0.98, -1.66, 1.66, 0.42), "y", 2.4, RIM - 2.45, { holes: [throat()] }), // wall round the nozzle bars
    slab(bowl(), "y", MID + 0.02, 0.14, { holes: [circle(...POWER, 0.3, 24)] }), slab(bowl(), "y", MID + 0.1, RIM - MID - 0.15, { holes: [bowl(-0.13)] }), // fuel bowl
    slab(rim(), "y", RIM - 0.18, 0.18, { holes: [throat(), bowl(-0.13), ...UPPER.map(([x, z]) => circle(x, z, 0.09, 12))], bevel: 0.03 }),
    ...UPPER.map(([x, z]) => ring([x, RIM - 0.4, z], "y", 0.09, 0.2, 0.55, 18)),
    slab(pumpLug(), "y", RIM - 0.24, 0.24, { holes: [circle(...PUMP, 0.29, 22), circle(...ROD, 0.12, 14)] }), ring([PUMP[0], 2.02, PUMP[1]], "y", 0.29, 0.39, 1.35, 24), cyl([PUMP[0], 1.3, PUMP[1]], [PUMP[0], 1.42, PUMP[1]], 0.36, 0.39, 24), box([0.6, 1.95, 1.64], [0.4, 1.1, 0.12], 0.02), // pump cylinder
    ...both((s) => fuse([ring([1.12, 1.62, s * 0.65], "x", 0.1, 0.2, 0.26, 18), ring([2.93, 1.62, s * 0.65], "x", 0.17, 0.28, 0.24, 20)])), // seats of the main jets, holes of the drain plugs
    ring([-1.55, 2.02, 0.95], "x", 0.12, 0.23, 0.6, 20), // vacuum connection to the distributor
    cyl([-0.75, 2.05, 1.58], [-0.75, 2.05, 1.76], 0.2, 0.16, 18), // pivot of the throttle kicker
  ), { sourced: `Two bores behind a fuel bowl that narrows to the front, pump cylinder at the right rear corner of the bowl, two drain plugs in the front, vacuum connection at the rear. ${FIG("22", "49")} ${FIG("23", "50")} ${FIG("24", "50")} The venturis: Fix Your Ford, fig. J-4, p. 122. The angled branch on the left side in figs. 23 and 24 is left out, because neither shows where it ends.`, need: "Photos of the carburetor from the left, the front and above with the air cleaner off. The left side is the one the manual does not show.", value: 1 });

  part(sys, "carb_v8_main_jets", "steel", [9, 11, 0], both((s) => fuse([ink(C.brass, cyl([1.02, 1.62, s * 0.65], [1.26, 1.62, s * 0.65], 0.1, 0.1, 14), hex([1.25, 1.62, s * 0.65], "x", 0.3, 0.1)), ink(SLOT, cyl([1.35, 1.62, s * 0.65], [1.356, 1.62, s * 0.65], 0.035, 0.035, 10), plain([1.352, 1.62, s * 0.65], [0.01, 0.2, 0.03]))])),
    { sourced: `Two, low in the bowl on either side of the power valve, facing the drain plugs. ${FIG("24", "50")}`, need: "Hexagon size and thread. The jet size is stamped on the side.", value: 3 });
  part(sys, "carb_v8_drain_plugs", "steel", [14, 11, 0], both((s) => fuse([ink(C.gasket, ring([3.07, 1.62, s * 0.65], "x", 0.17, 0.29, 0.04, 22)), ink(C.brass, cyl([2.88, 1.62, s * 0.65], [3.1, 1.62, s * 0.65], 0.165, 0.165, 18), lathe(crisp([[0, 0], [0.27, 0], [0.27, 0.1], [0.23, 0.15], [0, 0.15]]), [3.09, 1.62, s * 0.65], "x", 22)), ink(SLOT, plain([3.235, 1.62, s * 0.65], [0.03, 0.42, 0.06]))])),
    { sourced: `Two, slotted, each on a round gasket. ${FIG("23", "50")}`, need: "Head diameter and thread.", value: 3 });
  part(sys, "carb_v8_power_valve", "steel", [0, 8.5, 0], [
    ink(C.brass, hex([POWER[0], 0.72, 0], "y", 0.76, 0.2), lathe(crisp([[0, 0.5], [0.3, 0.52], [0.38, 0.6], [0.38, 0.72], [0, 0.72]]), [POWER[0], 0, 0], "y", 24), cyl([POWER[0], 0.9, 0], [POWER[0], 1.18, 0], 0.42, 0.42, 26), cyl([POWER[0], 1.18, 0], [POWER[0], 1.44, 0], 0.26, 0.24, 20), cyl([POWER[0], 1.44, 0], [POWER[0], 1.6, 0], 0.05, 0.05, 10), cyl([POWER[0], 1.57, 0], [POWER[0], 1.61, 0], 0.1, 0.1, 14)),
    ink(C.bright, spring([POWER[0], 1.44, 0], [POWER[0], 1.57, 0], 0.09, 0.014, 3, 10, 5)),
  ], { sourced: `Screws up into the floor of the bowl from below, with its stem standing up behind the float. ${FIG("23", "50")} ${FIG("24", "50")}`, need: "The valve next to a ruler.", value: 3 });
  part(sys, "carb_v8_power_valve_gasket", "felt", [0, 10, 0], ink(C.gasket, ring([POWER[0], 1.21, 0], "y", 0.27, 0.41, 0.05, 26)), { sourced: FIG("23", "50") });

  // Nozzle bars: a hollow post at the bowl side, an arm across the bore and the nozzle hanging in the venturi.
  part(sys, "carb_v8_nozzle_bars", "steel", [0, 21, 0], both((s) => ink(C.alu,
    lathe(crisp([[0.05, 0], [0.17, 0], [0.17, 0.6], [0.14, 0.64], [0.05, 0.64], [0.05, 0]]), [0.68, 2.49, s * BZ], "y", 18), cyl([0.68, 1.75, s * BZ], [0.68, 2.5, s * BZ], 0.075, 0.075, 12),
    slab([[0.8, 2.49], [0.8, 2.66], [0.42, 2.7], [-0.1, 2.92], [-0.5, 2.92], [-1.0, 2.66], [-1.26, 2.66], [-1.26, 2.49], [-0.95, 2.49], [-0.42, 2.68], [-0.18, 2.68], [0.35, 2.49]], "z", s * BZ - 0.09, 0.18, { bevel: 0.02 }),
    lathe([[0.13, 2.75], [0.1, 2.4], [0.09, 2.18], [0.2, 2.08], [0.2, 2.03], [0.06, 2.03], [0, 2.08]], [BX, 0, s * BZ], "y", 18))),
  { sourced: `One over each bore, high end toward the bowl. ${FIG("23", "50")} The cross-section over the venturi: Fix Your Ford, fig. J-4, p. 122.`, need: "One bar from the side and from above, next to a ruler.", value: 3 });
  part(sys, "carb_v8_nozzle_bar_gaskets", "felt", [0, 16.5, 0], both((s) => ink(C.gasket, ring([0.68, 2.47, s * BZ], "y", 0.08, 0.16, 0.04, 18), ring([-1.12, 2.47, s * BZ], "y", 0.05, 0.12, 0.04, 16))), { sourced: `Four, one under each end of each bar. ${FIG("23", "50")}` });
  part(sys, "carb_v8_idle_tubes", "steel", [0, 27, 0], both((s) => fuse([ink(C.brass, cyl([0.68, 1.9, s * BZ], [0.68, 3.1, s * BZ], 0.03, 0.03, 8), cyl([0.68, 3.12, s * BZ], [0.68, 3.24, s * BZ], 0.09, 0.09, 14)), ink(SLOT, plain([0.68, 3.245, s * BZ], [0.15, 0.02, 0.035]))])),
    { sourced: `Two, screwed down into the high ends of the nozzle bars, with a slot on top. ${FIG("23", "50")}`, need: "Length of one tube.", value: 3 });
  const clampAt = [0.5, -1.12];
  part(sys, "carb_v8_nozzle_bar_clamps", "steel", [0, 24, 0], clampAt.map((x, i) => fuse([ink(PLATE, slab(hull([[x, 0.86, 0.11], [x, -0.86, 0.11]]), "y", 2.67, 0.06)), ...both((s) => screw([x, 2.73, s * 0.4], [0, 1, 0], 0.06, 0.11, 0.09, i ? 0.4 : 0.65))])),
    { sourced: `Two flat bars across both nozzle bars with two screws each. The long screws go in the clamp over the pump discharge nozzle: p. 51. ${FIG("23", "50")}`, need: "Length of one clamp and both screw lengths.", value: 3 });
  part(sys, "carb_v8_pump_discharge_nozzle", "steel", [0, 18.5, 0], [
    ink(C.brass, cyl([0.6, 2.47, 0], [0.6, 2.66, 0], 0.13, 0.13, 16), cyl([0.6, 2.3, 0], [0.6, 2.48, 0], 0.08, 0.08, 12), ...both((s) => cyl([0.56, 2.58, s * 0.06], [0.12, 2.52, s * 0.52], 0.04, 0.03, 10))),
    ink(C.gasket, ring([0.6, 2.46, 0], "y", 0.09, 0.17, 0.03, 18)),
  ], { sourced: `One jet to each bore, on a round gasket. ${FIG("23", "50")}`, need: "The nozzle from above, next to a ruler.", value: 3 });
  part(sys, "carb_v8_pump_discharge_needle", "steel", [0, 15, 0], ink(C.brass, cyl([0.6, 1.86, 0], [0.6, 1.94, 0], 0.015, 0.07, 12), cyl([0.6, 1.94, 0], [0.6, 2.24, 0], 0.07, 0.07, 12)), { sourced: `Below the discharge nozzle. ${FIG("23", "50")}`, need: "Length of the needle.", value: 3 });

  // Accelerating pump: piston and spring on a stem, hung from a rod that goes down outside to the link on the throttle lever.
  const [px, pz] = PUMP, [rx, rz] = ROD, LINK_TOP = 1.55, hole = holes[1];
  part(sys, "carb_v8_accel_pump", "steel", [2, 19, 9], [
    ink(PLATE, cyl([px, 2.02, pz], [px, 3.74, pz], 0.05, 0.05, 10), slab([[rx - 0.09, 3.66], [px + 0.12, 3.66], [px + 0.12, 3.74], [rx - 0.09, 3.74]], "z", pz - 0.1, 0.2), cyl([rx, LINK_TOP - 0.14, rz], [rx, 3.7, rz], 0.085, 0.085, 12),
      cyl([px, 2.12, pz], [px, 2.17, pz], 0.25, 0.25, 22), cyl([px, 1.86, pz], [px, 1.92, pz], 0.12, 0.12, 14)),
    ink(0x3b2a1c, lathe(crisp([[0, 0], [0.26, 0.04], [0.285, -0.2], [0.24, -0.2], [0.2, -0.05], [0, -0.05]]), [px, 2.1, pz], "y", 24)), // leather cup
    ink(C.bright, spring([px, 2.2, pz], [px, 3.62, pz], 0.15, 0.025, 11, 12, 6)),
    ink(C.steel, pipe([[rx, LINK_TOP, rz - 0.18], [rx, LINK_TOP, rz + 0.12], [rx + 0.02, LINK_TOP - 0.06, rz + 0.2], [hole[0], hole[1] + 0.08, rz + 0.2], [hole[0], hole[1], rz + 0.26], [hole[0], hole[1], rz + 0.44]], 0.045, 40, 8)), // link, in the middle hole
  ], { sourced: `Piston with a leather cup and spring on a stem, and the rod bent over it. The link sits in the middle of the three holes, for average conditions (p. 49). ${FIG("20", "48")} ${FIG("23", "50")}`, need: "The pump next to a ruler, and the link from the car's right.", value: 3 });
  part(sys, "carb_v8_pump_check_ball", "steel", [5, 8, 10], [ink(C.bright, ball([px, 1.48, pz], 0.075, [1, 1, 1], 14)), ink(C.steel, ring([px, 1.62, pz], "y", 0.24, 0.275, 0.035, 24), cyl([px - 0.25, 1.62, pz], [px + 0.25, 1.62, pz], 0.017, 0.017, 6))],
    { sourced: `At the bottom of the pump cylinder, held by a wire ring. ${FIG("23", "50")} The ring's shape across the cylinder is estimated.`, need: "The ring from above.", value: 3 });

  // Throttle kicker, with the idle speed screw at its lower end.
  part(sys, "carb_v8_throttle_kicker", "steel", [-3, 11, 11], [
    ink(PLATE, slab(hull([[-0.75, 2.05, 0.19], [-0.95, 2.62, 0.1]]), "z", 1.84, 0.08), slab(hull([[-0.95, 2.62, 0.1], [-1.2, 2.86, 0.07]]), "z", 1.84, 0.08), slab(hull([[-0.75, 2.05, 0.19], [-0.8, 1.5, 0.12]]), "z", 1.84, 0.08), box([-0.78, 1.42, 2.04], [0.3, 0.09, 0.44], 0.02)),
    ink(C.bright, ring([-0.75, 2.05, 1.8], "z", 0.2, 0.24, 0.06, 24), pipe([[-0.55, 2.0, 1.8], [-0.42, 1.8, 1.79], [-0.4, 1.66, 1.74]], 0.02, 8, 5), pipe([[-0.95, 2.1, 1.8], [-1.0, 2.3, 1.82], [-0.98, 2.4, 1.95]], 0.02, 8, 5)),
    screw([-0.75, 2.05, 1.92], [0, 0, 1], 0.08, 0.15, 0.1, 0.3),
  ], { sourced: `Lever on the right side of the main body, held by one screw with a flat washer, with a coil spring behind it. ${FIG("22", "49")} ${FIG("23", "50")} Its two ends are placed by what they meet: the choke lever above and the throttle lever below.`, need: "Photo of the carburetor from the car's right.", value: 2 });
  part(sys, "carb_v8_idle_speed_screw", "steel", [-3, 14, 15], fuse([ink(C.steel, cyl([-0.78, 1.09, 2.1], [-0.78, 1.62, 2.1], 0.07, 0.07, 12), cyl([-0.78, 1.62, 2.1], [-0.78, 1.74, 2.1], 0.13, 0.13, 16)), ink(SLOT, plain([-0.78, 1.745, 2.1], [0.2, 0.02, 0.04]))]),
    { sourced: `Upright in the lower end of the throttle kicker, resting on the throttle lever. ${FIG("20", "48")} ${FIG("23", "50")}`, need: "Which way its head points, and its length.", value: 3 });

  // ---- air horn ----
  part(sys, "carb_v8_air_horn_gasket", "felt", [0, 28, 0], ink(C.gasket, slab(rim(0.02), "y", RIM, TOP - RIM, { holes: [throat(), bowl(-0.13), ...UPPER.map(([x, z]) => circle(x, z, 0.1, 12))] }), slab(pumpLug(0.02), "y", RIM, TOP - RIM, { holes: [circle(...PUMP, 0.3, 22), circle(...ROD, 0.13, 14)] })),
    { sourced: `One piece round both bores, the bowl and the pump cylinder. ${FIG("22", "49")}`, need: "The old gasket on a scanner or next to a ruler. It gives the outline of the whole carburetor.", value: 2 });
  const tower = (): P2[] => rect(-1.6, 1.0, -1.62, 1.62, 0.45), cover = (): P2[] => rect(-0.34, 1.02, 1.3, 2.34, 0.25);
  part(sys, "carb_v8_air_horn", "aluminum", [0, 36, 0], ink(ZINC,
    slab(rim(), "y", TOP, 0.25, { holes: [throat(), circle(SEAT_X, 0, 0.17, 18), ...UPPER.map(([x, z]) => circle(x, z, 0.1, 12))], bevel: 0.03 }),
    slab(tower(), "y", TOP + 0.02, 1.2, { holes: [throat()] }), slab(tower(), "y", 4.12, 0.3, { holes: [circle(BX, 0, 1.1, 40)], bevel: 0.12, seg: 4 }), // square tower that turns into the round horn
    lathe(crisp([[1.1, 4.2], [1.22, 4.2], [1.22, 4.95], [1.3125, 5.05], [1.3125, 5.5], [1.1, 5.5], [1.1, 4.2]]), [BX, 0, 0], "y", 48),
    slab(cover(), "y", TOP, 0.95, { holes: [rect(-0.22, 0.9, 1.68, 2.22, 0.18)] }), slab(cover(), "y", 3.88, 0.14, { bevel: 0.06 }), // cover of the pump lever
    lathe([[0.3, TOP + 0.2], [0.44, TOP + 0.2], [0.42, 4.1], [0.34, 4.34], [0.18, 4.44], [0, 4.46]], [SEAT_X, 0, 0], "y", 26), ring([SEAT_X, TOP + 0.4, 0], "y", 0.17, 0.4, 0.8, 26), // fuel inlet
    cyl([SEAT_X, 4.1, 0], [INLET[0], 4.1, 0], 0.32, 0.3, 22), box([1.75, 3.35, 0], [1.6, 0.5, 0.34], 0.1),
    ...[[SEAT_X + 0.42, 0.42], [SEAT_X + 0.42, -0.42]].map(([x, z]) => box([x, TOP - 0.14, z], [0.2, 0.32, 0.1], 0.02)), // float hinge
    ring([BX, CHOKE_Y, 1.42], "z", 0.13, 0.24, 0.6, 20), ring([BX, CHOKE_Y, -1.27], "z", 0.13, 0.2, 0.3, 20), // bearings of the choke shaft
    ring([-0.98, 4.16, 1.62], "z", 0.1, 0.19, 0.24, 18), ring([-1.12, 3.78, 1.66], "z", 0.08, 0.2, 0.28, 18), // plunger bore and pivot of the choke lever
  ), { sourced: `Round horn on a square tower, cover over the pump lever on the right, fuel inlet in a dome at the front, five screws. ${FIG("21", "49")} ${FIG("22", "49")} ${FIG("25", "50")}`, need: "Photos of the carburetor from the front, the left and above with the air cleaner off, and the height from its base to the top of the horn.", value: 1 });
  part(sys, "carb_v8_air_horn_screws", "steel", [0, 42, 0], UPPER.map(([x, z]) => screw([x, TOP + 0.25, z], [0, 1, 0], 0.085, 0.16, 0.14, 0.8)), { sourced: `Five with five washers. ${FIG("22", "49")}`, need: "Thread and length.", value: 3 });

  // Choke: plate with a spring-loaded relief valve, on a shaft across the horn. Drawn open.
  const open = (g: Geo) => turn(g, "z", deg(70), [BX, CHOKE_Y, 0]);
  part(sys, "carb_v8_choke_plate_shaft", "steel", [0, 46, 0], [
    ink(C.brass, open(slab(circle(BX, 0, 1.07, 40), "y", CHOKE_Y - 0.03, 0.05, { holes: [0, 1, 2].map((i) => { const a = (i * 2 * Math.PI) / 3 + 0.2; return [...arc(BX - 0.5, 0, 0.3, a, a + 1.6, 8), ...arc(BX - 0.5, 0, 0.12, a + 1.6, a, 5)]; }) }))),
    ink(PLATE, cyl([BX, CHOKE_Y, -1.4], [BX, CHOKE_Y, 1.9], 0.12, 0.12, 16), open(cyl([BX - 0.5, CHOKE_Y - 0.09, 0], [BX - 0.5, CHOKE_Y - 0.05, 0], 0.34, 0.34, 26)), open(cyl([BX - 0.5, CHOKE_Y - 0.3, 0], [BX - 0.5, CHOKE_Y + 0.03, 0], 0.045, 0.045, 10)),
      slab(hull([[BX, CHOKE_Y, 0.19], [-1.02, 4.52, 0.1]]), "z", 1.78, 0.08), cyl([-1.02, 4.52, 1.8], [-1.02, 4.52, 2.02], 0.07, 0.07, 12)),
    ink(C.bright, open(spring([BX - 0.5, CHOKE_Y - 0.28, 0], [BX - 0.5, CHOKE_Y - 0.1, 0], 0.09, 0.016, 4, 10, 5))),
    ...[-0.55, 0.55].map((z) => open(screw([BX, CHOKE_Y + 0.12, z], [0, 1, 0], 0.045, 0.08, 0.05, 0.18, false))),
  ], { sourced: `Round plate with a small spring-loaded valve in its lower half, two screws. ${FIG("25", "50")} The three openings under the valve: Fix Your Ford, fig. J-3, p. 120.`, need: "Photo straight down into the horn with the air cleaner off.", value: 2 });
  const L = 1.9; // choke lever, clear of the shaft's own lever
  part(sys, "carb_v8_choke_lever", "steel", [-4, 34, 12], [
    ink(PLATE, slab([[-1.3, 3.72], [-0.96, 3.72], [-0.84, 4.2], [-0.8, 4.64], [-0.93, 4.66], [-1.02, 4.4], [-1.12, 4.66], [-1.26, 4.62], [-1.24, 4.2]], "z", L, 0.08), slab(hull([[-1.12, 3.78, 0.2], [-1.5, 2.95, 0.12]]), "z", L, 0.08), slab(hull([[-1.5, 2.95, 0.12], [-1.78, 2.3, 0.15]]), "z", L, 0.08),
      cyl([-1.78, 2.3, L + 0.08], [-1.78, 2.3, L + 0.42], 0.15, 0.15, 16)), screw([-1.78, 2.45, L + 0.28], [0, 1, 0], 0.06, 0.11, 0.09, 0.2, false), // swivel for the choke wire
    screw([-1.12, 3.78, L + 0.08], [0, 0, 1], 0.075, 0.15, 0.1, 0.36),
  ], { sourced: `Lever on the right side with a V that works the choke shaft, one screw with a flat washer, and a clamp for the choke wire at its lower end. ${FIG("21", "49")} ${FIG("25", "50")}`, need: "Photo of the carburetor from the car's right.", value: 2 });
  part(sys, "carb_v8_choke_lever_plunger", "steel", [-4, 34, 7], [ink(C.steel, cyl([-0.98, 4.16, 1.68], [-0.98, 4.16, L - 0.05], 0.085, 0.085, 14), ball([-0.98, 4.16, L - 0.05], 0.085, [1, 1, 0.6], 12)), ink(C.bright, spring([-0.98, 4.16, 1.5], [-0.98, 4.16, 1.68], 0.065, 0.013, 5, 10, 5))],
    { sourced: `In a bore of the air horn behind the choke lever, pushed out by a spring. ${FIG("25", "50")}`, need: "Length and diameter.", value: 3 });

  // Float: 1.275 to 1.305 in from the flange to its far side (p. 49 and p. 157), and twice as long as thick (fig. 25).
  const F = FLOAT, HINGE: P3 = [SEAT_X + 0.42, TOP - 0.22, 0];
  part(sys, "carb_v8_float", "steel", [0, 32, 0], [
    ink(C.brass, lathe([[0, -F.half], [0.3, -F.half + 0.03], [0.5, -F.half + 0.16], [F.r, -F.half + 0.42], [F.r, -0.3], [F.r + 0.015, -0.29], [F.r + 0.015, -0.25], [F.r, -0.24], [F.r, F.half - 0.42], [0.5, F.half - 0.16], [0.3, F.half - 0.03], [0, F.half]], [F.x, F.y, 0], "z", 32)),
    ink(PLATE, ...both((s) => box([(F.x + 0.35 + HINGE[0]) / 2, TOP - 0.17, s * 0.27], [HINGE[0] - F.x - 0.35, 0.05, 0.1], 0.015)), box([SEAT_X + 0.02, TOP - 0.4, 0], [0.16, 0.04, 0.6], 0.015), ...both((s) => box([SEAT_X + 0.1, TOP - 0.29, s * 0.27], [0.3, 0.26, 0.05], 0.015)), ring(HINGE, "z", 0.05, 0.085, 0.66, 14)),
  ], { sourced: "1.275 to 1.305 in from the flange of the air horn to its far side: p. 49. Cylinder with rounded ends and a seam, lying across the bowl. " + `${FIG("21", "49")} ${FIG("25", "50")}`, need: "Length and diameter of the float.", value: 3 });
  part(sys, "carb_v8_float_lever_shaft", "steel", [6, 30, 0], ink(C.steel, cyl([HINGE[0], HINGE[1], -0.52], [HINGE[0], HINGE[1], 0.52], 0.045, 0.045, 12)), { sourced: `Plain pin through the float hinge at the front of the bowl. ${FIG("25", "50")}` });
  part(sys, "carb_v8_needle_valve_seat", "steel", [3, 26, 0], [
    ink(C.brass, lathe(crisp([[0.06, 0], [0.16, 0], [0.16, 0.62], [0.1, 0.66], [0.06, 0.66], [0.06, 0]]), [SEAT_X, TOP - 0.02, 0], "y", 18), hex([SEAT_X, TOP - 0.24, 0], "y", 0.42, 0.18)),
    ink(C.bright, cyl([SEAT_X, TOP - 0.38, 0], [SEAT_X, TOP - 0.02, 0], 0.07, 0.07, 12), cyl([SEAT_X, TOP - 0.02, 0], [SEAT_X, TOP + 0.12, 0], 0.07, 0.01, 12)),
  ], { sourced: `Hexagon seat screwed up into the fuel inlet, with a pointed needle that the float lever lifts. ${FIG("25", "50")}`, need: "Length of the seat and of the needle.", value: 3 });
  part(sys, "carb_v8_needle_seat_gasket", "felt", [3, 29, 0], ink(C.gasket, ring([SEAT_X, TOP - 0.03, 0], "y", 0.165, 0.25, 0.05, 20)), { sourced: FIG("25", "50") });

  part(sys, "carb_v8_mounting_nuts", "steel", [0, 3, 0], ink(C.steel, ...[[BX, 1.75], [BX, -1.75], [-1.95, 0]].flatMap(([x, z]) => [ring([x, 0.335, z], "y", 0.15, 0.27, 0.05, 14), hex([x, 0.36, z], "y", 0.5, 0.24), cyl([x, 0.6, z], [x, 0.68, z], 0.13, 0.11, 8)])),
    { need: "How many hold-down nuts there are and where. The shop manual says only to tighten them evenly.", value: 3 });
}
