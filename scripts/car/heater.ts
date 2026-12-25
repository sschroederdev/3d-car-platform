// Fresh air heater under the hood. Shapes and places come from pictures only, see research/heater-cooling-pictures-2026-12-25.md:
// figure 2 on page 113 of the shop manual supplement 7098-54, and photos of two 1954 Victorias. The blower lies across the car behind the
// battery, its motor toward the engine. Air comes in from the fender and goes back into a flat box on the firewall.
import { C, box, crisp, cyl, deg, hex, ink, lathe, notModeled, part, ring, slab, turn, type P2, type P3 } from "./kit";

const s = "cooling", INBOARD: P3 = [0, 0, -1];
/** Where the two halves of the drum meet, on its axis. */
const DRUM: P3 = [51.35, 35.6, 20.9];
/** How far along the axis from the seam, toward the engine. */
const at = (d: number): P3 => [DRUM[0], DRUM[1], DRUM[2] - d];
const FACE = 3.0; // the motor bolts on here
const PHOTO = "Photos of two 1954 Victorias", FIG = "shop manual supplement, p. 113, figure 2";

export function heater() {
  part(s, "heater_blower_assembly", "enamel", [0, 14, 12], [
    ink(C.black,
      lathe([[2.55, -1.75], [3.9, -1.75], [4.2, -1.6], [4.35, -1.3], [4.35, -0.12], [4.6, -0.1], [4.6, 0.1], [4.35, 0.12], [4.35, 2.3], [4.2, 2.75], [3.8, 3.0], [3.2, 3.0], [3.1, 2.9], [1.75, 2.9]], at(0), INBOARD, 48),
      box([DRUM[0] - 3.3, 33.2, DRUM[2] - 0.65], [2.2, 3.9, 4.0], 0.15)), // outlet, low at the back of the drum
  ], { sourced: `Across the car behind the battery, motor toward the engine, outlet low at the back: ${FIG}. ${PHOTO} show the same. Sizes are read off the photos, to about an inch.`, need: "Diameter and width of the blower housing, and its distance from the battery and the firewall.", value: 2 });

  // Motor: a can with an open end toward the engine. Its fan is inside the housing, where no picture shows it.
  const end = FACE + 4.3;
  part(s, "heater_blower_motor_fan", "enamel", [0, 14, 2], [
    ink(C.black, lathe(crisp([[0, FACE - 0.06], [2.95, FACE - 0.06], [2.95, FACE + 0.04], [1.65, FACE + 0.04], [1.65, FACE + 2.0], [1.68, FACE + 2.0], [1.68, FACE + 2.1], [1.65, FACE + 2.1], [1.65, end - 0.2]]), at(0), INBOARD, 36), lathe([[1.65, end - 0.2], [1.5, end], [0.55, end], [0.5, end + 0.2], [0.2, end + 0.26], [0, end + 0.26]], at(0), INBOARD, 30)),
    ink(0x050506, ...Array.from({ length: 8 }, (_, i) => turn(cyl([DRUM[0], DRUM[1] + 1.05, at(end - 0.05)[2]], [DRUM[0], DRUM[1] + 1.05, at(end + 0.012)[2]], 0.24, 0.24, 14), "z", deg(i * 45), at(0)))), // openings around the shaft
    ink(C.steel, ...[22.5, 202.5].map((a) => turn(hex([DRUM[0], DRUM[1] + 1.05, at(end)[2]], INBOARD, 0.34, 0.14), "z", deg(a), at(0)))),
  ], { sourced: `The motor, with openings around the end of its shaft: ${FIG}. The fan inside the housing is not drawn.`, need: "Photo of the blower with its motor and fan pulled out, and the length and diameter of the motor.", value: 3 });
  part(s, "heater_blower_motor_screw", "steel", [0, 14, -4], ink(C.steel, ...[45, 135, 225, 315].flatMap((a) => {
    const p: P3 = [DRUM[0] + 2.45 * Math.cos(deg(a)), DRUM[1] + 2.45 * Math.sin(deg(a)), at(FACE + 0.04)[2]];
    return [ring([p[0], p[1], p[2] - 0.02], "z", 0.1, 0.25, 0.04, 14), hex([p[0], p[1], p[2] - 0.04], INBOARD, 0.34, 0.14)];
  })), { sourced: `Four, around the motor: ${FIG} and the text beside it.`, need: "Size of one screw.", value: 3 });
  // The key turns in a tab of the slide holder under the drum. The rest of the holder is in the shade in every picture.
  part(s, "heater_blower_release_key", "steel", [6, 8, 10], ink(C.steel, box([53.5, 31.2, 19.6], [0.7, 1.3, 0.08], 0.03), cyl([53.5, 30.85, 19.9], [53.5, 30.85, 19.0], 0.12, 0.12, 12), box([53.5, 30.85, 18.92], [0.95, 0.36, 0.14], 0.05)),
    { sourced: `Under the blower, toward the battery: ${FIG}.`, need: "Photo from below the blower, with the key and the slide it holds.", value: 3 });

  // Rubber connectors: folds from the fender to the back of the drum, and a plain square sleeve to the box on the firewall.
  const folds = Array.from({ length: 5 }, (_, i): P2[] => [[2.5, i * 0.5], [2.9, i * 0.5 + 0.16], [2.9, i * 0.5 + 0.34]]).flat();
  part(s, "heater_air_duct_connectors", "rubber", [0, 14, 20], ink(C.rubber,
    lathe([[2.62, -0.1], ...folds, [2.5, 2.5], [2.6, 3.95], [3.1, 4.0], [3.1, 4.12], [2.4, 4.12]], at(-1.7), [0, 0, 1], 40),
    box([46.75, 33.2, DRUM[2] - 0.65], [1.6, 4.25, 4.35], 0.12)),
  { sourced: `A round one with folds on the fender side and a square one on the firewall side: ${FIG}.`, need: "Diameter of the round one, and a photo of where it meets the fender.", value: 3 });

  // Box on the firewall, wide at the blower and narrow toward the middle of the car.
  const plan: P2[] = [[36.45, 13.0], [38.3, 13.0], [44.6, 17.9], [46.3, 17.9], [46.3, 23.2], [36.45, 23.2]];
  part(s, "standin_heater_box", "enamel", [0, 10, 8], ink(C.black, slab(plan, "y", 28.2, 5.9, { bevel: 0.12 })),
    { sourced: "Against the right side of the firewall behind the blower: photos of two 1954 Victorias. Drawn only as far down as they show it.", need: "Photo of the heater box on the firewall from above and from the right, and how far down it reaches.", value: 2 });

  notModeled.heater_water_valve = "No picture we have shows it. The manual only names two kinds (shop manual supplement, p. 113). Needs a photo of the right side of the firewall behind the blower, with the heater hoses and where they end.";
  notModeled.cooling_water_outlet_bolt_v8 = "Only listed in a torque table, and the hose or the pipe hides the bolts in every picture. Needs a photo of the water outlet with the upper hose off.";
}
