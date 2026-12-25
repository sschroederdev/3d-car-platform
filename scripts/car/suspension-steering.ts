// Suspension, steering and frame (wheels are in wheels.ts). Sourced from Ford's 1954 shop manual supplement 7098-54: the Victoria frame drawing (p. 66), the front
// suspension (p. 67), springs (p. 153), wheels (p. 151). Also sourced: rear leaves 53 x 2 in, 7 degree 7 minute steering axis, spindle diameters,
// 15 x 5 rim, 6.70-15 tire, 18 in steering wheel 15 in left of center. How high the frame rides, the ball joints and the linkage are estimated.
import { C, arc, ball, beam, bothSides, box, circle, crisp, cyl, deg, fuse, hex, ink, lathe, notModeled, part, pipe, ring, rod, skin, slab, solid, solidBodies, spring, turn, v3, type Geo, type P2, type P3 } from "./kit";
import * as THREE from "three";
import { bolt, castle, nut } from "./fasteners";
import { SPINDLE_BOLTS } from "./brakes";
import { LOWER, UPPER } from "./solidcraft/chassis-parts";
import { rounded } from "./solidcraft/tools";
import { REAR_SHOCK, REAR_SPRING, ROD, STEER, TIE } from "./solidcraft/running-gear-parts";
import { text } from "./cabin";
import { ARM_BALL, ARM_PIVOT, BOX, IDLER_BALL, IDLER_PIVOT, TIE_INNER, WHEEL } from "./steering-column";
import { COLUMN } from "./colors";
import { CASTER, MOUNT_Y, TRACK_F, WHEEL_Y, XF, XR } from "./layout";
import { aligned } from "./wheels";

const DARK = 0x3a3c3f;
const tuple = (v: THREE.Vector3) => v.toArray() as unknown as P3;
const lean = Math.tan(deg(7 + 7 / 60)); // steering axis leans in toward the top. The p. 151 table gives 6 to 7 degrees; this older figure stays until the car is measured
/** Top of the side rails amidships. The drawing measures the upper arm shaft 10.5 in above it and the lower arm bolts 1 in below. */
export const FRAME_Y = 12;
/** Behind the rear crossmember, where the shocks bolt on. */
const X_EAR = -52.25;
export const LOW: P3 = [XF, 9.0, 24.8], HIGH: P3 = [XF - (19.6 - 9.0) * Math.tan(deg(CASTER)), 19.6, 24.8 - (19.6 - 9.0) * lean]; // caster leans the top back
const SHAFT: P3 = [XF + UPPER.back, FRAME_Y + 10.5, 13.8], PIVOT: P3 = [XF, FRAME_Y - 1, 7.1]; // upper arm shaft, lower arm bolts
const COIL_LOW: P3 = [XF, 10.65, 17.2], COIL_TOP: P3 = [XF, 10.65 + 9.59 - 0.678, 17.0];

/** An arm drawn lying flat with its pivot line through the origin, swung down or up so its outer end meets the ball joint. */
const swung = (g: Geo, from: P3, to: P3) => turn(g, "x", -Math.atan2(to[1] - from[1], to[2] - from[2])).translate(from[0], from[1], from[2]);

