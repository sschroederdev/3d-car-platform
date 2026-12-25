// The brakes. Sizes: Ford's shop manual supplement 7098-54, table on p. 151 and text on p. 99. Shape and place of the front brake: the photo on
// p. 99 (fig. 1), measured as described in research/brake-pictures-2026-12-25.md. Master cylinder: p. 110 fig. 6. Rear lines and parking brake
// cables: photos of a 1954 Victoria from below. A part or a route no picture shows is left out (see notModeled and the `need` notes).
import { CatmullRomCurve3, Vector3 } from "three";
import { C, arc, ball, bothSides, box, circle, crisp, cyl, deg, fuse, hex, hose, ink, lathe, mirror, notModeled, part, pipe, ring, rrect, slab, soft, solid, spring, turn, type Finish, type Geo, type Info, type P2, type P3 } from "./kit";
import { bolt, nut } from "./fasteners";
import { MASTER, MASTER_LENGTH, TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";
import { rounded } from "./solidcraft/tools";
import { MOUNT } from "./solidcraft/wheel-parts";
import { aligned } from "./wheels";

/**
 * A brake around its wheel center, upright, +x forward, +y up. On the front wheels the whole brake then leans back by TILT: "rotated 16 1/2 degrees"
 * (p. 99). The photo gives the same: with the four bolts of the spindle level, the anchor pin stands 16 degrees behind the top.
 */
export const TILT = 16.5;
/** Radius of the lining (0.010 in short of the drum), its share of the circle, and the edges of the steel shoe under it. */
export const SHOE = { drum: 5, lining: 4.99, length: 10.84, web: 3 / 16, steel: 0.11, top: 82, bottom: -76 } as const;
/** Where the photo shows each thing, in inches from the wheel center. The front shoe is on +x; the rear one is its mirror image. */
export const AT = {
  anchor: [0, 4.39], cylinder: [0, 2.72], screw: [0, -4.28], hold: [4.3, -1.27], hole: [2.62, 3.49], low: [2.5, -3.45], small: [4.37, 0.73], spring: [1.62, -3.77],
  returnFrom: [2.0, 3.34], returnTo: [3.97, 2.17], hook: [4.12, 2.02], eccentric: [-3.9, 0.05], boss: [3.0, -1.94],
} as const satisfies Record<string, P2>;
/** Bolts through the spindle, level on the car: the upper pair is smaller and closer together. */
export const SPINDLE_BOLTS = { upper: [1.86, 1.02], lower: [2.12, -0.9] } as const satisfies Record<string, P2>;
const PLATE = -2.75, SHOE_Z = -1.25, FACE = MOUNT; // from the wheel center plane: back of the brake, middle of the shoes, face of the wheel
const N = 128; // segments around a drum: flats of 0.25 in, which bow 0.002 in

const DARK = 0x3a3a38, PLATE_BLACK = 0x1c1c1e, SPRING = 0x55585a, BLUE = 0x4d6b8a, IRON = 0x55585a;
const curve = (pts: P2[], n: number): P2[] => new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(x, y, 0)), false, "centripetal").getPoints(n).map((v) => [v.x, v.y] as const);
const wire = (p: P3[], n = p.length * 7, r = 0.05) => pipe(p, r, n, 10);
/** Round part turned from one half section, its corners eased. */
const turned = (p: P2[], at: P3, dir: P3 | "x" | "y" | "z", r = 0.05, seg = 48) => {
  const edge = rounded(p, r, 4);
  return soft(lathe(p[0][0] > 0 ? [...edge, edge[0]] : edge, at, dir, seg)); // a tube is closed on its inside too
};

/** Edge of the shoe's web, followed around the photo: from the anchor pin down the inside to the adjusting screw, and back along the rim. */
function webOutline(): P2[] {
  const rim = SHOE.lining - 3 / 16 - SHOE.steel / 2, [, ay] = AT.anchor, [, sy] = AT.screw;
  return [
    ...arc(0, 0, rim, deg(-69), deg(88.8), 90),
    ...arc(0, ay, 0.24, deg(80), deg(-80), 14), // half round against the anchor pin
    ...rounded([[0.05, 3.76], [0.5, 3.72], [1.04, 3.68], [1.46, 3.5], [1.72, 3.32], [1.66, 2.99], [2.42, 2.9], [2.42, 2.57], [1.72, 2.47], [1.68, 2.32], [3.37, 2.08], [3.36, 1.5], [3.07, 1.44], [3.07, 1.24]], 0.1, 5, false),
    ...curve([[3.4, 1.16], [3.68, 0.95], [3.9, 0.62], [3.99, 0.3], [4.0, 0], [3.95, -0.45], [3.88, -0.8], [3.7, -1.25], [3.47, -1.73], [3.17, -2.08], [2.5, -2.66], [1.8, -3.24], [1.44, -3.58]], 60),
    ...rounded([[1.34, -3.78], [1.42, -3.96], [1.62, -4.07], [1.9, sy + 0.12], [1.9, sy - 0.12], [1.72, sy - 0.2]], 0.06, 4, false),
  ];
}
/** Front shoe of a brake: web, rim and lining. `thick` and `width` are the lining's. */
function shoe(thick: number, width: number): Geo[] {
  const r1 = SHOE.lining - thick, r0 = r1 - SHOE.steel, half = (SHOE.length / (2 * 5)) * (180 / Math.PI), band = (a: number, b: number, from: number, to: number, n: number): P2[] => [...arc(0, 0, to, deg(a), deg(b), n), ...arc(0, 0, from, deg(b), deg(a), n)];
  const hole = ([x, y]: P2, r: number) => circle(x, y, r, 28), back = SHOE_Z - width / 2;
  return [
    ink(C.lining, slab(band(-half, half, r1, SHOE.lining, 72), "z", back, width, { bevel: 0.015, seg: 1 })),
    ink(DARK, slab(band(SHOE.bottom, SHOE.top, r0, r1, 90), "z", back, width),
      slab(webOutline(), "z", SHOE_Z - SHOE.web / 2, SHOE.web, { bevel: 0.018, seg: 2, holes: [hole(AT.hole, 0.16), hole(AT.low, 0.2), hole(AT.small, 0.1), hole(AT.spring, 0.11), hole(AT.hook, 0.08)] })),
  ];
}
/** Front to back twin of a shape. */
const swap = (g: Geo) => turn(mirror(g), "y", Math.PI);

