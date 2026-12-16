import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box3, DirectionalLight, Group, MathUtils, Mesh, MeshStandardMaterial, NeutralToneMapping, Object3D, PerspectiveCamera, PMREMGenerator, Sphere, Vector3, type Texture } from "three";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { addDetail, hasDetail } from "./detail";
import { disposeStudio, studioScene } from "./studio";
import { boxUv } from "./uv";
import { baseNode, explodeBySystem, groupBySystem, inCabin, isBody, modelForNode, partForNode, physicalNode, type Vec3 } from "./logic";
import MODEL_DATA from "./models.json";
import "./viewer.css";

// Written by scripts/gen-standin.ts (stand-ins) and scripts/import-model.ts (third-party models).
type ModelId = string;
const MODELS = MODEL_DATA as Record<ModelId, {
  label: string; url: string; note?: string; nodes: string[];
  /** What each shape is based on. A modeled part without `sourced` is an estimate. */
  notModeled?: Record<string, string>;
  parts?: Record<string, { sourced?: string; need?: string }>;
  attribution?: { title: string; author: string; authorUrl?: string; source: string; license: string; licenseUrl: string };
}>;
// The exact car, on the owner's machine only. It replaces the stand-in's exterior; the parts inside stay.
const LOCAL_CAR = __LOCAL_CAR__ ? "/local-models/crestline.glb" : null;
const SEE_THROUGH = 0.12;
const HOME: Vec3 = [4, 1.5, 4.2], FOV = 32;
// Interior view: eye height in the front seat, looking at the dash. Meters in the model's axes, placed by eye.
const EYE: Vec3 = [-0.2, 1.22, 0], LOOK: Vec3 = [0.66, 0.97, -0.07];
// The roof keeps most of the studio's light off the seats and the panel. Reflections know nothing of it, so they are turned down in there.
const CABIN_LIGHT = 0.65;
// These sit on the body shell, so the exploded view moves them with it.
const ON_SHELL = ["trim", "glass", "headlamps", "seats", "underbody", "soft_top", "fittings", "lamp_glass", "interior"].map((n) => `standin_body_${n}`);

/** How a mesh is drawn right now: as it is, faded, or picked. */
interface Look { opacity: number; transparent: boolean; depthWrite: boolean; emissive: number }
// Meshes with the same finish and look share one material. Changing materials costs more than drawing a mesh, and the car has hundreds of meshes in some twenty finishes.
const looks = new Map<string, { mat: MeshStandardMaterial; cabin: boolean }>();
function lookOf(finish: MeshStandardMaterial, cabin: boolean, env: Texture | null, look: Look): MeshStandardMaterial {
  const key = [finish.uuid, cabin, ...Object.values(look)].join();
  let l = looks.get(key);
  if (!l) {
    const { emissive, ...rest } = look, mat = finish.clone();
    Object.assign(mat, rest);
    mat.emissive.setHex(emissive);
    looks.set(key, l = { mat, cabin });
    if (cabin) lightCabin(mat, env);
  }
  return l.mat;
}
/** A material's own intensity only counts for its own map, so the cabin gets the studio as a map of its own. */
function lightCabin(mat: MeshStandardMaterial, env: Texture | null) {
  mat.envMap = env;
  mat.envMapIntensity = CABIN_LIGHT;
  mat.needsUpdate = true;
}

