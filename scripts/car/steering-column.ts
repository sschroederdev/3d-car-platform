// Where the steering column lies, for the parts that hang on it.
import * as THREE from "three";
import { v3, type Geo, type P3 } from "./kit";
import { STEER } from "./solidcraft/running-gear-parts";

/**
 * Pivot of the idler arm and the ball at its end, measured in two photos taken under a 1954 Victoria (Sakowski Motors DSCI3825 and 3826, cameras fitted
 * to the frame, see research/steering-pictures-2026-12-25.md). That car has power steering, which keeps the same box, arms and frame brackets.
 */
export const IDLER_PIVOT: P3 = [42.4, 10.4, 13.1], IDLER_BALL: P3 = [49.4, 9.8, 13.4];
/** Ball of the steering arm: the idler arm's mirror. Ford's 9 in from it to the left tie rod stud (p. 97) agrees with the tie rod studs in the same photos. */
export const ARM_BALL: P3 = [IDLER_BALL[0], IDLER_BALL[1], -IDLER_BALL[2]];
/** Inner ball of the right tie rod (spindle connecting rod), in the same photos: (49.0, 9.5, -4.2) on the left and (49.3, 9.4, 3.9) on the right, averaged. The photos see the joint from below, where the stud enters the rod; the ball hangs 1 in under that, as the joint is drawn. */
export const TIE_INNER: P3 = [49.15, 8.45, 4.05];
/** Center of the steering wheel's hub. */
export const WHEEL: P3 = [15, 40, -15];
/** How far in from the car's middle the worm sits: its foot then meets the inside of the left rail (14.8 in out at the box). Not measured. */
const WORM_Z = -12.8;
/** Middle of the worm in the steering box, placed so the lower end of the sector shaft is as far back and as low as the idler arm's pivot. */
export const BOX: P3 = (() => {
  const box = v3([48, 16.7, WORM_Z]);
  for (let i = 0; i < 12; i++) {
    const end = box.clone().add(sectorEnd(box));
    box.x += IDLER_PIVOT[0] - end.x; box.y += IDLER_PIVOT[1] - end.y;
  }
  return box.toArray() as unknown as P3;
})();
/** Lower end of the sector shaft, where the steering arm sits, from the middle of the worm. As drawn in suspension-steering.ts. */
function sectorEnd(box: THREE.Vector3) {
  const dir = v3(WHEEL).sub(box).normalize(), down = new THREE.Vector3(0, 0, 1).cross(dir).normalize();
  if (down.y > 0) down.negate();
  const X = down.clone().negate(), Z = X.clone().cross(dir);
  return X.multiplyScalar(STEER.end - 0.15).addScaledVector(Z, STEER.sector);
}
export const ARM_PIVOT: P3 = v3(BOX).add(sectorEnd(v3(BOX))).toArray() as unknown as P3;
const along = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(WHEEL).sub(v3(BOX)).normalize());
/** From the column's own frame into the car: y runs up the column from the steering box, x toward the top of the wheel, z to the car's right. */
export function onColumn(g: Geo): Geo;
export function onColumn(p: P3): P3;
export function onColumn(g: Geo | P3): Geo | P3 {
  return Array.isArray(g) ? (v3(g as unknown as P3).applyQuaternion(along).add(v3(BOX)).toArray() as unknown as P3) : (g as Geo).applyQuaternion(along).translate(...BOX);
}
