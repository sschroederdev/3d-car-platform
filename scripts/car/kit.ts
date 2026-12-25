// Shared shape builders for the car model. Everything is in inches; gen-standin.ts scales to meters on export.
// Axes: +X forward, +Y up, +Z to the car's right. Origin on the ground at mid-wheelbase.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type P3 = readonly [number, number, number];
export type P2 = readonly [number, number];
export type Geo = THREE.BufferGeometry;
export type Axis = "x" | "y" | "z";

export const v3 = (p: P3) => new THREE.Vector3(...p);
const AXES: Record<Axis, P3> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const UP = new THREE.Vector3(0, 1, 0);

// ---- finishes: one material per finish, named after it; the color comes from the vertices ----
// The car is shown freshly restored: new paint under a clear coat, new chrome, clean rubber and cloth.
// Which surface gets which finish: the call that makes a part names the main one, finishes.ts sorts out the rest by color.
// The viewer adds fine surface detail (casting grain, weave, pile) by material name, from src/three/detail.ts.
export const FINISH = {
  // paint
  paint: { metalness: 0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 }, // outside of the body, and the wheels
  interior: { metalness: 0, roughness: 0.3 }, // painted metal in the cabin, no clear coat
  enamel: { metalness: 0, roughness: 0.28 }, // glossy paint on small parts: air cleaner, oil pan, generator, rocker covers
  chassis: { metalness: 0, roughness: 0.5 }, // satin paint on the frame, axle, suspension arms and the body's inner sheet metal
  engine: { metalness: 0, roughness: 0.36 }, // paint over a rough casting: block, heads, intake manifold
  // bare metal
  iron: { metalness: 0.55, roughness: 0.6 }, // castings: drums, exhaust manifold, gearbox
  sheet: { metalness: 0.6, roughness: 0.5 }, // dull sheet steel: gas tank, muffler, exhaust pipes
  steel: { metalness: 0.75, roughness: 0.32 }, // machined and plated
  aluminum: { metalness: 0.7, roughness: 0.46 }, // and die-cast zinc, as on the carburetor
  chrome: { metalness: 1, roughness: 0.05 },
  // glass and plastic
  glass: { metalness: 0, roughness: 0.02, ior: 1.52, transparent: true, opacity: 0.32 },
  lens: { metalness: 0, roughness: 0.06, ior: 1.52 }, // colored lamp lenses, drawn solid
  plastic: { metalness: 0, roughness: 0.22 }, // steering wheel, knobs, switch bodies, battery case, distributor cap, porcelain
  dial: { metalness: 0, roughness: 0.75, specularIntensity: 0.5 }, // printed instrument faces
  // rubber and soft trim
  tire: { metalness: 0, roughness: 0.92, specularIntensity: 0.4 },
  rubber: { metalness: 0, roughness: 0.75, specularIntensity: 0.5 }, // seals, hoses, bushings, mats
  vinyl: { metalness: 0, roughness: 0.5 },
  cloth: { metalness: 0, roughness: 0.85, sheen: 1, sheenRoughness: 0.6, sheenColor: 0x3a3a3a },
  headliner: { metalness: 0, roughness: 0.95, sheen: 1, sheenRoughness: 0.8, sheenColor: 0x1c1c1c }, // and the sun visors and package shelf
  carpet: { metalness: 0, roughness: 0.95, sheen: 1, sheenRoughness: 0.8, sheenColor: 0x4a4a4a },
  felt: { metalness: 0, roughness: 1, specularIntensity: 0.3 }, // glass channels, hood lace, filter paper, cork and fiber gaskets
  lining: { metalness: 0, roughness: 0.9, specularIntensity: 0.5 }, // brake shoes
} satisfies Record<string, THREE.MeshPhysicalMaterialParameters>;
export type Finish = keyof typeof FINISH;

export const C = {
  cast: 0x77797b, castDark: 0x4b4d50, steel: 0xa9adb1, bright: 0xd2d5d8, alu: 0xb9bcbe, black: 0x1c1c1e, rubber: 0x232325,
  brass: 0xb8963f, copper: 0xa8643a, block: 0xc08a2c, cover: 0xb02a22, gasket: 0x8a7a5c, red: 0xa81414, chrome: 0xe4e6e8,
  frame: 0x2a2a2c, glass: 0xbcd0d0, lining: 0x6b5b48, bakelite: 0x2a2420, cream: 0xeadfc6, teal: 0x2f7f86, yellow: 0xd9b13a, white: 0xf2efe6,
};

