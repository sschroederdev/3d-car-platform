import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Box3, BoxHelper, Group, Mesh, Object3D, PerspectiveCamera, PMREMGenerator, Sphere, Vector3 } from "three";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { partForNode } from "../three/logic";
import { shortcut } from "./keys";
import { splitMesh } from "./split";
import { freeNodeName, partsTree } from "./tree";
import "../three/viewer.css";
import "./editor.css";

type Mode = "translate" | "rotate" | "scale";
const STANDIN = "/models/car-standin.glb";
// The owner's converted car (npm run local:car) opens first on the dev server, else the stand-in.
const START = __LOCAL_CAR__ ? "/local-models/crestline.glb" : STANDIN;

const loader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const loadUrl = (url: string) => loader().loadAsync(url).then((g) => g.scene);
const loadFile = async (f: File) => (await loader().parseAsync(await f.arrayBuffer(), "")).scene;

const isMesh = (o: Object3D): o is Mesh => (o as Mesh).isMesh === true;
const allNames = (root: Object3D) => { const s = new Set<string>(); root.traverse((o) => s.add(o.name)); return s; };

function Viewport({ root, selected, mode, onSelect, onChange }: {
  root: Object3D; selected: Object3D | null; mode: Mode; onSelect: (o: Object3D | null) => void; onChange: () => void;
}) {
  const { camera, gl, scene } = useThree();
  const orbit = useMemo(() => new OrbitControls(camera, gl.domElement), [camera, gl]);
  const gizmo = useMemo(() => new TransformControls(camera, gl.domElement), [camera, gl]);
  const box = useMemo(() => new BoxHelper(new Object3D(), 0xd9822b), []);
  useEffect(() => {
    const helper = gizmo.getHelper();
    scene.add(helper, box);
    const drag = (e: { value: unknown }) => { orbit.enabled = !e.value; if (!e.value) onChange(); };
    gizmo.addEventListener("dragging-changed", drag);
    return () => { gizmo.removeEventListener("dragging-changed", drag); scene.remove(helper, box); gizmo.dispose(); orbit.dispose(); };
  }, [gizmo, orbit, scene, box, onChange]);
  useEffect(() => { if (selected) gizmo.attach(selected); else gizmo.detach(); Object.assign(box, { visible: !!selected }); }, [gizmo, selected, box]);
  useEffect(() => gizmo.setMode(mode), [gizmo, mode]);
  // Frame the whole file when a new one opens.
  useEffect(() => {
    const { center, radius } = new Box3().setFromObject(root).getBoundingSphere(new Sphere());
    if (!isFinite(radius) || radius === 0) return;
    const cam = camera as PerspectiveCamera;
    Object.assign(cam, { near: radius / 100, far: radius * 100 }).updateProjectionMatrix();
    cam.position.copy(center).add(new Vector3(1, 0.5, 1.1).multiplyScalar(radius * 1.6));
    orbit.target.copy(center); orbit.update();
  }, [root, camera, orbit]);
  useFrame(() => {
    // An edit can take the attached object out of the scene a frame before React detaches it.
    let top = gizmo.object;
    while (top?.parent) top = top.parent;
    if (top && top !== scene) gizmo.detach();
    if (selected) box.setFromObject(selected);
  });
  return (
    <primitive
      object={root}
      onClick={(e: { delta: number; object: Object3D; stopPropagation: () => void }) => {
        if (e.delta > 6 || gizmo.dragging) return;
        e.stopPropagation();
        onSelect(e.object);
      }}
    />
  );
}

function Lights() {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new PMREMGenerator(gl), env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [get]);
  return <directionalLight position={[3, 6, 4]} intensity={1.5} />;
}

function Outliner({ node, depth, selected, onSelect }: { node: Object3D; depth: number; selected: Object3D | null; onSelect: (o: Object3D) => void }) {
  return (
    <>
      {node.children.map((c) => (
        <li key={c.uuid}>
          <button type="button" aria-pressed={c === selected} style={{ paddingLeft: 8 + depth * 14 }} className={c.visible ? undefined : "ed-hidden"} onClick={() => onSelect(c)}>
            {isMesh(c) ? "" : "▸ "}{c.name || "(unnamed)"}{partForNode(c.name, vehicle.parts) ? " ●" : ""}
          </button>
          {c.children.length > 0 && <ul><Outliner node={c} depth={depth + 1} selected={selected} onSelect={onSelect} /></ul>}
        </li>
      ))}
    </>
  );
}

