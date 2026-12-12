// SolidCraft versions of the big castings and pressings. Frames and sizes are the ones in ../engine.ts and ../fuel-cooling.ts:
// published where those files say so, estimated everywhere else. Where things sit on the outside of the engine is read off Ford's own
// pictures of it (shop manual supplement 7098-54, page 5, figures 1 and 2).
import { arc, both, Design, hexagon, rect, type P2, type P3 } from "./sc";

const BORE = 3.5, SPACING = 4.38, MAIN = 2.498, DECK = 9.75, STAGGER = 0.45, FRONT = 9.6, REAR = -10.2, CAM_Y = 4.73;
const MAINS = [8.76, 4.38, 0, -4.38, -8.76], d = Math.SQRT1_2;
const BLOCK = 0xc08a2c, CAST = 0x77797b, STEEL = 0xa9adb1, COVER = 0xb02a22, BLACK = 0x1c1c1e, TANK = 0x9a9c98;
const CS = [1.5, 0.5, -0.5, -1.5].map((k) => k * SPACING);
const valves = (intake: boolean) => CS.map((c, i) => c + ((i % 2 === 0) === intake ? -1 : 1) * 0.9);
/** Exhaust ports and spark plugs in bank coordinates: the plugs sit low on the head, the ports above them. */
const PORT = DECK + 2.4, tilt = (72 * Math.PI) / 180;
export const PLUG: P3 = [0, DECK + 0.95, 3.55], PLUG_AXIS: P3 = [0, Math.cos(tilt), Math.sin(tilt)], PLUG_TILT = tilt;
/** Bank coordinates: t up the bore, o away from the valley. Returns [z, y]. */
const u = (t: number, o: number): P2 => [(t + o) * d, (t - o) * d];

