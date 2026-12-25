// Instruments, indicator lamps, radio, circuit breaker and the switches' neighbors: the pieces and terminals the wires will meet.
// See electrical.ts for the main units and cabin.ts for the panel they sit in. No sizes are published for any of them.
// Shapes and places follow Ford's shop manual supplement 7098-54, p. 108 to 113. Figs. 2, 5 and 9 there look at the panel from behind,
// so their left is the car's right.
import { BAND, GLYPH, HOOD, STRIP, on, range, text } from "./cabin";
import { INTERIOR } from "./colors";
import { C, arc, ball, box, circle, crisp, cyl, deg, hex, ink, inFrame, lathe, mirror, notModeled, part, pipe, plain, ring, rrect, skin, slab, solid, turn, type Geo, type P2, type P3 } from "./kit";
import { DASH_X, MASTER, MASTER_LENGTH } from "./layout";

const s = "electrical", MID = (STRIP.plate + STRIP.low) / 2, FIBER = 0x4a4038;
/** Slotted screw head on a surface facing +x. */
const slot = (y: number, z: number, x: number, r = 0.14): Geo[] => [ink(C.steel, cyl([x, y, z], [x + 0.07, y, z], r, r * 0.8, 10)), ink(C.castDark, plain([x + 0.065, y, z], [0.02, 0.035, r * 1.5]))];
/** Stud and nut that take a wire, on a surface facing +x. */
const terminal = (y: number, z: number, x: number): Geo => ink(C.brass, cyl([x, y, z], [x + 0.42, y, z], 0.07, 0.07, 8), hex([x + 0.08, y, z], "x", 0.3, 0.12));
/** Push-in lamp socket: `x` is the surface it plugs into from the engine side, the bulb is ahead of it. A cup holds it off a plate. */
const socket = (y: number, z: number, x: number, cup = 0): Geo[] => {
  const b = x + cup;
  return [ink(C.steel, cyl([b, y, z], [b + 0.06, y, z], 0.37, 0.37, 14), cyl([b, y, z], [b + 0.7, y, z], 0.27, 0.25, 12), ...(cup ? [ring([x + cup / 2, y, z], "x", 0.3, 0.35, cup, 14)] : [])), ink(FIBER, cyl([b + 0.7, y, z], [b + 0.78, y, z], 0.22, 0.22, 10)), ink(C.brass, cyl([b + 0.78, y, z], [b + 0.88, y, z], 0.08, 0.08, 8)),
    ink(C.brass, cyl([b - 0.12, y, z], [b, y, z], 0.15, 0.15, 10)), ink(C.white, ball([b - 0.26, y, z], 0.17, [1.1, 1, 1], 8))];
};