export default function Editor() {
  const [root, setRoot] = useState<Object3D | null>(null);
  const [file, setFile] = useState(START.split("/").pop()!);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Object3D | null>(null);
  const [mode, setMode] = useState<Mode>("translate");
  const [tab, setTab] = useState<"scene" | "graph">("scene");
  // The scene graph is mutated in place; this counter re-renders the panels after each edit.
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const input = useRef<HTMLInputElement>(null);

  const open = useCallback((p: Promise<Object3D>, name: string) => p.then((scene) => {
    const r = new Group(); r.name = "scene"; r.add(...scene.children);
    setRoot(r); setFile(name); setSelected(null); setError(null);
  }, (e: unknown) => setError(`Could not open ${name}: ${e instanceof Error ? e.message : String(e)}`)), []);
  useEffect(() => { open(loadUrl(START), START.split("/").pop()!); }, [open]);

  // Recomputed every render: the scene is edited in place, so there is nothing stable to memoize on.
  const names = root ? [...allNames(root)] : [];
  const tree = partsTree(vehicle, names);
  const meshNames = root ? names.filter((n) => { const o = root.getObjectByName(n); return o && isMesh(o); }) : [];
  const unlinked = meshNames.filter((n) => !partForNode(n, vehicle.parts)).length;

  const select = (o: Object3D | null) => { setSelected(o); setError(null); bump(); };
  const edit = (fn: () => Object3D | null | void) => { const next = fn(); if (next !== undefined) setSelected(next); bump(); };

  const rename = (name: string) => edit(() => { if (selected) selected.name = name.trim(); });
  /** Names the node after the part and files it under sys_<system> so the 3D viewer's grouping and explode keep working. */
  const linkPart = (id: string) => edit(() => {
    const part = vehicle.parts.find((p) => p.id === id);
    if (!selected || !root || !part) return;
    const taken = allNames(root); taken.delete(selected.name);
    selected.name = freeNodeName(part.geometry_node ?? part.id, taken);
    const sys = `sys_${part.system_id}`;
    let group = root.getObjectByName(sys);
    if (!group) { group = new Group(); group.name = sys; root.add(group); }
    group.attach(selected); // keeps the world position
  });
  const split = () => edit(() => {
    if (!selected || !isMesh(selected)) return;
    const made = splitMesh(selected);
    if (!made.length) { setError(`${selected.name} is one piece already.`); return; }
    setError(null);
    return made[0];
  });
  const remove = () => edit(() => { selected?.removeFromParent(); return null; });
  const toggle = () => edit(() => { if (selected) selected.visible = !selected.visible; });
  /** Copies the stand-in's hardtop roof in. Both files use the app's axes in meters, so it lands roughly in place on a converted car. */
  const addRoof = () => loadUrl(STANDIN).then((s) => {
    const roof = s.getObjectByName("standin_body_roof");
    if (!root || !roof) return;
    roof.name = freeNodeName("standin_body_roof", allNames(root)); // standin_body_ keeps it in the viewer's see-through body
    (root.getObjectByName("sys_body") ?? root).add(roof);
    setMode("translate"); select(roof);
  }, (e: unknown) => setError(`Could not load the stand-in roof: ${String(e)}`));
  const exportGlb = async () => {
    if (!root) return;
    const glb = await new GLTFExporter().parseAsync(root, { binary: true }) as ArrayBuffer;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([glb], { type: "model/gltf-binary" }));
    a.download = file.replace(/\.glb$/i, "") + "-edited.glb";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  // Blender keys: G move, R rotate, S scale, H hide, X or Delete remove, Escape deselect.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const action = shortcut(e);
      if (action === "translate" || action === "rotate" || action === "scale") setMode(action);
      else if (action === "deselect") select(null);
      else if (selected && action === "hide") toggle();
      else if (selected && action === "remove") remove();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });

  const part = selected ? partForNode(selected.name, vehicle.parts) : undefined;

  return (
    <main className="v3d ed">
      <h1 className="sr-only">Model editor</h1>
      <div className="v3d-stage">
        <div className="toolbar ed-toolbar" role="toolbar" aria-label="Editor">
          <button type="button" onClick={() => input.current?.click()}>Open GLB</button>
          <input ref={input} type="file" accept=".glb,model/gltf-binary" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) open(loadFile(f), f.name); e.target.value = ""; }} />
          <button type="button" onClick={exportGlb} disabled={!root}>Export GLB</button>
          <button type="button" onClick={addRoof} disabled={!root}>Add roof</button>
          <span className="ed-sep" />
          {(["translate", "rotate", "scale"] as Mode[]).map((m) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{{ translate: "Move (G)", rotate: "Rotate (R)", scale: "Scale (S)" }[m]}</button>
          ))}
          <span className="ed-file">{file}</span>
        </div>
        <div className="v3d-canvas" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) open(loadFile(f), f.name); }}>
          <Canvas camera={{ position: [4, 1.5, 4.2], fov: 32 }} dpr={[1, 2]} onPointerMissed={() => select(null)}>
            <Lights />
            {root && <Viewport root={root} selected={selected} mode={mode} onSelect={select} onChange={bump} />}
          </Canvas>
        </div>
        {error && <p className="v3d-credit" role="alert">{error}</p>}
      </div>
      <section className="v3d-panel ed-panel">
        {selected ? (
          <div className="ed-props">
            <label>Name <input value={selected.name} onChange={(e) => rename(e.target.value)} /></label>
            <label>Part
              <select value={part?.id ?? ""} onChange={(e) => e.target.value && linkPart(e.target.value)}>
                <option value="">Not linked</option>
                {tree.map((s) => (
                  <optgroup key={s.id} label={s.name}>
                    {s.assemblies.flatMap((a) => a.parts).map(({ part: p }) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            {part && <p><a href={href.part(part.id)}>{part.name}</a>{part.ford_numbers.length > 0 && ` · ${part.ford_numbers.join(", ")}`}</p>}
            <div className="v3d-buttons">
              {isMesh(selected) && <button type="button" onClick={split}>Split loose parts</button>}
              <button type="button" onClick={toggle}>{selected.visible ? "Hide (H)" : "Show (H)"}</button>
              <button type="button" onClick={remove}>Delete (X)</button>
              {selected.parent && selected.parent !== root && <button type="button" onClick={() => select(selected.parent)}>Select parent</button>}
            </div>
          </div>
        ) : (
          <p>Open a GLB or drop one on the view. Click a piece to select it. Nothing leaves this computer; Export GLB saves a copy.</p>
        )}
        <div className="v3d-buttons" role="group" aria-label="Panel">
          <button type="button" aria-pressed={tab === "scene"} onClick={() => setTab("scene")}>Scene</button>
          <button type="button" aria-pressed={tab === "graph"} onClick={() => setTab("graph")}>Parts graph</button>
        </div>
        {root && tab === "scene" && <ul className="ed-tree"><Outliner node={root} depth={0} selected={selected} onSelect={select} /></ul>}
        {root && tab === "graph" && (
          <div className="ed-graph">
            <p>{meshNames.length - unlinked} of {meshNames.length} meshes linked to a part. ● marks linked nodes in Scene.</p>
            {tree.map((s) => (
              <details key={s.id}>
                <summary>{s.name} <span className="ed-count">{s.linked}/{s.total}</span></summary>
                {s.assemblies.map((a) => (
                  <div key={a.key} className="ed-asm">
                    <h3>{a.label}</h3>
                    <ul>
                      {a.parts.map(({ part: p, nodes }) => (
                        <li key={p.id}>
                          <span className={nodes.length ? "ed-linked" : "ed-missing"}>{p.name}</span>
                          {p.ford_numbers[0] && <code>{p.ford_numbers[0]}</code>}
                          {nodes.map((n) => <button key={n} type="button" onClick={() => select(root.getObjectByName(n) ?? null)}>{n}</button>)}
                          {!nodes.length && selected && <button type="button" onClick={() => linkPart(p.id)}>Link selected</button>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </details>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
