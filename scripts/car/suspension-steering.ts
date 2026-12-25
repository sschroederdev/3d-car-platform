// Suspension, steering and frame (wheels are in wheels.ts). Sourced from Ford's 1954 shop manual supplement 7098-54: the Victoria frame drawing (p. 66), the front
// suspension (p. 67), springs (p. 153), wheels (p. 151). Also sourced: rear leaves 53 x 2 in, 7 degree 7 minute steering axis, spindle diameters,
// 15 x 5 rim, 6.70-15 tire, 18 in steering wheel 15 in left of center. How high the frame rides, the ball joints and the linkage are estimated.
import { C, arc, ball, beam, bothSides, box, circle, crisp, cyl, deg, fuse, hex, ink, lathe, notModeled, part, pipe, ring, rod, skin, slab, solid, spring, turn, v3, type Geo, type P2, type P3 } from "./kit";
import * as THREE from "three";
import { LOWER, UPPER } from "./solidcraft/chassis-parts";
import { REAR_SHOCK, REAR_SPRING, ROD, STEER, TIE } from "./solidcraft/running-gear-parts";
import { CASTER, TRACK_F, WHEEL_Y, XF, XR } from "./layout";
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
  bothSides(s, "susp_spindle_arm", "iron", [-6, 0, 30], ink(C.cast, beam([[XF - 0.2, 11.6, 25.1], [XF - 2, 11.3, 25.2], [XF - 5, 10.5, 24.8], [XF - 8.1, 10.3, 24.2]], 1.1, 1.0, true)),
    { sourced: "Bolted to the spindle by the same bolts that hold the brake carrier plate, with the outer tie rod end in its rear end: shop manual supplement, p. 67 and 71.", need: "Length of the arm from the spindle to the tie rod hole, and how far it drops.", value: 2 });
  notModeled.susp_spindle_arm_nut = "The spindle arm bolts also hold the brake carrier plate (p. 71), so these nuts are drawn as the brake backing plate nuts.";
  bothSides(s, "standin_spindle", "iron", [0, 0, 32], [
    aligned(solid("spindle").translate(...hub)),
    aligned(ink(C.bright, lathe(crisp([[0.85, 26 - hub[2]], [0.624, 26.3 - hub[2]], [0.624, -1.7], [0.5, -1.3], [0.42, 0.9], [0.374, 1.1], [0.374, 2.7], [0, 2.7]]), hub, "z", 22))), aligned(ink(C.steel, hex([XF, WHEEL_Y, hub[2] + 2.0], "z", 1.1, 0.4))),
  ], { sourced: "Spindle 1.25 in at the inner bearing and 0.75 in at the outer one, leaning 7 degrees 7 minutes. The spindle arm is a separate part bolted on." });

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
  bothSides(s, "susp_upper_arm_bumper", "rubber", [0, -3, 8], bumper([XF - 1.4, 19.9, 20.4], [0, -1, 0.1], 0.75, 1.7), { sourced: "Hangs under the outer end of the upper arm: shop manual supplement, p. 67.", need: "Photo showing where it bolts on.", value: 3 });
  bothSides(s, "susp_lower_arm_bumper", "rubber", [0, 6, -4], bumper([XF + 0.2, 9.75, 21.6], [0, 1, 0], 0.9, 2.1), { sourced: "Stands on the lower arm beside the spring: shop manual supplement, p. 67.", need: "Photo showing where it bolts on.", value: 3 });

  // Tube shock through the middle of the spring. Piston 1.0 to 1.18 in, so the tube is a little wider.
  const a: P3 = [XF, 8.0, 17.35], dir = v3([XF, 22, 16.95]).sub(v3(a)).normalize(), at = (t: number) => tuple(v3(a).addScaledVector(dir, t)), D = tuple(dir);
  bothSides(s, "susp_front_shock", "enamel", [0, -20, 9], [
    ink(0x4a5a66, lathe(crisp([[0, 0.9], [0.9, 0.95], [0.95, 1.2], [0.95, 7.2], [0, 7.2]]), a, D, 24), lathe(crisp([[1.1, 5.6], [1.1, 11.8], [0.4, 12.1], [0, 12.1]]), a, D, 24)), ink(C.bright, cyl(at(7), at(12), 0.27, 0.27, 14)),
    ink(C.steel, cyl(at(12), at(14.2), 0.2, 0.2, 12), hex(at(13.6), D, 0.6, 0.35), cyl([XF - 1.4, a[1], a[2]], [XF + 1.4, a[1], a[2]], 0.22, 0.22, 12), slab(circle(XF, a[2], 1.75, 24), "y", 8.15, 0.14), ring(a, "x", 0.5, 0.7, 1.1, 20)),
    ink(C.rubber, ring(a, "x", 0.22, 0.5, 1.2, 18), lathe([[0.25, 12.5], [0.75, 12.6], [0.75, 12.9], [0.25, 13.0]], a, D, 18), lathe([[0.25, 13.1], [0.75, 13.2], [0.75, 13.4], [0.25, 13.5]], a, D, 18)),
  ], { sourced: "Direct acting tube shock. Ford gives a 1.0 to 1.18 in piston.", need: "Closed and open length, and tube diameter.", value: 2 });

  // Stabilizer bar ahead of the arms, with its links and frame bushings.
  const barY = 13.2, link: P3 = [XF + 4.8, 0, 17.4];
  const barHalf: P3[] = [[link[0] - 0.8, barY + 0.2, link[2]], [link[0] + 2, barY + 0.1, 17.5], [XF + 9.8, barY, 17.4], [XF + 10.85, barY, 16.7], [XF + 11, barY, 15.6], [XF + 11, barY, 14.4]];
  part(s, "standin_stabilizer_bar", "chassis", [18, 0, 0], ink(DARK, pipe([...barHalf, ...[...barHalf].reverse().map(([x, y, z]): P3 => [x, y, -z])], 0.36, 60, 12, true, 0.3)));
  bothSides(s, "susp_stabilizer_frame_bushing", "rubber", [18, 8, 0], [ink(C.rubber, box([XF + 11, barY + 0.1, 15.6], [1.5, 1.5, 1.6], 0.35, 2)),
    ink(C.steel, slab([...arc(0, 0.05, 0.92, 0, -Math.PI, 12), [-0.92, 0.95], [-1.75, 0.95], [-1.75, 0.83], [-0.82, 0.83], ...arc(0, 0.05, 0.82, -Math.PI, 0, 12), [0.82, 0.83], [1.75, 0.83], [1.75, 0.95], [0.92, 0.95]], "z", -0.55, 1.1).translate(XF + 11, barY, 15.6))], { need: "Diameter of the stabilizer bar.", value: 2 });
  const grommet = (y: number) => lathe([[0.2, -0.28], [0.62, -0.28], [0.7, 0], [0.62, 0.28], [0.2, 0.28]], [link[0], y, link[2]], "y", 18), washer = (y: number) => ring([link[0], y, link[2]], "y", 0.2, 0.68, 0.08, 18);
  const ys = [7.9, 10.6, 12.8, 13.95];
  bothSides(s, "susp_stabilizer_end_link_kit", "steel", [12, -4, 8], [ink(C.rubber, ...ys.map(grommet)),
    ink(C.steel, ...ys.flatMap((y) => [washer(y - 0.33), washer(y + 0.33)]), cyl([link[0], 7.1, link[2]], [link[0], 14.7, link[2]], 0.16, 0.16, 10), cyl([link[0], 11.0, link[2]], [link[0], 12.4, link[2]], 0.28, 0.28, 12), hex([link[0], 14.35, link[2]], "y", 0.56, 0.3), hex([link[0], 7.2, link[2]], "y", 0.56, 0.3))],
  { need: "Length of the link bolt and its spacer.", value: 3 });
  notModeled.susp_control_arm_bushing_kit = "A kit. Its upper and lower bushings are shown one by one.";
}