/** Speedometer unit, drawn around the middle of the dial's lower edge: x = 0 is the panel's face, y up, z to the right. */
function speedometer() {
  const put = (g: Geo) => on(g, HOOD[1], HOOD[2]), add = (name: string, finish: Parameters<typeof part>[2], out: P3, g: Geo[], about?: Parameters<typeof part>[5]) => part(s, name, finish, out, g.map(put), about);
  const from = (...names: string[]) => solid("speedometerHood", (b) => names.includes(b));
  add("speedometer_front_housing", "interior", [-14, 4, 0], [from("Rim", "Ledge", "Socket1", "Socket-1", "Hole1", "Hole-1", "Beam", "BeamLens")], { sourced: "Tube with a round end at each side, a thin arch over the dial and the beam indicator in the middle: shop manual supplement, p. 110.", need: "Width of the front housing over its two round ends.", value: 2 });

  // Dial: 0 at the left to 110 at the right, red pointer, odometer below the middle. The mechanism and its cable fitting stand behind it.
  const spot = (r: number, a: number, x = 0.44): P3 => [x, r * Math.sin(a), r * Math.cos(a)], mph = (v: number) => deg(170 - (v / 110) * 160);
  const numbers = range(0, 110, 11).flatMap((v) => { const a = mph(v), c = Math.cos(a), n = Math.sin(a); return text(String(v), 0.62, (u, w) => [0.44, (3.82 + w) * n - u * c, (3.82 + w) * c + u * n], 0.18, v > 99 ? 0.5 : 0.62); });
  const scale = skin([3.26, 3.33].map((r) => range(0, 110, 30).map((v) => spot(r, mph(v))))), ticks = range(0, 110, 44).map((v, i) => { const a = mph(v), l = i % 4 ? 3.2 : 3.12, w = 0.014; return skin([[spot(l, a - w), spot(l, a + w)], [spot(3.27, a - w), spot(3.27, a + w)]]); });
  const needle = skin([[spot(0.9, mph(0) - 0.05, 0.36), spot(0.9, mph(0) + 0.05, 0.36)], [spot(2.6, mph(0) - 0.05, 0.36), spot(2.6, mph(0) + 0.05, 0.36)], [spot(3.1, mph(0) - 0.002, 0.36), spot(3.1, mph(0) + 0.002, 0.36)]]);
  const AXLE = 1.25; // height of the cable fitting
  add("speedometer_head", "steel", [-6, 10, 0], [from("Dial", "Odometer"), ink(GLYPH, ...numbers, scale, ...ticks), ink(C.red, needle), ink(BAND, box([-0.18, 0.82, 0], [0.04, 0.42, 1.75], 0.01)), ink(C.white, ...text("54000", 0.3, (u, v) => [-0.21, 0.82 + v, u], 0.14)),
    ink(C.alu, box([1.15, AXLE, 0], [1.06, 1.5, 1.7], 0.08), box([1.33, AXLE, 0], [0.1, 0.5, 3.8], 0.02), lathe(crisp([[0, 1.68], [0.3, 1.68], [0.3, 2.6], [0.24, 2.6], ...range(0, 6, 6).flatMap((i): P2[] => [[0.24, 2.6 + i * 0.09], [0.29, 2.645 + i * 0.09]]), [0.24, 3.2], [0.16, 3.2], [0.16, 3.5], [0, 3.5]]), [0, AXLE, 0], "x", 14))],
  { sourced: "Half-round dial with the mechanism behind it, and a threaded cable fitting through the back plate: shop manual supplement, p. 109 and 110.", need: "Width of the dial, and how far the hood stands above the panel.", value: 2 });
  add("speedometer_head_screw", "steel", [6, 0, 0], [-1.72, 1.72].flatMap((z) => slot(AXLE, z, 1.38)), { sourced: "Two hold the mechanism to the upper housing: shop manual supplement, p. 110. Their exact spots are not shown there." });

  // Upper housing: a bar with three lamp tubes, a wall with a light window each side of the mechanism, a bowl that opens to the rear and a box around the mechanism.
  const X = 1.15, W = 0.12, R = 3.95, OPEN = X + W, BACK = 2.2, TUBES = [5.6, 4.25, -5.6], TY = -0.4; // the right end holds two lamps, the left end one
  const window: P2[] = [[2.75, 0.6], [3.5, 0.6], ...arc(0, 0, 3.55, deg(12), deg(39), 5), [2.75, 2.2]];
  const wall = slab([[-5.9, -0.95], [5.9, -0.95], [6.2, -0.65], [6.2, 0], [5.9, 0.02], [5.9, 0.85], [4.7, 0.85], [4.7, 0.05], ...arc(0, 0, R, deg(0.7), deg(179.3), 28), [-4.7, 0.05], [-4.7, 0.85], [-5.9, 0.85], [-5.9, 0.02], [-6.2, 0], [-6.2, -0.65]], "x", X, W,
    { holes: [window, window.map(([z, y]): P2 => [-z, y]), rrect(3.0, 3.2, 0.2, 2, 0, 1.3), ...TUBES.map((z) => circle(z, TY, 0.5, 16))] });
  const upper: Geo[] = [], half = 2.3, TOP = 3.05, SPLIT = 0.3, LOW = -0.86;
  upper.push(wall, lathe(crisp([[R - 0.1, X + 0.02], [4.4, 2.7], [4.4, 3.0], [4.34, 3.0], [4.34, 2.7], [R - 0.16, X + 0.02]]), [0, 0, 0], "x", 30, Math.PI + deg(14), Math.PI - deg(28)));
  for (const z of TUBES) upper.push(ring([(0.66 + 1.75) / 2, TY, z], "x", 0.5, 0.58, 1.75 - 0.66, 18));
  upper.push(plain([(OPEN + BACK) / 2, TOP - 0.04, 0], [BACK - OPEN, 0.08, half * 2]), ...[-1, 1].map((k) => plain([(OPEN + BACK) / 2, (TOP + SPLIT) / 2, k * (half - 0.04)], [BACK - OPEN, TOP - SPLIT, 0.08])));
  /** Something at angle a round the hood, drawn standing at the top. */
  const round = (g: Geo, a: number) => turn(g, "x", deg(90) - deg(a));
  const NUTS = [50, 130];
  upper.push(...NUTS.map((a) => round(plain([2.89, 4.02, 0], [0.08, 0.66, 0.7]), a)));
  add("speedometer_upper_housing", "interior", [6, 12, 0], [ink(INTERIOR, ...upper)], { sourced: "Two lamp tubes at the car's right end and one at the left, and a light window at each side: shop manual supplement, p. 109 and 110. Fitted to the dial of the model.", need: "Photo of the back of the speedometer unit with a ruler.", value: 3 });
  const lip = (z: number) => [plain([OPEN + 0.04, -0.2, z * (half + 0.2)], [0.08, 0.6, 0.5])];
  add("speedometer_lower_housing", "interior", [4, -8, 0], [ink(INTERIOR, ...[-1, 1].flatMap((k) => [slab([[OPEN, -0.5], [BACK, LOW], [BACK, SPLIT], [OPEN, SPLIT]], "z", k > 0 ? half - 0.08 : -half, 0.08), ...lip(k)]), slab([[OPEN, -0.5], [BACK, LOW], [BACK, LOW + 0.08], [OPEN, -0.42]], "z", -half, half * 2))], { sourced: "Trough under the mechanism, narrower at the front: shop manual supplement, p. 110." });
  add("speedometer_lower_housing_screw", "steel", [10, -6, 0], [-1, 1].flatMap((k) => slot(-0.2, k * (half + 0.24), OPEN + 0.08)), { sourced: "One at each side of the lower housing: shop manual supplement, p. 110." });
  add("speedometer_back_plate", "steel", [10, 2, 0], [ink(C.steel, slab(rrect(4.7, 3.98, 0.22, 3, 0, 1.11), "x", BACK, 0.06, { holes: [circle(0, AXLE, 0.34, 16), ...[-1.06, 1.06].map((z) => circle(z, 0.13, 0.36, 14))] }))], { sourced: "Two lamp holes and one for the cable fitting: shop manual supplement, p. 109." });
  add("speedometer_back_plate_screw", "steel", [14, 2, 0], ([[2.1, -0.63], [2.1, 2.85], [-2.1, -0.63], [-2.1, 2.85], [0, 2.2], [0, 0.13]] as const).flatMap(([z, y]) => slot(y, z, BACK + 0.06)), { sourced: "Six, one in each corner and two on the center line: shop manual supplement, p. 109 and 110." });
  add("speedometer_light_shield", "felt", [4, 4, 0], [ink(C.gasket, ...TUBES.map((z) => ring([1.25, TY, z], "x", 0.44, 0.5, 1.16, 18)))], { sourced: "Three cardboard sleeves, one for each lamp tube: shop manual supplement, p. 110." });
  add("speedometer_front_housing_screw", "steel", [12, 0, 0], [-1, 1].flatMap((k) => slot(-0.05, k * 4.93, OPEN)), { sourced: "Two, beside the lamp tubes: shop manual supplement, p. 110." });

  // Dome, mask and the painted retainer that holds the dome down. The retainer runs back through the panel and ends just below it.
  add("speedometer_astra_dome", "glass", [-6, 18, 0], [ink(C.glass, skin([0.85, 1.7, 2.55].map((x) => range(deg(31), deg(149), 16).map((a) => spot(5.0, a, x)))))], { sourced: "Clear arch that lets daylight in behind the dial: shop manual supplement, p. 110." });
  add("speedometer_mask", "plastic", [-8, 15, 0], [ink(C.black, ...[4.84, 4.93].map((r) => skin([0.92, 1.14].map((x) => range(deg(31), deg(149), 20).map((a) => spot(r, a, x))))))], { sourced: "Dark arch at the front edge of the dome: shop manual supplement, p. 110." });
  const panel: P2[] = [[0.1, -0.3], [0.5, 0.6], [1.5, 1.5], [3.2, 2.2], [6, 2.8], [9.5, 3.25]], sheet = (x: number) => { const i = Math.max(1, panel.findIndex(([q]) => q >= x)), [[a, b], [c, d]] = [panel[i - 1], panel[i]]; return b + ((x - a) / (c - a)) * (d - b); };
  const band = (rows: P2[], hi: (r: number) => number, n: number) => skin(rows.map(([x, r]) => { const a0 = Math.asin(Math.max(0, sheet(x) - 0.25) / r); return range(a0, hi(r), n).map((a) => spot(r, a, x)); }));
  const over = (rows: P2[]) => skin(rows.map(([x, r]) => { const a0 = Math.asin((sheet(x) - 0.25) / r); return range(a0, Math.PI - a0, 34).map((a) => spot(r, a, x)); }));
  const OUTER: P2[] = [[2.5, 5.1], [4.2, 5.0], [6.2, 4.72], [8.2, 4.3], [9.4, 3.9]], INNER: P2[] = [[2.5, 4.55], [5.95, 4.075], [9.4, 3.6]], edge = (r: number) => Math.asin(2.7 / r), cheek = [0.8, 1.4, 2, 2.6];
  const cheeks = [band(cheek.map((x): P2 => [x, 5.12 - Math.max(0, x - 2) * 0.03]), edge, 6), band(cheek.map((x): P2 => [x, 4.6]), edge, 6), skin([4.6, 5.12].map((r) => cheek.map((x) => spot(r, edge(r), x))))];
  const studs = NUTS.flatMap((a) => [round(plain([2.81, 4.12, 0], [0.08, 0.86, 0.5]), a), round(cyl([2.75, 3.9, 0], [3.25, 3.9, 0], 0.08, 0.08, 8), a)]);
  const TAB: P3 = [4.2, 2.24, 4.75], tilt = (g: Geo) => turn(g, "z", Math.atan(0.6 / 2.8), [TAB[0], TAB[1], 0]);
  const tabs = [-1, 1].map((k) => tilt(box([TAB[0], TAB[1], k * TAB[2]], [0.7, 0.07, 1.1], 0.02)));
  add("speedometer_astra_dome_retainer", "interior", [-4, 20, 0], [ink(INTERIOR, over(OUTER), over(INNER), over([[2.5, 4.55], [2.501, 5.1]]), over([[9.399, 3.9], [9.4, 3.6]]), ...cheeks, ...cheeks.map(mirror), ...tabs), ink(C.steel, ...studs)], { sourced: "Arched band over the dome, held by nuts from behind: shop manual supplement, p. 110.", need: "How far the hood runs back along the top of the panel.", value: 3 });
  add("speedometer_dome_retainer_nut", "steel", [8, 10, 0], NUTS.map((a) => round(ink(C.steel, hex([2.93, 3.9, 0], "x", 0.34, 0.14)), a)), { sourced: "Two, on the shoulders of the arch: shop manual supplement, p. 109 (fig. 2) and the text on p. 110." });
  // Hold down clamps: one at the back edge of the opening, one at each side by the lamp tubes. Each hooks under the edge of the panel.
  const hook = (k: number) => [plain([OPEN + 0.035, 0.45, k * 5.6], [0.07, 0.8, 1.1]), slab([[0.58, 0.42], [OPEN + 0.07, 0.42], [OPEN + 0.07, 0.85], [0.95, 0.85]], "z", k * 6.12 - 0.035, 0.07)];
  const nut = (k: number) => [cyl([OPEN, 0.5, k * 5.45], [OPEN + 0.45, 0.5, k * 5.45], 0.08, 0.08, 8), hex([OPEN + 0.07, 0.5, k * 5.45], "x", 0.38, 0.14)];
  add("speedometer_hold_down_clamp", "steel", [12, -2, 0], [ink(C.steel, ...[-1, 1].flatMap((k) => [...hook(k), ...nut(k)]), box([8.45, 2.93, 0], [1.9, 0.07, 1.2], 0.02), box([9.37, 3.05, 0], [0.07, 0.3, 1.2], 0.02), cyl([8.0, 3.78, 0], [8.0, 2.55, 0], 0.08, 0.08, 8), hex([8.0, 2.895, 0], [0, -1, 0], 0.38, 0.14))], { sourced: "Three: top center and one at each side: shop manual supplement, p. 109.", need: "Photo from under the panel looking up at the back of the speedometer.", value: 3 });
  add("speedometer_mounting_screw", "steel", [4, -8, 0], [-1, 1].map((k) => tilt(ink(C.steel, hex([TAB[0], TAB[1] - 0.035, k * (TAB[2] + 0.22)], [0, -1, 0], 0.36, 0.14), cyl([TAB[0], TAB[1] - 0.03, k * (TAB[2] + 0.22)], [TAB[0], TAB[1] + 0.14, k * (TAB[2] + 0.22)], 0.08, 0.08, 8)))), { sourced: "Two, one at each side above the clamps: shop manual supplement, p. 109." });
  // Four gaskets lie on the edge of the opening: front, two sides and rear.
  const bead = (p: P3[]) => pipe(p, 0.07, p.length * 5, 6);
  add("speedometer_panel_gasket", "rubber", [2, -4, 0], [ink(C.rubber, box([0.58, -1.04, 0], [0.84, 0.37, 9.4], 0.03), ...[-1, 1].map((k) => bead([[0.6, 0.45, k * 4.93], [1.55, 1.32, k * 4.86], [3.2, 2.0, k * 4.52]])), bead([[4.9, 2.38, 4.05], [6, 2.6, 3.74], [8.5, 2.98, 2.6], [8.75, 3.03, 2.2], [8.78, 3.04, 0], [8.75, 3.0, -2.2], [8.5, 2.92, -2.6], [6, 2.52, -3.74], [4.9, 2.3, -4.05]]))], { sourced: "Four on the edge of the panel: shop manual supplement, p. 109. Which edge each one covers is not shown." });

  add("turn_indicator_light_rh", "steel", [12, 4, 8], socket(TY, 5.6, 1.83), { sourced: "In the outer lamp tube at the car's right end of the speedometer unit: shop manual supplement, p. 108." });
  add("high_beam_indicator_light", "steel", [12, 4, 4], socket(TY, 4.25, 1.83), { sourced: "In the inner lamp tube at the car's right end of the speedometer unit: shop manual supplement, p. 108." });
  add("turn_indicator_light_lh", "steel", [12, 4, -8], socket(TY, -5.6, 1.83), { sourced: "In the lamp tube at the car's left end of the speedometer unit: shop manual supplement, p. 108." });
  notModeled.speedometer_unit = "The whole unit. Its parts are shown one by one under their own names.";
  notModeled.speedometer_cable = "A cable. Its route from the transmission to the speedometer is in none of the pages at hand.";
  return [-1.06, 1.06].flatMap((z) => socket(0.13, z, BACK + 0.06)).map(put);
}

