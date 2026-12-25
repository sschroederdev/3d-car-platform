// Charging, starting and ignition hardware: the main units on the engine, their inner parts, and the terminals the wires will meet.
// Sourced: pinion teeth and gear mesh, belt length and pulley (which place the generator), distributor shaft size and gear height. Shapes follow
// the figures of the shop manual supplement 7098-54, p. 38 to 47 and p. 105 to 108. No wires: none of their routes are entered yet.
import { C, box, circle, crisp, cyl, deg, fuse, gear, hex, ink, inFrame, lathe, mirror, notModeled, part, pipe, ring, slab, solid, spring, turn, type Geo, type P2, type P3 } from "./kit";
import { BELT_X, GEN_PULLEY, GEN_Y, GEN_Z } from "./engine";
import { ENGINE, LEAN as ENGINE_LEAN } from "./layout";
import { PLUG, PLUG_TILT } from "./solidcraft/engine-parts";

const s = "electrical";

/** Outline of a plate with a round end at each [x, y, radius]: the tight band around those circles. */
const hull = (...ends: P3[]): P2[] => {
  const p = ends.flatMap(([x, y, r]) => circle(x, y, r, 24)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q: P2[]) => q.reduce<P2[]>((h, c) => { while (h.length > 1 && (h.at(-1)![0] - h.at(-2)![0]) * (c[1] - h.at(-2)![1]) - (h.at(-1)![1] - h.at(-2)![1]) * (c[0] - h.at(-2)![0]) <= 1e-9) h.pop(); return [...h, c]; }, []).slice(0, -1);
  return [...half(p), ...half([...p].reverse())];
};
/** Terminal stud with its nut, on an insulator: from `at` along `dir`. */
const stud = (at: P3, dir: P3, r: number, len: number, metal: number = C.brass): Geo[] => {
  const go = (k: number): P3 => [at[0] + dir[0] * k, at[1] + dir[1] * k, at[2] + dir[2] * k];
  return [ink(C.bakelite, cyl(at, go(len * 0.25), r * 2.2, r * 2.2, 12)), ink(metal, cyl(at, go(len), r, r, 8), hex(go(len * 0.25), dir, r * 3.6, r * 1.8))];
};
/** Slotted screw head on a lock washer. */
const screw = (at: P3, r: number): Geo[] => [ink(C.steel, cyl(at, [at[0], at[1] + 0.03, at[2]], r * 1.15, r * 1.15, 10), cyl([at[0], at[1] + 0.03, at[2]], [at[0], at[1] + 0.1, at[2]], r, r * 0.9, 10)), ink(C.castDark, box([at[0], at[1] + 0.1, at[2]], [r * 1.7, 0.012, 0.03], 0.002))];

