// Crestline Victoria hardtop (60B): chrome, grille, bumpers, lamps, emblems and seals. They sit on the surfaces exported by body.ts.
// Widths, bumper heights and overhangs are from Ford's 1954 sheet. The rest is estimated from photos. None of it comes from another 3D model.
import { C, beam, bothSides, box, cyl, deg, fuse, ink, lathe, mirror, notModeled, part, pipe, rrect, skin, slab, spring, turn, type Geo, type P2, type P3 } from "./kit";
import { DARK, T, arch, between, bottom, clamp, curve, flipZ, glassEdge, glassZ, header, innerY, innerZ, mix, onSide, railY, railZ, range, rearBase, rearTop, reverse, sideZ, windowRear, windshieldBase } from "./body";
import { XR, X_FRONT, X_REAR } from "./layout";

const s = "body";

function brightwork() {
  const bar = (pts: P3[], h: number, w = 0.4) => skin([[-0.5, -0.1], [-0.42, 0.55], [-0.2, 0.92], [0.05, 1], [0.3, 0.8], [0.45, 0.4], [0.5, -0.1]].map(([v, d]) => pts.map(([x, y, z]): P3 => [x, y + v * h, z + d * w])));
  // Side molding with the dip behind the door, sill strip, stone shields and gold panel.
  const line = curve([75, 31.8], [30, 30.8], [0, 29.6], [-30, 28.6], [-85, 27.1], [-93, 26.9]);
  const patch = (a: P2, b: P2, c: P2, d: P2, lift: number, n = 6) => skin(range(0, 1, n).map((v) => range(0, 1, 4).map((u): P3 => onSide(mix(mix(a[0], b[0], u), mix(d[0], c[0], u), v), mix(mix(a[1], b[1], u), mix(d[1], c[1], u), v), lift))));
  const wedge: P2[] = [[-16.7, 0.3], [-18.6, 0.7], [-20.4, 1.5], [-22.0, 2.7], [-23.3, 4.0], [-24.2, 4.0], [-24.6, 2.9], [-25.4, 1.6], [-26.4, 0.8], [-28.0, 0.3]];
  const ridge = (p: P2[], r = 0.2) => fuse(p.slice(1).map((b, i) => pipe(range(0, 1, 2).map((t) => onSide(mix(p[i][0], b[0], t), mix(p[i][1], b[1], t), 0.12)), r, 4, 8)));
  const run = (a: number, b: number, n: number) => range(a, b, n).map((x) => onSide(x, line(x), 0.12));
  bothSides(s, "standin_body_side_trim", "chrome", [0, 0, 44], [
    ink(C.chrome, bar(run(75, -93, 60), 0.95), bar(range(43, -42, 18).map((x) => onSide(x, 10.7, 0.15)), 2.2, 0.5),
      // Wedge behind the door, under the molding.
      skin(range(0, 1, 4).map((v) => wedge.map(([x, drop]) => onSide(x, line(x) - drop * v, 0.08)))), ridge(wedge.map(([x, drop]): P2 => [x, line(x) - drop]), 0.14),
      // Stone shield ahead of the rear wheel: a framed panel and three rounded bars.
      patch([-27.5, 17.6], [-31.7, 17.4], [-35.1, 12.8], [-31.1, 12.9], 0.17, 8), ridge([[-31.1, 12.9], [-27.4, 17.65], [-31.2, 17.5], [-32.0, 17.1], [-35.2, 12.7], [-31.1, 12.9]]), ...[0, 1, 2].map((k) => ridge([[-32.5 - k * 1.4, 17.45], [-33.2 - k * 1.4, 17.1], [-36.6 - k * 1.4, 12.75]]))),
  ], { sourced: "Follows the published width over the moldings.", need: "Photo of the trim behind the door.", value: 2 });
  // Belt, drip rail, window frames and the panel under the rear roof post.
  const belt = (a: number, b: number) => range(a, b, 12).map((x): P3 => [x, innerY(x) + 0.15, innerZ(x) + 0.1]), tube = (p: P3[], r: number, n = p.length * 3) => pipe(p, r, n, 6);
  const post: P3[] = range(0, 1, 6).map((v) => { const p = between([31.2, 43.8, 30.3], [18.3, 57.5, 24.6], v); return [p[0] - 0.4, p[1], p[2] + 0.15]; });
  bothSides(s, "standin_body_window_trim", "chrome", [0, 14, 30], ink(C.chrome, tube(belt(30.5, -38), 0.42, 30), tube(range(18.3, -16, 12).map((x): P3 => [x, railY(x) - 0.1, railZ(x) + 0.25]), 0.36, 24), tube(range(0.02, 1, 10).map((v) => { const p = windowRear(v); return [p[0], p[1], p[2] + 0.15]; }), 0.36, 24), tube(post, 0.5, 10),
    tube(range(42.2, 56.9, 4).map((y): P3 => [11, y, glassZ(y) + 0.1]), 0.34, 8), tube(range(42.2, 57.1, 4).map((y): P3 => [-16.6, y, glassZ(y) + 0.1]), 0.3, 8), tube([[29.8, 42.7, 31], [24, 50.2, 28.2], [18, 56.6, 25.4]], 0.28, 8), tube(range(0, 1, 10).map((v) => { const p = glassEdge(v); return [p[0] + 0.3, p[1], p[2] + 0.3]; }), 0.42, 24)));
  part(s, "standin_body_glass_trim", "chrome", [0, 26, 0], ink(C.chrome, tube(T.map((t) => { const p = windshieldBase(t); return [p[0] + 0.15, p[1] + 0.15, p[2]]; }), 0.4, 48), tube(T.map((t) => { const p = header(t); return [p[0] + 0.3, p[1] + 0.05, p[2]]; }), 0.4, 48), tube(T.map((t) => { const p = rearBase(t); return [p[0], p[1] + 0.1, p[2]]; }), 0.45, 60), tube(T.map((t) => { const p = rearTop(t); return [p[0] - 0.2, p[1] + 0.1, p[2]]; }), 0.4, 48)));

  // Grille: one bar with a ringed center, two spinners, round parking lamps, ends wrapped around the fenders.
  const barY = 25.4, barX = curve([0, 89], [14, 88], [24, 86.2], [30, 83.6], [34, 80.6], [35.4, 78]);
  const half = [...range(0, 30, 10), 32, 34, 35.4].map((z): P3 => [barX(z) - 0.8, barY, z]), whole = [...reverse(half).map(flipZ), ...half.slice(1)];
  const bullet = (z: number, r: number, l: number) => lathe([[r * 1.25, 0.3], [r * 1.32, 0.9], [r * 1.18, 1.3], [r * 0.95, 1.1], [r * 0.9, 1.2], [r * 0.72, l * 0.6], [r * 0.4, l * 0.9], [0, l]], [barX(Math.abs(z)) - 0.6, barY, z], "x", 32);
  part(s, "standin_body_grille", "chrome", [30, 0, 0], [
    ink(C.chrome, skin([[-1.7, -0.9], [-1.5, 0.5], [0, 1.1], [1.5, 0.5], [1.7, -0.9]].map(([y, d]) => whole.map(([x, yy, z]): P3 => { const k = clamp((Math.abs(z) - 24) / 10); return [x + d * (1 - k * 0.8), yy + y, z + Math.sign(z) * d * k * 0.9]; }))), bullet(0, 3.1, 4.4), bullet(11.5, 1.3, 2.6), bullet(-11.5, 1.3, 2.6),
      ...[-1, 1].map((k) => lathe([[1.9, 0.6], [2.2, 1.3], [2.5, 0.9], [2.6, 0]], [barX(27) - 0.4, barY, k * 27], [0.9, 0, k * 0.42], 28)), pipe(range(-23, 23, 20).map((z): P3 => [88.4 - 3.4 * (z / 22.3) ** 2 - 1.2, 31.6, z]), 0.45, 40, 8), pipe(range(-23, 23, 20).map((z): P3 => [88.4 - 3.4 * (z / 22.3) ** 2 - 3.0, 20.5, z]), 0.4, 40, 8)),
    ink(0xf3ecd8, ...[-1, 1].map((k) => lathe([[1.95, 0.6], [1.6, 1.15], [0.8, 1.45], [0, 1.5]], [barX(27) - 0.4, barY, k * 27], [0.9, 0, k * 0.42], 24))),
  ], { need: "Photo straight from the front.", value: 1 });

  // Bumpers: ends, guards and heights follow the published overhangs and ground clearances.
  const bumper = (xs: [number, number][], y0: number, y1: number, dir: 1 | -1) => {
    const p = [...xs.slice(1).reverse().map(([x, z]): P2 => [x, -z]), ...xs.map(([x, z]): P2 => [x, z])], n = p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [((b[1] - a[1]) / l) * dir, (-(b[0] - a[0]) / l) * dir]; });
    return skin([[0, -1.6], [0.03, -0.5], [0.2, 0.55], [0.42, 0.9], [0.62, 0.62], [0.8, 0.95], [0.95, 0.3], [1, -1.2]].map(([v, d]) => p.map(([x, z], i): P3 => [x + n[i][0] * d * dir, mix(y0, y1, v), z + n[i][1] * d * dir])));
  };
  const guard = (x: number, y0: number, y1: number, z: number, d: 1 | -1) => skin(range(0, 1, 8).map((v) => range(-1, 1, 8).map((u): P3 => { const r = Math.sin(Math.PI * clamp(0.06 + v * 0.88)) ** 0.45; return [x - d * (3.4 - 3.4 * Math.sqrt(1 - (u * 0.97) ** 2) * r), mix(y0, y1, v), z + u * 1.55 * (0.75 + 0.25 * r)]; })));
  part(s, "standin_body_front_bumper", "chrome", [44, -6, 0], ink(C.chrome, bumper([[90.6, 0], [90.4, 8], [89.8, 16], [88.6, 23], [86.4, 29], [82.8, 33.6], [78, 35.8], [73.5, 36.15]], 14.3, 20.4, 1), ...[-14, 14].map((z) => guard(X_FRONT, 13.4, 23.4, z, 1))), { sourced: "Lower edge 14.3 in above the road, guards 13.4 in, 35.1 in ahead of the front axle.", need: "Height of the bumper face.", value: 3 });
  part(s, "standin_body_rear_bumper", "chrome", [-44, -6, 0], ink(C.chrome, bumper([[-103.2, 0], [-103, 8], [-102.5, 16], [-101.6, 24], [-99.8, 30], [-96.6, 34], [-92, 35.4], [-87.5, 35.5]], 12.8, 19, -1), ...[-17, 17].map((z) => guard(X_REAR, 12.0, 21.6, z, -1))), { sourced: "Lower edge 12.8 in above the road, guards 12.0 in, 47.6 in behind the rear axle.", need: "Height of the bumper face.", value: 3 });
  part(s, "standin_body_plate", "paint", [-40, 4, 0], [ink(0xf0ead6, slab(rrect(12, 6, 0.4, 3, 0, 25.4), "x", -98.6, 0.06)), ink(C.chrome, pipe([...rrect(12.4, 6.4, 0.5, 3, 0, 25.4), [6.2, 28.1] as P2].map(([z, y]): P3 => [-98.5, y, z]), 0.14, 50, 6), box([-98.3, 29.2, 0], [1.0, 0.9, 3], 0.25))]);

  // Hood ornament, door handles and locks.
  part(s, "standin_body_hood_ornament", "chrome", [18, 44, 0], ink(C.chrome, lathe([[0, 0], [0.3, 0.4], [0.55, 1.8], [0.6, 4], [0.45, 7], [0.2, 9.5], [0, 10]], [88.9, 44.3, 0], [-1, 0.14, 0], 20), skin([[83, 45.3, 0.4], [80.5, 45.7, 3.6], [78.6, 46.0, 5.6]].map(([x, y, z]) => [0, 1].map((t): P3 => [x - t * 2.4, y, z]))), skin([[83, 45.3, -0.4], [80.5, 45.7, -3.6], [78.6, 46.0, -5.6]].map(([x, y, z]) => [0, 1].map((t): P3 => [x - t * 2.4, y, z]))), box([81.4, 44.3, 0], [4.8, 1.5, 0.8], 0.25)));
  bothSides(s, "standin_body_door_handle", "chrome", [0, 0, 52], ink(C.chrome, beam([[-9.2, 37.6, sideZ(-9, 37.6) + 0.2], [-9.6, 37.6, sideZ(-9, 37.6) + 1.5], [-14.6, 37.5, sideZ(-14.6, 37.5) + 1.5]], 0.45, 0.8), lathe([[0.75, 0], [0.8, 0.4], [0.5, 0.9], [0, 1.0]], onSide(-14.4, 37.4), "z", 18), lathe([[0.5, 0], [0.48, 0.2], [0, 0.25]], onSide(-13.6, 34.4), "z", 16)));
}

