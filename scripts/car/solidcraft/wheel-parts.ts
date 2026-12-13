// SolidCraft designs for the wheels, tires and wheel covers. Origin at the wheel center, +z away from the car, inches.
// Sizes: 15 x 5K rim, 6.70-15 tire, five studs on a 4.5 in circle, 0.062 in offset (Ford's shop manual supplement 7098-54, p. 151).
// The proportions of the cover, the whitewall and the painted rim edge were read off a straight side photo of a 1954 Victoria
// (FordVictoria54Oct07Leftside) and the crest off a close photo of a cover (FordVictoria54Oct07Hubcap, credits in public/models/README.md).
// How deep each step of the cover is, the tread and the wheel disc are estimated.
import { arc, Design, type P2, type P3 } from "./sc";
import { around, bevel, label, mids, rounded } from "./tools";

const RUBBER = 0x1b1b1c, PAINT = 0x2f7f86, STEEL = 0xa9adb1, CHROME = 0xe4e6e8, BRASS = 0xb8963f;
const OUT: P3 = [0, 0, 1], O: P3 = [0, 0, 0];
/** Sheet metal section: one face, then the other, as [radius, distance out]. */
const sheet = (a: P2[], b: P2[]): P2[] => [...a, ...[...b].reverse()];

/** Rolling radius from Ford's 753 turns per mile, half the section width, and the edge of the whitewall. */
export const TIRE = { radius: 13.39, half: 3.4, white: [8.3, 10.87], pitches: 56 } as const;
/** One pitch of the tire, centered on top. ../wheels.ts repeats it all the way around. */
export function tire() {
  const m = new Design(0.12), R = TIRE.radius, W = TIRE.half, N = TIRE.pitches;
  const side: P2[] = [[7.55, 2.2], [7.75, 2.46], [8.2, 2.56], [8.45, 2.82], [8.9, 3.1], [9.6, 3.33], [10.3, W], [10.85, W - 0.01], [10.9, W - 0.07], [11.15, W - 0.09], [11.2, W - 0.02], [11.32, W - 0.04], [11.36, W - 0.13], [11.55, W - 0.17], [11.6, W - 0.1], [11.72, W - 0.13], [11.76, W - 0.23], [12.3, 2.98], [12.8, 2.68], [13.14, 2.38], [R - 0.12, 2.1], [R - 0.03, 1.1]];
  m.lathe([...side, ...side.map(([r, z]): P2 => [r, -z]).reverse()], O, OUT, { new: "Tire", color: RUBBER });
  const turn = m.commands[m.commands.length - 1];
  turn.params = { ...turn.params, angle: `${360 / N} deg`, direction: "symmetric" };
  // Four zigzag grooves, slots in the shoulders, thin sipes across the ribs.
  const p = (R + 0.05) * Math.tan(Math.PI / N), slot = (name: string, outline: P2[], depth: number) => { m.extrude("y", outline, R - depth, 0.5, { cut: "Tire" }); label(m, name); };
  for (const [i, z] of [-1.36, -0.46, 0.46, 1.36].entries()) {
    const k = i % 2 ? 1 : -1, w = 0.1, a = 0.075 * k;
    slot(`Groove${i}`, [[-p, z - a - w], [0, z + a - w], [p, z - a - w], [p, z - a + w], [0, z + a + w], [-p, z - a + w]], 0.33);
  }
  for (const s of [-1, 1]) {
    slot(`Shoulder${s}`, [[-0.13, s * 2.75], [-0.09, s * 1.72], [0.09, s * 1.72], [0.13, s * 2.75]], 0.36);
    slot(`Sipe${s}`, [[p - 0.2, s * 0.62], [p - 0.17, s * 0.62], [p - 0.05, s * 1.16], [p - 0.08, s * 1.16]], 0.2);
  }
  slot("SipeMiddle", [[-0.1, -0.2], [-0.07, -0.2], [0.1, 0.2], [0.07, 0.2]], 0.2);
  return m;
}

