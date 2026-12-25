// Electrical parts. Sourced: battery case (group 2), bulb numbers. The regulator and the relay are placed from the figures of the shop manual
// supplement. Generator, starter, distributor and coil are in electrical-engine.ts. No wires: none of their routes are entered yet.
import { C, ball, bothSides, box, crisp, cyl, deg, hex, ink, inFrame, lathe, mirror, move, part, ring, solid, spring, turn, type Geo, type P3 } from "./kit";
import { HEADLAMP, TAILLAMP } from "./body";
import { EXTERIOR } from "./colors";
import { electricalDash } from "./electrical-dash";
import { electricalEngine } from "./electrical-engine";
import { electricalLamps } from "./electrical-lamps";
import { DASH_X } from "./layout";

const s = "electrical";
/** Inner fender face the starter relay hangs on. */
const APRON = 26.7;

function engineBay() {
  // Group 2 case: 10 3/8 x 7 1/8 x 9 3/8 in over everything.
  inFrame([61.5, 26.6, 21.6], () => {
    const cap = (x: number, z = 0) => lathe(crisp([[0, 0], [0.62, 0], [0.55, 0.35], [0, 0.35]]), [x, 8.6, z], "y", 16);
    part(s, "battery", "plastic", [0, 18, 12], [
      ink(0x1a1a1b, box([0, 4.15, 0], [10.1, 8.3, 6.9], 0.15), box([0, 8.15, 0], [10.375, 0.9, 7.125], 0.15), ...[-3.4, 0, 3.4].map((x) => box([x, 8.65, 0], [3.1, 0.12, 6.4], 0.05)), ...Array.from({ length: 9 }, (_, i) => box([-4.4 + i * 1.1, 3.8, 0], [0.18, 6.4, 7.0], 0.04))),
      ink(0x3a3a3c, ...[-3.4, 0, 3.4].map((x) => cap(x))),
      ink(0x9a9ea2, cyl([4.3, 8.5, -2.1], [4.3, 9.375, -2.1], 0.37, 0.33, 16), cyl([-4.3, 8.5, 2.1], [-4.3, 9.375, 2.1], 0.33, 0.29, 16), box([-1.7, 8.75, -1.8], [2.6, 0.25, 0.7], 0.08), box([1.7, 8.75, 1.8], [2.6, 0.25, 0.7], 0.08)),
    ], { sourced: "Group 2 case, 10 3/8 x 7 1/8 x 9 3/8 in, at the right front of the engine bay. Posts at opposite corners, the grounded one (positive, the thicker) at the front and inboard, the one to the starter relay at the rear: shop manual supplement, p. 106, figure 3.", need: "Distance from the battery to the radiator and to the fender.", value: 3 });
    part(s, "standin_battery_tray", "chassis", [0, -8, 12], ink(C.black, box([0, -0.12, 0], [11, 0.15, 7.7], 0.05), box([0, 0.3, 3.8], [11, 0.9, 0.12], 0.04), box([0, 0.3, -3.8], [11, 0.9, 0.12], 0.04), ...[-5.45, 5.45].map((x) => cyl([x, -0.2, 0], [x, 9.3, 0], 0.14, 0.14, 8)), ...[-1, 1].flatMap((k) => [box([0, 8.68, k * 3.45], [11.1, 0.16, 0.5], 0.03), box([k * 5.35, 8.68, 0], [0.7, 0.16, 6.6], 0.03), hex([k * 5.45, 8.76, 0], "y", 0.5, 0.24)])), { need: "Photo of the battery tray and of what holds the battery down.", value: 3 });
  });

  // Heater blower: behind the battery, with a ribbed duct to the firewall.
  part(s, "standin_heater_blower", "enamel", [0, 14, 16], solid("heaterBlower").translate(39.2, 36.4, 18.6), { sourced: "Behind the battery on the right, read off a photo of a 1954 Victoria. The size is estimated." });

  // Starter relay behind the battery: an upright can on a plate, a large stud to the front and one to the rear, and the small one for the switch.
  inFrame([50.8, 28, APRON], () => part(s, "starter_relay", "enamel", [0, 10, 14], [
    ink(C.black, lathe(crisp([[1.0, -0.4], [1.0, 0.9], [0.9, 1.0], [0, 1.0]]), [0, 0, -1.15], "y", 26), box([0, 0.3, -0.06], [3.4, 1.0, 0.12], 0.04), box([0, 0.3, -0.35], [1.2, 0.9, 0.6], 0.04)), ink(C.bakelite, lathe(crisp([[0, -1.2], [1.0, -1.2], [1.08, -1.1], [1.08, -0.4], [0, -0.4]]), [0, 0, -1.15], "y", 24)),
    ink(C.copper, ...[-1, 1].map((k) => cyl([k * 0.95, -0.8, -1.15], [k * 1.75, -0.8, -1.15], 0.17, 0.17, 12))), ink(C.brass, ...[-1, 1].map((k) => hex([k * 1.12, -0.8, -1.15], [k, 0, 0], 0.55, 0.24)), cyl([0, -0.8, -2.1], [0, -0.8, -2.6], 0.09, 0.09, 8), hex([0, -0.8, -2.22], [0, 0, -1], 0.34, 0.14)),
    ink(C.steel, ...[-1.4, 1.4].map((x) => hex([x, 0.3, -0.12], [0, 0, -1], 0.44, 0.18))),
  ], { sourced: "Behind the battery and a little below it on the right, can upright: shop manual supplement, p. 106, figure 3. Its size is estimated.", need: "Photo of the right inner fender showing the relay and the marks at its terminals.", value: 1 }));
  // Regulator low on the engine side of the left air deflector. Own frame: x to the car's left, z to the rear.
  inFrame([69.4, 29.25, -16.5], () => part(s, "regulator", "enamel", [-10, 14, 0], [
    ink(C.black, box([0, 0.42, 1.45], [4.3, 2.6, 2.6], 0.3, 3), box([0, 0, 0.06], [5.6, 3.7, 0.12], 0.04)), ink(C.bakelite, box([0, -1.2, 0.75], [4.0, 0.66, 1.3], 0.06)),
    ink(C.brass, ...[-1.5, 0, 1.5].flatMap((x) => [hex([x, -1.24, 1.4], "z", 0.4, 0.16), cyl([x, -1.24, 1.4], [x, -1.24, 1.85], 0.09, 0.09, 8)])),
    ink(C.steel, ...[-2.5, 2.5].flatMap((x) => [-1.5, 1.5].map((y) => hex([x, y, 0.12], "z", 0.42, 0.18)))),
  ], { sourced: "Low on the engine side of the left air deflector, below the horn relay: shop manual supplement, p. 106, figure 3, and p. 108, figure 13. The wires meet it along its lower edge. Three coils. Its size and the order of its terminals are not published.", need: "Length, width and height of the cover, and a photo of the terminals with their marks.", value: 1 }), [0, deg(-90), 0]);
}