function Model({ scene, meshes, shown, offsets, selected, exploded, seeThrough, bodyOnly, onSelect }: {
  scene: Object3D; meshes: Mesh[]; shown: Mesh[]; offsets: Record<string, Vec3>; selected: string | null; exploded: boolean; seeThrough: boolean; bodyOnly: boolean; onSelect: (n: string | null) => void;
}) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const on = new Set(shown);
    // Hidden meshes are still hit by the raycaster, so that goes too.
    meshes.forEach((m) => { if (!on.has(m)) { m.visible = false; m.raycast = () => {}; } });
  }, [meshes, shown]);
  // The shadows hold still with the car, so they are drawn again only when a part moves, fades or appears.
  useEffect(() => { const { shadowMap } = get().gl; shadowMap.autoUpdate = false; return () => { shadowMap.autoUpdate = true; }; }, [get]);
  useEffect(() => { shown.forEach((m) => {
    const finish = m.userData.finish as MeshStandardMaterial, own = finish.opacity;
    const on = !selected || physicalNode(m.name) === physicalNode(selected);
    const faded = seeThrough && isBody(m.name) && !(selected && on);
    const base = faded ? Math.min(own, SEE_THROUGH) : selected && on ? Math.max(own, 0.7) : own; // glass too, or a picked window stays invisible
    // The simple parts inside were not shaped for the exact car, so they stay out of sight until it is opened up.
    m.visible = !m.userData.inside || seeThrough || exploded || !!selected;
    // A faded body lets taps reach the parts inside. Hidden meshes are still hit by the raycaster too.
    m.raycast = m.visible && !(isBody(m.name) && (seeThrough || (selected && !bodyOnly && !exploded))) ? Mesh.prototype.raycast : () => {};
    m.material = lookOf(finish, inCabin(m.name), get().scene.environment, {
      transparent: !on || base < 1,
      opacity: on ? base : Math.min(base, isBody(m.name) && !bodyOnly ? 0.05 : 0.15),
      depthWrite: on && base === 1,
      emissive: on && selected ? 0x882222 : 0,
    });
    m.castShadow = on && base === 1;
    m.receiveShadow = true;
  }); get().gl.shadowMap.needsUpdate = true; }, [get, shown, selected, exploded, seeThrough, bodyOnly]);

  const target = new Vector3(), shift = new Vector3();
  useFrame((_, dt) => shown.forEach((m) => {
    target.copy(m.userData.base);
    if (exploded) target.add(shift.fromArray(offsets[m.name]));
    if (m.position.distanceToSquared(target) < 1e-8) return;
    m.position.lerp(target, Math.min(1, dt * 8));
    get().gl.shadowMap.needsUpdate = true;
  }));

  return (
    <primitive
      object={scene}
      onClick={(e: { delta: number; object: Mesh; stopPropagation: () => void }) => {
        if (e.delta > 6) return; // a drag to orbit, not a tap
        e.stopPropagation();
        onSelect(isBody(e.object.name) && !bodyOnly && !exploded ? null : physicalNode(e.object.name));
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
    // shortcut: assumes every ancestor is an identity transform, true for every GLB so far (the scripts bake transforms).
    box.union(new Box3().setFromObject(m).translate(to.sub(m.position)));
  }
  return box;
}

function Controls({ frame, offsets, exploded, inside, pad }: { frame: Mesh[]; offsets: Record<string, Vec3>; exploded: boolean; inside: boolean; pad: number }) {
  const { camera, gl, size, get } = useThree();
  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    // Orbiting a point just ahead of the eye turns the head; the minus makes the view follow the finger.
    if (inside) Object.assign(c, { enableZoom: false, enablePan: false, rotateSpeed: -0.4 });
    return c;
  }, [camera, gl, inside]);
  useEffect(() => () => controls.dispose(), [controls]);
  useEffect(() => {
    if (!inside) return;
    const cam = get().camera as PerspectiveCamera;
    const eye = new Vector3(...EYE);
    cam.position.copy(eye);
    cam.fov = 70;
    cam.updateProjectionMatrix();
    controls.target.set(...LOOK).sub(eye).setLength(0.01).add(eye);
    controls.update();
    return () => { cam.position.set(...HOME); cam.fov = FOV; cam.updateProjectionMatrix(); };
  }, [get, controls, inside]);
  useEffect(() => {
    if (inside || !frame.length) return;
    const cam = camera as PerspectiveCamera;
    const box = targetBounds(frame, offsets, exploded);
    const { center, radius } = box.getBoundingSphere(new Sphere());
    const vfov = MathUtils.degToRad(cam.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * (size.width / size.height));
    const dir = cam.position.clone().sub(controls.target).normalize();
    // Any turn of the car must fit the width, but a long low car needs less height than its full radius.
    const tall = Math.min(radius, (box.max.y - box.min.y) / 2 + radius * Math.abs(dir.y));
    cam.position.copy(center).addScaledVector(dir, pad * Math.max(radius / Math.sin(hfov / 2), tall / Math.sin(vfov / 2)));
    controls.target.copy(center);
    controls.update();
  }, [camera, controls, frame, offsets, exploded, inside, size, pad]);
  return null;
}