/** On the bright plate: x = 0 is the plate. */
const face = (g: Geo, z: number, y = MID) => on(g, y, z, STRIP.deep);

function gauges(cluster: Geo[]) {
  const Z = -16.6, REAR = 0.45, say = (t: string, u0: number) => text(t, 0.26, (u, v) => [-0.12, -0.17 + v, u0 + u], 0.14);
  const gauge = (k: number, word: string, u: number) => [solid("gaugeCluster", (b) => b === `Face${k}` || b === `Needle${k}`), ink(GLYPH, ...say(word, u), ...range(-0.7, 0.7, 4).map((d) => skin([0.14, 0.28].map((y) => [-0.03, 0.03].map((w): P3 => [-0.12, y, k * 2.15 + d + w]))))),
    // Round back with an ear for each screw: upper outer and lower inner.
    ink(C.alu, lathe(crisp([[0, 0], [1.02, 0], [1.02, 0.1], [0.96, 0.18], [0, 0.18]]), [REAR, 0, k * 2.15], "x", 24), ...EARS.map(([y, z]) => cyl([REAR, y, k * z], [REAR + 0.06, y, k * z], 0.2, 0.2, 10))), ink(FIBER, ...PAIR.map((d) => cyl([REAR + 0.18, 0, k * 2.15 + d], [REAR + 0.24, 0, k * 2.15 + d], 0.2, 0.2, 12))), ...PAIR.map((d) => terminal(0, k * 2.15 + d, REAR + 0.2))].map((g) => face(g, Z));
  const about = { sourced: "Electric gauge with two terminals and two mounting screws: shop manual supplement, p. 109 and 110.", need: "Photo of the back of the gauges with a ruler.", value: 3 as const }, PAIR = [-0.5, 0.5], EARS: P2[] = [[0.76, 2.95], [-0.8, 1.4]];
  part(s, "fuel_gauge", "steel", [10, 0, 0], gauge(-1, "FUEL", -2.3), about);
  part(s, "temp_gauge", "steel", [10, 0, 0], gauge(1, "TEMP", 2.0), about);
  part(s, "gauge_mounting_screw", "steel", [14, 0, 0], [-1, 1].flatMap((k) => EARS.flatMap(([y, z]) => slot(y, k * z, REAR + 0.06, 0.13))).map((g) => face(g, Z)), { sourced: "Two on each gauge: shop manual supplement, p. 109 and 110." });
  // The red lamps between the gauges: charge next to TEMP, oil next to FUEL (fig. 1).
  const red = (k: number) => [solid("gaugeCluster", (b) => b === `Lamp${k}`), ...socket(0, k * 0.5, REAR)].map((g) => face(g, Z));
  part(s, "charge_indicator_light", "steel", [12, 2, 2], red(1), { sourced: "Red lamp next to the temperature gauge: shop manual supplement, p. 108 and 109." });
  part(s, "oil_pressure_indicator_light", "steel", [12, 2, -2], red(-1), { sourced: "Red lamp next to the fuel gauge: shop manual supplement, p. 108 and 109." });

  // Lamps for the panel itself: two in the speedometer's back plate, one at the top of the gauge housing and one behind each end plate.
  part(s, "instrument_panel_lights", "steel", [14, 3, 0], [...cluster, ...socket(1.12, 0, REAR).map((g) => face(g, Z)), ...[-9.9, -22.72].flatMap((z) => socket(0, 0, 0.03, 0.5).map((g) => face(g, z, 36.03)))], { sourced: "Five: two behind the speedometer, one above the gauges, one near the lighter and one near the light switch: shop manual supplement, p. 108 to 110.", need: "Photo from under the panel of the lamps near the lighter and the light switch.", value: 3 });
  part(s, "ignition_light", "steel", [12, 3, -4], socket(0, 0, 0.2, 0.5).map((g) => on(g, 35.24, -23.6)), { sourced: "Just above the ignition switch: shop manual supplement, p. 108." });
  part(s, "clock_light", "steel", [12, 3, 2], socket(0, 0, 0.03, 0.5).map((g) => face(g, 5.45, 37.8)), { sourced: "At the upper corner of the clock nearest the center of the car: shop manual supplement, p. 108." });
  // Courtesy light: hangs from the lower edge of the panel, bulb down, between the steering column and the center.
  part(s, "courtesy_light", "steel", [2, -10, 0], [ink(C.steel, box([2.25, 32.55, 0], [0.06, 0.7, 0.8], 0.02), box([2.62, 32.22, 0], [0.8, 0.06, 0.8], 0.02), lathe(crisp([[0, 0.6], [0.3, 0.6], [0.34, 0.1], [0.34, -0.2], [0.55, -0.35], [0.55, -0.45], [0.3, -0.45]]), [2.65, 32.3, 0], "y", 16)), ink(FIBER, cyl([2.65, 32.9, 0], [2.65, 33.0, 0], 0.22, 0.22, 10)), ink(C.white, ball([2.65, 31.72, 0], 0.3, [1, 1.1, 1], 10))].map((g) => on(g, 0, -7.9)), { sourced: "Hangs under the panel below the heater control: shop manual supplement, p. 108.", need: "Photo of the courtesy light under the panel.", value: 3 });
}

