// The 239 Y-block. Frame: crankshaft centerline at the middle main bearing, +x to the front, +y up, +z to the car's right.
// Bore, stroke, bore spacing, rod length, journals, pins, valves, springs, rings, chain, belt length and fan size are sourced.
// Casting shapes are estimated from photos of Y-blocks. The big ones are built in SolidCraft, see solidcraft/engine-parts.ts. Cylinder numbers: right bank 1-4, left bank 5-8, front to rear.
import { C, arc, beam, box, circle, crisp, cyl, deg, fuse, gear, hex, ink, inFrame, lathe, mirror, move, part, pipe, plain, ring, rod, rrect, skin, slab, solid, spring, turn, type Finish, type Geo, type Info, type P2, type P3 } from "./kit";
import { ENGINE } from "./layout";
import { PLUG, PLUG_TILT } from "./solidcraft/engine-parts";

const BORE = 3.5, STROKE = 3.1, SPACING = 4.38, ROD = 6.322, MAIN = 2.498, PIN = 2.1884, CRANK_R = STROKE / 2;
const DECK = 9.75; // forum estimate, nothing published was found
const COMP = DECK - CRANK_R - ROD - 0.02; // pin center to piston top
const STAGGER = 0.45; // half the offset between the banks, about half a rod width
const CRANK_AT = deg(20); // how far the crank is turned in the model
const THROWS = [0, 90, 270, 180].map(deg);
const CAM_Y = 4.73; // height at which a 56-link, 0.375 in pitch chain closes around 20 and 40 teeth
const CHAIN_X = 11, PITCH = 0.375, R_CAM = (40 * PITCH) / (2 * Math.PI), R_CRANK = (20 * PITCH) / (2 * Math.PI);
export const BELT_X = 14.6, FAN_Y = 6.3, GEN_Y = 0.9, GEN_PULLEY = 1.45;
const CRANK_PULLEY = 2.95, FAN_PULLEY = CRANK_PULLEY / 0.97;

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
const SEAT_Y = DECK + 0.42, TIP_Y = SEAT_Y + 5.02, SPRING_SEAT = TIP_Y - 0.25 - 1.821;

function block() {
  part("engine", "engine_block_239", "engine", [0, 0, 0], [solid("block")], {
    sourced: "3.50 in bores, 4.38 in bore spacing, 90 degree V and five 2.498 in main bearings follow published figures.",
    need: "Block length front to rear, deck height (crank center to head surface) and photos of both sides with the accessories off.", value: 2,
  });
}

// Estimated skirt and pin bosses. The two windows replace sectors of the
// skirt so the sourced 0.912-inch pin actually passes through both walls.
export function pistonSkirt() {
  const R = BORE / 2 - 0.006, inner = R - 0.22, half = Math.PI / 4;
  const top = -COMP + 0.68, bottom = -COMP - 0.68;
  const skirt = [lathe(crisp([[R, bottom], [R, top]]), [0, 0, 0], "y", 8, -half, 2 * half),
    lathe([[inner, top], [inner, bottom]], [0, 0, 0], "y", 8, -half, 2 * half)];
  const circleAt = (r: number, x: number): P3[] => Array.from({ length: 24 }, (_, i) => {
    const a = (i - 4) * Math.PI / 12;
    return [x, -COMP + r * Math.cos(a), r * Math.sin(a)];
  });
  // Match the 32 segments of the crown and hem at both window edges.
  const edge = (r: number): P3[] => Array.from({ length: 24 }, (_, i) => {
    const j = i % 12, sign = i < 12 ? 1 : -1;
    const a = sign * (Math.min(j, 8) - 4) * Math.PI / 16;
    return [r * Math.cos(a), -COMP + sign * 0.68 * (1 - Math.max(0, j - 8) / 2), r * Math.sin(a)];
  });
  const lip = (r: number, wall: number): P3[] => circleAt(r, 0).map(([, y, z]) => [Math.sqrt(wall ** 2 - z ** 2), y, z]);
  const bore = circleAt(0.465, 0.96), boss = circleAt(0.615, 0.96);
  skirt.push(
    skin([lip(0.465, R), edge(R)], true),
    skin([edge(inner), lip(0.615, inner)], true),
    skin([bore, lip(0.465, R)], true),
    skin([lip(0.615, inner), boss], true),
    skin([boss, bore], true),
  );
  const side = fuse(skirt);
  return fuse([side, side.clone().rotateY(Math.PI)]);
}

