import { useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box3, MathUtils, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, Sphere, Vector3 } from "three";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { baseNode, explodeBySystem, groupBySystem, modelForNode, partForNode, type Vec3 } from "./logic";
import MODEL_DATA from "./models.json";
import "./viewer.css";

// Written by scripts/gen-standin.ts (stand-ins) and scripts/import-model.ts (third-party models).
type ModelId = string;
const MODELS = MODEL_DATA as Record<ModelId, {
  label: string; url: string; note?: string; nodes: string[];
  attribution?: { title: string; author: string; authorUrl?: string; source: string; license: string; licenseUrl: string };
}>;
// The body shell wraps everything; taps go through it to the parts inside. It stays selectable from the list.
const UNPICKABLE = new Set(["standin_body_shell"]);

function Model({ scene, meshes, offsets, selected, hidden, systemOf, exploded, onSelect }: {
  scene: Object3D; meshes: Mesh[]; offsets: Record<string, Vec3>; selected: string | null; hidden: Set<string>; systemOf: Record<string, string>; exploded: boolean; onSelect: (n: string) => void;
}) {
  useEffect(() => meshes.forEach((m) => {
    const mat = m.material as MeshStandardMaterial;
    const base = (m.userData.opacity ??= mat.opacity) as number;
    const on = !selected || baseNode(m.name) === baseNode(selected);
    m.visible = !hidden.has(systemOf[m.name]);
    // Hidden meshes are still hit by the raycaster, so switch picking off with visibility.
    m.raycast = m.visible && !UNPICKABLE.has(m.name) ? Mesh.prototype.raycast : () => {};
    mat.transparent = !on || base < 1;
    mat.opacity = on ? base : Math.min(base, 0.15);
    mat.depthWrite = on && base === 1;
    mat.needsUpdate = true;
    mat.emissive.setHex(on && selected ? 0x882222 : 0);
  }), [meshes, selected, hidden, systemOf]);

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
    // shortcut: assumes every ancestor is an identity transform, true for both stand-in GLBs (the generator bakes transforms).
    box.union(new Box3().setFromObject(m).translate(to.sub(m.position)));
  }
  return box;
}

function Controls({ frame, offsets, exploded, pad }: { frame: Mesh[]; offsets: Record<string, Vec3>; exploded: boolean; pad: number }) {
  const { camera, gl, size } = useThree();
  const controls = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  useEffect(() => () => controls.dispose(), [controls]);
  useEffect(() => {
    if (!frame.length) return;
    const cam = camera as PerspectiveCamera;
    const { center, radius } = targetBounds(frame, offsets, exploded).getBoundingSphere(new Sphere());
    const vfov = MathUtils.degToRad(cam.fov);
    const fov = Math.min(vfov, 2 * Math.atan(Math.tan(vfov / 2) * (size.width / size.height)));
    const dir = cam.position.clone().sub(controls.target).normalize();
    cam.position.copy(center).addScaledVector(dir, (radius * pad) / Math.sin(fov / 2));
    controls.target.copy(center);
    controls.update();
  }, [camera, controls, frame, offsets, exploded, size, pad]);
  return null;
}

const pretty = (n: string) => { const s = n.replace(/^standin_/, "").replace(/_/g, " "); return s[0].toUpperCase() + s.slice(1); };
const label = (n: string) => (partForNode(n, vehicle.parts)?.name ?? pretty(n)) + (n.endsWith("__rh") ? " (RH)" : "");
const systemName = (id: string) => vehicle.systems.find((s) => s.id === id)?.name ?? id;

