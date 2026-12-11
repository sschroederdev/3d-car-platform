import { useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Box3, DirectionalLight, MathUtils, Mesh, MeshStandardMaterial, Object3D, PerspectiveCamera, PMREMGenerator, Sphere, Vector3 } from "three";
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
// Body panels wrap everything. See-through mode fades them and lets taps reach the parts inside.
const isBody = (n: string) => n.startsWith("standin_body_");
const SEE_THROUGH = 0.12;
// These sit on the body shell, so the exploded view moves them with it.
const ON_SHELL = ["trim", "glass", "headlamps", "seats", "underbody"].map((n) => `standin_body_${n}`);

function Model({ scene, meshes, offsets, selected, hidden, systemOf, exploded, seeThrough, onSelect }: {
  scene: Object3D; meshes: Mesh[]; offsets: Record<string, Vec3>; selected: string | null; hidden: Set<string>; systemOf: Record<string, string>; exploded: boolean; seeThrough: boolean; onSelect: (n: string) => void;
}) {
  useEffect(() => meshes.forEach((m) => {
    const mat = m.material as MeshStandardMaterial;
    const own = (m.userData.opacity ??= mat.opacity) as number;
    const on = !selected || baseNode(m.name) === baseNode(selected);
    const faded = seeThrough && isBody(m.name) && !(selected && on);
    const base = faded ? Math.min(own, SEE_THROUGH) : own;
    m.visible = !hidden.has(systemOf[m.name]);
    // Hidden meshes are still hit by the raycaster, so switch picking off with visibility.
    m.raycast = m.visible && !(seeThrough && isBody(m.name)) ? Mesh.prototype.raycast : () => {};
    mat.transparent = !on || base < 1;
    mat.opacity = on ? base : Math.min(base, isBody(m.name) ? 0.05 : 0.15);
    mat.depthWrite = on && base === 1;
    mat.needsUpdate = true;
    m.castShadow = on && base === 1;
    m.receiveShadow = true;
    mat.emissive.setHex(on && selected ? 0x882222 : 0);
  }), [meshes, selected, hidden, systemOf, seeThrough]);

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

/** Studio reflections, one key light and a soft shadow on the floor. The reflection map is generated on the device, so nothing is fetched. */
function Studio({ scene, floor }: { scene: Object3D; floor: boolean }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl, scene: root } = get();
    const pmrem = new PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    root.environment = env.texture;
    root.environmentIntensity = 0.75;
    return () => { root.environment = null; env.dispose(); pmrem.dispose(); };
  }, [get]);
  const { center, radius, bottom } = useMemo(() => {
    const box = new Box3().setFromObject(scene);
    const s = box.getBoundingSphere(new Sphere());
    return { center: s.center, radius: s.radius, bottom: box.min.y };
  }, [scene]);
  const light = useMemo(() => {
    const l = new DirectionalLight(0xfff4e2, 1.9);
    l.position.copy(center).add(new Vector3(0.5, 1.5, 0.7).multiplyScalar(radius));
    l.target.position.copy(center);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.radius = 6;
    l.shadow.normalBias = radius * 0.008;
    Object.assign(l.shadow.camera, { left: -radius * 1.2, right: radius * 1.2, top: radius * 1.2, bottom: -radius * 1.2, near: radius * 0.1, far: radius * 4 });
    return l;
  }, [center, radius]);
  useEffect(() => () => light.dispose(), [light]);
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
      {floor && (
        <mesh rotation-x={-Math.PI / 2} position={[center.x, bottom, center.z]} receiveShadow>
          <planeGeometry args={[radius * 8, radius * 8]} />
          <shadowMaterial opacity={0.28} />
        </mesh>
      )}
    </>
  );
}

const pretty = (n: string) => { const s = n.replace(/^standin_(body_(?!shell))?/, "").replace(/_/g, " ").replace(/ [lr][hfr]$/, (x) => x.toUpperCase()); return s[0].toUpperCase() + s.slice(1); };
const label = (n: string) => (partForNode(n, vehicle.parts)?.name ?? pretty(n)) + (n.endsWith("__rh") ? " (RH)" : "");
const systemName = (id: string) => vehicle.systems.find((s) => s.id === id)?.name ?? id;

function ModelView({ model, preselect, onModel }: { model: ModelId; preselect: string | null; onModel: (m: ModelId) => void }) {
  // Imported models are meshopt-compressed by scripts/optimize-glb.ts.
  const { scene } = useLoader(GLTFLoader, MODELS[model].url, (l) => l.setMeshoptDecoder(MeshoptDecoder));
  const credit = MODELS[model].attribution;
  const meshes = useMemo(() => {
    const out: Mesh[] = [];
    scene.traverse((o) => { if ((o as Mesh).isMesh) out.push(o as Mesh); });
    // Optimized files share materials between meshes; highlighting and fading need one per mesh. The loader caches the scene, so do it once.
    out.filter((m) => !m.userData.ownMaterial).forEach((m) => {
      m.material = (m.material as MeshStandardMaterial).clone();
      m.userData.ownMaterial = true;
    });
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
    const out = explodeBySystem(centers, systemOf, radius * 0.5);
    for (const n of ON_SHELL) if (n in out) out[n] = out.standin_body_shell;
    return out;
  }, [meshes, scene, systemOf]);

  const [selected, setSelected] = useState<string | null>(preselect);
  const [zoomed, setZoomed] = useState(!!preselect);
  const [exploded, setExploded] = useState(false);
  const [seeThrough, setSeeThrough] = useState(false);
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
  const hasBody = meshes.some((m) => isBody(m.name));

  return (
    <main className="v3d">
      <h1 className="sr-only">3D viewer</h1>
      <div className="v3d-stage">
        <div className="v3d-canvas">
          <Canvas shadows camera={{ position: [4, 1.5, 4.2], fov: 32 }} dpr={[1, 2]}>
            <Studio scene={scene} floor={!exploded} />
            <Model scene={scene} meshes={meshes} offsets={offsets} selected={selected} hidden={hidden} systemOf={systemOf} exploded={exploded} seeThrough={seeThrough} onSelect={select} />
            <Controls frame={frame} offsets={offsets} exploded={exploded} pad={zoomed && selected ? 3 : 1} />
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
          {hasBody && <button type="button" aria-pressed={seeThrough} onClick={() => setSeeThrough(!seeThrough)}>See-through body</button>}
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