function crankAndRods() {
  const mains = [8.76, 4.38, 0, -4.38, -8.76];
  const throws: Geo[] = [];
  mains.slice(0, 4).forEach((x, i) => {
    const a = THROWS[i] + CRANK_AT, mid = x - SPACING / 2, pz = Math.sin(a) * CRANK_R, py = Math.cos(a) * CRANK_R;
    throws.push(ink(C.bright, rod([mid, py, pz], "x", PIN / 2, 1.95, 28)));
    // Cheek: pin end round, counterweight opposite.
    const cheek: P2[] = [...arc(0, CRANK_R, 1.42, deg(-10), deg(190), 12), ...arc(0, 0, 2.85, deg(205), deg(335), 14)];
    for (const s of [1, -1]) throws.push(ink(C.cast, slab(cheek, "x", mid + s * 1.36 - 0.36, 0.72, { bevel: 0.1 }).rotateX(a)));
  });
  part("engine", "engine_crankshaft_239", "steel", [0, -25, 0], [
    ink(C.bright, ...mains.map((x) => rod([x, 0, 0], "x", MAIN / 2, 1.0, 28))), ...throws,
    ink(C.bright, cyl([9.2, 0, 0], [14.9, 0, 0], 0.69, 0.69, 24), box([13.6, 0.68, 0], [1.6, 0.2, 0.2], 0.02)),
    ink(C.cast, lathe(crisp([[0, 0], [1.9, 0], [2.0, 0.1], [2.0, 0.55], [0, 0.55]]), [-10.3, 0, 0], "x", 32)),
    ink(C.black, ...circle(0, 0, 1.45, 6).map(([z, y]) => cyl([-10.31, y, z], [-10.28, y, z], 0.22, 0.22, 10))),
  ], { sourced: "Stroke 3.10 in, 2.498 in main journals and 2.188 in crankpins, five main bearings.", need: "Photo of the crank end on and from the side, only if the engine is ever apart.", value: 3 });

  const shells = (R: number, w: number) => [arc(0, 0, R, deg(3), deg(177), 18), arc(0, 0, R, deg(183), deg(357), 18)].map((h) => {
    const inR = R - 0.095;
    return slab([...h, ...h.map(([a, b]) => [(a * inR) / R, (b * inR) / R] as P2).reverse()], "x", -w / 2, w);
  });
  part("engine", "engine_main_bearings_239", "steel", [0, -16, 0], mains.map((x, i) => ink(C.alu, ...shells(MAIN / 2 + 0.096, i === 2 ? 0.841 : 0.877), ...(i === 2 ? [ring([0.44, 0, 0], "x", 1.35, 1.75, 0.07), ring([-0.44, 0, 0], "x", 1.35, 1.75, 0.07)] : [])).translate(x, 0, 0)),
    { sourced: "2.498 in inside, 0.877 in wide (0.841 in the center one, which takes the end thrust)." });

  const rodShape = () => {
    const beam = (w0: number, w1: number): P2[] => [[-w0 / 2, 1.2], [w0 / 2, 1.2], [w1 / 2, ROD - 0.5], [-w1 / 2, ROD - 0.5]];
    return [
      ink(C.cast,
        ring([0, 0, 0], "x", PIN / 2 + 0.1, PIN / 2 + 0.36, 0.86, 28), ring([0, ROD, 0], "x", 0.456, 0.7, 1.05, 24),
        slab(beam(1.15, 0.8), "x", -0.11, 0.22), // I-beam flanges
        ...[-1, 1].map((s) => slab([[s * 0.575, 1.2], [s * 0.4, ROD - 0.5], [s * 0.24, ROD - 0.5], [s * 0.4, 1.2]], "x", -0.3, 0.6)),
        ...[-1, 1].map((s) => box([0, 0, s * 1.5], [0.8, 1.5, 0.5], 0.08))),
      ink(C.steel, ...[-1, 1].flatMap((s) => [hex([0, -0.75, s * 1.5], [0, -1, 0], 0.56, 0.4), cyl([0, 0.75, s * 1.5], [0, 0.95, s * 1.5], 0.27, 0.27, 12)])),
      ink(C.brass, ring([0, ROD, 0], "x", 0.456, 0.5, 1.06, 24)),
    ];
  };
  const onPin = (s: Side, i: number, g: Geo[]) => {
    const a = throwAngle(s, i), zp = CRANK_R * Math.sin(a), yp = CRANK_R * Math.cos(a), lean = -Math.asin(zp / ROD);
    return g.map((h) => h.rotateX(lean).translate(centers(s)[i], yp, zp));
  };
  banks("engine_connecting_rods_239", "steel", 3, (s, cs) => cs.flatMap((_, i) => onPin(s, i, rodShape())), { sourced: "6.322 in between centers." });
  banks("engine_rod_bearings_239", "steel", -4, (s, cs) => cs.flatMap((_, i) => onPin(s, i, [ink(C.alu, ...shells(PIN / 2 + 0.096, 0.82))])), { sourced: "Inside diameter fits the 2.188 in crankpin.", need: "Width of one old insert.", value: 3 });

  const tops = (s: Side, i: number) => pinHeight(throwAngle(s, i));
  banks("engine_piston_pins_239", "steel", 8, (s, cs) => cs.map((c, i) => ink(C.bright, ring([c, tops(s, i), 0], "x", 0.31, 0.456, 2.982, 22))), { sourced: "0.912 in diameter, 2.982 in long." });
  // Grooves measured down from the piston top.
  const grooves = [[0.28, 0.0935], [0.56, 0.0935], [0.84, 0.1865]] as const;
  banks("engine_pistons_239", "aluminum", 12, (s, cs) => cs.map((c, i) => {
    const top = tops(s, i) + COMP, R = BORE / 2 - 0.006, p: P2[] = [[0, 0], [R - 0.08, 0], [R, -0.08]];
    for (const [g, w] of grooves) p.push([R, -g], [R - 0.17, -g], [R - 0.17, -g - w], [R, -g - w]);
    p.push([R, -COMP + 0.68]);
    const inside: P2[] = [[R - 0.22, -COMP + 0.68], [0, -1.08]];
    const hem: P2[] = [[R, -COMP - 0.68], [R, -3.35], [R - 0.22, -3.35], [R - 0.22, -COMP - 0.68]];
    return ink(C.alu, pistonSkirt().translate(c, top, 0),
      ...[p, inside, hem].map((profile) => lathe(crisp(profile.reverse()), [c, top, 0], "y", 32)));
  }), { sourced: "3.50 in bore, flat top, three rings above the pin.", need: "Height of a piston and pin center to top, only if the engine is ever apart.", value: 3 });
  banks("engine_piston_rings_239", "steel", 15.5, (s, cs) => cs.flatMap((c, i) => grooves.map(([g, w], k) => {
    const gap = 0.02, R = BORE / 2, p: P2[] = [[R - 0.16, -w / 2], [R, -w / 2], [R, w / 2], [R - 0.16, w / 2], [R - 0.16, -w / 2]];
    return ink(k === 2 ? C.cast : C.castDark, lathe(crisp(p), [c, tops(s, i) + COMP - g - w / 2, 0], "y", 36, gap + k * 2, Math.PI * 2 - 2 * gap));
  })), { sourced: "Two compression rings 0.093 in wide and one oil ring 0.186 in wide, 3.50 in across." });
}

