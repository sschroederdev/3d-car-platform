// Stand-in hardtop body for gen-standin.ts, lofted from a few curves. Inches: +X forward, +Y up, +Z right, ground at y = 0.
// Only the overall dimensions passed in are sourced. Every curve below is shaped by eye and is not traced from a car, drawing or model.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Finish = "paint" | "roof" | "chrome" | "glass" | "dark" | "seat" | "lamp";
export interface BodyPiece { name: string; finish: Finish; geometry: THREE.BufferGeometry }
type P2 = [number, number];

/** Smooth curve y(x) through points sorted by x (cubic Hermite, finite-difference slopes). */
function curve(pts: P2[]) {
  const slope = (i: number) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  return (x: number) => {
    const i = Math.max(0, Math.min(pts.length - 2, pts.findIndex((p) => p[0] > x) - 1));
    if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], h = x1 - x0, t = Math.max(0, (x - x0) / h);
    return y0 * (2 * t ** 3 - 3 * t ** 2 + 1) + h * slope(i) * (t ** 3 - 2 * t ** 2 + t)
      + y1 * (-2 * t ** 3 + 3 * t ** 2) + h * slope(i + 1) * (t ** 3 - t ** 2);
  };
}

type Grid = THREE.Vector3[][];
/** Split one grid into pieces by quad. Normals come from the whole grid, so the seams between pieces stay smooth. */
function splitGrid(grid: Grid, pick: (center: THREE.Vector3, row: number, col: number) => string | null) {
  const cols = grid[0].length;
  const full = new THREE.BufferGeometry().setFromPoints(grid.flat());
  const quads: { key: string | null; idx: number[] }[] = [];
  for (let r = 0; r < grid.length - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const a = r * cols + c, b = a + 1, d = a + cols, e = d + 1;
    const center = grid[r][c].clone().add(grid[r][c + 1]).add(grid[r + 1][c]).add(grid[r + 1][c + 1]).multiplyScalar(0.25);
    quads.push({ key: pick(center, r, c), idx: [a, b, d, b, e, d] });
  }
  full.setIndex(quads.flatMap((q) => q.idx));
  full.computeVertexNormals();
  const pos = full.getAttribute("position"), nor = full.getAttribute("normal");
  const out: Record<string, THREE.BufferGeometry> = {};
  for (const key of new Set(quads.map((q) => q.key))) {
    if (key === null) continue;
    const map = new Map<number, number>(), p: number[] = [], n: number[] = [];
    const index = quads.filter((q) => q.key === key).flatMap((q) => q.idx).map((i) => {
      if (!map.has(i)) {
        map.set(i, map.size);
        p.push(pos.getX(i), pos.getY(i), pos.getZ(i));
        n.push(nor.getX(i), nor.getY(i), nor.getZ(i));
      }
      return map.get(i)!;
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    g.setIndex(index);
    out[key] = g;
  }
  return out;
}

const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => {
  const h = g.index ? g : g.clone().setIndex([...Array(g.getAttribute("position").count).keys()]);
  h.deleteAttribute("uv");
  return h;
}));
const tube = (pts: THREE.Vector3[], r: number, squash = 1) => {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, r, 8);
  if (squash === 1) return g;
  const y = pts[0].y;
  return g.translate(0, -y, 0).scale(1, squash, 1).translate(0, y, 0);
};
const ball = (x: number, y: number, z: number, r: number, sx = 1) => new THREE.SphereGeometry(r, 24, 16).scale(sx, 1, 1).translate(x, y, z);
const disc = (x: number, y: number, z: number, r: number, len: number) => new THREE.CylinderGeometry(r, r, len, 32).rotateZ(Math.PI / 2).translate(x, y, z);
const block = (x: number, y: number, z: number, lx: number, ly: number, lz: number) => new THREE.BoxGeometry(lx, ly, lz).translate(x, y, z);