// ---- primitives ----
/** Rounded box: center, size, corner radius. */
export const box = (c: P3, s: P3, r = Math.min(...s) * 0.12, seg = 1): Geo =>
  new RoundedBoxGeometry(s[0], s[1], s[2], seg, Math.min(r, Math.min(...s) / 2 - 1e-4)).translate(c[0], c[1], c[2]);

/** Box with sharp edges, for shapes repeated many times. */
export const plain = (c: P3, s: P3): Geo => new THREE.BoxGeometry(...s).translate(c[0], c[1], c[2]);

const aim = (g: Geo, from: P3, dir: THREE.Vector3) =>
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.clone().normalize())).translate(from[0], from[1], from[2]);

/** Solid of revolution: profile as [radius, distance along the axis] from `at` along `dir`. */
export const lathe = (profile: readonly P2[], at: P3, dir: Axis | P3, seg = 24, from = 0, sweep = Math.PI * 2): Geo =>
  aim(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), seg, from, sweep), at, v3(typeof dir === "string" ? AXES[dir] : dir));

/** Profile with each corner doubled, so a revolved shape keeps crisp edges. */
export const crisp = (p: readonly P2[]): P2[] => p.flatMap((q, i) => (i === 0 || i === p.length - 1 ? [q] : [q, q]));

/** Capped cylinder (or cone) between two points. */
export function cyl(a: P3, b: P3, r: number, r2 = r, seg = 20): Geo {
  const d = v3(b).sub(v3(a)), len = d.length();
  return aim(new THREE.CylinderGeometry(r2, r, len, seg).translate(0, len / 2, 0), a, d);
}
/** Cylinder centered on a point along an axis. */
export const rod = (c: P3, axis: Axis, r: number, len: number, seg = 20): Geo => {
  const h = AXES[axis].map((a) => (a * len) / 2);
  return cyl([c[0] - h[0], c[1] - h[1], c[2] - h[2]], [c[0] + h[0], c[1] + h[1], c[2] + h[2]], r, r, seg);
};
/** Flat ring or tube wall with square edges. */
export const ring = (c: P3, axis: Axis | P3, rIn: number, rOut: number, w: number, seg = 28): Geo => {
  const p: P2[] = [[rIn, -w / 2], [rOut, -w / 2], [rOut, -w / 2], [rOut, w / 2], [rOut, w / 2], [rIn, w / 2], [rIn, w / 2], [rIn, -w / 2]];
  return lathe(p, c, axis, seg);
};
export const ball = (c: P3, r: number, s: P3 = [1, 1, 1], seg = 16): Geo =>
  new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(s[0], s[1], s[2]).translate(c[0], c[1], c[2]);

/** Round bar through points, smoothly curved. */
export function pipe(points: readonly P3[], r: number, seg = points.length * 6, radial = 10, caps = true, tension = 0.5): Geo {
  const curve = points.length === 2 ? new THREE.LineCurve3(v3(points[0]), v3(points[1])) : new THREE.CatmullRomCurve3(points.map(v3), false, "centripetal", tension);
  const g: Geo[] = [new THREE.TubeGeometry(curve, seg, r, radial)];
  if (caps) for (const t of [0, 1]) g.push(aim(new THREE.CircleGeometry(r, radial).rotateX(-Math.PI / 2), curve.getPoint(t).toArray() as unknown as P3, curve.getTangent(t).multiplyScalar(t ? 1 : -1)));
  return fuse(g);
}
/** Coil spring between two points. */
export function spring(a: P3, b: P3, R: number, r: number, turns: number, perTurn = 14, radial = 6): Geo {
  const d = v3(b).sub(v3(a)), len = d.length(), n = Math.round(turns * perTurn);
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / perTurn) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(t) * R, (i / n) * len, Math.sin(t) * R);
  });
  return aim(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, radial), a, d);
}
/** Hex head or nut: base center, axis direction, size across flats, height. */
export const hex = (at: P3, dir: Axis | P3, af: number, h: number): Geo => flat(lathe(crisp([[0, 0], [af / 1.732, 0], [af / 1.732, h], [0, h]]), at, dir, 6));