function radio() {
  const X0 = DASH_X + STRIP.deep + 0.06, X1 = X0 + 6.9, W = 4.6, Y0 = 35.55, Y1 = 39.1, t = 0.06, cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
  // Drawn like the Sylvania set, whose bottom cover has two screws. The front follows the panel's curve closely enough at this width.
  part(s, "radio_receiver", "sheet", [14, -2, 0], [ink(C.steel, plain([X0 + t / 2, cy, 0], [t, Y1 - Y0, W * 2]), plain([X1 - t / 2, cy, 0], [t, Y1 - Y0, W * 2]), plain([cx, Y1 - t / 2, 0], [X1 - X0, t, W * 2]), ...[-1, 1].map((k) => plain([cx, cy, k * (W - t / 2)], [X1 - X0, Y1 - Y0, t])), box([cx, Y0 - 0.02, 0], [X1 - X0 + 0.1, 0.08, W * 2 + 0.1], 0.03)),
    ink(C.steel, ...[-3.7, 3.7].flatMap((z) => [cyl([X0 - 0.3, MID, z], [X0, MID, z], 0.26, 0.26, 14)]))], { sourced: "Behind the instrument panel under the speaker, with a bottom cover that gives access to the tubes: shop manual supplement, p. 113. Ford used three sets that year and the size is estimated.", need: "Which radio is in the car (the label says 4SF, 4BF or 4MF), and its width, height and depth.", value: 2 });
  part(s, "radio_receiver_mounting_nut", "steel", [-10, 2, 0], [-3.7, 3.7].map((z) => face(ink(C.steel, hex([-0.03, 0, 0], [-1, 0, 0], 0.7, 0.14), ring([-0.015, 0, 0], "x", 0.27, 0.42, 0.04, 16)), z)), { sourced: "Two hex nuts with lockwashers hold the set to the panel: shop manual supplement, p. 113. Taken to sit on the control shafts, under the knobs." });
  part(s, "radio_receiver_mounting_bracket", "steel", [8, 8, 0], [-1, 1].map((k) => ink(C.steel, plain([X1 - 0.6, 40.7, k * 5.42], [0.8, 5.0, 0.08]), plain([X1 - 0.6, 43.16, k * 5.72], [0.8, 0.08, 0.68]), plain([X1 - 0.6, 38.24, k * 5.0], [0.8, 0.08, 0.84]), plain([X1 - 0.6, 38.5, k * 4.64], [0.8, 0.6, 0.08]), hex([X1 - 0.6, 38.55, k * 4.68], [0, 0, k], 0.36, 0.14))), { sourced: "One at each side at the rear: shop manual supplement, p. 113. Two straps hang from the panel under the speaker in fig. 9 on p. 108.", need: "Photo of the radio from under the panel.", value: 3 });
  part(s, "radio_bottom_cover_screw", "steel", [10, -8, 0], [-1, 1].map((k) => ink(C.steel, cyl([cx + 1.2, Y0 - 0.06, k * (W - 0.4)], [cx + 1.2, Y0 - 0.14, k * (W - 0.4)], 0.16, 0.12, 10))), { sourced: "Two on the Sylvania set, model 4SF: shop manual supplement, p. 113. Their spots on the cover are not shown." });
  part(s, "radio_vibrator", "aluminum", [14, -10, 0], ink(C.alu, lathe(crisp([[0, 0], [0.72, 0], [0.78, 0.08], [0.78, 2.7], [0, 2.7]]), [X0 + 5.6, Y0 + 0.2, -1.1], "y", 20)), { sourced: "Metal can near the rear of the set, as in the Sylvania model: shop manual supplement, p. 112." });

  // Speaker: hangs under the grille, square to the slope of the panel, on four studs with wing nuts.
  const lay = (g: Geo) => turn(g, "z", deg(8.5)).translate(DASH_X + 6.6, 43.44, 0), oval = (r: number, w: number): P2[] => circle(0, 0, 1, 30).map(([x, z]): P2 => [x * r, z * w]), F = -0.34;
  const cone = skin(([[0, 1], [-0.7, 0.86], [-1.5, 0.55], [-2.0, 0.36]] as const).map(([y, k]) => { const o = oval(1.95 * k, (4.6 - 2.6 * (1 - k)) * k); return [...o, o[0]].map(([x, z]): P3 => [x, F + y, z]); }));
  const POSTS = [-1, 1].flatMap((a) => [-1, 1].map((b): P2 => [a * 1.9, b * 4.35]));
  part(s, "radio_speaker", "steel", [4, 14, 0], [ink(C.steel, slab(rrect(4.6, 10.2, 1.0, 5), "y", F, 0.07, { holes: [oval(1.95, 4.6)] })), ink(C.black, cone), ink(C.steel, cyl([0, F - 1.95, 0], [0, F - 2.2, 0], 1.0, 1.0, 20), cyl([0, F - 2.2, 0], [0, F - 2.95, 0], 0.72, 0.72, 20))].map(lay), { sourced: "Above the receiver, on four wing nuts: shop manual supplement, p. 113. Oval like the opening in fig. 9 on p. 108.", need: "Length and width of the speaker, or of the opening under the grille.", value: 3 });
  part(s, "radio_speaker_wing_nut", "steel", [4, 6, 0], POSTS.map(([x, z]) => lay(ink(C.steel, cyl([x, F + 0.12, z], [x, F - 0.5, z], 0.08, 0.08, 8), cyl([x, F, z], [x, F - 0.2, z], 0.18, 0.13, 10), ...[-1, 1].map((k) => slab([[k * 0.1, F - 0.02], [k * 0.42, F - 0.3], [k * 0.34, F - 0.4], [k * 0.08, F - 0.2]], "z", -0.03, 0.06).translate(x, 0, z))))), { sourced: "Four: shop manual supplement, p. 113." });
}