/** Bolts through the spindle flange, all four. */
const fourBolts = [SPINDLE_BOLTS.upper, SPINDLE_BOLTS.lower].flatMap(([x, y]): P2[] => [[x, y], [-x, y]]);
/** Backing plate, 11.1 in across: a ring with the slot for the adjusting tool, stepped in where it bolts on, its rim turned out around the edge of the drum. */
const plate = (lean: number): Geo => {
  const P = PLATE, a = deg(lean), on = ([x, y]: P2): P2 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], step = 3.3;
  const formed = (p: P2[], r: number) => { const edge = rounded(p, r, 5); return soft(lathe([...edge, edge[0]], [0, 0, P], "z", N)); };
  return ink(PLATE_BLACK,
    slab(circle(0, 0, 5.1, N), "z", P - 0.2, 0.12, { holes: [circle(0, 0, step - 0.02, 96), rrect(1.0, 0.42, 0.18, 6, 0, -4.52).map(on)] }),
    slab(circle(0, 0, 2.75, 96), "z", P - 0.48, 0.12, { holes: [circle(0, 0, 1.5, 64), ...fourBolts.map(([x, y]) => circle(x, y, 0.27, 24))] }),
    formed([[2.72, -0.36], [2.98, -0.36], [step, -0.08], [step + 0.05, -0.08], [step + 0.05, -0.2], [step - 0.02, -0.2], [3.04, -0.48], [2.72, -0.48]], 0.09),
    formed([[5.05, -0.08], [5.38, -0.08], [5.47, 0.02], [5.47, 0.24], [5.57, 0.24], [5.57, -0.06], [5.45, -0.2], [5.05, -0.2]], 0.05),
    ...[-1, 1].map((s) => { const [x, y] = on([s * AT.boss[0], AT.boss[1]]); return soft(lathe(rounded([[0, -0.03], [0.24, -0.03], [0.43, -0.08], [0.43, -0.14], [0, -0.14]], 0.04, 4), [x, y, P + 0.02], "z", 36)); }),
  );
};

/** Drum, 10 in inside: a pressed steel face with a cast iron ring around it. `deep` is how far the ring reaches behind the face. */
function drum(deep: number): Geo[] {
  const R = SHOE.drum, f = FACE - 0.02, low = f - deep;
  return [
    ink(IRON, slab(circle(0, 0, R + 0.02, N), "z", f - 0.15, 0.15, { bevel: 0.03, seg: 3, holes: [circle(0, 0, 1.42, 64), ...circle(0, 0, 2.25, 5).map(([x, y]) => circle(x, y, 0.27, 24)), rrect(0.3, 0.6, 0.14, 6, 0, 4.66)] })),
    ink(C.cast, soft(lathe(rounded([[R, f - 0.13], [R, low], [R + 0.4, low], [R + 0.4, low + 0.28], [R + 0.27, low + 0.34], [R + 0.27, f - 0.12], [R + 0.17, f - 0.02], [R, f - 0.02]], 0.05, 4), [0, 0, 0], "z", N))),
  ];
}

/** Shapes drawn around the right wheel center, +z pointing away from the car. */
const corner = (name: string, finish: Finish, x: number, track: number, out: P3, shapes: Geo | Geo[], about?: Info) => {
  const g = fuse([shapes].flat()).translate(x, WHEEL_Y, track / 2);
  bothSides("brakes", name, finish, out, x === XF ? aligned(g) : g, about); // the front brakes sit on the spindle, so they take its camber and toe
};

