import { useLayoutEffect, useMemo, useState } from "react";
import Box from "@mui/material/Box";
import { styled } from "@mui/material/styles";
import { Canvas } from "@react-three/fiber";
import { Box3, NeutralToneMapping, Sphere, Vector3 } from "three";
import { STAGE } from "../theme";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { stepScene } from "../lib/walkthroughs";
import type { Walkthrough } from "../lib/types";
import { Controls, FOV, HOME, Model, Studio, useCar } from "./Viewer";
import MODELS from "virtual:car-models";
import { baseNode, CAR_OWN, groupBySystem, isBody, pieceOf, leaderOf, removalOffset, withCompanions, MOVES_WITH, type Vec3 } from "./logic";

// Every shape a step can name lives in the whole-car model.
const MODEL = "car";
const NODES = new Set(MODELS[MODEL].nodes.map(baseNode));
const partByNode = new Map(vehicle.parts.flatMap((p) => [...(p.more_nodes ?? []), ...(p.geometry_node ? [p.geometry_node] : [])].map((n) => [n, p] as const)).concat(vehicle.parts.map((p) => [p.id, p] as const)));
const nameOf = (n: string) => partByNode.get(n)?.name ?? n.replace(/^standin_/, "").replace(/_/g, " ");
// Parts low in the car are framed from below the sill, the rest from the usual three-quarter view above.
const FROM_ABOVE: Vec3 = [1, 0.36, 1.05], FROM_BELOW: Vec3 = [1, -0.28, 1.2];

/**
 * One walkthrough step in 3D: the step's parts glow and fill the frame, the rest of the car fades back,
 * parts taken off in this or an earlier step sit lifted out beside the car, and a part going back on slides home.
 */
export default function StepView({ w, index }: { w: Walkthrough; index: number }) {
  const [near, setNear] = useState(false);
  const { scene, meshes, merged, full } = useCar(MODEL, near);
  // The caption names what the step names, not the tire and hubcap that ride along with a wheel.
  const raw = useMemo(() => stepScene(w, index, vehicle.parts, vehicle.assemblies, NODES), [w, index]);
  const s = useMemo(() => {
    return { ...raw, focus: withCompanions(raw.focus), off: withCompanions(raw.off), refit: withCompanions(raw.refit), context: withCompanions(raw.context) };
  }, [raw]);

  // Where each piece goes when it comes off, worked out once from the resting positions.
  const { away, outOf, carBottom, carHeight, carSide } = useMemo(() => {
    const car = new Box3();
    meshes.forEach((m) => car.union(new Box3().setFromObject(m)));
    const carCenter = car.getCenter(new Vector3()).toArray() as Vec3;
    const pieces = new Map<string, { box: Box3; own?: Vec3 }>();
    for (const m of meshes) {
      const p = pieces.get(pieceOf(m.name)) ?? { box: new Box3() };
      p.box.union(new Box3().setFromObject(m));
      p.own ??= m.userData.out as Vec3 | undefined;
      pieces.set(pieceOf(m.name), p);
    }
    const away = new Map<string, Vec3>();
    for (const [k, p] of pieces) {
      const { center, radius } = p.box.getBoundingSphere(new Sphere());
      away.set(k, removalOffset(center.toArray() as Vec3, carCenter, radius, p.own));
    }
    const outOf = new Map([...pieces].map(([k, p]) => [k, p.own]));
    return { away, outOf, carBottom: car.min.y, carHeight: car.max.y - car.min.y, carSide: carCenter[2] };
  }, [meshes]);

  const focus = useMemo(() => new Set([...s.focus, ...withCompanions(s.via.map((v) => v.node))]), [s]);
  // Only the systems the job works in are drawn, with the body as a faint outline, so lamps and trim from other systems do not stand in front of the work.
  const systemOf = useMemo(() => Object.fromEntries(Object.entries(groupBySystem(meshes.map((m) => {
    const ancestors: string[] = [];
    m.traverseAncestors((a) => ancestors.push(a.name));
    return { name: m.name, ancestors };
  }))).flatMap(([id, ns]) => ns.map((n) => [n, id]))), [meshes]);
  const shown = useMemo(() => {
    // The systems of what this step touches; a step that names nothing shows the systems of the whole job.
    const used = new Set(focus.size || s.off.length ? [...focus, ...s.off, ...s.refit] : s.context);
    const systems = new Set(meshes.filter((m) => used.has(baseNode(m.name))).map((m) => systemOf[m.name]));
    return meshes.filter((m) => isBody(m.name) || systems.has(systemOf[m.name]));
  }, [meshes, focus, s, systemOf]);
  // A unit that is off moves in one piece while a step names it. Once it is apart, its pieces spread out around the place where it lies, close enough to see how they go together.
  const awayOf = useMemo(() => {
    const named = new Set([...raw.focus, ...raw.removing, ...raw.refit]), units = [...raw.off, ...raw.refit];
    return (name: string): Vec3 => {
      const unit = leaderOf(baseNode(name), units), own = away.get(pieceOf(name))!;
      const at = unit && (away.get(unit) ?? away.get(MOVES_WITH[unit][0]));
      if (!at) return own;
      const out = outOf.get(pieceOf(name));
      return named.has(unit) || !out ? at : at.map((v, i) => v + out[i] * CAR_OWN) as Vec3;
    };
  }, [raw, away, outOf]);
  const offSet = useMemo(() => new Set([...s.off, ...s.refit]), [s]);
  const offsets = useMemo(() => Object.fromEntries(meshes.map((m) => [m.name, s.off.includes(baseNode(m.name)) ? awayOf(m.name) : [0, 0, 0] as Vec3])), [meshes, s, awayOf]);
  // A part taken off in an earlier step is out of the way; it comes back into view when a step works on it or refits it.
  const gone = useMemo(() => new Set(meshes.filter((m) => s.off.includes(baseNode(m.name)) && !focus.has(baseNode(m.name))).map((m) => m.name)), [meshes, s, focus]);
  const frame = useMemo(() => {
    const want = new Set(focus.size ? focus : s.context);
    const f = meshes.filter((m) => want.has(baseNode(m.name)));
    // Left and right twins are the same job: frame the side nearest the camera so it fills the view; the far one still shows.
    const near = f.filter((m) => new Box3().setFromObject(m).getCenter(new Vector3()).z >= carSide - 0.05);
    return near.length ? near : f.length ? f : meshes;
  }, [meshes, focus, s, carSide]);
  const view = useMemo(() => {
    const box = new Box3();
    frame.forEach((m) => box.union(new Box3().setFromObject(m)));
    const low = box.getCenter(new Vector3()).y < carBottom + carHeight * 0.3;
    return low ? FROM_BELOW : FROM_ABOVE;
  }, [frame, carBottom, carHeight]);

  // A part going back on starts where it sat while it was off, then the model's motion brings it home.
  useLayoutEffect(() => {
    for (const m of meshes) {
      if (!offSet.has(baseNode(m.name)) || s.off.includes(baseNode(m.name))) continue;
      const o = awayOf(m.name);
      m.position.copy(m.userData.base as Vector3).add(new Vector3(...o));
    }
  }, [meshes, s, offSet, awayOf]);

  // One small part needs room around it to show where it sits; a group of parts already spreads across the frame.
  const pad = focus.size ? (focus.size === 1 ? 2.4 : 1.5) : 1.05;
  return (
    <Box sx={{ border: 1, borderColor: "divider", borderRadius: 1.5, overflow: "hidden", bgcolor: "background.paper" }}>
      <Box sx={{ height: "46vh", minHeight: 280, background: STAGE, "& canvas": { touchAction: "none" } }}>
        <Canvas frameloop="demand" shadows camera={{ position: HOME, fov: FOV }} dpr={[1, 2]} gl={{ toneMapping: NeutralToneMapping }}>
          <Studio scene={scene} floor />
          <Model scene={scene} meshes={meshes} merged={merged} full={full} shown={shown} offsets={offsets} selected={null} focus={focus} gone={gone} exploded seeThrough bodyOnly={false} onSelect={() => {}} />
          <Controls frame={frame} offsets={offsets} exploded inside={false} pad={pad} view={view} onNear={setNear} />
        </Canvas>
      </Box>
      <Caption s={raw} />
    </Box>
  );
}

