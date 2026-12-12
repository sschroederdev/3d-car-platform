// SolidCraft designs for the wheels, tires and wheel covers. Origin at the wheel center, +z away from the car, inches.
// Sizes: 15 x 5K rim, 6.70-15 tire, five studs on a 4.5 in circle, 0.062 in offset (Ford's shop manual supplement 7098-54, p. 151).
// The proportions of the cover, the whitewall and the painted rim edge were read off a straight side photo of a 1954 Victoria
// (FordVictoria54Oct07Leftside, credit in public/models/README.md). How deep each step of the cover is, and the wheel disc, are estimated.
import { arc, Design, type P2, type P3 } from "./sc";

const RUBBER = 0x1b1b1c, PAINT = 0x2f7f86, STEEL = 0xa9adb1, CHROME = 0xe4e6e8, BRASS = 0xb8963f;
const OUT: P3 = [0, 0, 1], O: P3 = [0, 0, 0];
/** Repeat features or bodies around the wheel. */
const around = (m: Design, what: object, count: number) => m.run("solid.pattern.circular", { ...what, axis: { origin: [0, 0, 0], dir: [0, -1, 0] }, count });
/** Sheet metal section: one face, then the other, as [radius, distance out]. */
const sheet = (a: P2[], b: P2[]): P2[] => [...a, ...[...b].reverse()];

/** Rolling radius from Ford's 753 turns per mile, half the section width, and the edge of the whitewall. */
export const TIRE = { radius: 13.39, half: 3.4, white: [8.3, 10.87], groove: 1.5 } as const;
export function tire() {
  const m = new Design(1), R = TIRE.radius, W = TIRE.half;
  const side: P2[] = [[7.75, 2.4], [8.25, 2.58], [8.8, 3.05], [9.6, 3.33], [10.3, W], [10.84, W - 0.01], [10.9, W - 0.07], [11.25, W - 0.1], [11.3, W - 0.02], [11.45, W - 0.05], [11.5, W - 0.16], [12.2, 3.02], [12.8, 2.68], [13.14, 2.38], [R - 0.12, 2.1]];
  const groove = (z: number, r: number): P2[] => [[r, z + 0.11], [r - 0.3, z + 0.07], [r - 0.3, z - 0.07], [r, z - 0.11]];
  const half: P2[] = [...side, ...groove(1.32, R - 0.06), ...groove(0.45, R)];
  m.lathe([...half, ...half.map(([r, z]): P2 => [r, -z]).reverse()], O, OUT, { new: "Tire", color: RUBBER });
  // Slots across both shoulders.
  for (const s of [-1, 1]) {
    m.run("solid.box", { center: [0, -s * 59.5, 13.28 * 25.4], length: 0.2 * 25.4, width: 1.15 * 25.4, height: 0.75 * 25.4, operation: "cut", targets: ["Tire"], name: `Slot${s}` });
    around(m, { features: [`Slot${s}`], name: `Slots${s}` }, 40);
  }
  return m;
}

/** Face the wheel bolts against: 0.062 in outside the middle of the rim. */
export const MOUNT = 0.062;
export function steelWheel() {
  const m = new Design(1.1);
  m.lathe(sheet(
    [[8.2, 2.95], [8.2, 2.76], [8.06, 2.58], [7.62, 2.5], [7.46, 2.3], [7.42, 1.5], [6.62, 0.9], [6.62, -0.75], [7.42, -1.4], [7.46, -2.3], [7.62, -2.5], [8.06, -2.58], [8.2, -2.76], [8.2, -2.95]],
    [[8.08, 2.95], [8.06, 2.84], [7.95, 2.71], [7.5, 2.6], [7.3, 2.3], [7.3, 1.56], [6.5, 0.97], [6.5, -0.82], [7.3, -1.46], [7.3, -2.3], [7.5, -2.6], [7.95, -2.71], [8.06, -2.84], [8.08, -2.95]]), O, OUT, { new: "Rim", color: PAINT });
  // Pressed disc: flat where it bolts on, crowned, its edge welded inside the rim.
  const f = MOUNT, t = 0.16;
  m.lathe(sheet(
    [[1.42, f], [2.95, f], [3.25, f + 0.14], [3.9, 0.95], [4.5, 1.2], [5.2, 1.12], [5.9, 0.78], [6.28, 0.36], [6.34, 0], [6.34, -0.5]],
    [[1.42, f + t], [2.9, f + t], [3.12, f + 0.3], [3.78, 1.1], [4.48, 1.37], [5.26, 1.28], [6.02, 0.9], [6.44, 0.4], [6.5, 0], [6.5, -0.5]]), O, OUT, { new: "Disc", color: PAINT });
  m.run("solid.cylinder", { base: [2.25 * 25.4, 12, 0], axis: [0, -1, 0], radius: 0.28 * 25.4, height: 24, operation: "cut", targets: ["Disc"], name: "Lug" });
  around(m, { features: ["Lug"], name: "Lugs" }, 5);
  m.extrude("z", [...arc(0.5, 5.72, 0.2, -90, 90, 5), ...arc(-0.5, 5.72, 0.2, 90, 270, 5)], 0.3, 1.4, { cut: "Disc" });
  m.commands[m.commands.length - 1].params = { ...m.commands[m.commands.length - 1].params, name: "Vent" };
  around(m, { features: ["Vent"], name: "Vents" }, 8);
  // Rubber valve stem in the rim, with a brass tip. It comes out through the cover.
  const lean: P3 = [0, 0.31, 0.951];
  m.lathe([[0, 0], [0.3, 0], [0.3, 0.12], [0.2, 0.2], [0.17, 1.25], [0, 1.25]], [0, -7.12, 1.5], lean, { new: "Stem", color: RUBBER });
  m.lathe([[0, 1.25], [0.15, 1.25], [0.15, 1.62], [0.1, 1.7], [0, 1.7]], [0, -7.12, 1.5], lean, { new: "Cap", color: BRASS });
  // Nuts with a cone toward the wheel, on the studs of the hub.
  m.lathe([[0.255, f + 0.1], [0.4, f + 0.24], [0.4, f + 0.3], [0.255, f + 0.3]], [2.25, 0, 0], OUT, { new: "Cone", color: STEEL });
  m.extrude("z", arc(2.25, 0, 0.4375, 0, 300, 5), f + 0.28, 0.5, { new: "Nut", color: STEEL });
  m.cyl([2.25, 0, 0], OUT, 0.25, f + 1.0, { new: "Stud", color: STEEL });
  around(m, { bodies: ["Cone", "Nut", "Stud"] }, 5);
  return m;
}

