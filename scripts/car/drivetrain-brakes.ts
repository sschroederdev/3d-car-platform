// Clutch to rear axle. Sourced: clutch facings, flywheel teeth, drive shaft length and diameter, joint sizes. The brakes are in brakes.ts.
import { C, beam, circle, crisp, cyl, deg, gear, ink, lathe, move, notModeled, part, ring, rod, solid, spring, turn, type Geo, type P3 } from "./kit";
import { brakes } from "./brakes";
import { bolt } from "./fasteners";
import { ENGINE, REAR_JOINT, WHEEL_Y, XR } from "./layout";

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

export function drivetrainAndBrakes() { drivetrain(); brakes(); }