function atTheDash() {
  // Ignition switch at the lower left of the panel, light switch on the panel. Drawn with +x toward the firewall.
  inFrame([DASH_X + 1.4, 34.1, -23.9], () => part(s, "ign_switch", "steel", [8, 6, 0], [
    ink(C.alu, lathe(crisp([[0, 0.1], [0.75, 0.1], [0.8, 0.3], [0.8, 1.4], [0, 1.4]]), [0, 0, 0], "x", 24)), ink(C.bakelite, lathe(crisp([[0, 1.4], [0.85, 1.4], [0.85, 1.9], [0, 1.9]]), [0, 0, 0], "x", 24)), ink(C.brass, ...[0, 90, 180, 270].map((a) => turn(cyl([1.9, 0.6, 0], [2.3, 0.6, 0], 0.09, 0.09, 8), "x", deg(a)))),
    solid("ignitionBezel"),
  ], { sourced: "At the lower left of the instrument panel. Four positions, and four terminals in a cross on the back: shop manual supplement, p. 110.", need: "Distance from the steering column to the key.", value: 2 }));
  inFrame([DASH_X + 1.63, 36.975, -21.25], () => part(s, "light_switch", "steel", [9, 10, 0], [
    ink(C.steel, box([1.3, 0, 0], [1.5, 1.5, 1.9], 0.15), cyl([-0.4, 0, 0], [0.6, 0, 0], 0.13, 0.13, 10)), ink(C.bakelite, box([2.2, 0, 0], [0.4, 1.4, 1.8], 0.06)), ink(0xb9965a, spring([1.9, 0.95, -0.7], [1.9, 0.95, 0.7], 0.22, 0.04, 8, 8, 4)),
    ink(C.brass, ...[-0.6, 0, 0.6].map((z) => cyl([2.4, -0.3, z], [2.8, -0.3, z], 0.08, 0.08, 8))), solid("panelKnob"),
  ], { sourced: "Pull switch with two stops; turning the knob dims the instruments.", need: "Photo of the instrument panel straight on.", value: 1 }));
}