/** Text strokes as [right, up] with lower-case letters one unit high. */
const SCRIPT: P2[][] = [
  [[1.5, 1.7], [1.1, 2.05], [0.5, 1.7], [0.2, 0.9], [0.5, 0.15], [1.1, 0.05], [1.6, 0.4], [1.95, 1.08], [2.1, 0.98], [2.38, 0.95], [2.35, 0.3], [2.55, 0.05], [2.85, 0.35], [3.2, 0.78], [3.12, 1.04], [2.9, 0.88], [2.88, 0.35], [3.15, 0.04], [3.5, 0.3],
    [3.86, 1.05], [4.06, 0.5], [3.94, 0.06], [3.66, 0.12], [4.05, 0.1], [4.35, 0.4], [4.68, 1.2], [4.82, 1.95], [4.66, 1.0], [4.66, 0.2], [4.86, 0.04], [5.12, 0.35], [5.5, 1.4], [5.5, 2.12], [5.3, 1.95], [5.26, 0.6], [5.42, 0.06], [5.7, 0.35], [5.94, 1.0], [5.92, 0.3], [6.07, 0.05],
    [6.3, 0.35], [6.46, 1.0], [6.46, 0.05], [6.68, 0.78], [6.95, 1.0], [7.06, 0.6], [7.02, 0.15], [7.2, 0.05], [7.48, 0.35], [7.85, 0.78], [7.78, 1.04], [7.56, 0.88], [7.54, 0.35], [7.85, 0.04], [8.5, 0.4]],
  [[4.35, 1.4], [5.15, 1.45]], [[5.98, 1.42], [6.04, 1.52]],
];

