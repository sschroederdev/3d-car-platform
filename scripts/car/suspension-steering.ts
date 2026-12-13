// Suspension, steering, frame and wheels. Sourced from Ford's 1954 shop manual supplement 7098-54: the Victoria frame drawing (p. 66), the front
// suspension (p. 67), springs (p. 153), wheels (p. 151). Also sourced: rear leaves 53 x 2 in, 7 degree 7 minute steering axis, spindle diameters,
// 15 x 5 rim, 6.70-15 tire, 18 in steering wheel 15 in left of center. How high the frame rides, the ball joints and the linkage are estimated.
import { C, arc, ball, beam, bothSides, box, circle, crisp, cyl, deg, flip, hex, ink, lathe, notModeled, part, pipe, ring, rod, skin, slab, solid, spring, turn, v3, type Geo, type P2, type P3 } from "./kit";
import * as THREE from "three";
import { LOWER, UPPER } from "./solidcraft/chassis-parts";
import { TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";

const DARK = 0x3a3c3f;
const tuple = (v: THREE.Vector3) => v.toArray() as unknown as P3;
const lean = Math.tan(deg(7 + 7 / 60)); // steering axis leans in toward the top
/** Top of the side rails amidships. The drawing measures the upper arm shaft 10.5 in above it and the lower arm bolts 1 in below. */
const FRAME_Y = 12;
const LOW: P3 = [XF, 9.0, 24.8], HIGH: P3 = [XF, 19.6, 24.8 - (19.6 - 9.0) * lean];
const SHAFT: P3 = [XF + UPPER.back, FRAME_Y + 10.5, 13.8], PIVOT: P3 = [XF, FRAME_Y - 1, 7.1]; // upper arm shaft, lower arm bolts
const COIL_LOW: P3 = [XF, 10.65, 17.2], COIL_TOP: P3 = [XF, 10.65 + 9.59 - 0.678, 17.0];

/** An arm drawn lying flat with its pivot line through the origin, swung down or up so its outer end meets the ball joint. */
const swung = (g: Geo, from: P3, to: P3) => turn(g, "x", -Math.atan2(to[1] - from[1], to[2] - from[2])).translate(from[0], from[1], from[2]);

function front() {
  const s = "suspension";
  // Coil spring between the lower arm and the frame, around the shock.
  bothSides(s, "standin_front_coil_spring", "steel", [0, 0, 10], ink(0x33363a, spring(COIL_LOW, COIL_TOP, 2.015 + 0.339, 0.339, 7, 18, 8)), { sourced: "0.678 in wire, 9.59 in tall at normal load: shop manual supplement, p. 153. 4.03 in inside." });
  bothSides(s, "susp_coil_spring_insulator", "rubber", [0, 11, 10], ink(C.rubber, lathe(crisp([[1.95, -0.1], [2.75, -0.1], [2.75, 0.2], [2.1, 0.2], [2.0, 0.7], [1.9, 0.7]]), [COIL_TOP[0], COIL_TOP[1] + 0.32, COIL_TOP[2]], "y", 32)), { sourced: "Inside diameter follows the 4.03 in spring.", need: "Thickness of the pad.", value: 3 });

  bothSides(s, "standin_upper_arm", "iron", [0, 9, 24], swung(solid("upperArm"), SHAFT, HIGH), { sourced: "Pressed steel wishbone on a shaft bolted to the frame: shop manual supplement, p. 67. The size is estimated." });
  bothSides(s, "standin_lower_arm", "iron", [0, -12, 14], swung(solid("lowerArm"), PIVOT, LOW), { sourced: "A beam to the second crossmember carries the spring, and a long leg runs forward to the front crossmember. The pivots are 20.7 in apart and 7.1 in from the center of the car: shop manual supplement, p. 66 and 67." });

  // Ball joint: riveted plate, socket, dust boot, tapered stud and castle nut. `up` is the way the stud points.
  const ballJoint = (at: P3, up: 1 | -1) => {
    const d: P3 = [0, up, up === 1 ? -lean : lean], y = (h: number): P3 => [at[0], at[1] + up * h, at[2] + d[2] * h];
    const plate: P2[] = [[-1.9, -1.5], [1.9, -1.5], [1.5, 0.7], [0.7, 1.5], [-0.7, 1.5], [-1.5, 0.7]];
    return [
      ink(C.cast, slab(plate, "y", up === 1 ? 0.68 : -0.82, 0.16, { bevel: 0.04 }).translate(at[0], at[1], at[2]), lathe([[0, -0.75], [0.7, -0.65], [1.05, -0.25], [1.12, 0.4], [1.12, 0.95], [0.75, 1.05]], at, d, 26)),
      ink(C.steel, ...([[-1.35, -1.0], [1.35, -1.0], [0, 1.15]] as const).map(([x, z]) => cyl([at[0] + x, at[1] + up * 0.55, at[2] + z], [at[0] + x, at[1] + up * 1.0, at[2] + z], 0.2, 0.2, 10)),
        cyl(y(0.9), y(2.0), 0.4, 0.32, 16), cyl(y(2.0), y(2.75), 0.28, 0.28, 14), cyl(y(-0.75), y(-1.05), 0.13, 0.1, 8)),
      ink(C.rubber, lathe([[1.05, 0.9], [1.12, 1.1], [0.8, 1.45], [0.5, 1.55]], at, d, 24)), ink(C.bright, hex(y(2.3), d, 0.85, 0.45)),
    ];
  };
  bothSides(s, "susp_upper_ball_joint", "steel", [0, 4, 30], ballJoint(HIGH, -1), { need: "Photo of the joint from below with a ruler, and the stud diameter.", value: 2 });
  bothSides(s, "susp_lower_ball_joint", "steel", [0, -3, 24], ballJoint(LOW, 1), { need: "Photo of the joint with a ruler, and the stud diameter.", value: 2 });
  bothSides(s, "susp_ball_joint_washer_kit", "rubber", [0, 3, 37], [LOW, HIGH].map((p, i) => ink(C.gasket, ring([p[0], p[1] + (i ? -1.62 : 1.62), p[2] + (i ? 1.62 : -1.62) * lean], [0, 1, -lean], 0.42, 0.78, 0.12, 22))), { need: "Outside and inside diameter of the washers.", value: 3 });

  // Spindle: upper and lower eyes, the axle stub and the steering arm behind it.
  const hub: P3 = [XF, WHEEL_Y, TRACK_F / 2];
  bothSides(s, "standin_spindle", "iron", [0, 0, 32], [
    ink(C.cast, beam([[XF - 0.2, 11.6, 25.1], [XF - 2, 11.3, 25.2], [XF - 5, 10.5, 24.8], [XF - 8.1, 10.3, 24.2]], 1.1, 1.0, true)),
    solid("spindle").translate(...hub),
    ink(C.bright, lathe(crisp([[0.85, 26 - hub[2]], [0.624, 26.3 - hub[2]], [0.624, -1.7], [0.5, -1.3], [0.42, 0.9], [0.374, 1.1], [0.374, 2.7], [0, 2.7]]), hub, "z", 22)), ink(C.steel, hex([XF, WHEEL_Y, hub[2] + 2.0], "z", 1.1, 0.4)),
  ], { sourced: "Spindle 1.25 in at the inner bearing and 0.75 in at the outer one, leaning 7 degrees 7 minutes. The steering arm is a separate part bolted on." });

  // Inner pivots.
  bothSides(s, "susp_upper_arm_shaft_kit", "steel", [0, 22, 4], [
    ink(C.steel, cyl([SHAFT[0] - 6.3, SHAFT[1], SHAFT[2]], [SHAFT[0] + 6.3, SHAFT[1], SHAFT[2]], 0.45, 0.45, 18), box([SHAFT[0], SHAFT[1], SHAFT[2]], [7.4, 1.2, 1.15], 0.25), ...[-1, 1].map((k) => hex([SHAFT[0] + k * 5.95, SHAFT[1], SHAFT[2]], [k, 0, 0], 1.1, 0.45))),
    ink(C.bright, ...[-1, 1].flatMap((k) => [hex([SHAFT[0] + k * 2.65, SHAFT[1], SHAFT[2] - 0.55], [0, 0, -1], 0.9, 0.4), cyl([SHAFT[0] + k * 2.65, SHAFT[1], SHAFT[2] - 0.5], [SHAFT[0] + k * 2.65, SHAFT[1], SHAFT[2] + 2.9], 0.27, 0.27, 12)])),
  ], { need: "Length of the shaft and the distance between its two bolts.", value: 2 });
  const bush = (at: P3, w: number, r: number, k: number) => [ink(C.steel, ring(at, "x", r * 0.78, r, w, 24), ring(at, "x", 0.46, 0.58, w + 0.3, 18)), ink(C.rubber, ring(at, "x", 0.58, r * 0.78, w + 0.1, 24), ring([at[0] + k * (w / 2 + 0.12), at[1], at[2]], "x", 0.5, r * 1.15, 0.22, 24))];
  bothSides(s, "susp_upper_arm_bushing_front", "rubber", [12, 15, 4], bush([SHAFT[0] + UPPER.eyes, SHAFT[1], SHAFT[2]], 1.6, 0.98, 1), { need: "Outside diameter and length.", value: 3 });
  bothSides(s, "susp_upper_arm_bushing_rear", "rubber", [-12, 15, 4], bush([SHAFT[0] - UPPER.eyes, SHAFT[1], SHAFT[2]], 1.6, 0.98, -1), { need: "Outside diameter and length.", value: 3 });
  bothSides(s, "susp_lower_arm_inner_bushing", "rubber", [0, -7, -2], [...bush([XF + LOWER.front, PIVOT[1], PIVOT[2]], 2.0, 1.08, 1), ...bush([XF + LOWER.rear, PIVOT[1], PIVOT[2]], 2.0, 1.08, -1), ink(C.steel, ...[LOWER.front, LOWER.rear].flatMap((x) => [rod([XF + x, PIVOT[1], PIVOT[2]], "x", 0.31, 5.4, 12), hex([XF + x + (x > 0 ? -2.7 : 2.7), PIVOT[1], PIVOT[2]], [x > 0 ? -1 : 1, 0, 0], 0.94, 0.45)]))], { need: "Outside diameter and length.", value: 3 });
  const bumper = (at: P3, d: P3, r: number, h: number) => [ink(C.rubber, lathe([[0, 0], [r, 0], [r * 1.02, h * 0.3], [r * 0.8, h * 0.72], [r * 0.4, h * 0.97], [0, h]], at, d, 22)), ink(C.steel, ring(at, d, 0, r * 1.15, 0.12, 22), cyl(tuple(v3(at).addScaledVector(v3(d), -0.9)), at, 0.19, 0.19, 10))];
  bothSides(s, "susp_upper_arm_bumper", "rubber", [0, -3, 8], bumper([XF - 0.4, 19.9, 20.4], [0, -1, 0.1], 0.75, 1.7), { sourced: "Hangs under the outer end of the upper arm: shop manual supplement, p. 67.", need: "Photo showing where it bolts on.", value: 3 });
  bothSides(s, "susp_lower_arm_bumper", "rubber", [0, 6, -4], bumper([XF + 0.2, 9.75, 21.6], [0, 1, 0], 0.9, 2.1), { sourced: "Stands on the lower arm beside the spring: shop manual supplement, p. 67.", need: "Photo showing where it bolts on.", value: 3 });

  // Tube shock through the middle of the spring. Piston 1.0 to 1.18 in, so the tube is a little wider.
  const a: P3 = [XF, 8.0, 17.35], dir = v3([XF, 22, 16.95]).sub(v3(a)).normalize(), at = (t: number) => tuple(v3(a).addScaledVector(dir, t)), D = tuple(dir);
  bothSides(s, "susp_front_shock", "steel", [0, -20, 9], [
    ink(0x4a5a66, lathe(crisp([[0, 0.9], [0.9, 0.95], [0.95, 1.2], [0.95, 7.2], [0, 7.2]]), a, D, 24), lathe(crisp([[1.1, 5.6], [1.1, 11.8], [0.4, 12.1], [0, 12.1]]), a, D, 24)), ink(C.bright, cyl(at(7), at(12), 0.27, 0.27, 14)),
    ink(C.steel, cyl(at(12), at(14.2), 0.2, 0.2, 12), hex(at(13.6), D, 0.6, 0.35), cyl([XF - 1.4, a[1], a[2]], [XF + 1.4, a[1], a[2]], 0.22, 0.22, 12), slab(circle(XF, a[2], 1.75, 24), "y", 8.15, 0.14), ring(a, "x", 0.5, 0.7, 1.1, 20)),
    ink(C.rubber, ring(a, "x", 0.22, 0.5, 1.2, 18), lathe([[0.25, 12.5], [0.75, 12.6], [0.75, 12.9], [0.25, 13.0]], a, D, 18), lathe([[0.25, 13.1], [0.75, 13.2], [0.75, 13.4], [0.25, 13.5]], a, D, 18)),
  ], { sourced: "Direct acting tube shock. Ford gives a 1.0 to 1.18 in piston.", need: "Closed and open length, and tube diameter.", value: 2 });

  // Stabilizer bar ahead of the arms, with its links and frame bushings.
  const barY = 13.2, link: P3 = [XF + 4.8, 0, 17.4];
  const barHalf: P3[] = [[link[0] - 0.8, barY + 0.2, link[2]], [link[0] + 1.8, barY + 0.1, link[2]], [XF + 9.6, barY, 16.6], [XF + 11, barY, 14.8]];
  part(s, "standin_stabilizer_bar", "steel", [18, 0, 0], ink(DARK, pipe([...barHalf, ...[...barHalf].reverse().map(([x, y, z]): P3 => [x, y, -z])], 0.36, 60, 12, true, 0.3)));
  bothSides(s, "susp_stabilizer_frame_bushing", "rubber", [18, 8, 0], [ink(C.rubber, box([XF + 11, barY + 0.1, 14.2], [1.5, 1.5, 1.6], 0.35, 2)),
    ink(C.steel, slab([...arc(0, 0.05, 0.92, 0, -Math.PI, 12), [-0.92, 0.95], [-1.75, 0.95], [-1.75, 0.83], [-0.82, 0.83], ...arc(0, 0.05, 0.82, -Math.PI, 0, 12), [0.82, 0.83], [1.75, 0.83], [1.75, 0.95], [0.92, 0.95]], "z", -0.55, 1.1).translate(XF + 11, barY, 14.2))], { need: "Diameter of the stabilizer bar.", value: 2 });
  const grommet = (y: number) => lathe([[0.2, -0.28], [0.62, -0.28], [0.7, 0], [0.62, 0.28], [0.2, 0.28]], [link[0], y, link[2]], "y", 18), washer = (y: number) => ring([link[0], y, link[2]], "y", 0.2, 0.68, 0.08, 18);
  const ys = [7.9, 10.6, 12.8, 13.95];
  bothSides(s, "susp_stabilizer_end_link_kit", "steel", [12, -4, 8], [ink(C.rubber, ...ys.map(grommet)),
    ink(C.steel, ...ys.flatMap((y) => [washer(y - 0.33), washer(y + 0.33)]), cyl([link[0], 7.1, link[2]], [link[0], 14.7, link[2]], 0.16, 0.16, 10), cyl([link[0], 11.0, link[2]], [link[0], 12.4, link[2]], 0.28, 0.28, 12), hex([link[0], 14.35, link[2]], "y", 0.56, 0.3), hex([link[0], 7.2, link[2]], "y", 0.56, 0.3))],
  { need: "Length of the link bolt and its spacer.", value: 3 });
  notModeled.susp_control_arm_bushing_kit = "A kit. Its upper and lower bushings are shown one by one.";
}

function frameAndRear() {
  const s = "suspension";
  // The Victoria and Skyliner frame, figure 4 on page 66. Its front end is 22.5 in ahead of the wheel centers and it is 178.8 in long.
  // Rails 3.75 in wide; centers from the widths given across them. Heights are measured from the top of the rails amidships.
  const F = FRAME_Y, H = 4.6, RAIL = 3.75, X0 = XF + 22.5;
  const ahead: P3[] = [[X0, F + 2.5, 16.0], [XF + 14, F + 3.2, 15.9], [XF + 8, F + 4.8, 15.8], [XF + 3, F + 5.8, 15.7]];
  const behind: P3[] = [[XF - 3, F + 5.8, 15.7], [XF - 8, F + 4.4, 16.0], [X0 - 39.5, F + 1.3, 16.56], [31, F - 1.9, 18.0], [20, F - 2.3, 19.2], [0, F - 2.3, 19.4], [-30, F - 2.3, 19.4], [-38, F - 1.2, 19.4], [-47, F + 4.2, 19.7], [XR - 2, F + 8.1, 19.8], [-72, F + 5.6, 19.84], [-84, F + 3.2, 20.2], [X0 - 178.8, F + 2.1, 20.2]];
  const across = (x: number, w: number, h: number, half: P2[]) => beam([...half.map(([z, y]): P3 => [x, F + y, -z]), ...[...half].reverse().map(([z, y]): P3 => [x, F + y, z])], w, h, true);
  // Spring tower: the rail ends in it, the upper arm shaft is bolted to a bracket on its roof.
  const tower = (k: number) => [lathe(crisp([[3.35, 3.0], [3.35, 8.1], [3.1, 8.4], [0.6, 8.4], [0.6, 8.2], [3.0, 8.2], [3.15, 8.0], [3.15, 3.0], [3.35, 3.0]]), [XF, F, k * COIL_TOP[2]], "y", 36),
    box([XF + 0.5, F + 5.9, k * 13.35], [9.6, 4.8, 0.6], 0.2), box([SHAFT[0], F + 9.6, k * 15.35], [6.8, 2.7, 1.9], 0.25), ...[-3.5, 3.5].map((x) => box([SHAFT[0] + x, F + 8.6, k * 16.4], [0.3, 1.2, 3.6], 0.08))];
  // Arms that hold the body, at the distances and widths given.
  const outrigger = (x: number, half: number, rail: number) => [1, -1].map((k) => beam([[x, F - 1.5, k * rail], [x, F - 1.0, k * (half + 1.2)]], 2.7, 1.5));
  part(s, "standin_frame", "iron", [0, 0, 0], ink(C.frame,
    ...[1, -1].flatMap((k) => [ahead, behind].map((r) => beam(r.map(([x, y, z]): P3 => [x, y, k * z]), RAIL, H, true))), ...[1, -1].flatMap(tower),
    across(XF + 19.2, 3.4, 3.6, [[14.6, 1.6], [11, 0.2], [7, -1.2], [0, -1.2]]), // front crossmember
    across(XF - 6.2, 3.2, 3.0, [[14.5, 1.8], [10.5, 0.2], [7.2, -1.2], [4.8, -4.1], [2, -4.4]]), // second one, dipping under the oil pan
    across(X0 - 65.4, 2.6, 3.0, [[18, -2.3], [10, -2.3], [0, -2.3]]), across(X0 - 58, 2.4, 1.6, [[9.6, -2.0], [7, -3.4], [0, -4.2]]),
    ...[1, -1].map((k) => beam([[X0 - 39, F + 0.4, k * 15.2], [X0 - 65, F - 2.2, k * 6.8]], 2.2, 2.8)), // the two legs of the K
    across(X0 - 129.2, 3.0, 2.6, [[18.2, 5.2], [12, 6.6], [0, 6.8]]), across(X0 - 177, 2.4, 3.2, [[18.6, 2.1], [0, 2.1]]), ...[1, -1].map((k) => beam([[X0 - 171, F + 2.2, k * 18.4], [X0 - 176.5, F + 2.2, k * 14]], 1.6, 2.2)),
    ...outrigger(X0 - 51.7, 24.9, 17.5), ...outrigger(X0 - 88, 25.5, 19.4), ...outrigger(X0 - 99.5, 25.5, 19.4), ...outrigger(X0 - 111.7, 26.7, 19.4),
    box([XF + 13.5, F - 2.2, 0], [8.6, 0.6, 7.2], 0.15), ...[-3.3, 3.3].map((z) => box([XF + 13.6, F - 1.6, z], [8.4, 1.4, 0.4], 0.1))), // shelf for the front engine mounts
  { sourced: "Victoria and Skyliner frame, 178.8 in long with five crossmembers and K bracing, drawn to the widths and distances in the shop manual supplement, p. 66.", need: "Height of the top of the frame from the ground in front of the rear wheel, with the car on level ground.", value: 1 });

  // Rear leaf springs, 53 x 2 in, five leaves, hung in shackles at the back.
  const z = 20.0, eyeF: P3 = [XR + 24.6, 12.4, z], eyeR: P3 = [XR - 28.2, 15.4, z], seat = WHEEL_Y + 1.95 + 5 * 0.27, T = 0.27;
  const leafY = (x: number) => { const e = x > XR ? eyeF : eyeR, f = (x - XR) / (e[0] - XR); return seat + (e[1] - 0.45 - seat) * f * f; };
  const leaf = (n: number) => { const k = [1, 0.86, 0.66, 0.46, 0.27][n], x0 = XR + (eyeR[0] - XR) * k, x1 = XR + (eyeF[0] - XR) * k; return beam(Array.from({ length: 15 }, (_, i): P3 => { const x = x0 + ((x1 - x0) * i) / 14; return [x, leafY(x) - n * T, z]; }), 2.0, T * 0.94); };
  bothSides(s, "standin_rear_leaf_spring", "iron", [0, 6, 14], [ink(0x3b3d40, ...[0, 1, 2, 3, 4].map(leaf), ring(eyeF, "z", 0.5, 0.78, 2.0, 20), ring(eyeR, "z", 0.5, 0.78, 2.0, 20)), ink(C.steel, ...[-9, 9].map((d) => box([XR + d, leafY(XR + d) - T * 1.2, z], [0.9, 1.3, 2.35], 0.1)))], { sourced: "53 x 2 in, five leaves." });
  bothSides(s, "standin_rear_shackle", "steel", [-12, 0, 14], [
    ink(C.steel, ...[-1.25, 1.25].map((d) => slab([...arc(0, 0, 0.6, Math.PI, 2 * Math.PI, 8), ...arc(0, 3, 0.6, 0, Math.PI, 8)], "z", -0.11, 0.22).translate(eyeR[0], eyeR[1], z + d)), rod(eyeR, "z", 0.28, 3.1, 12), rod([eyeR[0], eyeR[1] + 3, z], "z", 0.28, 3.1, 12)),
    ink(C.rubber, rod([eyeR[0], eyeR[1] + 3, z], "z", 0.7, 2.1, 18), ring(eyeF, "z", 0.2, 0.5, 2.1, 18)),
    ink(C.frame, box([eyeR[0], eyeR[1] + 3.3, z - 1.6], [2.6, 2.6, 0.6], 0.2), box([eyeF[0], 12.0, z - 1.5], [2.6, 3.4, 0.7], 0.2), box([eyeF[0], 12.6, z + 1.35], [2.0, 2.2, 0.25], 0.08))]);
  bothSides(s, "standin_rear_u_bolts", "steel", [0, -8, 14], ink(C.steel, ...[-1.9, 1.9].flatMap((d) => [pipe([[XR + d, 10.6, z - 1.2], [XR + d, seat, z - 1.2], [XR + d, seat + 0.45, z], [XR + d, seat, z + 1.2], [XR + d, 10.6, z + 1.2]], 0.25, 24, 8), ...[-1.2, 1.2].map((e) => hex([XR + d, 10.95, z + e], "y", 0.75, 0.4))]), box([XR, 11.3, z], [5.4, 0.35, 3.6], 0.1), box([XR - 3.2, 9.4, z - 1.2], [1.0, 3.6, 0.3], 0.1)));
  const a: P3 = [XR - 3.2, 8.0, z - 1.9], b: P3 = [XR - 8.5, 20.4, 12.5], d = v3(b).sub(v3(a)), len = d.length(), D = tuple(d.normalize());
  bothSides(s, "standin_rear_shock", "steel", [-8, -10, 8], [ink(0x4a5a66, lathe(crisp([[0, 0.7], [0.95, 0.8], [0.95, 7], [0, 7]]), a, D, 22), lathe(crisp([[1.1, 5.8], [1.1, len - 1.4], [0, len - 1.2]]), a, D, 22)), ink(C.steel, rod(a, "z", 0.3, 2.4, 12), ring(a, "z", 0.45, 0.7, 1.1, 20), cyl(tuple(v3(b).addScaledVector(d, -1.4)), b, 0.2, 0.2, 10))]);
}

function wheels() {
  // 6.70-15 tire at its published rolling radius, on a 15 x 5 rim. Whitewalls and full covers are a style choice.
  const R = WHEEL_Y, HW = 3.35, BEAD = 7.5, white = (r: number) => r > BEAD + 1.15 && r < BEAD + 3.35;
  const side: P2[] = [[BEAD, 2.5], [BEAD + 0.5, 2.85], [BEAD + 1.1, 3.0], [BEAD + 1.2, 3.02], [BEAD + 2.6, HW], [BEAD + 3.3, 3.33], [BEAD + 3.4, 3.32], [R - 1.3, 3.0], [R - 0.55, 2.72], [R - 0.2, 2.45], [R - 0.06, 2.1], [R, 1.6]];
  const grooves: P2[] = [1.55, 0.75, 0].flatMap((z): P2[] => (z ? [[R, z + 0.12], [R - 0.28, z + 0.1], [R - 0.28, z - 0.1], [R, z - 0.12]] : [[R, 0.12], [R - 0.28, 0.1]]));
  const half = [...side, ...crisp(grooves)], full = [...half, ...[...half].reverse().map(([r, z]) => [r, -z] as const)];
  const tire = (c: P3) => {
    const g = lathe(full, [0, 0, 0], "z", 60), p = g.getAttribute("position"), b = new THREE.Color(0x1b1b1c), w = new THREE.Color(0xeee9dc), col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) (white(Math.hypot(p.getX(i), p.getY(i))) && p.getZ(i) > 0 ? w : b).toArray(col, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return flip(g).translate(c[0], c[1], c[2]);
  };
  const rim = (c: P3) => [ink(0x2f7f86, lathe([[7.95, 2.75], [7.6, 2.7], [7.45, 2.1], [7.4, 1.6], [6.6, 1.2], [6.6, -0.9], [7.4, -1.6], [7.45, -2.1], [7.6, -2.7], [7.95, -2.75]], c, "z", 44), lathe([[6.6, 0.6], [5.9, 1.2], [5.0, 1.15], [4.2, 0.75], [3.5, 0.55], [3.0, 0.45], [1.5, 0.45], [1.5, 0.6], [3.0, 0.62]], c, "z", 40)),
    ink(C.steel, ...circle(0, 0, 2.25, 5).map(([x, y]) => hex([c[0] + x, c[1] + y, c[2] + 0.5], "z", 0.81, 0.5)))];
  const cover = (c: P3) => ink(C.chrome, lathe([[0, 3.75], [1.0, 3.7], [1.7, 3.45], [1.9, 3.1], [2.1, 3.02], [2.6, 3.05], [3.0, 2.7], [3.4, 2.4], [5.2, 2.75], [6.2, 2.7], [6.6, 2.5], [7.2, 2.75], [7.75, 2.7], [7.8, 2.4], [7.6, 2.2]], c, "z", 48),
    ...Array.from({ length: 24 }, (_, i) => turn(box([4.6, 0, 2.66], [2.2, 0.16, 0.12], 0.05), "z", (i / 24) * Math.PI * 2).translate(c[0], c[1], c[2])));
  for (const [end, x, track] of [["front", XF, TRACK_F], ["rear", XR, TRACK_R]] as const) {
    const c: P3 = [x, WHEEL_Y, track / 2];
    bothSides("suspension", `standin_tire_${end}`, "rubber", [0, 0, 46], tire(c), { sourced: "6.70-15 tire at the radius that gives 753 turns per mile." });
    bothSides("suspension", `standin_wheel_${end}`, "paint", [0, 0, 56], rim(c), { sourced: "15 x 5 in rim, five studs on a 4.5 in circle." });
    bothSides("suspension", `standin_wheel_cover_${end}`, "chrome", [0, 0, 66], cover(c));
  }
}

/** Center of the steering wheel: 15 in left of the car's center line. */
export const WHEEL: P3 = [15, 40, -15];
function steering() {
  const s = "steering", box0: P3 = [48, 16.7, -12.8], dir = v3(WHEEL).sub(v3(box0)), len = dir.length();
  dir.normalize();
  const D = tuple(dir), at = (t: number) => tuple(v3(box0).addScaledVector(dir, t)), from = (t: number, p: P3) => tuple(v3(at(t)).add(v3(p)));
  const down = new THREE.Vector3(0, 0, 1).cross(dir).normalize(); // square to the shaft, toward the road
  if (down.y > 0) down.negate();
  const DN = tuple(down), off = (k: number) => tuple(v3(box0).addScaledVector(down, k));
  /** Drawn upright around the origin, then laid along the column. */
  const aimed = (g: Geo, p: P3) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(p[0], p[1], p[2]);
  const balls = (n: number, t: number) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return aimed(ball([0.68 * Math.cos(a), 0, 0.68 * Math.sin(a)], 0.15, [1, 1, 1], 10), at(t)); });

  part(s, "steering_worm_shaft", "steel", [0, 13, 0], [ink(C.steel, cyl(at(-2.2), at(len - 0.6), 0.36, 0.36, 16), cyl(at(len - 0.6), at(len + 0.5), 0.34, 0.28, 16)), ink(C.bright, hex(at(len + 0.3), D, 1.0, 0.4))], { sourced: "Runs to the center of the wheel, 15.0 in from the center of the car.", need: "Overall length of the shaft, and the angle of the column.", value: 2 });
  // Hourglass worm, turned by the wheel; a two-tooth roller on the sector rides in it.
  const worm = Array.from({ length: 40 }, (_, i) => { const h = -1.35 + (i / 39) * 2.7, r = 0.72 + 0.2 * (h / 1.35) ** 2; return Array.from({ length: 25 }, (_, j): P3 => { const a = (j / 24) * Math.PI * 2, rr = r + 0.15 * Math.max(-0.6, Math.sin(a + (h / 0.62) * Math.PI * 2)); return [rr * Math.cos(a), h, rr * Math.sin(a)]; }); });
  part(s, "steering_worm_gear", "steel", [-3, 20, 0], ink(C.alu, aimed(skin(worm), at(0))), { sourced: "Made for a two-tooth roller, 20.1 to 1.", need: "Number stamped on the gear.", value: 3 });
  part(s, "steering_worm_bearing", "steel", [4, 26, 0], [-1.75, 1.75].flatMap((t) => [ink(C.steel, ring(at(t), D, 0.4, 0.5, 0.35, 22)), ink(C.bright, ...balls(11, t))]), { need: "Outside diameter.", value: 3 });
  part(s, "steering_worm_bearing_race", "steel", [8, 32, 0], ink(C.alu, ...[-1, 1].map((k) => lathe(crisp([[0.6, k * 0.12], [1.0, k * 0.12], [1.0, -k * 0.28], [0.86, -k * 0.28], [0.6, k * 0.12]]), at(k * 2.05), D, 26))), { need: "Outside diameter.", value: 3 });
  const sector = off(1.55), low = off(8.0);
  part(s, "standin_steering_sector", "steel", [-5, -12, 0], [ink(C.steel, cyl(off(2.2), low, 0.56, 0.56, 18), hex(low, DN, 1.2, 0.5)), ink(C.alu, rod(sector, "z", 0.55, 0.9, 18), ...[-0.3, 0.3].map((d) => ring([sector[0], sector[1], sector[2] + d], "z", 0.2, 0.78, 0.18, 20))), ink(C.cast, box(off(2.2), [1.4, 1.2, 1.7], 0.2))], { sourced: "Two-tooth roller." });
  part(s, "standin_steering_box", "iron", [0, 0, 0], [ink(C.castDark, lathe(crisp([[0.5, -3.0], [1.45, -2.9], [1.5, -2.5], [1.5, 2.6], [1.1, 3.0], [0.95, 3.6], [0.5, 3.6]]), at(0), D, 26), cyl(off(0.8), off(6.4), 1.45, 1.1, 24), box([box0[0] - 0.3, box0[1] - 1.2, -14.4], [5.2, 3.6, 1.0], 0.25)),
    ink(C.steel, ...[-1.9, 1.9].map((d) => hex([box0[0] - 0.3 + d, box0[1] - 1.2, -13.8], "z", 0.8, 0.35)), ...circle(0, 0, 1.2, 4).map(([x, z]) => aimed(hex([x, -3.05, z], [0, -1, 0], 0.5, 0.25), at(0))))], { sourced: "Worm and two-tooth roller, 20.1 to 1.", need: "Photo of the box on the frame from above.", value: 1 });

  // Column tube, its upper bearing, the wheel and the horn ring.
  part(s, "standin_steering_column", "paint", [0, 4, 0], [
    ink(C.cream, cyl(at(len - 24), at(len - 4.2), 0.95, 0.95, 22), lathe([[0.95, -5.2], [1.35, -4.9], [1.5, -3.4], [1.45, -2.5], [0.6, -2.4]], at(len), D, 26), ball(from(len - 3.6, [0, 1.25, 6.9]), 0.5, [1, 1, 1.2], 14)), ink(C.black, cyl(at(3.4), at(len - 24), 0.9, 0.9, 20)),
    ink(C.chrome, pipe([at(len - 3.9), from(len - 3.9, [0, 0.6, 3.2]), from(len - 3.6, [0, 1.2, 6.6])], 0.16, 12, 8), pipe([at(len - 3.2), from(len - 3.2, [0, 0.3, -3.4])], 0.13, 4, 8)),
  ], { sourced: "Column shift.", need: "Photo of the column from the driver's door.", value: 2 });
  part(s, "steering_upper_tube_bearing_kit", "steel", [-6, 16, 0], [ink(C.steel, ring(at(len - 2.7), D, 0.4, 0.52, 0.45, 20), ring(at(len - 2.7), D, 0.82, 0.94, 0.5, 24)), ink(C.bright, ...balls(10, len - 2.7))], { need: "Outside and inside diameter.", value: 3 });
  const flat = (g: Geo) => aimed(g, WHEEL); // drawn level around the hub: +x toward the top of the wheel, z across
  const spoke = (k: number) => skin([[1.2, 0.0], [3.5, -0.1], [6, -0.35], [8.6, -0.5]].map(([r, h]) => [-1, -0.4, 0.4, 1].map((t): P3 => [t * (r < 2 ? 0.9 : 0.62) + 0.5, h + 0.16 * (1 - t * t), k * r])));
  part(s, "standin_steering_wheel", "paint", [-12, 12, 0], [
    ink(C.cream, flat(new THREE.TorusGeometry(8.6, 0.4, 12, 64).rotateX(Math.PI / 2).translate(0, -0.4, 0)), flat(spoke(1)), flat(spoke(-1)), flat(lathe([[0.9, -1.9], [1.6, -1.5], [1.75, -0.4], [1.5, -0.1], [0.4, 0]], [0, 0, 0], "y", 28))),
    ink(0xcfc3a6, ...Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return flat(ring([8.6 * Math.cos(a), -0.4, 8.6 * Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], 0.3, 0.43, 0.12, 12)); })),
  ], { sourced: "18 in across, centered 15.0 in from the center of the car.", need: "Photo straight on, and the thickness of the rim.", value: 2 });
  part(s, "standin_horn_ring", "chrome", [-18, 18, 0], [
    ink(C.chrome, flat(pipe(arc(0, 0, 5.6, deg(98), deg(262), 22).map(([x, z]): P3 => [x, 0.55, z]), 0.17, 44, 8)), ...[-1, 1].map((k) => flat(pipe([[0.4, 0.4, k * 1.2], [0.2, 0.55, k * 3.4], [-0.78, 0.55, k * 5.5]], 0.15, 10, 8))), flat(lathe([[1.5, 0.05], [1.55, 0.35], [1.2, 0.7], [0.6, 0.85], [0, 0.88]], [0, 0, 0], "y", 30))),
    ink(0x1c3f8c, flat(slab([[0.5, -0.55], [-0.2, -0.55], [-0.72, 0], [-0.2, 0.55], [0.5, 0.55]], "y", 0.82, 0.1)))], { need: "Photo straight on.", value: 2 });
  part(s, "steering_horn_ring_insulator", "rubber", [-15, 22, 0], ink(C.bakelite, flat(lathe(crisp([[0.6, -0.05], [1.35, -0.05], [1.35, 0.18], [1.1, 0.18], [1.1, 0.08], [0.6, 0.08]]), [0, 0, 0], "y", 28))), { need: "Diameter and thickness.", value: 3 });
  part(s, "steering_horn_ring_spring", "steel", [-13, 27, 0], ink(C.steel, flat(spring([0, 0.1, 0], [0, 0.62, 0], 0.5, 0.05, 3.5, 16, 6))), { need: "Diameter and free length.", value: 3 });

  // Linkage behind the front wheels: pitman arm, cross link, idler on the right, and a tie rod to each wheel.
  const LY = 9.2, X = low[0] + 3.9, Z = 11.4, TZ = 9.4, end: P3 = [XF - 8.1, LY, 24.2], inner: P3 = [X, LY, TZ];
  const stud = (p: P3, h: number) => [cyl(p, [p[0], p[1] + h, p[2]], 0.3, 0.24, 12), hex([p[0], p[1] + h - 0.1, p[2]], "y", 0.7, 0.35)];
  part(s, "standin_pitman_arm", "iron", [-4, -18, -6], ink(C.cast, beam([[low[0] - 0.3, low[1] + 0.4, low[2]], [X - 1.4, LY + 1.4, -Z], [X + 0.4, LY + 1.3, -Z]], 1.3, 0.75, true), cyl([low[0], low[1] - 0.15, low[2]], [low[0] + 0.1, low[1] + 0.95, low[2]], 0.95, 0.95, 20), rod([X, LY + 1.3, -Z], "y", 0.75, 0.8, 18)));
  part(s, "standin_drag_link", "steel", [-8, -24, 0], ink(DARK, cyl([X, LY, -Z - 1.4], [X, LY, Z + 1.4], 0.5, 0.5, 18), ...[-Z, Z].map((z) => rod([X, LY, z], "z", 0.72, 1.9, 18)), ...[-TZ, TZ].map((z) => rod([X, LY, z], "y", 0.66, 0.9, 16)), ...[-Z, Z].flatMap((z) => stud([X, LY + 0.3, z], 1.5))), { sourced: "Cross link behind the wheels." });
  part(s, "steering_drag_link_seals", "rubber", [-8, -18, 0], ink(C.rubber, ...[-Z, Z, -TZ, TZ].map((z) => lathe([[0.3, 0.02], [0.78, 0], [0.82, 0.15], [0.6, 0.36], [0.3, 0.4]], [X, LY + (Math.abs(z) > 10 ? 0.68 : 0.46), z], "y", 20))), { need: "Outside diameter of one seal.", value: 3 });
  const ip: P3 = [low[0] - 0.2, 12.6, 13.0];
  part(s, "steering_idler_arm_kit", "iron", [-4, -16, 10], [
    ink(C.cast, beam([[ip[0], LY + 2.0, ip[2]], [X - 1.4, LY + 1.4, Z], [X + 0.2, LY + 1.3, Z]], 1.2, 0.75, true), cyl([ip[0], LY + 1.6, ip[2]], [ip[0], LY + 2.6, ip[2]], 0.9, 0.9, 20), rod([X, LY + 1.3, Z], "y", 0.75, 0.8, 18), box([ip[0], 13.2, ip[2] + 0.9], [3.4, 2.4, 0.5], 0.12)),
    ink(C.steel, cyl([ip[0], LY + 1.4, ip[2]], [ip[0], 14.2, ip[2]], 0.42, 0.42, 16), hex([ip[0], LY + 1.3, ip[2]], [0, -1, 0], 0.9, 0.4), ...[-1.1, 1.1].map((d) => hex([ip[0] + d, 13.2, ip[2] + 0.65], [0, 0, -1], 0.6, 0.25))),
    ink(C.rubber, ring([ip[0], LY + 2.75, ip[2]], "y", 0.42, 0.85, 0.25, 20), ring([ip[0], LY + 1.5, ip[2]], "y", 0.42, 0.85, 0.2, 20))], { need: "Length of the arm between centers.", value: 2 });
  const along = (t: number) => tuple(v3(inner).lerp(v3(end), t)), dirT = tuple(v3(end).sub(v3(inner)).normalize());
  const joint = (p: P3, h: number) => [ink(C.cast, lathe([[0, -0.7], [0.55, -0.65], [0.72, -0.3], [0.72, 0.35], [0.5, 0.5]], p, "y", 20)), ink(C.rubber, lathe([[0.6, 0.45], [0.66, 0.6], [0.3, 0.95]], p, "y", 18)), ink(C.steel, ...stud([p[0], p[1] + 0.4, p[2]], h))];
  bothSides(s, "steering_tie_rod_end", "steel", [0, -14, 22], [...joint(end, 1.5), ink(C.steel, cyl(end, along(0.66), 0.36, 0.36, 16))], { need: "Length from the center of the stud to the end of the thread.", value: 2 });
  bothSides(s, "steering_tie_rod_sleeve", "steel", [0, -14, 12], [ink(0x6f7376, cyl(along(0.46), along(0.78), 0.5, 0.5, 18)), ink(C.steel, ...[0.5, 0.74].flatMap((t) => { const [x, y, z] = along(t); return [ring([x, y, z], dirT, 0.48, 0.64, 0.45, 20), box([x, y - 0.8, z], [0.28, 0.6, 0.45], 0.06), rod([x, y - 0.85, z], "x", 0.13, 0.95, 10)]; }))], { need: "Length of the sleeve.", value: 2 });
  bothSides(s, "standin_tie_rod_inner", "steel", [0, -14, 4], [...joint(inner, 0.9), ink(C.steel, cyl(inner, along(0.5), 0.36, 0.36, 16))]);
  notModeled.steering_idler_arm_power = "Only for power steering. The model shows manual steering.";
  notModeled.steering_box_rebuild_kit = "A kit. The bearings and races in the box are shown one by one.";
}

export function suspensionAndSteering() { front(); frameAndRear(); wheels(); steering(); }
