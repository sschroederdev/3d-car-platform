// Lamps, horns and front junctions: the pieces and terminals the wires will meet. See electrical.ts for the main units.
import { DEFLECTOR_X } from "./layout";
import { range } from "./body";
import { PARKING } from "./grille";
import { C, bothSides, box, crisp, cyl, deg, hex, ink, lathe, mirror, move, notModeled, part, pipe, ring, slab, turn, type Geo, type P2, type P3 } from "./kit";

const s = "electrical";
/** Air deflectors, the panels either side of the radiator (radiatorSupport in solidcraft/body-parts.ts): front and rear face. */
const DEFLECTOR = DEFLECTOR_X, DEFLECTOR_REAR = DEFLECTOR_X - 0.1;
/** Pan head with a slot across it, on the end of a screw. */
const screw = (at: P3, dir: P3, r: number, shank: number): Geo[] => [lathe(crisp([[0, -shank], [r * 0.5, -shank], [r * 0.5, 0], [r, 0], [r * 0.92, r * 0.4], [0, r * 0.6]]), at, dir, 12)];

/** Right horn: power unit on top of the trumpet, bell toward the radiator, on a bracket bolted to the front of the air deflector. */
function horn(): Geo[] {
  const X = DEFLECTOR + 3.7, U = 16.2, tail: P3 = [X, 28.0, 19.4], mouth: P3 = [X, 27.3, 9.9], to: P3 = [0, mouth[1] - tail[1], mouth[2] - tail[2]], L = Math.hypot(to[1], to[2]);
  const bell: P2[] = [[0.34, 0], [0.42, 1.5], [0.54, 3.6], [0.7, 5.8], [0.93, 7.3], [1.33, 8.5], [1.85, 9.1], [2.32, L - 0.08], [2.42, L]];
  return [
    ink(C.black, lathe([...bell, [2.3, L - 0.02], [1.78, 9.0], [1.2, 8.4], [0.6, 6.2], [0, 6.1]], tail, to, 28),
      pipe([[X, 28.98, 17.6], [X, 28.9, 19.1], [X, 28.72, 19.72], [X, 28.43, 19.88], [X, 28.14, 19.72], [X, 28.0, 19.35]], 0.34, 24, 12),
      lathe(crisp([[0, 28.6], [1.2, 28.6], [2.3, 28.92], [2.65, 29.05], [2.65, 29.5], [2.25, 29.6], [1.7, 30.05], [1.6, 30.95], [1.35, 31.15], [0, 31.15]]), [X, 0, U], "y", 28),
      box([DEFLECTOR + 2.3, 31.22, 16.05], [4.6, 0.14, 1.5], 0.03), box([DEFLECTOR + 0.07, 33.75, 15.95], [0.14, 5.2, 2.1], 0.04)),
    ink(C.steel, ...Array.from({ length: 6 }, (_, i) => { const t = deg(30 + i * 60); return hex([X + 2.42 * Math.cos(t), 29.5, U + 2.42 * Math.sin(t)], "y", 0.34, 0.16); }), hex([X, 31.29, 16.05], "y", 0.62, 0.3), ...[33.3, 35.5].map((y) => hex([DEFLECTOR + 0.14, y, 15.95], "x", 0.56, 0.24))),
    ink(C.bakelite, cyl([X, 31.1, 17.25], [X, 31.25, 17.25], 0.26, 0.26, 12)), ink(C.brass, cyl([X, 31.2, 17.25], [X, 31.75, 17.25], 0.09, 0.09, 8), hex([X, 31.25, 17.25], "y", 0.34, 0.14)),
  ];
}

/** Terminal block: a molded bar with a row of screw terminals down each long side. Back at the origin, facing +x. */
const block = (): Geo[] => [
  ink(C.bakelite, box([0.14, 0, 0], [0.28, 2.5, 0.95], 0.05), box([0.3, 0, 0], [0.5, 2.5, 0.3], 0.05)),
  ink(C.brass, ...[-0.88, -0.44, 0, 0.44, 0.88].flatMap((y) => [-1, 1].flatMap((k) => [box([0.3, y, k * 0.36], [0.05, 0.3, 0.36], 0.01), hex([0.32, y, k * 0.32], "x", 0.2, 0.1)]))),
  ink(C.steel, ...[-1.05, 1.05].map((y) => hex([0.55, y, 0], "x", 0.22, 0.09))),
];