export function block() {
  const m = new Design(0.65), bank = (s: number, x: number, t: number, o: number): P3 => [x, u(t, o)[1], s * u(t, o)[0]];
  const cut = { cut: "Block" }, join = { join: "Block" }, down = (s: number): P3 => [0, -d, -s * d], outward = (s: number): P3 => [0, -d, s * d], inward = (s: number): P3 => [0, d, -s * d];
  m.extrude("x", both([[5.3, -3.3], [5.3, -2.9], [4.9, -2.65], [4.9, 0.4], u(4.4, 2.9), u(DECK, 2.9), u(DECK, -2.8), [2.3, 6.55]]), REAR, FRONT - REAR, { new: "Block", color: BLOCK });
  for (const [r, pts] of [[0.5, [[2.3, 6.55]]], [0.6, [[4.9, 0.4], u(4.4, 2.9)]], [0.2, [[4.9, -2.65]]], [0.1, [[5.3, -2.9], u(DECK, 2.9), u(DECK, -2.8)]]] as [number, P2[]][])
    m.fillet("Block", r, ...pts.flatMap(([z, y]): P3[] => [[-0.3, y, z], [-0.3, y, -z]]));
  m.extrude("x", [...arc(0, 0.2, 7.3, -18, 198, 36), [-5.4, -3.3], [5.4, -3.3]], REAR - 0.45, 0.6, join); // bell housing flange
  for (const s of [1, -1]) {
    for (const x of [-6.6, -2.2, 2.2, 6.6]) m.box([x, -1.1, s * 5.0], [0.4, 3.1, 0.5], join);
    for (const x of [SPACING, 0, -SPACING]) { // core plugs
      m.cyl(bank(s, x + s * STAGGER, 6.3, 2.7), outward(s), 1.1, 0.38, join);
      m.cyl(bank(s, x + s * STAGGER, 6.3, 3.4), inward(s), 0.84, 0.6, cut);
    }
    m.box([3.2, -1.2, s * 5.05], [3.4, 2.4, 0.6], join);
    for (const x of [2.1, 4.3]) m.cyl([x, -1.2, s * 5.5], [0, 0, -s], 0.22, 0.9, cut);
  }
  // Crankcase: open below the crank, five webs above it.
  m.box([-0.3, -1.75, 0], [FRONT - REAR - 1.2, 3.5, 8.2], cut);
  for (const c of CS) m.extrude("x", both([[4.1, -0.2], [4.1, 1.3], [2.5, 3.4]]), c - 1.72, 3.44, cut);
  for (const s of [1, -1]) {
    const cs = CS.map((c) => c + s * STAGGER);
    for (const c of cs) m.cyl(bank(s, c, DECK + 0.1, 0), down(s), BORE / 2, 7.2, cut);
    for (const c of [cs[0] + SPACING, ...cs]) for (const o of [-2.35, 2.45]) m.cyl(bank(s, c - SPACING / 2, DECK + 0.1, o), down(s), 0.23, 1.1, cut); // head bolts
    for (const c of cs) for (const dx of [-0.9, 0.9]) m.cyl([c + dx, 6.8, s * 1.15], [0, -1, 0], 0.3, 1.4, cut); // tappets
  }
  m.cyl([REAR - 0.6, 0, 0], [1, 0, 0], MAIN / 2 + 0.1, FRONT - REAR + 1, cut);
  m.cyl([REAR - 0.6, CAM_Y, 0], [1, 0, 0], 1.0, FRONT - REAR + 1, cut);
  for (const s of [1, -1]) {
    for (const [z, y] of [[3.4, -2.4], [3.6, 1.2], [3.4, 4.6], [2.2, 5.9]]) m.cyl([FRONT + 0.1, y, s * z], [-1, 0, 0], 0.16, 0.8, cut);
    for (const [z, y] of [[6.5, 1.4], [5.6, 4.2], [3.9, 5.9], [5.0, -2.4]]) m.cyl([REAR - 0.6, y, s * z], [1, 0, 0], 0.22, 1, cut);
  }
  MAINS.forEach((x, i) => {
    const cap = `Cap${i}`;
    m.extrude("x", both([[2.6, 0], [2.6, -1.0], [1.75, -2.0]]), x - 0.5, 1, { new: cap, color: CAST });
    m.fillet(cap, 0.25, [x, -1, 2.6], [x, -1, -2.6], [x, -2, 1.75], [x, -2, -1.75]);
    m.cyl([x - 0.6, 0, 0], [1, 0, 0], MAIN / 2 + 0.1, 1.2, { cut: cap });
    for (const s of [1, -1]) m.extrude("y", hexagon(0.75, x, s * 2), -2.35, 1.2, { new: `Bolt${i}${s > 0 ? "R" : "L"}`, color: STEEL });
  });
  return m;
}

/** One head in bank coordinates: y up the bore, z away from the valley, no stagger. */
export function head() {
  const m = new Design(0.6), L = 18.8, cut = { cut: "Head" }, join = { join: "Head" }, top = DECK + 3.7;
  m.extrude("x", [[-3.0, DECK + 0.04], [3.1, DECK + 0.04], [3.1, DECK + 3.2], [2.6, top], [-2.9, top], [-3.5, DECK + 3.0], [-3.5, DECK + 0.7]], -L / 2, L, { new: "Head", color: BLOCK });
  m.fillet("Head", 0.2, [0, DECK + 3.2, 3.1], [0, DECK + 3.0, -3.5]);
  const ex = valves(false), inn = valves(true);
  for (const x of ex) { m.box([x, PORT, 3.25], [2.5, 1.5, 0.8], join); }
  for (const c of CS) { // spark plug bosses and wells, low on the head below the ports
    m.cyl([c, PLUG[1] - PLUG_AXIS[1] * 1.3, PLUG[2] - PLUG_AXIS[2] * 1.3], PLUG_AXIS, 0.6, 1.3, join);
    m.cyl([c, PLUG[1] + PLUG_AXIS[1] * 0.1, PLUG[2] + PLUG_AXIS[2] * 0.1], [0, -PLUG_AXIS[1], -PLUG_AXIS[2]], 0.29, 1.6, cut);
  }
  for (const x of ex) {
    m.box([x, PORT, 3.3], [1.15, 1.0, 1.6], cut);
    for (const dx of [-0.95, 0.95]) m.cyl([x + dx, PORT, 3.8], [0, 0, -1], 0.16, 0.7, cut);
  }
  for (const k of [0, 2]) for (const h of [1.15, 2.4]) m.box([(inn[k] + inn[k + 1]) / 2, DECK + h, -3.3], [1.7, 0.95, 1.6], cut);
  m.box([0, top - 0.1, -0.2], [17.4, 0.5, 4.5], cut); // valve chest behind the cover rail
  for (const x of [...ex, ...inn]) m.cyl([x, top, 0], [0, -1, 0], 0.22, 2.4, cut);
  for (const c of CS) m.extrude("y", [...arc(c + 0.75, 0, 1.2, -90, 90, 14), ...arc(c - 0.75, 0, 1.2, 90, 270, 14)], DECK - 0.1, 0.7, cut); // combustion chambers
  for (const k of [-2, -1, 0, 1, 2]) for (const o of [-1.95, 1.6]) {
    m.cyl([k * SPACING * 0.965, top - 0.36, o], [0, 1, 0], 0.5, 0.2, join);
    m.extrude("y", hexagon(0.75, k * SPACING * 0.965, o), top - 0.17, 0.4, { new: `Bolt${k + 2}${o > 0 ? "a" : "b"}`, color: STEEL });
  }
  return m;
}