const Notes = styled("div")(({ theme }) => ({
  padding: theme.spacing(3, 4), fontSize: 14, lineHeight: "20px", borderTop: `1px solid ${theme.palette.divider}`,
  "& p": { margin: 0 }, "& p + p": { marginTop: 8 }, "& .quiet": { color: theme.palette.text.secondary },
}));

function Caption({ s }: { s: ReturnType<typeof stepScene> }) {
  const named = [...s.focus, ...s.via.map((v) => v.node)];
  const linked = named.map((n) => ({ n, p: partByNode.get(n) }));
  const earlier = s.off.filter((n) => !s.removing.includes(n));
  return (
    <Notes aria-live="polite">
      {named.length > 0 && <p>Highlighted: {linked.map(({ n, p }, i) => <span key={n}>{i ? ", " : ""}{p ? <a href={href.part(p.id)}>{p.name}</a> : nameOf(n)}</span>)}.</p>}
      {s.inside.length > 0 && <p className="quiet">No shape yet for {s.inside.join(", ")}. The highlight shows the {[...new Set(s.via.map((v) => v.label))].join(" and ")} they belong to.</p>}
      {s.missing.length > 0 && <p className="quiet">Not in the 3D model yet: {s.missing.join(", ")}.</p>}
      {!s.focus.length && !s.via.length && !s.missing.length && <p>This step names no parts, so the view shows the whole job.</p>}
      {s.removing.length > 0 && <p>Coming off in this step: {s.removing.map(nameOf).join(", ")}.</p>}
      {s.refit.length > 0 && <p>Going back on in this step: {s.refit.map(nameOf).join(", ")}.</p>}
      {earlier.length > 0 && <p className="quiet">Already off the car: {earlier.map(nameOf).join(", ")}.</p>}
    </Notes>
  );
}
