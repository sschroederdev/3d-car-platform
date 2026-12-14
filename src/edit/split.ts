import { BufferAttribute, BufferGeometry, Mesh } from "three";

/** Splits an indexed triangle list into connected pieces. Vertices at the same position count as one. */
export function pieces(pos: ArrayLike<number>, index: ArrayLike<number>): number[][] {
  const first = new Map<string, number>(), root: number[] = [];
  const find = (i: number) => { while (root[i] !== i) i = root[i] = root[root[i]]; return i; };
  const ids = Array.from({ length: pos.length / 3 }, (_, i) => {
    root[i] = i;
    const key = `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`;
    return first.get(key) ?? (first.set(key, i), i);
  });
  for (let t = 0; t < index.length; t += 3) for (const k of [1, 2]) root[find(ids[index[t + k]])] = find(ids[index[t]]);
  const out = new Map<number, number[]>();
  for (let t = 0; t < index.length; t += 3) {
    const r = find(ids[index[t]]);
    if (!out.has(r)) out.set(r, []);
    out.get(r)!.push(index[t], index[t + 1], index[t + 2]);
  }
  return [...out.values()];
}

/** One geometry per connected piece, with only the vertices that piece uses. Largest piece first. */
export function splitGeometry(geo: BufferGeometry): BufferGeometry[] {
  const pos = geo.getAttribute("position");
  const index = geo.index ? geo.index.array : Array.from({ length: pos.count }, (_, i) => i);
  // Read through the accessors: a compressed model keeps its positions interleaved, so pos.array is not x, y, z in a row.
  const xyz = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) xyz.set([pos.getX(i), pos.getY(i), pos.getZ(i)], i * 3);
  return pieces(xyz, index).sort((a, b) => b.length - a.length).map((tris) => {
    const remap = new Map<number, number>();
    for (const i of tris) if (!remap.has(i)) remap.set(i, remap.size);
    const out = new BufferGeometry();
    for (const [name, attr] of Object.entries(geo.attributes) as [string, BufferAttribute][]) {
      // shortcut: interleaved or normalized-int attributes are read back as plain floats; fine for display and re-export.
      const data = new Float32Array(remap.size * attr.itemSize);
      for (const [from, to] of remap) for (let k = 0; k < attr.itemSize; k++) data[to * attr.itemSize + k] = attr.getComponent(from, k);
      out.setAttribute(name, new BufferAttribute(data, attr.itemSize));
    }
    out.setIndex(tris.map((i) => remap.get(i)!));
    return out;
  });
}

/** Replaces a mesh by one child mesh per loose piece, named name_1, name_2... Returns the new meshes (none if it is one piece). */
export function splitMesh(mesh: Mesh): Mesh[] {
  const geos = splitGeometry(mesh.geometry);
  if (geos.length < 2) { geos.forEach((g) => g.dispose()); return []; }
  const parent = mesh.parent!;
  const made = geos.map((g, i) => {
    const m = new Mesh(g, mesh.material);
    m.name = `${mesh.name}_${i + 1}`;
    m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale);
    parent.add(m);
    return m;
  });
  mesh.removeFromParent();
  mesh.geometry.dispose();
  return made;
}