function frameAndRear() {
  const s = "suspension";
  part(s, "standin_frame", "chassis", [0, 0, 0], solid("carFrame").translate(0, FRAME_Y, 0), { sourced: "Victoria and Skyliner frame, 178.8 in long: widths, hole positions, body brackets, spring eye and rail heights as printed in the shop manual supplement, p. 66. The curves between those points are scaled off the drawing. It rides 12 in up: the rear spring's front eye hangs 3 1/8 in under the main top of the frame (p. 66), the spring lies nearly flat under the axle (0.38 in load opening, p. 153) and the wheels stand at their static loaded radius (p. 151). Only the drop from the axle to the spring is estimated.", need: "Height of the top of the frame from the ground in front of the rear wheel, with the car on level ground.", value: 1 });

  // Rear leaf springs, hung under the axle (figure 19 on page 73). Solids are drawn around the axle line.
  const axle: P3 = [XR, WHEEL_Y, REAR_SPRING.z], eye: P3 = [XR + REAR_SPRING.rear[0], WHEEL_Y + REAR_SPRING.rear[1], REAR_SPRING.z];
  bothSides(s, "standin_rear_leaf_spring", "chassis", [0, -6, 14], solid("rearSpring").translate(...axle), { sourced: "53 x 2 in, five leaves with waxed fabric between their ends, nearly flat under load, below the axle: shop manual supplement, p. 73 and 153. Front eye where the frame drawing on p. 66 puts it.", need: "Distance from the front eye to the axle, and the thickness of one leaf.", value: 2 });
  bothSides(s, "standin_rear_shackle", "steel", [-12, 0, 14], solid("rearShackle").translate(...eye), { need: "Photo of the shackle from the side, and its length between bolts.", value: 3 });
  bothSides(s, "standin_rear_u_bolts", "chassis", [0, -14, 14], solid("springClamp").translate(...axle), { sourced: "Spring plate, pads in retainers, and two clips looped over the axle: shop manual supplement, p. 73.", need: "Thickness of the spring plate.", value: 3 });
  const a: P3 = [XR + 3.15, WHEEL_Y - 4.5, REAR_SPRING.z - 2.9], b = v3([X_EAR, FRAME_Y + 9, 8.6]), d = b.clone().sub(v3(a));
  bothSides(s, "standin_rear_shock", "enamel", [-8, -10, 8], solid("rearShock").scale(1, d.length() / REAR_SHOCK, 1).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...a), { sourced: "Stands on the inner end of the spring plate and leans forward and inward to the rear crossmember: shop manual supplement, p. 66 and 73.", need: "Closed and open length, and tube diameter.", value: 2 });
  bothSides(s, "standin_rear_axle_bumper", "rubber", [0, 4, 14], ink(C.rubber, lathe([[0, 0], [1.1, 0], [1.15, 0.5], [0.85, 1.2], [0.4, 1.6], [0, 1.65]], [XR, FRAME_Y + 6.6, 19.95], [0, -1, 0], 28)), { need: "Photo of the rubber above the axle.", value: 3 });
}