const FIG = "photo in the shop manual supplement, p. 99";
/** Pieces the front and rear brakes share, drawn upright. */
function anchor(): Geo[] {
  const [, y] = AT.anchor;
  return [ink(C.steel, turned([[0, PLATE - 0.4], [0.25, PLATE - 0.4], [0.25, SHOE_Z + 0.12], [0.24, SHOE_Z + 0.2], [0.175, SHOE_Z + 0.24], [0.175, SHOE_Z + 0.52], [0, SHOE_Z + 0.52]], [0, y, 0], "z", 0.02, 36), nut([0, y, PLATE - 0.2], [0, 0, -1], "1/2", { under: "lock", past: 0.12 }))];
}
/** Plate over the ends of both shoes. */
const guide = (): Geo => ink(C.alu, slab(rounded([[1.27, 4.42], [1.05, 4.6], [0.1, 4.72], [-0.4, 4.68], [-1.05, 4.6], [-1.2, 4.32], [-1.0, 3.9], [0, 3.76], [1.05, 3.76]], 0.14, 6), "z", SHOE_Z + 0.11, 0.07, { bevel: 0.015, seg: 2, holes: [circle(0, AT.anchor[1], 0.255, 36)] }));
/** Coil springs from each shoe, their wires hooked around the anchor pin one behind the other. */
function returns(): Geo[] {
  const [, ay] = AT.anchor, [fx, fy] = AT.returnFrom, [tx, ty] = AT.returnTo, [hx, hy] = AT.hook, R = 0.225;
  return [-1, 1].flatMap((s) => {
    const z = SHOE_Z + 0.36 + (s < 0 ? 0.1 : 0), loop = Array.from({ length: 9 }, (_, i): P3 => { const a = deg(200 - i * 26); return [s * R * -Math.cos(a), ay + R * Math.sin(a), z]; });
    return [spring([s * fx, fy, z], [s * tx, ty, z], 0.17, 0.045, 16, 18, 8),
      wire([...loop.reverse(), [s * 0.62, ay - 0.36, z], [s * 1.2, 3.74, z], [s * (fx - 0.2), fy + 0.13, z], [s * fx, fy + 0.15, z]], 80, 0.045),
      wire([[s * tx, ty - 0.14, z], [s * (tx + 0.1), ty - 0.12, z - 0.02], [s * hx, hy, z - 0.12], [s * hx, hy, SHOE_Z - 0.18]], 28, 0.045)];
  });
}
/** Adjusting screw along x: star wheel and short socket toward the front shoe, the long nut toward the rear one. */
function adjuster(): Geo[] {
  const at: P3 = [0, AT.screw[1], SHOE_Z];
  const star: P2[] = Array.from({ length: 24 }, (_, i) => [[0, 0.4], [0.22, 0.48], [0.5, 0.48], [0.72, 0.4]].map(([f, r]): P2 => { const a = ((i + f) / 24) * 2 * Math.PI; return [SHOE_Z + r * Math.cos(a), at[1] + r * Math.sin(a)]; })).flat();
  // Two jaws on each end, one on each side of the web.
  const fork = (s: 1 | -1, from: number, r: number) => [-1, 1].map((k) => slab(rounded([[s * from, at[1] - r], [s * 1.8, at[1] - r], [s * 1.8, at[1] + r], [s * from, at[1] + r]], 0.07, 5), "z", SHOE_Z + (k < 0 ? -0.27 : 0.105), 0.165, { bevel: 0.03, seg: 2 }));
  return [
    ink(C.bright, turned([[0, 0.3], [0.13, 0.3], [0.13, 0.86], [0, 0.86]], at, "x", 0.02), turned([[0, 0.84], [0.2, 0.84], [0.25, 0.96], [0.27, 1.3], [0.24, 1.46], [0, 1.46]], at, "x", 0.05), ...fork(1, 1.4, 0.17)),
    ink(C.cast, slab(star, "x", 0.66, 0.11)),
    ink(C.steel, turned([[0, -1.38], [0.23, -1.38], [0.255, -1.3], [0.255, 0.02], [0.225, 0.05], [0.225, 0.1], [0.26, 0.13], [0.26, 0.24], [0.2, 0.32], [0, 0.32]], at, "x", 0.025), ...fork(-1, 1.32, 0.17)),
  ];
}
/** Spring between the shoes, above the adjusting screw. */
function lowSpring(): Geo[] {
  const z = SHOE_Z + 0.2, [hx, hy] = AT.spring, y = -3.6;
  return [spring([-1.05, y, z], [1.2, y, z], 0.115, 0.034, 18, 16, 8), ...[-1, 1].map((s) => wire([[s > 0 ? 1.2 : -1.05, y + 0.1, z], [s * 1.38, y - 0.02, z], [s * hx, hy, z - 0.04], [s * hx, hy, SHOE_Z - 0.16]], 24, 0.034))];
}
/** Pin, spring and cup that hold each shoe against the plate. The photo shows the face of the cups. */
const holds = (): Geo[] => [-1, 1].flatMap((s) => {
  const at: P3 = [s * AT.hold[0], AT.hold[1], SHOE_Z];
  return [ink(C.steel, turned([[0, PLATE - SHOE_Z - 0.28], [0.18, PLATE - SHOE_Z - 0.28], [0.18, PLATE - SHOE_Z - 0.21], [0.07, PLATE - SHOE_Z - 0.18], [0.07, 0.66], [0.11, 0.69], [0.11, 0.75], [0, 0.77]], at, "z", 0.015, 20),
    turned([[0.08, 0.5], [0.2, 0.5], [0.27, 0.6], [0.38, 0.6], [0.38, 0.54], [0.31, 0.53], [0.24, 0.44], [0.08, 0.44]], at, "z", 0.02, 40)),
  ink(BLUE, spring([at[0], at[1], SHOE_Z + 0.13], [at[0], at[1], SHOE_Z + 0.55], 0.27, 0.035, 4, 24, 8))];
});
/** Wheel cylinder body. `bore` from p. 151; the wall around it is an estimate. */
function wheelCylinder(bore: number): Geo[] {
  const r = bore / 2 + 0.14, at: P3 = [0, AT.cylinder[1], SHOE_Z];
  return [ink(C.cast, turned([[bore / 2, -1.04], [r + 0.02, -1.04], [r + 0.02, -0.9], [r - 0.02, -0.84], [r - 0.02, 0.84], [r + 0.02, 0.9], [r + 0.02, 1.04], [bore / 2, 1.04]], at, "x", 0.03, 72),
    slab(rrect(1.9, 0.7, 0.28, 8, 0, at[1]), "z", PLATE - 0.35, SHOE_Z - PLATE - bore / 2 + 0.29, { bevel: 0.05, seg: 3 }))];
}
/** Boots and the links that push the shoes, seen on both ends of the cylinder. */
function boots(bore: number): [Geo, Geo] {
  const r = bore / 2 + 0.14, at: P3 = [0, AT.cylinder[1], SHOE_Z], ends = [[1, 0, 0], [-1, 0, 0]] as const satisfies P3[];
  const link = (s: number) => slab(rounded([[s * 1.3, at[1] - 0.16], [s * 1.75, at[1] - 0.15], [s * 2.34, at[1] - 0.06], [s * 2.34, at[1] + 0.1], [s * 1.75, at[1] + 0.17], [s * 1.3, at[1] + 0.17]], 0.05, 5), "z", SHOE_Z - 0.17, 0.34, { bevel: 0.05, seg: 3 });
  // A slot in the end of each link takes the web of the shoe.
  return [ink(C.rubber, ...ends.map((d) => turned([[r - 0.05, 0.98], [r + 0.07, 0.98], [r + 0.08, 1.14], [r + 0.02, 1.18], [r + 0.02, 1.24], [r + 0.05, 1.28], [r + 0.03, 1.4], [r - 0.22, 1.5], [0.18, 1.52], [0.18, 1.42], [r - 0.12, 1.36]], at, d, 0.035, 64))), ink(C.steel, link(1), link(-1))];
}