function generator() {
  // The sourced 44.0 in belt fixes where the pulley is. Everything here is in the generator's own frame: x along the shaft, 0 at the engine's middle bearing.
  const X = BELT_X, b = X - 1.3, pivot: P2 = [1.675, 2.306], low: P2 = [-2.5, -1.0], front = b - 0.65, rear = b - 7.95;
  const at = (z: number, y: number): P2 => [z - GEN_Z, y - GEN_Y], head = at(7.3, 7.2), face = at(6.3, 4.5), arm = at(5.2, 2.9);
  const terminals = [-5, -36].map((a): P3 => [0, Math.cos(deg(a)), Math.sin(deg(a))]);
  inFrame([0, GEN_Y, GEN_Z], () => {
    part(s, "generator", "enamel", [10, -6, 18], [
      solid("generator", (n) => !/^(Ear|TopEar|Terminal)/.test(n)).translate(b, 0, 0),
      ink(C.black, slab(hull([0, 0, 2.28], [...pivot, 0.38], [...low, 0.38]), "x", front, 0.18, { holes: [circle(...pivot, 0.17, 12), circle(...low, 0.17, 12), circle(0, 0, 1.0, 20)] }), slab(hull([0, 0, 2.22], [...pivot, 0.38]), "x", rear, 0.18, { holes: [circle(...pivot, 0.17, 12), circle(0, 0, 1.0, 20)] })),
      // Fan: a flat star with a blade bent back at every point.
      ink(C.steel, slab(Array.from({ length: 24 }, (_, i): P2 => { const r = i % 2 ? 1.55 : 2.35, a = (i / 24) * Math.PI * 2; return [r * Math.sin(a), r * Math.cos(a)]; }), "x", X - 0.86, 0.06), ...Array.from({ length: 12 }, (_, i) => turn(box([X - 1.02, 1.95, 0.02], [0.34, 0.75, 0.05], 0.01), "x", (i / 12) * Math.PI * 2)), cyl([X - 0.8, 0, 0], [X - 0.38, 0, 0], 0.6, 0.6, 16), ring([X + 0.32, 0, 0], "x", 0.3, 0.6, 0.1, 16), hex([X + 0.37, 0, 0], "x", 0.95, 0.35)),
      ...terminals.flatMap((t) => stud([b - 7.46, t[1] * 2.14, t[2] * 2.14], t, 0.1, 0.72)),
    ], { sourced: "The 44.0 in belt and the pulley ratio set where it sits: it turns at twice crank speed. Hung by the upper outer corner of its end plates, as in the shop manual supplement, p. 106. The upper corner is drawn closer in than pictured, to clear the front spark plug.", need: "Length and diameter of the body, and a photo from behind showing where the ARM and FLD terminals are.", value: 1 });
    part(s, "generator_pulley_v8", "steel", [18, -6, 18], ink(C.steel, lathe(crisp([[0.34, -0.38], [0.75, -0.38], [0.85, -0.28], [1.5, -0.28], [1.5, -0.24], [GEN_PULLEY - 0.36, -0.06], [GEN_PULLEY - 0.36, 0.06], [1.5, 0.24], [1.5, 0.28], [1.38, 0.3], [0.85, 0.12], [0.7, 0.27], [0.34, 0.27], [0.34, -0.38]]), [X, 0, 0], "x", 34)), { sourced: "3.0 in outside: shop manual supplement, p. 157. Dished front face with a fan behind it, p. 106.", need: "Width of the pulley and how far it stands out from the generator.", value: 3 });
    part(s, "generator_armature_v8", "steel", [4, -6, 18], [
      ink(C.steel, cyl([b - 8.6, 0, 0], [X + 0.95, 0, 0], 0.33, 0.33, 14)), ink(C.castDark, gear([b - 3.2, 0, 0], "x", 1.36, 19, 3.2, 0.12)),
      ink(C.copper, lathe([[0.34, -4.95], [0.95, -4.85], [1.2, -4.8], [0.34, -4.8]], [b, 0, 0], "x", 20), lathe([[0.34, -1.6], [1.2, -1.6], [0.95, -1.35], [0.34, -1.25]], [b, 0, 0], "x", 20), gear([b - 6.05, 0, 0], "x", 0.8, 28, 1.3, 0.03)),
    ], { sourced: "Inside the generator. Only its part number is published: shop manual supplement, p. 157.", need: "Length and diameter of the iron core and of the copper ring, if the generator is ever apart.", value: 3 });

    // Mounting: a plate on two long bolts, a tube back from it for the pivot bolt, and a slotted arm to set the belt.
    part(s, "generator_bracket_v8", "iron", [4, 4, 10], ink(C.cast,
      slab(hull([...pivot, 0.36], [...head, 0.38], [...face, 0.36]), "x", front - 0.2, 0.2, { holes: [pivot, head, face].map((p) => circle(...p, 0.16, 12)) }), ring([(front - 0.2 + rear + 0.18) / 2, pivot[1], pivot[0]], "x", 0.16, 0.25, front - 0.2 - rear - 0.18, 14),
      ring([(9.85 + front - 0.2) / 2, head[1], head[0]], "x", 0.17, 0.34, front - 0.2 - 9.85, 14), ring([(9.6 + front - 0.2) / 2, face[1], face[0]], "x", 0.17, 0.34, front - 0.2 - 9.6, 14)),
    { sourced: "Two bolts into the front of the engine and one through the top corner of the generator: shop manual supplement, p. 106, figure 4. Its size and the depth of the bracket are estimated.", need: "Photo of the generator bracket from the front and from the right.", value: 2 });
    part(s, "generator_adjusting_arm", "iron", [12, -2, 6], ink(C.cast, slab(hull([...low, 0.38], [arm[0] - 0.55, arm[1] + 0.56, 0.38]), "x", front - 0.2, 0.2, { holes: [circle(...low, 0.17, 12), hull([arm[0] - 0.45, arm[1] + 0.46, 0.17], [arm[0] + 0.9, arm[1] - 0.92, 0.17])] }), ring([(9.6 + front - 0.2) / 2, arm[1], arm[0]], "x", 0.17, 0.34, front - 0.2 - 9.6, 14)), { sourced: "Slotted, from the lower inner corner of the generator up to the front of the engine: shop manual supplement, p. 106, figure 4.", need: "Length of the arm and of its slot.", value: 3 });
    const bolt = ([z, y]: P2, from: number, to: number, nut = false) => [cyl([from, y, z], [to, y, z], 0.16, 0.16, 10), ring([to + 0.03, y, z], "x", 0.16, 0.38, 0.06, 14), hex([to + 0.06, y, z], "x", 0.56, 0.24), ...(nut ? [hex([from + 0.3, y, z], [-1, 0, 0], 0.56, 0.26)] : [])];
    part(s, "generator_mounting_bolts", "steel", [16, 4, 12], ink(C.steel, ...bolt(pivot, rear - 0.3, front + 0.18, true), ...bolt(head, 9.0, front), ...bolt(face, 8.8, front), ...bolt(arm, 8.8, front), ...bolt(low, front - 0.5, front + 0.18, true)), { sourced: "Five heads show in the shop manual supplement, p. 106, figure 4: two on the bracket, one at the pivot, one in the slot of the arm and the corner the arm hangs from.", need: "Thread and length of each bolt.", value: 3 });
  });
}