const toShape = (pts: readonly P2[]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
export const circle = (x: number, y: number, r: number, n = 20): P2[] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)] as const);
export const arc = (x: number, y: number, r: number, a0: number, a1: number, n = 12): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n; return [x + r * Math.cos(t), y + r * Math.sin(t)] as const; });
/** Rounded rectangle outline, centered. */
export const rrect = (w: number, h: number, r: number, n = 4, x = 0, y = 0): P2[] => [
  ...arc(x + w / 2 - r, y + h / 2 - r, r, 0, Math.PI / 2, n), ...arc(x - w / 2 + r, y + h / 2 - r, r, Math.PI / 2, Math.PI, n),
  ...arc(x - w / 2 + r, y - h / 2 + r, r, Math.PI, Math.PI * 1.5, n), ...arc(x + w / 2 - r, y - h / 2 + r, r, Math.PI * 1.5, Math.PI * 2, n),
];

/**
 * Flat outline pushed along an axis, starting at `at` on that axis. Outline coordinates:
 * axis x -> (z, y), axis y -> (x, z), axis z -> (x, y).
 */
export function slab(outline: readonly P2[], axis: Axis, at: number, depth: number, o: { holes?: readonly (readonly P2[])[]; bevel?: number; seg?: number } = {}): Geo {
  const s = toShape(outline);
  for (const h of o.holes ?? []) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const b = o.bevel ?? 0;
  let g: Geo = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: o.seg ?? 2, curveSegments: 12 });
  g.translate(0, 0, b);
  if (axis === "x") g = flip(g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1)));
  if (axis === "y") g = flip(g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1)));
  const i = axis === "x" ? 0 : axis === "y" ? 1 : 2, t = [0, 0, 0];
  t[i] = at;
  g.translate(t[0], t[1], t[2]);
  return soft(g);
}
/** Toothed wheel: pitch radius, tooth count, tooth height, optional bore. */
export function gear(c: P3, axis: Axis, r: number, teeth: number, w: number, h: number, bore = 0): Geo {
  const p: P2[] = [];
  for (let i = 0; i < teeth; i++) for (const [f, rr] of [[0, r - h / 2], [0.28, r + h / 2], [0.5, r + h / 2], [0.78, r - h / 2]] as const) {
    const a = ((i + f) / teeth) * Math.PI * 2;
    p.push([rr * Math.cos(a), rr * Math.sin(a)]);
  }
  const g = slab(p, axis, -w / 2, w, bore ? { holes: [circle(0, 0, bore, 24)] } : {});
  return g.translate(c[0], c[1], c[2]);
}

/** Smooth surface through rows of points. */
export function skin(rows: readonly (readonly P3[])[], closeRows = false): Geo {
  const n = rows[0].length, pos = rows.flatMap((r) => r.flatMap((p) => [...p])), idx: number[] = [];
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (closeRows ? n : n - 1); j++) {
    const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Curve through points, leaving each end in a given direction and bowed until the centerline has the wanted length. */
export function hose(from: P3, to: P3, dirA: P3, dirB: P3, length: number): P3[] {
  const a = v3(from), b = v3(to);
  const at = (k: number) => [a, a.clone().addScaledVector(v3(dirA).normalize(), k), b.clone().addScaledVector(v3(dirB).normalize(), k), b];
  let lo = 0.1, hi = length;
  for (let i = 0; i < 30; i++) { const k = (lo + hi) / 2; const [p, q, r, s] = at(k); if (new THREE.CubicBezierCurve3(p, q, r, s).getLength() < length) lo = k; else hi = k; }
  const [p, q, r, s] = at(lo);
  return new THREE.CubicBezierCurve3(p, q, r, s).getPoints(12).map((v) => v.toArray() as unknown as P3);
}

/** Square tube along a path: width sideways, height upright. */
export function beam(path: readonly P3[], w: number, h: number, round = false): Geo {
  const pts = round ? new THREE.CatmullRomCurve3(path.map(v3), false, "centripetal").getPoints(path.length * 4) : path.map(v3);
  const rows = pts.map((p, i) => {
    const d = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize();
    const side = new THREE.Vector3().crossVectors(d, UP).normalize(), up = new THREE.Vector3().crossVectors(side, d).normalize();
    return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => p.clone().addScaledVector(side, (a * w) / 2).addScaledVector(up, (b * h) / 2).toArray() as unknown as P3);
  });
  const cap = (r: P3[]) => skin([[r[0], r[1]], [r[3], r[2]]]);
  return soft(fuse([skin(rows, true), cap(rows[0]), cap(rows[rows.length - 1])]));
}