/** A car photo studio's reflections (studio.ts), one key light and a soft shadow on the floor. The reflection map is generated on the device, so nothing is fetched. */
function Studio({ scene, floor }: { scene: Object3D; floor: boolean }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl, scene: root } = get();
    const pmrem = new PMREMGenerator(gl);
    const studio = studioScene(), env = pmrem.fromScene(studio, 0.03);
    disposeStudio(studio);
    root.environment = env.texture;
    root.environmentIntensity = 1;
    const cabin = (map: Texture | null) => { for (const l of looks.values()) if (l.cabin) lightCabin(l.mat, map); };
    cabin(env.texture); // materials kept from an earlier visit
    return () => { cabin(null); root.environment = null; env.dispose(); pmrem.dispose(); };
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

const pretty = (n: string) => { const s = n.replace(/^standin_((body_(?!shell))|cabin_)?/, "").replace(/_/g, " ").replace(/ [lr][hfr]$/, (x) => x.toUpperCase()); return s[0].toUpperCase() + s.slice(1); };
const label = (n: string) => (partForNode(n, vehicle.parts)?.name ?? pretty(baseNode(n))) + (n.endsWith("__rh") ? " (RH)" : "");
const withoutUrl = (s = "unknown") => s.replace(/ \(http.*\)$/, "");
const inData = (n: string) => !!partForNode(n, vehicle.parts);