function front() {
  const s = "suspension";
  // Coil spring between the lower arm and the frame, around the shock.
  bothSides(s, "standin_front_coil_spring", "chassis", [0, 0, 10], ink(0x33363a, spring(COIL_LOW, COIL_TOP, 2.015 + 0.339, 0.339, 7, 18, 8)), { sourced: "0.678 in wire, 9.59 in tall at normal load: shop manual supplement, p. 153. 4.03 in inside." });
  bothSides(s, "susp_coil_spring_insulator", "rubber", [0, 11, 10], ink(C.rubber, lathe(crisp([[1.75, -0.9], [1.95, -0.9], [1.98, -0.1], [2.75, -0.1], [2.75, 0.2], [1.75, 0.2], [1.75, -0.9]]), [COIL_TOP[0], COIL_TOP[1] + 0.32, COIL_TOP[2]], "y", 32)), { sourced: "Inside diameter follows the 4.03 in spring.", need: "Thickness of the pad.", value: 3 });

  bothSides(s, "standin_upper_arm", "chassis", [0, 9, 24], swung(solid("upperArm"), SHAFT, HIGH), { sourced: "Pressed steel wishbone on a shaft bolted to the frame: shop manual supplement, p. 67. The size is estimated." });
  bothSides(s, "standin_lower_arm", "chassis", [0, -12, 14], swung(solid("lowerArm"), PIVOT, LOW), { sourced: "A beam to the second crossmember carries the spring, and a long leg runs forward to the front crossmember. The pivots are 20.7 in apart and 7.1 in from the center of the car: shop manual supplement, p. 66 and 67." });

  // Shapes and places below follow the pictures in the shop manual supplement: figures 5 to 7 (p. 67 and 68), 14 (p. 71) and 17 (p. 72). Lengths are scaled
  // off figure 5, about 64 to the inch between the two ball joints. A part no picture shows is left out, with the picture it needs in not-modeled.ts.
  const FIG = (n: string) => `Drawn from shop manual supplement figure ${n}`, UP: P3 = [0, 1, 0], DOWN: P3 = [0, -1, 0];
  /** Drawn on an arm lying flat, then swung with it. The metal of the upper arm's top runs from 0.58 to 0.75 over the pivot line, the lower arm's from 0.2 to 0.4. */
  const onUpper = (...g: Geo[]) => g.map((q) => swung(q, SHAFT, HIGH)), onLower = (...g: Geo[]) => g.map((q) => swung(q, PIVOT, LOW));
  const reach = (from: P3, to: P3) => Math.hypot(to[1] - from[1], to[2] - from[2]), upZ = reach(SHAFT, HIGH), lowZ = reach(PIVOT, LOW), upX = HIGH[0] - SHAFT[0];
  /** Heights along a ball stud, from the center of the ball toward its nut. `up` is the way the stud points. */
  const studLine = (at: P3, up: 1 | -1) => { const d: P3 = [0, up, up === 1 ? -lean : lean]; return { d, y: (h: number): P3 => [at[0], at[1] + up * h, at[2] + d[2] * h] }; };
  const studOf = (y: (h: number) => P3) => ink(C.steel, cyl(y(0.5), y(2.0), 0.4, 0.32, 16), cyl(y(2.0), y(2.93), 0.27, 0.27, 14));
  const high = studLine(HIGH, -1), low = studLine(LOW, 1), UB = upZ - 0.92, LB = lowZ - 1.33; // the bolts sit inboard of the studs
  bothSides(s, "susp_upper_ball_joint", "steel", [0, 4, 30], [studOf(high.y), ink(C.cast, lathe(crisp([[0, -0.7], [0.72, -0.7], [0.92, -0.62], [0.92, -0.36], [0.84, -0.3], [0.84, 0.6], [0, 0.6]]), HIGH, high.d, 30), hex(high.y(-1.23), high.d, 1.0, 0.56)),
    ...onUpper(ink(C.cast, beam([[upX, -0.6, UB - 0.42], [upX, -0.6, upZ - 0.4]], 1.0, 0.3, true)))], { sourced: `${FIG("5 and 6")}: a round body with a hexagon on top, standing in the end of the arm, and a lug on its inner side for the bolt.`, need: "Photo of the joint from above and from below, with a ruler.", value: 2 });
  bothSides(s, "susp_upper_ball_joint_attach_nut", "steel", [0, 12, 30], onUpper(bolt([upX, 0.75, UB], UP, "3/8", 2.0), nut([upX, -0.75, UB], DOWN, "3/8", { under: "lock" })), { sourced: `${FIG("5 and 6")}: bolt 24523-S down through the arm and the joint, with nut 33800-S and lock washer 34847-S. 28-45 lb-ft: p. 70.`, need: "Photo from above. The figures show one bolt, but the text says nuts, so there may be more.", value: 2 });
  bothSides(s, "susp_lower_ball_joint", "steel", [0, -3, 24], [studOf(low.y), ink(C.cast, lathe(crisp([[0, -1.5], [0.6, -1.5], [0.9, -1.2], [0.9, 0.6], [0, 0.6]]), LOW, low.d, 30)), ink(C.bright, cyl([LOW[0] + 0.88, LOW[1] - 0.15, LOW[2]], [LOW[0] + 1.02, LOW[1] - 0.15, LOW[2]], 0.16, 0.16, 6), ball([LOW[0] + 1.12, LOW[1] - 0.15, LOW[2]], 0.12, [1, 1, 1], 10)),
    ...onLower(ink(C.cast, beam([[0, -1.55, LB - 0.45], [0, -1.55, lowZ - 0.4]], 1.1, 0.35, true)))], { sourced: `${FIG("5 and 6")}, with its grease fitting on the front.`, need: "Photo of the joint from the front and from below, with a ruler.", value: 2 });
  bothSides(s, "susp_lower_ball_joint_attach_nut", "steel", [0, -9, 24], onLower(bolt([0, 0.4, LB], UP, "1/2", 2.65), nut([0, -1.73, LB], DOWN, "1/2", { under: "lock" })), { sourced: `${FIG("5 and 6")}: bolt 351761-S down through the arm, with nut 33846-S and lock washer 34809-S showing under it. 65-90 lb-ft: p. 69.`, need: "Photo from below. The figures show one bolt, but the text says nuts, so there may be more.", value: 2 });

  // On each stud between the joint and the spindle, in the order of figure 6: cover, dust shield (upper joint only), seal, retainer.
  const stack = (which: "upper" | "lower", at: P3, up: 1 | -1) => {
    const { d, y } = studLine(at, up), top = which === "upper", turned = (p: P2[]) => lathe(crisp(p), at, d, 30), o = (k: number): P3 => [0, up * k, 34], need = { need: "Diameter and thickness, when a joint is apart.", value: 3 as const };
    bothSides(s, `susp_${which}_ball_joint_cover`, "steel", o(3), ink(C.steel, turned([[0.44, 0.74], [0.86, 0.74], [0.86, 0.5], [0.9, 0.5], [0.9, 0.8], [0.44, 0.8], [0.44, 0.74]])), { sourced: `${FIG("6")}: first on the stud.`, ...need });
    if (top) bothSides(s, "susp_upper_ball_joint_dust_shield", "steel", o(5), ink(C.steel, turned([[0.44, 0.82], [0.88, 0.82], [0.88, 0.87], [0.44, 0.87], [0.44, 0.82]])), { sourced: `${FIG("6")}: between the cover and the seal.`, ...need });
    bothSides(s, `susp_${which}_ball_joint_seal`, "rubber", o(7), ink(C.rubber, turned([[0.41, 0.89], [0.74, 0.89], [0.78, 1.3], [0.41, 1.3], [0.41, 0.89]])), { sourced: `${FIG("6")}. Rubber, pressed into the retainer: p. ${top ? 70 : 69}.`, ...need });
    bothSides(s, `susp_${which}_ball_joint_retainer`, "steel", o(9), ink(C.steel, turned([[0.44, 1.32], [0.8, 1.32], [0.8, 1.0], [0.85, 1.0], [0.85, 1.38], [0.44, 1.38], [0.44, 1.32]])), { sourced: `${FIG("6")}: holds the seal against the spindle.`, ...need });
    bothSides(s, `susp_${which}_ball_joint_nut`, "steel", o(16), castle(y(2.3), d, 0.5625, 0.875, 0.55), { sourced: `${FIG("5 and 7")}: castle nut with a cotter pin. ${top ? "80 lb-ft, then on to the next pin hole: p. 70" : "100 lb-ft, then on to the next pin hole: p. 69"}.`, need: "Thread size of the stud.", value: 3 });
  };
  stack("upper", HIGH, -1); stack("lower", LOW, 1);
  notModeled.susp_ball_joint_washer_kit = "A kit from a parts seller. The covers, seals and retainers on the ball joint studs are shown one by one.";

  // Spindle: upper and lower eyes, the axle stub and the steering arm behind it.
  const hub: P3 = [XF, WHEEL_Y, TRACK_F / 2];
  bothSides(s, "susp_spindle_arm", "iron", [-6, 0, 30], ink(C.cast, beam([[XF - 0.2, 11.6, 25.1], [XF - 2, 11.3, 25.2], [XF - 5, 10.5, 24.8], [XF - 8.1, 10.3, 24.2]], 1.1, 1.0, true)),
    { sourced: "Bolted to the spindle by the same bolts that hold the brake carrier plate, with the outer tie rod end in its rear end: shop manual supplement, p. 67 and 71.", need: "Length of the arm from the spindle to the tie rod hole, and how far it drops.", value: 2 });
  notModeled.susp_spindle_arm_nut = "The spindle arm bolts also hold the brake carrier plate (p. 71), so these nuts are drawn as the brake backing plate nuts.";
  bothSides(s, "standin_spindle", "iron", [0, 0, 32], [
    aligned(solid("spindle", (b) => !b.startsWith("Plate")).translate(...hub)),
    // The flange the brake bolts to, wider at its lower pair of bolts (p. 99, fig. 1).
    aligned(ink(C.cast, slab(rounded([[2.35, 1.6], [-2.35, 1.6], [-2.7, -1.5], [2.7, -1.5]], 0.6, 8), "z", -3.05, 0.45, { bevel: 0.05, seg: 3, holes: [SPINDLE_BOLTS.upper, SPINDLE_BOLTS.lower].flatMap(([x, y]) => [circle(x, y, 0.27, 24), circle(-x, y, 0.27, 24)]) })).translate(...hub)),
    aligned(ink(C.bright, lathe(crisp([[0.85, 26 - hub[2]], [0.624, 26.3 - hub[2]], [0.624, -1.7], [0.5, -1.3], [0.42, 0.9], [0.374, 1.1], [0.374, 2.7], [0, 2.7]]), hub, "z", 22))), aligned(ink(C.steel, hex([XF, WHEEL_Y, hub[2] + 2.0], "z", 1.1, 0.4))),
  ], { sourced: "Spindle 1.25 in at the inner bearing and 0.75 in at the outer one, leaning 7 degrees 7 minutes. The spindle arm is a separate part bolted on." });

  // Inner pivots.
  const [SX, SY, SZ] = SHAFT, SEAT = UPPER.eyes + 1.03, STUDS = [-0.66, 0.66].map((k) => k * UPPER.eyes), INBOARD: P3 = [0, 0, -1]; // SEAT is the outer face of a bushing
  bothSides(s, "susp_upper_arm_shaft_kit", "steel", [0, 22, 4], ink(C.steel, cyl([SX - 5.95, SY, SZ], [SX + 5.95, SY, SZ], 0.45, 0.45, 18), cyl([SX - 6.86, SY, SZ], [SX + 6.86, SY, SZ], 0.3, 0.3, 14), ...STUDS.map((x) => box([SX + x, SY, SZ], [1.0, 1.2, 1.15], 0.25))), { sourced: `${FIG("6 and 17")}: a round shaft that widens into a pad at each of its two bolts. The bolts are 0.66 of the distance between the arm's eyes apart, as measured in figure 17.`, need: "Length of the shaft and the distance between its two bolts.", value: 2 });
  bothSides(s, "susp_upper_arm_shim", "steel", [0, 26, 10], ink(C.bright, ...STUDS.flatMap((x) => [0.125, 1 / 32, 1 / 32, 1 / 32].map((t, i, all) => slab([[-0.46, 0.75], [0.46, 0.75], [0.46, -0.45], [0.27, -0.45], [0.27, 0], ...arc(0, 0, 0.27, 0, Math.PI, 8).slice(1, -1), [-0.27, 0], [-0.27, -0.45], [-0.46, -0.45]], "z", 14.599 - all.slice(0, i + 1).reduce((a, b) => a + b, 0), t - 0.003).translate(SX + x, SY, 0)))), { sourced: `${FIG("6 and 17")}: a stack of thin shims behind the shaft at each bolt, their edges showing above it. 1/8 and 1/32 in thick, 9/16 in at most: p. 72 and 73.`, need: "How many shims are at each bolt on your car, and their thickness.", value: 3 });
  bothSides(s, "susp_upper_arm_shaft_bolt", "steel", [0, 26, 18], STUDS.map((x) => bolt([SX + x, SY, 14.8], [0, 0, 1], "1/2", 2.35)), { sourced: `${FIG("6 and 17")}: bolt 351759-S from the frame side through the shim and the shaft, its end showing past the nut.`, need: "Thread size and length.", value: 3 });
  bothSides(s, "susp_upper_arm_shaft_frame_nut", "steel", [0, 26, -6], STUDS.map((x) => nut([SX + x, SY, SZ - 0.575], INBOARD, "1/2", { under: "lock" })), { sourced: `${FIG("17")}: nut and lock washer on the engine side of the shaft. 65-90 lb-ft: p. 70.`, need: "Thread size.", value: 3 });
  bothSides(s, "susp_arm_bushing_washer_3090", "steel", [-4, 22, 4], ink(C.steel, ring([SX - UPPER.eyes + 1.05, SY, SZ], "x", 0.46, 0.95, 0.09, 32)), { sourced: `${FIG("6 and 17")}: inside bushing 3087 only, the rear one.`, need: "Outside diameter.", value: 3 });
  bothSides(s, "susp_arm_bushing_washer_3091", "steel", [0, 22, 0], ink(C.steel, ...[-1, 1].map((k) => ring([SX + k * (SEAT + 0.06), SY, SZ], "x", 0.32, 0.95, 0.11, 32))), { sourced: `${FIG("5, 6 and 17")}: outside the bushing at each end of the upper arm shaft. The same washer goes on the lower arm bolts, which are not drawn yet.`, need: "Outside diameter.", value: 3 });
  bothSides(s, "susp_upper_arm_shaft_end_nut", "steel", [0, 22, -4], [-1, 1].map((k) => nut([SX + k * (SEAT + 0.12), SY, SZ], [k, 0, 0], "5/8", { under: "lock" })), { sourced: `${FIG("5, 6 and 17")}: nut 33947-S and lock washer 34811-S on each end. 60-75 lb-ft: p. 69.`, need: "Thread size.", value: 3 });
  const bush = (at: P3, w: number, r: number, k: number) => [ink(C.steel, ring(at, "x", r * 0.78, r, w, 24), ring(at, "x", 0.46, 0.58, w + 0.3, 18)), ink(C.rubber, ring(at, "x", 0.58, r * 0.78, w + 0.1, 24), ring([at[0] + k * (w / 2 + 0.12), at[1], at[2]], "x", 0.5, r * 1.15, 0.22, 24))];
  bothSides(s, "susp_upper_arm_bushing_front", "rubber", [12, 15, 4], bush([SHAFT[0] + UPPER.eyes, SHAFT[1], SHAFT[2]], 1.6, 0.98, 1), { need: "Outside diameter and length.", value: 3 });
  bothSides(s, "susp_upper_arm_bushing_rear", "rubber", [-12, 15, 4], bush([SHAFT[0] - UPPER.eyes, SHAFT[1], SHAFT[2]], 1.6, 0.98, -1), { need: "Outside diameter and length.", value: 3 });
  bothSides(s, "susp_lower_arm_inner_bushing", "rubber", [0, -7, -2], [...bush([XF + LOWER.front, PIVOT[1], PIVOT[2]], 2.0, 1.08, 1), ...bush([XF + LOWER.rear, PIVOT[1], PIVOT[2]], 2.0, 1.08, -1), ink(C.steel, ...[LOWER.front, LOWER.rear].flatMap((x) => [rod([XF + x, PIVOT[1], PIVOT[2]], "x", 0.31, 5.4, 12), hex([XF + x + (x > 0 ? -2.7 : 2.7), PIVOT[1], PIVOT[2]], [x > 0 ? -1 : 1, 0, 0], 0.94, 0.45)]))], { need: "Outside diameter and length.", value: 3 });
  /** Rubber bumper standing on an arm, with its stud through the arm. */
  const bumper = (at: P3, d: P3, profile: P2[], stem: number) => [ink(C.rubber, lathe(profile, at, d, 26)), ink(C.steel, cyl([at[0], at[1] - d[1] * stem, at[2]], at, 0.18, 0.18, 12))];
  const upBump: P3 = [upX, 0.58, upZ - 2.05], lowBump: P3 = [0.2, 0.4, 14.6];
  bothSides(s, "susp_upper_arm_bumper", "rubber", [0, -3, 8], onUpper(...bumper(upBump, DOWN, [[0, 0], [0.56, 0], [0.58, 1.5], [0.3, 2.8], [0.2, 2.9], [0, 2.92]], 0.6)), { sourced: `${FIG("5, 6 and 7")}: a tapered rubber hanging under the arm just inboard of the ball joint. Figure 6 calls it bushing 3025.`, need: "Its height, and how far it sits from the front edge of the arm.", value: 3 });
  bothSides(s, "susp_upper_arm_bumper_nut", "steel", [0, 15, 24], onUpper(nut([upBump[0], 0.75, upBump[2]], UP, "3/8", { under: "lock", past: 0.08 })), { sourced: `${FIG("5 and 6")}: nut 33800-S and lock washer 34847-S on top of the arm. 20-35 lb-ft: p. 70.`, need: "Photo of the end of the arm from above.", value: 3 });
  bothSides(s, "susp_lower_arm_bumper", "rubber", [0, 6, -4], onLower(...bumper(lowBump, UP, [[0, 0], [0.5, 0], [0.62, 0.35], [0.64, 1.2], [0.5, 2.2], [0.3, 2.62], [0, 2.72]], 0.66)), { sourced: `${FIG("5 and 6")}: a tall rubber with a round top, standing on the lower arm inboard of the ball joint.`, need: "Its height, and how far it sits from the front edge of the arm.", value: 3 });
  bothSides(s, "susp_lower_arm_bumper_nut", "steel", [0, -16, 14], onLower(nut([lowBump[0], 0.2, lowBump[2]], DOWN, "3/8", { under: "lock", past: 0.08 })), { sourced: `${FIG("6")}: nut 33800-S and lock washer 34847-S under the arm. 20-35 lb-ft: p. 69.`, need: "Photo from below.", value: 3 });

  // Tube shock through the middle of the spring. Piston 1.0 to 1.18 in, so the tube is a little wider.
  const a: P3 = [XF, 8.0, 17.35], dir = v3([XF, 22, 16.95]).sub(v3(a)).normalize(), at = (t: number) => tuple(v3(a).addScaledVector(dir, t)), D = tuple(dir);
  bothSides(s, "susp_front_shock", "enamel", [0, -20, 9], [
    ink(0x4a5a66, lathe(crisp([[0, 0.9], [0.9, 0.95], [0.95, 1.2], [0.95, 7.2], [0, 7.2]]), a, D, 24), lathe(crisp([[1.1, 5.6], [1.1, 11.1], [0.4, 11.4], [0, 11.4]]), a, D, 24)), ink(C.bright, cyl(at(7), at(11.4), 0.27, 0.27, 14)),
    ink(C.steel, cyl(at(11.3), at(13.5), 0.18, 0.18, 12), hex(at(13.5), D, 0.24, 0.3), ring(at(11.6), D, 0.2, 0.8, 0.07, 26), ring(at(12.72), D, 0.2, 0.7, 0.07, 26), cyl([XF - 1.4, a[1], a[2]], [XF + 1.4, a[1], a[2]], 0.22, 0.22, 12), ring(a, "x", 0.5, 0.7, 1.1, 20)),
    ink(C.rubber, ring(a, "x", 0.22, 0.5, 1.2, 18), lathe([[0.2, 11.64], [0.75, 11.7], [0.75, 12.0], [0.2, 12.05]], a, D, 22), ring(at(12.15), D, 0.2, 0.7, 0.2, 22), lathe([[0.2, 12.25], [0.72, 12.25], [0.72, 12.5], [0.6, 12.68], [0.2, 12.68]], a, D, 22)),
  ], { sourced: "Direct acting tube shock. Ford gives a 1.0 to 1.18 in piston.", need: "Closed and open length, and tube diameter.", value: 2 });
  bothSides(s, "susp_shock_stud_nut", "steel", [0, 14, 9], nut(at(12.76), D, "3/8"), { sourced: `${FIG("5 and 17")}: one nut on the upper stud, over a washer and a rubber, with the flats at the tip of the stud showing above it. 20-35 lb-ft: p. 152.`, need: "Thread size.", value: 3 });
  bothSides(s, "susp_shock_mounting_plate", "steel", [0, -28, 9], ink(DARK, slab(circle(XF, a[2], 1.7, 32), "y", 8.15, 0.14, { holes: [circle(XF, a[2], 0.62, 24)] })), { sourced: `${FIG("6")}: a round plate with a hole in the middle, part 18072, under the lower arm.`, need: "Photo of the lower end of the shock from below.", value: 2 });

  // Stabilizer bar ahead of the arms, with its links and frame bushings.
  const barY = 13.2, eyeY = 13.5, yokeY = 9.4, link: P3 = [XF + 3.7, 0, 22.2];
  const barHalf: P3[] = [[link[0] - 0.7, eyeY, link[2] + 0.45], [link[0], eyeY, link[2]], [XF + 9.9, barY + 0.05, 18.1], [XF + 10.85, barY, 17.1], [XF + 11, barY, 15.6], [XF + 11, barY, 14.4]];
  part(s, "standin_stabilizer_bar", "chassis", [18, 0, 0], ink(DARK, pipe([...barHalf, ...[...barHalf].reverse().map(([x, y, z]): P3 => [x, y, -z])], 0.36, 60, 12, true, 0.3)));
  bothSides(s, "susp_stabilizer_frame_bushing", "rubber", [18, 8, 0], [ink(C.rubber, box([XF + 11, barY + 0.1, 15.6], [1.5, 1.5, 1.6], 0.35, 2)),
    ink(C.steel, slab([...arc(0, 0.05, 0.92, 0, -Math.PI, 12), [-0.92, 0.95], [-1.75, 0.95], [-1.75, 0.83], [-0.82, 0.83], ...arc(0, 0.05, 0.82, -Math.PI, 0, 12), [0.82, 0.83], [1.75, 0.83], [1.75, 0.95], [0.92, 0.95]], "z", -0.55, 1.1).translate(XF + 11, barY, 15.6))], { need: "Diameter of the stabilizer bar.", value: 2 });
  // Link, top to bottom in figures 5 and 14: bolt head, washer, rubber, bar, rubber, washer, spacer, washer, rubber, bracket on the arm, rubber, washer, nut.
  const cushion = (y: number) => lathe([[0.2, -0.2], [0.55, -0.2], [0.62, 0], [0.55, 0.2], [0.2, 0.2]], [link[0], y, link[2]], "y", 22), washer = (y: number) => ring([link[0], y, link[2]], "y", 0.2, 0.62, 0.08, 24);
  const ys = [yokeY - 0.26, yokeY + 0.26, eyeY - 0.5, eyeY + 0.5], on = (y: number): P3 => [link[0], y, link[2]];
  bothSides(s, "susp_stabilizer_end_link_kit", "steel", [12, -4, 8], [ink(C.rubber, ...ys.map(cushion)), ink(C.steel, washer(ys[0] - 0.24), washer(ys[1] + 0.24), washer(ys[2] - 0.24), washer(ys[3] + 0.24), cyl(on(ys[1] + 0.28), on(ys[2] - 0.28), 0.25, 0.25, 16))],
    { sourced: `${FIG("5, 7 and 14")}: four rubbers, four washers and a spacer, close to the ball joint.`, need: "Length of the spacer.", value: 3 });
  bothSides(s, "susp_stabilizer_link_bolt", "steel", [12, 8, 8], [bolt(on(ys[3] + 0.28), UP, "3/8", ys[3] - ys[0] + 1.1), nut(on(ys[0] - 0.28), DOWN, "3/8")], { sourced: `${FIG("5, 7 and 14")}: the head on top, the lock nut at the bottom. 20-35 lb-ft: p. 71.`, need: "Length and thread size of the bolt.", value: 3 });
  const curl: P2[] = [[-1.05, 0.0], [-1.0, 0.3], [-0.85, 0.38], [-0.7, 0.3], [-0.4, 0.02], [0, -0.06], [0.4, 0.02], [0.7, 0.3], [0.85, 0.38], [1.0, 0.3], [1.05, 0.0]];
  bothSides(s, "standin_stabilizer_link_bracket", "chassis", [12, -6, 6], ink(DARK, slab([...curl, ...[...curl].reverse().map(([z, y]): P2 => [z * 0.93, y - 0.11])].map(([z, y]): P2 => [z, y]), "x", XF + 2.2, 2.4).translate(0, yokeY + 0.06, link[2])), { sourced: `${FIG("5 and 14")}: a plate with curled edges on the front of the lower arm, dipping under the link.`, need: "Photo from the front with a ruler.", value: 2 });
  notModeled.susp_control_arm_bushing_kit = "A kit. Its upper and lower bushings are shown one by one.";
  for (const [id, as] of [["susp_upper_ball_joint_spindle_nut", "Upper ball joint stud nut"], ["susp_lower_ball_joint_spindle_nut", "Lower ball joint stud nut"], ["susp_upper_ball_joint_arm_nut", "Upper ball joint assembly to arm nut"], ["susp_lower_ball_joint_arm_nut", "Lower ball joint assembly to arm nut"],
    ["susp_upper_shaft_frame_nut", "Upper arm inner shaft to frame nut"], ["susp_upper_shaft_arm_nut", "Upper arm inner shaft end nut"], ["susp_upper_bumper_nut", "Upper arm rubber bumper nut"], ["susp_lower_bumper_nut", "Lower arm rubber bumper nut"], ["susp_arm_shaft_nut", "Upper arm inner shaft end nut"]]) notModeled[id] = `The same nut as "${as}", listed again in Ford's torque table or figure 6. It is drawn there.`;
}

