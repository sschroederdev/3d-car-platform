// Fuel lines from the tank to the pump and from the pump to the carburetor, their clips and tube nuts.
// Classic Tube sells one tank to pump line and a pump to carburetor set for the 1954 Crestline, Customline and Mainline with the 239 V8,
// without sizes. The tube size and every route here are estimated; see the notes on each part.
import * as THREE from "three";
import { INLET } from "./carburetor";
import { FRONT_PORT, SIDE_PORT } from "./fuel-pump";
import { CARB_AT, LEAN, PUMP_AT, onEngine } from "./layout";
import { C, box, cyl, hex, ink, part, pipe, ring, v3, type Geo, type P3 } from "./kit";

/** Tube center, 5/16 in outside: the size Inline Tube gives for the 1949-51 Ford car main lines. The 1954 size is not published. */
const R = 5 / 32;
/** Dull plated steel, so the fuel lines read apart from the bright brake lines. */
const TUBE = 0x7f8388;

const from = (a: readonly number[], p: P3): P3 => onEngine([a[0] + p[0], a[1] + p[1], a[2] + p[2]]);
/** Straight ahead along the engine, which leans back a little. */
const AHEAD: P3 = [Math.cos(LEAN), Math.sin(LEAN), 0];
/** Pump ports: inlet in front, outlet on the outer side. Fig. 26 (p. 52) of the shop manual supplement shows the two, fig. 1 (p. 5) the line to the carburetor leaving the outer one. */
export const PUMP_IN = from(PUMP_AT, FRONT_PORT), PUMP_OUT = from(PUMP_AT, SIDE_PORT), PORT_DIR = (s: 1 | -1): P3 => (s === 1 ? [0, 0, -1] : AHEAD);
/** Carburetor fuel inlet, at the front of its top: shop manual supplement, figs. 1 and 2, p. 5. */
export const CARB_IN = from(CARB_AT, INLET);
const off = (p: P3, d: P3, k: number): P3 => v3(p).addScaledVector(v3(d).normalize(), k).toArray() as unknown as P3;
/** Tank outlet, on the front face low on the left. Estimated. */
export const TANK_OUT: P3 = [-67.0, 13.6, -11.0];

/** Tank to pump: forward from the tank, up inside the left rail over the axle, along the inside of the rail, and up to the pump. */
export const TANK_LINE: P3[] = [
  [TANK_OUT[0] + 0.3, TANK_OUT[1], TANK_OUT[2]], [TANK_OUT[0] + 1.0, TANK_OUT[1], TANK_OUT[2]], [-65.0, 13.9, -11.7], [-63.4, 15.6, -13.9], [-61.8, 17.9, -16.6], [-59.5, 19.4, -17.9],
  [-56, 18.9, -17.75], [-52.5, 17.0, -17.2], [-50, 15.6, -17.0], [-47, 15.0, -17.1], [-44, 14.2, -17.1], [-40, 12.4, -17.1], [-36, 10.6, -17.1], [-32, 9.4, -17.1],
  [-24, 9.2, -17.1], [-10, 9.2, -17.05], [4, 9.2, -17.0], [9, 9.0, -17.0], [12, 7.45, -17.0], [20, 7.45, -16.95], [30, 7.45, -16.9], [35, 7.6, -16.4],
  [38.5, 7.75, -15.0], [41.5, 8.6, -13.8], [44, 9.6, -13.7], [45.5, 11.0, -13.2], [46.6, 11.9, -11.2], [47.6, 12.6, -9.3], [48.8, 13.6, -8.4], [50, 14.4, -8.7], ...([[5, -3.9, -9.9], [8.5, -2.3, -10.3], [11.8, -0.1, -10.2], [14.3, 2.1, -8.9]] as P3[]).map(onEngine),
  off(PUMP_IN, PORT_DIR(-1), 1.3), off(PUMP_IN, PORT_DIR(-1), 0.3),
];
/**
 * Pump to carburetor, read off the shop manual supplement, p. 5, figure 1: up close in front of the head, inside the exhaust pipe,
 * bending back over the front end of the rocker cover, then straight up to the carburetor.
 */
