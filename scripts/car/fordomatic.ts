// The Fordomatic: flywheel, converter housing, case, oil pan, extension, rear support, and the throttle and shift linkage of the V8.
// Shapes and places come from pictures only, see research/fordomatic-pictures-2026-12-25.md: figures 1 to 8 on pages 59 to 63 of the shop manual supplement 7098-54, and
// photos taken under a 1954 Victoria (Sakowski Motors, DSCI numbers), measured with the frame drawing on p. 66 as the ruler. What no picture shows is left out, with a reason in not-modeled.ts.
import { C, arc, ball, box, circle, crisp, cyl, deg, flip, hex, ink, inFrame, lathe, part, pipe, ring, rod, slab, skin, spring, turn, type Geo, type P2, type P3 } from "./kit";
import { bolt } from "./fasteners";
import { COLUMN } from "./colors";
import { CARB_AT, ENGINE, LEAN, onEngine } from "./layout";
import { onColumn } from "./steering-column";

const s = "drivetrain", MANUAL = (figure: string, page: number) => `Shop manual supplement 7098-54, p. ${page}, ${figure}`, UNDER = "photos from below a 1954 Victoria (Sakowski Motors DSCI3773, 3825, 3826)";
/** Rear face of the crankshaft, along the engine from its middle bearing. */
const FLANGE = -10.75;
const PAINT = 0x2e3032, PRESSED = 0x3b3d3f, ROD = 0x8f9296;

/** A thin pressed sheet: the surface and its back, a little apart. */
const sheet = (rows: readonly (readonly P3[])[], off: P3): Geo[] => [skin(rows), flip(skin(rows.map((r) => r.map(([x, y, z]): P3 => [x + off[0], y + off[1], z + off[2]]))))];
/** Closed loops joined one to the next, the last one drawn in to its middle. */
function tub(loops: P3[][]): Geo {
  const last = loops[loops.length - 1], mid = [0, 1, 2].map((k) => last.reduce((a, p) => a + p[k], 0) / last.length) as unknown as P3;
  const inner = (t: number) => last.map((p): P3 => [mid[0] + (p[0] - mid[0]) * t, mid[1] + (p[1] - mid[1]) * t, mid[2] + (p[2] - mid[2]) * t]);
  return skin([...loops, inner(0.98), inner(0.5), inner(0.001)].map((l) => [...l, l[0]]));
}

function flywheel() {
  // Seen from behind, z to the right: figure 2. Radii are scaled from the circle of the crank bolts and agree with the circle of the housing bolts on the block.
  const PLATES = [22, 202].map(deg), HOLES = [147, 327].map(deg), polar = (r: number, a: number): P2 => [r * Math.cos(a), r * Math.sin(a)], x = FLANGE - 0.75;
  const rim = Array.from({ length: 180 }, (_, i) => polar(5.46 + 0.13 * Math.cos((i / 180) * Math.PI * 2 * 18), (i / 180) * Math.PI * 2));
  part(s, "standin_flywheel", "steel", [22, 0, 0], ink(C.steel,
    slab(rim, "x", x - 0.06, 0.12, { holes: [circle(0, 0, 3.3, 48), ...HOLES.map((a) => circle(...polar(4.9, a), 0.42, 20))] }),
    lathe([[3.3, x - 0.06], [3.1, x + 0.0], [2.75, x + 0.3], [2.35, FLANGE - 0.14], [1.95, FLANGE - 0.14], [0.98, FLANGE - 0.14], [0.98, FLANGE], [1.95, FLANGE], [2.45, FLANGE], [2.9, x + 0.35], [3.3, x + 0.06]], [0, 0, 0], "x", 60),
    ring([x, 0, 0], "x", 4.05, 4.2, 0.2, 60)),
  { sourced: `${MANUAL("figures 1 and 2", 59)}: a pressed wheel with a wavy edge, dished in the middle, and two holes opposite each other for reaching the converter's drain plugs. New for 1954. No teeth show on it in either figure, so the 146 tooth ring gear is on a part no picture shows.`, need: "Outside diameter of the flywheel, and a photo from below with the lower cover off, which would also show where the starter's ring gear sits.", value: 2 });
  part(s, "trans_fordomatic_drive_plates", "steel", [16, 0, 0], ink(PRESSED, ...PLATES.map((c) => {
    const p = (r: number, d: number) => polar(r, c + deg(d));
    return slab([p(4.4, -20), p(4.95, -27), p(5.55, -25), ...arc(...p(5.65, -20), 0.32, c + deg(-110), c + deg(30), 6), p(5.7, -10), ...arc(...p(5.65, 0), 0.32, c + deg(-70), c + deg(70), 6), p(5.7, 10), ...arc(...p(5.65, 20), 0.32, c + deg(-30), c + deg(110), 6), p(5.55, 25), p(4.95, 27), p(4.4, 20)], "x", x - 0.18, 0.11,
      { holes: [-20, 0, 20].map((d) => circle(...p(5.65, d), 0.17, 12)) });
  }), ...PLATES.flatMap((c) => [-14, 0, 14].map((d) => { const [z, y] = polar(4.68, c + deg(d)); return rod([x - 0.05, y, z], "x", 0.17, 0.42, 14); }))),
  { sourced: `${MANUAL("figures 1 and 2", 59)}: two, opposite each other near the edge of the flywheel, each held by three rivets. Three bolts through each drive the converter.` });
  part("engine", "trans_fordomatic_flywheel_bolts", "steel", [10, 0, 0], Array.from({ length: 6 }, (_, i) => { const [z, y] = polar(1.45, deg(28 + i * 60)); return bolt([FLANGE - 0.14, y, z], [-1, 0, 0], "7/16", 1); }),
    { sourced: `${MANUAL("figures 1 and 2", 59)}: six, one of the holes 0.100 to 0.102 in out of place so the wheel fits one way only. 75-85 lb-ft: p. 62.`, need: "Circle the bolts sit on, and their thread size.", value: 3 });
}