/** Crossmember behind the transmission's oil pan: a channel open at the bottom with a lip along each side, between the two braces. Photos from below a 1954 Victoria
 * (Sakowski Motors DSCI3773, 3825, 3826), and in outline in the frame drawing, shop manual supplement, p. 66. */
function supportMember(): Geo[] {
  const top = 10.15, half = (x: number) => 7.55 + (x - 19.9) * 0.36, bar = (x0: number, x1: number, y: number, h: number) => slab([[x0, -half(x0)], [x1, -half(x1)], [x1, half(x1)], [x0, half(x0)]], "y", y, h);
  return [bar(19.9, 20.65, 8.72, 0.14), bar(22.05, 22.8, 8.72, 0.14), bar(20.51, 20.65, 8.72, top - 8.72), bar(22.05, 22.19, 8.72, top - 8.72), bar(20.51, 22.19, top - 0.14, 0.14)];
}
/** Bracket behind the front crossmember that carries the front engine mounts. The frame drawing on p. 66 shows its outline from above, not its shape. */
const mountBracket = (): Geo[] => [slab([[69.6, -3.9], [74.6, -3.9], [74.6, 3.9], [69.6, 3.9]], "y", MOUNT_Y - 0.16, 0.16), ...[-3.9, 3.76].map((z) => slab([[69.6, MOUNT_Y - 0.1], [74.6, MOUNT_Y - 0.1], [74.6, MOUNT_Y - 1.9]], "z", z, 0.14))];