/** Headlamps and tail lamps, built in SolidCraft (solidcraft/trim-parts.ts) around the centers body.ts exports. */
function lamps() {
  // Headlamps: two 7 in sealed beams. Parking lamps are part of the grille.
  const ahead = (name: string) => move(solid(name), HEADLAMP);
  bothSides(s, "standin_headlamp", "steel", [16, 0, 4], [ahead("headlampBeam"), ahead("headlampRim")], { sourced: "Two 4030 sealed beam lamps. Height and distance from the center line are Ford's, shop manual page 159.", need: "How far the front of the lamp sits behind the edge of the headlamp door.", value: 3 });
  bothSides(s, "standin_headlamp_lens", "glass", [20, 0, 4], ahead("headlampLens"));
  bothSides(s, "standin_headlamp_ring", "paint", [26, 0, 4], ink(EXTERIOR, ahead("headlampDoor")), { need: "Outside diameter and depth of the painted headlamp door.", value: 2 });

  // Tail lamp: round red lens in a slotted chrome band at the end of the fender, one 1154 bulb for tail, stop and turn.
  // Drawn pointing out of the lamp along +x, 0 at the fender; rear() turns it about.
  const rear = (g: Geo) => move(turn(g, "y", Math.PI), [TAILLAMP[0] - 0.2, TAILLAMP[1], TAILLAMP[2]]), fig = "Shop manual supplement, p. 107, fig. 7.";
  const lens = (b: string) => b === "Lens", held = (b: string) => b === "Hoop" || b.startsWith("Spoke"), around = (r: number) => [90, 210, 330].map((a): P3 => [0, r * Math.sin(deg(a)), r * Math.cos(deg(a))]);
  const housing = [
    rear(solid("tailLampLens", (b) => !lens(b))), rear(ink(C.steel, ring([1.76, 0, 0], "x", 1.85, 2.5, 0.12, 32), cyl([-2.75, 0, 0], [-1.45, 0, 0], 0.42, 0.42, 18))),
    rear(ink(C.bakelite, cyl([-2.98, 0, 0], [-2.88, 0, 0], 0.36, 0.36, 16))), rear(ink(C.brass, ...[-0.15, 0.15].map((z) => cyl([-3.12, 0, z], [-2.95, 0, z], 0.07, 0.07, 8)))),
  ], about = { sourced: "One 1154 bulb for tail, stop and turn. The bulb has two filaments, so the socket is drawn with two contacts.", need: "Outside diameter of the chrome band, how far the lens stands out, and a photo of the back of the lamp from inside the trunk.", value: 2 as const };
  part(s, "tail_r", "steel", [-10, 0, 6], housing, about);
  part(s, "tail_l", "steel", [-10, 0, -6], housing.map(mirror), about);
  bothSides(s, "tail_lamp_bulb", "glass", [-13, 0, 6], [ink(C.glass, ball([-0.6, 0, 0], 0.55, [1.3, 1, 1], 14)), ink(C.steel, cyl([-2.3, 0, 0], [-1.1, 0, 0], 0.29, 0.29, 16))].map(rear), { sourced: "Two filaments and a bayonet base: shop manual supplement, p. 107. Number 1154: Ford's 1954 specification sheet." });
  bothSides(s, "tail_lamp_gasket", "rubber", [-15, 0, 6], rear(ink(C.rubber, ring([1.86, 0, 0], "x", 1.85, 2.48, 0.08, 32))), { sourced: `Flat ring between the lens and the housing. ${fig}`, need: "Outside diameter and thickness of the gasket.", value: 3 });
  bothSides(s, "tail_lamp_lens", "lens", [-18, 0, 6], rear(solid("tailLampLens", lens)), { sourced: `Red lens with a raised center. ${fig}`, need: "Diameter of the lens and height of its center.", value: 2 });
  bothSides(s, "tail_lamp_retaining_ring", "chrome", [-22, 0, 6], rear(solid("tailLampTrim", held)), { sourced: `Hoop around the center of the lens with three arms, a screw at the end of each. ${fig}`, need: "Length of one arm, and the diameter of the hoop.", value: 3 });
  bothSides(s, "tail_lamp_mounting_screw", "steel", [-25, 0, 6], rear(ink(C.steel, ...around(2.13).map(([, y, z]) => lathe(crisp([[0, 1.7], [0.08, 1.7], [0.08, 2.78], [0.16, 2.78], [0.15, 2.9], [0, 2.95]]), [0, y, z], "x", 12)))), { sourced: `Three to a lamp, one through each arm of the retaining ring. ${fig}`, need: "Length and thread of one screw.", value: 3 });
  bothSides(s, "standin_tail_lamp_trim", "chrome", [-20, 0, 6], rear(solid("tailLampTrim", (b) => !held(b))));
}

export function electrical() { engineBay(); atTheDash(); lamps(); electricalEngine(); electricalLamps(); electricalDash(); }