function front() {
  const f = (name: string, finish: Finish, out: number, shapes: Geo | Geo[], about?: Info, dx = 0, dy = 0) => corner(name, finish, XF, TRACK_F, [dx, dy, out], shapes, about);
  const t = deg(TILT), lean = (g: Geo) => turn(g, "z", t), leaned = (gs: Geo[]) => gs.map(lean), on = (x: number, y: number, z: number): P3 => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), z];

  f("brake_front_drum", "iron", 25, drum(2.62), { sourced: "10 in inside, steel disc with a cast iron drum, wide enough for the 2 1/4 in lining: shop manual supplement, p. 151. The slot for the feeler gauge is named on p. 100.", need: "Photo of a front drum from the outside and its depth and outside diameter. No picture we have shows one.", value: 1 });
  f("brake_front_hub", "steel", 18, solid("frontHub"), { sourced: "Five 1/2 in studs on a 4.5 in circle.", need: "Overall length of the hub.", value: 3 });
  // Tapered roller bearings, one mesh: inner and outer cone, rollers and cup.
  const bearing = (bore: number, od: number, w: number, z: number, s: 1 | -1) => {
    const m = (bore + od) / 4, place = (g: Geo) => (s === 1 ? g : turn(g, "y", Math.PI)).translate(0, 0, z);
    return [ink(C.bright, place(lathe(crisp([[bore / 2, -w / 2], [m - 0.02, -w / 2], [m - 0.12, w / 2], [bore / 2, w / 2], [bore / 2, -w / 2]]), [0, 0, 0], "z", 48))),
      ink(C.steel, ...Array.from({ length: 16 }, (_, i) => place(turn(cyl([m + 0.12, 0, -w * 0.36], [m + 0.01, 0, w * 0.36], 0.11, 0.095, 12), "z", (i / 16) * Math.PI * 2)))),
      ink(C.alu, place(lathe(crisp([[m + 0.23, -w * 0.4], [od / 2, -w * 0.4], [od / 2, w * 0.4], [m + 0.11, w * 0.4], [m + 0.23, -w * 0.4]]), [0, 0, 0], "z", 48)))];
  };
  f("brake_front_wheel_bearings", "steel", 13, [...bearing(1.2495, 2.45, 0.7, -2.1, -1), ...bearing(0.7495, 1.75, 0.6, 1.45, 1)], { sourced: "Spindle fits: 1.2495 in inner bearing, 0.7495 in outer bearing.", need: "Numbers stamped on the bearings, which give their outside sizes.", value: 2 });

  f("brake_front_backing_plate", "chassis", -5, plate(TILT), { sourced: `Rim, step and the two round bosses: ${FIG}. The brake on it is turned 16 1/2 degrees to the rear, as the text there says.`, need: "Outside diameter of the plate and a photo of its back.", value: 2 });
  const spindleBolts = ([x, y]: P2, size: "3/8" | "1/2") => [-1, 1].flatMap((s) => [bolt([s * x, y, PLATE + 0.15], [0, 0, 1], size, 0.95), nut([s * x, y, PLATE - 0.48], [0, 0, -1], size, { under: "lock", past: 0.1 })]);
  f("brake_backing_plate_upper_nut", "steel", -8, spindleBolts(SPINDLE_BOLTS.upper, "3/8"), { sourced: `Two upper bolts, smaller and closer together than the lower ones: ${FIG}. Nuts 28-43 lb-ft, p. 152. The 3/8 in thread is read from that torque and the size in the photo.`, need: "Thread size of the upper bolts.", value: 3 }, 0, 4);
  f("brake_backing_plate_lower_nut", "steel", -8, spindleBolts(SPINDLE_BOLTS.lower, "1/2"), { sourced: `Two lower bolts: ${FIG}. Nuts 70 lb-ft at least, p. 152. The 1/2 in thread is read from that torque and the size in the photo.`, need: "Thread size of the lower bolts.", value: 3 }, 0, -4);
  f("brake_front_baffle_gasket", "felt", -9, ink(C.gasket, slab(circle(0, 0, 2.7, 72), "z", PLATE - 0.4, 0.06, { holes: [circle(0, 0, 1.6, 48), ...fourBolts.map(([x, y]) => circle(x, y, 0.27, 24))] })), { need: "Trace of the old gasket on paper.", value: 3 });
  f("brake_front_adjusting_hole_cover", "rubber", -8, leaned([ink(C.rubber, slab(rrect(1.2, 0.62, 0.27, 10, 0, -4.52), "z", PLATE - 0.31, 0.1, { bevel: 0.03, seg: 3 }), slab(rrect(0.96, 0.38, 0.17, 10, 0, -4.52), "z", PLATE - 0.22, 0.2, { bevel: 0.03, seg: 3 }))]), { sourced: "Covers the slot in the carrier plate that the adjusting tool goes through: shop manual supplement, p. 100.", need: "Size of the slot in the backing plate.", value: 3 }, 0, -4);

  f("brake_front_anchor_pin", "steel", 2, leaned([...anchor(), guide()]), { sourced: `One per wheel, 4.4 in above the wheel center, with a plate over the ends of the shoes: ${FIG}.`, need: "Diameter of the pin where the shoes rest on it.", value: 3 }, 0, 5);
  const lining = (thick: string) => `Lining 10.84 x 2 1/4 x ${thick} in, for a 10 in drum: shop manual supplement, p. 151. Web 3/16 in thick, and the outline of the shoe with its holes: p. 99.`;
  f("brake_front_shoe_primary", "chassis", 5, leaned(shoe(3 / 16, 2.25)), { sourced: lining("3/16"), need: "Photo of a shoe on its own, with the rivets.", value: 2 }, 9);
  f("brake_front_shoe_secondary", "chassis", 5, leaned(shoe(15 / 64, 2.25).map(swap)), { sourced: lining("15/64") }, -9);
  f("brake_front_retracting_spring", "steel", 11, leaned([ink(BLUE, ...returns())]), { sourced: `One from the anchor pin to each shoe: ${FIG}. The color is not known.`, need: "Color and free length of the springs.", value: 3 }, 0, 5);
  f("brake_front_adjusting_screw", "steel", 4, leaned(adjuster()), { sourced: `At the bottom, its star wheel toward the front shoe, 3.6 in long as fitted: ${FIG}.`, need: "Overall length screwed in.", value: 3 }, 0, -6);
  f("brake_front_adjusting_screw_spring", "steel", 9, leaned([ink(SPRING, ...lowSpring())]), { sourced: `Above the adjusting screw, hooked into both shoes: ${FIG}.`, need: "Length of the spring, free.", value: 3 }, 0, -4);
  f("brake_front_hold_down_kit", "steel", 14, leaned(holds()), { sourced: `A round cup on each shoe, 1.3 in below the wheel center: ${FIG}.`, need: "Photo of the pins, springs and cups off the car.", value: 3 });
  // Eccentric behind the rear shoe, its edge showing inside the web, and the spring that holds the shoe against it.
  const [ex, ey] = AT.eccentric, [ax, ay] = AT.small, sz = SHOE_Z + 0.16;
  f("standin_brake_front_eccentric", "steel", 3, leaned([
    ink(C.steel, turned([[0, PLATE - 0.3], [0.16, PLATE - 0.3], [0.16, SHOE_Z - 0.42], [0.4, SHOE_Z - 0.4], [0.4, SHOE_Z - 0.12], [0, SHOE_Z - 0.12]], [ex, ey, 0], "z", 0.03, 48), nut([ex, ey, PLATE - 0.2], [0, 0, -1], "5/16", { under: "lock", past: 0.12 })),
    ink(SPRING, spring([-1.82, 0.27, sz], [-2.82, 0.44, sz], 0.075, 0.024, 16, 14, 8), wire([[-2.82, 0.5, sz], [-2.95, 0.46, sz], [-3.7, 0.6, sz], [-ax, ay, sz - 0.05], [-ax, ay, SHOE_Z - 0.15]], 40, 0.024), wire([[-1.82, 0.34, sz], [-1.7, 0.26, sz - 0.05], [-1.66, 0.25, PLATE + 0.22]], 18, 0.024)),
  ]), { sourced: `Eccentric and adjusting spring on the rear shoe: ${FIG}. Lock nut 130-230 lb-in, p. 100.`, need: "Photo of the back of the brake, showing the eccentric's nut.", value: 3 }, -4);

  // Wheel cylinder, 1 1/8 in bore.
  const [rubber, links] = boots(1.125), wy = AT.cylinder[1];
  f("brake_front_wheel_cylinder", "iron", 1, leaned(wheelCylinder(1.125)), { sourced: `1 1/8 in bore: shop manual supplement, p. 151. 2.1 in long: ${FIG}.`, need: "Outside diameter of the cylinder, and a photo of the back with the bleeder screw.", value: 3 }, 0, -2);
  f("brake_front_wheel_cylinder_kit", "rubber", 7, leaned([rubber, links, ink(C.alu, ...([[1, 0, 0], [-1, 0, 0]] as P3[]).map((d) => lathe(crisp([[0, 0.32], [0.555, 0.32], [0.555, 0.95], [0, 0.95]]), [0, wy, SHOE_Z], d, 48)))]), { sourced: `Boots and links: ${FIG}. Pistons for the 1 1/8 in bore.` }, 0, 3);
  f("brake_front_wheel_cylinder_hardware", "steel", -9, leaned([-0.65, 0.65].map((x) => bolt([x, wy, PLATE - 0.48], [0, 0, -1], "5/16", 0.7, "lock"))), { need: "Bolt size.", value: 3 }, 0, 3);
  // Hose, 14.25 in: from the wheel cylinder to a bracket on the frame, in wheel coordinates.
  const HZ = -10.55, [bx, by] = on(0, wy, 0), start: P3 = [bx, by, PLATE - 0.85], end: P3 = [-6.6, 5.2, HZ], line = hose(start, end, [-0.3, 0.5, -1], [0.1, 0, 1], 14.25), hub = [bx, by] as const;
  f("brake_front_hose", "rubber", -12, [ink(C.rubber, pipe(line, 0.24, 72, 24)), ink(C.steel, cyl(line[0], line[1], 0.31, 0.31, 28), cyl(line[11], line[12], 0.31, 0.31, 28), ball(start, 0.36, [1, 1, 0.8], 24), hex([end[0], end[1], end[2] + 0.25], [0, 0, -1], 0.7, 0.35))], { sourced: "14.25 in long. A hose curves from the frame to the brake behind each front wheel's center on photos of a 1954 Victoria from below.", need: "Photo from behind a front wheel, showing the hose from the frame bracket to the brake.", value: 2 });
  f("brake_front_hose_bolt", "steel", -19, ink(C.brass, hex([...hub, PLATE - 1.21], [0, 0, -1], 0.62, 0.3), cyl([...hub, PLATE - 1.21], [...hub, PLATE + 0.2], 0.19, 0.19, 24)), { need: "Thread size and length.", value: 3 }, 0, 4);
  f("brake_front_hose_gasket", "steel", -16, ink(C.copper, ring([...hub, PLATE - 1.17], "z", 0.2, 0.38, 0.07, 36), ring([...hub, PLATE - 0.52], "z", 0.2, 0.38, 0.07, 36)), undefined, 0, 4);
  f("brake_front_hose_clip", "steel", -15, ink(C.steel, slab([[-0.5, 0.45], [0.5, 0.45], [0.5, -0.5], [0.3, -0.5], [0.3, 0.1], ...arc(0, 0.1, 0.3, 0, Math.PI, 16), [-0.3, -0.5], [-0.5, -0.5]], "z", -0.03, 0.06).translate(end[0], end[1], end[2] + 0.12)), { need: "Photo of the bracket on the frame.", value: 3 }, -4, 4);
}

