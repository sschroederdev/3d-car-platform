// SolidCraft designs for the drivetrain, rear axle, springs, steering and exhaust. See engine-parts.ts for the pattern.
import type { Design } from "./sc";

export const runningGear: Record<string, () => Design> = {};