/** Center of the steering wheel: 15 in left of the car's center line. */
export const WHEEL: P3 = [15, 40, -15];
function steering() {
  const s = "steering", box0: P3 = [48, 16.7, -12.8], dir = v3(WHEEL).sub(v3(box0)), len = dir.length();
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
  part(s, "standin_steering_column", "interior", [0, 4, 0], flat(solid("steeringColumn")), { sourced: "Column shift.", need: "Photo of the column from the driver's door. Black to match your car. The levers and the bowl still follow photos of two other 1954 Victorias.", value: 2 });
  part(s, "steering_upper_tube_bearing_kit", "steel", [-6, 16, 0], [ink(C.steel, ring(at(len - 2.7), D, 0.4, 0.52, 0.45, 20), ring(at(len - 2.7), D, 0.82, 0.94, 0.5, 24)), ink(C.bright, ...balls(10, len - 2.7))], { need: "Outside and inside diameter.", value: 3 });
  part(s, "standin_steering_wheel", "plastic", [-12, 12, 0], [
    flat(solid("steeringWheel")),
  ], { sourced: "18 in across, centered 15.0 in from the center of the car.", need: "Photo straight on, and the thickness of the rim.", value: 2 });
  part(s, "standin_horn_ring", "chrome", [-18, 18, 0], flat(solid("hornRing")), { need: "Photo straight on. Taken from photos of two 1954 Victorias: check the bell and the half ring on your car.", value: 2 });
  part(s, "steering_horn_ring_insulator", "plastic", [-15, 22, 0], ink(C.bakelite, flat(lathe(crisp([[0.6, -0.05], [1.35, -0.05], [1.35, 0.18], [1.1, 0.18], [1.1, 0.08], [0.6, 0.08]]), [0, 0, 0], "y", 28))), { need: "Diameter and thickness.", value: 3 });
  part(s, "steering_horn_ring_spring", "steel", [-13, 27, 0], ink(C.steel, flat(spring([0, 0.1, 0], [0, 0.62, 0], 0.5, 0.05, 3.5, 16, 6))), { need: "Diameter and free length.", value: 3 });

  // Linkage behind the front wheels, square to the sector shaft: steering arm, rod across to the idler arm, and a tie rod to each wheel.
  const ahead = v3([-dir.x, -dir.y, 0]).normalize(), Zc = v3([0, 0, 1]), up = Zc.clone().cross(ahead);
  const hub = v3(box0).addScaledVector(down, -STEER.end - 0.15).setZ(-ROD.half), eye = hub.clone().addScaledVector(ahead, STEER.arm);
  const set = (name: string, p: THREE.Vector3, z: number, keep?: (b: string) => boolean) => framed(solid(name, keep), p.clone().setZ(z), ahead, Zc);
  // Each piece of the linkage is drawn with its nuts; the nuts are shared out to their own parts. Castellated nuts get a cotter pin.
  const nuts = /^(HubNut|StudNut|Nut$)/, rodNut = /^StudNut/, hubNut = /^HubNut/;
  const pin = (at: P3, along: P3, side: P3): Geo => {
    const a = v3(along).normalize(), b = v3(side).normalize(), c = v3(at), pt = (t: number, k: number) => tuple(c.clone().addScaledVector(a, t).addScaledVector(b, k * 0.05));
    return fuse([cyl(pt(-0.55, -1), pt(0.45, -1), 0.045, 0.045, 6), cyl(pt(-0.55, 1), pt(0.3, 1), 0.045, 0.045, 6), ring(pt(-0.62, 0), tuple(b), 0.05, 0.12, 0.09, 12)]);
  };
  const armHub = hub.clone().setZ(-ROD.half), idlerHub = hub.clone().setZ(ROD.half);
  part(s, "steering_pitman_arm", "iron", [-4, -18, -6], set("steeringArm", hub, -ROD.half, (b) => !nuts.test(b)), { sourced: "On splines at the lower end of the sector shaft, pointing forward. Ford calls it the steering arm: shop manual supplement, p. 74.", need: "Length of the arm between centers.", value: 2 });
  part(s, "steering_pitman_arm_nut", "steel", [-4, -22, -6], set("steeringArm", hub, -ROD.half, (b) => hubNut.test(b)), { sourced: "Holds the arm on the sector shaft, 110-150 lb-ft: shop manual supplement, p. 152.", need: "Thread size of the sector shaft.", value: 3 });
  part(s, "steering_pitman_to_idler_rod_nut", "steel", [-4, -20, -10], [set("steeringArm", hub, -ROD.half, (b) => rodNut.test(b)), ink(C.bright, framed(pin([STEER.arm, -0.7, 0], [0, 0, 1], [1, 0, 0]), armHub, ahead, Zc))], { sourced: "Castellated nut on the stud at the end of the steering arm, 50-60 lb-ft, with a cotter pin: shop manual supplement, p. 152.", need: "Thread size of the stud.", value: 3 });
  const rod = eye.clone().addScaledVector(up, 0.88 - ROD.rise);
  part(s, "steering_arm_to_idler_rod", "chassis", [-8, -24, 0], set("crossRod", rod, 0), { sourced: "Rod from the steering arm to the idler arm, its ends bent up, with the spindle connecting rods bolted to it near the middle: shop manual supplement, p. 74 and p. 97, where it carries power steering.", need: "Photo of the steering linkage from below.", value: 1 });
  part(s, "steering_drag_link_seals", "rubber", [-8, -18, 0], ink(C.rubber, ...[-1, 1].map((k) => lathe(crisp([[0.3, 0.3], [0.74, 0.34], [0.74, 0.46], [0.3, 0.5], [0.3, 0.3]]), tuple(eye.clone().setZ(k * ROD.half)), tuple(up), 28))), { need: "Outside diameter of one seal.", value: 3 });
  part(s, "steering_idler_arm_kit", "iron", [-4, -16, 10], [set("idlerArm", hub, ROD.half, (b) => !nuts.test(b)), set("idlerBracket", hub, ROD.half, (b) => !/^Bolt/.test(b))], { sourced: "Arm on a bracket bolted to the right rail, with a bushing above and below: shop manual supplement, p. 74 and p. 97.", need: "Length of the arm between centers.", value: 2 });
  part(s, "steering_idler_arm_nut", "steel", [-4, -20, 14], [set("idlerArm", hub, ROD.half, (b) => hubNut.test(b) || rodNut.test(b)), ink(C.bright, ...[pin([STEER.arm, -0.7, 0], [0, 0, 1], [1, 0, 0]), pin([0, -1.12, 0], [0, 0, 1], [1, 0, 0])].map((g) => framed(g, idlerHub, ahead, Zc)))], { sourced: "A flat washer and a castellated nut on each end of the idler arm, tightened with the wheels straight ahead, then new cotter pins: shop manual supplement, p. 97. 85-100 lb-ft on a manual steering car: p. 152.", need: "Thread size at each end of the arm.", value: 3 });
  part(s, "steering_idler_bracket_bolt", "steel", [-4, -16, 18], set("idlerBracket", hub, ROD.half, (b) => /^Bolt/.test(b)), { sourced: "Bracket to the right rail, 28-43 lb-ft: shop manual supplement, p. 152.", need: "How many bolts hold the bracket, and their thread size.", value: 3 });
  const inner = rod.clone().addScaledVector(ahead, 1.3).setZ(ROD.joints), end = v3([XF - 8.1, 9.2, 24.2]), out = end.clone().sub(inner), L = out.length();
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
  notModeled.steering_idler_arm_power = "Only for power steering. The model shows manual steering.";
  notModeled.steering_box_rebuild_kit = "A kit. The bearings and races in the box are shown one by one.";
}

export function suspensionAndSteering() { front(); frameAndRear(); steering(); }