/** Rear brake: upright, without the eccentric, with narrower shoes and a 7/8 in cylinder. The text on p. 99 says what differs; no picture shows one. */
function rear() {
  const r = (name: string, finish: Finish, out: number, shapes: Geo | Geo[], about?: Info, dx = 0, dy = 0) => corner(name, finish, XR, TRACK_R, [dx, dy, out], shapes, about);
  r("brake_rear_drum", "iron", 12, [...drum(2.35), ink(C.steel, ...circle(0, 0, 2.25, 5).map(([x, y]) => turned([[0, -0.3], [0.25, -0.3], [0.25, FACE + 0.85], [0.19, FACE + 0.93], [0, FACE + 0.93]], [x, y, 0], "z", 0.02, 28)), turned([[1.45, FACE - 0.2], [1.45, FACE + 0.15], [1.3, FACE + 0.35], [0.7, FACE + 0.45], [0, FACE + 0.48], [0, FACE - 0.2]], [0, 0, 0], "z", 0.06, 64))], { sourced: "10 in inside, wide enough for the 1 3/4 in rear lining: shop manual supplement, p. 151.", need: "Photo of a rear drum from the outside, and its depth and outside diameter.", value: 1 });
  r("standin_rear_shoes", "chassis", 4, [...shoe(3 / 16, 1.75), ...shoe(3 / 16, 1.75).map(swap)], { sourced: "Lining 10.84 x 1 3/4 x 3/16 in: shop manual supplement, p. 151. Web 3/16 in thick, p. 99. The outline is the front shoe's." });
  r("standin_rear_backing_plate", "chassis", -4, [plate(0), ...[45, 135, 225, 315].map((a) => bolt([2.2 * Math.cos(deg(a)), 2.2 * Math.sin(deg(a)), PLATE - 0.36], [0, 0, 1], "3/8", 0.3))], { need: "Photo of the back of a rear brake.", value: 2 });
  const [rubber, links] = boots(0.875);
  r("brake_rear_wheel_cylinder", "iron", 6, [...wheelCylinder(0.875), rubber, links], { sourced: "7/8 in bore: shop manual supplement, p. 151.", need: "Length of the cylinder body.", value: 3 }, 0, -2);
  r("standin_rear_brake_hardware", "steel", 9, [...anchor(), guide(), ...adjuster(), ...holds(), ink(BLUE, ...returns()), ink(SPRING, ...lowSpring())], { sourced: "The front brake's pieces, standing upright.", need: "Photo of a rear brake with the drum off.", value: 1 });
  notModeled.brake_parking_lever_clip = "No picture shows the parking brake lever and link inside a rear brake. Needs a photo of a rear brake with the drum off.";
}

