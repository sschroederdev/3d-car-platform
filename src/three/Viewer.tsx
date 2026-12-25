import { memo, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import NativeSelect from "@mui/material/NativeSelect";
import OutlinedInput from "@mui/material/OutlinedInput";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import { ChevronDown } from "lucide-react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box3, DirectionalLight, Group, MathUtils, Mesh, MeshStandardMaterial, NeutralToneMapping, Object3D, PerspectiveCamera, PMREMGenerator, Sphere, Vector3, type LoadingManager, type Texture } from "three";
import catalog from "virtual:catalog";
import { href } from "../lib/router";
import { disposeStudio, studioScene } from "./studio";
import { baseNode, explodeBySystem, explodeCar, groupBySystem, inCabin, isBody, modelForNode, partForNode, type Vec3 } from "./logic";
import MODELS from "virtual:car-models";
import { MODEL_FILES, modelFile } from "./file";
import { fullShape, lightShape, mmPerPixel, useDetailLevel, wantsFull, wear } from "./detailLevel";
import { drawMerged, mergeMeshes, type Merged } from "./merge";
import { FordNumbers } from "../ui/FordNumber";
import { Panel, Stage } from "../ui/Stage";

type ModelId = string;
// The exact car, on the owner's machine only. It replaces the stand-in's exterior; the parts inside stay.
const LOCAL_CAR = __LOCAL_CAR__ ? "/local-models/crestline.glb" : null;
const SEE_THROUGH = 0.12;
// eslint-disable-next-line react-refresh/only-export-components -- shared with StepView
export const HOME: Vec3 = [4, 1.5, 4.2], FOV = 32;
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

const target = new Vector3();

export function Model({ scene, meshes, merged, full, shown, offsets, selected, exploded, seeThrough, bodyOnly, onSelect, focus, gone }: {
  scene: Object3D; meshes: Mesh[]; merged: Merged[]; full: boolean; shown: Mesh[]; offsets: Record<string, Vec3>; selected: string | null; exploded: boolean; seeThrough: boolean; bodyOnly: boolean; onSelect: (n: string | null) => void;
  /** Base nodes picked together (a service step), in place of `selected`. Empty picks nothing and fades nothing. */
  focus?: Set<string>;
  /** Meshes that are off the car and out of the picture. */
  gone?: Set<string>;
}) {
  const get = useThree((s) => s.get), invalidate = useThree((s) => s.invalidate);
  // What should be on show, apart from whether the mesh itself or a merged one (merge.ts) draws it.
  const visible = useRef(new Set<Mesh>()), moving = useRef(false);
  const draw = useCallback((together: boolean) => {
    if (together) drawMerged(merged, (m) => visible.current.has(m));
    else { merged.forEach((s) => { s.mesh.visible = false; }); meshes.forEach((m) => { m.visible = visible.current.has(m); }); }
  }, [merged, meshes]);
  useEffect(() => {
    const on = new Set(shown);
    // Hidden meshes are still hit by the raycaster, so that goes too.
    meshes.forEach((m) => { if (!on.has(m)) { m.visible = false; m.raycast = () => {}; } });
  }, [meshes, shown]);
  // The shadows hold still with the car, so they are drawn again only when a part moves, fades or appears.
  useEffect(() => { const { shadowMap } = get().gl; shadowMap.autoUpdate = false; return () => { shadowMap.autoUpdate = true; }; }, [get]);
  useEffect(() => { visible.current.clear(); shown.forEach((m) => {
    const finish = m.userData.finish as MeshStandardMaterial, own = finish.opacity;
    const picked = focus ? focus.size > 0 : !!selected;
    const on = focus ? !focus.size || focus.has(baseNode(m.name)) : !selected || baseNode(m.name) === baseNode(selected!);
    const faded = seeThrough && isBody(m.name) && !(picked && on);
    const base = faded ? Math.min(own, SEE_THROUGH) : picked && on ? Math.max(own, 0.7) : own; // glass too, or a picked window stays invisible
    // The simple parts inside were not shaped for the exact car, so they stay out of sight until it is opened up.
    const drawn = !gone?.has(m.name) && (!m.userData.inside || seeThrough || exploded || picked);
    if (drawn) visible.current.add(m);
    // A faded body lets taps reach the parts inside. Hidden meshes are still hit by the raycaster too.
    m.raycast = drawn && !(isBody(m.name) && (seeThrough || (picked && !bodyOnly))) ? Mesh.prototype.raycast : () => {};
    m.material = lookOf(finish, inCabin(m.name), get().scene.environment, {
      transparent: !on || base < 1,
      opacity: on ? base : Math.min(base, isBody(m.name) && !bodyOnly ? 0.05 : 0.15),
      depthWrite: on && base === 1,
      emissive: on && picked ? 0x882222 : 0,
    });
    m.castShadow = on && base === 1;
    m.receiveShadow = true;
  });
  // Merged meshes hold the light version at rest, so parts on the move and a car shown in full are drawn one by one.
  moving.current = true;
  draw(false);
  get().gl.shadowMap.needsUpdate = true;
  invalidate();
  }, [get, invalidate, draw, shown, selected, exploded, seeThrough, bodyOnly, focus, gone, full]);

  // Frames are only drawn on demand, so motion asks for the next one until every part is in place.
  useFrame((_, dt) => {
    if (!moving.current) return;
    const step = Math.min(1, Math.min(dt, 1 / 30) * 8), { gl } = get();
    let left = false;
    for (const m of shown) {
      target.copy(m.userData.base);
      if (exploded) { const o = offsets[m.name]; target.x += o[0]; target.y += o[1]; target.z += o[2]; }
      const far = m.position.distanceToSquared(target);
      if (far === 0) continue;
      if (far < 1e-6) m.position.copy(target);
      else { m.position.lerp(target, step); left = true; }
      gl.shadowMap.needsUpdate = true;
    }
    if (left) { invalidate(); return; }
    moving.current = false;
    if (!full) draw(true);
  });

  return (
    <primitive
      object={scene}
      onClick={(e: { delta: number; object: Mesh; stopPropagation: () => void }) => {
        if (e.delta > 6) return; // a drag to orbit, not a tap
        e.stopPropagation();
        onSelect(isBody(e.object.name) && !bodyOnly ? null : e.object.name);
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

/** `view`, when given, is the direction to look from (toward the framed parts); otherwise the camera keeps its current angle. */
export function Controls({ frame, offsets, exploded, inside, pad, view, onNear }: { frame: Mesh[]; offsets: Record<string, Vec3>; exploded: boolean; inside: boolean; pad: number; view?: Vec3; onNear: (near: boolean) => void }) {
  const { camera, gl, size, get, invalidate } = useThree(), dpr = useThree((s) => s.viewport.dpr);
  const controls = useMemo(() => {
    const c = new OrbitControls(camera, gl.domElement);
    // Orbiting a point just ahead of the eye turns the head; the minus makes the view follow the finger.
    if (inside) Object.assign(c, { enableZoom: false, enablePan: false, rotateSpeed: -0.4 });
    return c;
  }, [camera, gl, inside]);
  useEffect(() => () => controls.dispose(), [controls]);
  // Every move of the camera draws one frame, and decides whether it is close enough to need the full model.
  const near = useRef(false);
  const look = useCallback(() => {
    const mm = inside ? 0 : mmPerPixel(camera.position.distanceTo(controls.target), (camera as PerspectiveCamera).fov, size.height * dpr);
    if (wantsFull(mm, near.current) !== near.current) onNear(near.current = !near.current);
    invalidate();
  }, [camera, controls, size, dpr, inside, onNear, invalidate]);
  useEffect(() => {
    controls.addEventListener("change", look);
    look();
    return () => controls.removeEventListener("change", look);
  }, [controls, look]);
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
    const dir = view ? new Vector3(...view).normalize() : cam.position.clone().sub(controls.target).normalize();
    // Any turn of the car must fit the width, but a long low car needs less height than its full radius.
    const tall = Math.min(radius, (box.max.y - box.min.y) / 2 + radius * Math.abs(dir.y));
    cam.position.copy(center).addScaledVector(dir, pad * Math.max(radius / Math.sin(hfov / 2), tall / Math.sin(vfov / 2)));
    controls.target.copy(center);
    controls.update();
    look();
  }, [camera, controls, frame, offsets, exploded, inside, size, pad, view, look]);
  return null;
}

/** A car photo studio's reflections (studio.ts), one key light and a soft shadow on the floor. The reflection map is generated on the device, so nothing is fetched. */
export function Studio({ scene, floor }: { scene: Object3D; floor: boolean }) {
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
const label = (n: string) => (partForNode(n, catalog.parts)?.name ?? pretty(baseNode(n))) + (n.endsWith("__rh") ? " (RH)" : "");
const withoutUrl = (s = "unknown") => s.replace(/ \(http.*\)$/, "");
const inData = (n: string) => !!partForNode(n, catalog.parts);

/** Reads a model file, unpacking it first when the build has gzipped it. */
class CarLoader extends GLTFLoader {
  constructor(manager?: LoadingManager) { super(manager); this.setMeshoptDecoder(MeshoptDecoder); }
  override load(url: string, onLoad: (g: GLTF) => void, _onProgress?: unknown, onError?: (e: unknown) => void) {
    modelFile(url).then((bytes) => this.parseAsync(bytes, "")).then(onLoad, onError);
  }
}

/** The merged meshes of a loaded file, kept with it. */
const mergedOf = new WeakMap<Object3D, Merged[]>();

/** Load a model, and on the owner's machine the exact car over it, as one scene with one list of meshes. `near` asks for the full version. */
// eslint-disable-next-line react-refresh/only-export-components -- shared with StepView
export function useCar(model: ModelId, near: boolean) {
  const exact = model === "car" ? LOCAL_CAR : null, files = MODEL_FILES[model];
  // Imported models are meshopt-compressed by scripts/optimize-glb.ts.
  const gltfs = useLoader(CarLoader, exact ? [files.light, exact] : [files.light]);
  const { scene, meshes, merged } = useMemo(() => {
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
        if (!m.userData.shape) {
          // Without a second file (the dev server), the one there is counts as full.
          const shape = files.full ? m.userData.light = lightShape(m) : fullShape(m);
          wear(m, shape);
        }
        // Another view may have left it anywhere, in either version.
        wear(m, m.userData.light ?? m.userData.shape);
        m.position.copy(m.userData.base);
        kept.set(m.name, m);
      }
    });
    const meshes = [...kept.values()];
    let merged = mergedOf.get(gltfs[0].scene);
    if (!merged) mergedOf.set(gltfs[0].scene, merged = exact ? [] : mergeMeshes(meshes, (m) => m.parent?.name ?? ""));
    scene.add(...merged.map((s) => s.mesh));
    return { scene, meshes, merged };
  }, [gltfs, files, exact]);
  const load = useMemo(() => (files.full ? () => new CarLoader().loadAsync(files.full!) : undefined), [files]);
  const { full, loading } = useDetailLevel(meshes, near, load);
  useLayoutEffect(() => { for (const m of meshes) if (m.userData.light) wear(m, (full && m.userData.full) || m.userData.light); }, [meshes, full]);
  // A car with only one version is merged in that version, so it never has to be drawn apart for being full.
  return { exact, gltfs, scene, meshes, merged, full: full && !!files.full, loading };
}

function ModelView({ model, preselect, onModel }: { model: ModelId; preselect: string | null; onModel: (m: ModelId) => void }) {
  const [near, setNear] = useState(false);
  const { exact, gltfs, scene, meshes, merged, full, loading } = useCar(model, near);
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
  const offsets = useMemo(() => {
    const systemOf = Object.fromEntries(Object.entries(bySystem).flatMap(([id, ns]) => ns.map((n) => [n, id])));
    const centers = Object.fromEntries(shown.map((m) => [m.name, new Box3().setFromObject(m).getCenter(new Vector3()).toArray()]));
    const own = Object.fromEntries(shown.filter((m) => m.userData.out).map((m) => [m.name, m.userData.out as Vec3]));
    // The whole car comes apart in layers (body, engine, chassis); one system on its own spreads out part by part.
    const out = system ? explodeBySystem(centers, systemOf, new Box3().setFromObject(scene).getBoundingSphere(new Sphere()).radius * 0.5, own)
      : explodeCar(Object.keys(centers), systemOf, own);
    for (const n of ON_SHELL) if (n in out) out[n] = out.standin_body_shell;
    return out;
  }, [shown, bySystem, scene, system]);

  const [exploded, setExploded] = useState(false);
  const [seeThrough, setSeeThrough] = useState(false);
  const [inside, setInside] = useState(false);
  const goInside = () => { setInside(!inside); setSystem(""); setSelected(null); setExploded(false); setSeeThrough(false); };
  const details = useRef<HTMLElement>(null);
  // The list is long, so picking from it brings the part's details back into view.
  const pickPart = useCallback((n: string) => { setInside(false); setSelected(n); requestAnimationFrame(() => details.current?.scrollIntoView({ block: "nearest" })); }, []);
  const pickSystem = (id: string) => { setSystem(id); setInside(false); setSelected(null); setSeeThrough(false); };
  const frame = useMemo(() => (selected ? shown.filter((m) => baseNode(m.name) === baseNode(selected)) : shown), [shown, selected]);
  const part = selected ? partForNode(selected, catalog.parts) : undefined;
  const { parts: basisOf } = MODELS[model], basis = selected ? basisOf?.[baseNode(selected)] : undefined;
  const hasBody = shown.some((m) => isBody(m.name)), hasCabin = !!exact || meshes.some((m) => m.name.startsWith("standin_cabin_"));
  const credit = MODELS[model].attribution;
  const stated = exact ? (gltfs[1].asset.extras as Record<string, string> | undefined) : undefined;

  return (
    <>
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Stage note={loading ? "Loading fine detail" : undefined}>
          <Canvas frameloop="demand" shadows camera={{ position: HOME, fov: FOV }} dpr={[1, 2]} gl={{ toneMapping: NeutralToneMapping }} onPointerMissed={() => setSelected(null)}>
            <Studio scene={scene} floor={!exploded && !system} />
            <Model scene={scene} meshes={meshes} merged={merged} full={full} shown={shown} offsets={offsets} selected={selected} exploded={exploded} seeThrough={seeThrough} bodyOnly={system === "body"} onSelect={inside ? () => {} : setSelected} />
            <Controls frame={frame} offsets={offsets} exploded={exploded} inside={inside} pad={selected ? 3 : 1} onNear={setNear} />
          </Canvas>
        </Stage>
        {credit && (
          <Typography variant="caption" color="textSecondary" sx={{ px: 5, py: 2, borderTop: 1, borderColor: "divider" }}>
            Based on <a href={credit.source}>{credit.title}</a> by {credit.authorUrl ? <a href={credit.authorUrl}>{credit.author}</a> : credit.author},
            licensed under <a href={credit.licenseUrl}>{credit.license}</a>. Changed here: fewer polygons and a compressed file.
          </Typography>
        )}
        {__LOCAL_CAR__ && stated && (
          <Typography variant="caption" color="textSecondary" sx={{ px: 5, py: 2, borderTop: 1, borderColor: "divider" }}>
            Model file: "{stated.title}" by {withoutUrl(stated.author)}. It states the license {withoutUrl(stated.license)}, which is not verified. Shown on this computer only.
          </Typography>
        )}
      </Box>
      <Panel>
        {Object.keys(MODELS).length > 1 && (
          <ToggleButtonGroup exclusive aria-label="Model" value={model} onChange={(_, id: ModelId | null) => id && onModel(id)}>
            {Object.keys(MODELS).map((id) => <ToggleButton key={id} value={id}>{MODELS[id].label}</ToggleButton>)}
          </ToggleButtonGroup>
        )}
        {Object.keys(bySystem).length > 1 && (
          <FormControl fullWidth>
            <InputLabel htmlFor="v3d-system" shrink>Show</InputLabel>
            <NativeSelect id="v3d-system" value={system} onChange={(e) => pickSystem(e.target.value)} input={<OutlinedInput notched label="Show" />}>
              <option value="">Whole car</option>
              {catalog.systems.filter((s) => bySystem[s.id]).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </NativeSelect>
          </FormControl>
        )}
        <Box sx={{ display: "grid", gridAutoFlow: "column", gridAutoColumns: "1fr", gap: 2 }}>
          {hasCabin && <ToggleButton value="inside" selected={inside} onChange={goInside}>Interior</ToggleButton>}
          {hasBody && <ToggleButton value="through" selected={seeThrough} onChange={() => { setInside(false); setSeeThrough(!seeThrough); }}>See-through</ToggleButton>}
          <ToggleButton value="exploded" selected={exploded} onChange={() => { setInside(false); setExploded(!exploded); }}>Exploded</ToggleButton>
        </Box>
        <Box ref={details} aria-live="polite" sx={{ scrollMargin: "20px", display: "grid", gap: 2, "& p": { m: 0, fontSize: 14, lineHeight: "20px", color: "text.secondary" } }}>
          {selected
            ? <>
              <Typography variant="h2">{label(selected)}</Typography>
              {part && <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3, mb: 1, fontSize: 16 }}><FordNumbers list={part.ford_numbers} /></Box>}
              {basisOf && !part && <p>Shown for context. It is not in the parts list.</p>}
              {basisOf && <p>{basis?.sourced ? `Published: ${basis.sourced} The rest of the size and shape is estimated.`
                : "Size and shape are estimated. No published figures were found."}</p>}
              {basis?.need && <p>To make it exact: {basis.need}</p>}
              <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                {part && <Button variant="contained" href={href.part(part.id)}>Part details</Button>}
                <Button onClick={() => setSelected(null)}>Clear</Button>
              </Box>
            </>
            : inside ? <p>Drag to look around.</p>
            : <p>Drag to turn, pinch or scroll to zoom. {hasBody && !system && !seeThrough && !exploded ? "Turn on See-through to tap the parts inside." : "Tap a part to see its name."}</p>}
        </Box>
        <PartPicker meshes={shown} selected={selected} onPick={pickPart} />
        <Typography variant="caption" color="textSecondary">{exact ? inside ? "This cabin has no gauges, radio or pedals." : "The parts inside are simple stand-ins. Their shapes and placement are approximate." : MODELS[model].note}</Typography>
      </Panel>
    </>
  );
}

