import { lazy, Suspense, useEffect, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
import LinearProgress from "@mui/material/LinearProgress";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import { Box as Cube, Printer, TriangleAlert } from "lucide-react";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { loadDone, partIdsOf, saveDone } from "../lib/walkthroughs";
import type { Part, ServiceStep, Walkthrough } from "../lib/types";
import { Source } from "../components/Source";
import { KbBody } from "../components/kb/KbEntryView";
import { MONO } from "../theme";
import { Page, Section } from "../ui/Page";
import { SpecTable } from "../ui/SpecTable";
import { Facts, Src } from "../ui/styles";
import { LoadError } from "./Viewer3D";

// three.js lives in its own chunk, fetched only when someone opens the 3D walk-through.
const StepView = lazy(() => import("../three/StepView"));

const partsById = new Map(vehicle.parts.map((p) => [p.id, p]));
const query = () => new URLSearchParams(location.hash.split("?")[1]);
const caution = <TriangleAlert size={18} strokeWidth={1.5} aria-hidden />;

const Parts = styled("ul")(({ theme }) => ({
  listStyle: "none", display: "flex", flexWrap: "wrap", gap: theme.spacing(0, 5), margin: 0, padding: 0,
  "& li": { display: "inline-flex", alignItems: "center" },
  "& a": { display: "inline-flex", alignItems: "center", minHeight: 36 },
  "& a.in3d": { justifyContent: "center", width: 32, color: theme.palette.text.secondary },
  "& a.in3d:hover": { color: theme.palette.text.primary },
  "@media print": { "& a.in3d": { display: "none" } },
}));

const Bullets = styled("ul")({ margin: 0, paddingLeft: 20, "& li + li": { marginTop: 4 } });

function PartLinks({ ids }: { ids: string[] }) {
  const parts = ids.map((id) => partsById.get(id)).filter((p): p is Part => !!p);
  return (
    <Parts>
      {parts.map((p) => (
        <li key={p.id}>
          <a href={href.part(p.id)}>{p.name}</a>
          {p.geometry_node && <a className="in3d" href={href.viewer3dPart(p.geometry_node)} aria-label={`${p.name} in 3D`}><Cube size={16} strokeWidth={1.5} aria-hidden /></a>}
        </li>
      ))}
    </Parts>
  );
}

function Step({ w, step, n, done, onToggle, onShow3d }: { w: Walkthrough; step: ServiceStep; n: number; done: boolean; onToggle: () => void; onShow3d?: () => void }) {
  const specs = (step.spec_refs ?? []).map((i) => w.specs[i]);
  return (
    <Box component="li" sx={{ borderTop: 1, borderColor: "divider", pt: 3, pb: 5, breakInside: "avoid" }}>
      <Box component="label" sx={{ display: "flex", alignItems: "center", gap: 2, minHeight: 44, cursor: "pointer", color: done ? "text.secondary" : "text.primary" }}>
        <Checkbox checked={done} onChange={onToggle} sx={{ ml: -2.5 }} />
        <Box component="span" sx={{ fontFamily: MONO, fontSize: 14, minWidth: 24, color: "text.secondary" }}>{n}</Box>
        <Typography component="span" variant="h3">{step.title}</Typography>
      </Box>
      <Box sx={{ pl: { xs: 0, sm: 17.5 }, pt: 1 }}>
        <KbBody body={step.text} />
        {step.caution && <Alert severity="warning" icon={caution} sx={{ mb: 3, maxWidth: "68ch" }}>{step.caution}</Alert>}
        {specs.length > 0 && (
          <Facts sx={{ mt: 0, mb: 3, maxWidth: "68ch", borderTop: 1, borderColor: "divider", "& dt, & dd": { py: 1.5 }, "& dd": { fontWeight: 500, fontVariantNumeric: "tabular-nums" } }}>
            {specs.map((s) => <Box key={s.label} sx={{ display: "contents" }}><dt>{s.label}</dt><dd>{s.value}</dd></Box>)}
          </Facts>
        )}
        {(step.part_ids?.length ?? 0) > 0 && <PartLinks ids={step.part_ids!} />}
        {onShow3d && <Button size="small" className="chrome" onClick={onShow3d} startIcon={<Cube size={16} strokeWidth={1.5} aria-hidden />} sx={{ my: 2 }}>Show this step in 3D</Button>}
        <Src>{step.source_ref ? <>Source: <Source text={step.source_ref} /></> : "General shop practice, not from a factory source."}</Src>
      </Box>
    </Box>
  );
}

export function ServiceDetail({ id }: { id: string }) {
  const w = vehicle.walkthroughs.find((x) => x.id === id);
  const [done, setDone] = useState(() => loadDone(id));
  const [oneAtATime, setOneAtATime] = useState(() => query().has("step"));
  // A link can open the guide at one step, in 3D: #/service/<id>?step=4&view=3d
  const [current, setCurrent] = useState(() => { const n = Number(query().get("step")); return Number.isInteger(n) && n >= 1 ? n - 1 : 0; });
  const [in3d, setIn3d] = useState(() => query().get("view") === "3d");
  // Keep the address in step with the page, so it can be bookmarked or sent to a helper. replaceState fires no hashchange, so the page does not reload.
  useEffect(() => {
    if (in3d || oneAtATime) history.replaceState(null, "", href.serviceStep(id, current + 1, in3d));
    else if (location.hash.includes("?")) history.replaceState(null, "", href.service(id));
  }, [id, current, in3d, oneAtATime]);
  useEffect(() => saveDone(id, done), [id, done]);

  if (!w) return <Page title="Walkthrough not found" intro={<>No walkthrough with id "{id}". <a href={href.services}>All walkthroughs</a></>} />;

  if (current > w.steps.length - 1) setCurrent(w.steps.length - 1);
  const system = vehicle.systems.find((s) => s.id === w.system_id);
  const toggle = (i: number) => setDone((d) => { const n = new Set(d); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const single = oneAtATime || in3d;
  const shown = single ? [current] : w.steps.map((_, i) => i);
  const show3d = (i: number) => { setCurrent(i); setIn3d(true); };
  const last = w.steps.length - 1;

  return (
    <Page wide={in3d} title={w.title} crumb={<><a href={href.services}>Service walkthroughs</a> / {system?.name ?? w.system_id}</>} intro={w.summary}>
      {w.status === "draft" && <Alert severity="warning" icon={caution} role="note" sx={{ mt: 5 }}>Draft: this guide has not been checked against the manual yet.</Alert>}
      <Facts sx={{ mt: 6, borderTop: 1, borderColor: "divider" }}>
        <dt>Applies to</dt><dd>{w.applies_to}</dd>
        <dt>Difficulty</dt><dd>{w.difficulty}</dd>
        {w.interval && (<><dt>Interval</dt><dd>{w.interval}</dd></>)}
      </Facts>

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", columnGap: 8 }}>
        <Section title="Tools" label="Tools"><Bullets>{w.tools.map((t) => <li key={t}>{t}</li>)}</Bullets></Section>
        {w.supplies.length > 0 && <Section title="Supplies" label="Supplies"><Bullets>{w.supplies.map((t) => <li key={t}>{t}</li>)}</Bullets></Section>}
      </Box>

      <Section title="Parts involved"><PartLinks ids={partIdsOf(w)} /></Section>

      <Section title="Specifications">
        <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>Values marked unverified were read off a scan of the factory manual and still need checking against the page.</Typography>
        <SpecTable specs={w.specs} />
      </Section>

      <Section title="Steps">
        <Box className="chrome" sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 4 }}>
          <Button variant={in3d ? "contained" : "outlined"} aria-pressed={in3d} onClick={() => setIn3d(!in3d)} startIcon={<Cube size={18} strokeWidth={1.5} aria-hidden />}>Walk through in 3D</Button>
          <Button onClick={() => print()} startIcon={<Printer size={18} strokeWidth={1.5} aria-hidden />}>Print</Button>
          <FormControlLabel sx={{ ml: 0, mr: "auto" }} control={<Checkbox checked={single} disabled={in3d} onChange={(e) => setOneAtATime(e.target.checked)} />} label="One step at a time" />
          <Button variant="text" onClick={() => setDone(new Set())} disabled={!done.size}>Clear ticks</Button>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 4, mb: 4 }}>
          <LinearProgress aria-label="Steps done" variant="determinate" value={(done.size / w.steps.length) * 100} sx={{ flex: 1 }} />
          <Typography variant="body2" color="textSecondary" aria-live="polite" sx={{ fontVariantNumeric: "tabular-nums" }}>{done.size} of {w.steps.length} done</Typography>
        </Box>
        <Box sx={in3d ? { display: "grid", gap: 6, gridTemplateColumns: { md: "minmax(0, 3fr) minmax(0, 2fr)" }, alignItems: "start" } : undefined}>
          {in3d && (
            <Box className="chrome" sx={{ position: { md: "sticky" }, top: 16, minWidth: 0 }}>
              <LoadError>
                <Suspense fallback={<Typography variant="body2" color="textSecondary">Loading the 3D model</Typography>}>
                  <StepView w={w} index={current} />
                </Suspense>
              </LoadError>
            </Box>
          )}
          <Box component="ol" sx={{ listStyle: "none", m: 0, p: 0, minWidth: 0 }}>
            {shown.map((i) => <Step key={i} w={w} step={w.steps[i]} n={i + 1} done={done.has(i)} onToggle={() => toggle(i)} onShow3d={in3d ? undefined : () => show3d(i)} />)}
          </Box>
        </Box>
        {single && (
          <Box className="chrome" sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4, pt: 4, borderTop: 1, borderColor: "divider" }}>
            <Button onClick={() => setCurrent((c) => c - 1)} disabled={current === 0}>Previous</Button>
            <Typography variant="body2" color="textSecondary">Step {current + 1} of {w.steps.length}</Typography>
            <Button variant="contained" onClick={() => { setDone((d) => new Set(d).add(current)); setCurrent((c) => Math.min(c + 1, last)); }} disabled={current === last && done.has(last)}>
              {current === last ? "Mark done" : "Done, next"}
            </Button>
          </Box>
        )}
      </Section>

      <Src sx={{ mt: 8 }}>Sources: <Source text={w.source_ref} /></Src>
    </Page>
  );
}