/** Master cylinder on the firewall, 1.00 in bore: four ears, a round reservoir with a hex cap, and a body that narrows toward its front end. */
function master() {
  const [tail, my, mz] = MASTER, mx = tail + 0.75, long = MASTER_LENGTH - 0.75, at: P3 = [mx, my, mz], up = 0.41, res = 1.62; // middle of the four bolts above the bore, and the reservoir ahead of the firewall
  const ear: P2[] = [[-1.65, 1.45], [1.65, 1.45], [1.65, -1.45], [-1.65, -1.45]], bolts = ear.map(([z, y]): P3 => [mx + 0.34, my + up + y, mz + z]);
  // Two straps across, one at each pair of ears, on a square foot. The firewall leans, so the lower one is deeper.
  const foot = [1, -1].map((k) => slab(rrect(4.15, 0.86, 0.42, 12, mz, my + up + k * 1.45), "x", mx - (k < 0 ? 0.4 : 0), k < 0 ? 0.74 : 0.34, { bevel: 0.06, seg: 3 }));
  part("brakes", "brake_master_cylinder", "iron", [10, 8, 0], [
    ink(C.cast, ...foot, slab(rrect(2.3, 3.3, 0.4, 10, mz, my + up), "x", mx, 0.4, { bevel: 0.05, seg: 3 }),
      turned([[0, tail - mx], [1.05, tail - mx], [1.12, 0.2], [1.12, 1.0], [1.17, 2.6], [1.17, 4.3], [1.05, 5.0], [0.8, 5.75], [0.75, 6.2], [0.77, 7.0], [0.77, long - 0.12], [0.62, long], [0, long]], at, "x", 0.35, 72),
      turned([[0, 0], [1.08, 0], [1.08, 2.42], [1.02, 2.46], [0, 2.46]], [mx + res, my, mz], "y", 0.05, 72)),
    ink(C.steel, turned([[0, 2.44], [0.97, 2.44], [0.97, 2.62], [0.88, 2.7], [0, 2.72]], [mx + res, my, mz], "y", 0.04, 64), hex([mx + res, my + 2.7, mz], "y", 0.8, 0.32), ...bolts.map((b) => bolt(b, [1, 0, 0], "3/8", 0.5))),
    // Block on the front end, where the brake line leaves to the left.
    ink(C.brass, box([mx + long + 0.3, my, mz], [0.6, 0.95, 0.95], 0.12, 3), cyl([mx + long + 0.3, my, mz - 0.4], [mx + long + 0.3, my, mz - 0.85], 0.2, 0.2, 24)),
  ], { sourced: "1.00 in bore: shop manual supplement, p. 151. Four ears, round reservoir and tapered body: photo on p. 110 (fig. 6). The line leaves the front end to the left: p. 101 (fig. 2).", need: "Photo of the cylinder on the firewall with a ruler beside it.", value: 1 });
}

