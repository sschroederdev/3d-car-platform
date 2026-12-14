// UV mapping for the car model: a box projection in meters, the same on every part.
// Each triangle is projected along the axis its face points closest to, so a texture never smears across a face.
// A vertex shared by triangles that project along different axes is split into one copy per axis.
// The scale is the same everywhere, so a tiling material (casting grain, carpet pile, rubber) has the same size on every part:
// a texture's repeat is 1 / its tile size in meters.
//
// The viewer makes these on loading instead of reading them from the file: they follow from the positions,
// and storing them would make the model about half again as large to download. A mesh that brings its own UVs keeps them.
import { BufferAttribute, BufferGeometry, InterleavedBufferAttribute, Vector3, type TypedArray } from "three";

/** Which axis a face points along most: 0 = x, 1 = y, 2 = z. */
export function dominantAxis(x: number, y: number, z: number): 0 | 1 | 2 {
  const [ax, ay, az] = [Math.abs(x), Math.abs(y), Math.abs(z)];
  return ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2;
}

/** The two coordinates a projection along each axis keeps, as (u, v). */
const PLANE = [[2, 1], [0, 2], [0, 1]] as const;

/**
 * Returns a copy of an indexed geometry with a `uv` attribute in meters. `scale` turns the geometry's units into meters,
 * per axis (a compressed glTF mesh stores positions in [-1, 1] and scales them on its node).
 */
export function boxUv(g: BufferGeometry, scale = new Vector3(1, 1, 1)): BufferGeometry {
  if (!g.index) throw new Error("boxUv needs an indexed geometry");
  const index = g.index, pos = g.getAttribute("position"), n = pos.count, s = [scale.x, scale.y, scale.z];
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = pos.getX(i) * s[0]; p[i * 3 + 1] = pos.getY(i) * s[1]; p[i * 3 + 2] = pos.getZ(i) * s[2]; }
  // copyOf[i * 3 + axis] is the new vertex for old vertex i projected along axis, or -1.
  const copyOf = new Int32Array(n * 3).fill(-1), from = new Int32Array(n * 3), uv = new Float32Array(n * 6), out = new Uint32Array(index.count);
  let made = 0;
  for (let t = 0; t < index.count; t += 3) {
    const a = index.getX(t) * 3, b = index.getX(t + 1) * 3, c = index.getX(t + 2) * 3;
    const e1x = p[b] - p[a], e1y = p[b + 1] - p[a + 1], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2y = p[c + 1] - p[a + 1], e2z = p[c + 2] - p[a + 2];
    const axis = dominantAxis(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x), [ui, vi] = PLANE[axis];
    for (let k = 0; k < 3; k++) {
      const i = index.getX(t + k), key = i * 3 + axis;
      if (copyOf[key] < 0) {
        copyOf[key] = made;
        from[made] = i;
        uv[made * 2] = p[i * 3 + ui];
        uv[made * 2 + 1] = p[i * 3 + vi];
        made++;
      }
      out[t + k] = copyOf[key];
    }
  }
  const result = new BufferGeometry();
  for (const [name, src] of Object.entries(g.attributes)) {
    // Raw values, so a compressed attribute stays compressed. GLTFLoader interleaves attributes padded to 4 bytes.
    const [data, stride, offset] = (src as InterleavedBufferAttribute).isInterleavedBufferAttribute
      ? [(src as InterleavedBufferAttribute).data.array, (src as InterleavedBufferAttribute).data.stride, (src as InterleavedBufferAttribute).offset]
      : [(src as BufferAttribute).array, src.itemSize, 0];
    const size = src.itemSize, arr = new (data.constructor as new (n: number) => TypedArray)(made * size);
    for (let k = 0; k < made; k++) for (let c = 0; c < size; c++) arr[k * size + c] = data[from[k] * stride + offset + c];
    result.setAttribute(name, new BufferAttribute(arr, size, src.normalized));
  }
  result.setAttribute("uv", new BufferAttribute(uv.slice(0, made * 2), 2));
  result.setIndex(new BufferAttribute(made > 65535 ? out : Uint16Array.from(out), 1));
  return result;
}