function housing() {
  part(s, "trans_converter_housing", "iron", [-14, 0, 0], [
    ink(C.cast, lathe(crisp([[7.6, -11.2], [9.0, -11.2], [9.25, -11.7], [9.25, -14.0], [8.8, -16.4], [6.9, -19.0], [5.6, -19.4], [5.6, -19.1], [6.7, -18.75], [8.5, -16.3], [8.95, -14.0], [8.95, -11.7], [7.6, -11.5], [7.6, -11.2]]), [0, 0, 0], "x", 72)),
    // Raised ribs on the underside, running back from the lower cover, and the scoop at the right rear.
    ink(C.cast, ...[-2.6, 0.8, 4.2].map((z) => cyl([-15.0, -8.9, z], [-18.6, -7.05, z * 1.12], 0.2, 0.16, 10)),
      ...sheet([[-14.2, -9.05], [-16.4, -8.4], [-19.6, -7.4]].map(([x, y], i): P3[] => [[x, y, 3.2 + i * 0.5], [x - 0.1, y, 6.4 + i * 0.7], [x - 0.2, y + 0.1, 8.3 + i * 1.2], [x - 0.3, y + 0.5, 8.9 + i * 1.25], [x - 0.5, y + 3.6, 9.2 + i * 1.2]]), [0, 0.16, -0.1])),
  ], { sourced: `Its underside, the ribs, and the opening for air at the right rear: ${UNDER}. The front edge is 11 in behind the middle of the engine, the lowest part 9.5 in below the crankshaft.`, need: "Photo of the converter housing from the left and from the right. The upper half is drawn round because no picture shows it.", value: 1 });
  const w: P3 = [-13.54, -9.45, 0.8];
  part(s, "trans_converter_housing_lower_cover", "steel", [-6, -14, 0], ink(PRESSED, slab([[-11.4, -4.6], [-11.4, 6.2], [-13.4, 5.9], [-14.7, 4.7], [-14.7, -3.1], [-13.4, -4.3]], "y", -9.42, 0.2, { holes: [[[-13.1, -1.7], [-13.1, 3.3], [-14.0, 3.3], [-14.0, -1.7]]] }),
    box([w[0], -9.12, w[2]], [1.3, 0.1, 5.6], 0.03), ring([w[0], -9.46, -2.4], "y", 0.2, 0.42, 0.08, 18), ring([w[0], -9.46, 4.0], "y", 0.2, 0.42, 0.08, 18)),
  { sourced: `Front edge of the housing's underside with a long recess, a bolt at each end: ${UNDER}. ${MANUAL("text", 62)} takes it off after the starter.`, need: "Photo of it from straight below with a ruler.", value: 2 });
  part(s, "trans_fdm_lower_front_plate_bolts", "steel", [-6, -20, 0], [-2.4, 4.0].map((z) => bolt([w[0], -9.5, z], [0, -1, 0], "3/8", 0.75)), { sourced: `The two that show in ${UNDER}. How many there are above them is not pictured.`, need: "Thread size, and the number of bolts.", value: 3 });
  // Air duct at the left: a mouth facing back and outward, turning in to the housing.
  const mouth = ([x, y, z]: P3, w: number, h: number, a: number): P3[] => circle(0, 0, 1, 24).map(([u, v]): P3 => { const p = (t: number) => Math.sign(t) * Math.abs(t) ** 0.6; return [x + p(u) * w * Math.sin(a), y + p(v) * h, z + p(u) * w * Math.cos(a)]; });
  const loops = [mouth([-19.0, -6.9, -9.9], 1.75, 1.55, deg(-12)), mouth([-17.4, -7.1, -9.4], 1.6, 1.35, deg(-20)), mouth([-15.7, -7.5, -7.9], 1.5, 1.2, deg(-50)), mouth([-14.9, -7.9, -6.0], 1.5, 1.05, deg(-75)), mouth([-14.7, -8.2, -3.8], 1.6, 0.9, deg(-88))].map((l) => [...l, l[0]]);
  part(s, "standin_converter_air_duct", "sheet", [-10, -14, -12], ink(PRESSED, skin(loops), flip(skin(loops)), pipe(loops[0], 0.09, 60, 8, false), box([-16.6, -8.95, -4.2], [1.9, 0.12, 1.3], 0.04), hex([-17.0, -9.02, -4.0], [0, -1, 0], 0.56, 0.24)),
    { sourced: `Bolted to the left of the converter housing, its mouth facing back: ${UNDER}. The parts data lists such a duct for the six only.`, need: "Photo of the duct from the left.", value: 3 });
}

