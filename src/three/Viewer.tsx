import { useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box3, MathUtils, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, Sphere, Vector3 } from "three";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { explodeOffsets, partForNode, type Vec3 } from "./logic";
import "./viewer.css";

const MODEL_URL = "/models/front-brake-standin.glb";

function Model({ scene, meshes, offsets, selected, exploded, onSelect }: {
  scene: Object3D; meshes: Mesh[]; offsets: Record<string, Vec3>; selected: string | null; exploded: boolean; onSelect: (n: string) => void;
}) {
  useEffect(() => meshes.forEach((m) => {
    const mat = m.material as MeshStandardMaterial;
    const on = !selected || m.name === selected;
    mat.transparent = !on;
    mat.opacity = on ? 1 : 0.15;
    mat.depthWrite = on;
    mat.needsUpdate = true;
    mat.emissive.setHex(m.name === selected ? 0x882222 : 0);
  }), [meshes, selected]);

  const target = new Vector3();
  useFrame((_, dt) => meshes.forEach((m) => {
    target.copy(m.userData.base);
    if (exploded) target.add(new Vector3(...offsets[m.name]));
    m.position.lerp(target, Math.min(1, dt * 8));
  }));

  return (
    <primitive
      object={scene}
      onClick={(e: { delta: number; object: Mesh; stopPropagation: () => void }) => {
        if (e.delta > 6) return; // a drag to orbit, not a tap
        e.stopPropagation();
        onSelect(e.object.name);
      }}
    />
  );
}

/** Bounds of the meshes at their resting positions (exploded or not), so the camera can frame where they end up. */
function targetBounds(meshes: Mesh[], offsets: Record<string, Vec3>, exploded: boolean) {
  const box = new Box3();
  for (const m of meshes) {
    const to = (m.userData.base as Vector3).clone();
    if (exploded) to.add(new Vector3(...offsets[m.name]));
    // shortcut: assumes meshes are direct children of an unscaled scene root, true for the stand-in GLB.
    box.union(new Box3().setFromObject(m).translate(to.sub(m.position)));
  }
  return box;
}

function Controls({ meshes, offsets, exploded }: { meshes: Mesh[]; offsets: Record<string, Vec3>; exploded: boolean }) {
  const { camera, gl, size } = useThree();
  const controls = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  useEffect(() => () => controls.dispose(), [controls]);
  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    const { center, radius } = targetBounds(meshes, offsets, exploded).getBoundingSphere(new Sphere());
    const vfov = MathUtils.degToRad(cam.fov);
    const fov = Math.min(vfov, 2 * Math.atan(Math.tan(vfov / 2) * (size.width / size.height)));
    const dir = cam.position.clone().sub(controls.target).normalize();
    cam.position.copy(center).addScaledVector(dir, (radius * 1.15) / Math.sin(fov / 2));
    controls.target.copy(center);
    controls.update();
  }, [camera, controls, meshes, offsets, exploded, size]);
  return null;
}

export default function Viewer() {
  const { scene } = useLoader(GLTFLoader, MODEL_URL);
  const meshes = useMemo(() => scene.children.filter((o): o is Mesh => (o as Mesh).isMesh), [scene]);
  const offsets = useMemo(() => {
    meshes.forEach((m) => { m.userData.base ??= m.position.clone(); });
    const centers = Object.fromEntries(meshes.map((m) => [m.name, new Box3().setFromObject(m).getCenter(new Vector3()).toArray()]));
    return explodeOffsets(centers, 0.8);
  }, [meshes]);

  const [selected, setSelected] = useState<string | null>(() => new URLSearchParams(location.hash.split("?")[1]).get("part"));
  const [exploded, setExploded] = useState(false);
  const label = (n: string) => partForNode(n, vehicle.parts)?.name ?? n;
  const part = selected ? partForNode(selected, vehicle.parts) : undefined;

  return (
    <main className="v3d">
      <h1 className="sr-only">3D front brake viewer</h1>
      <div className="v3d-canvas">
        <Canvas camera={{ position: [2.4, 1.6, 4.4], fov: 45 }} dpr={[1, 2]}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 4, 5]} intensity={1.6} />
          <Model scene={scene} meshes={meshes} offsets={offsets} selected={selected} exploded={exploded} onSelect={setSelected} />
          <Controls meshes={meshes} offsets={offsets} exploded={exploded} />
        </Canvas>
      </div>
      <section className="v3d-panel">
        <div aria-live="polite">
          {selected
            ? <h2><a href={href.part(part?.id ?? selected)}>{part?.name ?? selected}</a></h2>
            : <p>Tap a part, or pick one below. Drag to orbit, pinch to zoom.</p>}
          {selected && !part && <p>Not in the parts data yet.</p>}
        </div>
        <div className="v3d-buttons">
          <button type="button" aria-pressed={exploded} onClick={() => setExploded(!exploded)}>Exploded view</button>
          <button type="button" disabled={!selected} onClick={() => setSelected(null)}>Clear selection</button>
        </div>
        <ul className="v3d-nodes" aria-label="Parts in this model">
          {meshes.map((m) => (
            <li key={m.name}>
              <button type="button" aria-pressed={m.name === selected} onClick={() => setSelected(m.name)}>{label(m.name)}</button>
            </li>
          ))}
        </ul>
        <p className="v3d-note">Stand-in model built from simple shapes. Not to scale.</p>
      </section>
    </main>
  );
}