export const CARB_LINE: P3[] = [
  off(PUMP_OUT, PORT_DIR(1), 0.3), off(PUMP_OUT, PORT_DIR(1), 0.9), ...([
  [11.6, 4.1, -9.5], [10.9, 6.3, -8.9], [10.2, 8.8, -7.9], [9.7, 11.2, -7.3],
    [9.1, 12.9, -6.8], [8.3, 14.1, -6.0], [6.6, 15.1, -4.9], [5.4, 16.2, -3.3], [5.3, 17.1, -1.3]] as P3[]).map(onEngine), off(CARB_IN, AHEAD, 1.0), off(CARB_IN, AHEAD, 0.3),
];

/** Lay geometry built along x (tube) with +z toward the face it is fixed to, onto a point, a tube direction and the face normal. */
function place(g: Geo, at: P3, along: P3, normal: P3): Geo {
  const x = v3(along).normalize(), z = v3(normal).sub(x.clone().multiplyScalar(v3(normal).dot(x))).normalize(), y = new THREE.Vector3().crossVectors(z, x);
  return g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(...at));
}
const dirAt = (path: P3[], i: number): P3 => v3(path[Math.min(i + 1, path.length - 1)]).sub(v3(path[Math.max(i - 1, 0)])).toArray() as unknown as P3;

/** A strap clip: a loop round the tube, a flat tab against the face, one screw. Face at -0.36 on z. */
function clip(at: P3, along: P3, normal: P3): Geo[] {
  const loop = ring([0, 0, 0], "x", R + 0.01, R + 0.05, 0.4, 18);
  const tab = box([0, 0.42, -0.34], [0.4, 0.6, 0.05], 0.02), web = box([0, 0.15, -0.22], [0.4, 0.06, 0.25], 0.02), screw = hex([0, 0.52, -0.315], "z", 0.31, 0.12);
  return [place(ink(C.steel, loop, tab, web), at, along, normal), place(ink(C.bright, screw), at, along, normal)];
}

/** Inverted flare tube nut seated on a fitting end, its hex running outward along the line. */
const tubeNut = (seat: P3, outward: P3): Geo => ink(C.brass, hex(seat, outward, 7 / 16, 0.42));

export function fuelLines() {
  const pipeAlong = (p: P3[]) => pipe(p, R, p.length * 10, 10, true, 0.3);
  // Clips on the inner side of the left rail, 12 to 20 in apart, and under it where the line passes below the X member.
  const railClips = [[6, 1], [10, 1], [14, 1], [15, 1], [16, 1], [19, 2], [20, 2]].flatMap(([i, face]) => clip(TANK_LINE[i], dirAt(TANK_LINE, i), face === 1 ? [0, 0, 1] : [0, -1, 0]));
  part("fuel", "fuel_line_tank_to_pump", "steel", [0, -8, -6], ink(TUBE, pipeAlong(TANK_LINE)), {
    sourced: "One piece, from the tank to the pump, as Classic Tube sells it for the 1954 Crestline (FDF1005-OE).",
    need: "Photos from underneath of the line along the left rail, where it leaves the tank and where it meets the pump, and the outside diameter of the tube.", value: 1,
  });
  part("fuel", "fuel_line_pump_to_carburetor", "steel", [6, 6, -8], ink(TUBE, pipeAlong(CARB_LINE)), {
    sourced: "Steel line from the pump outlet to the carburetor inlet, as Classic Tube sells it for the 1954 239 V8 with the two-barrel (FDC1005-OE).",
    need: "Photo of the front left of the engine showing the line from the pump up to the carburetor.", value: 2,
  });
  part("fuel", "standin_fuel_line_clips", "steel", [0, -10, -8], railClips, { need: "How many clips hold the line to the frame, and where.", value: 3 });
  part("fuel", "standin_fuel_line_fittings", "steel", [0, -12, -8], [
    tubeNut(PUMP_IN, PORT_DIR(-1)), tubeNut(PUMP_OUT, PORT_DIR(1)), tubeNut(CARB_IN, AHEAD),
    ink(C.brass, cyl([TANK_OUT[0] - 0.3, TANK_OUT[1], TANK_OUT[2]], [TANK_OUT[0] + 0.05, TANK_OUT[1], TANK_OUT[2]], 0.34, 0.34, 14)), tubeNut([TANK_OUT[0] + 0.05, TANK_OUT[1], TANK_OUT[2]], [1, 0, 0]),
  ], { need: "Thread size of the fittings at the tank, pump and carburetor.", value: 3 });
}