function heads() {
  banks("engine_heads_239", "engine", 23, (s) => [solid("head").translate(s * STAGGER, 0, 0)], { sourced: "Port order, four stacked intake ports and valve sizes follow published descriptions.", need: "Length and height of a head, and a photo of the exhaust side.", value: 2 });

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

  const shaftY = TIP_Y - 0.15, shaftO = -1.4;
  banks("engine_rocker_arms_239", "steel", 36, (_, cs) => {
    const all = [...valves(cs, true), ...valves(cs, false)];
    const arm: P2[] = [[-2.62, 0.02], [-2.2, -0.1], [-1.9, -0.42], [-0.9, -0.42], [0.1, -0.06], [0.3, 0.12], [0.25, 0.42], [-0.1, 0.45], [-0.9, 0.5], [-1.9, 0.5], [-2.3, 0.4], [-2.62, 0.35]];
    const mid = cs[0] - SPACING * 1.5, ends = [mid - 8.7, mid + 8.7];
    return [
      ink(C.steel, cyl([ends[0], shaftY, shaftO], [ends[1], shaftY, shaftO], 0.39, 0.39, 18)),
      ink(C.cast, ...all.map((x) => slab(arm.map(([o, y]) => [o, y + shaftY] as P2), "x", x - 0.25, 0.5, { bevel: 0.06 }))),
      ink(C.bright, ...all.flatMap((x) => [cyl([x, shaftY - 0.3, -2.38], [x, shaftY + 0.75, -2.38], 0.16, 0.16, 10), hex([x, shaftY + 0.42, -2.38], "y", 0.5, 0.2)])),
      ink(C.castDark, ...[-2, -1, 0, 1, 2].map((k) => { const x = cs[0] - SPACING * 1.5 + k * SPACING * 0.94; return box([x, (DECK + 3.7 + shaftY) / 2 + 0.15, shaftO], [0.7, shaftY - DECK - 3.7 + 1.1, 0.95], 0.1); })),
    ];
  }, { sourced: "Arms on shafts with a 1.43 to 1 ratio.", need: "Photo with a rocker cover off.", value: 2 });

  const L = 18.8; // head length, estimated
  const plan = (s: Side, w: number, h: number, r: number) => rrect(w, h, r, 5, s * STAGGER, -0.35), base = DECK + 3.72;
  banks("engine_rocker_cover_gaskets", "felt", 41, (s) => [ink(C.gasket, slab(plan(s, L, 5.3, 1.1), "y", base, 0.09, { holes: [plan(s, L - 0.9, 4.4, 0.8)] }))], { need: "Trace of an old gasket on paper.", value: 2 });
  banks("engine_rocker_covers_239", "enamel", 47, (s) => [solid("rockerCover").translate(s * STAGGER, 0, 0)], { sourced: "Two studs, and a row of eight pressed windows along the lower edge, as in the shop manual supplement, p. 5. The size is estimated.", need: "Length, width and height of a rocker cover.", value: 1 });

  // Not in the parts list: shown so the engine reads as an engine.
  banks("standin_exhaust_manifold", "iron", 20, (s) => [solid(s > 0 ? "exhaustManifoldRight" : "exhaustManifoldLeft").translate(s * STAGGER, 0, 0)], { sourced: "The left manifold empties at the front, the right one at the rear, right under the rocker covers: shop manual supplement, p. 5." }, 24);
}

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
  part("engine", "engine_intake_manifold_239", "engine", [0, 20, 0], [solid("intakeManifold")], { sourced: "One two-barrel carburetor and intake ports stacked one above the other, as published.", need: "Photo from above with the air cleaner off.", value: 1 });

  part("engine", "engine_breather_screen", "steel", [-12, 24, 0], [ink(C.steel, ring([-6.6, 7.6, 0], "y", 1.15, 1.3, 1.3, 24)), ink(C.castDark, lathe([[0, 0.05], [1.15, 0.05]], [-6.6, 7.6, 0], "y", 24), ...[-0.8, -0.4, 0, 0.4, 0.8].flatMap((t) => [
    box([-6.6 + t, 7.7, 0], [0.06, 0.06, 2 * Math.sqrt(1.2 - t * t)], 0.01), box([-6.6, 7.7, t], [2 * Math.sqrt(1.2 - t * t), 0.06, 0.06], 0.01)]))],
  { need: "Where it sits on this engine, and its diameter.", value: 2 });
  part("engine", "standin_oil_filler_cap", "enamel", [6, 28, 6], ink(C.black, lathe(crisp([[0.96, 0], [1.3, 0.05], [1.35, 0.2], [1.35, 1.55], [1.25, 1.75], [0.5, 1.85], [0, 1.86]]), [7.0, 13.15, 2.55], "y", 30), ring([7.0, 13.75, 2.55], "y", 1.3, 1.4, 0.12, 30)), { sourced: "At the front of the valley beside the water outlet: shop manual supplement, p. 5." });
}