function emblems() {
  // The script reads forward on both sides of the car, so the right one is not a mirror image.
  const script = (side: 1 | -1) => ink(C.chrome, ...SCRIPT.map((stroke) => pipe(stroke.map(([u, v]): P3 => { const x = side === 1 ? -40.4 + u * 1.3 : -29.4 - u * 1.3, y = 24.7 + v * 1.25 + 0.028 * (x + 35); return [x, y, side * (sideZ(x, y) + 0.2)]; }), 0.13, stroke.length * 5, 6)));
  part(s, "body_crestline_script", "chrome", [-6, 0, -56], script(-1), { sourced: "Two, one on each rear quarter.", need: "Length of the script and its distance from the door.", value: 2 });
  part(s, "body_crestline_script__rh", "chrome", [-6, 0, 56], script(1));

  /** Shield with three fields, facing +x and upright around the origin. */
  const shield: P2[] = [[-0.8, 1], [0, 0.86], [0.8, 1], [0.95, 0.85], [0.86, 0], [0.55, -0.7], [0, -1.1], [-0.55, -0.7], [-0.86, 0], [-0.95, 0.85]];
  const crest = (k: number) => [ink(C.chrome, slab(shield.map(([z, y]) => [z * k, y * k] as P2), "x", 0, 0.18 * k, { bevel: 0.05 * k })), ink(0x1c3f8c, slab([[0.08, 0.72], [0.78, 0.78], [0.72, 0.1], [0.08, 0.1]].map(([z, y]) => [z * k, y * k] as P2), "x", 0.18 * k, 0.02)), ink(C.red, slab([[-0.08, 0.72], [-0.78, 0.78], [-0.72, 0.1], [-0.08, 0.1]].map(([z, y]) => [z * k, y * k] as P2), "x", 0.18 * k, 0.02)), ink(C.black, slab([[-0.7, 0], [0.7, 0], [0.45, -0.6], [0, -0.9], [-0.45, -0.6]].map(([z, y]) => [z * k, y * k] as P2), "x", 0.18 * k, 0.02))];
  const place = (g: Geo[], p: P3, yaw: number, pitch = 0) => fuse(g.map((h) => turn(turn(h, "z", pitch), "y", yaw).translate(p[0], p[1], p[2])));
  // On the panel under each rear roof post, and in the middle of the rear seat back.
  part(s, "body_crest_emblem", "chrome", [-4, 14, 0], [place(crest(0.95), [-41.2, 46.2, 29.0], deg(-90), deg(16)), place(crest(0.95), [-41.2, 46.2, -29.0], deg(90), deg(16)), place(crest(1.1), [-37.0, 33.2, 0], 0, deg(18))], { sourced: "Used on the doors, the quarters and the rear seat.", need: "Which of those places carry one on your car, and its height.", value: 2 });
  part(s, "body_hood_emblem_bezel", "chrome", [26, 10, 0], place([ink(C.chrome, slab([[-2.3, 1.5], [0, 1.2], [2.3, 1.5], [2.5, 1.1], [1.9, -0.6], [0, -2.0], [-1.9, -0.6], [-2.5, 1.1]], "x", 0, 0.5, { bevel: 0.14, holes: [[[-1.8, 1.0], [0, 0.75], [1.8, 1.0], [1.4, -0.4], [0, -1.35], [-1.4, -0.4]]] })), ink(0x1c3f8c, slab([[-1.9, 1.05], [0, 0.8], [1.9, 1.05], [1.45, -0.45], [0, -1.45], [-1.45, -0.45]], "x", 0.02, 0.2)), ...crest(0.7).map((g) => g.translate(0.2, 0, 0))], [87.1, 40.2, 0], 0, deg(26)), { need: "Height and width of the bezel.", value: 3 });
  const eight = ink(C.chrome, pipe(Array.from({ length: 25 }, (_, i): P3 => { const a = (i / 24) * Math.PI * 2; return [0.62 * Math.sin(2 * a), 0.95 * Math.cos(a), 0.3]; }), 0.14, 48, 6)), vee = ink(C.chrome, beam([[-1.9, 1.2, 0.12], [0, -1.5, 0.12]], 0.2, 0.42), beam([[1.9, 1.2, 0.12], [0, -1.5, 0.12]], 0.2, 0.42));
  bothSides(s, "body_fender_emblem_v8", "chrome", [8, 0, 50], fuse([eight, vee]).translate(...(onSide(72, 35.0, 0.3) as [number, number, number])), { need: "Height of the emblem and its distance from the headlamp.", value: 3 });
  const wing = (k: number) => skin([[0.8, 0.5, -0.3], [2.4, 0.75, 0.15], [4.0, 0.95, 0.6], [5.2, 1.1, 1.0]].map(([z, t, b]): P3[] => [[0.1, t, k * z], [0.28, (t + b) / 2, k * z], [0.1, b, k * z]]));
  part(s, "body_trunk_emblem", "chrome", [-22, 30, 0], place([...crest(1.2), ink(C.chrome, wing(1), wing(-1))], [-93.6, 38.1, 0], Math.PI, deg(38)), { need: "Width across the emblem and its height above the plate.", value: 3 });
}