/** Face the wheel bolts against: 0.062 in outside the middle of the rim. */
export const MOUNT = 0.062;
export function steelWheel() {
  const m = new Design(0.22);
  const half: P2[] = [[8.2, 2.97], [8.22, 2.8], [8.06, 2.6], [7.62, 2.5], [7.47, 2.34], [7.4, 1.5], [6.62, 0.9]];
  const inner: P2[] = [[8.09, 2.97], [8.08, 2.86], [7.96, 2.72], [7.52, 2.61], [7.34, 2.36], [7.28, 1.56], [6.5, 0.97]];
  const full = (h: P2[], k: P2[]): P2[] => rounded([...h, ...k], 0.16, 3, false);
  m.lathe(sheet(full(half, [[6.62, -0.75], [7.4, -1.4], ...half.slice(0, 5).reverse().map(([r, z]): P2 => [r, -z])]), full(inner, [[6.5, -0.82], [7.28, -1.46], ...inner.slice(0, 5).reverse().map(([r, z]): P2 => [r, -z])])), O, OUT, { new: "Rim", color: PAINT });
  // Pressed disc: flat where it bolts on, crowned, its edge welded inside the rim.
  const f = MOUNT, t = 0.16;
  m.lathe(sheet(
    rounded([[1.42, f], [2.95, f], [3.25, f + 0.14], [3.9, 0.95], [4.5, 1.2], [5.2, 1.12], [5.9, 0.78], [6.28, 0.36], [6.34, 0], [6.34, -0.5]], 0.3, 4, false),
    rounded([[1.42, f + t], [2.9, f + t], [3.12, f + 0.3], [3.78, 1.1], [4.48, 1.37], [5.26, 1.28], [6.02, 0.9], [6.44, 0.4], [6.5, 0], [6.5, -0.5]], 0.3, 4, false)), O, OUT, { new: "Disc", color: PAINT });
  m.cyl([2.25, 0, -0.5], OUT, 0.28, 1, { cut: "Disc" });
  around(m, { features: [label(m, "Lug")] }, 5);
  m.extrude("z", [...arc(0.5, 5.72, 0.2, -90, 90, 8), ...arc(-0.5, 5.72, 0.2, 90, 270, 8)], 0.3, 1.4, { cut: "Disc" });
  around(m, { features: [label(m, "Vent")] }, 8);
  // Spot welds that hold the disc in the rim.
  m.cyl([0, 6.44, -0.25], [0, -1, 0], 0.16, 0.14, { new: "Weld", color: PAINT });
  around(m, { bodies: ["Weld"] }, 16);
  // Rubber valve stem in the rim, with a brass tip. It comes out through the cover.
  const lean: P3 = [0, 0.31, 0.951], foot: P3 = [0, -7.12, 1.5];
  m.lathe([[0, 0], [0.3, 0], [0.31, 0.06], [0.3, 0.12], [0.22, 0.16], [0.2, 0.24], [0.17, 1.25], [0, 1.25]], foot, lean, { new: "Stem", color: RUBBER });
  m.lathe([[0, 1.25], [0.15, 1.25], [0.15, 1.3], [0.13, 1.32], [0.13, 1.36], [0.15, 1.38], [0.15, 1.62], [0.1, 1.7], [0, 1.7]], foot, lean, { new: "Cap", color: BRASS });
  // Nuts with a cone toward the wheel, on the studs of the hub.
  m.lathe([[0.255, f + 0.1], [0.4, f + 0.24], [0.4, f + 0.3], [0.255, f + 0.3]], [2.25, 0, 0], OUT, { new: "Cone", color: STEEL });
  m.extrude("z", arc(2.25, 0, 0.4375, 0, 300, 5), f + 0.28, 0.5, { new: "Nut", color: STEEL });
  m.lathe([[0.36, 0.1], [0.6, 0.1], [0.6, -0.06]], [2.25, 0, f + 0.78], OUT, { cut: "Nut" }); // corners turned off
  m.lathe([[0, 0], [0.25, 0], [0.25, 0.94], [0.19, 1.0], [0, 1.0]], [2.25, 0, f], OUT, { new: "Stud", color: STEEL });
  around(m, { bodies: ["Cone", "Nut", "Stud"] }, 5);
  return m;
}

