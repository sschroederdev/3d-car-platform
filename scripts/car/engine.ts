// The 239 Y-block. Frame: crankshaft centerline at the middle main bearing, +x to the front, +y up, +z to the car's right.
// Bore, stroke, bore spacing, rod length, journals, pins, valves, springs, rings, chain, belt length and fan size are sourced.
// Casting shapes are estimated from photos of Y-blocks. The big ones are built in SolidCraft, see solidcraft/engine-parts.ts. Cylinder numbers: right bank 1-4, left bank 5-8, front to rear.
import { C, arc, beam, box, circle, crisp, cyl, deg, flip, fuse, gear, hex, ink, inFrame, lathe, mirror, move, notModeled, part, pipe, plain, ring, rod, rrect, skin, slab, solid, spring, turn, type Finish, type Geo, type Info, type P2, type P3 } from "./kit";
import { bolt, nut, stud } from "./fasteners";
import { ENGINE } from "./layout";
import { PLUG, PLUG_TILT } from "./solidcraft/engine-parts";
import { both } from "./solidcraft/sc";

const BORE = 3.5, STROKE = 3.1, SPACING = 4.38, ROD = 6.322, MAIN = 2.498, PIN = 2.1884, CRANK_R = STROKE / 2;
const DECK = 9.75; // forum estimate, nothing published was found
const COMP = DECK - CRANK_R - ROD - 0.02; // pin center to piston top
const STAGGER = 0.45; // half the offset between the banks, about half a rod width
const CRANK_AT = deg(20); // how far the crank is turned in the model
const THROWS = [0, 90, 270, 180].map(deg);
const CAM_Y = 4.73; // height at which a 56-link, 0.375 in pitch chain closes around 20 and 40 teeth
/** Eccentric on the nose of the camshaft that works the fuel pump: center of its width, center and radius. */
export const PUMP_CAM = { x: 11.12, y: CAM_Y, z: -0.17, r: 1.1 };
const CHAIN_X = 10.45, PITCH = 0.375, R_CAM = (40 * PITCH) / (2 * Math.PI), R_CRANK = (20 * PITCH) / (2 * Math.PI);
/** The fan shaft is 7.4 in above the crank: figures 1 and 2 of the shop manual supplement, p. 5. */
export const BELT_X = 14.6, FAN_Y = 7.4, GEN_Y = 0.9, GEN_PULLEY = 1.45;
/** Upper bolts of the water pump, one on each side: the left one shows in figure 1, the right one in figure 2. */
export const PUMP_BOLT: P2 = [2.45, 9.45];
const CRANK_PULLEY = 2.95, FAN_PULLEY = CRANK_PULLEY / 0.97;


// ---- fasteners ----
// Ford's torque table (7098-54, p. 155) gives no sizes. Where nothing else does, the size is read off the torque: 12-15 lb-ft is usual for
// a 5/16 in bolt, 23-28 for 3/8 in, 80-90 for 1/2 in. Every such size is an estimate, and says so in its note.
const BY_TORQUE = "Bolt size is estimated from Ford's torque figure.";
/** Head bolts in bank coordinates: x between and outside the bores, z across the head. Shared with blender/head.py, which cuts their seats. */
const HEAD_BOLT = { x: [2, 1, 0, -1, -2].map((k) => k * SPACING), upper: { z: -2.2, seat: DECK + 3.38, long: 4.06 }, lower: { z: 2.45, seat: DECK + 1.42, long: 2.13 } };
const notBolt = (b: string) => !/^F?Bolt/.test(b);