/** One rocker cover in bank coordinates. */
export function rockerCover() {
  const m = new Design(), L = 17.8, base = DECK + 3.82, o = -0.35, corners = (w: number, h: number, y: number) => [-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [(a * w) / 2, y, o + (b * h) / 2]));
  m.extrude("y", rect(L - 0.3, 4.9, 0, o), base, 2.9, { new: "Cover", color: COVER });
  m.fillet("Cover", 1.1, ...corners(L - 0.3, 4.9, base + 1));
  m.fillet("Cover", 0.8, [0, base + 2.9, o + 2.45]);
  m.shell("Cover", 0.06, [0, base, o]);
  m.extrude("y", rect(L, 5.35, 0, o), base, 0.09, { new: "Rail", color: COVER });
  m.fillet("Rail", 1.25, ...corners(L, 5.35, base + 0.045));
  m.box([0, base, o], [L - 1.2, 1, 4.1], { cut: "Rail" });
  // Raised band low on the outer side with eight pressed windows.
  m.box([-0.1, base + 0.85, o + 2.5], [11.2, 1.15, 0.3], { new: "Band", color: COVER });
  m.fillet("Band", 0.25, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [-0.1 + a * 5.6, base + 0.85 + b * 0.575, o + 2.5])));
  for (let i = 0; i < 8; i++) m.box([-0.1 + (i - 3.5) * 1.33, base + 0.85, o + 2.62], [1.14, 0.8, 0.22], { cut: "Band" });
  for (const x of [-6.6, 6.6]) {
    const k = x < 0 ? "R" : "F";
    m.cyl([x, base + 3.2, o], [0, -1, 0], 0.3, 1, { cut: "Cover" });
    m.cyl([x, base + 2.87, o], [0, 1, 0], 0.55, 0.16, { new: `Grommet${k}`, color: BLACK });
    m.cyl([x, base + 3.03, o], [0, 1, 0], 0.46, 0.07, { new: `Washer${k}`, color: STEEL });
    m.extrude("y", hexagon(0.62, x, o), base + 3.1, 0.34, { new: `Nut${k}`, color: STEEL });
    m.cyl([x, base + 2.2, o], [0, 1, 0], 0.16, 1.5, { new: `Stud${k}`, color: STEEL });
  }
  return m;
}