const Names = styled("ul")(({ theme }) => ({
  listStyle: "none", margin: 0, padding: 0,
  "& li": { contentVisibility: "auto", containIntrinsicSize: "auto 36px" },
  "& button": { width: "100%", minHeight: 36, padding: theme.spacing(2, 3), border: 0, borderRadius: 8, background: "none", font: "inherit", fontSize: 14, lineHeight: "20px", color: "inherit", textAlign: "left", cursor: "pointer" },
  "& button:hover": { background: theme.palette.action.hover },
  "& button[aria-pressed=true]": { background: theme.palette.secondary.main },
  "@media (pointer: coarse)": { "& button": { minHeight: 44 } },
}));

/** Every named part in view, for finding one that is hard to tap. */
const PartPicker = memo(function PartPicker({ meshes, selected, onPick }: { meshes: Mesh[]; selected: string | null; onPick: (name: string) => void }) {
  const names = useMemo(() => meshes.filter((m) => inData(m.name) && baseNode(m.name) === m.name).map((m) => ({ id: m.name, text: label(m.name) })).sort((a, b) => a.text.localeCompare(b.text)), [meshes]);
  const [open, setOpen] = useState(false);
  return (
    <Accordion expanded={open} onChange={(_, e) => setOpen(e)} slotProps={{ transition: { unmountOnExit: true, timeout: 0 } }} sx={{ borderTop: 1, borderColor: "divider" }}>
      <AccordionSummary expandIcon={<ChevronDown size={18} strokeWidth={1.5} aria-hidden />} sx={{ minHeight: 48 }}>
        <Typography component="span" sx={{ fontWeight: 500, flex: 1 }}>Parts in view</Typography>
        <Typography component="span" variant="body2" color="textSecondary" sx={{ lineHeight: "24px", pr: 2 }}>{names.length}</Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ mx: -3, pb: 3 }}>
        <Names>{names.map((n) => <li key={n.id}><button type="button" aria-pressed={n.id === selected} onClick={() => onPick(n.id)}>{n.text}</button></li>)}</Names>
      </AccordionDetails>
    </Accordion>
  );
});

export default function Viewer() {
  const [preselect, setPreselect] = useState(() => new URLSearchParams(location.hash.split("?")[1]).get("part"));
  const [model, setModel] = useState<ModelId>(() => (preselect && modelForNode(preselect, MODELS)) || "car");
  const pickModel = (m: ModelId) => { setPreselect(null); setModel(m); };
  return (
    <Suspense fallback={<><Stage note="Loading the car" busy /><Panel /></>}>
      <ModelView key={model} model={model} preselect={preselect} onModel={pickModel} />
    </Suspense>
  );
}