function starter() {
  // Nine teeth in mesh with the 146 of the ring gear, so its center line is 7.56 in from the crank. Own frame: +x to the front, the pinion at the origin.
  const cd = (7.12 * (146 + 9)) / 146, y = -0.6, z = Math.sqrt(cd * cd - y * y), out: P3 = [0, 0.4, 0.917];
  inFrame([-10.75 - 0.42, y, z], () => {
    part(s, "starter", "enamel", [0, -12, 20], [solid("starter", (n) => !/^(MountBolt1|Insulator|Stud)$/.test(n)), ...stud([6.3, 0.86, 1.97], out, 0.17, 1.0, C.copper)], { sourced: "At the right rear, mounted at its rear end, the cable terminal toward the front, its body beside the wall of the block below the spark plugs: shop manual supplement, p. 105, figure 2.", need: "Length and diameter of the body.", value: 2 });
    part(s, "starter_side_mounting_bolt", "steel", [-6, -12, 26], ink(C.steel, hex([1.23, 0, 2.9], "x", 0.75, 0.32), ring([1.2, 0, 2.9], "x", 0.2, 0.44, 0.06, 16), cyl([0.1, 0, 2.9], [1.2, 0, 2.9], 0.2, 0.2, 10)), { sourced: "On the outer side of the starter, facing forward. With Fordomatic it also holds the dipstick tube bracket: shop manual supplement, p. 105, figure 2.", need: "Thread and length of the bolt.", value: 3 });
    part(s, "starter_seal", "rubber", [-8, -12, 14], ink(C.rubber, ring([0.67, 0, 0], "x", 1.66, 2.42, 0.16, 32)), { sourced: "Rubber, between the starter and the engine: shop manual supplement, p. 105. The page does not show its shape, so it is drawn as a plain ring.", need: "Photo or a trace of the seal.", value: 3 });
    part(s, "starter_drive", "steel", [-12, -12, 20], [
      ink(C.alu, gear([0, 0, 0], "x", (7.12 * 9) / 146, 9, 0.7, 0.16, 0.23)), ink(C.steel, ring([0.5, 0, 0], "x", 0.23, 0.5, 0.3, 18), ring([0.95, 0, 0], "x", 0.23, 0.72, 0.6, 20), ring([1.5, 0, 0], "x", 0.23, 0.6, 0.14, 18)), ink(C.castDark, spring([1.3, 0, 0], [2.2, 0, 0], 0.5, 0.07, 4, 10, 5)), ink(C.steel, ring([2.28, 0, 0], "x", 0.23, 0.6, 0.16, 18)),
    ], { sourced: "Bendix Folo-Thru, nine teeth, made for a ring gear of 146: shop manual supplement, p. 158. Only the teeth are published, the rest is estimated.", need: "Photo of the drive with the starter out.", value: 3 });
    part(s, "starter_armature", "steel", [6, -12, 20], [
      ink(C.steel, cyl([-1.3, 0, 0], [9.6, 0, 0], 0.22, 0.22, 12)), ink(C.castDark, gear([4.5, 0, 0], "x", 1.3, 21, 2.6, 0.12)),
      ink(C.copper, lathe([[0.23, 2.6], [0.9, 2.7], [1.2, 3.2], [0.23, 3.2]], [0, 0, 0], "x", 20), lathe([[0.23, 5.8], [1.2, 5.8], [0.9, 6.3], [0.23, 6.4]], [0, 0, 0], "x", 20), gear([7.3, 0, 0], "x", 0.85, 26, 1.5, 0.03)),
    ], { sourced: "Inside the starter. Only its part number is published: shop manual supplement, p. 158.", need: "Length and diameter of the core and the commutator, if the starter is ever apart.", value: 3 });
    // A pole piece on each side with the winding around it.
    const pad = (r0: number, r1: number, half: number, n = 10): P2[] => { const at = (r: number, k: number): P2 => { const a = deg(-half + (2 * half * k) / n); return [r * Math.cos(a), r * Math.sin(a)]; }; return [...Array.from({ length: n + 1 }, (_, k) => at(r1, k)), ...Array.from({ length: n + 1 }, (_, k) => at(r0, n - k))]; };
    const field = fuse([ink(C.castDark, slab(pad(1.44, 2.12, 38), "x", 3.4, 2.2)), ink(C.copper, slab(pad(1.62, 2.0, 62), "x", 3.05, 0.34), slab(pad(1.62, 2.0, 62), "x", 5.61, 0.34), ...[-1, 1].map((k) => slab(pad(1.62, 2.0, 11, 4), "x", 3.3, 2.4).rotateX(-k * deg(51))))]);
    part(s, "starter_field_coil_lh", "steel", [4, -12, 12], mirror(field), { sourced: "Inside the starter case. A left and a right one are listed in the shop manual supplement, p. 158. Which side each name means is not said there, so left is taken as the car's left.", need: "Photo of the inside of the case, if the starter is ever apart.", value: 3 });
    part(s, "starter_field_coil_rh", "steel", [4, -12, 28], field, { sourced: "Inside the starter case, the twin of the left one: shop manual supplement, p. 158." });
    part(s, "starter_brushes", "steel", [10, -12, 20], [45, 135, 225, 315].flatMap((a) => [ink(C.castDark, box([7.3, 0.87 + 0.2275, 0], [0.7, 0.455, 0.4], 0.02)), ink(C.brass, box([7.3, 1.45, 0], [0.8, 0.22, 0.1], 0.02), box([7.78, 1.2, 0], [0.06, 0.6, 0.5], 0.01))].map((g) => turn(g, "x", deg(a)))), { sourced: "0.455 in long when new: shop manual supplement, p. 158. They sit under the band at the front end. Four are drawn, the page gives no count.", need: "How many brushes there are, and their width and thickness.", value: 3 });
  });
}

