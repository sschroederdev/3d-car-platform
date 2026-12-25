// The car is some 700 meshes in some 20 finishes. Drawing each mesh on its own costs far more than its triangles do,
// so meshes that share a finish and a system are also kept as one merged mesh, drawn instead of them whenever they all look the same.
// The single meshes stay in the scene: they take the taps, and are drawn again when a part is picked, faded or moved.
import { BufferAttribute, BufferGeometry, Mesh, type InterleavedBufferAttribute, type Material, type TypedArray, type Vector3 } from "three";
import { inCabin, isBody } from "./logic";

export interface Merged { mesh: Mesh; members: Mesh[] }

/** Meshes that can be drawn as one: same finish, same system, and treated alike by the see-through and cabin rules. */
const keyOf = (m: Mesh, system: string) => [(m.userData.finish as Material).uuid, system, isBody(m.name), inCabin(m.name), Object.keys(m.geometry.attributes).sort()].join();

/** The raw numbers behind an attribute. GLTFLoader interleaves attributes that are padded to 4 bytes. */
function raw(a: BufferAttribute | InterleavedBufferAttribute): [TypedArray, number, number] {
  return (a as InterleavedBufferAttribute).isInterleavedBufferAttribute
    ? [(a as InterleavedBufferAttribute).data.array, (a as InterleavedBufferAttribute).data.stride, (a as InterleavedBufferAttribute).offset]
    : [(a as BufferAttribute).array, a.itemSize, 0];
}

/** One geometry holding all the meshes at rest, in the model's own meters. */
export function mergeGeometry(meshes: Mesh[]): BufferGeometry {
  const count = meshes.reduce((n, m) => n + m.geometry.getAttribute("position").count, 0);
  const out = new BufferGeometry();
  for (const name of Object.keys(meshes[0].geometry.attributes)) {
    const first = meshes[0].geometry.getAttribute(name), size = first.itemSize;
    const position = name === "position", wide = position || raw(first)[0].BYTES_PER_ELEMENT * size % 4 === 0 ? size : 4; // GPUs want attributes on 4-byte steps
    const arr = position ? new Float32Array(count * 3) : new (raw(first)[0].constructor as new (n: number) => TypedArray)(count * wide);
    let at = 0;
    for (const m of meshes) {
      const a = m.geometry.getAttribute(name), n = a.count;
      if (position) {
        const s = m.scale.toArray(), b = (m.userData.base as Vector3).toArray();
        for (let i = 0; i < n; i++, at += 3) { arr[at] = a.getX(i) * s[0] + b[0]; arr[at + 1] = a.getY(i) * s[1] + b[1]; arr[at + 2] = a.getZ(i) * s[2] + b[2]; }
      } else {
        const [src, stride, offset] = raw(a);
        for (let i = 0; i < n; i++, at += wide) for (let c = 0; c < size; c++) arr[at + c] = src[i * stride + offset + c];
      }
    }
    out.setAttribute(name, new BufferAttribute(arr, position ? 3 : size === 3 && wide === 4 && name === "color" ? opaque(arr) : wide, first.normalized));
  }
  const index = new Uint32Array(meshes.reduce((n, m) => n + m.geometry.index!.count, 0));
  let i = 0, start = 0;
  for (const m of meshes) {
    const src = m.geometry.index!.array;
    for (let k = 0; k < src.length; k++) index[i++] = src[k] + start;
    start += m.geometry.getAttribute("position").count;
  }
  out.setIndex(new BufferAttribute(index, 1));
  return out;
}

/** A color padded to four bytes is read as having an alpha, so the padding has to say "solid". */
function opaque(arr: TypedArray): 4 {
  const one = arr instanceof Uint16Array ? 65535 : 255;
  for (let i = 3; i < arr.length; i += 4) arr[i] = one;
  return 4;
}

/** Merged meshes for every set of two or more that can share one. They ignore taps. */
export function mergeMeshes(meshes: Mesh[], systemOf: (m: Mesh) => string): Merged[] {
  const sets = new Map<string, Mesh[]>();
  for (const m of meshes) {
    if (!m.geometry.index) continue;
    const key = keyOf(m, systemOf(m));
    (sets.get(key) ?? sets.set(key, []).get(key)!).push(m);
  }
  return [...sets.values()].filter((s) => s.length > 1).map((members) => {
    const mesh = new Mesh(mergeGeometry(members), members[0].material);
    mesh.raycast = () => {};
    mesh.receiveShadow = true;
    mesh.visible = false;
    return { mesh, members };
  });
}

const atRest = (m: Mesh) => m.position.equals(m.userData.base as Vector3);

/** Draws each merged mesh in place of its members when they are all on show, at rest and in one material, and the members themselves when not. */
export function drawMerged(sets: Merged[], shown: (m: Mesh) => boolean) {
  for (const { mesh, members } of sets) {
    const [first] = members, together = members.every((m) => shown(m) && atRest(m) && m.material === first.material && m.castShadow === first.castShadow);
    mesh.visible = together;
    if (together) { mesh.material = first.material; mesh.castShadow = first.castShadow; }
    for (const m of members) m.visible = shown(m) && !together;
  }
}