function firewall() {
  // On the firewall above the brake master cylinder and toward the center of the car (fig. 6, seen from the front). The firewall mesh does not exist yet when
  // this runs: rays from ahead at z = -9.2 meet it at x = 37.35 (y 38), 37.97 (39.5) and 39.20 (41.4), so the base plate leans back with that chord.
  const LEAN = Math.atan((39.2 - 37.35) / 3.4), H = 3.7, W = 2.3, D = 0.75, ROWS = [0.05, -1.15], COL = 0.52, FUSE = 1.05;
  inFrame([38.3, 39.7, -9.2], () => {
    part(s, "circuit_breaker", "plastic", [10, 10, 0], [ink(C.bakelite, box([0.06 + D / 2, 0, 0], [D, H, W], 0.06)), ink(C.steel, plain([0.03, 0, 0], [0.06, H, W]), ...[1.45, -1.45].flatMap((y) => [plain([0.03, y, W / 2 + 0.3], [0.06, 0.62, 0.62]), hex([0.06, y, W / 2 + 0.33], "x", 0.36, 0.14)])),
      // One bus strip ties the left row of terminals to the fuse, as in the figure.
      ink(C.copper, plain([D + 0.08, -0.05, COL], [0.05, 2.7, 0.36]), ...ROWS.map((y) => plain([D + 0.08, y, -COL], [0.05, 0.4, 0.5])), plain([D + 0.08, FUSE, -COL - 0.2], [0.05, 0.36, 0.7])),
      ...[...ROWS.flatMap((y): P2[] => [[y, COL], [y, -COL]]), [FUSE, -COL - 0.42] as P2].map(([y, z]) => ink(C.brass, cyl([D + 0.1, y, z], [D + 0.2, y, z], 0.17, 0.15, 10)))],
    { sourced: "On the dash panel in the engine compartment above the brake master cylinder, two rows of terminal screws with the fuse above them: shop manual supplement, p. 110.", need: "Photo of the breaker on the firewall with a ruler, and its ampere rating.", value: 2 });
    part(s, "interior_light_fuse", "steel", [14, 12, 0], [ink(C.steel, ...[-1, 1].flatMap((k) => [plain([D + 0.2, FUSE, k * 0.42], [0.2, 0.3, 0.2]), cyl([D + 0.38, FUSE, k * 0.42 - 0.14], [D + 0.38, FUSE, k * 0.42 + 0.14], 0.14, 0.14, 12)])), ink(C.glass, cyl([D + 0.38, FUSE, -0.3], [D + 0.38, FUSE, 0.3], 0.115, 0.115, 12))], { sourced: "In clips at the top of the circuit breaker block: shop manual supplement, p. 110.", need: "Rating and length printed on the fuse.", value: 3 });
  }, [0, 0, -LEAN]);
  // Stop light switch: on the end of the master cylinder, ahead of the block where the brake line leaves.
  const M: P3 = [MASTER[0] + MASTER_LENGTH - 5.9, MASTER[1], MASTER[2]];
  part(s, "stop_light_switch", "plastic", [16, 6, 0], [ink(C.steel, cyl([M[0] + 6.4, M[1], M[2]], [M[0] + 7.1, M[1], M[2]], 0.35, 0.35, 12)), ink(C.bakelite, cyl([M[0] + 7.1, M[1], M[2]], [M[0] + 8.0, M[1], M[2]], 0.55, 0.55, 16)), ...[-0.24, 0.24].map((d) => terminal(M[1], M[2] + d, M[0] + 8.0))], { sourced: "On the master cylinder: Ford's 1954 specification sheet.", need: "Photo of the master cylinder showing where the switch screws in.", value: 2 });
}

export function electricalDash() {
  gauges(speedometer());
  radio();
  firewall();
  for (const id of ["relay", "control_switch", "circuit_breaker"]) notModeled[`body_ps_${id}`] = "Only with the optional power seat, which this model does not have.";
}