function ModelView({ model, preselect, onModel }: { model: ModelId; preselect: string | null; onModel: (m: ModelId) => void }) {
  // Imported models are meshopt-compressed by scripts/optimize-glb.ts.
  const { scene } = useLoader(GLTFLoader, MODELS[model].url, (l) => l.setMeshoptDecoder(MeshoptDecoder));
  const credit = MODELS[model].attribution;
  const meshes = useMemo(() => {
    const out: Mesh[] = [];
    scene.traverse((o) => { if ((o as Mesh).isMesh) out.push(o as Mesh); });
    return out;
  }, [scene]);
  const bySystem = useMemo(() => groupBySystem(meshes.map((m) => {
    const ancestors: string[] = [];
    m.traverseAncestors((a) => ancestors.push(a.name));
    return { name: m.name, ancestors };
  })), [meshes]);
  const systemOf = useMemo(() => Object.fromEntries(Object.entries(bySystem).flatMap(([id, ns]) => ns.map((n) => [n, id]))), [bySystem]);
  const offsets = useMemo(() => {
    meshes.forEach((m) => { m.userData.base ??= m.position.clone(); });
    const centers = Object.fromEntries(meshes.map((m) => [m.name, new Box3().setFromObject(m).getCenter(new Vector3()).toArray()]));
    const radius = new Box3().setFromObject(scene).getBoundingSphere(new Sphere()).radius;
    return explodeBySystem(centers, systemOf, radius * 0.5);
  }, [meshes, scene, systemOf]);

  const [selected, setSelected] = useState<string | null>(preselect);
  const [zoomed, setZoomed] = useState(!!preselect);
  const [exploded, setExploded] = useState(false);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const select = (n: string | null) => { setSelected(n); setZoomed(false); };
  const toggleSystem = (id: string) => setHidden((h) => {
    const next = new Set(h);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const frame = useMemo(
    () => meshes.filter((m) => (zoomed && selected ? m.name === selected : !hidden.has(systemOf[m.name]))),
    [meshes, zoomed, selected, hidden, systemOf],
  );
  const part = selected ? partForNode(selected, vehicle.parts) : undefined;
  const systems = Object.keys(bySystem);

  return (
    <main className="v3d">
      <h1 className="sr-only">3D viewer</h1>
      <div className="v3d-stage">
        <div className="v3d-canvas">
          <Canvas camera={{ position: [2.4, 1.6, 4.4], fov: 45 }} dpr={[1, 2]}>
            <ambientLight intensity={0.6} />
            <directionalLight position={[3, 4, 5]} intensity={1.6} />
            <Model scene={scene} meshes={meshes} offsets={offsets} selected={selected} hidden={hidden} systemOf={systemOf} exploded={exploded} onSelect={select} />
            <Controls frame={frame} offsets={offsets} exploded={exploded} pad={zoomed && selected ? 3 : 1.15} />
          </Canvas>
        </div>
        {credit && (
          <p className="v3d-credit">
            Based on <a href={credit.source}>{credit.title}</a> by {credit.authorUrl ? <a href={credit.authorUrl}>{credit.author}</a> : credit.author},
            licensed under <a href={credit.licenseUrl}>{credit.license}</a>. Modified: decimated and compressed.
          </p>
        )}
      </div>
      <section className="v3d-panel">
        <div className="v3d-buttons" role="group" aria-label="Model">
          {Object.keys(MODELS).map((id) => (
            <button key={id} type="button" aria-pressed={id === model} onClick={() => onModel(id)}>{MODELS[id].label}</button>
          ))}
        </div>
        <div aria-live="polite">
          {selected
            ? <h2><a href={href.part(part?.id ?? selected)}>{label(selected)}</a></h2>
            : <p>Tap a part, or pick one below. Drag to orbit, pinch to zoom.</p>}
          {selected && !part && <p>Not in the parts data yet.</p>}
        </div>
        <div className="v3d-buttons">
          <button type="button" aria-pressed={exploded} onClick={() => setExploded(!exploded)}>Exploded view</button>
          <button type="button" aria-pressed={zoomed} disabled={!selected} onClick={() => setZoomed(!zoomed)}>Zoom to selection</button>
          <button type="button" disabled={!selected} onClick={() => select(null)}>Clear selection</button>
        </div>
        {systems.length > 1 && (
          <div className="v3d-buttons" role="group" aria-label="Show systems">
            {systems.map((id) => (
              <button key={id} type="button" aria-pressed={!hidden.has(id)} onClick={() => toggleSystem(id)}>{systemName(id)}</button>
            ))}
          </div>
        )}
        {systems.filter((id) => !hidden.has(id)).map((id) => (
          <ul key={id} className="v3d-nodes" aria-label={systems.length > 1 ? `${systemName(id)} parts` : "Parts in this model"}>
            {bySystem[id].map((n) => (
              <li key={n}>
                <button type="button" aria-pressed={n === selected} onClick={() => select(n)}>{label(n)}</button>
              </li>
            ))}
          </ul>
        ))}
        {MODELS[model].note && <p className="v3d-note">{MODELS[model].note}</p>}
      </section>
    </main>
  );
}

export default function Viewer() {
  const [preselect, setPreselect] = useState(() => new URLSearchParams(location.hash.split("?")[1]).get("part"));
  const [model, setModel] = useState<ModelId>(() => (preselect && modelForNode(preselect, MODELS)) || "car");
  const pickModel = (m: ModelId) => { setPreselect(null); setModel(m); };
  return <ModelView key={model} model={model} preselect={preselect && MODELS[model].nodes.includes(preselect) ? preselect : null} onModel={pickModel} />;
}