function horns() {
  const right = horn(), at = "On the front of the air deflector, bell toward the radiator, power unit above the trumpet, one bracket: shop manual supplement, p. 108, fig. 12. One wire goes to each horn there.";
  part(s, "horn_rh", "enamel", [18, 0, 10], right, { sourced: at, need: "Length of the horn, width of the bell and of the round power unit, and a photo of the bracket and its bolts.", value: 1 });
  part(s, "horn_lh", "enamel", [18, 0, -10], right.map(mirror), { sourced: at, need: "Same as the right horn, and the number stamped on each horn: it tells the high pitch one from the low.", value: 1 });
  notModeled.horn_high_pitch = "A catalog row for one of the two horns already shown. Which side has the high pitch is not known.";
  notModeled.horn_low_pitch = "A catalog row for one of the two horns already shown. Which side has the low pitch is not known.";
  notModeled.road_lamp = "An extra lamp. The manual gives its height, but no source says this car had it.";

  // Relay on the engine side of the left air deflector: plate with two ears, folded cover under it, three terminals at the bottom.
  const [Y, Z] = [34.35, -22.8], ears: P2[] = [[0.75, 0.6], [0.75, 1.3], [1.0, 1.35], [1.22, 1.5], [1.28, 1.72], [1.18, 1.95], [0.9, 2.05], [-0.9, 2.05], [-1.18, 1.95], [-1.28, 1.72], [-1.22, 1.5], [-1.0, 1.35], [-0.75, 1.3], [-0.75, 0.6]];
  const x = DEFLECTOR_REAR, z3 = [-0.6, 0, 0.6];
  part(s, "horn_relay", "steel", [-14, 10, -6], [
    ink(C.steel, slab([...ears].map(([a, b]) => [Z + a, Y + b]), "x", x - 0.1, 0.1), box([x - 0.75, Y, Z], [1.5, 1.9, 1.9], 0.16, 2), slab([[Z - 0.75, Y + 0.85], [Z + 0.75, Y + 0.85], [Z + 0.75, Y + 1.05], [Z - 0.75, Y + 1.05]], "x", x - 0.6, 0.6), ...[-0.98, 0.98].map((k) => hex([x - 0.1, Y + 1.7, Z + k], [-1, 0, 0], 0.4, 0.18))),
    ink(C.bakelite, box([x - 0.75, Y - 0.98, Z], [1.3, 0.14, 1.75], 0.03)),
    ink(C.brass, ...z3.flatMap((k) => [box([x - 0.75, Y - 1.28, Z + k], [0.06, 0.55, 0.34], 0.01), hex([x - 0.78, Y - 1.36, Z + k], [-1, 0, 0], 0.26, 0.12)])),
  ], { sourced: "On the engine side of the left air deflector, with two ears at the top and three terminals at the bottom: shop manual supplement, p. 108, fig. 13.", need: "Photo of the relay from the engine side with its size, and the letters stamped beside the three terminals.", value: 1 });

  // The left block is the bar of terminals at the left of fig. 13, on the fender apron. The right one is only described.
  const about = { sourced: "One on the left fender apron and one on the right air deflector: shop manual supplement, p. 115. The left one is drawn from the bar of terminals in fig. 13, p. 108.", need: "Photo of both blocks showing how many terminals each has, and which face of the right air deflector the block is on.", value: 1 as const };
  part(s, "parking_lamp_junction_block", "plastic", [-4, 14, 8], block().map((g) => move(turn(g, "y", deg(-90)), [65, 36.05, -26.7])), about);
  part(s, "parking_lamp_junction_block__rh", "plastic", [-14, 14, 4], block().map((g) => move(turn(g, "y", Math.PI), [DEFLECTOR_REAR, 35.6, 22.7])));
}

/** What sits inside the parking lamp housing (lampHousing() in grille.ts). 0 is the front of the housing. Order and form are from the manual's figure, sizes
 * from the figure against the housing around it and from photos of a 1954 Crestline Victoria, where the lens shows as a 2.5 in disk in a dark well. */