/** Rounded rectangle around the oil pan at a height: x from the front to the rear, z half width. */
const around = (x0: number, x1: number, half: number, r: number, y: (x: number) => number): P3[] => {
  const q = ([[x0 - r, half - r, 0], [x1 + r, half - r, 90], [x1 + r, -half + r, 180], [x0 - r, -half + r, 270]] as P3[]).flatMap(([x, z, a]) => arc(x, z, r, deg(a), deg(a + 90), 5));
  return q.map(([x, z]) => [x, y(x), z]);
};
const FILL: P3 = [-22.73, -6.9, 5.6];

function caseAndPan() {
  const top = [...arc(0, 0.1, 5.4, deg(-8), deg(188), 30), [-6.2, -4.4], [-6.9, -4.6], [-6.9, -5.1], [6.9, -5.1], [6.9, -4.6], [6.2, -4.4]] as P2[];
  part(s, "standin_transmission", "iron", [-26, 0, 0], [
    ink(C.cast, slab(top, "x", -27.3, 8.0, { bevel: 0.12 }), lathe(crisp([[0, -27.2], [5.0, -27.2], [4.3, -29.8], [4.6, -29.8], [4.6, -30.4], [0, -30.4]]), [0, 0, 0], "x", 48),
      ...Array.from({ length: 8 }, (_, i) => turn(slab([[-0.14, 4.0], [0.14, 4.0], [0.14, 4.85], [-0.14, 4.85]], "x", -29.9, 2.6), "x", deg(22.5 + i * 45)))),
    // Extension: a long smooth taper with the seal pressed into its end.
    ink(C.cast, lathe(crisp([[2.0, -30.4], [4.6, -30.4], [4.6, -30.95], [3.7, -31.1], [3.1, -33.5], [2.1, -41.2], [2.25, -41.4], [2.25, -42.2], [1.6, -42.2]]), [0, 0, 0], "x", 48)), ink(C.rubber, lathe(crisp([[1.06, -42.15], [1.75, -42.15], [1.75, -42.4], [1.06, -42.4], [1.06, -42.15]]), [0, 0, 0], "x", 36)),
  ], { sourced: `Case above the pan: ${UNDER}. The extension is long, smooth and tapered, with ribs where the case meets it and the oil seal in its end: ${MANUAL("figure 8", 63)}. Its length follows from the 53.06 in drive shaft and the universal joint in the photos.`, need: "Photo of the case from the left, with the two levers, and from the right. Its sides and top are not in any picture, so they are drawn plain.", value: 1 });
  const flat = (y: number) => () => y, bottom = (x: number) => -8.52 + ((-19.2 - x) / 7.5) * 1.16;
  part(s, "standin_transmission_oil_pan", "enamel", [-26, -18, 0], ink(PAINT, slab(around(-18.9, -27.35, 6.9, 0.7, flat(0)).map(([x, , z]): P2 => [x, z]), "y", -5.32, 0.18),
    tub([around(-19.0, -26.95, 5.95, 0.75, flat(-5.3)), around(-19.05, -26.9, 5.85, 0.75, flat(-5.7)), around(-19.15, -26.8, 5.65, 0.8, (x) => bottom(x) + 0.35), around(-19.3, -26.65, 5.5, 0.8, (x) => bottom(x) + 0.06), around(-19.55, -26.4, 5.25, 0.75, bottom)])),
  { sourced: `Flat bottomed, deeper in front, with a flange all around: ${UNDER}. Measured there as 7.6 in front to rear and 11 in across at the bottom.`, need: "A ruler against the pan, front to rear and across.", value: 2 });
  const edge: P2[] = [[-19.5, 6.42], [-21.9, 6.42], [-24.5, 6.42], [-26.9, 6.42], [-27.0, 3.3], [-27.0, 0], [-19.2, 3.3], [-19.2, 0]];
  part(s, "trans_fdm_oil_pan_to_trans_case_bolts", "steel", [-26, -26, 0], [...edge, ...edge.filter(([, z]) => z > 0).map(([x, z]): P2 => [x, -z])].map(([x, z]) => bolt([x, -5.33, z], [0, -1, 0], "5/16", 0.7)), { sourced: `Around the flange of the pan, close to its corners: ${UNDER}.`, need: "How many bolts hold the pan (14 is an estimate) and their size.", value: 3 });
  // Filler tube: out of the right side of the pan, up to the bracket under the starter's side bolt.
  part(s, "trans_fluid_filler_tube", "steel", [-10, -8, 18], ink(ROD, hex([FILL[0], FILL[1], FILL[2]], "z", 1.15, 0.35), hex([FILL[0], FILL[1], FILL[2] + 0.5], "z", 1.3, 0.7),
    pipe([[FILL[0], FILL[1], 6.4], [FILL[0], FILL[1], 7.9], [FILL[0] + 0.4, FILL[1] + 0.5, 9.1], [FILL[0] + 1.4, FILL[1] + 2.0, 9.7], [-17.5, -2.6, 10.2], [-13, -0.6, 10.9], [-10.4, 0.8, 11.1], [-9.3, 1.7, 11.1]], 0.5, 70, 16)),
  { sourced: `A nut on the right side of the pan and a tube that turns up at once: ${UNDER}. A bracket under the side bolt of the starter holds it: shop manual supplement, p. 105.`, need: "Photo of the right side of the engine showing where the tube goes and where it ends. It is drawn only as far as the bracket.", value: 2 });
  part(s, "trans_fordomatic_dipstick_tube_bracket", "steel", [-8, -10, 24], ink(C.steel, ring([-10.4, 0.8, 11.1], [0.86, 0.5, 0.1], 0.5, 0.57, 0.6, 24), slab([[10.0, -0.35], [10.9, -0.35], [11.4, 0.35], [10.7, 0.55]], "x", -9.62, 0.1)),
    { sourced: "Under the side mounting bolt of the starter: shop manual supplement, p. 105, figure 2.", need: "Photo of this bracket from the right.", value: 3 });
  // Rear support on the crossmember.
  part(s, "standin_transmission_rear_support", "chassis", [-30, -14, 0], [ink(C.black, box([-31.4, -4.75, 0], [2.2, 0.35, 4.6], 0.08), slab([[-2.3, -4.8], [2.3, -4.8], [1.9, -3.5], [-1.9, -3.5]], "x", -32.3, 0.3), slab([[-2.3, -4.8], [2.3, -4.8], [1.9, -3.85], [-1.9, -3.85]], "x", -31.3, 0.3)), ink(C.rubber, box([-31.4, -5.28, 0], [2.0, 0.76, 4.0], 0.15, 2))],
    { sourced: `Between the case and the crossmember behind the pan, held from below by a bolt on the center line: ${UNDER}.`, need: "Photo of the support from the side, between the pan and the crossmember.", value: 2 });
  part(s, "trans_fdm_engine_rear_support_to_cross_member_bolts", "steel", [-30, -24, 0], bolt([-31.44, -6.05, 0], [Math.sin(LEAN), -1, 0], "1/2", 1.1, "lock"), { sourced: `One shows, on the center line: ${UNDER}. ${MANUAL("text", 62)} speaks of two.`, need: "Photo of the crossmember from straight below, to find the second bolt.", value: 3 });
}