function seals() {
  const rope = (p: P3[], r: number, n = p.length * 3) => ink(C.rubber, pipe(p, r, n, 7));
  const inAt = (p: P3, d: number): P3 => [p[0] - d, p[1] - d * 0.2, p[2] * (1 - d * 0.006)];
  part(s, "body_windshield_seal_hardtop", "rubber", [12, 24, 0], rope([...range(-1, 1, 24).map((t) => inAt(windshieldBase(t), 0.5)), ...range(1, -1, 24).map((t) => inAt(header(t), 0.5)), inAt(windshieldBase(-1), 0.5)], 0.42, 120), { sourced: "Fits the 56.0 in wide glass.", need: "Length around the windshield opening.", value: 2 });
  part(s, "body_cowl_lace", "cloth", [4, 26, 0], ink(0x2b2621, pipe(range(-0.95, 0.95, 18).map((t): P3 => [44.0 - 4 * Math.abs(t) ** 2.4, 46.0 - 4.9 * Math.abs(t) ** 2.3, 26.6 * t]), 0.22, 60, 6)), { need: "Width of the lace.", value: 3 });
  bothSides(s, "body_roof_rail_seal_hardtop", "rubber", [0, 20, 22], rope([...range(18, -15, 10).map((x): P3 => [x, railY(x) - 0.5, railZ(x) - 0.5]), ...range(0.1, 0.96, 8).map((v): P3 => { const p = windowRear(v); return [p[0] + 0.4, p[1] - 0.4, p[2] - 0.5]; })], 0.4, 60), { need: "Length from the windshield post to the end of the quarter window.", value: 2 });
  bothSides(s, "body_door_seals_hardtop", "rubber", [0, 0, 22], rope([[30.6, 41.4, 30.6], [30.8, 34, 32.6], [30.6, 24, 33.2], [30.2, 14.4, 32.6], [28.6, 12.8, 32.2], [10, 12.6, 32.4], [-14.6, 12.6, 32.4], [-16.2, 14.2, 32.6], [-16.5, 24, 33.2], [-16.6, 34, 32.6], [-16.7, 41, 30.6]], 0.34, 80), { need: "Length around the door opening.", value: 3 });
  const atGlass = (p: P2[], d = 0): P3[] => p.map(([x, y]) => [x, y, glassZ(y) - d]);
  bothSides(s, "body_vent_window_seals_hardtop", "rubber", [8, 0, 34], rope(atGlass([[11.8, 42.6], [20, 42.6], [28.8, 43], [26.4, 46.6], [22, 52], [17.8, 56.4], [12.2, 56.9]]), 0.3, 50), { need: "Height and length of the vent window.", value: 3 });
  bothSides(s, "body_vent_window_back_edge_seals", "rubber", [4, 0, 36], ink(C.rubber, beam(range(42.4, 56.9, 4).map((y): P3 => [10.5, y, glassZ(y)]), 0.5, 0.45)), { need: "Height of the vent window post.", value: 3 });
  const channel = ink(0x4a4c4e, ...[[-0.34, 0, 0.08, 0.95], [0.1, 0.43, 0.8, 0.09], [0.1, -0.43, 0.8, 0.09]].map(([dx, dz, w, d]) => box([-15.6 + dx, 29.5, 31.1 + dz], [w, 23, d], 0.03))), felt = ink(0x2b2621, box([-15.75, 29.5, 31.1], [0.2, 22.8, 0.7], 0.05));
  part(s, "body_door_glass_channel_lh", "steel", [0, 0, -18], mirror(fuse([channel, felt])), { need: "Length of the channel.", value: 3 });
  bothSides(s, "body_quarter_window_front_seals", "cloth", [-6, 0, 34], ink(0x2b2621, beam(range(42.4, 57, 4).map((y): P3 => [-17.0, y, glassZ(y)]), 0.45, 0.4)), { need: "Height of the front edge of the quarter window.", value: 3 });
  bothSides(s, "body_quarter_window_lower_pad", "rubber", [-6, -8, 30], ink(C.rubber, box([-17.8, 41.0, 30.8], [1.6, 1.1, 0.7], 0.15)), { need: "Photo of the lower front corner of the quarter window.", value: 3 });
  bothSides(s, "body_quarter_window_anti_rattlers", "cloth", [-10, -10, 26], ink(0x2b2621, ...[-23, -33].map((x) => box([x, 40.7, 30.5], [1.8, 0.8, 0.35], 0.08))), { need: "Photo showing where the pads sit.", value: 3 });

  // Hood hardware.
  const hook = (a: P3, b: P3) => [spring(a, b, 0.5, 0.1, 16, 10, 5), pipe([a, [a[0] - 0.5, a[1] - 0.2, a[2]], [a[0] - 0.9, a[1], a[2]]], 0.1, 6, 5), pipe([b, [b[0] + 0.5, b[1] + 0.2, b[2]], [b[0] + 0.9, b[1], b[2]]], 0.1, 6, 5)];
  bothSides(s, "standin_body_hood_hinge", "iron", [0, 22, 8], ink(DARK, beam([[38.4, 38.2, 25.0], [43.4, 40.8, 25.0], [50, 40.4, 24.6]], 0.2, 1.3), beam([[38.8, 36.6, 25.4], [44.6, 38.8, 25.4], [47.6, 40.2, 25]], 0.2, 1.0), box([38.6, 37.2, 25.2], [0.4, 4.0, 2.2], 0.1)));
  bothSides(s, "body_hood_hinge_spring", "steel", [0, 30, 10], ink(C.steel, ...hook([39.4, 37.4, 24.2], [45.6, 39.6, 24.2])), { need: "Length of the spring with the hood open.", value: 3 });
  bothSides(s, "body_hood_hinge_pads", "rubber", [0, 26, 10], ink(C.rubber, box([50.6, 41.0, 24.6], [3.4, 0.22, 1.8], 0.08)), { need: "Photo of the hinge with the hood open.", value: 3 });
  const bump = (p: P3) => [ink(C.rubber, lathe([[0, 0], [0.5, 0], [0.52, 0.2], [0.4, 0.5], [0, 0.6]], p, "y", 16)), ink(C.steel, cyl([p[0], p[1] - 0.8, p[2]], p, 0.15, 0.15, 8))];
  part(s, "body_hood_bumper_kit", "rubber", [4, 24, 0], [[82, 37.6, 20], [66, 39.6, 24], [50, 40.2, 25.8]].flatMap(([x, y, z]) => [...bump([x, y, z]), ...bump([x, y, -z])]), { need: "How many there are, and where.", value: 3 });

  // Trunk and wheel opening.
  const edge = [...range(-24, 24, 10).map((z): P3 => [-69.6, 42.9 - 2.1 * (Math.abs(z) / 24) ** 2.2, z]), [-80, 39.4, 24.4], [-90, 36.6, 24], [-93.6, 32, 23.2], [-94.9, 25, 22.2], [-95, 21.4, 21.4], [-96, 21, 12], [-96, 21, -12], [-95, 21.4, -21.4], [-94.9, 25, -22.2], [-93.6, 32, -23.2], [-90, 36.6, -24], [-80, 39.4, -24.4], [-69.6, 40.8, -24]] as P3[];
  part(s, "body_trunk_lid_seal", "rubber", [-8, 18, 0], rope(edge, 0.4, 120), { sourced: "Follows the trunk opening, 50.1 in wide at the top and 44.0 in at the bottom.", need: "Length around the lid.", value: 3 });
  bothSides(s, "body_fender_skirt_seal", "rubber", [0, -10, 30], rope(arch(XR, 14.8, 26).map((x): P3 => [x, bottom(x) + 0.25, sideZ(x, bottom(x)) - 0.55]), 0.24, 60), { need: "Whether your car has fender skirts. The seal sits where one would close the opening.", value: 3 });
  notModeled.body_door_quarter_anti_rattler_kit = "A kit of small pads with no published contents.";
  notModeled.body_interior_trim_screw_kit_victoria = "A kit of screws.";
}

export function trim() { brightwork(); emblems(); seals(); }