export function intakeManifold() {
  const m = new Design(0.65);
  m.box([0, 11.6, 0], [9.4, 2.3, 3.5], { new: "Plenum", color: BLOCK });
  m.fillet("Plenum", 0.7, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [a * 4.7, 11.6, b * 1.75])));
  m.fillet("Plenum", 0.35, [0, 12.75, 1.75], [0, 10.45, 1.75]);
  m.box([0.2, 12.85, 0], [4.6, 0.7, 4.4], { new: "Pad", color: BLOCK });
  m.fillet("Pad", 0.5, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [0.2 + a * 2.3, 12.85, b * 2.2])));
  for (const z of [-0.86, 0.86]) for (const b of ["Pad", "Plenum"]) m.cyl([-0.1, 13.3, z], [0, -1, 0], 0.625, 1.8, { cut: b });
  for (const [x, z] of [[-0.1, 1.75], [-0.1, -1.75], [-1.75, 0]]) m.cyl([x, 13.3, z], [0, -1, 0], 0.16, 0.7, { cut: "Pad" });
  m.box([8.2, 11.2, 0], [2.8, 2.4, 3.0], { new: "Water", color: BLOCK }); // water outlet, with a passage to each head
  m.fillet("Water", 0.6, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [8.2 + a * 1.4, 11.2, b * 1.5])));
  m.cyl([8.2, 12.3, 0], [0, 1, 0], 1.45, 0.25, { new: "Neck", color: BLOCK });
  for (const b of ["Neck", "Water"]) m.cyl([8.2, 12.7, 0], [0, -1, 0], 1.06, 1.6, { cut: b });
  m.box([5.6, 11.2, 0], [3.4, 1.4, 1.6], { new: "Bridge", color: BLOCK });
  m.lathe([[0, 0], [1.25, 0], [1.0, 1.4], [0.95, 2.9], [0, 2.9]], [7.0, 10.6, 2.55], [0, 1, 0], { new: "Filler", color: BLOCK }); // oil filler
  const inn = valves(true);
  for (const s of [-1, 1]) {
    const tag = s > 0 ? "R" : "L", up = (t: number, o: number): P2 => [s * u(t, o)[0], u(t, o)[1]], flange = `Flange${tag}`;
    m.extrude("x", [up(DECK + 0.35, -3.95), up(DECK + 0.35, -3.55), up(DECK + 3.2, -3.55), up(DECK + 3.2, -3.95)], s * STAGGER - 8.9, 17.8, { new: flange, color: BLOCK });
    for (const x of [-7.6, -2.2, 2.2, 7.6]) m.cyl([x + s * STAGGER, u(DECK + 1.75, -3.95)[1], s * u(DECK + 1.75, -3.95)[0]], [0, d, -s * d], 0.36, 0.25, { new: `FBolt${tag}${x}`, color: STEEL });
    const water = u(DECK + 1.5, -3.7);
    m.pipe([8.2, 0, 0], [0, 0, s], [0, 1, 0], [[0.6, 11.0], [water[0] - 0.5, 11.0], [water[0], water[1]]], 1.5, 0.35, { new: `Passage${tag}`, color: BLOCK });
    for (const k of [0, 2]) for (const h of [1.15, 2.4]) {
      const [z, y] = u(DECK + h, -3.6), x = (inn[k] + inn[k + 1]) / 2 + s * STAGGER, x0 = x * 0.55, z0 = 0.9, run = Math.hypot(x - x0, z - z0), y0 = h > 2 ? 11.95 : 11.2;
      m.pipe([x0, 0, s * z0], [(x - x0) / run, 0, (s * (z - z0)) / run], [0, 1, 0], [[0, y0], [run - Math.max(0.5, y0 - y) * 0.7, y0], [run, y]], 1.3, 0.8, { new: `Runner${tag}${k}${h > 2 ? "T" : "B"}`, color: BLOCK });
    }
  }
  return m;
}

/**
 * Exhaust manifolds in bank coordinates. The log runs above the ports, right under the edge of the rocker cover. The left one empties at
 * the front, into the pipe that crosses over ahead of the engine. The right one takes that pipe in at the front and empties at the rear.
 */