function frontEnd() {
  const sprocket = (r: number, n: number, c: number) => ink(c, gear([0, 0, 0], "x", r, n, 0.98, 0.17, 0.45));
  part("engine", "engine_cam_sprocket", "steel", [15, 0, 0], move(fuse([sprocket(R_CAM, 40, C.cast), ink(C.steel, hex([0.5, 0, 0], "x", 1.1, 0.5), ring([0.52, 0, 0], "x", 0.5, 1.0, 0.1)), ink(C.black, ...circle(0, 0, 1.6, 5).map(([z, y]) => rod([0, y, z], "x", 0.32, 1.0, 12)))]), [CHAIN_X, CAM_Y, 0]),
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
  part("engine", "standin_timing_cover", "engine", [29, -6, 0], solid("timingCover"));
  part("engine", "engine_crank_pulley_239", "enamel", [37, -8, 0], [
    ink(C.black, lathe(crisp([[0.7, -1.9], [1.15, -1.9], [1.15, -0.35], [CRANK_PULLEY - 0.05, -0.3], [CRANK_PULLEY, -0.2], [CRANK_PULLEY - 0.42, -0.03], [CRANK_PULLEY - 0.42, 0.03], [CRANK_PULLEY, 0.2], [CRANK_PULLEY - 0.05, 0.3], [1.3, 0.2], [0.7, 0.2]]), [BELT_X, 0, 0], "x", 40)),
    ink(C.steel, hex([BELT_X + 0.15, 0, 0], "x", 1.1, 0.5), ring([BELT_X + 0.2, 0, 0], "x", 0.5, 0.95, 0.12)),
    ink(C.white, ...[0, 2, 4, 6, 8, 10].map((a) => box([BELT_X - 0.1, CRANK_PULLEY + 0.005, 0], [0.5, 0.03, a ? 0.03 : 0.09], 0.01).rotateX(deg(a + 20)))),
  ], { sourced: "Six timing marks on this pulley: a wide one at top dead center, then 2, 4, 6, 8 and 10 degrees before it. Sized so the fan turns at 0.97 of crank speed.", need: "Outside diameter of the crank, fan and generator pulleys.", value: 1 });
  // Belt with the sourced 38 degree V and 0.38 in width.
  const belt = wrap(beltWheels(GEN_Z), 22).path, half = 0.19, depth = 0.3, inHalf = half - depth * Math.tan(deg(19)), n = belt.length;
  const section: P2[] = [[-half, 0], [half, 0], [inHalf, -depth], [-inHalf, -depth]], rows = belt.map((p, i) => {
    const a = belt[(i + n - 1) % n], b = belt[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nz = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    return section.map(([x, o]) => [BELT_X + x, p[1] + ny * o, p[0] + nz * o] as const);
  });
  const strips = section.map((_, k) => rows.concat([rows[0]]).map((r) => [r[k], r[(k + 1) % 4]]));
  part("cooling", "cooling_fan_belt_v8", "rubber", [8, 0, 0], ink(C.rubber, ...strips.map((s) => skin(s))), { sourced: "44.0 in around the outside, 0.38 in wide, 38 degree V." });
}

function bottomEnd() {
  part("engine", "standin_oil_pan", "enamel", [0, -38, 0], solid("oilPan"));

  // Oil pump: outside the block, low on the left at the rear, with its pickup tube running forward along the pan to the sump.
  inFrame([-8.0, -1.6, -6.7], () => part("engine", "engine_oil_pump_239", "iron", [-6, -14, -16], [solid("oilPump"),
    ink(C.steel, pipe([[2.3, -0.35, -0.2], [3.6, -0.6, -0.35], [5.5, -2.5, -0.55], [8, -3.9, -0.55], [10.4, -4.5, -0.3], [11.6, -4.6, 0.7], [11.9, -4.6, 2.2]], 0.42, 44, 12)),
  ], { sourced: "Outside the block at the left rear, drawing oil through a tube into the side of the front sump: shop manual supplement, p. 5.", need: "Photo of the lower left side of the engine with the pump and filter in view.", value: 1 }));
  inFrame([-4.5, -0.9, -5.3], () => {
    const dir = [0, -0.34, -0.94] as const;
    part("engine", "engine_oil_filter_adapter", "aluminum", [2, -8, -13], [ink(C.alu, lathe(crisp([[0.4, 0], [1.9, 0], [1.9, 0.55], [1.5, 0.7], [0.4, 0.7]]), [0, 0, 0], dir, 28)), ink(C.steel, lathe(crisp([[0, 0.7], [0.4, 0.7], [0.4, 1.4], [0, 1.4]]), [0, 0, 0], dir, 14))], { need: "Whether this car has the canister or a spin-on adapter, and its diameter.", value: 2 });
    part("engine", "engine_oil_filter_239", "enamel", [2, -14, -22], [ink(0x8d2a22, lathe(crisp([[0, 0.75], [1.95, 0.75], [2.05, 0.95], [2.05, 5.6], [1.7, 6.3], [0.5, 6.5], [0, 6.5]]), [0, 0, 0], dir, 28)), ink(C.steel, hex([0, -6.5 * 0.34, -6.5 * 0.94], dir, 0.9, 0.45))], { sourced: "On the left side near the rear: shop manual supplement, p. 5.", need: "Diameter and length of the oil filter can.", value: 2 });
  });
  part("engine", "standin_road_draft_tube", "enamel", [8, -10, -18], solid("draftTube").translate(6.5, -0.9, -5.28), { sourced: "Crankcase ventilation outlet low on the left side, with the tube straight down: shop manual supplement, p. 5." });
  part("engine", "engine_oil_pressure_sender", "steel", [-8, 4, -18], move(fuse([ink(C.brass, hex([0, 0, 0], [0, 0, -1], 0.62, 0.35)), ink(C.steel, lathe(crisp([[0, 0.3], [0.5, 0.3], [0.62, 0.45], [0.62, 1.2], [0.3, 1.3], [0, 1.3]]), [0, 0, 0], [0, 0, -1], 20)), ink(C.black, cyl([0, 0, -1.3], [0, 0, -1.45], 0.3, 0.3, 14)), ink(C.brass, cyl([0, 0, -1.45], [0, 0, -1.75], 0.09, 0.09, 8))]), [-8.6, 1.9, -5.4]), { need: "Photo showing where it screws in.", value: 2 });

  // Front mounts: an arm from each side of the timing cover, down and forward to a cushion on the frame.
  const mount = [
    ink(C.cast, beam([[11.4, -0.6, -4.5], [12.2, -2.2, -4.6], [13.2, -4.6, -4.3], [14.8, -5.5, -3.7], [17.2, -5.6, -2.7], [19.2, -5.5, -2.1]], 1.5, 1.2, true), rod([11.9, -0.7, -4.4], "x", 0.95, 1.2, 20), rod([19.0, -5.5, -2.1], "y", 1.0, 1.1, 22)),
    ink(C.rubber, lathe([[0.3, 0], [1.2, 0], [1.3, 0.3], [1.3, 0.75], [1.2, 1.0], [0.3, 1.0]], [19.0, -7.05, -2.1], "y", 24)),
    ink(C.steel, hex([12.5, -0.7, -4.4], "x", 0.75, 0.35), hex([19.0, -4.95, -2.1], "y", 0.75, 0.4), cyl([19.0, -8.0, -2.1], [19.0, -4.8, -2.1], 0.25, 0.25, 12)),
  ];
  part("engine", "engine_mount_front_v8", "iron", [0, -14, -12], mount, { sourced: "Two mounts in front, one at the transmission. The arms reach forward from the timing cover: shop manual supplement, p. 5.", need: "Distance from the front crossmember to the crank pulley, and the size of the rubber.", value: 1 });
  part("engine", "engine_mount_front_v8__rh", "iron", [0, -14, 12], mirror(fuse(mount)));
}

export function engine() {
  inFrame(ENGINE, () => { block(); crankAndRods(); heads(); valley(); frontEnd(); bottomEnd(); });
}