/** Lines behind the seat, and the cables of the parking brake, from photos of a 1954 Victoria from below (research/brake-pictures-2026-12-25.md). */
function lines() {
  const wy = AT.cylinder[1], tube = (p: P3[], n = 40) => pipe(p, 0.125, n, 14, true, 0.3), tee: P3 = [XR - 0.45, WHEEL_Y + 1.78, -11.6], hoseEnd: P3 = [-51.3, 20.95, -5.4];
  const wheelEnd = (s: 1 | -1): P3[] => [[XR - 0.4, WHEEL_Y + 1.72, s * 16.4], [XR - 0.4, WHEEL_Y + 2.35, s * 18.4], [XR - 0.4, WHEEL_Y + 2.4, s * 23.2], [XR, WHEEL_Y + wy, s * 24.6], [XR, WHEEL_Y + wy, s * (TRACK_R / 2 + PLATE)]];
  part("brakes", "brake_line_kit", "steel", [0, -10, 0], ink(C.bright,
    tube([[-24, 11.72, -17.3], [-31, 12.4, -17.25], [-40, 16.6, -17.2], [-45.6, 18.6, -16.6], [-46.9, 20.2, -12.5], [-48, 20.95, -8], hoseEnd], 120),
    tube([[tee[0], tee[1], tee[2] - 0.3], ...wheelEnd(-1)], 90),
    // Over the back of the axle housing to the right wheel.
    tube([[tee[0], tee[1], tee[2] + 0.3], [XR - 0.6, WHEEL_Y + 1.85, -8.6], [XR - 1.4, WHEEL_Y + 3.3, -6], [XR - 2.2, WHEEL_Y + 5.1, -3], [XR - 2.4, WHEEL_Y + 5.6, 0], [XR - 2.2, WHEEL_Y + 5.1, 3], [XR - 1.4, WHEEL_Y + 3.3, 6], [XR - 0.6, WHEEL_Y + 1.85, 8.6], ...wheelEnd(1)], 200),
    box(tee, [0.75, 0.6, 0.7], 0.1, 2), hex([tee[0], tee[1] + 0.28, tee[2]], "y", 0.5, 0.25), box(hoseEnd, [0.5, 0.6, 0.6], 0.1, 2)),
  { sourced: "The rear half only. The block on the left axle tube, the line over the back of the housing and the one along the left rail: photos of a 1954 Victoria from below.", need: "The front half is left out because no picture shows it. Photos of the lines from the master cylinder down to the frame, across to both front wheels, and along the left rail.", value: 1 });
  part("brakes", "standin_brake_hose_rear", "rubber", [-4, 8, 0], [
    ink(C.rubber, pipe([hoseEnd, [-52.6, 20.7, -5.4], [-54.6, 19.4, -5.6], [-55.6, 18.4, -7.2], [-56.0, 17.9, -9.4], [-56.9, 17.2, -11.1], [tee[0], tee[1] + 0.7, tee[2]]], 0.22, 80, 24)),
    ink(C.steel, cyl([-51.4, 20.95, -5.4], [-52.4, 20.76, -5.4], 0.3, 0.3, 28), cyl([tee[0], tee[1] + 0.3, tee[2]], [tee[0], tee[1] + 1.1, tee[2]], 0.29, 0.29, 28))],
  { sourced: "From the crossmember ahead of the axle back and to the left, down to the block on the left axle tube: photos of a 1954 Victoria from below.", need: "Length of the hose between the frame and the axle.", value: 3 });

  // Parking brake: one lever behind the crossmember pulls a loop, and two cables run from it past the rails to the rear wheels.
  const Y = 10, ring0: P3 = [9.6, Y, 0], knot: P3 = [6.3, Y - 0.1, 0], clamp: P3 = [-40.4, 13.2, 14.5];
  const path: P3[] = [clamp, [-44, 13.0, 16.9], [-48.5, 12.8, 19.6], [-52, 12.3, 22.6], [XR + 3.4, 11.4, 24.6], [XR + 2.3, 11.0, 25.3]];
  const run = new CatmullRomCurve3(path.map((p) => new Vector3(...p)), false, "centripetal"), piece = (a: number, b: number, n: number): P3[] => Array.from({ length: n + 1 }, (_, i) => run.getPointAt(a + ((b - a) * i) / n).toArray() as unknown as P3);
  // Round wire wound close around the cable, as armor.
  const armor = piece(0.06, 0.5, 44).map((p, i, all) => { const d = new Vector3(...all[Math.min(i + 1, all.length - 1)]).sub(new Vector3(...all[Math.max(i - 1, 0)])).normalize(); return ring(p, d.toArray() as unknown as P3, 0.12, 0.23, 0.12, 20); });
  bothSides("brakes", "standin_parking_brake_cable", "steel", [0, -10, 4], [
    ink(C.steel, pipe([knot, clamp], 0.07, 2, 12), ...armor, pipe(piece(0, 0.55, 30), 0.13, 40, 16)),
    ink(C.black, pipe(piece(0.48, 1, 30), 0.27, 60, 24)),
    // Cone spring that covers the end of the armor at the bracket on the rail.
    ink(SPRING, ...Array.from({ length: 7 }, (_, i) => { const d = v(knot, clamp); return ring([clamp[0] + d[0] * (-0.3 - i * 0.24), clamp[1] + d[1] * (-0.3 - i * 0.24), clamp[2] + d[2] * (-0.3 - i * 0.24)], d, 0.09, 0.42 - i * 0.035, 0.17, 28); })),
  ], { sourced: "From a loop behind the third crossmember to a bracket on each rail, then in armor under the rail and over the spring to the wheel: photos of a 1954 Victoria from below. Placed to about 2 in.", need: "Distance from the loop to the crossmember.", value: 2 });
  part("brakes", "standin_parking_brake_equalizer", "steel", [0, -8, 0], ink(C.steel,
    pipe([knot, [7.4, Y - 0.1, 0.7], [8.7, Y, 0.95], ring0, [8.7, Y, -0.95], [7.4, Y - 0.1, -0.7], knot], 0.07, 60, 12),
    cyl([9.2, Y, 0], [14.0, Y, 0], 0.13, 0.13, 20)), { sourced: "The wire loop and the rod that pulls it through the crossmember: photos of a 1954 Victoria from below.", need: "Photo from below of the crossmember behind the transmission, showing the lever and where the front cable joins it. Neither is drawn yet.", value: 2 });
  notModeled.brake_overhaul_kit_1954 = "A kit. The parts in it are shown one by one under their own names.";
}
/** Direction from one point to another. */
const v = (a: P3, b: P3): P3 => new Vector3(...b).sub(new Vector3(...a)).normalize().toArray() as unknown as P3;

export function brakes() { front(); rear(); master(); lines(); }