const manifold = (right: boolean) => () => {
  const m = new Design(0.65), ex = valves(false), t = DECK + 4.5, o = 4.75, front = ex[0] + 1.5, drop: P3 = [0, -d, d];
  if (right) m.pipe([0, t, o], [1, 0, 0], drop, [[front, 0], [ex[3] - 1.7, 0], [ex[3] - 1.7, 3.6]], 2.0, 1.5, { new: "Log", color: CAST });
  else m.pipe([0, t, o], [1, 0, 0], [0, -1, 0], [[front, 0], [ex[3] - 0.2, 0]], 2.0, 1, { new: "Log", color: CAST });
  if (!right) { m.cyl([ex[3] - 0.15, t, o], [-1, 0, 0], 1.0, 0.75, { new: "End", color: CAST }); m.fillet("End", 0.6, [ex[3] - 0.9, t + 1.0, o]); }
  ex.forEach((x, i) => {
    m.pipe([x, 0, 0], [0, 0, 1], [0, 1, 0], [[3.8, PORT], [o, PORT], [o, t]], 1.45, 0.7, { new: `Port${i}`, color: CAST });
    m.box([x, PORT, 3.78], [2.6, 1.45, 0.3], { new: `Flange${i}`, color: CAST });
    m.fillet(`Flange${i}`, 0.4, ...[-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [x + a * 1.3, PORT + b * 0.725, 3.78])));
    for (const dx of [-0.95, 0.95]) m.extrude("z", hexagon(0.5, x + dx, PORT), 3.93, 0.25, { new: `Bolt${i}${dx > 0 ? "a" : "b"}`, color: STEEL });
  });
  m.cyl([front, t, o], [1, 0, 0], 1.5, 0.35, { new: "Front", color: CAST });
  m.cyl([front + 0.5, t, o], [-1, 0, 0], 0.85, 0.8, { cut: "Front" });
  if (right) {
    const k = 3.6, foot: P3 = [ex[3] - 1.7, t + drop[1] * k, o + drop[2] * k];
    m.cyl(foot, drop, 1.5, 0.35, { new: "Outlet", color: CAST });
    m.cyl([foot[0], foot[1] - drop[1] * 0.1, foot[2] - drop[2] * 0.1], drop, 0.85, 1.2, { cut: "Outlet" });
  }
  return m;
};
export const exhaustManifoldLeft = manifold(false), exhaustManifoldRight = manifold(true);

/** Deep at the front, sloping up to a shallow rear. */
export function oilPan() {
  const m = new Design(0.45), ends = (w: number, x: number, h: number, y: number) => [-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [x + (a * w) / 2, y, (b * h) / 2]));
  m.extrude("z", [[9.1, -3.4], [9.1, -8.3], [8.2, -9.2], [1.7, -9.2], [0.3, -8.5], [-1.4, -6.5], [-9.6, -5.0], [-9.6, -3.4]], -4.3, 8.6, { new: "Pan", color: BLACK });
  m.fillet("Pan", 0.35, ...([[9.1, -6], [8.65, -8.75], [4.5, -9.2], [1.0, -8.85], [-0.55, -7.5], [-5.5, -5.75]] as P2[]).flatMap(([x, y]): P3[] => [[x, y, 4.3], [x, y, -4.3]]));
  m.shell("Pan", 0.07, [0, -3.4, 0]);
  m.extrude("y", rect(20.0, 10.6, -0.3, 0), -3.45, 0.12, { new: "Rail", color: BLACK });
  m.fillet("Rail", 0.6, ...ends(20.0, -0.3, 10.6, -3.39));
  m.box([-0.25, -3.4, 0], [18.5, 1, 8.4], { cut: "Rail" });
  for (const x of [-9.2, -5.6, -2, 1.6, 5.2, 8.6]) for (const s of [-1, 1]) m.extrude("y", hexagon(0.44, x, s * 4.93), -3.67, 0.22, { new: `Bolt${x}${s}`, color: STEEL });
  m.extrude("y", hexagon(0.8, 4.5, 0), -9.5, 0.4, { new: "Drain", color: STEEL });
  m.cyl([3.9, -6.2, -4.2], [0, 0, -1], 0.75, 0.4, { new: "Pickup", color: STEEL }); // the pump draws through the side of the pan
  return m;
}

