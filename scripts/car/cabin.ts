// Cabin of the Victoria: seats, instrument panel, pedals, door and quarter trim, headliner.
// Sourced (Ford's 1954 sheet): cushion edge heights and depths, wheel to seat back and cushion, gauge and lamp types, where the switches sit.
// Shapes and colors were read off freely licensed photos (credits in public/models/README.md) and are estimated.
import { C, arc, beam, bothSides, box, circle, crisp, cyl, deg, ink, lathe, part, pipe, ring, rrect, skin, slab, turn, type Geo, type P2, type P3 } from "./kit";
import { GOLD, PAINT, glassZ, header, roofAt, sideZ, windshieldBase } from "./body";
import { DASH_X } from "./layout";
import { WHEEL } from "./suspension-steering";

const s = "body", FLOOR = 13.1, TRIM = 0x2d6f78, MAT = 0x30444a, SILVER = 0xc9ced1;
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const dashX = (z: number) => DASH_X + 2.2 * (z / 29) ** 2;

/** Seat part: side profile across the car, with a pleated panel along the edge given by `face`. */
function seat(profile: P2[], face: P2[], z0: number, z1: number): Geo[] {
  const w = z1 - z0, inset = 3.2, n = Math.round((w - 2 * inset) / 1.7), steps = n * 4;
  const pleat = skin(range(0, 1, face.length - 1).map((_, i) => {
    const a = face[Math.max(0, i - 1)], b = face[Math.min(face.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), out: P2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    return range(0, steps, steps).map((k): P3 => { const r = 0.42 + 0.22 * Math.abs(Math.sin((k / steps) * n * Math.PI)); return [face[i][0] + out[0] * r, face[i][1] + out[1] * r, z0 + inset + (k / steps) * (w - 2 * inset)]; });
  }));
  return [ink(TRIM, slab(profile, "z", z0, w, { bevel: 1.1, seg: 4 })), ink(C.cream, pleat)];
}

function seats() {
  // Front cushion edge 13.0 in above the floor and 18.2 in deep; the seat back starts 13.8 in behind the wheel.
  const top = FLOOR + 13.0, rim = WHEEL[0] - 4.7;
  const back = rim - 13.8, x1 = back + 18.2 - 1.5;
  const cushion: P2[] = [[x1 - 0.6, top - 7.5], [x1, top - 2], [x1 - 1, top - 0.3], [x1 - 3.5, top], [back + 6, top - 1.3], [back - 2, top - 2.2], [back - 3.5, top - 7.5]];
  const cFace: P2[] = [[back - 0.5, top - 2.1], [back + 3, top - 1.7], [back + 8, top - 1.0], [x1 - 4, top - 0.05], [x1 - 1.4, top - 0.2], [x1 - 0.1, top - 1.6]];
  const squab: P2[] = [[back + 0.4, top - 3.0], [back - 0.2, top + 1.5], [back - 1.2, top + 8], [back - 3.6, top + 16.5], [back - 5.2, top + 18.3], [back - 7.4, top + 18.0], [back - 8.4, top + 16], [back - 7.2, top + 6], [back - 5.8, top - 3.0]];
  const bFace: P2[] = [[back - 3.8, top + 16.6], [back - 2.6, top + 13], [back - 1.2, top + 8], [back - 0.6, top + 4], [back - 0.2, top + 0.4]];
  part(s, "standin_cabin_front_seat", "cloth", [0, 14, 0], [...seat(cushion, cFace, -28, 28), ...seat(squab, bFace, -28, -0.4), ...seat(squab, bFace, 0.4, 28), ink(C.black, ...[-21, 21].map((z) => box([back + 8, FLOOR + 2.6, z], [17, 2.6, 1.4], 0.2))), ink(C.chrome, ...[-28.2, 28.2].map((z) => box([back - 3, top - 2.5, z], [3.4, 1.6, 0.3], 0.1)))],
    { sourced: "Cushion edge 13.0 in above the floor, cushion 18.2 in deep, seat back 13.8 in behind the wheel.", need: "Photo of the seat with its pattern, and the height of the seat back.", value: 2 });
  const rTop = FLOOR + 13.5, f = -18.6, b = f - 19;
  const rc: P2[] = [[f - 0.6, rTop - 7], [f, rTop - 2], [f - 1, rTop - 0.3], [f - 3.5, rTop], [b + 4, rTop - 2.4], [b - 2, rTop - 3], [b - 2, rTop - 6]];
  const rcF: P2[] = [[b + 0.5, rTop - 2.8], [b + 5, rTop - 2.1], [f - 9, rTop - 0.9], [f - 4, rTop - 0.05], [f - 1.4, rTop - 0.2], [f - 0.1, rTop - 1.6]];
  const rb: P2[] = [[b + 1.4, rTop - 3.4], [b + 0.6, rTop + 2], [b - 1.2, rTop + 8], [b - 3.6, rTop + 14.6], [b - 5.6, rTop + 15.8], [b - 8.2, rTop + 15.6], [b - 6.5, rTop + 4], [b - 4, rTop - 3.4]];
  const rbF: P2[] = [[b - 3.9, rTop + 14.6], [b - 2.4, rTop + 11], [b - 1.2, rTop + 8], [b + 0.1, rTop + 4], [b + 0.6, rTop + 1]];
  part(s, "standin_cabin_rear_seat", "cloth", [-10, 14, 0], [...seat(rc, rcF, -27, 27), ...seat(rb, rbF, -27, -0.15), ...seat(rb, rbF, 0.15, 27)], { sourced: "Cushion edge 13.5 in above the floor, cushion 19.0 in deep.", need: "Photo of the rear seat.", value: 3 });
  part(s, "standin_cabin_package_shelf", "cloth", [-14, 18, 0], ink(TRIM, skin([[-45, 42.6], [-52, 42.8], [-58, 42.8], [-64.5, 42.9]].map(([x, y], i) => range(-1, 1, 10).map((t): P3 => [x, y, t * [29, 26, 22, 14][i]])))));
}

function dash() {
  const Z = range(-29.5, 29.5, 24), profile: [number, number][] = [[11.5, 43.4], [8, 44.4], [3, 44.7], [0.6, 44.1], [-0.4, 42.8], [-0.3, 41.2], [0.25, 40.6], [0.25, 37.3], [-0.3, 36.8], [-0.1, 35.2], [0.8, 34.0], [2.4, 33.4]];
  const face = (z: number, lift = 0) => dashX(z) + 0.25 - lift;
  /** Build around the origin facing the driver (-x), then set on the panel. */
  const on = (y: number, z: number, g: Geo, lift = 0) => g.translate(face(z, lift), y, z);
  const strip = ink(SILVER, skin([37.4, 40.5].map((y) => Z.filter((z) => Math.abs(z) < 28.5).map((z): P3 => [face(z, 0.12), y, z]))));
  // Engine-turned pattern: small rings on the bright strip.
  const turned = ink(0xa9b0b4, ...range(-26, 26, 52).filter((z) => Math.abs(z) > 0.1).flatMap((z) => [38.2, 39.7].map((y) => on(y, z, skin([0.28, 0.42].map((r) => circle(0, 0, r, 8).map(([zz, yy]): P3 => [-0.02, yy, zz])), true), 0.16))));
  const bead = (y: number) => ink(C.chrome, pipe(Z.filter((z) => Math.abs(z) < 28.9).map((z): P3 => [face(z, 0.2), y, z]), 0.16, 40, 6));
  part(s, "standin_cabin_instrument_panel", "paint", [10, 0, 0], [ink(C.cream, skin(profile.map(([dx, y]) => Z.map((z): P3 => [Math.min(dashX(z) + dx, windshieldBase(Math.abs(z) / 30.3)[0] - 1.2), y, z]))))], { need: "Photo of the instrument panel straight on.", value: 1 });
  part(s, "standin_cabin_panel_trim", "steel", [4, 0, 0], [strip, turned, bead(37.3), bead(40.6)]);

  // Speedometer under a half-round hood with a clear top, ahead of the wheel.
  const at: P3 = [dashX(WHEEL[2]) - 0.4, 42.9, WHEEL[2]], half = (r: number) => arc(0, 0, r, 0, Math.PI, 24);
  const ticks = range(0, 180, 12).map((a, i) => turn(box([0, 4.15, 0], [0.06, i % 2 ? 0.35 : 0.6, 0.1], 0.02), "x", deg(a - 90)).translate(at[0] - 0.12, at[1] + 0.1, at[2]));
  part(s, "standin_cabin_speedometer", "paint", [-2, 10, 0], [
    ink(C.cream, slab([...half(5.6), ...[...half(5.0)].reverse()], "x", -0.9, 4.2, { bevel: 0.1 }).translate(at[0], at[1], at[2])), ink(0x23343c, slab([...half(5.0)], "x", 0, 0.1).translate(at[0], at[1], at[2])), ink(C.cream, ...ticks), ink(C.chrome, slab([...half(5.1), ...[...half(4.85)].reverse()], "x", -0.2, 0.25).translate(at[0] - 0.1, at[1], at[2])),
    ink(C.red, turn(box([0, 1.9, 0], [0.06, 3.8, 0.14], 0.02), "x", deg(62)).translate(at[0] - 0.2, at[1] + 0.1, at[2])), ink(C.chrome, cyl([at[0] - 0.3, at[1] + 0.1, at[2]], [at[0], at[1] + 0.1, at[2]], 0.35, 0.35, 16)),
  ], { need: "Diameter of the dial.", value: 2 });
  part(s, "standin_cabin_speedometer_lens", "glass", [-6, 14, 0], ink(C.glass, slab([...half(4.9)], "x", -0.85, 0.06).translate(at[0], at[1], at[2])));

  // Fuel and temperature gauges, charge and oil lamps.
  const gauge = (z: number) => [ink(0x23343c, on(38.95, z, slab(rrect(3.0, 1.7, 0.2, 3), "x", -0.06, 0.06), 0.2)), ink(C.chrome, on(38.95, z, slab(rrect(3.3, 2.0, 0.3, 3), "x", -0.14, 0.14, { holes: [rrect(2.9, 1.6, 0.2, 3)] }), 0.2)), ink(C.cream, ...[-1, 0, 1].map((k) => on(39.35, z + k * 0.95, box([0, 0, 0], [0.05, 0.5, 0.08], 0.01), 0.3))), ink(C.red, on(38.8, z, turn(box([0, 0, 0], [0.05, 1.2, 0.08], 0.01), "x", deg(25)), 0.32))];
  const lamp = (z: number, color: number) => [ink(color, on(38.95, z, lathe([[0.36, 0], [0.3, 0.2], [0, 0.28]], [0, 0, 0], [-1, 0, 0], 16), 0.2)), ink(C.chrome, on(38.95, z, ring([0, 0, 0], "x", 0.36, 0.5, 0.2, 18), 0.2))];
  part(s, "standin_cabin_gauges", "paint", [-6, 0, 0], [...gauge(-20.6), ...gauge(-9.2), ...lamp(-17.6, 0x9c1b1b), ...lamp(-12.2, 0x9c1b1b)], { sourced: "Electric fuel and temperature gauges, and lamps for charge and oil.", need: "Photo of the instrument panel straight on.", value: 1 });
  const knob = (y: number, z: number, r = 0.5) => [ink(C.cream, on(y, z, lathe([[0, 1.1], [r * 0.8, 1.05], [r, 0.8], [r * 0.85, 0.4], [r * 0.5, 0.25]], [0, 0, 0], [-1, 0, 0], 18), 0.1)), ink(C.chrome, on(y, z, cyl([0, 0, 0], [-0.5, 0, 0], 0.16, 0.16, 8), 0.1))];
  part(s, "standin_cabin_radio", "steel", [-5, 2, 0], [ink(0x23343c, on(39.45, 1.5, slab(rrect(6.6, 1.2, 0.15, 3), "x", -0.1, 0.1), 0.2)), ink(C.chrome, on(38.95, 1.5, slab(rrect(7.2, 2.8, 0.3, 3), "x", -0.12, 0.12, { holes: [rrect(6.4, 1.0, 0.15, 3, 0, 0.5)] }), 0.2), ...range(-2.4, 2.4, 4).map((d) => on(38.15, 1.5 + d, box([0, 0, 0], [0.6, 0.55, 0.95], 0.12), 0.4))), ink(C.cream, ...range(-2.6, 2.6, 8).map((d) => on(39.45, 1.5 + d, box([0, 0, 0], [0.04, 0.45, 0.05], 0.01), 0.32))), ...knob(38.6, -3.4), ...knob(38.6, 6.4)], { need: "Photo of the radio.", value: 3 });
  part(s, "standin_cabin_clock", "paint", [-5, 2, 0], [ink(0x23343c, on(38.95, 10.2, slab(rrect(2.5, 2.5, 0.3, 3), "x", -0.06, 0.06), 0.2)), ink(C.chrome, on(38.95, 10.2, slab(rrect(2.9, 2.9, 0.4, 3), "x", -0.16, 0.16, { holes: [rrect(2.4, 2.4, 0.3, 3)] }), 0.2)), ink(C.cream, ...Array.from({ length: 12 }, (_, i) => on(38.95, 10.2, turn(box([0, 1.0, 0], [0.04, 0.2, 0.08], 0.01), "x", deg(i * 30)), 0.3)), on(38.95, 10.2, turn(box([0, 0.4, 0], [0.04, 0.8, 0.1], 0.01), "x", deg(-50)), 0.33), on(38.95, 10.2, turn(box([0, 0.3, 0], [0.04, 0.55, 0.12], 0.01), "x", deg(60)), 0.33))], { need: "Photo of the clock.", value: 3 });
  part(s, "standin_cabin_glove_box", "paint", [-8, 0, 0], [ink(C.cream, on(38.9, 20, slab(rrect(13.5, 5.4, 0.5, 4), "x", -0.3, 0.3, { bevel: 0.1 }), 0.12)), ink(C.chrome, on(37.4, 20, lathe([[0.55, 0], [0.5, 0.25], [0, 0.3]], [0, 0, 0], [-1, 0, 0], 18), 0.42)), ink(GOLD, on(39.8, 20, slab([[-2.6, 0.5], [-0.6, 0.2], [0, 0.6], [0.6, 0.2], [2.6, 0.5], [0.7, -0.4], [0, -1.0], [-0.7, -0.4]], "x", -0.1, 0.1), 0.42))], { need: "Width and height of the glove box door.", value: 3 });
  // Below the strip: heater control and ash tray. On top: the speaker grille. Left: the parking brake handle.
  part(s, "standin_cabin_heater_control", "steel", [-5, -4, 0], [ink(C.chrome, on(35.9, -1.2, slab(rrect(6.2, 1.7, 0.4, 3), "x", -0.2, 0.2, { bevel: 0.06 }), 0.5)), ink(0x23343c, ...[0.35, -0.35].map((d) => on(35.9 + d, -1.2, box([0, 0, 0], [0.04, 0.14, 4.8], 0.01), 0.74))), ink(C.cream, on(36.25, -2.4, box([0, 0, 0], [0.5, 0.4, 0.3], 0.1), 0.95), on(35.55, 0.2, box([0, 0, 0], [0.5, 0.4, 0.3], 0.1), 0.95)), ink(C.chrome, on(35.6, 6.2, box([0, 0, 0], [0.5, 1.3, 4.0], 0.15), 0.5))], { need: "Photo of the controls below the radio.", value: 3 });
  part(s, "standin_cabin_speaker_grille", "steel", [0, 10, 0], ink(C.chrome, ...range(-5.2, 5.2, 13).map((z) => box([30.6, 44.75, z], [3.6, 0.22, 0.4], 0.08)), box([32.6, 44.65, 0], [0.4, 0.25, 11.4], 0.08), box([28.6, 44.75, 0], [0.4, 0.25, 11.4], 0.08)));
  part(s, "standin_cabin_parking_brake", "steel", [-5, -6, -4], [ink(C.steel, cyl([33.5, 34.6, -24.4], [26.2, 33.0, -24.4], 0.3, 0.3, 12), box([29.4, 34.2, -24.4], [3, 1.3, 1.4], 0.15)), ink(C.bakelite, beam([[25.9, 32.9, -26.2], [25.5, 32.8, -24.4], [25.9, 32.9, -22.6]], 0.9, 0.7, true))], { sourced: "Pull handle under the panel at the left.", need: "Distance from the steering column.", value: 3 });
}

function controls() {
  const pedal = (z: number, pad: P3) => [ink(C.castDark, pipe([[34.4, 34.4, z], [32.5, 28, z], [29.8, 21.5, z], [28.4, 18.6, z]], 0.32, 24, 8)), ink(C.rubber, turn(box([0, 0, 0], pad, 0.2, 2), "z", deg(28)).translate(28.0, 17.9, z), ...range(-0.9, 0.9, 3).map((d) => turn(box([-0.4, d, 0], [0.15, 0.14, pad[2] * 0.8], 0.04), "z", deg(28)).translate(28.0, 17.9, z)))];
  part(s, "standin_cabin_pedals", "iron", [-6, -6, 0], [...pedal(-18.9, [0.6, 2.7, 3.0]), ...pedal(-13.4, [0.6, 2.7, 3.2]), ink(C.rubber, turn(box([0, 0, 0], [0.45, 8.6, 2.0], 0.2, 2), "z", deg(38)).translate(28.6, 17.2, -9.0))], { sourced: "6.5 in of pedal travel.", need: "Distance between the pedals.", value: 3 });
  part(s, "standin_cabin_dimmer_switch", "steel", [-4, -4, -4], [ink(C.steel, lathe(crisp([[0, 0], [0.8, 0], [0.8, 0.5], [0.4, 0.6], [0.4, 1.3], [0, 1.35]]), [31.6, 15.9, -24.6], [-0.75, 0.66, 0], 20))], { sourced: "On the toe board." });
}

function trim() {
  // Floor covering, following the floor pan with its tunnel.
  const ridge = (x: number) => { const t = [[33, 27.9], [28, 27.9], [20, 24.9], [10, 22.3], [0, 19.9], [-20, 18.7], [-36, 20.6]]; const i = Math.max(1, t.findIndex(([a]) => a <= x)), [a, b] = [t[i - 1], t[i]]; return b[1] + ((a[1] - b[1]) * (x - b[0])) / (a[0] - b[0]); };
  const low = (x: number) => FLOOR + 0.35 + 3.4 * Math.max(0, (x - 28.4) / 3.2) + 2.3 * Math.max(0, (-29 - x) / 7);
  part(s, "standin_cabin_carpet", "cloth", [0, -8, 0], ink(MAT, skin([31.8, 30.4, 29, 28, 25, 20, 14, 7, 0, -10, -20, -29, -33, -36].map((x) => [...range(-30.5, -10, 3), ...range(-9, 9, 12), ...range(10, 30.5, 3)].map((z): P3 => { const k = Math.max(0, Math.min(1, (10.3 - Math.abs(z)) / 5)), e = k * k * (3 - 2 * k); return [x, low(x) + (Math.max(ridge(x) + 0.2, low(x)) - low(x)) * e, z]; })))));

  // Door and quarter trim: cloth above, pleats in the middle, carpet strip below.
  const wall = (x: number, y: number) => Math.min(sideZ(x, 30) - 4.4, glassZ(42) - 0.9) + (y < 30 ? ((30 - y) / 16) * 1.2 : 0);
  const sheet = (x0: number, x1: number, y0: number, y1: number, lift = 0) => skin(range(x0, x1, 6).map((x) => range(y0, y1, 4).map((y): P3 => [x, y, wall(x, y) - lift])));
  const ribs = (x0: number, x1: number, y0: number, y1: number) => { const n = Math.round(Math.abs(x1 - x0) / 1.7), k = n * 4; return skin(range(0, k, k).map((i) => { const x = x0 + ((x1 - x0) * i) / k; return [y0, (y0 + y1) / 2, y1].map((y): P3 => [x, y, wall(x, y) - 0.1 - 0.24 * Math.abs(Math.sin((i / k) * n * Math.PI))]); })); };
  const line = (x0: number, x1: number, y: number, r: number) => pipe(range(x0, x1, 4).map((x): P3 => [x, y, wall(x, y) - 0.2]), r, 12, 6);
  const crank = (x: number, y: number) => { const z = wall(x, y) - 0.4; return [lathe([[0.9, 0], [0.8, 0.5], [0, 0.6]], [x, y, z], [0, 0, -1], 18), beam([[x, y, z - 0.7], [x - 3.4, y - 1.2, z - 1.1]], 0.35, 0.7), cyl([x - 3.4, y - 1.2, z - 0.9], [x - 3.4, y - 1.2, z - 2.3], 0.36, 0.42, 14)]; };
  bothSides(s, "standin_cabin_door_trim", "cloth", [0, 0, 14], [ink(TRIM, sheet(-16.2, 30, 34.2, 41.6)), ink(C.cream, ribs(-16.2, 30, 22, 34.2)), ink(MAT, sheet(-16.2, 30, 13.6, 22)), ink(TRIM, box([3, 30.2, wall(3, 30) - 1.6], [15, 1.7, 3.0], 0.6, 3))], { sourced: "Follows the published shoulder and hip room.", need: "Photo of a door panel.", value: 2 });
  bothSides(s, "standin_cabin_door_hardware", "chrome", [0, 0, 8], ink(C.chrome, line(-16, 30, 34.2, 0.22), line(-16, 30, 22, 0.18), line(-16, 30, 41.8, 0.5), ...crank(13, 35.6), ...crank(22.5, 37.6), ...crank(-7, 36.6)));
  bothSides(s, "standin_cabin_quarter_trim", "cloth", [-6, 0, 14], [ink(TRIM, sheet(-38, -17, 34.2, 41.4)), ink(C.cream, ribs(-38, -17, 25, 34.2)), ink(TRIM, box([-27, 30.2, wall(-27, 30) - 1.2], [15, 1.7, 2.4], 0.5, 3)), ink(C.chrome, line(-38, -17.4, 34.2, 0.22), line(-38, -17.4, 41.6, 0.5), ...crank(-22, 37))]);

  // Headliner just inside the roof, garnish on the windshield posts, visors, mirror and dome lamp.
  const U = range(0.03, 0.97, 18), V = range(-0.97, 0.97, 16);
  part(s, "standin_cabin_headliner", "cloth", [0, 24, 0], [ink(0xe8dfc9, skin(U.map((u) => V.map((t): P3 => { const p = roofAt(u, t); return [p[0], p[1] - 0.9 - 0.4 * (1 - Math.abs(t)), p[2] * 0.985]; })))), ink(C.chrome, ...[0.2, 0.36, 0.52, 0.68, 0.84].map((u) => pipe(V.map((t): P3 => { const p = roofAt(u, t); return [p[0], p[1] - 1.1 - 0.4 * (1 - Math.abs(t)), p[2] * 0.98]; }), 0.13, 32, 5)))]);
  const post = range(0.04, 0.97, 6).map((v): P3 => { const a = windshieldBase(1), b = header(1); return [a[0] + (b[0] - a[0]) * v - 1.3, a[1] + (b[1] - a[1]) * v - 0.2, a[2] + (b[2] - a[2]) * v - 1.2]; });
  part(s, "standin_cabin_garnish", "paint", [0, 14, 0], ink(PAINT, ...[1, -1].map((k) => pipe(post.map(([x, y, z]): P3 => [x, y, z * k]), 0.95, 12, 8)), pipe(range(-0.95, 0.95, 16).map((t): P3 => { const p = header(t); return [p[0] - 1.6, p[1] - 0.6, p[2] * 0.97]; }), 0.95, 32, 8)));
  const visor = (k: number) => turn(slab(rrect(16, 5.6, 1.2, 4), "y", -0.25, 0.5, { bevel: 0.2 }), "y", deg(90)).translate(20.4, 57.1, k * 11.8);
  part(s, "standin_cabin_sun_visors", "cloth", [0, 18, 0], [ink(C.cream, visor(1), visor(-1)), ink(C.chrome, ...[1, -1].map((k) => cyl([23.6, 57.5, k * 4], [23.6, 57.3, k * 19], 0.16, 0.16, 8)))]);
  part(s, "standin_cabin_mirror", "chrome", [-4, 10, 0], [ink(C.chrome, cyl([25.4, 57.6, 0], [23.2, 55.0, 0], 0.22, 0.22, 10), slab(rrect(7.6, 2.2, 0.7, 4, 0, 54.4), "x", 22.5, 0.55, { bevel: 0.15 })), ink(0xdfe6e6, slab(rrect(7.0, 1.7, 0.5, 4, 0, 54.4), "x", 22.44, 0.06))]);
  part(s, "standin_cabin_dome_lamp", "paint", [0, 14, 0], [ink(C.chrome, lathe([[1.9, 0], [1.8, 0.4], [1.5, 0.5]], [-18, 60.5, 0], [0, -1, 0], 26)), ink(C.white, lathe([[1.55, 0.3], [1.2, 0.75], [0, 0.95]], [-18, 60.5, 0], [0, -1, 0], 24))]);
}

export function cabin() { seats(); dash(); controls(); trim(); }