// ---- editing ----
/** Reverse the triangles and normals: needed after mirroring. */
export function flip(g: Geo): Geo {
  if (g.index) { const a = g.index.array as Uint16Array; for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
  else for (const k of Object.keys(g.attributes)) {
    const at = g.getAttribute(k) as THREE.BufferAttribute, s = at.itemSize, a = at.array;
    for (let i = 0; i < at.count; i += 3) for (let j = 0; j < s; j++) [a[i * s + j], a[(i + 1) * s + j]] = [a[(i + 1) * s + j], a[i * s + j]];
  }
  g.computeVertexNormals();
  return g;
}
/** Left-right twin of a shape. */
export const mirror = (g: Geo): Geo => {
  const m = g.clone().scale(1, 1, -1), n = m.getAttribute("normal").clone();
  flip(m);
  m.setAttribute("normal", n);
  return m;
};
const flat = (g: Geo): Geo => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
/** Smooth normals except across sharp corners. */
export function soft(g: Geo): Geo {
  const n = g.index ? g.toNonIndexed() : g, p = n.getAttribute("position"), face: THREE.Vector3[] = [], at = new Map<string, THREE.Vector3[]>();
  const q = (i: number) => new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)), key = (i: number) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i += 3) {
    const a = q(i), f = q(i + 1).sub(a).cross(q(i + 2).sub(a)); // length is the area, so big faces weigh more
    face.push(f);
    for (let j = 0; j < 3; j++) { const k = key(i + j); at.set(k, [...(at.get(k) ?? []), f]); }
  }
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const mine = face[Math.floor(i / 3)], u = mine.clone().normalize(), s = new THREE.Vector3();
    for (const f of at.get(key(i))!) if (f.clone().normalize().dot(u) > 0.6) s.add(f);
    s.normalize().toArray(out, i * 3);
  }
  n.setAttribute("normal", new THREE.BufferAttribute(out, 3));
  return n;
}
export const move = (g: Geo, p: P3) => g.translate(p[0], p[1], p[2]);
/** Turn about an axis through a point. */
export const turn = (g: Geo, axis: Axis | P3, angle: number, p: P3 = [0, 0, 0]) =>
  g.translate(-p[0], -p[1], -p[2]).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(v3(typeof axis === "string" ? AXES[axis] : axis).normalize(), angle)).translate(p[0], p[1], p[2]);
export const deg = (d: number) => (d * Math.PI) / 180;

/** One geometry from many, keeping only what the export needs. */
export function fuse(gs: Geo[]): Geo {
  const color = gs.some((g) => g.getAttribute("color"));
  return mergeGeometries(gs.map((g) => {
    const n = new THREE.BufferGeometry(), count = g.getAttribute("position").count;
    n.setAttribute("position", g.getAttribute("position"));
    n.setAttribute("normal", g.getAttribute("normal"));
    if (color) n.setAttribute("color", g.getAttribute("color") ?? new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
    n.setIndex(g.index ?? [...Array(count).keys()]);
    return n;
  }));
}
/** Color a set of shapes and fuse them. */
export function ink(color: number, ...gs: Geo[]): Geo {
  const g = fuse(gs), c = new THREE.Color(color), n = g.getAttribute("position").count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(a, 3));
  return g;
}

/** A part built in SolidCraft (scripts/car/solidcraft/) or Blender (scripts/car/blender/), in inches and in the frame it was designed in. Reads the
 * plain GLB that `npm run gen:solids` or `npm run gen:rear` writes. For a SolidCraft part the second argument may instead be `keep`, which picks
 * bodies by their name in the design, so one drawing can be shared out to several parts (an arm and its nut). */