export function buildBody(d: { xFront: number; xRear: number; axleF: number; axleR: number; wheelY: number; width: number; height: number }): BodyPiece[] {
  const x0 = d.xRear + 5, x1 = d.xFront - 7; // bumpers and grille fill the last inches of the sourced length
  const half = d.width / 2 - 0.5; // side trim fills the rest of the sourced width
  const crown = curve([[x0, 36.5], [-95, 38.8], [-80, 41], [-66, 42], [-30, 42], [30, 43], [55, 41.8], [72, 39.4], [x1, 35.6]]);
  const shoulder = curve([[x0, 37], [-90, 38.8], [-70, 39.6], [-40, 40], [0, 40], [30, 39.8], [60, 39], [78, 38], [x1, 36.8]]);
  const plan = curve([[x0, 0.92], [-85, 0.972], [-50, 1], [0, 1], [40, 0.995], [70, 0.98], [x1, 0.94]]);
  const sill = curve([[x0, 15], [-75, 12], [-40, 10.5], [40, 10.5], [75, 12], [x1, 14]]);
  const arches = [{ x: d.axleF, rx: 15.6, ry: 15.2 }, { x: d.axleR, rx: 15.6, ry: 11.5 }];
  const edge = (x: number) => Math.max(sill(x), ...arches.map((a) => {
    const u = (x - a.x) / a.rx;
    return Math.abs(u) < 1 ? d.wheelY + a.ry * Math.sqrt(1 - u * u) : 0;
  }));
  // Round the last few inches at each end instead of stopping dead.
  const inset = (x: number) => Math.max(0, ...[(x - (x1 - 6)) / 6, (x0 + 6 - x) / 6].map((e) => (e > 0 ? 3 * (1 - Math.sqrt(Math.max(0, 1 - e * e))) : 0)));
  const sideZ = (x: number, y: number) => half * plan(x) * (1 - 0.06 * ((y - 27) / 14) ** 2) - inset(x);

  const SIDE = 14, ROUND = 6, TOP = 14;
  const topEdge = (x: number) => sideZ(x, shoulder(x) - 2.5) - 3;
  const topY = (x: number, z: number) => {
    const t = 1 - Math.min(1, Math.abs(z) / topEdge(x));
    return shoulder(x) - inset(x) * 0.5 + (crown(x) - shoulder(x)) * t * t * (3 - 2 * t);
  };
  const section = (x: number) => {
    const yb = edge(x), yt = shoulder(x) - 2.5, zt = sideZ(x, yt), ys = topY(x, topEdge(x));
    const pts: P2[] = [];
    for (let i = 0; i <= SIDE; i++) { const y = yb + ((yt - yb) * i) / SIDE; pts.push([sideZ(x, y), y]); }
    for (let i = 1; i <= ROUND; i++) { const a = (i / ROUND) * (Math.PI / 2); pts.push([zt - 3 * (1 - Math.cos(a)), yt + (ys - yt) * Math.sin(a)]); }
    for (let i = 1; i <= TOP; i++) { const z = topEdge(x) * (1 - i / TOP); pts.push([z, topY(x, z)]); }
    return [...pts.map(([z, y]) => new THREE.Vector3(x, y, z)), ...pts.slice(0, -1).reverse().map(([z, y]) => new THREE.Vector3(x, y, -z))];
  };

  // Greenhouse outlines as (x, z) from front center to rear center, at the belt and at the roof rail.
  const ring = (pts: P2[], y: (x: number, z: number) => number) => new THREE.CatmullRomCurve3(
    [...pts, ...pts.slice(1, -1).reverse().map(([x, z]): P2 => [x, -z])].map(([x, z]) => new THREE.Vector3(x, y(x, z), z)), true, "catmullrom", 0.5);
  const beltPts: P2[] = [[31, 0], [30, 12], [27, 21.5], [22, 27.5], [14, 29.8], [0, 30.6], [-18, 30.6], [-38, 30], [-50, 28.4], [-59, 23.5], [-65, 13], [-67, 0]];
  const railPts: P2[] = [[9, 0], [8.4, 10], [6.5, 18.5], [3, 23.4], [-3, 25.6], [-12, 26.2], [-22, 26.2], [-32, 25.6], [-39, 23.6], [-44, 19], [-48, 10.5], [-49, 0]];
  const N = 22, belt = ring(beltPts, (x, z) => topY(x, z) - 0.2), rail = ring(railPts, (x) => 58 - ((x + 18) / 31) ** 2 * 1.6);
  const outline = belt.getPoints(120).map((p) => new THREE.Vector2(p.x, p.z));
  const insideBelt = (x: number, z: number) => {
    // Slightly smaller than the belt line, so the cut edge hides under the glass.
    const px = (x + 18) * 1.05 - 18, pz = z * 1.05;
    let inside = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const a = outline[i], b = outline[j];
      if ((a.y > pz) !== (b.y > pz) && px < ((b.x - a.x) * (pz - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  };

  const HOOD = [32.5, 81], DECK = [x0 + 2.5, -69.5], DOOR = [-24, 25];
  const xs = new Set<number>([...HOOD, ...DECK, ...DOOR]);
  for (let i = 0; i <= 100; i++) xs.add(x0 + ((x1 - x0) * i) / 100);
  for (let i = 0; i <= 8; i++) { xs.add(x1 - 6 + 6 * Math.sin((i / 8) * (Math.PI / 2))); xs.add(x0 + 6 - 6 * Math.sin((i / 8) * (Math.PI / 2))); }
  for (const a of arches) for (let i = 0; i <= 24; i++) xs.add(a.x + a.rx * Math.cos((i / 24) * Math.PI));
  for (const a of arches) { xs.add(a.x + a.rx + 0.02); xs.add(a.x - a.rx - 0.02); }
  const stations = [...xs].sort((a, b) => a - b).filter((x, i, all) => !i || x - all[i - 1] > 0.01);
  const grid = stations.map(section), last = grid[0].length - 1;
  const within = (x: number, [a, b]: number[]) => x > a && x < b;
  const lower = splitGrid(grid, (c, _r, col) => {
    const j = Math.min(col, last - 1 - col); // same index on both sides
    const top = j - SIDE - ROUND;
    if (top >= 0 && insideBelt(c.x, c.z)) return null;
    if (top >= 3 && within(c.x, HOOD)) return "hood";
    if (top >= 3 && within(c.x, DECK)) return "decklid";
    if (j >= 1 && top < 0 && within(c.x, DOOR)) return c.z < 0 ? "door_lh" : "door_rh";
    return "shell";
  });

  /** Close an end: rings from the end section in to a point, bulging outward. */
  const cap = (x: number, out: number) => {
    const s = section(x), mid = new THREE.Vector3(x, edge(x), 0), rings: Grid = [];
    for (let i = 0; i <= 10; i++) {
      const r = 1 - i / 10;
      rings.push(s.map((p) => new THREE.Vector3(x + out * (1 - r ** 4), mid.y + (p.y - mid.y) * r, p.z * r)));
    }
    if (out > 0) rings.reverse();
    return splitGrid(rings, () => "cap").cap;
  };

  // Greenhouse: pillars and headers are painted, the rest is glass. A hardtop has no center pillar.
  const A = [2.75, 3.3], C = [7.5, 9.2], steps = 220, rows = 12;
  const at = (i: number, t: number) => {
    const p = belt.getPoint(i / N).lerp(rail.getPoint(i / N), t), bow = Math.sin(Math.PI * t) * 1.3;
    return p.add(new THREE.Vector3(p.x + 18, 0, p.z * 1.6).normalize().multiplyScalar(bow));
  };
  const marks = [...A, ...C].flatMap((i) => [i, N - i]);
  const around = [...new Set([...marks, ...Array.from({ length: steps + 1 }, (_, i) => (i / steps) * N)])].sort((a, b) => a - b);
  const house = splitGrid(Array.from({ length: rows + 1 }, (_, r) => around.map((i) => at(i % N, r / rows))), (_c, r, c) => {
    const i = (around[c] + around[c + 1]) / 2, m = Math.min(i, N - i);
    return r === rows - 1 || (m > A[0] && m < A[1]) || (m > C[0] && m < C[1]) ? "frame" : "glass";
  });
  const roofGrid: Grid = Array.from({ length: 15 }, (_, k) => {
    const r = Math.cos((k / 14) * (Math.PI / 2));
    return around.map((i) => {
      const p = rail.getPoint((i % N) / N);
      return new THREE.Vector3(-19 + (p.x + 19) * r, p.y + (d.height - p.y) * (1 - r ** 2.4) ** 0.75, p.z * r);
    });
  });
  const roof = splitGrid(roofGrid, () => "roof").roof;

  // Chrome and shut lines follow the surfaces above.
  const run = (from: number, to: number, n: number) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
  const post = (i: number) => run(0, 0.92, 8).map((t) => at(i, t));
  const ringTube = (t: number, r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(run(0, N - 0.2, 110).map((i) => at(i, t)), true), 220, r, 6);
  const sides = [-1, 1];
  const chrome: THREE.BufferGeometry[] = [
    ringTube(0, 0.45), ringTube(0.92, 0.25),
    ...[A[0], A[1], C[0], C[1], 4.1].flatMap((i) => [post(i), post(N - i)]).map((p) => tube(p, 0.22)),
    ...[6.35].flatMap((i) => [post(i), post(N - i)]).map((p) => tube(p, 0.3)),
    // Side strip and rocker strip
    ...sides.flatMap((s) => [
      tube(run(x0 + 4, x1 - 4, 60).map((x) => new THREE.Vector3(x, 31.2, s * (sideZ(x, 31.2) + 0.1))), 0.42),
      tube(run(d.axleR + 17, d.axleF - 17, 24).map((x) => new THREE.Vector3(x, 11.6, s * (sideZ(x, 11.6) + 0.1))), 0.5),
      block(-18.5, 34.6, s * (sideZ(-18.5, 34.6) + 0.3), 5, 0.8, 0.8),
      new THREE.TorusGeometry(4.1, 0.6, 10, 36).rotateY(Math.PI / 2).translate(x1 + 2.2, 31.2, s * 27.4),
      new THREE.TorusGeometry(3, 0.5, 10, 32).rotateY(Math.PI / 2).translate(x0 - 2.6, 31.5, s * 29),
    ]),
    tube(run(38, 78, 12).map((x) => new THREE.Vector3(x, topY(x, 0) + 0.15, 0)), 0.4),
    ball(77, topY(77, 0) + 1.2, 0, 1.1, 4),
  ];
  // Grille: one full-width bar with a center bullet and a round lamp near each end (see the 1954 row in research/3d-pipeline.md).
  const gx = x1 + 3.2;
  chrome.push(
    tube(run(-29, 29, 12).map((z) => new THREE.Vector3(gx + 0.8 - (z / 29) ** 4 * 1.6, 22.5, z)), 1.1),
    tube(run(-29, 29, 12).map((z) => new THREE.Vector3(gx - 0.4 - (z / 29) ** 4 * 1.2, 27, z)), 0.55),
    ball(gx + 1, 22.5, 0, 3.6, 0.75),
    ...sides.map((s) => new THREE.TorusGeometry(2.4, 0.45, 10, 28).rotateY(Math.PI / 2).translate(gx + 0.6, 22.5, s * 24)),
  );
  const bumper = (x: number, dir: number) => [
    tube(run(-half + 1, half - 1, 24).map((z) => new THREE.Vector3(x - dir * (1.7 + 7.5 * Math.abs(z / half) ** 5), 16, z)), 1.7, 1.7),
    ...sides.map((s) => block(x - dir * 1.9, 17, s * 13, 3.4, 8, 2.4)),
  ];

  const line = (pts: THREE.Vector3[]) => tube(pts, 0.14);
  const row = (x: number) => section(x);
  const onCol = (from: number, to: number, col: number) => stations.filter((x) => x >= from && x <= to).map((x) => row(x)[col]);
  const topCol = SIDE + ROUND + 3;
  const shut = [
    ...[HOOD, DECK].flatMap(([a, b]) => [
      line(onCol(a, b, topCol)), line(onCol(a, b, last - topCol)),
      line(row(a).slice(topCol, last - topCol + 1)), line(row(b).slice(topCol, last - topCol + 1)),
    ]),
    ...DOOR.flatMap((x) => [line(row(x).slice(1, SIDE + ROUND + 1)), line(row(x).slice(last - SIDE - ROUND, last))]),
    line(onCol(DOOR[0], DOOR[1], 1)), line(onCol(DOOR[0], DOOR[1], last - 1)),
  ];
  const openings = [
    tube(run(-27, 27, 12).map((z) => new THREE.Vector3(x1 + 0.6 - (z / 27) ** 4 * 1.2, 23, z)), 3, 1.45),
    block(-14, 11.2, 0, 84, 0.8, 64), // floor
    block(29.4, 24.5, 0, 0.6, 26, 60), // firewall
    // Wheel housings: an arch over each tire and a wall behind it
    ...arches.flatMap((a) => sides.flatMap((s) => [
      new THREE.CylinderGeometry(1, 1, 15, 32, 1, true, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2).scale(a.rx + 0.4, a.ry + 0.4, 1).translate(a.x, d.wheelY, s * 27.2),
      new THREE.CircleGeometry(1, 32, 0, Math.PI).scale(a.rx + 0.4, a.ry + 0.4, 1).translate(a.x, d.wheelY, s * 19.8),
    ])),
  ];
  const bench = (x: number) => [block(x, 22, 0, 20, 7, 50), block(x - 11, 33, 0, 5, 19, 50)];

  return [
    { name: "standin_body_shell", finish: "paint", geometry: merge([lower.shell, cap(x1, 3), cap(x0, -3), house.frame]) },
    { name: "standin_body_hood", finish: "paint", geometry: lower.hood },
    { name: "standin_body_decklid", finish: "paint", geometry: lower.decklid },
    { name: "standin_body_door_lh", finish: "paint", geometry: lower.door_lh },
    { name: "standin_body_door_rh", finish: "paint", geometry: lower.door_rh },
    { name: "standin_body_roof", finish: "roof", geometry: roof },
    { name: "standin_body_glass", finish: "glass", geometry: house.glass },
    { name: "standin_body_trim", finish: "chrome", geometry: merge(chrome) },
    { name: "standin_body_bumper_front", finish: "chrome", geometry: merge(bumper(d.xFront, 1)) },
    { name: "standin_body_bumper_rear", finish: "chrome", geometry: merge(bumper(d.xRear, -1)) },
    { name: "standin_body_underbody", finish: "dark", geometry: merge([...shut, ...openings]) },
    { name: "standin_body_seats", finish: "seat", geometry: merge([...bench(-8), ...bench(-44)]) },
    { name: "standin_body_headlamps", finish: "lamp", geometry: merge(sides.flatMap((s) => [ball(x1 + 1.6, 31.2, s * 27.4, 3.9, 0.45), ball(gx + 0.4, 22.5, s * 24, 2.2, 0.5)])) },
  ];
}

/** Tail lamp lens, placed to match the chrome ring on the body trim. */
export const tailLamp = (xRear: number, side: number) => merge([disc(xRear + 3, 31.5, side * 29, 2.8, 2), ball(xRear + 2, 31.5, side * 29, 2.8, 0.45)]);
