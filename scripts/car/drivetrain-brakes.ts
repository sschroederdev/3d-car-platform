// Clutch to rear axle, and the brakes. Sourced: clutch facings, flywheel teeth, drive shaft length and diameter, joint sizes,
// 10 in drums, lining length, width and thickness, cylinder bores, hose length, 4.5 in bolt circle, spindle bearing bores.
import { C, arc, ball, beam, box, circle, crisp, cyl, deg, fuse, gear, hex, hose, ink, lathe, mirror, move, notModeled, part, pipe, ring, rod, rrect, slab, spring, turn, type Finish, type Geo, type Info, type P2, type P3 } from "./kit";
import { ENGINE, REAR_JOINT, TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";

const CY = ENGINE[1], SHAFT = 53.06;
const DROP = Math.atan2(CY - REAR_JOINT[1], Math.sqrt(SHAFT ** 2 - (CY - REAR_JOINT[1]) ** 2));
const FRONT_JOINT: P3 = [REAR_JOINT[0] + SHAFT * Math.cos(DROP), CY, 0];

function drivetrain() {
  const x0 = ENGINE[0] - 10.75; // crank flange
  part("drivetrain", "standin_flywheel", "steel", [22, 0, 0], [
    ink(C.cast, lathe(crisp([[0.7, 0], [6.9, 0], [6.9, -0.85], [5.4, -0.95], [0.7, -0.95]]), [x0, CY, 0], "x", 48)), ink(C.steel, gear([x0 - 0.42, CY, 0], "x", 7.12, 146, 0.375, 0.17, 6.85)),
    ink(C.black, ...circle(0, 0, 1.45, 6).map(([z, y]) => hex([x0 - 0.95, CY + y, z], [-1, 0, 0], 0.7, 0.3))),
  ], { sourced: "146 teeth with a 3/8 in face." });
  const facing = (x: number) => [ring([x, CY, 0], "x", 3.375, 5, 0.125, 44)];
  part("drivetrain", "clutch_disc_v8", "steel", [8, 0, 0], [
    ink(C.lining, ...facing(x0 - 1.2), ...facing(x0 - 1.36)),
    ink(C.castDark, ...circle(0, 0, 4.7, 16).map(([z, y]) => rod([x0 - 1.28, CY + y, z], "x", 0.1, 0.29, 8)), ...circle(0, 0, 3.65, 16).map(([z, y]) => rod([x0 - 1.28, CY + y, z], "x", 0.1, 0.29, 8))),
    ink(C.steel, ring([x0 - 1.28, CY, 0], "x", 0.6, 4.9, 0.05, 44), ring([x0 - 1.28, CY, 0], "x", 0.6, 2.6, 0.34, 36), gear([x0 - 1.4, CY, 0], "x", 0.62, 10, 1.1, 0.12, 0.45), ring([x0 - 1.4, CY, 0], "x", 0.66, 0.95, 1.1)),
    ink(0x8c2f26, ...Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2; return turn(spring([x0 - 1.3, CY + 1.75, -0.6], [x0 - 1.3, CY + 1.75, 0.6], 0.3, 0.075, 5, 8, 5), "x", a, [0, CY, 0]); })),
  ], { sourced: "10 in outside, 6.75 in inside, two facings 0.125 in thick, 10 splines." });
  part("drivetrain", "standin_pressure_plate", "steel", [-4, 0, 0], [
    ink(0x3d4a44, lathe([[5.0, -1.5], [5.9, -1.0], [5.9, -1.6], [5.6, -2.6], [4.6, -3.1], [2.6, -3.2], [2.4, -3.0]], [x0, CY, 0], "x", 40)), ink(C.cast, ring([x0 - 1.75, CY, 0], "x", 3.2, 5.1, 0.6, 40)),
    ink(C.steel, ...[90, 210, 330].map((a) => turn(beam([[x0 - 3.1, CY + 4.2, 0], [x0 - 3.4, CY + 1.0, 0]], 0.5, 0.25), "x", deg(a), [0, CY, 0])), ...circle(0, 0, 4.1, 9).map(([z, y]) => cyl([x0 - 3.35, CY + y, z], [x0 - 2.9, CY + y, z], 0.55, 0.6, 14))),
  ]);
  part("drivetrain", "standin_bell_housing", "iron", [-14, 0, 0], ink(C.cast,
    lathe([[7.9, 0], [8.2, -0.1], [8.2, -0.5], [7.7, -0.7], [7.5, -3.0], [6.2, -6.0], [4.6, -7.6], [4.4, -8.0]], [x0 + 0.6, CY, 0], "x", 40, deg(0), Math.PI * 2), ring([x0 - 7.4, CY, 0], "x", 2.0, 4.6, 0.5, 30)));
  const tx = x0 - 7.7, ext = FRONT_JOINT[0] + 2.4;
  part("drivetrain", "standin_transmission", "iron", [-26, 0, 0], [
    ink(C.cast, box([tx - 4.9, CY - 0.9, 0], [9.6, 8.6, 7.4], 0.9, 3), box([tx - 0.2, CY, 0], [0.8, 8.2, 8.6], 0.3), lathe(crisp([[3.6, 0], [3.6, -0.6]]).concat([[2.8, -1.6], [1.9, -4], [1.7, -9], [1.75, ext - (tx - 9.7)]]), [tx - 9.7, CY, 0], "x", 28), lathe([[0, 0], [1.75, 0]], [ext, CY, 0], "x", 28)),
    ink(C.castDark, box([tx - 4.9, CY + 3.6, 0], [8.2, 0.5, 5.8], 0.15), box([tx - 4.9, CY - 0.4, -3.95], [6.4, 5.2, 0.6], 0.2)),
    ink(C.steel, cyl([tx - 3.4, CY + 0.6, -4.2], [tx - 3.4, CY + 0.6, -5.0], 0.4), cyl([tx - 6.4, CY - 0.8, -4.2], [tx - 6.4, CY - 0.8, -5.0], 0.4), beam([[tx - 3.4, CY + 0.6, -5.0], [tx - 3.4, CY + 3.4, -5.1]], 0.2, 0.7), beam([[tx - 6.4, CY - 0.8, -5.0], [tx - 6.4, CY - 3.4, -5.1]], 0.2, 0.7), cyl([x0 - 3.5, CY, 0], [tx, CY, 0], 0.55, 0.55, 14)),
  ]);

  // Drive shaft, 53.06 in between joint centers. Built level at the rear joint, then raised to the transmission.
  const tilt = (g: Geo) => move(turn(g, "z", DROP), REAR_JOINT);
  const yoke = (x: number, s: 1 | -1, y: boolean) => {
    const ears = [-1, 1].map((k) => (y ? box([x, k * 1.32, 0], [1.5, 0.45, 1.3], 0.18) : box([x, 0, k * 1.32], [1.5, 1.3, 0.45], 0.18)));
    return fuse([...ears, box([x + s * 1.0, 0, 0], y ? [0.9, 3.0, 1.3] : [0.9, 1.3, 3.0], 0.3)]);
  };
  const cross = (wings: boolean) => [
    ink(C.steel, box([0, 0, 0], [0.95, 0.95, 0.95], 0.2), cyl([0, -1.5, 0], [0, 1.5, 0], 0.3), cyl([0, 0, -1.5], [0, 0, 1.5], 0.3)),
    ink(C.bright, ...[-1, 1].flatMap((k) => [cyl([0, k * 0.95, 0], [0, k * 1.6, 0], 0.5, 0.5, 22), cyl([0, 0, k * 0.95], [0, 0, k * 1.6], 0.5, 0.5, 22)])),
    ink(C.black, ...[-1, 1].flatMap((k) => [ring([0, k * 0.88, 0], "y", 0.3, 0.46, 0.14, 18), ring([0, 0, k * 0.88], "z", 0.3, 0.46, 0.14, 18)])),
    ...(wings ? [ink(C.cast, ...[-1, 1].flatMap((k) => [box([0, 0, k * 1.36], [2.4, 0.5, 0.42], 0.12), ...[-0.86, 0.86].map((x) => ring([x, 0, k * 1.36], "z", 0.16, 0.36, 0.44, 14))]))] : []),
  ];
  part("drivetrain", "standin_driveshaft", "steel", [0, -14, 0], tilt(fuse([
    ink(0x56585b, cyl([1.6, 0, 0], [SHAFT - 1.6, 0, 0], 1.375, 1.375, 28)), ink(C.cast, yoke(0, 1, true), yoke(SHAFT, -1, true)), ink(C.steel, box([20, 1.4, 0], [1.2, 0.12, 0.8], 0.05)),
  ])), { sourced: "2.75 in tube, 53.06 in from joint to joint." });
  part("drivetrain", "driveshaft_rear_ujoint", "steel", [-9, -22, 0], tilt(fuse(cross(true))), { sourced: "Cross type with 1 in caps and wings 3.125 in across." });
  part("drivetrain", "standin_driveshaft_front_joint", "steel", [4, -22, 0], [move(fuse(cross(false)), FRONT_JOINT), ink(C.cast, move(yoke(0, 1, false), FRONT_JOINT), cyl([FRONT_JOINT[0] + 1.2, CY, 0], [FRONT_JOINT[0] + 4.5, CY, 0], 0.85, 0.85, 22))]);

  const a = TRACK_R / 2 - 4.2;
  part("drivetrain", "standin_rear_axle", "iron", [-16, 0, 0], [
    ink(0x303234, cyl([XR, WHEEL_Y, -a], [XR, WHEEL_Y, a], 1.5, 1.5, 24), ball([XR, WHEEL_Y, 0], 5.3, [0.82, 1, 1.02], 30), lathe([[4.6, 0], [3.8, 2.2], [2.4, 4.0], [1.7, 6.5], [1.6, 8.0]], [XR + 1.2, WHEEL_Y, 0], "x", 28), ring([XR - 1.9, WHEEL_Y, 0], "x", 3.5, 5.0, 0.35, 36),
      ...[-1, 1].flatMap((s) => [box([XR, WHEEL_Y + 1.6, s * 20], [5, 0.4, 2.4], 0.1), lathe([[1.5, 0], [2.2, 0.6], [2.2, 1.2]], [XR, WHEEL_Y, s * (a - 1.2)], [0, 0, s], 24)])),
    ink(C.steel, ...circle(0, 0, 4.7, 10).map(([z, y]) => hex([XR - 2.05, WHEEL_Y + y, z], [-1, 0, 0], 0.5, 0.25)), cyl([XR + 8, WHEEL_Y, 0], [XR + 9.4, WHEEL_Y, 0], 0.9, 0.9, 18), ...[-1, 1].map((k) => box([REAR_JOINT[0] - 0.75, WHEEL_Y + 0.2, k * 1.36], [1.4, 1.1, 0.5], 0.12)), box([REAR_JOINT[0] - 1.6, WHEEL_Y + 0.1, 0], [0.7, 1.6, 3.1], 0.2)),
  ], { sourced: "The lowest point clears the road by 8.1 in, as published." });
  notModeled.clutch_disc_six = "Fits the 223 six. The model shows the V8, which has a 10 in disc.";
}