/** Ends of the outer levers on the left of the case. */
const PIVOT: P3 = [-22.2, -2.6, -6.3], THROTTLE: P3 = [-20.9, -1.0, -7.75], MANUAL_END: P3 = [-23.4, -0.5, -7.1];
/** Rod with a threaded end, a lock nut and an eye or ball at the tip. */
const link = (a: P3, b: P3, r = 0.125): Geo[] => { const at = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], d: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return [cyl(a, b, r, r, 10), cyl(at(0.3), at(0.62), r * 2, r * 2, 12), hex(at(0.64), d, 0.4, 0.16), ball(a, r * 1.9, [1, 1, 1], 12), ball(b, r * 1.9, [1, 1, 1], 12)]; };

function linkage() {
  const levers = (tip: P3, z: number): Geo[] => { const a = Math.atan2(tip[1] - PIVOT[1], tip[0] - PIVOT[0]), l = Math.hypot(tip[1] - PIVOT[1], tip[0] - PIVOT[0]); return [turn(slab([...arc(0, 0, 0.55, deg(90), deg(270), 8), ...arc(l, 0, 0.32, deg(-90), deg(90), 8)], "z", -0.06, 0.12), "z", a).translate(PIVOT[0], PIVOT[1], z)]; };
  const NO_SIDE = "Photo of the left side of the transmission with both levers. The figure is a sketch from above, so their height and length are estimated.";
  inFrame(ENGINE, () => {
    part(s, "trans_outer_manual_lever", "steel", [-20, 0, -12], ink(C.steel, ...levers(MANUAL_END, -6.95), cyl([PIVOT[0], PIVOT[1], -5.6], [PIVOT[0], PIVOT[1], -7.1], 0.42, 0.42, 16)), { sourced: `${MANUAL("figure 3", 60)}: beside the throttle lever on the left of the case.`, need: NO_SIDE, value: 2 });
    part(s, "trans_outer_throttle_lever", "steel", [-20, 0, -16], ink(C.steel, ...levers(THROTTLE, -7.55), cyl([PIVOT[0], PIVOT[1], -7.1], [PIVOT[0], PIVOT[1], -7.75], 0.2, 0.2, 12)), { sourced: `${MANUAL("figure 3", 60)}: outside the manual lever, on the same center.`, need: NO_SIDE, value: 2 });
    // Accelerator rod: a shaft across the engine in a bracket behind the carburetor, an arm up to the carburetor and two arms at its left end.
    const X = -6.5, Y = 13.0, carb: P3 = [CARB_AT[0] - 0.53, CARB_AT[1] + 0.12, 2.75], up: P3 = [-2.3, Y + 3.0, 2.6], down: P3 = [X - 3.1, Y - 0.2, -4.9];
    part(s, "trans_accel_rod_assembly", "steel", [-10, 14, 0], ink(C.steel, pipe([[X, Y, -4.5], [X, Y, 1.0], [X + 0.1, Y + 0.5, 1.9], [X + 0.9, Y + 2.0, 2.4], [X + 2.1, Y + 2.95, 2.55], [X + 3.6, Y + 3.1, 2.6], up], 0.2, 60, 12), ball(up, 0.24, [1, 1, 1], 12),
      slab([[-0.42, -0.4], [0.42, -0.4], [0.3, 1.8], [-0.3, 1.8]], "z", -4.45, 0.12).translate(X - 0.15, Y, 0), slab([[0.35, -0.4], [0.35, 0.4], [-3.3, 0.1], [-3.3, -0.5]], "z", -4.6, 0.12).translate(X, Y, 0),
      box([X, Y - 0.75, -1.4], [1.3, 0.14, 4.2], 0.04), ...[-3.1, 0.4].map((z) => slab([[-0.5, -0.7], [0.5, -0.7], [0.32, 0.35], [-0.32, 0.35]], "z", z, 0.14).translate(X, Y, 0)), ...[-2.4, -0.4].map((z) => hex([X, Y - 0.68, z], "y", 0.56, 0.24))),
    { sourced: `${MANUAL("figures 3 and 5", 60)}: a rod turning in a bracket held by two bolts at the rear of the manifold, bent up to the carburetor link, with two arms at the other end.`, need: "Photo of the linkage behind the carburetor from the left, with the air cleaner off.", value: 2 });
    part(s, "trans_carb_connecting_link", "steel", [-4, 18, 6], ink(ROD, ...link(carb, up)), { sourced: `${MANUAL("figures 3 and 5", 60)}: an adjustable barrel with a lock nut, from the arm to the carburetor's throttle lever.`, need: "Length of the link.", value: 3 });
    part(s, "trans_throttle_control_rod", "steel", [-14, 4, -14], ink(ROD, pipe([down, [-10.9, 10.4, -5.8], [-12.1, 7.6, -8.0], [-14.6, 3.9, -9.5], [-17.6, 0.7, -9.3], [-19.6, -0.7, -8.2], THROTTLE], 0.155, 90, 10), ball(down, 0.24, [1, 1, 1], 12), ball(THROTTLE, 0.24, [1, 1, 1], 12)),
      { sourced: `${MANUAL("figures 3 and 5", 60)}: from the rear arm of the accelerator rod down to the outer throttle lever.`, need: "Photo of the rod from below, on the left of the converter housing.", value: 3 });
    part(s, "standin_throttle_return_spring", "steel", [-12, 6, -8], ink(C.steel, spring([down[0] + 0.15, down[1] - 0.45, -5.15], [down[0] - 0.35, down[1] - 2.5, -5.0], 0.26, 0.045, 14, 12, 6)), { sourced: `${MANUAL("figure 5", 61)}: hooked to the rear arm of the accelerator rod.`, need: "What the lower end of the spring hooks to.", value: 3 });
  }, [0, 0, LEAN]);

  // Cross shaft ahead of the firewall, in the car.
  const S: P3 = [37.4, 28.2, 0], over = onEngine([-6.8, 14.6, -4.6]), top: P3 = [S[0] + 0.5, S[1] + 2.0, -4.6], foot: P3 = [S[0] - 0.4, S[1] - 2.4, -10.2], pedal: P3 = [31.35, 21.2, -10.2];
  const arm = (from: P3, to: P3, z: number) => { const a = Math.atan2(to[1] - from[1], to[0] - from[0]), l = Math.hypot(to[1] - from[1], to[0] - from[0]); return turn(slab([...arc(0, 0, 0.36, deg(90), deg(270), 8), ...arc(l, 0, 0.24, deg(-90), deg(90), 8)], "z", -0.06, 0.12), "z", a).translate(from[0], from[1], z); };
  part(s, "trans_accel_cross_shaft", "steel", [-6, 10, -4], ink(C.steel, cyl([S[0], S[1], -3.2], [S[0], S[1], -10.8], 0.25, 0.25, 14), arm(S, top, -4.45), arm(S, foot, -10.05), ...[-3.6, -9.2].flatMap((z) => [ring([S[0], S[1], z], "z", 0.25, 0.42, 0.5, 18), box([36.4, S[1] - 0.1, z], [1.7, 0.7, 0.14], 0.03)])),
    { sourced: `${MANUAL("figure 3", 60)}: a shaft across the car between the engine and the pedal, one arm to the accelerator rod and one to the pedal.`, need: "Photo of the firewall behind the engine, left of the middle, showing this shaft and what holds it.", value: 2 });
  part(s, "trans_cross_shaft_to_rod_link", "steel", [-8, 14, -4], ink(ROD, ...link(over, top)), { sourced: `${MANUAL("figures 3 and 5", 60)}.`, need: "Length of the link.", value: 3 });
  part(s, "trans_accel_pedal_rod", "steel", [-10, 2, -4], ink(ROD, pipe([pedal, [33.2, 22.6, -10.2], [35.2, 24.2, -10.2], foot], 0.14, 30, 10), ball(pedal, 0.25, [1, 1, 1], 12), ball(foot, 0.22, [1, 1, 1], 12)), { sourced: `${MANUAL("figure 3", 60)}: from the cross shaft through the toe board to the pedal. The middle of its ball is 3 13/16 in above the toe board: p. 61.`, need: "Photo of the hole in the toe board, from inside with the pedal lifted.", value: 3 });

  // Shift linkage on the steering column.
  const T = 9.4, tube: P3 = [0.75, 0, 1.25], turned = deg(71), tip: P3 = [tube[0] + 3 * Math.cos(turned), T, tube[2] + 3 * Math.sin(turned)];
  part(s, "trans_shift_selector_tube", "interior", [4, 6, 0], ink(COLUMN, onColumn(cyl([tube[0], T - 0.4, tube[2]], [tube[0], 35.6, tube[2]], 0.34, 0.34, 18)), ...[T + 1.2, 33.4].map((y) => onColumn(slab([...arc(0, 0, 1.12, deg(120), deg(330), 14), ...arc(tube[0], tube[2], 0.52, deg(-30), deg(150), 10)], "y", y, 0.5, { holes: [circle(0, 0, 0.96, 24), circle(tube[0], tube[2], 0.34, 16)] })))),
    { sourced: `${MANUAL("figure 3", 60)}: beside the steering gear tube, from the shift lever down to the selector arm. Its upper end shows next to the column in a photo of a 1954 Victoria (Sakowski Motors DSCI3994).`, need: "Photo of the steering column from below the dash and from the engine side.", value: 2 });
  part(s, "trans_selector_arm", "steel", [4, 2, 8], [onColumn(ink(C.steel, turn(slab([...arc(0, 0, 0.6, deg(90), deg(270), 8), ...arc(3.0, 0, 0.45, deg(-90), deg(90), 8)], "y", T, 0.16), "y", -turned).translate(tube[0], 0, tube[2]))), onColumn(ink(C.rubber, ring([tip[0], T + 0.08, tip[2]], "y", 0.18, 0.36, 0.42, 20)))],
    { sourced: `${MANUAL("figures 3 and 4", 60)}: a flat arm at the lower end of the selector tube, reaching toward the engine beside the end of the rocker cover, with a rubber grommet for the pin of the shift rod.`, need: "Photo of the lower end of the steering column from above, with the hood open.", value: 2 });
  const pin = onColumn([tip[0], T + 0.5, tip[2]] as P3), end = onEngine(MANUAL_END);
  part(s, "trans_manual_shift_rod", "steel", [-10, -4, -10], ink(ROD, pipe([[pin[0] - 0.9, pin[1] - 0.2, pin[2]], [pin[0] - 2.6, pin[1] - 0.8, pin[2] + 0.05], [36.0, 19.6, pin[2] + 0.1], [32.6, 17.6, -9.0], [30.6, 16.5, -7.8], end], 0.19, 70, 10), ball(end, 0.26, [1, 1, 1], 12),
    ...[-0.32, 0.32].map((k) => box([pin[0] - 0.4, pin[1] - 0.05 + k * 0.8, pin[2] + k * 0.1], [1.4, 0.1, 0.55], 0.03)), hex([pin[0] - 1.1, pin[1] - 0.25, pin[2]], [-1, -0.3, 0], 0.6, 0.25), cyl([pin[0], pin[1] - 0.6, pin[2]], [pin[0], pin[1] + 0.5, pin[2]], 0.17, 0.17, 12)),
  { sourced: `${MANUAL("figures 3 and 4", 60)}: a clevis with a lock nut and a pin in the selector arm, and a bent rod to the outer manual lever.`, need: "Photo of the rod from below, left of the converter housing.", value: 3 });
  part("electrical", "standin_neutral_start_switch", "steel", [6, -4, 6], [onColumn(ink(C.steel, slab([[-0.4, 0.8], [0.9, 0.8], [1.9, 2.6], [1.5, 3.4], [0.6, 3.2]], "y", T - 1.45, 0.09))), onColumn(ink(C.alu, cyl([1.2, T - 1.4, 2.7], [1.2, T - 2.3, 2.7], 0.55, 0.55, 20), cyl([1.2, T - 1.4, 2.7], [1.2, T - 1.0, 2.7], 0.13, 0.13, 10))), onColumn(ink(C.bakelite, slab([[0.4, 2.0], [2.0, 2.0], [2.0, 3.4], [0.4, 3.4]], "y", T - 2.45, 0.15))), onColumn(ink(C.brass, ...[0.8, 1.6].map((x) => cyl([x, T - 2.4, 2.7], [x, T - 2.8, 2.7], 0.1, 0.1, 10))))],
    { sourced: `${MANUAL("figure 4", 60)}: on a bracket on the steering column, just below the selector arm, with two terminals.`, need: "Photo of the switch from above, with the wire colors in view.", value: 2 });
}

export function fordomatic() {
  inFrame(ENGINE, () => { flywheel(); housing(); caseAndPan(); }, [0, 0, LEAN]);
  linkage();
}
