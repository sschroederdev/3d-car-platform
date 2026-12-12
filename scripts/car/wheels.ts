// Wheels, tires and wheel covers. Sourced: 6.70-15 tire, 15 x 5 rim, five studs on a 4.5 in circle (Ford's 1954 sheet and shop manual supplement p. 151).
import * as THREE from "three";
import { C, bothSides, box, circle, crisp, flip, hex, ink, lathe, turn, type P2, type P3 } from "./kit";
import { TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";

export function wheels() {
  // 6.70-15 tire at its published rolling radius, on a 15 x 5 rim. Whitewalls and full covers are a style choice.
  const R = WHEEL_Y, HW = 3.35, BEAD = 7.5, white = (r: number) => r > BEAD + 1.15 && r < BEAD + 3.35;
  const side: P2[] = [[BEAD, 2.5], [BEAD + 0.5, 2.85], [BEAD + 1.1, 3.0], [BEAD + 1.2, 3.02], [BEAD + 2.6, HW], [BEAD + 3.3, 3.33], [BEAD + 3.4, 3.32], [R - 1.3, 3.0], [R - 0.55, 2.72], [R - 0.2, 2.45], [R - 0.06, 2.1], [R, 1.6]];
  const grooves: P2[] = [1.55, 0.75, 0].flatMap((z): P2[] => (z ? [[R, z + 0.12], [R - 0.28, z + 0.1], [R - 0.28, z - 0.1], [R, z - 0.12]] : [[R, 0.12], [R - 0.28, 0.1]]));
  const half = [...side, ...crisp(grooves)], full = [...half, ...[...half].reverse().map(([r, z]) => [r, -z] as const)];
  const tire = (c: P3) => {
    const g = lathe(full, [0, 0, 0], "z", 60), p = g.getAttribute("position"), b = new THREE.Color(0x1b1b1c), w = new THREE.Color(0xeee9dc), col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) (white(Math.hypot(p.getX(i), p.getY(i))) && p.getZ(i) > 0 ? w : b).toArray(col, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return flip(g).translate(c[0], c[1], c[2]);
  };
  const rim = (c: P3) => [ink(0x2f7f86, lathe([[7.95, 2.75], [7.6, 2.7], [7.45, 2.1], [7.4, 1.6], [6.6, 1.2], [6.6, -0.9], [7.4, -1.6], [7.45, -2.1], [7.6, -2.7], [7.95, -2.75]], c, "z", 44), lathe([[6.6, 0.6], [5.9, 1.2], [5.0, 1.15], [4.2, 0.75], [3.5, 0.55], [3.0, 0.45], [1.5, 0.45], [1.5, 0.6], [3.0, 0.62]], c, "z", 40)),
    ink(C.steel, ...circle(0, 0, 2.25, 5).map(([x, y]) => hex([c[0] + x, c[1] + y, c[2] + 0.5], "z", 0.81, 0.5)))];
  const cover = (c: P3) => ink(C.chrome, lathe([[0, 3.75], [1.0, 3.7], [1.7, 3.45], [1.9, 3.1], [2.1, 3.02], [2.6, 3.05], [3.0, 2.7], [3.4, 2.4], [5.2, 2.75], [6.2, 2.7], [6.6, 2.5], [7.2, 2.75], [7.75, 2.7], [7.8, 2.4], [7.6, 2.2]], c, "z", 48),
    ...Array.from({ length: 24 }, (_, i) => turn(box([4.6, 0, 2.66], [2.2, 0.16, 0.12], 0.05), "z", (i / 24) * Math.PI * 2).translate(c[0], c[1], c[2])));
  for (const [end, x, track] of [["front", XF, TRACK_F], ["rear", XR, TRACK_R]] as const) {
    const c: P3 = [x, WHEEL_Y, track / 2];
    bothSides("suspension", `standin_tire_${end}`, "rubber", [0, 0, 46], tire(c), { sourced: "6.70-15 tire at the radius that gives 753 turns per mile." });
    bothSides("suspension", `standin_wheel_${end}`, "paint", [0, 0, 56], rim(c), { sourced: "15 x 5 in rim, five studs on a 4.5 in circle." });
    bothSides("suspension", `standin_wheel_cover_${end}`, "chrome", [0, 0, 66], cover(c));
  }
}
