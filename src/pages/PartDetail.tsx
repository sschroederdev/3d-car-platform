import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Box as Cube } from "lucide-react";
import { profile, vehicle } from "../data";
import { fieldsForPart } from "../lib/profile";
import { href } from "../lib/router";
import { partOf } from "../lib/graph";
import { wireLabel } from "../lib/search";
import type { Connection } from "../lib/types";
import { Badge } from "../components/parts/Badge";
import { Source } from "../components/Source";
import { walkthroughsForPart } from "../lib/walkthroughs";
import { placeOfPart } from "../lib/assemblies";
import { FordNumber } from "../ui/FordNumber";
import { Page, Section } from "../ui/Page";
import { SpecTable } from "../ui/SpecTable";
import { Facts, LinkList, Mono, Src } from "../ui/styles";

function ConnItem({ c, partId }: { c: Connection; partId: string }) {
  const other = partOf(c.from) === partId ? c.to : c.from;
  const p = vehicle.parts.find((x) => x.id === partOf(other));
  const pin = other.includes(":") ? ` (${other.split(":")[1]})` : "";
  const kind = c.base_color ? `${wireLabel(c.base_color, c.tracer_color)} wire` : c.kind.replace("_", " ");
  return <li>{p ? <a href={href.part(p.id)}>{p.name}</a> : other}{pin} by {kind}{c.notes && <p>{c.notes}</p>}</li>;
}

const Links = ({ title, items }: { title: string; items: { key: string; node: ReactNode }[] }) =>
  items.length ? <Section title={title}><LinkList>{items.map((i) => <li key={i.key}>{i.node}</li>)}</LinkList></Section> : null;

export function PartDetail({ id }: { id: string }) {
  const part = vehicle.parts.find((p) => p.id === id);
  if (!part) return <Page title="Part not found" intro={<>The parts list has no "{id}". <a href={href.parts}>Browse all parts</a></>} />;

  const system = vehicle.systems.find((s) => s.id === part.system_id);
  const connections = vehicle.connections.filter((c) => [c.from, c.to].some((end) => partOf(end) === id));
  const kb = vehicle.kb.filter((k) => k.related_ids.includes(id));
  const services = walkthroughsForPart(vehicle.walkthroughs, id);
  const decidedBy = fieldsForPart(profile, id);
  const place = placeOfPart(vehicle.assemblies, id);

  return (
    <Page title={part.name} crumb={<><a href={href.parts}>Parts</a> / <a href={href.partsIn(part.system_id)}>{system?.name ?? part.system_id}</a></>}>
      <Box sx={{ mt: 4, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center", justifyContent: "space-between" }}>
        {part.ford_numbers.length > 0
          ? <Box component="ul" aria-label="Ford numbers" sx={{ display: "flex", flexWrap: "wrap", columnGap: 6, rowGap: 1, m: 0, p: 0, listStyle: "none", fontSize: 20, lineHeight: "28px" }}>{part.ford_numbers.map((n) => <li key={n}><FordNumber n={n} /></li>)}</Box>
          : <Typography color="textSecondary">No Ford number recorded{part.basic_number && <>. Basic number <Mono sx={{ color: "text.primary" }}>{part.basic_number}</Mono></>}</Typography>}
        {part.geometry_node && <Button variant="contained" href={href.viewer3dPart(part.geometry_node)} startIcon={<Cube size={18} strokeWidth={1.5} aria-hidden />}>View in 3D</Button>}
      </Box>

      <Facts sx={{ mt: 6, borderTop: 1, borderColor: "divider" }}>
        {part.location && (<><dt>Location</dt><dd>{part.location}</dd></>)}
        {place && (
          <>
            <dt>Assembly</dt>
            <dd>
              {place.path.map((a) => a.name).join(" / ")}
              {place.quantity && <> ({place.quantity.qty} per assembly, <Source text={place.quantity.source_ref} />)</>}
            </dd>
          </>
        )}
        {part.notes && (<><dt>Notes</dt><dd><Box component="span" sx={{ display: "block", maxWidth: "68ch" }}>{part.notes}</Box></dd></>)}
        <dt>Confidence</dt><dd><Badge c={part.confidence} /></dd>
        <dt>Source</dt><dd><Src as="div"><Source text={part.source_ref} /></Src></dd>
      </Facts>

      {(part.specs?.length ?? 0) > 0 && <Section title="Specifications"><SpecTable specs={part.specs!} /></Section>}
      {connections.length > 0 && <Section title="Connects to"><LinkList>{connections.map((c) => <ConnItem key={c.id} c={c} partId={id} />)}</LinkList></Section>}
      <Links title="Service walkthroughs" items={services.map((w) => ({ key: w.id, node: <a href={href.service(w.id)}>{w.title}</a> }))} />
      <Links title="Depends on your car" items={decidedBy.map((f) => ({ key: f.id, node: <><a href={href.carField(f.id)}>{f.label}</a>{f.value !== null && <Mono> {f.value}</Mono>}</> }))} />
      <Links title="Related knowledge" items={kb.map((k) => ({ key: k.id, node: <a href={href.kbEntry(k.id)}>{k.title}</a> }))} />
    </Page>
  );
}
