// Clutch to rear axle, and the brakes. Sourced: clutch facings, flywheel teeth, drive shaft length and diameter, joint sizes,
// 10 in drums, lining length, width and thickness, cylinder bores, hose length, 4.5 in bolt circle, spindle bearing bores.
import { C, arc, ball, beam, bothSides, box, circle, crisp, cyl, deg, fuse, gear, hex, hose, ink, lathe, mirror, move, notModeled, part, pipe, ring, rod, rrect, slab, solid, spring, turn, type Finish, type Geo, type Info, type P3 } from "./kit";
import { bolt } from "./fasteners";
import { ENGINE, REAR_JOINT, TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";
import { BRAKE, BRAKE_TILT } from "./solidcraft/running-gear-parts";
import { MOUNT } from "./solidcraft/wheel-parts";
import { aligned } from "./wheels";

const CY = ENGINE[1], SHAFT = 53.06;
const DROP = Math.atan2(CY - REAR_JOINT[1], Math.sqrt(SHAFT ** 2 - (CY - REAR_JOINT[1]) ** 2));
const FRONT_JOINT: P3 = [REAR_JOINT[0] + SHAFT * Math.cos(DROP), CY, 0];

function drivetrain() {
  const x0 = ENGINE[0] - 10.75; // crank flange
  part("drivetrain", "standin_flywheel", "steel", [22, 0, 0], [
    ink(C.cast, lathe(crisp([[0.7, 0], [6.9, 0], [6.9, -0.85], [5.4, -0.95], [2.15, -0.95], [2.15, -0.5], [0.7, -0.5]]), [x0, CY, 0], "x", 48)), ink(C.steel, gear([x0 - 0.42, CY, 0], "x", 7.12, 146, 0.375, 0.17, 6.85)),
  ], { sourced: "146 teeth with a 3/8 in face." });
  part("engine", "engine_flywheel_bolt_239", "steel", [15, 0, 0], circle(0, 0, 1.45, 6).map(([z, y]) => bolt([x0 - 0.5, CY + y, z], [-1, 0, 0], "7/16", 1)), { sourced: "7/16-20, 1 in long, as sold for the flywheels of these engines.", need: "Circle the bolts sit on. Six of them is an estimate.", value: 3 });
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
  part("drivetrain", "standin_bell_housing", "iron", [-14, 0, 0], solid("clutchHousing").translate(x0, CY, 0), { need: "Photo of the clutch housing from below and from the left.", value: 3 });
  const tx = x0 - 7.7;
  part("drivetrain", "standin_transmission", "iron", [-26, 0, 0], solid("transmission").translate(tx, CY, 0), { sourced: "Rear engine mount on the transmission, over the tubular crossmember of the frame: shop manual supplement, p. 64. Its length follows from the 53.06 in drive shaft.", need: "Which transmission is in the car, and a photo of it from the left and from below.", value: 1 });

  // Drive shaft, 53.06 in between joint centers. Built level at the rear joint, then raised to the transmission.
  const tilt = (g: Geo) => move(turn(g, "z", DROP), REAR_JOINT);
  part("drivetrain", "standin_driveshaft", "steel", [0, -14, 0], tilt(solid("driveShaft")), { sourced: "2.75 in tube, 53.06 in from joint to joint." });
  part("drivetrain", "driveshaft_rear_ujoint", "steel", [-9, -22, 0], tilt(solid("uJointRear")), { sourced: "Cross type with 1 in caps and wings 3.125 in across." });
  part("drivetrain", "standin_driveshaft_front_joint", "steel", [4, -22, 0], [solid("uJointFront").translate(...FRONT_JOINT), solid("slipYoke").translate(...FRONT_JOINT)]);

  part("drivetrain", "standin_rear_axle", "chassis", [-16, 0, 0], solid("rearAxle").translate(XR, WHEEL_Y, 0), { sourced: "The lowest point clears the road by 8.1 in, as published. Spring perches under the tubes: shop manual supplement, p. 73.", need: "Photo of the axle from behind: does it have a round cover with bolts at the back?", value: 1 });
  notModeled.clutch_disc_six = "Fits the 223 six. The model shows the V8, which has a 10 in disc.";
}

/** Shapes drawn around the right wheel center, +z pointing away from the car. */
const corner = (name: string, finish: Finish, x: number, track: number, out: P3, shapes: Geo | Geo[], about?: Info) => {
  const g = fuse([shapes].flat()).translate(x, WHEEL_Y, track / 2);
  bothSides("brakes", name, finish, out, x === XF ? aligned(g) : g, about); // the front brakes sit on the spindle, so they take its camber and toe
};

function brakes() {
  const f = (name: string, finish: Finish, out: number, shapes: Geo | Geo[], about?: Info, dx = 0, dy = 0) => corner(name, finish, XF, TRACK_F, [dx, dy, out], shapes, about);
  const FACE = MOUNT + 0.05, IN = MOUNT - 0.4, SHOE_Z = -1.25, PLATE = -2.75; // hub face, shoe center and backing plate, measured from the wheel center plane. The drums were drawn with their outer face 0.4 in out; IN moves it to the face of the wheel

  f("brake_front_drum", "iron", 25, solid("drumFront").translate(0, 0, IN), { sourced: "10 in inside, steel disc with a cast iron drum, wide enough for the 2.25 in lining.", need: "Depth and outside diameter of a drum.", value: 2 });
  f("brake_front_hub", "steel", 18, solid("frontHub"), { sourced: "Five 1/2 in studs on a 4.5 in circle.", need: "Overall length of the hub.", value: 3 });
  // Tapered roller bearings, one mesh: inner and outer cone, rollers and cup.
  const bearing = (bore: number, od: number, w: number, z: number, s: 1 | -1) => {
    const m = (bore + od) / 4;
    const place = (g: Geo) => (s === 1 ? g : turn(g, "y", Math.PI)).translate(0, 0, z);
    return [ink(C.bright, place(lathe(crisp([[bore / 2, -w / 2], [m - 0.02, -w / 2], [m - 0.12, w / 2], [bore / 2, w / 2], [bore / 2, -w / 2]]), [0, 0, 0], "z", 30))),
      ink(C.steel, ...Array.from({ length: 16 }, (_, i) => place(turn(cyl([m + 0.12, 0, -w * 0.36], [m + 0.01, 0, w * 0.36], 0.11, 0.095, 8), "z", (i / 16) * Math.PI * 2)))),
      ink(C.alu, place(lathe(crisp([[m + 0.23, -w * 0.4], [od / 2, -w * 0.4], [od / 2, w * 0.4], [m + 0.11, w * 0.4], [m + 0.23, -w * 0.4]]), [0, 0, 0], "z", 30)))];
  };
  f("brake_front_wheel_bearings", "steel", 13, [...bearing(1.2495, 2.45, 0.7, -2.1, -1), ...bearing(0.7495, 1.75, 0.6, 1.45, 1)], { sourced: "Spindle fits: 1.2495 in inner bearing, 0.7495 in outer bearing.", need: "Numbers stamped on the bearings, which give their outside sizes.", value: 2 });

  f("brake_front_backing_plate", "chassis", -5, solid("brakePlateFront"), { sourced: "Four bolts in a square, with the shoes leaning 12.5 degrees off it: photo in the shop manual supplement, p. 99.", need: "Outside diameter of the plate and a photo of its back.", value: 2 });
  // The plate is held to the spindle by two upper and two lower nuts, torqued differently (p. 152). Their sizes are not printed.
  const plateNuts = (angles: number[]) => ink(C.steel, ...angles.map((a) => hex([2.2 * Math.cos(deg(a)), 2.2 * Math.sin(deg(a)), PLATE - 0.48], [0, 0, -1], 0.6, 0.25)));
  f("brake_backing_plate_upper_nut", "steel", -8, plateNuts([45, 135]), { sourced: "Two upper nuts, spindle to backing plate, 28-43 lb-ft: shop manual supplement, p. 152.", need: "Thread size of the upper bolts.", value: 3 }, 0, 4);
  f("brake_backing_plate_lower_nut", "steel", -8, plateNuts([225, 315]), { sourced: "Two lower nuts, spindle to backing plate, 70 lb-ft at least: shop manual supplement, p. 152.", need: "Thread size of the lower bolts.", value: 3 }, 0, -4);
  f("brake_front_baffle_gasket", "felt", -9, ink(C.gasket, slab(circle(0, 0, 2.6, 36), "z", PLATE - 0.4, 0.06, { holes: [circle(0, 0, 1.6, 28), ...[45, 135, 225, 315].map((a) => circle(2.2 * Math.cos(deg(a)), 2.2 * Math.sin(deg(a)), 0.22, 12))] })), { need: "Trace of the old gasket on paper.", value: 3 });
  /** Drawn upright, then leaned with the whole brake. */
  const t = deg(BRAKE_TILT), lean = (g: Geo) => turn(g, "z", t), on = (x: number, y: number, z: number): P3 => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z];
  const front = (gs: Geo[]) => gs.map(lean);
  /** Front to back twin of a shape. */
  const swap = (g: Geo) => turn(mirror(g), "y", Math.PI);
  f("brake_front_adjusting_hole_cover", "rubber", -8, front([ink(C.rubber, slab(rrect(1.15, 0.65, 0.28, 4, 0, -4.52), "z", PLATE - 0.32, 0.1), slab(rrect(0.86, 0.36, 0.16, 4, 0, -4.52), "z", PLATE - 0.24, 0.22))]), { need: "Size of the slot in the backing plate.", value: 3 }, 0, -4);

  const AY = BRAKE.anchor, anchor = () => [ink(C.steel, lathe(crisp([[0, PLATE - 0.45], [0.31, PLATE - 0.45], [0.31, SHOE_Z + 0.35], [0.26, SHOE_Z + 0.4], [0, SHOE_Z + 0.4]]), [0, AY, 0], "z", 28), hex([0, AY, PLATE - 0.34], [0, 0, -1], 0.95, 0.45)), ink(C.alu, slab(rrect(1.5, 1.0, 0.4, 5, 0, AY - 0.05), "z", SHOE_Z + 0.14, 0.09, { holes: [circle(0, AY, 0.3, 22)] }))];
  f("brake_front_anchor_pin", "steel", 2, front(anchor()), { sourced: "One per wheel, at the top, with a guide plate over the ends of the shoes: shop manual supplement, p. 99.", need: "Diameter of the pin.", value: 3 }, 0, 5);
  const lining = (t: string) => `Lining 10.84 x 2 1/4 x ${t} in, for a 10 in drum: shop manual supplement, p. 151. Shape of the shoe from the photo on p. 99.`;
  f("brake_front_shoe_primary", "chassis", 5, front([solid("shoePrimary")]), { sourced: lining("3/16"), need: "Photo of the assembled brake with the drum off.", value: 1 }, 9);
  f("brake_front_shoe_secondary", "chassis", 5, front([swap(solid("shoeSecondary"))]), { sourced: lining("15/64") }, -9);
  // Return springs, hooked over the anchor pin and into each shoe.
  const [hx, hy] = BRAKE.hook, wire = (p: P3[], n = 10) => pipe(p, 0.055, n, 8);
  const returns = (z: number) => [-1, 1].flatMap((s) => [spring([s * 2.0, 3.62, z], [s * 4.0, 2.58, z], 0.24, 0.052, 13, 12, 6), wire([[s * -0.28, AY - 0.05, z], [s * -0.12, AY + 0.34, z], [s * 0.28, AY + 0.28, z], [s * 0.8, 4.32, z], [s * 1.75, 3.9, z], [s * 2.0, 3.82, z]], 24), wire([[s * 4.0, 2.4, z], [s * 4.15, 2.45, z], [s * (hx - 0.12), hy - 0.05, z - 0.1], [s * (hx - 0.12), hy - 0.05, SHOE_Z - 0.15]], 14)]);
  f("brake_front_retracting_spring", "steel", 11, front([ink(0x4d6b8a, ...returns(SHOE_Z + 0.42))]), { sourced: "One from the anchor pin to each shoe: shop manual supplement, p. 99.", need: "Length of one spring, free.", value: 3 }, 0, 5);
  f("brake_front_adjusting_screw", "steel", 4, front([solid("brakeAdjuster")]), { sourced: "At the bottom, its star wheel toward the front shoe: shop manual supplement, p. 99.", need: "Overall length screwed in.", value: 3 }, 0, -6);
  const [lx, ly] = BRAKE.low, low = (z: number) => [spring([-1.15, -3.82, z], [1.15, -3.82, z], 0.2, 0.05, 16, 12, 6), ...[-1, 1].map((s) => wire([[s * 1.15, -3.64, z], [s * 1.35, -3.75, z], [s * lx, ly, z - 0.08], [s * lx, ly, SHOE_Z - 0.15]], 14))];
  f("brake_front_adjusting_screw_spring", "steel", 9, front([ink(0x55585a, ...low(SHOE_Z + 0.3))]), { sourced: "Above the adjusting screw, hooked into both shoes: shop manual supplement, p. 99.", need: "Length of the spring, free.", value: 3 }, 0, -4);
  const holds = () => [-1, 1].flatMap((s) => [solid("brakeHoldDown").translate(s * (BRAKE.hold[0] - 0.15), BRAKE.hold[1], SHOE_Z), ink(0x4d6b8a, spring([s * (BRAKE.hold[0] - 0.15), BRAKE.hold[1], SHOE_Z + 0.2], [s * (BRAKE.hold[0] - 0.15), BRAKE.hold[1], SHOE_Z + 0.7], 0.27, 0.04, 4.5, 14, 6))]);
  f("brake_front_hold_down_kit", "steel", 14, front(holds()), { need: "Photo of the pins, springs and cups.", value: 3 });
  // Eccentric that sets the rear shoe, and the spring that keeps the shoe on it.
  const [ex, ey] = BRAKE.eccentric, [ax, ay] = BRAKE.adjust;
  f("standin_brake_front_eccentric", "steel", 3, front([
    ink(C.steel, cyl([ex + 0.25, ey, PLATE - 0.5], [ex + 0.25, ey, SHOE_Z + 0.15], 0.16, 0.16, 16), slab(circle(ex + 0.18, ey, 0.34, 28), "z", SHOE_Z - 0.15, 0.3), hex([ex + 0.25, ey, PLATE - 0.4], [0, 0, -1], 0.62, 0.3)),
    ink(0x55585a, spring([-2.05, 0.3, SHOE_Z + 0.2], [-3.3, 0.5, SHOE_Z + 0.2], 0.13, 0.035, 12, 12, 6), wire([[-3.3, 0.38, SHOE_Z + 0.2], [-4.2, 0.62, SHOE_Z + 0.2], [ax + 0.17, ay + 0.06, SHOE_Z + 0.14], [ax + 0.17, ay + 0.06, SHOE_Z - 0.15]], 16), wire([[-2.05, 0.42, SHOE_Z + 0.2], [-1.95, 0.3, SHOE_Z], [-1.95, 0.3, PLATE - 0.3]], 12)),
  ]), { sourced: "Eccentric and adjusting spring on the rear shoe: shop manual supplement, p. 99." }, -4);

  // Wheel cylinder, 1.125 in bore.
  const wy = BRAKE.cylinder, rise = (g: Geo) => lean(g.translate(0, wy - 3.05, 0)), WY = 3.05; // these shapes were drawn at 3.05
  f("brake_front_wheel_cylinder", "iron", 1, lean(solid("wheelCylinder").translate(0, wy, SHOE_Z)), { sourced: "1.125 in bore.", need: "Length of the cylinder body.", value: 3 }, 0, -2);
  f("brake_front_wheel_cylinder_kit", "rubber", 7, [ink(C.rubber, ...[-1, 1].flatMap((s) => [lathe([[0.82, 0.8], [0.86, 1.05], [0.6, 1.2], [0.62, 1.35], [0.3, 1.5], [0.16, 1.5]], [0, WY, SHOE_Z], [s, 0, 0], 32), lathe(crisp([[0, 0.3], [0.55, 0.3], [0.56, 0.12]]), [0, WY, SHOE_Z], [s, 0, 0], 28)])), ink(C.alu, ...[-1, 1].map((s) => lathe(crisp([[0, 0.32], [0.555, 0.32], [0.555, 0.95], [0.2, 0.95]]), [0, WY, SHOE_Z], [s, 0, 0], 28))), ink(C.steel, spring([-0.25, WY, SHOE_Z], [0.25, WY, SHOE_Z], 0.3, 0.035, 4, 12, 6), ...[-1, 1].map((s) => cyl([s * 0.9, WY, SHOE_Z], [s * 2.3, WY + 0.12, SHOE_Z], 0.14, 0.14, 12)))].map(rise), { sourced: "Boots, cups, pistons and spring for the 1.125 in bore." }, 0, 3);
  f("brake_front_wheel_cylinder_hardware", "steel", -9, rise(ink(C.steel, ...[-0.65, 0.65].flatMap((x) => [hex([x, WY, PLATE - 0.24], [0, 0, -1], 0.5, 0.24), ring([x, WY, PLATE - 0.2], "z", 0.16, 0.28, 0.08, 18), cyl([x, WY, PLATE - 0.16], [x, WY, PLATE + 0.6], 0.14, 0.14, 12)]))), { need: "Bolt size.", value: 3 }, 0, 3);
  // Hose, 14.25 in: from the wheel cylinder to a bracket on the frame, in wheel coordinates.
  const HZ = -10.55, [bx, by] = on(0, wy, 0), start: P3 = [bx, by, PLATE - 0.6], end: P3 = [-6.6, 5.2, HZ], line = hose(start, end, [-0.3, 0.5, -1], [0.1, 0, 1], 14.25);
  f("brake_front_hose", "rubber", -12, [ink(C.rubber, pipe(line, 0.24, 60, 16)), ink(C.steel, cyl(line[0], line[1], 0.31, 0.31, 18), cyl(line[11], line[12], 0.31, 0.31, 18), ball(start, 0.36, [1, 1, 0.8], 18), hex([end[0], end[1], end[2] + 0.25], [0, 0, -1], 0.7, 0.35))], { sourced: "14.25 in long." });
  f("brake_front_hose_bolt", "steel", -19, ink(C.brass, hex([bx, by, PLATE - 1.0], [0, 0, -1], 0.62, 0.3), cyl([bx, by, PLATE - 1.0], [bx, by, PLATE + 0.3], 0.19, 0.19, 18)), { need: "Thread size and length.", value: 3 }, 0, 4);
  f("brake_front_hose_gasket", "steel", -16, ink(C.copper, ring([bx, by, PLATE - 0.94], "z", 0.2, 0.38, 0.07, 24), ring([bx, by, PLATE - 0.26], "z", 0.2, 0.38, 0.07, 24)), undefined, 0, 4);
  f("brake_front_hose_clip", "steel", -15, ink(C.steel, slab([[-0.5, 0.45], [0.5, 0.45], [0.5, -0.5], [0.3, -0.5], [0.3, 0.1], ...arc(0, 0.1, 0.3, 0, Math.PI, 8), [-0.3, -0.5], [-0.5, -0.5]], "z", -0.03, 0.06).translate(end[0], end[1], end[2] + 0.12)), { need: "Photo of the bracket on the frame.", value: 3 }, -4, 4);

  // Rear brake: the same layout with narrower shoes, a 7/8 in cylinder and the parking brake lever on the rear shoe.
  const r = (name: string, finish: Finish, out: number, shapes: Geo | Geo[], about?: Info, dx = 0, dy = 0) => corner(name, finish, XR, TRACK_R, [dx, dy, out], shapes, about);
  r("brake_rear_drum", "iron", 12, [solid("drumRear").translate(0, 0, IN), ink(C.steel, ...circle(0, 0, 2.25, 5).map(([x, y]) => lathe(crisp([[0, -0.3], [0.25, -0.3], [0.25, FACE + 0.85], [0.19, FACE + 0.93], [0, FACE + 0.93]]), [x, y, 0], "z", 16)), lathe(crisp([[1.45, FACE - 0.2], [1.45, FACE + 0.15], [1.3, FACE + 0.35], [0.7, FACE + 0.45], [0, FACE + 0.48]]), [0, 0, 0], "z", 32))], { sourced: "10 in inside, wide enough for the 1.75 in rear lining.", need: "Depth and outside diameter of a drum.", value: 2 });
  r("standin_rear_shoes", "chassis", 4, [solid("shoeRear"), swap(solid("shoeRearLever"))], { sourced: "Lining 10.84 x 1 3/4 x 3/16 in: shop manual supplement, p. 151." });
  r("standin_rear_backing_plate", "chassis", -4, [solid("brakePlateRear"), ink(C.steel, ...[45, 135, 225, 315].map((a) => hex([2.2 * Math.cos(deg(a)), 2.2 * Math.sin(deg(a)), PLATE - 0.3], "z", 0.6, 0.25)))]);
  r("brake_rear_wheel_cylinder", "iron", 6, solid("rearCylinder").translate(0, wy, SHOE_Z), { sourced: "7/8 in bore: shop manual supplement, p. 151.", need: "Length of the cylinder body.", value: 3 }, 0, -2);
  r("standin_rear_brake_hardware", "steel", 9, [...anchor(), solid("brakeAdjuster"), ...holds(), ink(0x4d6b8a, ...returns(SHOE_Z + 0.42)), ink(0x55585a, ...low(SHOE_Z + 0.3)),
    ink(C.steel, slab([[-3.5, 1.75], [-3.1, 1.95], [3.1, 1.95], [3.5, 1.75], [3.5, 1.55], [3.0, 1.45], [-3.0, 1.45], [-3.5, 1.55]], "z", SHOE_Z - 0.32, 0.14))], { sourced: "Follows the front brake.", need: "Photo of a rear brake with the drum off.", value: 1 });
  r("brake_parking_lever_clip", "steel", 8, ink(C.steel, slab([...arc(0, 0, 0.3, deg(40), deg(320), 20), ...arc(0, 0, 0.17, deg(320), deg(40), 20)], "z", -0.03, 0.06).translate(-3.2, 3.68, SHOE_Z + 0.16)), { need: "Photo of the parking brake lever on a rear shoe.", value: 3 }, -6, 6);
  bothSides("brakes", "standin_parking_brake_cable", "rubber", [0, -10, 10], [ink(C.black, pipe([[XR + 2.45, 11.25, 25.2], [XR + 3.6, 11.3, 24.3], [XR + 6.5, 11.4, 23.5], [XR + 13, 11.2, 23.2], [XR + 19.5, 10.5, 22.6], [XR + 23.4, 10.3, 22.1]], 0.2, 50, 12)), ink(C.steel, cyl([XR + 2.3, 11.25, 25.35], [XR + 2.75, 11.25, 24.9], 0.3, 0.3, 14))], { need: "Photo from below of the route of the parking brake cables. The route shown is a guess.", value: 2 });

  // Master cylinder on the firewall, ahead of the hanging pedals. 1.00 in bore.
  const M: P3 = [35.2, 32.5, -13.2];
  part("brakes", "brake_master_cylinder", "iron", [10, 8, 0], [
    solid("masterCylinder").translate(...M), ink(C.steel, cyl([M[0] + 6.4, M[1], M[2]], [M[0] + 7.1, M[1], M[2]], 0.35, 0.35, 12)),
    ink(C.bakelite, cyl([M[0] + 7.1, M[1], M[2]], [M[0] + 8.0, M[1], M[2]], 0.55, 0.55, 16)),
  ], { sourced: "1.00 in bore, stop lamp switch on the cylinder.", need: "Photo of the cylinder on the firewall with a ruler beside it.", value: 1 });
  // Lines: from the master cylinder to a tee on the left rail, along the second crossmember to the right wheel, and inside the left rail to the rear axle.
  const px = M[0] + 5.4, tee: P3 = [42.5, 13.2, -14.3], tube = (p: P3[], n = 40) => pipe(p, 0.125, n, 10, true, 0.2);
  const climb = (s: 1 | -1): P3[] => [[49.9, 14.6, s * 14.4], [49.9, 19.3, s * 14.9], [50.4, 19.65, s * 16.2], [50.9, 19.4, s * 17.8], [XF - 6.6, WHEEL_Y + 5.2, s * (TRACK_F / 2 + HZ - 0.2)]];
  const ax0 = XR + 1.1, top = WHEEL_Y + 1.63, along = (s: 1 | -1): P3[] => [[XR + 0.5, top + 0.6, s * 8.2], [XR + 0.3, top, s * 11], [XR + 0.3, top, s * 17.5], [XR + 0.3, top + 0.55, s * 19.2], [XR + 0.3, top + 0.55, s * 22.8], [XR + 0.2, WHEEL_Y + wy, s * 24.2], [XR, WHEEL_Y + wy, s * (TRACK_R / 2 + PLATE)]];
  part("brakes", "brake_line_kit", "steel", [0, -10, 0], ink(C.bright,
    tube([[px, M[1] - 1.4, M[2]], [px, 27, -13.5], [41.8, 20, -14.2], [42.5, 16, -14.4], tee], 50), tube([tee, [45.5, 13.8, -14.4], ...climb(-1)], 60),
    tube([tee, [46, 12.6, -13.6], [49.9, 11.9, -9.8], [49.9, 8.9, -5.6], [49.9, 8.9, 5.6], [49.9, 11.9, 9.8], ...climb(1)], 110),
    tube([tee, [38, 11.8, -14.5], [20, 11.72, -16.4], [10, 11.72, -17.05], [-25, 11.72, -17.3], [-31, 12.4, -17.25], [-40, 16.6, -17.2], [-45.6, 18.6, -16.6], [-46.9, 20.2, -12.5], [-48, 20.95, -6], [-51.3, 20.95, -4]], 120),
    tube([[ax0, 16.8, -4], ...along(-1)], 60), tube([[ax0 + 0.1, 17, -2.8], [ax0 + 0.2, 18.45, -0.6], [ax0 + 0.2, 18.45, 0.8], [ax0, 17.4, 3.6], ...along(1)], 90), box(tee, [0.9, 0.7, 0.6], 0.1), box([-51.3, 20.95, -4], [0.6, 0.6, 0.6], 0.1)),
  { sourced: "Six pieces.", need: "Photos from underneath showing where each brake line runs. The routes shown are a guess.", value: 1 });
  part("brakes", "standin_brake_hose_rear", "rubber", [-4, 8, 0], [ink(C.rubber, pipe([[-51.5, 20.95, -4], [-53.4, 20.9, -4], [-55.6, 19.6, -3.6], [ax0, 17.2, -3.4]], 0.24, 30, 14)), ink(C.steel, cyl([-51.5, 20.95, -4], [-52.3, 20.95, -4], 0.32, 0.32, 14), cyl([ax0 + 0.02, 17.2, -3.4], [ax0 + 0.15, 18, -3.45], 0.32, 0.32, 14))], { need: "Length of the hose between the frame and the axle.", value: 3 });
  notModeled.brake_overhaul_kit_1954 = "A kit. The parts in it are shown one by one under their own names.";
}

export function drivetrainAndBrakes() { drivetrain(); brakes(); }
