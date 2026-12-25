// Where the steering column lies, for the parts that hang on it.
import * as THREE from "three";
import { v3, type Geo, type P3 } from "./kit";

/** Center of the steering wheel's hub, and the middle of the worm in the steering box. */
export const WHEEL: P3 = [15, 40, -15], BOX: P3 = [48, 16.7, -12.8];
const along = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3(WHEEL).sub(v3(BOX)).normalize());
/** From the column's own frame into the car: y runs up the column from the steering box, x toward the top of the wheel, z to the car's right. */
export function onColumn(g: Geo): Geo;
export function onColumn(p: P3): P3;
export function onColumn(g: Geo | P3): Geo | P3 {
  return Array.isArray(g) ? (v3(g as unknown as P3).applyQuaternion(along).add(v3(BOX)).toArray() as unknown as P3) : (g as Geo).applyQuaternion(along).translate(...BOX);
}
