// Drive shaft to rear axle. The transmission is in fordomatic.ts and the brakes are in brakes.ts. Sourced: drive shaft length and diameter, joint sizes.
import { move, part, solid, turn, type Geo } from "./kit";
import { brakes } from "./brakes";
import { fordomatic } from "./fordomatic";
import { FRONT_JOINT, LEAN, REAR_JOINT, WHEEL_Y, XR } from "./layout";

const DROP = Math.atan2(FRONT_JOINT[1] - REAR_JOINT[1], FRONT_JOINT[0] - REAR_JOINT[0]);

function drivetrain() {
  fordomatic();
  // Drive shaft, 53.06 in between joint centers. Built level at the rear joint, then raised to the front one.
  const tilt = (g: Geo) => move(turn(g, "z", DROP), REAR_JOINT);
  part("drivetrain", "standin_driveshaft", "steel", [0, -14, 0], tilt(solid("driveShaft")), { sourced: "2.75 in tube, 53.06 in from joint to joint." });
  part("drivetrain", "driveshaft_rear_ujoint", "steel", [-9, -22, 0], tilt(solid("uJointRear")), { sourced: "Cross type with 1 in caps and wings 3.125 in across." });
  part("drivetrain", "standin_driveshaft_front_joint", "steel", [4, -22, 0], [solid("uJointFront").translate(...FRONT_JOINT), turn(solid("slipYoke"), "z", LEAN).translate(...FRONT_JOINT)]);

  part("drivetrain", "standin_rear_axle", "chassis", [-16, 0, 0], solid("rearAxle").translate(XR, WHEEL_Y, 0), { sourced: "The lowest point clears the road by 8.1 in, as published. Spring perches under the tubes: shop manual supplement, p. 73.", need: "Photo of the axle from behind: does it have a round cover with bolts at the back?", value: 1 });
}

export function drivetrainAndBrakes() { drivetrain(); brakes(); }