function parkingLamp() {
  const X: P3 = [1, 0, 0], at = (...g: Geo[]) => g.map((q) => move(q, PARKING)), fig = "Shop manual supplement, p. 107, fig. 6.", turned = (p: P2[], seg = 32) => lathe(p, [0, 0, 0], X, seg);
  const step = (i: number): P2[] => { const r = 1.26 - i * 0.13, h = -0.62 + i * 0.11; return [[r, h], [r - 0.03, h + 0.08], [r - 0.09, h + 0.11]]; };
  bothSides(s, "parking_lamp_lens", "glass", [36, 0, 0], at(ink(C.glass, turned([[1.62, -0.78], [1.62, -0.62], ...range(0, 8, 8).flatMap(step), [0.1, 0.36], [0, 0.38], [0, 0.26], [0.12, 0.22], [1.14, -0.7], [1.14, -0.78], [1.62, -0.78]], 40))), { sourced: `Stepped clear lens. ${fig}`, need: "Diameter of the parking lamp lens.", value: 3 });
  bothSides(s, "parking_lamp_gasket", "rubber", [33, 0, 0], at(ink(C.rubber, turned(crisp([[1.25, -0.78], [1.25, -0.86], [1.65, -0.86], [1.65, -0.78], [1.25, -0.78]])))), { sourced: `Behind the lens. ${fig}`, need: "Outside diameter and thickness of the gasket.", value: 3 });
  bothSides(s, "parking_lamp_retaining_ring", "enamel", [39, 0, 0], at(ink(C.black, turned(crisp([[1.36, -0.62], [1.68, -0.62], [1.7, -0.5], [1.64, -0.42], [1.44, -0.42], [1.36, -0.48], [1.36, -0.62]]), 40))), { sourced: `Ring that holds the lens in the housing with three screws. ${fig} Dark in photos of two 1954 Crestline Victorias.`, need: "Outside diameter and width of the ring, and its color.", value: 3 });
  bothSides(s, "parking_lamp_retaining_screw", "steel", [42, 0, 0], at(ink(C.steel, ...[90, 210, 330].flatMap((a) => screw([-0.42, 1.53 * Math.sin(deg(a)), 1.53 * Math.cos(deg(a))], X, 0.1, 0.55)))), { sourced: `Three to a lamp, one at the top. ${fig}`, need: "Length and thread of one screw.", value: 3 });
  bothSides(s, "parking_lamp_bulb", "glass", [30, 0, 0], at(ink(C.glass, turned([[0, -0.92], [0.3, -0.92], [0.36, -0.57], [0.22, -0.32], [0, -0.27]], 20)), ink(C.steel, cyl([-1.87, 0, 0], [-0.92, 0, 0], 0.29, 0.29, 16))), { sourced: "Two filaments and a bayonet base, one 1154 bulb: shop manual supplement, p. 107, and Ford's 1954 specification sheet." });
  bothSides(s, "parking_lamp_socket", "steel", [27, 0, 0], at(ink(C.steel, turned([[0.31, -1.3], [0.42, -1.3], [0.42, -1.0], [0.31, -1.0]], 18), cyl([-2.47, 0, 0], [-1.52, 0, 0], 0.42, 0.42, 18), ring([-1.57, 0, 0], "x", 0.42, 0.6, 0.1, 18)), ink(C.bakelite, cyl([-2.57, 0, 0], [-2.42, 0, 0], 0.36, 0.36, 16)), ink(C.brass, ...[-0.15, 0.15].map((z) => cyl([-2.69, 0, z], [-2.52, 0, z], 0.07, 0.07, 8)))), { sourced: "The bulb goes in a socket behind the lens: shop manual supplement, p. 107. Drawn with two contacts because the bulb has two filaments.", need: "Photo of the back of a parking lamp, showing the socket and how its wires leave.", value: 2 });
}

export function electricalLamps() {
  horns(); parkingLamp();
  notModeled.license_plate_lamp = "Ford's specification sheet names this lamp and its bulb, but not where it is or what it looks like. A photo of the rear license plate from close up would settle it.";
}
