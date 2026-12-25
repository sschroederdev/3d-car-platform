// Two versions of the car. The light one (scripts/light-model.ts) downloads and draws about ten times faster and looks the same
// from a few steps back, so it comes first and stays for the whole-car view. The full one loads when someone looks closely, and takes over then.
import { useEffect, useRef, useState } from "react";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { BufferGeometry, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { addDetail, DETAILS, hasDetail } from "./detail";
import { boxUv } from "./uv";

/** One version of a mesh: its shape, where the file puts it, and its material. A compressed file scales and centers each mesh its own way. */
interface Shape { geometry: BufferGeometry; scale: Vector3; base: Vector3; finish: MeshStandardMaterial }

/** Below this many millimeters per screen pixel the light version's edges could show. */
export const NEAR_MM = 1.2;
/** Millimeters per device pixel at a distance in meters, for a view `fov` degrees high drawn on `pixels` rows. */
export const mmPerPixel = (distance: number, fov: number, pixels: number) => (2000 * distance * Math.tan((fov * Math.PI) / 360)) / pixels;
/** Whether to show the full version. Going back takes a clear step away, so the car does not flip between the two at the edge. */
export const wantsFull = (mm: number, now: boolean) => mm < (now ? NEAR_MM * 1.3 : NEAR_MM);

/** The full version of a mesh: with surface detail (detail.ts) on UVs in meters, made here from the positions (uv.ts). */
export function fullShape(m: Mesh): Shape {
  const finish = m.material as MeshStandardMaterial;
  let geometry = m.geometry;
  if (hasDetail(finish.name)) {
    if (!geometry.getAttribute("uv")) { geometry = boxUv(m.geometry, m.scale); m.geometry.dispose(); }
    if (!finish.roughnessMap) addDetail(finish);
  }
  return { geometry, scale: m.scale.clone(), base: m.position.clone(), finish };
}

/** The light version. Its surface detail is too fine to see from there, so it only takes the average sheen. */
export function lightShape(m: Mesh): Shape {
  const finish = m.material as MeshStandardMaterial, rough = DETAILS[finish.name]?.rough;
  if (rough && !finish.userData.sheen) { finish.userData.sheen = true; finish.roughness *= (rough[0] + rough[1]) / 2; }
  return { geometry: m.geometry, scale: m.scale.clone(), base: m.position.clone(), finish };
}

/** Give a mesh another version of its shape. It keeps its place, even in the middle of moving. */
export function wear(m: Mesh, s: Shape) {
  if (m.userData.shape === s) return;
  const old = m.userData.shape as Shape | undefined;
  if (old) m.position.add(s.base).sub(old.base);
  else m.position.copy(s.base);
  m.geometry = s.geometry;
  m.scale.copy(s.scale);
  Object.assign(m.userData, { shape: s, base: s.base, finish: s.finish });
}

const breathe = () => new Promise((r) => setTimeout(r));

/** Loads and swaps in the full version when `near`, and goes back to the light one when not. Says which is on show. */
export function useDetailLevel(meshes: Mesh[], near: boolean, load: (() => Promise<GLTF>) | undefined): { full: boolean; loading: boolean } {
  const [ready, setReady] = useState(() => meshes.every((m) => !m.userData.light || m.userData.full));
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    if (!near || ready || failed || busy.current || !load) return;
    busy.current = true;
    (async () => {
      const found = new Map<string, Mesh>();
      (await load()).scene.traverse((o) => { if ((o as Mesh).isMesh) found.set(o.name, o as Mesh); });
      // Making UVs for the whole car at once would freeze the page, so it is done a few milliseconds at a time.
      let since = performance.now();
      for (const m of meshes) {
        const f = found.get(m.name);
        if (f && m.userData.light) m.userData.full ??= fullShape(f);
        if (performance.now() - since > 8) { await breathe(); since = performance.now(); }
      }
      setReady(true);
    })().catch(() => setFailed(true)).finally(() => { busy.current = false; }); // the light car stays
  }, [near, ready, failed, load, meshes]);
  return { full: ready && near, loading: near && !ready && !failed && !!load };
}