function ModelView({ model, preselect, onModel }: { model: ModelId; preselect: string | null; onModel: (m: ModelId) => void }) {
  const exact = model === "car" ? LOCAL_CAR : null;
  // Imported models are meshopt-compressed by scripts/optimize-glb.ts.
  const gltfs = useLoader(GLTFLoader, exact ? [MODELS[model].url, exact] : [MODELS[model].url], (l) => l.setMeshoptDecoder(MeshoptDecoder));
  const { scene, meshes } = useMemo(() => {
    const scene = new Group(), kept = new Map<string, Mesh>();
    gltfs.forEach((g, i) => {
      scene.add(g.scene);
      const found: Mesh[] = [];
      g.scene.traverse((o) => { if ((o as Mesh).isMesh) found.push(o as Mesh); });
      // The loader caches the scenes, so everything here must be safe to repeat.
      if (i > 0) for (const [n, m] of kept) {
        if (isBody(n) || n === "standin_steering_wheel" || found.some((f) => f.name === n)) { m.removeFromParent(); kept.delete(n); }
        else m.userData.inside = true;
      }
      for (const m of found) {
        // The file's material stays as it is, for the copies lookOf makes of it.
        // Surface detail (detail.ts) sits on UVs in meters, made here from the positions (uv.ts).
        if (!m.userData.finish) {
          const mat = m.userData.finish = m.material as MeshStandardMaterial;
          if (hasDetail(mat.name)) {
            if (!m.geometry.getAttribute("uv")) { const g = boxUv(m.geometry, m.scale); m.geometry.dispose(); m.geometry = g; }
            if (!mat.roughnessMap) addDetail(mat);
          }
        }
        kept.set(m.name, m);
      }
    });
    return { scene, meshes: [...kept.values()] };
  }, [gltfs]);
  const bySystem = useMemo(() => groupBySystem(meshes.map((m) => {
    const ancestors: string[] = [];
    m.traverseAncestors((a) => ancestors.push(a.name));
    return { name: m.name, ancestors };
  })), [meshes]);
  const start = meshes.some((m) => m.name === preselect) ? preselect : null;
  const [selected, setSelected] = useState(start);
  // A part opened from its own page starts with only its system in view: most parts sit deep inside the car.
  const [system, setSystem] = useState(() => (start && Object.keys(bySystem).find((id) => bySystem[id].includes(start))) || "");
  const shown = useMemo(() => {
    const names = new Set(bySystem[system]);
    return system ? meshes.filter((m) => names.has(m.name)) : meshes;
  }, [meshes, bySystem, system]);
  const fullOffsets = useMemo(() => {
    const systemOf = Object.fromEntries(Object.entries(bySystem).flatMap(([id, ns]) => ns.map((n) => [n, id])));
    // The loader caches the meshes, so they may still sit where an earlier exploded view left them.
    meshes.forEach((m) => { m.position.copy(m.userData.base ??= m.position.clone()); });
    const centers = Object.fromEntries(shown.map((m) => [m.name, new Box3().setFromObject(m).getCenter(new Vector3()).toArray()]));
    const own = Object.fromEntries(shown.filter((m) => m.userData.out).map((m) => [m.name, m.userData.out as Vec3]));
    const radius = new Box3().setFromObject(scene).getBoundingSphere(new Sphere()).radius;
    const out = explodeBySystem(centers, systemOf, radius * 0.5, own);
    for (const n of ON_SHELL) if (n in out) out[n] = out.standin_body_shell;
    return out;
  }, [meshes, shown, bySystem, scene]);

  const [spread, setSpread] = useState(100);
  const offsets = useMemo(() => Object.fromEntries(Object.entries(fullOffsets).map(([name, offset]) =>
    [name, offset.map((v) => v * spread / 100) as Vec3])), [fullOffsets, spread]);

  const [exploded, setExploded] = useState(false);
  const [seeThrough, setSeeThrough] = useState(false);
  const [inside, setInside] = useState(false);
  const goInside = () => { setInside(!inside); setSystem(""); setSelected(null); setExploded(false); setSeeThrough(false); };
  const pickSystem = (id: string) => { setSystem(id); setInside(false); setSelected(null); setSeeThrough(false); };
  const selectionTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const title = selectionTitle.current;
    if (selected && title) {
      title.focus({ preventScroll: true });
      title.closest(".v3d-panel")?.scrollTo(0, 0);
    }
  }, [selected]);
  const frame = useMemo(() => (selected ? shown.filter((m) => physicalNode(m.name) === physicalNode(selected)) : shown), [shown, selected]);
  const part = selected ? partForNode(selected, vehicle.parts) : undefined;
  const { parts: basisOf } = MODELS[model], basis = selected ? basisOf?.[baseNode(selected)] : undefined;
  const hasBody = shown.some((m) => isBody(m.name)), hasCabin = !!exact || meshes.some((m) => m.name.startsWith("standin_cabin_"));
  const credit = MODELS[model].attribution;
  const stated = exact ? (gltfs[1].asset.extras as Record<string, string> | undefined) : undefined;

  return (
    <main className="v3d">
      <h1 className="sr-only">3D viewer</h1>
      <div className="v3d-stage">
        <div className="v3d-canvas">
          <Canvas shadows camera={{ position: HOME, fov: FOV }} dpr={[1, 2]} gl={{ toneMapping: NeutralToneMapping }} onPointerMissed={() => setSelected(null)}>
            <Studio scene={scene} floor={!exploded && !system} />
            <Model scene={scene} meshes={meshes} shown={shown} offsets={offsets} selected={selected} exploded={exploded} seeThrough={seeThrough} bodyOnly={system === "body"} onSelect={inside ? () => {} : setSelected} />
            <Controls frame={frame} offsets={offsets} exploded={exploded} inside={inside} pad={selected ? 3 : 1} />
          </Canvas>
        </div>
        {credit && (
          <p className="v3d-credit">
            Based on <a href={credit.source}>{credit.title}</a> by {credit.authorUrl ? <a href={credit.authorUrl}>{credit.author}</a> : credit.author},
            licensed under <a href={credit.licenseUrl}>{credit.license}</a>. Changed here: fewer polygons and a compressed file.
          </p>
        )}
        {__LOCAL_CAR__ && stated && (
          <p className="v3d-credit">
            Model file: "{stated.title}" by {withoutUrl(stated.author)}. It states the license {withoutUrl(stated.license)}, which is not verified. Shown on this computer only.
          </p>
        )}
      </div>
      <section className="v3d-panel">
        {Object.keys(MODELS).length > 1 && (
          <div className="v3d-buttons" role="group" aria-label="Model">
            {Object.keys(MODELS).map((id) => (
              <button key={id} type="button" aria-pressed={id === model} onClick={() => onModel(id)}>{MODELS[id].label}</button>
            ))}
          </div>
        )}
        {Object.keys(bySystem).length > 1 && (
          <label className="v3d-system">
            Show
            <select value={system} onChange={(e) => pickSystem(e.target.value)}>
              <option value="">Whole car</option>
              {vehicle.systems.filter((s) => bySystem[s.id]).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
        )}
        <div aria-live="polite">
          {selected
            ? <>
              <h2 ref={selectionTitle} tabIndex={-1}>{part ? <a href={href.part(part.id)}>{label(selected)}</a> : label(selected)}</h2>
              <button type="button" onClick={() => setSelected(null)}>Clear selection</button>
              {basisOf && !part && <p>Shown for context. It is not in the parts list.</p>}
              {basisOf && <p>{basis?.sourced ? `Published: ${basis.sourced} The rest of the size and shape is estimated.`
                : "Size and shape are estimated. No published figures were found."}</p>}
              {basis?.need && <p>To make it exact: {basis.need}</p>}
            </>
            : inside ? <p>Drag to look around.</p>
            : <p>Drag to turn, pinch or scroll to zoom. {hasBody && !system && !seeThrough && !exploded ? <>Turn on <span className="v3d-term">See-through</span> to tap the parts inside.</> : "Tap a part to see its name."}</p>}
        </div>
        <div className="v3d-buttons">
          {hasCabin && <button type="button" aria-pressed={inside} onClick={goInside}>Interior</button>}
          {hasBody && <button type="button" aria-pressed={seeThrough} onClick={() => { setInside(false); setSeeThrough(!seeThrough); }}>See-through</button>}
          <button type="button" aria-pressed={exploded} onClick={() => { setInside(false); setExploded(!exploded); }}>Exploded</button>
        </div>
        {exploded && <div className="v3d-spread">
          <label htmlFor="v3d-spacing">Spacing</label>
          <input id="v3d-spacing" type="range" min="10" max="250" step="5" value={spread}
            aria-valuetext={spread + "%"} onChange={(e) => setSpread(e.currentTarget.valueAsNumber)} />
          <output>{spread}%</output>
          <button type="button" onClick={() => setSpread(100)}>Reset spacing</button>
        </div>}
        <details className="sys">
          <summary>Parts in this model</summary>
          <ul className="v3d-nodes">
            {shown.filter((m) => inData(m.name) && physicalNode(m.name) === m.name).map((m) => (
              <li key={m.name}>
                <button type="button" aria-pressed={!!selected && m.name === physicalNode(selected)} onClick={() => { setInside(false); setSelected(m.name); }}>{label(m.name)}</button>
              </li>
            ))}
          </ul>
        </details>
        {MODELS[model].notModeled && <details className="sys">
          <summary>Why some catalog parts are absent</summary>
          {Object.entries(MODELS[model].notModeled!).map(([id, reason]) => (
            <p key={id}><a href={href.part(id)}>{vehicle.parts.find((p) => p.id === id)?.name ?? pretty(id)}</a> — {reason}</p>
          ))}
        </details>}
        <p className="v3d-note">{exact ? inside ? "This cabin has no gauges, radio or pedals." : "The parts inside are simple stand-ins. Their shapes and placement are approximate." : MODELS[model].note}</p>
      </section>
    </main>
  );
}

export default function Viewer() {
  const [preselect, setPreselect] = useState(() => new URLSearchParams(location.hash.split("?")[1]).get("part"));
  const [model, setModel] = useState<ModelId>(() => (preselect && modelForNode(preselect, MODELS)) || "car");
  const pickModel = (m: ModelId) => { setPreselect(null); setModel(m); };
  return <ModelView key={model} model={model} preselect={preselect} onModel={pickModel} />;
}