function frameAndRear() {
  const s = "suspension";
  part(s, "standin_frame", "chassis", [0, 0, 0], [solid("carFrame", (b) => !/^(Tube|TubePad|Shelf)$/.test(b)).translate(0, FRAME_Y, 0), ink(C.frame, ...supportMember(), ...mountBracket())], { sourced: "Victoria and Skyliner frame, 178.8 in long: widths, hole positions, body brackets, spring eye and rail heights as printed in the shop manual supplement, p. 66. The curves between those points are scaled off the drawing. It rides 12 in up: the rear spring's front eye hangs 3 1/8 in under the main top of the frame (p. 66), the spring lies nearly flat under the axle (0.38 in load opening, p. 153) and the wheels stand at their static loaded radius (p. 151). Only the drop from the axle to the spring is estimated.", need: "Height of the top of the frame from the ground in front of the rear wheel, with the car on level ground.", value: 1 });

  // Rear leaf springs, hung under the axle (figure 19 on page 73). Solids are drawn around the axle line.
  const axle: P3 = [XR, WHEEL_Y, REAR_SPRING.z], eye: P3 = [XR + REAR_SPRING.rear[0], WHEEL_Y + REAR_SPRING.rear[1], REAR_SPRING.z];
  bothSides(s, "standin_rear_leaf_spring", "chassis", [0, -6, 14], solid("rearSpring").translate(...axle), { sourced: "53 x 2 in, five leaves with waxed fabric between their ends, nearly flat under load, below the axle: shop manual supplement, p. 73 and 153. Front eye where the frame drawing on p. 66 puts it.", need: "Distance from the front eye to the axle, and the thickness of one leaf.", value: 2 });
  bothSides(s, "standin_rear_shackle", "steel", [-12, 0, 14], solid("rearShackle").translate(...eye), { need: "Photo of the shackle from the side, and its length between bolts.", value: 3 });
  // The clamp under the axle, as figure 19 shows it.
  const clamp = (keep: RegExp) => solid("springClamp", (b) => keep.test(b)).translate(...axle), FIG19 = "Drawn from shop manual supplement figure 19 (p. 73)";
  bothSides(s, "susp_rear_spring_clip", "steel", [0, 14, 14], clamp(/^UClip/), { sourced: `${FIG19}: two round clips over the axle tube, about a sixth as thick as the tube, their legs going down past the spring into the plate.`, need: "Thread size.", value: 3 });
  bothSides(s, "susp_rear_spring_clip_plate", "chassis", [0, -14, 14], clamp(/^Plate/), { sourced: `${FIG19}: a plate under the spring that reaches inward and carries the lower end of the shock.`, need: "Thickness of the plate, and a photo from below.", value: 3 });
  bothSides(s, "susp_rear_spring_insulating_pad", "rubber", [0, 4, 14], clamp(/^Pad/), { sourced: `${FIG19}: one above and one below the spring.`, need: "Thickness of a pad.", value: 3 });
  bothSides(s, "susp_rear_spring_pad_retainer", "chassis", [0, 8, 14], clamp(/^Retainer/), { sourced: `${FIG19}: channels that hold the pads.`, need: "Photo from the side.", value: 3 });
  bothSides(s, "standin_rear_spring_clip_nuts", "steel", [0, -20, 14], clamp(/^Nut/), { sourced: "The plate hides these nuts in every picture so far. Their size and shape are not from a picture.", need: "Photo of the spring plate from below.", value: 2 });
  const a: P3 = [XR + 3.15, WHEEL_Y - 4.5, REAR_SPRING.z - 2.9], b = v3([X_EAR, FRAME_Y + 9, 8.6]), d = b.clone().sub(v3(a));
  bothSides(s, "standin_rear_shock", "enamel", [-8, -10, 8], solid("rearShock").scale(1, d.length() / REAR_SHOCK, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...a), { sourced: "Stands on the inner end of the spring plate and leans forward and inward to the rear crossmember: shop manual supplement, p. 66 and 73.", need: "Closed and open length, and tube diameter.", value: 2 });
  bothSides(s, "standin_rear_axle_bumper", "rubber", [0, 4, 14], ink(C.rubber, lathe([[0, 0], [1.1, 0], [1.15, 0.5], [0.85, 1.2], [0.4, 1.6], [0, 1.65]], [XR, FRAME_Y + 6.6, 19.95], [0, -1, 0], 28)), { need: "Photo of the rubber above the axle.", value: 3 });
}