/** 1954 full wheel cover: smooth outer band, a ribbed step, a shallow pan and a raised center with Ford's crest on red. */
export function wheelCover() {
  const m = new Design(0.2), RED = 0x7a1d18, BLUE = 0x1c2f6c, BLACK = 0x17171a;
  const face: P2[] = [[7.3, 2.46], [7.42, 2.5], [7.44, 2.72], [7.3, 2.9], [7.0, 3.0], [6.7, 2.99], [6.45, 2.88], [6.38, 2.87], [5.66, 3.34], [5.6, 3.46], [5.46, 3.5], [5.34, 3.44], [5.28, 3.32], [4.4, 3.47], [3.4, 3.59], [2.62, 3.64], [2.5, 3.6], [2.44, 3.78], [2.3, 3.98], [2.08, 4.06], [1.88, 4.02], [1.8, 3.92], [0, 3.92]];
  const back: P2[] = [[0, 3.86], [1.86, 3.86], [2.1, 3.96], [2.38, 3.7], [2.46, 3.54], [3.4, 3.53], [4.4, 3.41], [5.3, 3.26], [5.46, 3.42], [5.6, 3.28], [6.36, 2.81], [6.7, 2.92], [7.0, 2.94], [7.3, 2.8]];
  m.lathe([...rounded(face, 0.08, 3, false), ...back], O, OUT, { new: "Cover", color: CHROME });
  m.extrude("x", [[2.84, 6.4], [2.97, 6.5], [3.45, 5.72], [3.28, 5.64]], -0.05, 0.1, { new: "Rib", color: CHROME });
  bevel(m, "Rib", 0.03, [-0.05, 6.11, 3.21], [0.05, 6.11, 3.21]);
  around(m, { bodies: ["Rib"] }, 36);
  m.cyl([0, -6.72, 2.6], OUT, 0.24, 0.8, { cut: "Cover" }); // for the valve stem
  // Crest, traced from the photo: its pixels, with the red disc's center at (730, 608) and its edge 393 from there.
  const z = 3.92, K = 1.78 / 393, P = (p: P2[]): P2[] => p.map(([x, y]) => [(x - 730) * K, (608 - y) * K]);
  const flat = (name: string, p: P2[], from: number, h: number, color: number, hole?: P2[], edge = 0) => {
    const q = P(p);
    m.extrude("z", q, from, h, { new: name, color });
    if (edge) bevel(m, name, edge, ...mids(q, ([x, y]) => [x, y, from + h]));
    if (hole) m.extrude("z", P(hole), from - 0.1, h + 0.2, { cut: name });
  };
  m.cyl([0, 0, z - 0.01], OUT, 1.78, 0.03, { new: "Enamel", color: RED });
  flat("Shield", [[447, 410], [520, 388], [546, 404], [932, 404], [948, 392], [1026, 414], [998, 660], [970, 800], [955, 845], [925, 870], [722, 935], [530, 872], [500, 845], [485, 800], [468, 660]], z, 0.17, CHROME, undefined, 0.07);
  // Panels sit in raised frames; the frames are what is left of the shield around them.
  const top = z + 0.17, panel = (name: string, p: P2[], color: number, deep = 0.04) => { m.extrude("z", P(p), top - deep, 0.1, { cut: "Shield" }); flat(name, p, top - deep, 0.012, color); };
  panel("Left", [[528, 479], [725, 479], [553, 757]], RED);
  panel("Right", [[746, 481], [942, 487], [898, 770]], BLUE);
  panel("Chevron", [[730, 502], [889, 793], [882, 812], [848, 814], [727, 592], [600, 812], [562, 799]], BLACK);
  panel("Field", [[727, 632], [822, 824], [715, 855], [616, 818]], CHROME);
  for (const [i, c] of ([[732, 547], [683, 622], [776, 624], [625, 716], [825, 717]] as P2[]).entries()) { const [[x, y]] = P([c]); m.lathe([[0, 0], [0.068, 0], [0.068, 0.03], [0.045, 0.05], [0, 0.056]], [x, y, top - 0.03], OUT, { new: `Dot${i}`, color: CHROME }); }
  // Three lions, walking to the left.
  const lion: P2[] = [[222, 295], [235, 292], [240, 312], [255, 318], [268, 290], [290, 283], [325, 283], [332, 300], [345, 285], [470, 283], [480, 290], [470, 297], [356, 299], [345, 308], [470, 308], [490, 318], [492, 335], [470, 350], [465, 368], [488, 352], [490, 395], [470, 410], [400, 410], [398, 398], [435, 385], [428, 360], [440, 345], [400, 355], [350, 378], [315, 382], [290, 412], [250, 412], [245, 402], [275, 380], [265, 365], [235, 350], [225, 325]];
  for (const [i, [dx, dy]] of ([[0, 0], [487, 5], [232, 487]] as P2[]).entries()) flat(`Lion${i}`, lion.map(([x, y]): P2 => [432 + (x + dx) / 2, 360 + (y + dy) / 2]), top - 0.035, 0.035, CHROME);
  const block = (x0: number, y0: number, x1: number, y1: number, r: number) => rounded([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r, 5);
  const word: [P2[], P2[]?][] = [
    [[[560, 392], [560, 300], [568, 280], [590, 267], [628, 267], [626, 293], [600, 295], [595, 302], [595, 318], [618, 318], [618, 342], [595, 342], [588, 392]]],
    [block(637, 257, 717, 392, 26), block(664, 284, 690, 365, 9)],
    [[[735, 392], [735, 260], [790, 260], [807, 268], [815, 285], [815, 312], [801, 328], [812, 343], [813, 392], [785, 392], [784, 352], [777, 343], [763, 343], [763, 392]], block(763, 284, 787, 318, 7)],
    [[[836, 392], [838, 270], ...rounded([[838, 270], [918, 270], [918, 392], [836, 392]], 24, 5, false).slice(1, -1)], block(864, 295, 891, 367, 8)],
  ];
  word.forEach(([p, hole], i) => flat(`Letter${i}`, p, z, 0.1, CHROME, hole));
  return m;
}

export const wheelParts: Record<string, () => Design> = { tire, steelWheel, wheelCover };