type Wheel = { y: number; z: number; r: number };
/** Path around wheels listed counterclockwise seen with z to the right: tangent lines and arcs, as [z, y]. */
function wrap(ps: Wheel[], per = 14): { path: P2[]; length: number } {
  const n = ps.length, path: P2[] = [];
  let length = 0;
  const normals = ps.map((p, i) => {
    const q = ps[(i + 1) % n], dz = q.z - p.z, dy = q.y - p.y, d = Math.hypot(dz, dy);
    length += Math.sqrt(d * d - (p.r - q.r) ** 2);
    return Math.atan2(dy, dz) - Math.PI / 2 + Math.asin((p.r - q.r) / d); // outward normal of the straight run
  });
  ps.forEach((p, i) => {
    const a = normals[(i + n - 1) % n];
    const sweep = (((normals[i] - a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    length += p.r * sweep;
    path.push(...arc(p.z, p.y, p.r, a, a + sweep, per));
  });
  return { path, length };
}
const beltWheels = (z: number): Wheel[] => [{ y: 0, z: 0, r: CRANK_PULLEY }, { y: GEN_Y, z, r: GEN_PULLEY }, { y: FAN_Y, z: 0, r: FAN_PULLEY }];
/** The generator sits where the sourced 44.0 in belt is tight. */
export const GEN_Z = (() => {
  let lo = 6, hi = 16;
  for (let i = 0; i < 40; i++) { const z = (lo + hi) / 2; if (wrap(beltWheels(z)).length < 44) lo = z; else hi = z; }
  return lo;
})();

// ---- cylinder banks: local y runs up the bore, local z points away from the valley ----
type Side = 1 | -1;
const MAINS = [8.76, 4.38, 0, -4.38, -8.76];
const centers = (s: Side) => [1.5, 0.5, -0.5, -1.5].map((k) => k * SPACING + s * STAGGER);
/** Build a part for the right bank, and its left twin: the same shape mirrored, with the bank offset reversed. */
function banks(name: string, finish: Finish, up: number, build: (s: Side, cs: number[]) => Geo[], about?: Info, outboard = 0, dx = 0, system = "engine") {
  const d = Math.SQRT1_2, y = (up - outboard) * d, z = (up + outboard) * d;
  part(system, name, finish, [dx, y, -z], mirror(fuse(build(-1, centers(-1))).rotateX(Math.PI / 4)), about);
  part(system, `${name}__rh`, finish, [dx, y, z], fuse(build(1, centers(1))).rotateX(Math.PI / 4));
}
/** Crank throw of cylinder i seen in bank coordinates: angle from the bore axis, positive to the outboard side. */
const throwAngle = (s: Side, i: number) => s * (THROWS[i] + CRANK_AT) - Math.PI / 4;
const pinHeight = (a: number) => CRANK_R * Math.cos(a) + Math.sqrt(ROD * ROD - (CRANK_R * Math.sin(a)) ** 2);
/** Valves front to rear are E I I E E I I E: neighboring intakes pair up for the stacked ports. */
const VALVE_DX = 0.9;
const valves = (cs: number[], intake: boolean) => cs.map((c, i) => c + ((i % 2 === 0) === intake ? -1 : 1) * VALVE_DX);
const TOP = DECK + 3.7, SEAT_Y = DECK + 0.42, TIP_Y = SEAT_Y + 5.02, SPRING_SEAT = TIP_Y - 0.25 - 1.821;

function block() {
  part("engine", "engine_block_239", "engine", [0, 0, 0], [solid("block", notBolt), ink(C.cast, ...MAINS.flatMap((x) => [-1, 1].map((s) => cyl([x, -2.0, s * 2], [x, -1.1, s * 2], 0.46, 0.46, 20))))], {
    sourced: "3.50 in bores, 4.38 in bore spacing, 90 degree V and five 2.498 in main bearings follow published figures.",
    need: "Block length front to rear, deck height (crank center to head surface) and photos of both sides with the accessories off.", value: 2,
  });
  part("engine", "engine_main_bearing_cap_bolt_239", "steel", [0, -34, 0], MAINS.flatMap((x) => [-1, 1].map((s) => bolt([x, -2.0, s * 2], [0, -1, 0], "1/2", 3.25))),
    { sourced: "Five main bearings, with a bolt on each side of every cap.", need: `${BY_TORQUE} Diameter and length of one bolt, only if the pan is ever off.`, value: 3 });
  // The rear cap is sealed to the block along both sides.
  part("engine", "engine_rear_main_side_seals_239", "rubber", [-4, -20, 0], ink(C.rubber, ...[-1, 1].map((s) => box([MAINS[4] - 0.3, -0.52, s * 2.63], [0.16, 0.96, 0.12], 0.05))), { need: "Length and thickness of one new seal.", value: 3 });
}

function crankAndRods() {
  const throws: Geo[] = [];
  MAINS.slice(0, 4).forEach((x, i) => {
    const a = THROWS[i] + CRANK_AT, mid = x - SPACING / 2, pz = Math.sin(a) * CRANK_R, py = Math.cos(a) * CRANK_R;
    throws.push(ink(C.bright, rod([mid, py, pz], "x", PIN / 2, 1.95, 28)));
    // Cheek: pin end round, counterweight opposite.
    const cheek: P2[] = [...arc(0, CRANK_R, 1.42, deg(-10), deg(190), 12), ...arc(0, 0, 2.85, deg(205), deg(335), 14)];
    for (const s of [1, -1]) throws.push(ink(C.cast, slab(cheek, "x", mid + s * 1.36 - 0.36, 0.72, { bevel: 0.1 }).rotateX(a)));
  });
  part("engine", "engine_crankshaft_239", "steel", [0, -25, 0], [
    ink(C.bright, ...MAINS.map((x) => rod([x, 0, 0], "x", MAIN / 2, 1.0, 28))), ...throws,
    ink(C.bright, cyl([9.2, 0, 0], [14.9, 0, 0], 0.69, 0.69, 24), box([13.6, 0.68, 0], [1.6, 0.2, 0.2], 0.02)),
    ink(C.cast, lathe(crisp([[0, 0], [1.9, 0], [2.0, 0.1], [2.0, 1.0], [0, 1.0]]), [-10.75, 0, 0], "x", 32)),
    ink(C.black, ...circle(0, 0, 1.45, 6).map(([z, y]) => cyl([-10.76, y, z], [-10.73, y, z], 0.22, 0.22, 10))),
  ], { sourced: "Stroke 3.10 in, 2.498 in main journals and 2.188 in crankpins, five main bearings.", need: "Photo of the crank end on and from the side, only if the engine is ever apart.", value: 3 });

  const shells = (R: number, w: number) => [arc(0, 0, R, deg(3), deg(177), 18), arc(0, 0, R, deg(183), deg(357), 18)].map((h) => {
    const inR = R - 0.095;
    return slab([...h, ...h.map(([a, b]) => [(a * inR) / R, (b * inR) / R] as P2).reverse()], "x", -w / 2, w);
  });
  part("engine", "engine_main_bearings_239", "steel", [0, -16, 0], MAINS.map((x, i) => ink(C.alu, ...shells(MAIN / 2 + 0.096, i === 2 ? 0.841 : 0.877), ...(i === 2 ? [ring([0.44, 0, 0], "x", 1.35, 1.75, 0.07), ring([-0.44, 0, 0], "x", 1.35, 1.75, 0.07)] : [])).translate(x, 0, 0)),
    { sourced: "2.498 in inside, 0.877 in wide (0.841 in the center one, which takes the end thrust)." });

  const rodShape = () => {
    const beam = (w0: number, w1: number): P2[] => [[-w0 / 2, 1.2], [w0 / 2, 1.2], [w1 / 2, ROD - 0.5], [-w1 / 2, ROD - 0.5]];
    return [
      ink(C.cast,
        ring([0, 0, 0], "x", PIN / 2 + 0.1, PIN / 2 + 0.36, 0.86, 28), ring([0, ROD, 0], "x", 0.456, 0.7, 1.05, 24),
        slab(beam(1.15, 0.8), "x", -0.11, 0.22), // I-beam flanges
        ...[-1, 1].map((s) => slab([[s * 0.575, 1.2], [s * 0.4, ROD - 0.5], [s * 0.24, ROD - 0.5], [s * 0.4, 1.2]], "x", -0.3, 0.6)),
        ...[-1, 1].map((s) => box([0, 0, s * 1.5], [0.8, 1.5, 0.5], 0.08))),
      ink(C.steel, ...[-1, 1].map((s) => cyl([0, 0.75, s * 1.5], [0, 0.95, s * 1.5], 0.27, 0.27, 12))), // heads of the rod bolts
      ink(C.brass, ring([0, ROD, 0], "x", 0.456, 0.5, 1.06, 24)),
    ];
  };
  const onPin = (s: Side, i: number, g: Geo[]) => {
    const a = throwAngle(s, i), zp = CRANK_R * Math.sin(a), yp = CRANK_R * Math.cos(a), lean = -Math.asin(zp / ROD);
    return g.map((h) => h.rotateX(lean).translate(centers(s)[i], yp, zp));
  };
  banks("engine_connecting_rods_239", "steel", 3, (s, cs) => cs.flatMap((_, i) => onPin(s, i, rodShape())), { sourced: "6.322 in between centers." });
  banks("engine_rod_nut_239", "steel", -9, (s, cs) => cs.flatMap((_, i) => onPin(s, i, [-1, 1].map((k) => nut([0, -0.75, k * 1.5], [0, -1, 0], "3/8", { past: 0.12 })))), { sourced: "Two bolts to each of the eight rods. The 3/8 in size comes from a parts seller's nut set for these engines.", need: "Size of one nut, only if the pan is ever off.", value: 3 });
  banks("engine_rod_bearings_239", "steel", -4, (s, cs) => cs.flatMap((_, i) => onPin(s, i, [ink(C.alu, ...shells(PIN / 2 + 0.096, 0.82))])), { sourced: "Inside diameter fits the 2.188 in crankpin.", need: "Width of one old insert.", value: 3 });

  const tops = (s: Side, i: number) => pinHeight(throwAngle(s, i));
  banks("engine_piston_pins_239", "steel", 8, (s, cs) => cs.map((c, i) => ink(C.bright, ring([c, tops(s, i), 0], "x", 0.31, 0.456, 2.982, 22))), { sourced: "0.912 in diameter, 2.982 in long." });
  // Grooves measured down from the piston top.
  const grooves = [[0.28, 0.0935], [0.56, 0.0935], [0.84, 0.1865]] as const;
  banks("engine_pistons_239", "aluminum", 12, (s, cs) => cs.map((c, i) => {
    const top = tops(s, i) + COMP, R = BORE / 2 - 0.006, p: P2[] = [[0, 0], [R - 0.08, 0], [R, -0.08]];
    for (const [g, w] of grooves) p.push([R, -g], [R - 0.17, -g], [R - 0.17, -g - w], [R, -g - w]);
    p.push([R, -3.35], [R - 0.22, -3.35], [R - 0.22, -1.6], [0, -1.3]);
    return ink(C.alu, lathe(crisp([...p].reverse()), [c, top, 0], "y", 32), ...[-1, 1].map((e) => ring([c + e * 1.42, tops(s, i), 0], "x", 0.46, 0.72, 0.66, 18)));
  }), { sourced: "3.50 in bore, flat top, three rings above the pin.", need: "Height of a piston and pin center to top, only if the engine is ever apart.", value: 3 });
  banks("engine_piston_rings_239", "steel", 15.5, (s, cs) => cs.flatMap((c, i) => grooves.map(([g, w], k) => {
    const gap = 0.02, R = BORE / 2, p: P2[] = [[R - 0.16, -w / 2], [R, -w / 2], [R, w / 2], [R - 0.16, w / 2], [R - 0.16, -w / 2]];
    return ink(k === 2 ? C.cast : C.castDark, lathe(crisp(p), [c, tops(s, i) + COMP - g - w / 2, 0], "y", 36, gap + k * 2, Math.PI * 2 - 2 * gap));
  })), { sourced: "Two compression rings 0.093 in wide and one oil ring 0.186 in wide, 3.50 in across." });
}

function heads() {
  banks("engine_heads_239", "engine", 23, (s) => [solid("../blender/engineHead").translate(s * STAGGER, 0, 0)], { sourced: "Port order, four stacked intake ports and valve sizes follow published descriptions.", need: "Length and height of a head, and a photo of the exhaust side.", value: 2 });

  const { x: BX, upper, lower } = HEAD_BOLT;
  banks("engine_head_bolt_239", "steel", 33, (s) => BX.flatMap((x) => [upper, lower].map((b) => bolt([x + s * STAGGER, b.seat, b.z], [0, 1, 0], "7/16", b.long))), {
    sourced: "7/16-14, ten to a head: five 4.06 in long under the rocker cover and five 2.13 in long below the exhaust ports, as listed for engines up to 1955.", need: "Photo of the row of bolts under the exhaust ports.", value: 3,
  });
  // Water passages between the bores are left as round holes: their real outline is not known.
  banks("engine_head_gasket_239", "steel", 20.5, (s, cs) => {
    const bores = cs.map((c) => circle(c, 0, BORE / 2 + 0.07, 40)), bolts = BX.flatMap((x) => [upper.z, lower.z].map((z) => circle(x + s * STAGGER, z, 0.25, 14)));
    const water = cs.flatMap((c) => [-0.75, 0.75].flatMap((dx) => [-2.3, 2.3].map((z) => circle(c + dx, z, 0.2, 12))));
    return [ink(C.steel, slab(rrect(18.86, 6.12, 0.3, 4, s * STAGGER, 0.02), "y", DECK - 0.002, 0.045, { holes: [...bores, ...bolts, ...water] })), ink(C.bright, ...cs.map((c) => ring([c, DECK + 0.02, 0], "y", BORE / 2 + 0.03, BORE / 2 + 0.12, 0.05, 40)))];
  }, { sourced: "One to a head, clamped by ten bolts, with a hole for each 3.50 in bore.", need: "Photo of an old or new gasket lying flat, with a ruler next to it.", value: 2 });

  // Spark plugs, one per cylinder on the outside of the head.
  banks("spark_plugs", "steel", 26, (_, cs) => cs.flatMap((c) => {
    const g = [
      ink(C.steel, lathe(crisp([[0, -0.6], [0.265, -0.6], [0.275, 0.02], [0.45, 0.04], [0.45, 0.12], [0.36, 0.3], [0.36, 0.5], [0, 0.5]]), [0, 0, 0], "y", 18), hex([0, 0.14, 0], "y", 0.81, 0.34), cyl([0, 2.0, 0], [0, 2.35, 0], 0.11, 0.11, 8)),
      ink(C.white, lathe([[0.33, 0.5], [0.3, 0.75], [0.22, 1.5], [0.2, 2.0], [0, 2.02]], [0, 0, 0], "y", 18)),
    ];
    return g.map((h) => turn(h, "x", PLUG_TILT).translate(c, PLUG[1], PLUG[2]));
  }), { sourced: "Champion H-10, 14 mm thread. Low on the head below the exhaust ports, as in the shop manual supplement, p. 5.", need: "Photo of the side of the engine showing the angle of the plugs.", value: 3 }, 34, 0, "electrical");

  const valve = (xs: number[], head: number, stem: number, color: number) => xs.map((x) => ink(color, lathe(crisp([[0, 0], [head / 2 - 0.02, 0], [head / 2, 0.07], [head / 2 - 0.16, 0.2]]).concat([[0.36, 0.42], [stem / 2 + 0.03, 0.85], [stem / 2, 1.1], [stem / 2, 5.0], [stem / 2 - 0.03, 5.02], [0, 5.02]]), [x, SEAT_Y - 0.1, 0], "y", 24)));
  banks("engine_valves_intake_239", "steel", 18, (_, cs) => valve(valves(cs, true), 1.647, 0.3415, C.bright), { sourced: "Head 1.647 in, stem 0.3415 in, length 5.02 in, 45 degree seat." });
  banks("engine_valves_exhaust_239", "steel", 18, (_, cs) => valve(valves(cs, false), 1.51, 0.341, 0x9a8f86), { sourced: "Head 1.51 in, stem 0.341 in, length 5.02 in, 45 degree seat." });
  banks("engine_valve_springs_239", "steel", 30, (_, cs) => [...valves(cs, true), ...valves(cs, false)].flatMap((x) => [
    ink(C.castDark, spring([x, SPRING_SEAT + 0.08, 0], [x, SPRING_SEAT + 1.74, 0], 0.6, 0.085, 5, 12, 5)),
    ink(C.steel, lathe(crisp([[0.2, 0], [0.7, 0], [0.7, 0.12], [0.36, 0.26], [0.2, 0.26]]), [x, SPRING_SEAT + 1.79, 0], "y", 16)),
  ]), { sourced: "1.821 in tall with the valve closed.", need: "Outside diameter and wire thickness of one spring.", value: 3 });

  banks("engine_valve_stem_seals_239", "rubber", 27, (_, cs) => [...valves(cs, true), ...valves(cs, false)].map((x) => ink(C.rubber, lathe(circle(0.2, 0, 0.045, 8).concat([[0.245, 0]]), [x, SPRING_SEAT + 1.72, 0], "y", 18))), { sourced: "An O ring on each of the 16 valve stems, under the spring retainer.", need: "Thickness of one ring.", value: 3 });

  // Rocker shaft: a support over each cylinder, held on both sides of the shaft. On the end ones a stud takes the place of the outer bolt and
  // runs on up through the rocker cover.
  const shaftY = TIP_Y - 0.15, shaftO = -1.4, FLOOR = TOP - 0.35, CAP = shaftY + 0.5, INNER = -2.15, OUTER = -0.35, ROOF = DECK + 3.82 + 3.1;
  banks("engine_rocker_arms_239", "steel", 36, (_, cs) => {
    const all = [...valves(cs, true), ...valves(cs, false)];
    const arm: P2[] = [[-2.62, 0.02], [-2.2, -0.1], [-1.9, -0.42], [-0.9, -0.42], [0.1, -0.06], [0.3, 0.12], [0.25, 0.42], [-0.1, 0.45], [-0.9, 0.5], [-1.9, 0.5], [-2.3, 0.4], [-2.62, 0.35]];
    const mid = cs[0] - SPACING * 1.5, ends = [mid - 8.25, mid + 8.25];
    return [
      ink(C.steel, cyl([ends[0], shaftY, shaftO], [ends[1], shaftY, shaftO], 0.39, 0.39, 18)),
      ink(C.cast, ...all.map((x) => slab(arm.map(([o, y]) => [o, y + shaftY] as P2), "x", x - 0.25, 0.5, { bevel: 0.06 }))),
      ink(C.castDark, ...cs.map((x) => slab([...arc(x, OUTER, 0.24, 0, Math.PI, 8), [x - 0.34, -0.9], [x - 0.34, INNER - 0.27], [x + 0.34, INNER - 0.27], [x + 0.34, -0.9]], "y", FLOOR, CAP - FLOOR, { bevel: 0.04 }))),
    ];
  }, { sourced: "Arms on shafts with a 1.43 to 1 ratio.", need: "Photo with a rocker cover off.", value: 2 });
  const each = (cs: number[], f: (x: number) => Geo) => [...valves(cs, true), ...valves(cs, false)].map(f), PUSH = -2.38;
  banks("engine_rocker_adjusting_screw_239", "steel", 39, (_, cs) => each(cs, (x) => ink(C.bright, cyl([x, shaftY - 0.3, PUSH], [x, shaftY + 0.82, PUSH], 0.16, 0.16, 12), lathe([[0, -0.16], [0.11, -0.12], [0.16, 0]], [x, shaftY - 0.3, PUSH], "y", 12))), { sourced: "One in the push rod end of each of the 16 arms.", need: "Diameter and length of one screw.", value: 3 });
  banks("engine_rocker_adjusting_nut_239", "steel", 43, (_, cs) => each(cs, (x) => nut([x, shaftY + 0.42, PUSH], [0, 1, 0], "5/16")), { sourced: "One on each adjusting screw.", need: "Size of one nut.", value: 3 });
  const ends = (cs: number[]) => [cs[0], cs[3]];
  banks("engine_rocker_shaft_bolt_239", "steel", 40, (_, cs) => [
    ...cs.map((x) => bolt([x, CAP, INNER], [0, 1, 0], "5/16", 2.9, "lock")), ...[cs[1], cs[2]].map((x) => bolt([x, CAP, OUTER], [0, 1, 0], "5/16", 2.9, "lock")),
    ...ends(cs).map((x) => nut([x, CAP, OUTER], [0, 1, 0], "5/16", { under: "lock" })),
  ], { sourced: "Bolts through the shaft supports, and a nut on the stud where one takes a bolt's place: Fix Your Ford, Fig. A-2.", need: `${BY_TORQUE} How many supports a shaft has: a photo with a rocker cover off.`, value: 2 });
  banks("engine_rocker_cover_stud_239", "steel", 38, (_, cs) => ends(cs).map((x) => stud([x, FLOOR - 0.5, OUTER], [x, ROOF + 0.3, OUTER], "5/16")), { sourced: "Two to a cover, up from the rocker shaft supports.", need: "Diameter and length of one stud.", value: 3 });
  banks("engine_rocker_shaft_plugs_239", "steel", 37, (_, cs) => { const mid = cs[0] - SPACING * 1.5; return [-1, 1].map((e) => ink(C.bright, lathe([[0.33, 0], [0.32, 0.05], [0.2, 0.09], [0, 0.1]], [mid + e * 8.24, shaftY, shaftO], [e, 0, 0], 18))); }, { sourced: "A cup plug in each end of both shafts.", need: "Outside diameter of a rocker shaft.", value: 3 });

  const L = 18.8; // head length, estimated
  const plan = (s: Side, w: number, h: number, r: number) => rrect(w, h, r, 5, s * STAGGER, -0.35), base = DECK + 3.72;
  banks("engine_rocker_cover_gaskets", "felt", 41, (s) => [ink(C.gasket, slab(plan(s, L, 5.3, 1.1), "y", base, 0.09, { holes: [plan(s, L - 0.9, 4.4, 0.8)] }))], { need: "Trace of an old gasket on paper.", value: 2 });
  banks("engine_rocker_covers_239", "enamel", 47, (s) => [solid("rockerCover", (b) => !/^(Nut|Washer|Stud)/.test(b)).translate(s * STAGGER, 0, 0)], { sourced: "Two studs, and a row of eight pressed windows along the lower edge, as in the shop manual supplement, p. 5. The size is estimated.", need: "Length, width and height of a rocker cover.", value: 1 });

  banks("engine_rocker_cover_nut_239", "steel", 52, (_, cs) => ends(cs).map((x) => nut([x, ROOF - 0.07, OUTER], [0, 1, 0], "5/16", { under: "flat", acorn: true })), { sourced: "Two cap nuts with flat washers on each cover: Fix Your Ford, Fig. A-2.", need: `Width of one nut across its flats.`, value: 3 });

  banks("standin_exhaust_manifold", "iron", 20, (s) => [solid(s > 0 ? "exhaustManifoldRight" : "exhaustManifoldLeft", notBolt).translate(s * STAGGER, 0, 0)], { sourced: "The left manifold empties at the front, the right one at the rear, right under the rocker covers: shop manual supplement, p. 5." }, 24);
  banks("engine_exhaust_manifold_bolt_239", "steel", 20, (_, cs) => valves(cs, false).flatMap((x) => [-0.95, 0.95].map((dx) => bolt([x + dx, DECK + 2.4, 3.93], [0, 0, 1], "3/8", 1))), { sourced: "3/8-16, 1 in long, as sold for the stock manifolds.", need: "Photo of each exhaust manifold: how many bolts, and where. Two to a port is an estimate, and sellers list 14 for the engine.", value: 2 }, 31);
}

/** Bottom of the oil filler cap, over the front end of the valley and toward the right bank. */
const CAP: P3 = [8.0, 13.5, 4.7];
function valley() {
  const lobes: Geo[] = [], fire = [1, 5, 4, 8, 6, 3, 7, 2], base = 0.6, lift = 0.331 / 1.4272;
  for (const [n, cylinder] of fire.entries()) {
    const s: Side = cylinder <= 4 ? 1 : -1, i = (cylinder - 1) % 4, cs = centers(s), toTappet = s * deg(46);
    for (const intake of [true, false]) {
      const a = toTappet + n * deg(45) + (intake ? deg(54) : deg(-55.5)), x = valves(cs, intake)[i];
      const shape = Array.from({ length: 28 }, (_, k): P2 => { const t = (k / 28) * Math.PI * 2, r = base + lift * Math.max(0, Math.cos(t)) ** 2.2; return [r * Math.sin(t), r * Math.cos(t)]; });
      lobes.push(slab(shape, "x", x - 0.3, 0.6).rotateX(a));
    }
  }
  part("engine", "engine_cam_239", "steel", [-30, 0, 0], move(fuse([
    ink(C.cast, cyl([-10, 0, 0], [10.4, 0, 0], 0.5, 0.5, 18)), ink(C.bright, ...[8.76, 4.38, 0, -4.38, -8.76].map((x) => rod([x, 0, 0], "x", 0.95, 0.9, 26))),
    ink(C.steel, ...lobes), ink(C.cast, gear([-9.75, 0, 0], "x", 0.85, 14, 0.6, 0.16)),
  ]), [0, CAM_Y, 0]), { sourced: "0.331 in valve lift and the valve timing set the lobes. Its height follows from the 56-link chain." });

  // Solid mushroom tappets and pushrods, on the line from the cam to the rocker arm.
  const d = Math.SQRT1_2, end: P2 = [(TIP_Y - 0.5 - 2.38) * d, (TIP_Y - 0.5 + 2.38) * d]; // [z, y]
  const len = Math.hypot(end[0], end[1] - CAM_Y), dir: P2 = [end[0] / len, (end[1] - CAM_Y) / len];
  const along = (x: number, t: number) => [x, CAM_Y + dir[1] * t, dir[0] * t] as const;
  const eachSide = (build: (xs: number[]) => Geo) => (s: Side) => { const g = build([...valves(centers(s), true), ...valves(centers(s), false)]); return s === 1 ? g : mirror(g); };
  const tappets = eachSide((xs) => ink(C.bright, ...xs.map((x) => lathe(crisp([[0, 0], [0.5, 0], [0.5, 0.12], [0.25, 0.2], [0.25, 2.0], [0, 2.0]]), along(x, base + 0.1), [0, dir[1], dir[0]], 18))));
  const pushrods = eachSide((xs) => ink(C.steel, ...xs.map((x) => cyl(along(x, base + 2.0), along(x, len), 0.15, 0.15, 10))));
  for (const s of [-1, 1] as const) {
    part("engine", `engine_tappets_239${s > 0 ? "__rh" : ""}`, "steel", [0, 15, s * 10], tappets(s), s < 0 ? { need: "Length and foot diameter of one tappet.", value: 3 } : undefined);
    part("engine", `standin_pushrods${s > 0 ? "__rh" : ""}`, "steel", [0, 23, s * 16], pushrods(s));
  }

  // Intake manifold: plenum over the valley, two stacked runners to each pair of intake ports.
  part("engine", "engine_intake_manifold_239", "engine", [0, 20, 0], [solid("intakeManifold", (b) => !/^(FBolt|Filler)/.test(b))], { sourced: "One two-barrel carburetor and intake ports stacked one above the other, as published.", need: "Photo from above with the air cleaner off.", value: 1 });

  const flange = DECK + 1.75, inner = -3.95;
  banks("engine_intake_manifold_bolt_239", "steel", 27, (s) => [-7.6, -2.2, 2.2, 7.6].map((x) => bolt([x + s * STAGGER, flange, inner], [0, 0, -1], "3/8", 1.25, "lock")), { sourced: "Through the manifold flanges into the inner face of each head.", need: `${BY_TORQUE} How many there are: photo from above with the air cleaner off.`, value: 2 }, -6);

  // Cover over the tappets, under the manifold, between the two rows of push rods. The oil filler pipe stands on it.
  const V = 6.55, plan = (w: number, h: number, r: number) => rrect(w, h, r, 5, -0.2, 0), COVER_BOLTS = [4.2, -3.4];
  part("engine", "engine_push_rod_chamber_cover_239", "engine", [0, 14, 0], [
    ink(C.gasket, slab(plan(16.6, 3.36, 0.5), "y", V, 0.08, { holes: [plan(15.9, 2.6, 0.3)] })),
    ink(C.block, slab(plan(16.5, 3.3, 0.5), "y", V + 0.08, 0.07), slab(plan(15.7, 2.5, 0.4), "y", V + 0.1, 0.36, { bevel: 0.12 }), pipe([[7.0, V + 0.3, 0.75], [7.05, 7.9, 1.2], [7.2, 9.6, 2.4], [7.6, 11.6, 3.9], [CAP[0], CAP[1] - 0.6, CAP[2] - 0.1], [CAP[0], CAP[1] + 0.3, CAP[2]]], 0.85, 40, 22)),
  ], { sourced: "Over the tappets, under the intake manifold, with the oil filler pipe at its front end: Fix Your Ford, Fig. A-1.", need: "Length and width of the cover, only if the manifold is ever off.", value: 3 });
  part("engine", "engine_pushrod_cover_bolt_239", "steel", [0, 18, 0], COVER_BOLTS.map((x) => bolt([x, V + 0.46, 0], [0, 1, 0], "5/16", 1.2, "flat")), { sourced: "Bolts with flat washers down through the top of the cover: Fix Your Ford, Fig. A-1.", need: "Size and number of the bolts. The figure shows one bolt and a place for a second.", value: 3 });
  notModeled.engine_valve_chamber_cover_bolt_239 = "Ford's table has a line for the valve chamber cover and one for the push rod chamber cover, with the same torque. This engine has one such cover that we know of, so its bolts are drawn once, as the push rod chamber cover bolts.";

  part("engine", "engine_breather_screen", "steel", [-12, 24, 0], [ink(C.steel, ring([-6.6, 7.6, 0], "y", 1.15, 1.3, 1.3, 24)), ink(C.castDark, lathe([[0, 0.05], [1.15, 0.05]], [-6.6, 7.6, 0], "y", 24), ...[-0.8, -0.4, 0, 0.4, 0.8].flatMap((t) => [
    box([-6.6 + t, 7.7, 0], [0.06, 0.06, 2 * Math.sqrt(1.2 - t * t)], 0.01), box([-6.6, 7.7, t], [2 * Math.sqrt(1.2 - t * t), 0.06, 0.06], 0.01)]))],
  { need: "Where it sits on this engine, and its diameter.", value: 2 });
  part("engine", "standin_oil_filler_cap", "enamel", [6, 28, 6], ink(C.black, lathe(crisp([[0.96, 0], [1.45, 0.05], [1.55, 0.2], [1.55, 1.9], [1.42, 2.12], [0.7, 2.2], [0, 2.2]]), CAP, "y", 32), ring([CAP[0], CAP[1] + 0.7, CAP[2]], "y", 1.5, 1.6, 0.12, 32)), { sourced: "Between the water outlet and the front end of the right rocker cover: shop manual supplement, p. 5, figs. 1 and 2, and a photo of a 1954 Victoria.", need: "Diameter and height of the cap.", value: 2 });

  // Oil dipstick at the right front. Its tube goes down behind the generator bracket, where no picture follows it.
  part("engine", "engine_oil_dipstick", "steel", [12, 14, 22], [
    ink(C.steel, pipe([[10.0, 11.6, 10.9], [10.05, 9.7, 10.4], [10.25, 7, 9.5], [10.5, 4.2, 8.5]], 0.2, 24, 12), ring([10.0, 11.7, 10.92], "y", 0.12, 0.3, 0.35, 18)),
    ink(C.bright, pipe([[10.0, 11.8, 10.95], [9.8, 13.2, 11.5], [9.5, 14.9, 12.0], [9.45, 15.6, 11.95], [9.4, 15.9, 12.15], [9.45, 15.6, 12.35], [9.5, 14.9, 12.1]], 0.07, 40, 8)),
  ], { sourced: "Rod with a loop handle in a tube, ahead of the right rocker cover: shop manual supplement, p. 5, figs. 1 and 2.", need: "Photo of the right front of the engine from the side, following the dipstick tube down to where it enters.", value: 1 });
}

function frontEnd() {
  const sprocket = (r: number, n: number, c: number) => ink(c, gear([0, 0, 0], "x", r, n, 0.98, 0.17, 0.45));
  part("engine", "engine_cam_sprocket", "steel", [15, 0, 0], move(fuse([sprocket(R_CAM, 40, C.cast), ink(C.black, ...circle(0, 0, 1.6, 5).map(([z, y]) => rod([0, y, z], "x", 0.32, 1.0, 12)))]), [CHAIN_X, CAM_Y, 0]),
    { sourced: "Cast iron, cut for the 1.00 in wide, 0.375 in pitch chain. The tooth count is estimated." , need: "Tooth count.", value: 3 });
  part("engine", "standin_crank_sprocket", "steel", [15, -4, 0], move(fuse([ink(C.cast, gear([0, 0, 0], "x", R_CRANK, 20, 0.98, 0.17, 0.7))]), [CHAIN_X, 0, 0]));
  const { path } = wrap([{ y: 0, z: 0, r: R_CRANK + 0.08 }, { y: CAM_Y, z: 0, r: R_CAM + 0.08 }], 40);
  const pts: P2[] = [], total = path.reduce((s, p, i) => s + Math.hypot(p[0] - path[(i + 1) % path.length][0], p[1] - path[(i + 1) % path.length][1]), 0), step = total / 56;
  for (let i = 0, next = 0, done = 0; i < path.length; i++) {
    const a = path[i], b = path[(i + 1) % path.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; next < done + l - 1e-6 && pts.length < 56; next += step) { const t = (next - done) / l; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    done += l;
  }
  part("engine", "engine_timing_chain", "steel", [22, 0, 0], pts.map(([z, y], i) => {
    const [z2, y2] = pts[(i + 1) % 56], a = Math.atan2(y2 - y, z2 - z);
    return ink(i % 2 ? C.steel : C.castDark, plain([0, 0, 0], [1.0, 0.24, step * 0.93]).rotateX(-a).translate(CHAIN_X, (y + y2) / 2, (z + z2) / 2));
  }), { sourced: "56 links, 0.375 in pitch, 1.00 in wide." });
  // On the nose of the camshaft, front to rear: bolt, washer, fuel pump eccentric, sprocket, thrust plate, thrust washer.
  const nose = CHAIN_X + 0.49, OFF = -PUMP_CAM.z;
  part("engine", "engine_fuel_pump_eccentric_239", "steel", [24, 6, 0], ink(C.bright, slab(circle(-OFF, CAM_Y, PUMP_CAM.r, 36), "x", nose, 0.36, { holes: [circle(0, CAM_Y, 0.3, 20)] })), { sourced: "Ahead of the sprocket on the camshaft: Fix Your Ford, p. 15.", need: "Diameter and throw of the eccentric, only if the front cover is ever off.", value: 3 });
  part("engine", "engine_cam_sprocket_bolt_239", "steel", [28, 6, 0], [ink(C.steel, ring([nose + 0.4, CAM_Y, 0], "x", 0.23, 0.62, 0.08)), bolt([nose + 0.44, CAM_Y, 0], [1, 0, 0], "7/16", 1.5)], { sourced: "One bolt with a washer holds the eccentric and the sprocket.", need: BY_TORQUE, value: 3 });
  part("engine", "engine_cam_thrust_plate_239", "steel", [6, 0, 0], ink(C.steel, slab([...arc(0, CAM_Y, 1.25, deg(35), deg(145), 12), ...arc(-1.5, CAM_Y, 0.42, deg(90), deg(270), 8), ...arc(0, CAM_Y, 1.25, deg(215), deg(325), 12), ...arc(1.5, CAM_Y, 0.42, deg(-90), deg(90), 8)], "x", 9.6, 0.16, { holes: [circle(0, CAM_Y, 0.56, 24)] })), { sourced: "Screwed to the front of the block behind the sprocket. Ford's torque table lists its screws.", need: "Photo of the front of the block with the sprockets off.", value: 3 });
  part("engine", "engine_cam_thrust_plate_screw_239", "steel", [9, 0, 0], [-1.5, 1.5].map((z) => bolt([9.76, CAM_Y, z], [1, 0, 0], "5/16", 0.75)).map((g) => g.translate(-0.03, 0, 0)), { need: `${BY_TORQUE} How many there are: two is an estimate.`, value: 3 });
  part("engine", "engine_cam_thrust_washer_239", "steel", [2.5, 0, 0], ink(C.bright, lathe(crisp([[0.62, 0], [0.96, 0], [0.96, 0.18], [0.54, 0.18], [0.54, 0.08], [0.62, 0]]), [9.3, CAM_Y, 0], "x", 30)), { sourced: "At the front end of the camshaft, with its chamfer to the rear against the journal: Fix Your Ford, p. 16.", need: "Thickness of the washer.", value: 3 });
  part("engine", "engine_cam_bearings_239", "steel", [0, 9, 0], MAINS.map((x) => ink(C.alu, ring([x, CAM_Y, 0], "x", 0.952, 1.0, 0.86, 30))), { sourced: "Five, one to each camshaft journal: Fix Your Ford, Fig. A-6.", need: "Inside diameter and width of one bearing.", value: 3 });
  part("engine", "engine_cam_rear_plug_239", "steel", [-12, 2, 0], ink(C.steel, lathe(crisp([[0, 0.1], [0.86, 0.1], [0.9, 0.28], [1.0, 0.28], [0.98, 0], [0, 0]]), [-10.55, CAM_Y, 0], "x", 30)), { sourced: "Closes the camshaft bore behind the rear bearing: Fix Your Ford, p. 17.", need: "Diameter of the plug.", value: 3 });
  part("engine", "engine_crank_oil_slinger_239", "steel", [21, -5, 0], ink(C.steel, lathe(crisp([[0.7, 0], [1.25, 0], [1.75, 0.22], [1.75, 0.27], [1.22, 0.06], [0.7, 0.06], [0.7, 0]]), [CHAIN_X + 0.52, 0, 0], "x", 36)), { sourced: "On the crankshaft ahead of the sprocket, behind the front cover: Fix Your Ford, p. 15.", need: "Diameter of the slinger.", value: 3 });

  /** Edge of the front cover, open at the bottom where the oil pan closes it. */
  const coverEdge = (e: number) => [...both([[4.0 + e, -3.0 - e], [4.3 + e, 0], [4.0 + e, 5.4], [2.9 + e, 8.0 + e]]), ...both([[3.3, -3.0 - e], [3.6, 0], [3.3, 5.0], [2.4, 7.3]]).reverse()];
  part("engine", "standin_timing_cover", "engine", [29, -6, 0], [
    solid("timingCover", (b) => notBolt(b) && !b.startsWith("Boss")), ink(C.block, slab(coverEdge(0), "x", 9.64, 0.37), slab(rrect(2.85, 10.5, 0.5, 4, 11.07, 0), "y", -3.32, 0.7, { holes: [rrect(1.9, 8.4, 0.3, 4, 10.87, 0)] }),
      ...[-1, 1].map((k) => ring([11.0, PUMP_BOLT[1], k * PUMP_BOLT[0]], "x", 0.17, 0.4, 2.2, 20))), // sleeves for the long water pump bolts
  ]);
  part("engine", "engine_front_cover_gasket_239", "felt", [25, -6, 0], ink(C.gasket, slab(coverEdge(0.03), "x", 9.59, 0.055)), { sourced: "Between the front cover and the block: Fix Your Ford, Fig. A-1.", need: "Outline of the front cover.", value: 3 });
  part("engine", "engine_front_cover_bolt_239", "steel", [33, -6, 0], [-1, 1].flatMap((s) => ([[3.65, -2.2], [3.95, 0.6], [3.8, 3.2], [3.45, 5.9]] as P2[]).map(([z, y]) => bolt([10.25, y, s * z], [1, 0, 0], "3/8", 1.25, "lock"))), { need: `${BY_TORQUE} How many there are, and where: photo of the front of the engine from low down.`, value: 2 });
  // A deep rim with the belt groove around it, and a web set back inside the rim with openings in it.
  const kidney = (a: number): P2[] => [...arc(0, 0, 1.95, a - 0.72, a + 0.72, 12), ...arc(0, 0, 1.2, a - 0.62, a + 0.62, 8).reverse()];
  part("engine", "engine_crank_pulley_239", "enamel", [37, -8, 0], [
    ink(C.black, lathe(crisp([[2.15, -0.75], [CRANK_PULLEY - 0.15, -0.75], [CRANK_PULLEY - 0.05, -0.3], [CRANK_PULLEY, -0.2], [CRANK_PULLEY - 0.42, -0.03], [CRANK_PULLEY - 0.42, 0.03], [CRANK_PULLEY, 0.2], [CRANK_PULLEY - 0.05, 0.36], [2.15, 0.36], [2.15, -0.75]]), [BELT_X, 0, 0], "x", 48),
      slab(circle(0, 0, 2.2, 40), "x", BELT_X - 0.75, 0.16, { holes: [circle(0, 0, 0.7, 20), kidney(0.5), kidney(0.5 + (2 * Math.PI) / 3), kidney(0.5 + (4 * Math.PI) / 3)] }),
      lathe(crisp([[0.7, -1.9], [1.1, -1.9], [1.1, 0.2], [0.7, 0.2], [0.7, -1.9]]), [BELT_X, 0, 0], "x", 30)),
    ink(C.white, ...[0, 2, 4, 6, 8, 10].map((a) => box([BELT_X - 0.1, CRANK_PULLEY + 0.005, 0], [0.5, 0.03, a ? 0.03 : 0.09], 0.01).rotateX(deg(a + 20)))),
  ], { sourced: "Six timing marks on this pulley: a wide one at top dead center, then 2, 4, 6, 8 and 10 degrees before it. Belt groove, broad front face and a web set back inside the rim with openings in it: shop manual supplement, p. 5 (fig. 2) and p. 40 (fig. 5). Sized so the fan turns at 0.97 of crank speed.", need: "Outside diameter of the crank, fan and generator pulleys. How many openings the crank pulley has: three are drawn, the pictures show parts of two.", value: 1 });
  part("engine", "engine_crank_pulley_bolt_239", "steel", [42, -8, 0], [ink(C.steel, ring([BELT_X + 0.26, 0, 0], "x", 0.33, 0.95, 0.12)), bolt([BELT_X + 0.32, 0, 0], [1, 0, 0], "5/8", 1.75)], { sourced: "One bolt into the end of the crankshaft.", need: `${BY_TORQUE} Width of its head across the flats.`, value: 3 });
  // Belt with the sourced 38 degree V and 0.38 in width.
  const belt = wrap(beltWheels(GEN_Z), 22).path, half = 0.19, depth = 0.3, inHalf = half - depth * Math.tan(deg(19)), n = belt.length;
  const section: P2[] = [[-half, 0], [half, 0], [inHalf, -depth], [-inHalf, -depth]], rows = belt.map((p, i) => {
    const a = belt[(i + n - 1) % n], b = belt[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    return section.map(([x, o]) => [BELT_X + x, p[1] + ny * o, p[0] + nz * o] as const);
  });
  const strips = section.map((_, k) => rows.concat([rows[0]]).map((r) => [r[k], r[(k + 1) % 4]]));
  part("cooling", "cooling_fan_belt_v8", "rubber", [8, 0, 0], ink(C.rubber, ...strips.map((s) => skin(s))), { sourced: "44.0 in around the outside, 0.38 in wide, 38 degree V." });
}

/** Where the oil pump's inlet tube enters the side of the pan. */
const PICKUP: P3 = [5.5, -5.5, -4.6];
/**
 * Oil pan, read off the left view of the engine in the shop manual supplement, p. 5, figure 1: scaled by the rocker cover nuts and the edge of the pan.
 * It closes the bottom of the front cover as well as the block. Deep and round-cornered in front, then a short steep step up to a shallow rear.
 */
const PAN = { front: 12.0, rear: -9.6, half: 4.3, top: -3.4 };
const PAN_FLOOR: P2[] = [[-9.6, -4.4], [-4, -5.2], [0.4, -5.95], [1.2, -6.3], [1.75, -6.95], [2.1, -7.7], [2.6, -8.3], [3.4, -8.58], [6, -8.5], [9.2, -8.25], [10.4, -7.85], [11.3, -7.1], [11.8, -6.3], [12.0, -5.7]];
function oilPan(): Geo {
  /** The pan's surface, drawn in by `t`: rows from the front to the rear, each from the left edge down, across and up to the right edge. */
  const rows = (t: number) => PAN_FLOOR.map(([x, floor], i): P3[] => {
    const at = i === 0 ? x + t : i === PAN_FLOOR.length - 1 ? x - t : x, y = floor + t, turned = Math.max(0, at - 10.2) / 1.85; // front corners, seen from above
    const w = PAN.half - t - 1.6 * (1 - Math.sqrt(1 - turned * turned)), r = Math.min(1.3, (PAN.top - y) * 0.6);
    const right = [...arc(w - r, y + r, r, deg(-90), 0, 6), [w, PAN.top] as const];
    return [...right.map(([z, h]) => [at, h, -z] as const).reverse(), ...right.map(([z, h]) => [at, h, z] as const)];
  });
  const end = (row: P3[]): Geo => skin([row.slice(0, row.length / 2), row.slice(row.length / 2).reverse()]);
  const out = rows(0), inn = rows(0.07);
  const rim = (r: P3[][]) => [...r.map((q) => q[0]), ...r.map((q) => q[q.length - 1]).reverse()];
  return ink(C.black, skin(out), flip(end(out[0])), end(out[out.length - 1]), flip(skin(inn)), end(inn[0]), flip(end(inn[inn.length - 1])), skin([rim(out), rim(inn)], true),
    slab(rrect(22.8, 10.6, 0.6, 5, 1.1, 0), "y", -3.45, 0.06, { holes: [rrect(21.5, 8.5, 0.9, 5, 1.2, 0)] }));
}
function bottomEnd() {
  part("engine", "standin_oil_pan", "enamel", [0, -38, 0], [oilPan(), ink(C.steel, cyl([PICKUP[0], PICKUP[1], -4.2], PICKUP, 0.75, 0.75, 28))], { sourced: "Reaches forward under the front cover, deep in front and shallow behind: shop manual supplement, p. 5. Its outline is read off figure 1, good to about half an inch.", need: "Depth of the pan at the front and at the rear, and its width.", value: 2 });
  part("engine", "engine_oil_pan_gasket_239", "felt", [0, -31, 0], ink(C.gasket, slab(rrect(22.86, 10.66, 0.63, 5, 1.1, 0), "y", -3.385, 0.05, { holes: [rrect(21.5, 8.5, 0.9, 5, 1.2, 0)] })), { sourced: "One piece around the edge of the pan: Fix Your Ford, Fig. A-1.", need: "Length and width of the pan's edge.", value: 2 });
  const sides = Array.from({ length: 8 }, (_, i) => -9.2 + i * 2.95).flatMap((x) => [-1, 1].map((s) => [x, s * 4.93] as const)), ends = [-3, 0, 3].flatMap((z) => [[12.17, z], [-9.92, z]] as const);
  part("engine", "engine_oil_pan_bolt_239", "steel", [0, -45, 0], [...sides, ...ends].map(([x, z]) => bolt([x, -3.45, z], [0, -1, 0], "5/16", 0.75, "lock")), { sourced: "Bolts with lock washers all around the edge: Fix Your Ford, Fig. A-1.", need: `${BY_TORQUE} How many there are: 22 is an estimate from the figure. Photo of the pan from below.`, value: 2 });
  // Drain plug, low in the steep rear wall of the sump.
  const plug: P3 = [2.02, -7.5, 0], back: P3 = [-0.91, -0.42, 0];
  part("engine", "engine_oil_pan_drain_plug_239", "steel", [-6, -44, 0], [ink(C.steel, hex([plug[0] + back[0] * 0.1, plug[1] + back[1] * 0.1, 0], back, 0.8, 0.4)), ink(C.copper, ring([plug[0] + back[0] * 0.05, plug[1] + back[1] * 0.05, 0], back, 0.3, 0.52, 0.06))], { sourced: "Threaded plug with a gasket under its head, in the rear wall of the deep part of the pan: Fix Your Ford, Fig. A-1.", need: "How high the plug sits in the pan, and its size.", value: 2 });

  // Oil pump: outside the block, low on the left at the rear, with its pickup tube running forward along the pan to the sump.
  // Heights and lengths of the pump, tube and filter are read off the left view of the engine in the shop manual supplement, p. 5, figure 1, laid over this
  // model by the rocker cover nuts and the edge of the pan: the pump hangs below the block, and the tube runs under the filter.
  const PUMP: P3 = [-8.0, -3.9, -6.7], FOOT = 1.4, fromPump = (p: P3): P3 => [p[0] - PUMP[0], p[1] - PUMP[1], p[2] - PUMP[2]]; // FOOT: how much higher the flange sits on the block than the pump was drawn
  inFrame(PUMP, () => {
    part("engine", "engine_oil_pump_239", "iron", [-6, -14, -16], [solid("oilPump", (b) => !/Bolt|TubeNut|Flange/.test(b)), solid("oilPump", (b) => b === "Flange").translate(0, FOOT, 0), ink(C.cast, box([0, 0.35 + FOOT / 2, 0.68], [2.0, 1.4 + FOOT, 0.94], 0.2))], { sourced: "Outside the block at the left rear, hanging below its lower edge, drawing oil through a tube into the side of the front sump: shop manual supplement, p. 5.", need: "Photo of the lower left side of the engine with the pump and filter in view.", value: 1 });
    part("engine", "engine_oil_pump_inlet_tube_239", "steel", [0, -20, -20], [
      ink(C.steel, pipe([[2.3, -0.35, -0.2], ...([[-2.8, -4.15, -6.75], [0.4, -4.5, -6.6], [3.0, -5.05, -6.35], [4.6, -5.4, -5.85], [PICKUP[0] - 0.15, PICKUP[1], -5.2], PICKUP] as P3[]).map(fromPump)], 0.42, 44, 12)), ink(C.rubber, lathe(circle(0.46, 0, 0.06, 8).concat([[0.52, 0]]), [1.93, -0.35, -0.2], "x", 22)),
    ], { sourced: "From the pump forward, under the filter, into the side of the pan just behind the road draft tube, sealed at the pump by an O ring: shop manual supplement, p. 5, and Fix Your Ford, p. 14.", need: "Outside diameter of the tube.", value: 2 });
    part("engine", "engine_oil_pump_tube_nut_239", "steel", [-1, -18, -18], solid("oilPump", (b) => b === "TubeNut"), { need: "Which end of the tube the nut is on, and its width across the flats.", value: 3 });
    part("engine", "engine_oil_pump_bolt_239", "steel", [-6, -14, -24], [-1.05, 1.05].map((x) => bolt([x, 1.2 + FOOT, 0.9], [0, 0, -1], "5/16", 1.1, "lock")), { need: `${BY_TORQUE} How many there are: two is an estimate.`, value: 3 });
    part("engine", "engine_oil_pump_cover_bolt_239", "steel", [-6, -20, -16], circle(0, 0, 1.12, 4).map(([a, b]) => [(a - b) * Math.SQRT1_2, (a + b) * Math.SQRT1_2]).map(([x, z]) => bolt([x, -1.33, z], [0, -1, 0], "5/16", 0.6)), { need: `${BY_TORQUE} How many there are: four is an estimate.`, value: 3 });
  });
  inFrame([-4.5, -0.1, -5.3], () => {
    const dir = [0, -0.34, -0.94] as const;
    part("engine", "engine_oil_filter_adapter", "aluminum", [2, -8, -13], [ink(C.alu, lathe(crisp([[0.4, 0], [1.9, 0], [1.9, 0.55], [1.5, 0.7], [0.4, 0.7]]), [0, 0, 0], dir, 28)), ink(C.steel, lathe(crisp([[0, 0.7], [0.4, 0.7], [0.4, 1.4], [0, 1.4]]), [0, 0, 0], dir, 14))], { need: "Whether this car has the canister or a spin-on adapter, and its diameter.", value: 2 });
    part("engine", "engine_oil_filter_239", "enamel", [2, -14, -22], [ink(0x8d2a22, lathe(crisp([[0, 0.75], [1.95, 0.75], [2.05, 0.95], [2.05, 5.6], [1.7, 6.3], [0.5, 6.5], [0, 6.5]]), [0, 0, 0], dir, 28)), ink(C.steel, hex([0, -6.5 * 0.34, -6.5 * 0.94], dir, 0.9, 0.45))], { sourced: "On the left side near the rear, above the oil pump's tube. Height read off the left view of the engine in the shop manual supplement, p. 5.", need: "Diameter and length of the oil filter can.", value: 2 });
  });
  part("engine", "standin_road_draft_tube", "enamel", [8, -10, -18], solid("draftTube", (b) => !/^(Bolt|Washer)$/.test(b)).translate(6.5, -0.9, -5.28), { sourced: "Crankcase ventilation outlet low on the left side, with the tube straight down: shop manual supplement, p. 5." });
  part("engine", "engine_breather_cover_bolt_239", "steel", [8, -10, -23], bolt([6.5, -0.05, -6.36], [0, 0, -1], "5/16", 1.3, "flat"), { sourced: "One bolt through the cover at the top of the draft tube: shop manual supplement, p. 5 and 155.", need: "Size of the bolt.", value: 3 });
  part("engine", "engine_oil_pressure_sender", "steel", [-8, 4, -18], move(fuse([ink(C.brass, hex([0, 0, 0], [0, 0, -1], 0.62, 0.35)), ink(C.steel, lathe(crisp([[0, 0.3], [0.5, 0.3], [0.62, 0.45], [0.62, 1.2], [0.3, 1.3], [0, 1.3]]), [0, 0, 0], [0, 0, -1], 20)), ink(C.black, cyl([0, 0, -1.3], [0, 0, -1.45], 0.3, 0.3, 14)), ink(C.brass, cyl([0, 0, -1.45], [0, 0, -1.75], 0.09, 0.09, 8))]), [-8.6, 1.9, -5.4]), { need: "Photo showing where it screws in.", value: 2 });

  // Front mounts: an arm from each side of the timing cover, down and forward to a cushion on the frame.
  const mount = [
    ink(C.cast, beam([[12.6, -0.5, -4.5], [12.95, -2.0, -4.6], [13.55, -4.0, -4.4], [14.9, -5.3, -3.7], [17.2, -5.6, -2.7], [19.2, -5.5, -2.1]], 1.5, 1.2, true), rod([12.2, -0.7, -4.4], "x", 0.95, 1.2, 20), rod([19.0, -5.5, -2.1], "y", 1.0, 1.1, 22)),
    ink(C.rubber, lathe([[0.3, 0], [1.2, 0], [1.3, 0.3], [1.3, 0.75], [1.2, 1.0], [0.3, 1.0]], [19.0, -7.05, -2.1], "y", 24)),
  ], held = [bolt([12.8, -0.7, -4.4], [1, 0, 0], "1/2", 1.25, "lock"), nut([19.0, -4.95, -2.1], [0, 1, 0], "1/2", { under: "lock", past: 0.2 }), nut([19.0, -7.55, -2.1], [0, -1, 0], "1/2", { under: "lock", past: 0.2 }), stud([19.0, -7.6, -2.1], [19.0, -4.9, -2.1], "1/2")];
  part("engine", "engine_mount_front_v8", "iron", [0, -14, -12], mount, { sourced: "Two mounts in front, one at the transmission. The arms come down ahead of the oil pan and reach forward from the timing cover: shop manual supplement, p. 5. In its figure 1 they end about 1.4 in higher against the engine than drawn, so the front of the engine probably sits lower in the car.", need: "Side photo of one front mount on the frame. Distance from the front crossmember to the crank pulley, and the size of the rubber.", value: 1 });
  part("engine", "engine_mount_front_v8__rh", "iron", [0, -14, 12], mirror(fuse(mount)));
  part("engine", "engine_mount_front_fasteners_v8", "steel", [0, -20, -15], held, { sourced: "Bolts to the engine and nuts to the frame, all with lock washers: Fix Your Ford, p. 17.", need: "Photo of one front mount from the side: how many bolts and nuts, and their sizes.", value: 2 });
  part("engine", "engine_mount_front_fasteners_v8__rh", "steel", [0, -20, 15], mirror(fuse(held)));
}

export function engine() {
  inFrame(ENGINE, () => { block(); crankAndRods(); heads(); valley(); frontEnd(); bottomEnd(); });
}
