// Fine surface detail for the car's materials: casting grain, weave, carpet pile, rubber texture.
// Each is a small tiling texture made on the device from seamless noise, so nothing is fetched and the bundle barely grows.
// The textures sit on the UVs from uv.ts, a box projection in meters, so every part shows the grain at the same size.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, Vector2, type MeshStandardMaterial } from "three";

type Height = (u: number, v: number) => number;
interface Detail {
  /** Tile size in meters. */
  tile: number;
  /** Bump strength, as the material's normalScale. Leave out for no bumps. */
  normal?: number;
  /** Roughness multiplier at the lowest and highest points. Leave out for even roughness. */
  rough?: readonly [number, number];
  /** Height in [0, 1] over one tile, u and v in [0, 1), seamless across the edges. */
  height: Height;
}

// ---- seamless noise ----
/** A repeatable hash of two lattice coordinates, in [0, 1). */
export function hash(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const smooth = (t: number) => t * t * (3 - 2 * t);
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Value noise on a lattice of `period` cells per tile, so it wraps at the tile's edges. */
export function noise(u: number, v: number, period: number, seed: number): number {
  const x = u * period, y = v * period, x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0);
  const at = (i: number, j: number) => hash(mod(x0 + i, period), mod(y0 + j, period), seed);
  const top = at(0, 0) + (at(1, 0) - at(0, 0)) * fx, bottom = at(0, 1) + (at(1, 1) - at(0, 1)) * fx;
  return top + (bottom - top) * fy;
}
/** Several octaves of noise, each twice as fine and half as strong. Still seamless, since every period divides the tile. */
export function fbm(u: number, v: number, period: number, octaves: number, seed: number): number {
  let sum = 0, weight = 0, w = 1;
  for (let o = 0; o < octaves; o++) { sum += noise(u, v, period << o, seed + o) * w; weight += w; w /= 2; }
  return sum / weight;
}
/** Plain weave with `threads` threads each way per tile: each crossing shows the thread on top, rounded across its width. */
export function weave(u: number, v: number, threads: number): number {
  const i = Math.floor(u * threads), j = Math.floor(v * threads);
  const across = (i + j) % 2 ? u * threads - i : v * threads - j;
  return Math.sin(Math.PI * across);
}

// ---- the details, by material name (the finish names in scripts/car/kit.ts) ----
export const DETAILS: Record<string, Detail> = {
  // Sand-cast grain, plain on bare iron and softened by the enamel on the engine.
  iron: { tile: 0.05, normal: 0.3, rough: [0.85, 1], height: (u, v) => fbm(u, v, 16, 4, 1) },
  engine: { tile: 0.05, normal: 0.16, rough: [0.9, 1], height: (u, v) => fbm(u, v, 16, 3, 1) },
  // Bare metal that was rolled, machined or die-cast: no bumps, an uneven sheen.
  steel: { tile: 0.25, rough: [0.8, 1], height: (u, v) => fbm(u, v, 4, 3, 2) },
  sheet: { tile: 0.3, rough: [0.7, 1], height: (u, v) => fbm(u, v, 3, 5, 7) },
  aluminum: { tile: 0.04, normal: 0.06, rough: [0.85, 1], height: (u, v) => fbm(u, v, 32, 2, 8) },
  // Brushed chassis paint.
  chassis: { tile: 0.25, rough: [0.85, 1], height: (u, v) => fbm(u, v, 6, 3, 9) },
  rubber: { tile: 0.03, normal: 0.08, rough: [0.9, 1], height: (u, v) => fbm(u, v, 32, 2, 3) },
  tire: { tile: 0.04, normal: 0.1, rough: [0.92, 1], height: (u, v) => fbm(u, v, 24, 3, 10) },
  // Woven upholstery, about 1.5 mm threads.
  cloth: { tile: 0.012, normal: 0.6, rough: [0.9, 1], height: (u, v) => 0.85 * weave(u, v, 8) + 0.15 * noise(u, v, 32, 4) },
  // Napped lining cloth. The real pattern is not known, so it has no weave.
  headliner: { tile: 0.02, normal: 0.22, rough: [0.95, 1], height: (u, v) => fbm(u, v, 48, 2, 11) },
  // Pressed fibers.
  felt: { tile: 0.015, normal: 0.5, rough: [0.95, 1], height: (u, v) => fbm(u, v, 40, 2, 12) },
  // Molded lining: a fine grit with coarser flecks.
  lining: { tile: 0.02, normal: 0.35, rough: [0.85, 1], height: (u, v) => 0.6 * noise(u, v, 64, 13) + 0.4 * noise(u, v, 12, 14) ** 3 },
  // Upholstery vinyl: a faint leather grain, no weave.
  vinyl: { tile: 0.03, normal: 0.12, rough: [0.85, 1], height: (u, v) => fbm(u, v, 24, 2, 6) },
  // Loop pile.
  carpet: { tile: 0.02, normal: 0.9, rough: [0.95, 1], height: (u, v) => fbm(u, v, 64, 2, 5) },
};

/** Heights for one tile, `size` by `size`. */
export function heights(d: Detail, size: number): Float32Array {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = d.height(x / size, y / size);
  return h;
}

/** Tangent-space normal map from a height field, wrapping at the edges. Bytes, RGBA. */
export function normalMap(h: Float32Array, size: number, strength = 4): Uint8Array {
  const out = new Uint8Array(size * size * 4), at = (x: number, y: number) => h[mod(y, size) * size + mod(x, size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, len = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    out[i] = Math.round((-dx / len * 0.5 + 0.5) * 255);
    out[i + 1] = Math.round((-dy / len * 0.5 + 0.5) * 255);
    out[i + 2] = Math.round((1 / len * 0.5 + 0.5) * 255);
    out[i + 3] = 255;
  }
  return out;
}

/** Roughness map (three.js reads the green channel), from `lo` at the lowest point to `hi` at the highest. */
export function roughnessMap(h: Float32Array, [lo, hi]: readonly [number, number]): Uint8Array {
  const out = new Uint8Array(h.length * 4);
  h.forEach((v, i) => { const g = Math.round((lo + (hi - lo) * v) * 255); out.set([g, g, g, 255], i * 4); });
  return out;
}

const SIZE = 256;
const made = new Map<string, { normalMap?: DataTexture; roughnessMap?: DataTexture }>();
function texture(data: Uint8Array, tile: number) {
  const t = new DataTexture(data, SIZE, SIZE, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.setScalar(1 / tile);
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}
/** The textures for one detail, made once and shared by every mesh. */
function texturesFor(name: string) {
  const d = DETAILS[name];
  if (!made.has(name)) {
    const h = heights(d, SIZE);
    made.set(name, { normalMap: d.normal ? texture(normalMap(h, SIZE), d.tile) : undefined, roughnessMap: d.rough ? texture(roughnessMap(h, d.rough), d.tile) : undefined });
  }
  return made.get(name)!;
}

/** Whether a material, by its name, gets surface detail. */
export const hasDetail = (name: string) => name in DETAILS;

/** Adds the surface detail named by the material, if there is one. Only for meshes with UVs in meters. Returns whether it added any. */
export function addDetail(mat: MeshStandardMaterial): boolean {
  const d = DETAILS[mat.name];
  if (!d) return false;
  const { normalMap: n, roughnessMap: r } = texturesFor(mat.name);
  if (n) { mat.normalMap = n; mat.normalScale = new Vector2(d.normal!, d.normal!); }
  if (r) mat.roughnessMap = r;
  mat.needsUpdate = true;
  return true;
}
