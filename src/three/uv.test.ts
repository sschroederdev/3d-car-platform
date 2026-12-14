import { BoxGeometry, BufferGeometry, Float32BufferAttribute, InterleavedBuffer, InterleavedBufferAttribute, PlaneGeometry, Vector3 } from "three";
import { expect, it } from "vitest";
import { boxUv, dominantAxis } from "./uv";

it("picks the axis a face points along most", () => {
  expect(dominantAxis(0.9, 0.3, -0.1)).toBe(0);
  expect(dominantAxis(0.1, -0.8, 0.3)).toBe(1);
  expect(dominantAxis(0.2, 0.1, -0.7)).toBe(2);
});

/** Width of each quad's UVs in u and in v. */
function spans(g: BufferGeometry) {
  const uv = g.getAttribute("uv"), idx = g.index!, out: [number, number][] = [];
  for (let t = 0; t < idx.count; t += 6) {
    const us: number[] = [], vs: number[] = [];
    for (let k = 0; k < 6; k++) { const i = idx.getX(t + k); us.push(uv.getX(i)); vs.push(uv.getY(i)); }
    out.push([Math.max(...us) - Math.min(...us), Math.max(...vs) - Math.min(...vs)]);
  }
  return out;
}

it("maps a 1 m cube at 1 UV unit per meter on every face", () => {
  const cube = new BoxGeometry(1, 1, 1).deleteAttribute("uv"), g = boxUv(cube);
  expect(g.index!.count).toBe(cube.index!.count);
  expect(g.getAttribute("uv").count).toBe(g.getAttribute("position").count);
  for (const [u, v] of spans(g)) { expect(u).toBeCloseTo(1); expect(v).toBeCloseTo(1); }
});

it("measures in meters when the positions are scaled, and picks axes after scaling", () => {
  // A 1 x 1 x 1 box stored at half size per axis, then stretched: 2 m long, 1 m tall, 0.5 m wide.
  const g = boxUv(new BoxGeometry(1, 1, 1).deleteAttribute("uv"), new Vector3(2, 1, 0.5));
  const widths = spans(g).flat().map((x) => Math.round(x * 10) / 10).sort();
  expect([...new Set(widths)]).toEqual([0.5, 1, 2]);
});

it("keeps every other attribute with its vertex, raw, interleaved or not", () => {
  const g = new BoxGeometry(2, 1, 0.5).deleteAttribute("uv"), n = g.getAttribute("position").count;
  g.setAttribute("color", new Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => (i % 7) / 7), 3));
  // Normals as compressed bytes, padded to 4 per vertex, the way GLTFLoader reads a quantized file.
  const packed = new Int8Array(n * 4), normal = g.getAttribute("normal");
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) packed[i * 4 + c] = Math.round(normal.getComponent(i, c) * 127);
  g.setAttribute("normal", new InterleavedBufferAttribute(new InterleavedBuffer(packed, 4), 3, 0, true));
  const out = boxUv(g);
  expect(out.getAttribute("normal").array).toBeInstanceOf(Int8Array);
  expect(out.getAttribute("normal").normalized).toBe(true);
  for (let t = 0; t < g.index!.count; t++) {
    const i = g.index!.getX(t), j = out.index!.getX(t);
    for (const name of ["position", "normal", "color"]) {
      const a = g.getAttribute(name), b = out.getAttribute(name);
      for (let c = 0; c < 3; c++) expect(b.getComponent(j, c)).toBeCloseTo(a.getComponent(i, c), 6);
    }
  }
});

it("does not split a vertex whose faces share an axis", () => {
  const plane = new PlaneGeometry(1, 1, 4, 4).deleteAttribute("uv");
  expect(boxUv(plane).getAttribute("position").count).toBe(plane.getAttribute("position").count);
});