/** 1954 full wheel cover: smooth outer band, a ribbed step, a shallow pan and a raised center with Ford's crest on red. */
export function wheelCover() {
  const m = new Design(0.6), RED = 0x7a1d18, BLUE = 0x1c2f6c, BLACK = 0x17171a;
  m.lathe([[7.3, 2.46], [7.42, 2.5], [7.44, 2.72], [7.3, 2.9], [7.0, 3.0], [6.7, 2.99], [6.45, 2.88], [6.38, 2.87], [5.66, 3.34], [5.6, 3.46], [5.46, 3.5], [5.34, 3.44], [5.28, 3.32], [4.4, 3.47], [3.4, 3.59], [2.62, 3.64], [2.5, 3.6], [2.44, 3.78], [2.3, 3.98], [2.08, 4.06], [1.88, 4.02], [1.8, 3.92], [0, 3.92],
    [0, 3.86], [1.86, 3.86], [2.1, 3.96], [2.38, 3.7], [2.46, 3.54], [3.4, 3.53], [4.4, 3.41], [5.3, 3.26], [5.46, 3.42], [5.6, 3.28], [6.36, 2.81], [6.7, 2.92], [7.0, 2.94], [7.3, 2.8]], O, OUT, { new: "Cover", color: CHROME });
  m.extrude("x", [[2.84, 6.4], [2.97, 6.5], [3.45, 5.72], [3.28, 5.64]], -0.05, 0.1, { new: "Rib", color: CHROME });
  around(m, { bodies: ["Rib"] }, 36);
  m.cyl([0, -6.72, 2.6], OUT, 0.24, 0.8, { cut: "Cover" }); // for the valve stem
  // Crest, seen from outside.
  const z = 3.92, flat = (name: string, p: P2[], from: number, h: number, color: number) => m.extrude("z", p, from, h, { new: name, color });
  m.cyl([0, 0, z - 0.01], OUT, 1.78, 0.03, { new: "Enamel", color: RED });
  flat("Shield", [[-1.08, 0.78], [-0.62, 0.86], [0.62, 0.86], [1.08, 0.78], [0.86, -0.82], [0, -1.28], [-0.86, -0.82]], z, 0.13, CHROME);
  flat("Left", [[-0.8, 0.56], [-0.1, 0.56], [-0.64, -0.52]], z + 0.11, 0.03, RED);
  flat("Right", [[0.8, 0.56], [0.1, 0.56], [0.64, -0.52]], z + 0.11, 0.03, BLUE);
  flat("Chevron", [[0, 0.56], [0.68, -0.76], [0.42, -0.84], [0, 0.02], [-0.42, -0.84], [-0.68, -0.76]], z + 0.11, 0.03, BLACK);
  const letters: P2[][] = [
    [[-0.78, 0.96], [-0.67, 0.96], [-0.67, 1.12], [-0.5, 1.12], [-0.5, 1.2], [-0.67, 1.2], [-0.67, 1.28], [-0.46, 1.28], [-0.46, 1.37], [-0.78, 1.37]],
    [...arc(-0.2, 1.17, 0.205, 0, 330, 11)],
    [[0.1, 0.96], [0.21, 0.96], [0.21, 1.1], [0.32, 0.96], [0.45, 0.96], [0.33, 1.12], [0.42, 1.2], [0.42, 1.31], [0.35, 1.37], [0.1, 1.37]],
    [[0.54, 0.96], [0.72, 0.96], [0.85, 1.06], [0.85, 1.27], [0.72, 1.37], [0.54, 1.37]],
  ];
  letters.forEach((p, i) => flat(`Letter${i}`, p, z, 0.08, CHROME));
  m.cyl([-0.2, 1.17, z + 0.2], [0, 0, -1], 0.09, 0.18, { cut: "Letter1" });
  return m;
}

export const wheelParts: Record<string, () => Design> = { tire, steelWheel, wheelCover };