/** Distributor frame: on the pad, leaning to the passenger side. Placed so the gear, at Ford's distance below the pad, meets the gear on the cam. */
const DIST: P3 = [-9.35, 9.91, 2.86], LEAN = deg(15), CAN = deg(-24), PAD = -1.15, RIM = 2.2, PLATE = 1.26;

function distributor() {
  const BROWN = 0x5d2a1a, up = (y: number): P3 => [-6, y, 8], side = (a: number, r: number, y: number): P3 => [r * Math.sin(deg(a)), y, r * Math.cos(deg(a))];
  // Points read off figure 6 on p. 41, which looks down into the housing: pixels to [x, z], the vacuum can to +z.
  const f = (px: number, py: number): P2 => [(490 - py) / 152, (px - 640) / 152], f3 = (px: number, py: number, y: number): P3 => [f(px, py)[0], y, f(px, py)[1]];
  inFrame(DIST, () => {
    // Turned about the shaft only as the hold down clamp is: straight ahead.
    part(s, "standin_distributor_pad", "engine", up(4), ink(C.block, slab(hull([0, 0, 0.95], [1.5, 0, 0.42]), "y", PAD - 2.0, 2.0, { holes: [circle(0, 0, 0.6, 20)] })), { need: "Photo of the rear of the engine with the distributor out, showing the pad it stands on.", value: 3 });
    part(s, "dist_v8_hold_down_clamp_bolt", "steel", [-2, 20, 8], ink(C.steel, slab(hull([0, 0, 1.05], [1.5, 0, 0.42]), "y", PAD + 0.4, 0.14, { holes: [circle(0, 0, 0.82, 24), circle(1.5, 0, 0.17, 12)] }), ring([1.5, PAD + 0.2, 0], "y", 0.17, 0.36, 0.4, 14), cyl([1.5, PAD - 0.8, 0], [1.5, PAD + 0.56, 0], 0.16, 0.16, 10), hex([1.5, PAD + 0.54, 0], "y", 0.56, 0.25)), { sourced: "A clamp and one cap screw at the rear of the block: shop manual supplement, p. 45. The side the screw is on is estimated.", need: "Photo of the clamp and its screw.", value: 3 });
  }, [LEAN, 0, 0]);
  inFrame(DIST, () => {
    const R = 2.0;
    part(s, "distributor", "iron", up(22), [
      ink(C.cast, lathe(crisp([[0.37, -2.7], [0.5, -2.7], [0.55, PAD], [0.95, PAD], [0.95, PAD + 0.4], [0.8, PAD + 0.4], [0.83, 0.35], [1.88, 0.9], [R, 1.1], [R, RIM], [1.87, RIM], [1.87, 1.12], [1.75, 0.98], [0.9, 0.6], [0.37, 0.6], [0.37, -2.7]]), [0, 0, 0], "y", 36), box([0.4, 0.92, 1.75], [0.5, 0.36, 0.3], 0.05), cyl([...side(70, 1.95, 1.5)], [...side(70, 2.08, 1.5)], 0.2, 0.2, 12)),
      // Two spring clamps, hinged on the side of the housing, hold the cap.
      ink(C.steel, ...[150, 330].map((a) => pipe([side(a, 2.06, 1.2), side(a, 2.1, 1.7), side(a, 2.12, 2.3), side(a, 2.06, 2.62), side(a, 1.93, 2.72)], 0.055, 10, 6)), ...[150, 330].map((a) => cyl(side(a, 1.98, 1.2), side(a, 2.12, 1.2), 0.12, 0.12, 10))),
    ], { sourced: "Ford Loadomatic, vacuum advance only, at the rear of the block. Shape from the shop manual supplement, p. 41 to 46. Its height follows from the gear, 4.99 in below the mounting pad (p. 47), meeting the gear on the camshaft. The lean and the size of the housing are estimated.", need: "Photo from the passenger side with the air cleaner off, and the diameter of the cap.", value: 1 });
    part(s, "dist_v8_cap", "plastic", up(46), [ink(BROWN, lathe(crisp([[1.8, RIM], [2.04, RIM], [2.04, 2.5], [1.95, 2.6], [1.87, 3.15], [1.58, 3.45], [0, 3.5]]), [0, 0, 0], "y", 32), lathe(crisp([[0, 3.2], [1.45, 3.1], [1.7, 2.9], [1.8, RIM]]), [0, 0, 0], "y", 32)), solid("distributor", (n) => n.startsWith("Tower")), ink(C.brass, ...Array.from({ length: 8 }, (_, i) => box(side(i * 45, 1.32, 3.0), [0.14, 0.3, 0.14], 0.02)), cyl([0, 3.02, 0], [0, 3.25, 0], 0.1, 0.1, 8))], { sourced: "Eight sockets around the coil socket: shop manual supplement, p. 39 and 44.", need: "Outside diameter and height of the cap, and where the socket marked 1 is.", value: 2 });
    part(s, "dist_v8_rotor", "plastic", up(41), [ink(C.bakelite, slab(hull([0, 0, 0.5], [0, 1.0, 0.2]), "y", 2.5, 0.16), slab(hull([0, 0, 0.5], [0, -0.45, 0.42]), "y", 2.5, 0.16), ring([0, 2.36, 0], "y", 0.24, 0.42, 0.36, 18), cyl([0, 2.54, 0], [0, 2.76, 0], 0.4, 0.3, 16)), ink(C.brass, box([0, 2.7, 0.6], [0.2, 0.05, 1.1], 0.01), cyl([0, 2.76, 0], [0, 3.02, 0], 0.13, 0.05, 8))], { sourced: "Sits on top of the cam: shop manual supplement, p. 44, figure 11. Which way it points is not worked out.", need: "Length of the rotor.", value: 3 });
    part(s, "dist_v8_cam_upper_shaft", "steel", up(37), ink(C.bright, cyl([0, 0.1, 0], [0, 1.5, 0], 0.233, 0.233, 14), slab(circle(0, 0, 0.67, 8), "y", 1.5, 0.34), cyl([0, 1.84, 0], [0, 1.96, 0], 0.36, 0.36, 14), cyl([0, 1.96, 0], [0, 2.5, 0], 0.24, 0.22, 14)), { sourced: "Eight-sided cam on the upper half of the shaft: shop manual supplement, p. 41 and 44.", need: "Across the cam, flat to flat.", value: 3 });
    part(s, "dist_v8_shaft", "steel", up(17), ink(C.bright, cyl([0, -6.14, 0], [0, 0.1, 0], 0.234, 0.234, 16), box([0, -6.3, 0], [0.4, 0.36, 0.16], 0.02)), { sourced: "0.4675 in across at the bushing, the smallest Ford allows: shop manual supplement, p. 46. The tang at the bottom, which turns the oil pump shaft, is square to the gear pin (p. 47).", need: "Length of the shaft and size of the tang.", value: 3 });
    part(s, "dist_v8_bushing", "steel", up(29), ink(0xa8834a, lathe(crisp([[0.236, -0.9], [0.365, -0.9], [0.365, 0.62], [0.46, 0.62], [0.46, PLATE - 0.06], [0.365, PLATE - 0.06], [0.365, 1.42], [0.236, 1.42], [0.236, -0.9]]), [0, 0, 0], "y", 22)), { sourced: "0.4690 in inside at most: shop manual supplement, p. 46. It stands up through the floor of the housing and carries the breaker plate.", need: "Length and outside diameter.", value: 3 });
    part(s, "dist_v8_gear", "steel", up(8), ink(C.steel, gear([0, -5.74, 0], "y", 0.5, 14, 0.8, 0.14, 0.234), ring([0, -5.19, 0], "y", 0.234, 0.4, 0.3, 18)), { sourced: "Its bottom face is 4.991 to 4.996 in below the mounting pad: shop manual supplement, p. 47.", need: "Tooth count and outside diameter of the gear.", value: 3 });
    part(s, "dist_v8_gear_pin", "steel", [-6, 8, 13], ink(C.bright, cyl([0, -5.19, -0.43], [0, -5.19, 0.43], 0.0625, 0.0625, 8)), { sourced: "1/8 in, through the shoulder of the gear, peened: shop manual supplement, p. 46 and 47." });
    part(s, "dist_v8_collar", "steel", up(13), ink(C.steel, ring([0, -2.932, 0], "y", 0.234, 0.44, 0.42, 20)), { sourced: "Between the housing and the gear, with 0.020 to 0.024 in of play under the housing: shop manual supplement, p. 47.", need: "Diameter and height of the collar.", value: 3 });
    part(s, "dist_v8_collar_pin", "steel", [-6, 13, 13], ink(C.bright, cyl([0, -2.94, -0.47], [0, -2.94, 0.47], 0.0625, 0.0625, 8)), { sourced: "1/8 in, peened: shop manual supplement, p. 46 and 47." });

    const plate = ([[400, 380], [480, 330], [640, 205], [690, 215], [740, 290], [840, 325], [890, 430], [900, 560], [815, 665], [690, 745], [580, 740], [470, 690], [400, 620]] as P2[]).map(([x, y]) => f(x, y));
    part(s, "dist_v8_breaker_plate", "steel", up(31), [ink(C.steel, slab(plate, "y", PLATE - 0.06, 0.06, { holes: [circle(0, 0, 0.38, 20), [f(540, 325), f(615, 300), f(625, 330), f(550, 360)], [f(668, 315), f(700, 305), f(765, 350), f(735, 375)]] })), ink(C.brass, ...([[600, 325], [660, 222], [690, 268], [835, 345]] as P2[]).map(([x, y]) => cyl(f3(x, y, PLATE), f3(x, y, PLATE + 0.3), 0.07, 0.07, 8)), cyl(f3(740, 355, PLATE - 0.2), f3(740, 355, PLATE + 0.3), 0.07, 0.07, 8), cyl(f3(600, 325, PLATE - 0.2), f3(600, 325, PLATE), 0.07, 0.07, 8))], { sourced: "Outline and slots read off the shop manual supplement, p. 41, figure 6.", need: "Photo straight down into the distributor with the cap and rotor off.", value: 3 });
    part(s, "dist_v8_breaker_plate_lock_ring", "steel", up(33), ink(C.bright, lathe(crisp([[0.365, 0], [0.47, 0], [0.47, 0.05], [0.365, 0.05], [0.365, 0]]), [0, PLATE + 0.005, 0], "y", 20, deg(15), deg(330))), { sourced: "Holds the plate down on the bushing: shop manual supplement, p. 46." });
    const coil = (a: P2, b: P2, r: number) => { const y = PLATE + 0.2, p = f3(...a, y), q = f3(...b, y), at = (t: number): P3 => [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]; return ink(C.castDark, spring(at(0.22), at(0.78), r, 0.02, 6, 8, 4), cyl(p, at(0.24), 0.02, 0.02, 5), cyl(at(0.76), q, 0.02, 0.02, 5)); };
    part(s, "dist_v8_primary_spring", "steel", [-3, 35, 11], coil([740, 355], [835, 345], 0.08), { sourced: "The small one, next to the points: shop manual supplement, p. 41 and 46." });
    part(s, "dist_v8_secondary_spring", "steel", [-3, 35, 6], coil([600, 325], [660, 222], 0.12), { sourced: "Shop manual supplement, p. 41, figure 6." });
    // Points: bracket with the fixed contact, the arm on its pivot riding the cam, and the terminal block.
    const Y = PLATE + 0.36, c = f3(790, 462, Y), v = f3(665, 685, Y), n: P3 = [Math.SQRT1_2, 0, -Math.SQRT1_2];
    part(s, "dist_v8_point_assembly", "steel", up(36), [
      ink(C.steel, slab([[840, 450], [880, 560], [800, 640], [690, 735], [600, 735], [590, 670], [690, 640], [770, 540], [790, 480]].map(([x, y]) => f(x, y)), "y", PLATE, 0.05), box([c[0] + 0.12, PLATE + 0.23, c[2] + 0.03], [0.06, 0.46, 0.22], 0.01), cyl([v[0], PLATE, v[2]], [v[0], Y + 0.12, v[2]], 0.09, 0.09, 10), slab(hull([v[0], v[2], 0.17], [c[0] - 0.12, c[2], 0.08]), "y", Y - 0.06, 0.12)),
      ink(C.bright, cyl([c[0] - 0.05, Y, c[2] + 0.03], [c[0] + 0.1, Y, c[2] + 0.03], 0.08, 0.08, 10)), ink(C.bakelite, box([(v[0] + c[0]) / 2 - n[0] * -0.06, Y, (v[2] + c[2]) / 2 - 0.1], [0.12, 0.14, 0.12], 0.02), box(f3(805, 648, PLATE + 0.2), [0.3, 0.3, 0.24], 0.03)),
      ink(C.brass, cyl(f3(790, 625, PLATE + 0.22), f3(836, 686, PLATE + 0.22), 0.05, 0.05, 8)), ink(C.copper, pipe([[v[0] - 0.12, Y, v[2] + 0.12], f3(740, 690, Y - 0.04), f3(790, 665, PLATE + 0.22)], 0.025, 6, 5)),
    ], { sourced: "Pivot, arm, fixed contact and terminal placed as in the shop manual supplement, p. 41, figure 6. Gap 0.014 to 0.016 in.", need: "Photo straight down into the distributor with the cap and rotor off.", value: 3 });
    part(s, "dist_v8_point_screws", "steel", up(39), [...screw(f3(835, 530, PLATE + 0.05), 0.13), ...screw(f3(618, 706, PLATE + 0.05), 0.11)], { sourced: "One beside the adjusting slot, one next to the pivot: shop manual supplement, p. 41, 42 and 46." });
    const t = f3(827, 675, PLATE + 0.22), o: P3 = [-0.8, 0, 0.6];
    part(s, "dist_v8_primary_terminal_nut", "steel", [-9, 36, 12], ink(C.brass, hex(t, o, 0.22, 0.09), cyl([t[0] - o[0] * 0.03, t[1], t[2] - o[2] * 0.03], t, 0.14, 0.14, 10)), { sourced: "Holds the primary and condenser leads on the points: shop manual supplement, p. 42." });
    part(s, "dist_v8_condenser", "steel", [-6, 37, 3], [ink(C.bright, cyl(f3(468, 640, PLATE + 0.35), f3(468, 365, PLATE + 0.35), 0.34, 0.34, 18), cyl(f3(468, 662, PLATE + 0.35), f3(468, 640, PLATE + 0.35), 0.16, 0.2, 10), ring(f3(468, 500, PLATE + 0.35), "x", 0.34, 0.365, 0.4, 18), box(f3(400, 500, PLATE + 0.02), [0.4, 0.04, 0.4], 0.01)), ...screw(f3(388, 500, PLATE + 0.04), 0.1)], { sourced: "Beside the cam on the breaker plate, held by one screw: shop manual supplement, p. 41 and 42.", need: "Length and diameter of the condenser.", value: 3 });
    part(s, "dist_v8_vacuum_diaphragm", "enamel", [-6, 22, 15], [
      ink(C.alu, box([0.4, 1.5, 2.22], [0.8, 0.5, 0.56], 0.06), lathe([[0, 0], [0.85, 0], [1.16, 0.3], [1.24, 0.36], [1.24, 0.46], [1.16, 0.52], [0.8, 0.8], [0.3, 0.86], [0, 0.86]], [0.4, 1.5, 2.45], "z", 30), hex([0.4, 1.5, 3.28], "z", 0.56, 0.42)),
      ink(C.steel, cyl([0.4, 1.12, 1.3], [0.4, 1.12, 2.5], 0.045, 0.045, 6), cyl([0.4, 1.12, 1.33], [0.4, PLATE + 0.2, 1.33], 0.045, 0.045, 6)), ...[0.12, 0.68].flatMap((x) => screw([x, 1.75, 2.2], 0.12)),
    ], { sourced: "On an arm bolted to the side of the housing, its rod reaching the breaker plate: shop manual supplement, p. 41, 42 and 44. Drawn a little smaller than pictured and turned slightly to the rear, to fit between the cylinder head and the firewall.", need: "Diameter of the vacuum can and the way it points on the engine.", value: 2 });
    part(s, "dist_v8_hairpin_retainer", "steel", [-6, 34, 11], ink(C.bright, pipe([[0.18, PLATE + 0.09, 1.28], [0.5, PLATE + 0.09, 1.28], [0.6, PLATE + 0.09, 1.33], [0.5, PLATE + 0.09, 1.38], [0.18, PLATE + 0.09, 1.38]], 0.018, 14, 5)), { sourced: "Through the tip of the vacuum rod, on top of the breaker plate: shop manual supplement, p. 46." });
    part(s, "dist_v8_oiler", "steel", [2, 22, 10], ink(C.brass, cyl(side(70, 2.05, 1.5), side(70, 2.24, 1.5), 0.12, 0.12, 10), cyl(side(70, 2.2, 1.44), side(70, 2.2, 1.72), 0.13, 0.13, 10), cyl(side(70, 2.2, 1.72), side(70, 2.2, 1.78), 0.16, 0.12, 10)), { sourced: "Named in the shop manual supplement, p. 44, figure 11. Taken to be the unlabeled cup beside the primary terminal in figure 6, p. 41.", need: "Photo of the distributor from the front.", value: 3 });
    part(s, "dist_v8_primary_terminal", "steel", [6, 22, 6], [ink(C.bakelite, cyl(side(109, 1.8, 1.6), side(109, 2.32, 1.6), 0.21, 0.19, 12)), ink(C.brass, cyl(side(109, 1.74, 1.6), side(109, 2.74, 1.6), 0.085, 0.085, 8), cyl(side(109, 2.32, 1.6), side(109, 2.35, 1.6), 0.19, 0.19, 12), hex(side(109, 2.35, 1.6), side(109, 1, 0), 0.31, 0.13))], { sourced: "On the housing, a little over a quarter turn from the vacuum can: shop manual supplement, p. 41, figure 6. Bushing, insulator, washer and nut as named on p. 44.", need: "Thread of the terminal.", value: 3 });
  }, [LEAN, CAN, 0]);
}