/** Shapes drawn around the wheel center, +z pointing away from the car. Adds the left one under the part's name and the right one as __rh. */
export function corner(system: string, name: string, finish: Finish, x: number, track: number, out: P3, shapes: Geo | Geo[], about?: Info) {
  const g = fuse([shapes].flat()).translate(x, WHEEL_Y, track / 2);
  part(system, `${name}__rh`, finish, out, g);
  part(system, name, finish, [out[0], out[1], -out[2]], mirror(g), about);
}

function brakes() {
  const f = (name: string, finish: Finish, out: number, shapes: Geo | Geo[], about?: Info, dx = 0, dy = 0) => corner("brakes", name, finish, XF, TRACK_F, [dx, dy, out], shapes, about);
  const FACE = 0.55, SHOE_Z = -1.25, PLATE = -2.75, R = 5; // hub face, shoe center and backing plate, measured from the wheel center plane

  const drum = (w: number) => [
    ink(C.castDark, lathe(crisp([[R, 0], [R, -w], [R + 0.16, -w - 0.12], [R + 0.5, -w - 0.12], [R + 0.5, -w + 0.2], [R + 0.36, -w + 0.2], [R + 0.36, -0.3], [R + 0.22, 0]]), [0, 0, FACE - 0.15], "z", 56)),
    ink(0x55585a, lathe([[R + 0.22, 0], [R - 0.1, 0.12], [R - 0.8, 0.14], [3.4, 0.02], [3.2, -0.05], [1.45, -0.05], [1.45, -0.17], [3.2, -0.17], [R, -0.02]], [0, 0, FACE - 0.1], "z", 48)),
  ];
  f("brake_front_drum", "iron", 25, drum(2.55), { sourced: "10 in inside, steel disc with a cast iron drum, wide enough for the 2.25 in lining.", need: "Depth and outside diameter of a drum.", value: 2 });
  f("brake_front_hub", "steel", 18, [
    ink(C.cast, lathe(crisp([[0.95, -2.6], [1.5, -2.6], [1.5, -1.2], [1.35, -0.8], [1.35, FACE - 0.45], [2.95, FACE - 0.45], [2.95, FACE - 0.17], [1.4, FACE - 0.1], [1.3, 1.9], [0.8, 1.9]]), [0, 0, 0], "z", 36)),
    ink(C.steel, ...circle(0, 0, 2.25, 5).flatMap(([x, y]) => [cyl([x, y, FACE - 0.5], [x, y, FACE + 0.95], 0.25, 0.25, 14), cyl([x, y, FACE - 0.62], [x, y, FACE - 0.45], 0.4, 0.4, 14)]), lathe([[1.16, 1.9], [1.16, 2.6], [0.95, 2.95], [0, 3.05]], [0, 0, 0], "z", 24)),
  ], { sourced: "Five 1/2 in studs on a 4.5 in circle.", need: "Overall length of the hub.", value: 3 });
  // Tapered roller bearings, one mesh: inner and outer cone, rollers and cup.
  const bearing = (bore: number, od: number, w: number, z: number, s: 1 | -1) => {
    const m = (bore + od) / 4;
    const place = (g: Geo) => (s === 1 ? g : turn(g, "y", Math.PI)).translate(0, 0, z);
    return [ink(C.bright, place(lathe(crisp([[bore / 2, -w / 2], [m - 0.02, -w / 2], [m - 0.12, w / 2], [bore / 2, w / 2], [bore / 2, -w / 2]]), [0, 0, 0], "z", 30))),
      ink(C.steel, ...Array.from({ length: 16 }, (_, i) => place(turn(cyl([m + 0.12, 0, -w * 0.36], [m + 0.01, 0, w * 0.36], 0.11, 0.095, 8), "z", (i / 16) * Math.PI * 2)))),
      ink(C.alu, place(lathe(crisp([[m + 0.23, -w * 0.4], [od / 2, -w * 0.4], [od / 2, w * 0.4], [m + 0.11, w * 0.4], [m + 0.23, -w * 0.4]]), [0, 0, 0], "z", 30)))];
  };
  f("brake_front_wheel_bearings", "steel", 13, [...bearing(1.2495, 2.45, 0.7, -2.1, -1), ...bearing(0.7495, 1.75, 0.6, 1.45, 1)], { sourced: "Spindle fits: 1.2495 in inner bearing, 0.7495 in outer bearing.", need: "Numbers stamped on the bearings, which give their outside sizes.", value: 2 });

  f("brake_front_backing_plate", "iron", -5, [
    ink(C.black, slab(circle(0, 0, 5.75, 48), "z", PLATE - 0.06, 0.1, { holes: [circle(0, 0, 1.55, 28), rrect(0.9, 0.4, 0.18, 3, 0, -4.55)] }), lathe(crisp([[5.75, -0.06], [5.75, 0.3], [5.85, 0.3], [5.85, -0.06]]), [0, 0, PLATE], "z", 48),
      lathe([[1.6, 0.02], [1.75, -0.3], [2.6, -0.3], [2.9, 0.02]], [0, 0, PLATE], "z", 36), ...[35, 145, 215, 325].map((a) => lathe([[0.45, 0], [0.4, 0.28], [0, 0.3]], [4.2 * Math.cos(deg(a)), 4.2 * Math.sin(deg(a)), PLATE], "z", 14))),
    ink(C.steel, ...[45, 135, 225, 315].map((a) => hex([2.2 * Math.cos(deg(a)), 2.2 * Math.sin(deg(a)), PLATE - 0.3], [0, 0, -1], 0.6, 0.25))),
  ], { need: "Outside diameter of the plate and a photo of its back.", value: 2 });
  f("brake_front_baffle_gasket", "rubber", -9, ink(C.gasket, slab(circle(0, 0, 2.6, 36), "z", PLATE - 0.4, 0.06, { holes: [circle(0, 0, 1.6, 28), ...[45, 135, 225, 315].map((a) => circle(2.2 * Math.cos(deg(a)), 2.2 * Math.sin(deg(a)), 0.22, 12))] })), { need: "Trace of the old gasket on paper.", value: 3 });
  f("brake_front_adjusting_hole_cover", "rubber", -8, ink(C.rubber, slab(rrect(1.15, 0.65, 0.28, 4, 0, -4.55), "z", PLATE - 0.16, 0.1), slab(rrect(0.86, 0.36, 0.16, 4, 0, -4.55), "z", PLATE - 0.1, 0.22)), { need: "Size of the slot in the backing plate.", value: 3 }, 0, -4);

  const anchorY = 4.15;
  f("brake_front_anchor_pin", "steel", 2, [ink(C.steel, cyl([0, anchorY, PLATE - 0.4], [0, anchorY, SHOE_Z + 0.55], 0.36, 0.36, 22), cyl([0, anchorY, SHOE_Z + 0.22], [0, anchorY, SHOE_Z + 0.32], 0.52, 0.52, 22)), ink(C.steel, hex([0, anchorY, PLATE - 0.35], [0, 0, -1], 0.95, 0.45))], { sourced: "One per wheel, which is how a duo-servo brake works.", need: "Diameter of the pin.", value: 3 }, 0, 5);
  // Lining 10.85 in long on a 5 in radius drum.
  const shoe = (s: 1 | -1, thick: number, w: number) => {
    const mid = s === 1 ? 0 : Math.PI, half = 10.85 / (2 * (R - 0.02)), sweep = (r0: number, r1: number, a: number): P2[] => [...arc(0, 0, r1, mid - a, mid + a, 26), ...arc(0, 0, r0, mid + a, mid - a, 26)];
    const tip = half + deg(9), web: P2[] = [...arc(0, 0, R - 0.02 - thick - 0.1, mid - tip, mid + tip, 24), ...(s === 1 ? [[1.0, 4.2], [0.42, anchorY + 0.1], [0.42, anchorY - 0.25], [1.1, 3.2]] as P2[] : [[-1.0, -4.1], [-0.95, -3.4]] as P2[]),
      ...arc(0, 0, R - 1.15, mid + tip - deg(12), mid - tip + deg(12), 20), ...(s === 1 ? [[0.95, -3.4], [1.0, -4.1]] as P2[] : [[-1.1, 3.2], [-0.42, anchorY - 0.25], [-0.42, anchorY + 0.1], [-1.0, 4.2]] as P2[])];
    const zAt = SHOE_Z - w / 2;
    return [ink(C.lining, slab(sweep(R - 0.02 - thick, R - 0.02, half), "z", zAt, w)), ink(0x3a3a38, slab(sweep(R - 0.12 - thick, R - 0.02 - thick, tip), "z", zAt, w), slab(web, "z", SHOE_Z - 0.1, 0.2)),
      ink(C.brass, ...[-0.8, -0.5, -0.2, 0.2, 0.5, 0.8].flatMap((t) => [-1, 1].map((k) => { const a = mid + t * half; return cyl([(R - 0.03 - thick) * Math.cos(a), (R - 0.03 - thick) * Math.sin(a), SHOE_Z + k * w * 0.3], [(R - 0.012) * Math.cos(a), (R - 0.012) * Math.sin(a), SHOE_Z + k * w * 0.3], 0.14, 0.14, 8); })))];
  };
  const lining = (t: string) => `Lining 10.85 x 2.25 x ${t} in, riveted, for a 10 in drum.`;
  f("brake_front_shoe_primary", "cloth", 5, shoe(1, 0.187, 2.25), { sourced: lining("0.187"), need: "Photo of the assembled brake with the drum off.", value: 1 }, 9);
  f("brake_front_shoe_secondary", "cloth", 5, shoe(-1, 0.232, 2.25), { sourced: lining("0.232") }, -9);
  f("brake_front_retracting_spring", "steel", 11, ink(0x4d6b8a, ...[-1, 1].flatMap((s) => [spring([s * 0.75, 3.95, SHOE_Z + 0.36], [s * 2.5, 2.85, SHOE_Z + 0.36], 0.22, 0.05, 11, 8, 5), pipe([[0, anchorY + 0.45, SHOE_Z + 0.4], [s * 0.4, 4.2, SHOE_Z + 0.38], [s * 0.75, 3.95, SHOE_Z + 0.36]], 0.05, 8, 6), pipe([[s * 2.5, 2.85, SHOE_Z + 0.36], [s * 2.95, 2.6, SHOE_Z + 0.3], [s * 3.0, 2.58, SHOE_Z]], 0.05, 8, 6)])), { need: "Length of one spring, free.", value: 3 }, 0, 5);
  const ay = -3.75;
  f("brake_front_adjusting_screw", "steel", 4, [ink(C.steel, cyl([-1.15, ay, SHOE_Z], [-0.1, ay, SHOE_Z], 0.3, 0.3, 16), cyl([-0.1, ay, SHOE_Z], [0.75, ay, SHOE_Z], 0.2, 0.2, 14), cyl([0.6, ay, SHOE_Z], [1.15, ay, SHOE_Z], 0.27, 0.27, 16)), ink(C.cast, gear([0.1, ay, SHOE_Z], "x", 0.52, 18, 0.22, 0.14))], { need: "Overall length screwed in.", value: 3 }, 0, -6);
  f("brake_front_adjusting_screw_spring", "steel", 9, ink(0x55585a, spring([-0.7, ay + 0.75, SHOE_Z + 0.25], [0.7, ay + 0.75, SHOE_Z + 0.25], 0.22, 0.05, 11, 8, 5), ...[-1, 1].map((s) => pipe([[s * 0.7, ay + 0.75, SHOE_Z + 0.25], [s * 1.05, ay + 0.65, SHOE_Z + 0.22], [s * 1.12, ay + 0.6, SHOE_Z]], 0.05, 6, 6))), { need: "Length of the spring, free.", value: 3 }, 0, -4);
  f("brake_front_hold_down_kit", "steel", 14, [-1, 1].flatMap((s) => { const x = s * 4.2; return [ink(C.steel, cyl([x, 0.5, PLATE - 0.12], [x, 0.5, SHOE_Z + 1.0], 0.07, 0.07, 8), cyl([x, 0.5, PLATE - 0.14], [x, 0.5, PLATE - 0.06], 0.2, 0.2, 12), lathe(crisp([[0.08, 0], [0.42, 0], [0.42, 0.1], [0.08, 0.1]]), [x, 0.5, SHOE_Z + 0.85], "z", 16)), ink(0x4d6b8a, spring([x, 0.5, SHOE_Z + 0.12], [x, 0.5, SHOE_Z + 0.85], 0.3, 0.045, 5, 10, 5))]; }), { need: "Photo of the pins, springs and cups.", value: 3 });

  // Wheel cylinder, 1.125 in bore.
  const wy = 3.05;
  f("brake_front_wheel_cylinder", "iron", 1, [ink(C.cast, lathe(crisp([[0.5625, -1.05], [0.78, -1.05], [0.78, 1.05], [0.5625, 1.05], [0.5625, -1.05]]), [0, wy, SHOE_Z], "x", 26), box([0, wy, SHOE_Z - 0.85], [1.9, 1.15, 0.9], 0.2)), ink(C.steel, cyl([0.35, wy + 0.65, SHOE_Z - 0.2], [0.35, wy + 1.05, SHOE_Z - 0.5], 0.12, 0.1, 10))], { sourced: "1.125 in bore.", need: "Length of the cylinder body.", value: 3 }, 0, -2);
  f("brake_front_wheel_cylinder_kit", "rubber", 7, [ink(C.rubber, ...[-1, 1].flatMap((s) => [lathe([[0.82, 0.8], [0.86, 1.05], [0.6, 1.2], [0.62, 1.35], [0.3, 1.5], [0.16, 1.5]], [0, wy, SHOE_Z], [s, 0, 0], 24), lathe(crisp([[0, 0.3], [0.55, 0.3], [0.56, 0.12]]), [0, wy, SHOE_Z], [s, 0, 0], 22)])), ink(C.alu, ...[-1, 1].map((s) => lathe(crisp([[0, 0.32], [0.555, 0.32], [0.555, 0.95], [0.2, 0.95]]), [0, wy, SHOE_Z], [s, 0, 0], 24))), ink(C.steel, spring([-0.25, wy, SHOE_Z], [0.25, wy, SHOE_Z], 0.3, 0.035, 4, 10, 5), ...[-1, 1].map((s) => cyl([s * 0.9, wy, SHOE_Z], [s * 1.75, wy + 0.1, SHOE_Z], 0.13, 0.13, 10)))], { sourced: "Boots, cups, pistons and spring for the 1.125 in bore." }, 0, 3);
  f("brake_front_wheel_cylinder_hardware", "steel", -9, ink(C.steel, ...[-0.65, 0.65].flatMap((x) => [hex([x, wy, PLATE - 0.16], [0, 0, -1], 0.5, 0.24), ring([x, wy, PLATE - 0.12], "z", 0.16, 0.28, 0.08, 14), cyl([x, wy, PLATE - 0.1], [x, wy, PLATE + 0.6], 0.14, 0.14, 10)])), { need: "Bolt size.", value: 3 }, 0, 3);
  // Hose, 14.25 in: from the wheel cylinder to a bracket on the frame, in wheel coordinates.
  const start: P3 = [0, wy, PLATE - 0.55], end: P3 = [-6.6, 5.2, -11.2], line = hose(start, end, [-0.3, 0.5, -1], [0.1, 0, 1], 14.25);
  f("brake_front_hose", "rubber", -12, [ink(C.rubber, pipe(line, 0.24, 40, 12)), ink(C.steel, cyl(line[0], line[1], 0.31, 0.31, 14), cyl(line[11], line[12], 0.31, 0.31, 14), ball(start, 0.36, [1, 1, 0.8], 14), hex([end[0], end[1], end[2] + 0.25], [0, 0, -1], 0.7, 0.35))], { sourced: "14.25 in long." });
  f("brake_front_hose_bolt", "steel", -19, ink(C.brass, hex([0, wy, PLATE - 0.95], [0, 0, -1], 0.62, 0.3), cyl([0, wy, PLATE - 0.95], [0, wy, PLATE + 0.3], 0.19, 0.19, 14)), { need: "Thread size and length.", value: 3 }, 0, 4);
  f("brake_front_hose_gasket", "steel", -16, ink(C.copper, ring([0, wy, PLATE - 0.89], "z", 0.2, 0.38, 0.07, 20), ring([0, wy, PLATE - 0.23], "z", 0.2, 0.38, 0.07, 20)), undefined, 0, 4);
  f("brake_front_hose_clip", "steel", -15, ink(C.steel, slab([[-0.5, 0.45], [0.5, 0.45], [0.5, -0.5], [0.3, -0.5], [0.3, 0.1], ...arc(0, 0.1, 0.3, 0, Math.PI, 8), [-0.3, -0.5], [-0.5, -0.5]], "z", -0.03, 0.06).translate(end[0], end[1], end[2] + 0.12)), { need: "Photo of the bracket on the frame.", value: 3 }, -4, 4);

  // Rear: drum, with plain shapes for the shoes and plate behind it.
  const r = (name: string, finish: Finish, out: number, shapes: Geo | Geo[], about?: Info, dx = 0, dy = 0) => corner("brakes", name, finish, XR, TRACK_R, [dx, dy, out], shapes, about);
  r("brake_rear_drum", "iron", 12, [...drum(2.05), ink(C.steel, ...circle(0, 0, 2.25, 5).map(([x, y]) => cyl([x, y, 0.3], [x, y, FACE + 0.9], 0.25, 0.25, 12)), lathe([[1.45, 0.3], [1.3, 0.7], [0.7, 0.9], [0, 0.95]], [0, 0, 0], "z", 24))], { sourced: "10 in inside, wide enough for the 1.75 in rear lining.", need: "Depth and outside diameter of a drum.", value: 2 });
  r("standin_rear_shoes", "cloth", 4, [...shoe(1, 0.187, 1.75), ...shoe(-1, 0.187, 1.75)].map((g) => g.translate(0, 0, 0.1)), { sourced: "Lining 10.85 x 1.75 x 0.187 in." });
  r("standin_rear_backing_plate", "iron", -4, [ink(C.black, ring([0, 0, -2.35], "z", 1.6, 5.75, 0.1, 48), lathe(crisp([[5.75, -0.06], [5.75, 0.3], [5.85, 0.3], [5.85, -0.06]]), [0, 0, -2.35], "z", 48)), ink(C.cast, lathe(crisp([[0, -0.9], [0.68, -0.9], [0.68, 0.9], [0, 0.9]]), [0, wy, SHOE_Z + 0.1], "x", 20), box([0, wy, -1.9], [1.6, 1, 0.8], 0.15))]);
  r("brake_parking_lever_clip", "steel", 8, ink(C.steel, slab([...arc(0, 0, 0.36, deg(40), deg(320), 16), ...arc(0, 0, 0.25, deg(320), deg(40), 16)], "z", -0.03, 0.06).translate(-3.6, 2.0, SHOE_Z + 0.32)), { need: "Photo of the parking brake lever on a rear shoe.", value: 3 }, -6, 6);

  // Master cylinder on the firewall, ahead of the hanging pedals. 1.00 in bore.
  const M: P3 = [35.2, 32.5, -13.2];
  part("brakes", "brake_master_cylinder", "iron", [10, 8, 0], [
    ink(C.cast, lathe(crisp([[0.5, 0], [0.82, 0], [0.82, 6.2], [0.6, 6.5], [0, 6.5]]), M, "x", 26), box([M[0] + 3.3, M[1] + 1.65, M[2]], [4.4, 2.1, 2.9], 0.4, 3), slab([[-2.2, -0.75], [2.2, -0.75], [2.2, 0.75], [-2.2, 0.75]].map(([z, y]) => [z + M[2], y + M[1]] as P2), "x", M[0] - 0.1, 0.4, { bevel: 0.1 })),
    ink(C.steel, hex([M[0] + 3.3, M[1] + 2.7, M[2]], "y", 1.5, 0.45), cyl([M[0] + 6.5, M[1], M[2]], [M[0] + 7.1, M[1], M[2]], 0.35, 0.35, 12), ...[-1.7, 1.7].map((z) => hex([M[0] + 0.3, M[1], M[2] + z], "x", 0.6, 0.3))),
    ink(C.bakelite, cyl([M[0] + 7.1, M[1], M[2]], [M[0] + 8.0, M[1], M[2]], 0.55, 0.55, 16)),
  ], { sourced: "1.00 in bore, stop lamp switch on the cylinder.", need: "Photo of the cylinder on the firewall with a ruler beside it.", value: 1 });
  const px = M[0] + 6.6, tee: P3 = [58, 14.2, -13.2], frontEnd = (s: 1 | -1): P3 => [XF - 6.6, WHEEL_Y + 5.2, s * (TRACK_F / 2 - 11.2)];
  const t = 0.13, bend = (p: P3[], n = 40) => pipe(p, t, n, 7, true, 0.2);
  part("brakes", "brake_line_kit", "steel", [0, -10, 0], ink(C.bright,
    bend([[px, M[1] - 0.6, M[2]], [px, 27, -13.4], [44, 18, -14.2], [50, 14.6, -13.6], tee]), bend([tee, [57.5, 13.8, -15], [54, 16, -16.6], frontEnd(-1)], 24), bend([tee, [58.6, 12.2, -8], [58.6, 12.2, 8], [57, 14, 14], frontEnd(1)], 50),
    bend([tee, [52, 13.4, -14.2], [38, 11.5, -16.3], [20, 11, -18.9], [-30, 11, -18.9], [-40, 13, -17], [-44, 16.5, -12]], 70),
    bend([[XR + 0.6, WHEEL_Y + 2.9, -2], [XR + 0.4, WHEEL_Y + 1.7, -8], [XR + 0.3, WHEEL_Y + 1.6, -20], [XR, WHEEL_Y + 3.0, -TRACK_R / 2 + 3.2]], 30), bend([[XR + 0.6, WHEEL_Y + 2.9, -2], [XR + 0.4, WHEEL_Y + 1.7, 8], [XR + 0.3, WHEEL_Y + 1.6, 20], [XR, WHEEL_Y + 3.0, TRACK_R / 2 - 3.2]], 30), box(tee, [0.9, 0.7, 0.7], 0.1)),
  { sourced: "Six pieces.", need: "Photos from underneath showing where each brake line runs. The routes shown are a guess.", value: 1 });
  notModeled.brake_overhaul_kit_1954 = "A kit. The parts in it are shown one by one under their own names.";
}

export function drivetrainAndBrakes() { drivetrain(); brakes(); }