export function timingCover() {
  const m = new Design(0.6), x = FRONT + 0.4, side: P2[] = [[3.6, -3.0], [3.9, 0], [3.6, 5.2], [2.6, 7.6]], o = both(side);
  m.extrude("x", o, x, 2.0, { new: "Cover", color: BLOCK });
  m.fillet("Cover", 0.7, ...side.slice(1).flatMap(([z, y]): P3[] => [[x + 1, y, z], [x + 1, y, -z]]));
  m.fillet("Cover", 0.45, [x + 2, 7.6, 0]);
  m.shell("Cover", 0.18, [x, 2, 0]);
  m.cyl([x + 2.15, 0, 0], [-1, 0, 0], 1.0, 0.6, { cut: "Cover" });
  for (const s of [1, -1]) for (const [z, y] of [[3.2, 5.6], [2.45, 8.35]]) m.cyl([x + 0.1, y, s * z], [1, 0, 0], 0.4, 2.0, { new: `Boss${s}${y}`, color: BLOCK }); // long water pump bolts
  m.extrude("x", both([[4.0, -3.0], [4.3, 0], [4.0, 5.4], [2.9, 8.0]]), x, 0.25, { new: "Flange", color: BLOCK });
  m.extrude("x", both([[3.3, -3.2], [3.6, 0], [3.3, 5.0], [2.4, 7.3]]), x - 0.1, 0.5, { cut: "Flange" });
  for (const s of [1, -1]) for (const [z, y] of [[3.65, -2.2], [3.95, 0.6], [3.8, 3.2], [3.45, 5.9]]) m.extrude("x", hexagon(0.5, s * z, y), x + 0.25, 0.25, { new: `Bolt${s}${y}`, color: STEEL });
  return m;
}

/** Gas tank, 28.5 x 23 in over the flange and 7.5 in deep. Origin at the middle of its top. */
export function gasTank() {
  const m = new Design(0.65), sides = (w: number, h: number, y: number) => [-1, 1].flatMap((a) => [-1, 1].map((b): P3 => [(a * w) / 2, y, (b * h) / 2]));
  for (const [name, from, height, edge, r] of [["Top", -3.68, 3.68, 0, 1.1], ["Bottom", -7.5, 3.82, -7.5, 1.4]] as const) {
    m.extrude("y", rect(21, 26.5), from, height, { new: name, color: TANK });
    m.fillet(name, 3.2, ...sides(21, 26.5, from + height / 2));
    m.fillet(name, r, [0, edge, 13.25]);
  }
  m.extrude("y", rect(23, 28.5), -3.75, 0.14, { new: "Flange", color: 0x8a8c88 });
  m.fillet("Flange", 3.9, ...sides(23, 28.5, -3.68));
  for (const z of [-8, -4.4, 4.4, 8]) { // pressed stiffening beads, top and bottom
    const bead = (k: string, y: number, out: number) => {
      m.extrude("y", [...arc(5.6, z, 0.65, -90, 90, 10), ...arc(-5.6, z, 0.65, 90, 270, 10)], Math.min(y, y + out), Math.abs(out), { new: `${k}${z}`, color: TANK });
      m.fillet(`${k}${z}`, 0.14, [0, y + out, z + 0.65]);
    };
    bead("BeadT", -0.05, 0.25); bead("BeadB", -7.45, -0.22);
  }
  m.cyl([1.2, -0.3, 0], [0, 1, 0], 1.95, 0.42, { new: "Sender", color: TANK });
  m.fillet("Sender", 0.12, [1.2, 0.12, 1.95]);
  m.cyl([1.2, 0.3, 0], [0, -1, 0], 1.25, 0.8, { cut: "Sender" });
  m.extrude("y", hexagon(0.9, 5, 5), -7.8, 0.4, { new: "Drain", color: STEEL });
  // Filler neck: out of the rear face, then up to the mouth at (-17.6, 5.0).
  m.pipe([0, 0, 0], [1, 0, 0], [0, 1, 0], [[-9.4, -2.0], [-11.9, -2.0], [-17.6, 5.0]], 2.24, 2.6, { new: "Neck", color: TANK });
  m.cyl([-10.45, -2.0, 0], [-1, 0, 0], 1.55, 0.22, { new: "Collar", color: TANK });
  m.cyl([-17.1, 4.39, 0], [-0.631, 0.775, 0], 1.28, 0.3, { new: "Lip", color: STEEL });
  return m;
}
export const designs = { block, head, rockerCover, intakeManifold, exhaustManifoldLeft, exhaustManifoldRight, oilPan, timingCover, gasTank };