/** Center of the steering wheel: 15 in left of the car's center line. */
function steering() {
  const s = "steering", box0 = BOX, dir = v3(WHEEL).sub(v3(box0)), len = dir.length();
  dir.normalize();
  const D = tuple(dir), at = (t: number) => tuple(v3(box0).addScaledVector(dir, t));
  const down = new THREE.Vector3(0, 0, 1).cross(dir).normalize(); // square to the shaft, toward the road
  if (down.y > 0) down.negate();
  /** Set in a frame given by where its origin, x and z go. */
  const framed = (g: Geo, p: THREE.Vector3, x: THREE.Vector3, z: THREE.Vector3) => g.applyMatrix4(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z)).translate(p.x, p.y, p.z);
  /** Shapes of the steering box: +y up the column, -x down the sector shaft. */
  const boxed = (name: string, keep?: (b: string) => boolean) => framed(solid(name, keep), v3(box0), down.clone().negate(), down.clone().negate().cross(dir));
  /** Drawn upright around the origin, then laid along the column. */
  const aimed = (g: Geo, p: P3) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(p[0], p[1], p[2]);
  const balls = (n: number, t: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return aimed(ball([0.68 * Math.cos(a), 0, 0.68 * Math.sin(a)], 0.15, [1, 1, 1], 10), at(t)); });

  part(s, "steering_worm_shaft", "steel", [0, 13, 0], ink(C.steel, cyl(at(-2.2), at(len - 0.6), 0.36, 0.36, 16), cyl(at(len - 0.6), at(len + 0.5), 0.34, 0.28, 16)), { sourced: "Runs to the center of the wheel, 15.0 in from the center of the car.", need: "Overall length of the shaft, and the angle of the column.", value: 2 });
  part(s, "steering_wheel_nut", "steel", [-14, 16, 0], ink(C.bright, hex(at(len + 0.3), D, 1.0, 0.4)), { sourced: "Holds the wheel on the top of the shaft, 40-60 lb-ft: shop manual supplement, p. 152.", need: "Thread size of the shaft.", value: 3 });
  // Hourglass worm, turned by the wheel; a two-tooth roller on the sector rides in it.
  const worm = Array.from({ length: 40 }, (_, i) => { const h = -1.35 + (i / 39) * 2.7, r = 0.72 + 0.2 * (h / 1.35) ** 2; return Array.from({ length: 25 }, (_, j): P3 => { const a = (j / 24) * Math.PI * 2, rr = r + 0.15 * Math.max(-0.6, Math.sin(a + (h / 0.48) * Math.PI * 2)); return [rr * Math.cos(a), h, rr * Math.sin(a)]; }); });
  part(s, "steering_worm_gear", "steel", [-3, 20, 0], ink(C.alu, aimed(skin(worm), at(0))), { sourced: "Made for a two-tooth roller, 20.1 to 1.", need: "Number stamped on the gear.", value: 3 });
  // Tapered rollers at both ends of the worm, the small ends toward it.
  const rollers = (k: 1 | -1) => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, p = (r: number, h: number): P3 => [r * Math.cos(a), k * h, r * Math.sin(a)]; return aimed(cyl(p(0.66, 1.66), p(0.78, 2.14), 0.115, 0.145, 10), at(0)); });
  part(s, "steering_worm_bearing", "steel", [4, 26, 0], ([1, -1] as const).flatMap((k) => [ink(C.steel, lathe(crisp([[0.36, k * 1.6], [0.6, k * 1.6], [0.53, k * 1.66], [0.62, k * 2.16], [0.74, k * 2.22], [0.36, k * 2.22], [0.36, k * 1.6]]), at(0), D, 28)), ink(C.bright, ...rollers(k))]), { sourced: "Tapered roller bearings at both ends of the worm: shop manual supplement, p. 152.", need: "Number stamped on the bearing.", value: 3 });
  part(s, "steering_worm_bearing_race", "steel", [8, 32, 0], ink(C.alu, ...[-1, 1].map((k) => lathe(crisp([[0.79, k * 1.62], [1.1, k * 1.62], [1.1, k * 2.2], [0.94, k * 2.2], [0.79, k * 1.62]]), at(0), D, 32))), { need: "Outside diameter.", value: 3 });
  part(s, "steering_sector_shaft", "steel", [-5, -12, 0], boxed("steeringSector"), { sourced: "Two-tooth roller on needle bearings, on a shaft up to 1.1245 in thick that turns in needle bearings: shop manual supplement, p. 152." });
  const boxBolts = /^(FrameBolt|EndBolt|SideBolt)/;
  part(s, "steering_gear_housing", "iron", [0, 0, 0], boxed("steeringBox", (b) => !boxBolts.test(b)), { sourced: "Worm and two-tooth roller, 20.1 to 1. Upper, center and lower bolts to the frame: shop manual supplement.", need: "Photo of the box on the frame from above.", value: 1 });
  part(s, "steering_gear_to_frame_bolt", "steel", [0, 0, 6], boxed("steeringBox", (b) => b.startsWith("FrameBolt")), { sourced: "Upper, center and lower bolts through the box foot into the left rail, 28-43 lb-ft: shop manual supplement, p. 152.", need: "Thread size and length of the bolts.", value: 3 });
  part(s, "steering_housing_cap_bolt", "steel", [0, -6, 0], boxed("steeringBox", (b) => b.startsWith("EndBolt")), { sourced: "Four bolts, 12-15 lb-ft: shop manual supplement, p. 152.", need: "Ford calls this the upper housing cap, but the model puts the cap and its shims at the lower end of the worm. Photo of the box to say which end it is on.", value: 2 });
  part(s, "steering_housing_cover_bolt", "steel", [-6, 0, 0], boxed("steeringBox", (b) => b.startsWith("SideBolt")), { sourced: "Bolts of the cover over the sector, 12-15 lb-ft: shop manual supplement, p. 152.", need: "How many bolts hold the cover, and their thread size.", value: 3 });

  // Column tube, its upper bearing, the wheel and the horn ring. The solids are in solidcraft/interior-parts.ts.
  const flat = (g: Geo) => aimed(g, WHEEL); // drawn level around the hub: +x toward the top of the wheel, z across
  // The shift lever stands where the photos show it, up and to the right in Park, and turns about the column.
  const lever: P3 = [0.72, 0.05, 0.69], from = (k: number): P3 => [0.75 + lever[0] * k, -3.75 + lever[1] * k, 0.7 + lever[2] * k];
  part(s, "standin_steering_column", "interior", [0, 4, 0], [flat(solid("steeringColumn", (b) => !/^Shift(Boss|Lever)$/.test(b))), flat(ink(COLUMN,
    lathe([[0, 0.4], [0.44, 0.4], [0.5, 0.9], [0.52, 2.9], [0.44, 3.15], [0, 3.2]], from(0), lever, 24), lathe([[0, 3.1], [0.34, 3.1], [0.3, 3.5], [0.2, 4.1], [0.17, 5.4], [0.17, 7.0], [0.26, 7.5], [0.38, 8.4], [0.41, 9.2], [0.34, 9.6], [0, 9.75]], from(0), lever, 24)))],
  { sourced: "Column shift, with the lever of the automatic: photos of a 1954 Victoria (Sakowski Motors DSCI3898, 3994, 4003). It is shown in Park.", need: "Photo of the column from the driver's door. Black to match your car. The levers and the bowl still follow photos of other 1954 Victorias.", value: 2 });
  // Shift indicator: a clear plate standing above the bowl ahead of the wheel, white letters on it and a thin pointer behind. Sizes scaled by the hub of the wheel.
  const plate = arc(0, 0, 3.72, deg(-18), deg(18), 16), mark = (t: string, a: number, h: number, shift = 0): Geo[] => text(t, h, (u, v) => { const r = 3.28 + v + shift, b = deg(a) + u / 3.28; return [r * Math.cos(b), -2.99, r * Math.sin(b)]; }, 0.2);
  part(s, "standin_shift_indicator", "glass", [0, 14, 0], flat(ink(C.glass, slab([[2.1, -1.42], [3.1, -1.4], ...plate, [3.1, 1.4], [2.1, 1.42]], "y", -3.12, 0.12))), { sourced: "Clear plate with cut corners above the column, just ahead of the wheel: photos of a 1954 Victoria (Sakowski Motors DSCI3898, 3899, 4003, 4004).", need: "Photo of the shift indicator straight on, to check its size and its letters on your car.", value: 3 });
  part(s, "standin_shift_indicator_marks", "plastic", [-2, 14, 0], flat(ink(0xf0f0ec, ...mark("P", -15.5, 0.3), ...mark("R", -8.3, 0.3), ...mark("N", -0.9, 0.3), ...mark("D", 5.6, 0.3), ...mark("R", 8.6, 0.2, -0.05), ...mark("L", 12.6, 0.3), ...mark("O", 15.6, 0.2, -0.05), beam([[2.5, -3.2, -0.42], [3.12, -3.2, -0.74]], 0.05, 0.03))), { sourced: "P R N Dr Lo, with the pointer at P: photos of a 1954 Victoria (Sakowski Motors DSCI3898 and 4003)." });
  part(s, "steering_upper_tube_bearing_kit", "steel", [-6, 16, 0], [ink(C.steel, ring(at(len - 2.7), D, 0.4, 0.52, 0.45, 20), ring(at(len - 2.7), D, 0.82, 0.94, 0.5, 24)), ink(C.bright, ...balls(10, len - 2.7))], { need: "Outside and inside diameter.", value: 3 });
  part(s, "standin_steering_wheel", "plastic", [-12, 12, 0], [
    flat(solid("steeringWheel")),
  ], { sourced: "18 in across, centered 15.0 in from the center of the car.", need: "Photo straight on, and the thickness of the rim.", value: 2 });
  part(s, "standin_horn_ring", "chrome", [-18, 18, 0], flat(solid("hornRing")), { need: "Photo straight on. Taken from photos of two 1954 Victorias: check the bell and the half ring on your car.", value: 2 });
  part(s, "steering_horn_ring_insulator", "plastic", [-15, 22, 0], ink(C.bakelite, flat(lathe(crisp([[0.6, -0.05], [1.35, -0.05], [1.35, 0.18], [1.1, 0.18], [1.1, 0.08], [0.6, 0.08]]), [0, 0, 0], "y", 28))), { need: "Diameter and thickness.", value: 3 });
  part(s, "steering_horn_ring_spring", "steel", [-13, 27, 0], ink(C.steel, flat(spring([0, 0.1, 0], [0, 0.62, 0], 0.5, 0.05, 3.5, 16, 6))), { need: "Diameter and free length.", value: 3 });

  // Linkage behind the front wheels. The idler arm's pivot and ball were measured in photos from below (steering-column.ts); the steering arm mirrors it.
  // The arms and the rod are SolidCraft solids drawn for a 3.4 in arm and a shorter rod: their ends are kept and the parts between them drawn again to length.
  const Zc = v3([0, 0, 1]), ahead = v3(IDLER_BALL).sub(v3(IDLER_PIVOT)).setZ(0).normalize(), up = Zc.clone().cross(ahead);
  const HALF = (IDLER_BALL[2] - ARM_BALL[2]) / 2, longer = HALF - ROD.half;
  const armHub = v3(ARM_PIVOT), idlerHub = v3(IDLER_PIVOT), eye = v3(ARM_BALL);
  /** Frame of an arm: x from its pivot to its ball, z across the car. */
  const toBall = (p: THREE.Vector3, ballAt: P3) => { const x = v3(ballAt).sub(p); return { L: x.length(), x: x.normalize(), z: Zc.clone().addScaledVector(x, -x.dot(Zc)).normalize() }; };
  const PIT = toBall(armHub, ARM_BALL), IDL = toBall(idlerHub, IDLER_BALL);
  const atHub = (g: Geo, p: THREE.Vector3, f = { x: ahead, z: Zc }) => framed(g, p, f.x, f.z);
  /** An arm drawn again to its length: the solid's hub stays, its eye and stud move out, and a forged web joins them. */
  const arm = (name: string, L: number, keep: (b: string) => boolean) => [...solidBodies(name, (b) => keep(b) && /^(Hub)/.test(b)), ...solidBodies(name, (b) => keep(b) && /^(Eye|Stud)/.test(b)).map((g) => g.translate(L - STEER.arm, 0, 0)),
    ...(keep("Arm") ? [ink(C.cast, slab([...arc(0, 0, 0.8, Math.PI * 0.56, Math.PI * 1.44, 10), ...arc(L, 0, 0.6, -Math.PI * 0.44, Math.PI * 0.44, 10)], "y", -0.3, 0.6, { bevel: 0.08 }))] : [])];
  const set = (name: string, p: THREE.Vector3, keep: (b: string) => boolean = () => true) => { const f = p === armHub ? PIT : IDL; return atHub(fuse(arm(name, f.L, keep)), p, f); };
  // Each piece of the linkage is drawn with its nuts; the nuts are shared out to their own parts. Castellated nuts get a cotter pin.
  const nuts = /^(HubNut|StudNut|Nut$)/, rodNut = /^StudNut/, hubNut = /^HubNut/;
  const pin = (at: P3, along: P3, side: P3): Geo => {
    const a = v3(along).normalize(), b = v3(side).normalize(), c = v3(at), pt = (t: number, k: number) => tuple(c.clone().addScaledVector(a, t).addScaledVector(b, k * 0.05));
    return fuse([cyl(pt(-0.55, -1), pt(0.45, -1), 0.045, 0.045, 6), cyl(pt(-0.55, 1), pt(0.3, 1), 0.045, 0.045, 6), ring(pt(-0.62, 0), tuple(b), 0.05, 0.12, 0.09, 12)]);
  };
  const PHOTO = "the pivot and the ball measured in photos from below a 1954 Victoria (Sakowski Motors DSCI3825, 3826)";
  part(s, "steering_pitman_arm", "iron", [-4, -18, -6], set("steeringArm", armHub, (b) => !nuts.test(b)), { sourced: `On splines at the lower end of the sector shaft, pointing forward. Ford calls it the steering arm: shop manual supplement, p. 74. ${PIT.L.toFixed(1)} in between centers: its ball mirrors the idler arm's, ${PHOTO}. The box stays against the left rail, so this arm turns out 2.5 in toward the wheel; how far is not seen in any picture.`, need: "Photo from below of the steering box and this arm: whether it points straight ahead like the idler arm.", value: 2 });
  part(s, "steering_pitman_arm_nut", "steel", [-4, -22, -6], set("steeringArm", armHub, (b) => hubNut.test(b)), { sourced: "Holds the arm on the sector shaft, 110-150 lb-ft: shop manual supplement, p. 152.", need: "Thread size of the sector shaft.", value: 3 });
  part(s, "steering_pitman_to_idler_rod_nut", "steel", [-4, -20, -10], [set("steeringArm", armHub, (b) => rodNut.test(b)), ink(C.bright, atHub(pin([PIT.L, -0.7, 0], [0, 0, 1], [1, 0, 0]), armHub, PIT))], { sourced: "Castellated nut on the stud at the end of the steering arm, 50-60 lb-ft, with a cotter pin: shop manual supplement, p. 152.", need: "Thread size of the stud.", value: 3 });
  const rod = eye.clone().addScaledVector(up, 0.88 - ROD.rise).setZ(0), DARKROD = 0x3a3c3f, { rise: RISE } = ROD;
  // The rod's sockets and the bosses for the tie rods come from the solid; the bar between them is drawn again to the measured width.
  const rodShape = [solid("crossRod", (b) => b === "Boss-1" || b === "Boss1"),
    solid("crossRod", (b) => b === "Socket-1").translate(0, 0, -longer), solid("crossRod", (b) => b === "Socket1").translate(0, 0, longer),
    ink(DARKROD, pipe(([[-HALF + 0.5, RISE], [-HALF + 1.3, RISE], [-HALF + 2.9, 0], [HALF - 2.9, 0], [HALF - 1.3, RISE], [HALF - 0.5, RISE]] as P2[]).map(([z, y]): P3 => [0, y, z]), 0.47, 60, 12))];
  part(s, "steering_arm_to_idler_rod", "chassis", [-8, -24, 0], atHub(fuse(rodShape), rod), { sourced: `Rod from the steering arm to the idler arm, ${(2 * HALF).toFixed(1)} in between its end studs, its ends bent up, with the spindle connecting rods bolted to it ${(2 * ROD.joints).toFixed(0)} in apart: ${PHOTO}, and shop manual supplement, p. 74 and p. 97.`, need: "Photo of the steering linkage from below on a car with manual steering: the rod on that car has a power cylinder on it.", value: 2 });
  part(s, "steering_drag_link_seals", "rubber", [-8, -18, 0], ink(C.rubber, ...[-1, 1].map((k) => lathe(crisp([[0.3, 0.3], [0.74, 0.34], [0.74, 0.46], [0.3, 0.5], [0.3, 0.3]]), tuple(eye.clone().setZ(k * HALF)), tuple(up), 28))), { need: "Outside diameter of one seal.", value: 3 });
  // The bracket was drawn 3.95 in out from the pivot to the rail. The pivot measured in the photos is 1.8 in from the inside of the rail, so its plate moves in and its web gets shorter.
  const GAP = 14.87 - IDLER_PIVOT[2], moveIn = 3.95 - GAP, webScale = (GAP - 0.5) / (3.95 - 0.5);
  const bracket = (keep: (b: string) => boolean) => atHub(fuse([...solidBodies("idlerBracket", (b) => keep(b) && /^(Barrel|Pivot|Bush)/.test(b)),
    ...solidBodies("idlerBracket", (b) => keep(b) && /^(Plate|Rib|Bolt)/.test(b)).map((g) => g.translate(0, 0, -moveIn)),
    ...solidBodies("idlerBracket", (b) => keep(b) && b === "Web").map((g) => g.translate(0, 0, -0.3).scale(1, 1, webScale).translate(0, 0, 0.3))]), idlerHub);
  part(s, "steering_idler_arm_kit", "iron", [-4, -16, 10], [set("idlerArm", idlerHub, (b) => !nuts.test(b)), bracket((b) => !/^Bolt/.test(b))], { sourced: `Arm on a bracket bolted to the right rail, with a bushing above and below: shop manual supplement, p. 74 and p. 97. ${IDL.L.toFixed(1)} in between centers, ${PHOTO}.`, need: "Photo from below of the idler arm on a car with manual steering.", value: 2 });
  part(s, "steering_idler_arm_nut", "steel", [-4, -20, 14], [set("idlerArm", idlerHub, (b) => hubNut.test(b) || rodNut.test(b)), ink(C.bright, ...[pin([IDL.L, -0.7, 0], [0, 0, 1], [1, 0, 0]), pin([0, -1.12, 0], [0, 0, 1], [1, 0, 0])].map((g) => atHub(g, idlerHub, IDL)))], { sourced: "A flat washer and a castellated nut on each end of the idler arm, tightened with the wheels straight ahead, then new cotter pins: shop manual supplement, p. 97. 85-100 lb-ft on a manual steering car: p. 152.", need: "Thread size at each end of the arm.", value: 3 });
  part(s, "steering_idler_bracket_bolt", "steel", [-4, -16, 18], bracket((b) => /^Bolt/.test(b)), { sourced: "Bracket to the right rail, 28-43 lb-ft: shop manual supplement, p. 152.", need: "How many bolts hold the bracket, and their thread size.", value: 3 });
  const inner = v3(TIE_INNER), // inner ball of the tie rod, measured in the same photos
    end = v3([XF - 8.1, 9.2, 24.2]), out = end.clone().sub(inner), L = out.length();
  out.normalize();
  const fore = ahead.clone().addScaledVector(out, -ahead.dot(out)).normalize(), bent = inner.clone().addScaledVector(out, TIE.from).addScaledVector(fore, TIE.bend);
  const line = end.clone().sub(bent).normalize(), side = v3([0, 1, 0]).cross(line).normalize(); // the straight part, and square to it, level
  const atEnd = (g: Geo) => framed(g, end, side, line), atInner = (g: Geo) => framed(g, inner, fore, out);
  bothSides(s, "steering_tie_rod_end", "steel", [0, -14, 22], atEnd(solid("tieRodEnd", (b) => b !== "Nut")), { need: "Length from the center of the stud to the end of the thread.", value: 2 });
  bothSides(s, "steering_tie_rod_end_nut", "steel", [0, -18, 22], [atEnd(solid("tieRodEnd", (b) => b === "Nut")), atInner(solid("tieRodInner", (b) => b === "Nut")), ink(C.bright, atEnd(pin([0, 2.25, 0], [1, 0, 0], [0, 0, 1])), atInner(pin([-2.3, 0, 0], [0, 0, 1], [0, 1, 0])))], { sourced: "Stud nuts at both ends of each tie rod, 45-55 lb-ft: shop manual supplement, p. 152. Cotter pins as on p. 97.", need: "Thread size of the studs.", value: 3 });
  const sleeveAt = (g: Geo) => framed(g, end.clone().addScaledVector(line, 12.2 - L), side, line), clampBolt = /^Clamp(Bolt|Nut|Head)/;
  bothSides(s, "steering_tie_rod_sleeve", "steel", [0, -14, 12], sleeveAt(solid("tieSleeve", (b) => !clampBolt.test(b))), { sourced: "Turns on both threads, with a clamp at each end: shop manual supplement, p. 74.", need: "Length of the sleeve.", value: 2 });
  bothSides(s, "steering_sleeve_clamp_bolt", "steel", [0, -18, 12], sleeveAt(solid("tieSleeve", (b) => clampBolt.test(b))), { sourced: "A bolt and nut through each of the two clamps on a sleeve, 12-20 lb-ft: shop manual supplement, p. 152.", need: "Thread size of the clamp bolts.", value: 3 });
  bothSides(s, "steering_spindle_connecting_rod", "steel", [0, -14, 4], atInner(solid("tieRodInner", (b) => b !== "Nut")), { sourced: "Ford calls the tie rods spindle connecting rods. Bent near its inner joint, which sits ahead of the cross rod: shop manual supplement, p. 97." });
  notModeled.steering_box_rebuild_kit = "A kit. The bearings and races in the box are shown one by one.";
}

export function suspensionAndSteering() { front(); frameAndRear(); steering(); }