function ignition() {
  // Coil across the rear of the intake manifold, its tower toward the passenger side. Own frame: x to the car's right, z to the rear.
  const Y = 14.05, base = 12.75;
  inFrame([-3.65, Y, 1.0], () => {
    part(s, "coil", "enamel", [0, 18, 14], [
      ink(C.black, lathe(crisp([[0, -2.6], [1.05, -2.6], [1.1, -2.5], [1.1, 2.3], [0.95, 2.45]]), [0, 0, 0], "x", 28)), ink(C.bakelite, lathe(crisp([[1.0, 2.4], [0.9, 2.75], [0.5, 2.9], [0.4, 3.5], [0.24, 3.5], [0.24, 3.1], [0, 3.1]]), [0, 0, 0], "x", 24)), ink(C.brass, ...[-0.68, 0.68].flatMap((k) => [cyl([2.6, 0, k], [3.25, 0, k], 0.1, 0.1, 8), hex([2.78, 0, k], "x", 0.36, 0.14)])),
      ink(C.steel, ring([0, 0, 0], "x", 1.1, 1.17, 0.9, 28), box([0, base - Y + 0.06, 0], [0.9, 0.12, 2.3], 0.03)),
    ], { sourced: "Lies at the right rear corner of the intake manifold, in a clamp with a foot under it: shop manual supplement, p. 39 and figure 2 there.", need: "Photo showing where the coil is bolted.", value: 2 });
    part(s, "ign_coil_mounting_bolts", "steel", [0, 22, 14], ink(C.steel, ...[-0.85, 0.85].flatMap((z) => [hex([0, base - Y + 0.12, z], "y", 0.5, 0.2), cyl([0, base - Y - 0.6, z], [0, base - Y + 0.12, z], 0.15, 0.15, 8)])), { sourced: "Mounting bolts are named in the shop manual supplement, p. 39. The page gives no count, two are drawn.", need: "How many bolts hold the coil, and their thread.", value: 3 });
  }, [0, deg(-90), 0]);

  // Both banks: a shape in bank coordinates (y up the bore, z away from the valley) for the right side, and its left twin half a rod width further back.
  const SPACING = 4.38, STAGGER = 0.45, cs = [1.5, 0.5, -0.5, -1.5].map((k) => k * SPACING);
  const pair = (name: string, finish: "steel" | "sheet", out: P3, g: Geo, about: Parameters<typeof part>[5]) => {
    part(s, name, finish, [out[0], out[1], -out[2]], mirror(g.clone().translate(-STAGGER, 0, 0)), about);
    part(s, `${name}__rh`, finish, out, g.translate(STAGGER, 0, 0));
  };
  pair("ign_spark_plug_gaskets", "steel", [0, -2, 40], fuse(cs.map((x) => ink(C.copper, turn(ring([0, 0.005, 0], "y", 0.28, 0.475, 0.07, 18), "x", PLUG_TILT).translate(x, PLUG[1], PLUG[2])))).rotateX(Math.PI / 4), { sourced: "One new gasket under each plug: shop manual supplement, p. 38. Sized to the 14 mm thread and the shoulder of the plug.", need: "Thickness of a new gasket.", value: 3 });

  // Wire brackets: a square rubber block low at the rear of each bank and a flat one behind each head, each in a steel clip. The holes are for the plug wires.
  const block = (w: number, h: number, holes: P2[]) => [
    ink(C.rubber, slab([[-w / 2, 0.42], [w / 2, 0.42], [w / 2, 0.42 + h], [-w / 2, 0.42 + h]], "x", -0.3, 0.6, { holes: holes.map(([z, y]) => circle(z, y + 0.42, 0.15, 12)) })),
    ink(C.steel, box([0, 0.39, 0], [0.5, 0.06, w + 0.12], 0.01), box([0, 0.45 + h, 0], [0.5, 0.06, w + 0.12], 0.01), ...[-1, 1].map((k) => box([0, 0.42 + h / 2, k * (w / 2 + 0.03)], [0.5, h, 0.06], 0.01))),
  ];
  const foot = (z: number, w: number) => ink(C.steel, box([0, 0.06, z], [0.7, 0.12, 0.8], 0.02), box([0, 0.24, z + Math.sign(w) * 0.37], [0.5, 0.34, 0.06], 0.01), hex([0, 0.12, z], "y", 0.5, 0.2));
  const low = fuse([...block(1.1, 1.1, [[-0.28, 0.28], [0.28, 0.28], [-0.28, 0.82], [0.28, 0.82]]), foot(-0.92, 1), ink(C.steel, box([0, 0.39, -0.55], [0.5, 0.06, 0.2], 0.01))]).rotateX(deg(135)).translate(-7.5, 3.32, 7.42);
  const flat = fuse([...block(2.4, 0.55, [-0.9, -0.3, 0.3, 0.9].map((z): P2 => [z, 0.275])), foot(-0.55, 1)]).rotateZ(deg(90)).rotateX(deg(-45)).translate(-9.4, 7.7, 8.5);
  pair("ign_wire_brackets_v8", "sheet", [-8, 6, 34], fuse([low, flat]), { sourced: "Two on each side, holding the wires in rubber: shop manual supplement, p. 39, figures 2 and 3. The low one is bolted to the block above the starter on p. 105, figure 2. The place of the one behind each head is estimated.", need: "Photo of the rear of the engine showing the plug wire brackets on both sides.", value: 2 });
}

/** Parts this car does not have, second names for shapes drawn elsewhere, and wires. */
const REASONS: Record<string, string> = {
  generator_parts_six: "Pulley, bracket and armature of the 223 six. This car has the 239 V8.",
  generator_interceptor: "The Police Interceptor's generator. This car has the standard one.",
  generator_fad_60a: "A 60 amp alternative to the standard generator. The manual does not say which cars got it.",
  regulator_special: "An alternative to the standard regulator, for higher output. This car is taken to have the standard one.",
  dist_v8_housing: "Shown as the distributor itself: the housing is the shape that carries that name.",
  dist_v8_primary_wire: "A wire inside the distributor. Wires are added once the wiring diagram is entered.",
  dist_v8_ground_wire: "A wire inside the distributor. Wires are added once the wiring diagram is entered.",
  ign_wire_set_v8: "Wires. They are added once the wiring diagram is entered. The brackets that hold them are shown.",
};

export function electricalEngine() {
  inFrame(ENGINE, () => { generator(); starter(); distributor(); ignition(); }, [0, 0, ENGINE_LEAN]);
  Object.assign(notModeled, REASONS);
}