export function solid(name: string, where: "solidcraft" | "blender" | ((body: string) => boolean) = "solidcraft"): Geo {
  return fuse(solidBodies(name, where));
}
/** The bodies of `solid` unfused: an empty list where `keep` picks none. */
export function solidBodies(name: string, where: "solidcraft" | "blender" | ((body: string) => boolean) = "solidcraft"): Geo[] {
  const dir = typeof where === "string" ? where : "solidcraft", keep = typeof where === "function" ? where : () => true;
  const b = readFileSync(new URL(`./${dir}/${name}.glb`, import.meta.url)), end = 20 + b.readUInt32LE(12), j = JSON.parse(b.toString("utf8", 20, end));
  const read = (i: number) => {
    const a = j.accessors[i], v = j.bufferViews[a.bufferView], n = a.count * ({ SCALAR: 1, VEC3: 3 } as Record<string, number>)[a.type], from = end + 8 + (v.byteOffset ?? 0) + (a.byteOffset ?? 0);
    const bytes = b.buffer.slice(b.byteOffset + from, b.byteOffset + from + n * (a.componentType === 5123 ? 2 : 4));
    return a.componentType === 5126 ? new Float32Array(bytes) : a.componentType === 5123 ? new Uint16Array(bytes) : new Uint32Array(bytes);
  };
  type Node = { name?: string; mesh?: number; children?: number[]; matrix?: number[]; translation?: P3; rotation?: [number, number, number, number]; scale?: P3 };
  const walk = (i: number, parent: THREE.Matrix4): Geo[] => {
    const n: Node = j.nodes[i], own = n.matrix ? new THREE.Matrix4().fromArray(n.matrix) : new THREE.Matrix4().compose(v3(n.translation ?? [0, 0, 0]), new THREE.Quaternion(...(n.rotation ?? [0, 0, 0, 1])), v3(n.scale ?? [1, 1, 1]));
    const m = parent.clone().multiply(own), primitives: { attributes: Record<string, number>; indices: number; material: number }[] = n.mesh === undefined || !keep(n.name ?? "") ? [] : j.meshes[n.mesh].primitives;
    return [...primitives.map((p) => {
      const g = new THREE.BufferGeometry(), [r, gr, bl] = j.materials[p.material].pbrMetallicRoughness.baseColorFactor;
      for (const [k, at] of [["position", "POSITION"], ["normal", "NORMAL"]]) g.setAttribute(k, new THREE.Float32BufferAttribute(read(p.attributes[at]), 3));
      g.setIndex([...read(p.indices)]);
      return ink(new THREE.Color(r, gr, bl).getHex(), g).applyMatrix4(m);
    }), ...(n.children ?? []).flatMap((c) => walk(c, m))];
  };
  const inches = new THREE.Matrix4().makeScale(1 / 0.0254, 1 / 0.0254, 1 / 0.0254);
  return (j.scenes[0].nodes as number[]).flatMap((i) => walk(i, inches));
}

// ---- the model: named meshes grouped by system ----
export interface Info {
  /** Which published dimensions the shape follows, in plain words. Missing: size and shape are estimated. */
  sourced?: string;
  /** What to measure or photograph to make it exact. */
  need?: string;
  /** 1 = measure this first. */
  value?: 1 | 2 | 3;
}
export interface Entry { system: string; name: string; finish: Finish; geometry: Geo; out: P3 }
export const entries: Entry[] = [];
export const info: Record<string, Info> = {};
/** Parts with no shape, and why. */
export const notModeled: Record<string, string> = {};

/** Drop triangles without area, which crisp() leaves at every doubled corner. */
function clean(g: Geo): Geo {
  const p = g.getAttribute("position"), i = g.index!, keep: number[] = [], [a, b, c] = [0, 0, 0].map(() => new THREE.Vector3());
  for (let t = 0; t < i.count; t += 3) {
    const [x, y, z] = [i.getX(t), i.getX(t + 1), i.getX(t + 2)];
    a.fromBufferAttribute(p, x); b.fromBufferAttribute(p, y).sub(a); c.fromBufferAttribute(p, z).sub(a);
    if (b.cross(c).lengthSq() > 1e-12) keep.push(x, y, z);
  }
  g.setIndex(keep);
  return g;
}
let frame = new THREE.Matrix4();
/** Everything built inside `fn` is placed relative to this point (and turn). */
export function inFrame(at: P3, fn: () => void, rotation: P3 = [0, 0, 0]) {
  const before = frame;
  frame = before.clone().multiply(new THREE.Matrix4().compose(v3(at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)), new THREE.Vector3(1, 1, 1)));
  fn();
  frame = before;
}
/** Add a mesh. `out` is how far it moves in the exploded view, in inches. */
export function part(system: string, name: string, finish: Finish, out: P3, shapes: Geo | Geo[], about?: Info) {
  if (entries.some((e) => e.name === name)) throw new Error(`mesh ${name} added twice`);
  entries.push({ system, name, finish, out, geometry: clean(fuse([shapes].flat()).applyMatrix4(frame)) });
  if (about) info[name] = about;
}
/** A part on both sides of the car, drawn on the right. The right one gets the "__rh" name. */
export function bothSides(system: string, name: string, finish: Finish, out: P3, shapes: Geo | Geo[], about?: Info) {
  const g = fuse([shapes].flat());
  part(system, `${name}__rh`, finish, out, g);
  part(system, name, finish, [out[0], out[1], -out[2]], mirror(g), about);
}
