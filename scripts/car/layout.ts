// Where things sit in the car, in inches. One place, so systems line up with each other.
// Sourced numbers come from Ford's 1954 specification sheet (research/factory-spec-sheet-1954.md). The rest is estimated.
export const WHEELBASE = 115.5, TRACK_F = 58.0, TRACK_R = 56.0, HEIGHT = 62.3, WIDTH = 74.2;
export const FRONT_OH = 35.1, REAR_OH = 47.6; // including bumper guards
export const XF = WHEELBASE / 2, XR = -WHEELBASE / 2;
export const X_FRONT = XF + FRONT_OH, X_REAR = XR - REAR_OH;
/** Rolling radius from 753 revolutions per mile. */
export const WHEEL_Y = (5280 * 12) / 753 / (2 * Math.PI);
/**
 * Crankshaft center, middle main bearing. Measured in six photos taken under a 1954 Victoria (Sakowski Motors DSCI3768, 3773, 3805, 3806, 3825, 3826), with the
 * frame drawing of the shop manual supplement 7098-54, p. 66, as the ruler: research/fordomatic-pictures-2026-12-25.md. Good to about 1 in along the car, half that in height.
 */
export const ENGINE = [52.5, 18.2, 0] as const;
/** Base of the carburetor on the intake manifold, and the mounting face of the fuel pump on the left of the timing cover, from the crankshaft center. */
export const CARB_AT = [0.2, 13.2, 0] as const, PUMP_AT = [11.25, 1.2, -3.95] as const;
/** Middle of the radiator core, 1 in clear of the fan, and the sheet metal beside it: the front of the air deflectors, which carry the horns and the regulator. */
export const RADIATOR_X = 71.4, DEFLECTOR_X = RADIATOR_X + 2.6;
/** Rear joint of the drive shaft, and the front one 53.06 in ahead of it. */
export const REAR_JOINT = [XR + 11, WHEEL_Y + 0.4, 0] as const;
/** Height of the front joint in the same photos: the lower cap of its cross is at 13.2 in, and a cross is 3.125 in over the caps. */
export const SHAFT = 53.06, FRONT_JOINT = [REAR_JOINT[0] + Math.sqrt(SHAFT ** 2 - (14.8 - REAR_JOINT[1]) ** 2), 14.8, 0] as const;
/** Engine and transmission lean back together: the crankshaft points at the front joint. */
export const LEAN = Math.atan2(ENGINE[1] - FRONT_JOINT[1], ENGINE[0] - FRONT_JOINT[0]);
/** A point given from the crankshaft center, along and across the engine, in the car. */
export const onEngine = ([x, y, z]: readonly [number, number, number]): [number, number, number] =>
  [ENGINE[0] + x * Math.cos(LEAN) - y * Math.sin(LEAN), ENGINE[1] + x * Math.sin(LEAN) + y * Math.cos(LEAN), ENGINE[2] + z];
/** Face of the instrument panel and front of the cabin. Estimated. */
export const DASH_X = 26, FIREWALL_X = 35;
/**
 * Front wheel alignment, the middle of Ford's ranges (shop manual supplement 7098-54, p. 72 and p. 151): camber 1/4 to 1 1/4 degree,
 * caster 0 to 1 degree, toe-in 1/16 to 1/8 in. Camber tips the top of the wheel out, caster leans the steering axis back at the top.
 */
export const CAMBER = 0.75, CASTER = 0.5, TOE_IN = 3 / 32;
/** Static loaded radius: 13.4 in on the 7.10-15 tires of a Victoria with automatic, 13.10 on 6.70-15 (p. 151). WHEEL_Y is between. */
export const LOADED_RADIUS = { victoriaAutomatic: 13.4, passenger: 13.1 } as const;
/** Top of the bracket the front engine mounts stand on. */
export const MOUNT_Y = onEngine([19, -5.65, 0])[1];
/** Rear end of the brake master cylinder, just behind the firewall, and its length to the front end: 7.6 in of it stands ahead of the firewall (shop manual supplement, p. 110 fig. 6). */
export const MASTER = [35.2, 32.5, -13.2] as const, MASTER_LENGTH = 8.35;
