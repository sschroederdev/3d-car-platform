// Where things sit in the car, in inches. One place, so systems line up with each other.
// Sourced numbers come from Ford's 1954 specification sheet (research/factory-spec-sheet-1954.md). The rest is estimated.
export const WHEELBASE = 115.5, TRACK_F = 58.0, TRACK_R = 56.0, HEIGHT = 62.3, WIDTH = 74.2;
export const FRONT_OH = 35.1, REAR_OH = 47.6; // including bumper guards
export const XF = WHEELBASE / 2, XR = -WHEELBASE / 2;
export const X_FRONT = XF + FRONT_OH, X_REAR = XR - REAR_OH;
/** Rolling radius from 753 revolutions per mile. */
export const WHEEL_Y = (5280 * 12) / 753 / (2 * Math.PI);
/** Crankshaft center, middle main bearing. Estimated from the hood, the fan and the 53.06 in drive shaft. */
export const ENGINE = [47, 19.5, 0] as const;
/** Rear joint of the drive shaft, and the front one 53.06 in ahead of it. */
export const REAR_JOINT = [XR + 11, WHEEL_Y + 0.4, 0] as const;
/** Face of the instrument panel and front of the cabin. Estimated. */
export const DASH_X = 26, FIREWALL_X = 35;
