import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import type { Vehicle } from "../lib/types";
import { wireLabel } from "../lib/search";
import { href } from "../lib/router";
import { partOf } from "../lib/graph";
import { ReportForm } from "./ReportForm";
import { Source } from "./Source";
import { KbBody } from "./kb/KbEntryView";
import { FordNumbers } from "../ui/FordNumber";
import { Facts, Src } from "../ui/styles";

export function InfoPanel({ v, id, onSelect }: { v: Vehicle; id: string; onSelect: (id: string) => void }) {
  const part = v.parts.find((p) => p.id === id);
  const conn = v.connections.find((c) => c.id === id);
  const group = v.groups.find((g) => g.id === (conn?.group_id ?? id));
  const kb = v.kb.filter((k) => k.related_ids.includes(id));
  const name = (end: string) => {
    const p = v.parts.find((x) => x.id === partOf(end));
    return p ? `${p.name}${end.includes(":") ? ` (${end.split(":")[1]})` : ""}` : end;
  };

  return (
    <Box component="aside" sx={{ width: { xs: "100%", md: 340 }, flex: "none", overflow: "auto", p: 5, bgcolor: "background.paper", borderStyle: "solid", borderColor: "divider", borderWidth: { xs: "1px 0 0", md: "0 0 0 1px" } }}>
      {part && (
        <>
          <Typography variant="h2" sx={{ "&::first-letter": { textTransform: "uppercase" } }}>{part.name}</Typography>
          <Facts>
            {part.type && (<><dt>Type</dt><dd>{part.type.replace(/_/g, " ")}</dd></>)}
            {part.location && (<><dt>Location</dt><dd>{part.location}</dd></>)}
            {part.ford_numbers.length ? (<><dt>Ford numbers</dt><dd><FordNumbers list={part.ford_numbers} /></dd></>) : null}
            {part.notes && (<><dt>Notes</dt><dd>{part.notes}</dd></>)}
            <dt>Source</dt><dd><Source text={part.source_ref} /></dd>
          </Facts>
          <p><a href={href.part(part.id)}>Part details</a></p>
        </>
      )}
      {conn && (
        <>
          <Typography variant="h2" sx={{ "&::first-letter": { textTransform: "uppercase" } }}>{conn.kind === "wire" ? wireLabel(conn.base_color, conn.tracer_color) : conn.kind.replace("_", " ")}</Typography>
          <Facts>
            <dt>From</dt><dd><Link component="button" type="button" align="left" color="inherit" onClick={() => onSelect(partOf(conn.from))}>{name(conn.from)}</Link></dd>
            <dt>To</dt><dd><Link component="button" type="button" align="left" color="inherit" onClick={() => onSelect(partOf(conn.to))}>{name(conn.to)}</Link></dd>
            {conn.gauge && (<><dt>Gauge</dt><dd>{conn.gauge} AWG</dd></>)}
            {group && (<><dt>Circuit</dt><dd>{group.name}</dd></>)}
            {conn.notes && (<><dt>Notes</dt><dd>{conn.notes}</dd></>)}
            <dt>Confidence</dt><dd>{conn.confidence}</dd>
            <dt>Source</dt><dd><Source text={conn.source_ref} /></dd>
          </Facts>
        </>
      )}
      {!part && !conn && group && <Typography variant="h2" sx={{ "&::first-letter": { textTransform: "uppercase" } }}>Circuit: {group.name}</Typography>}
      {kb.map((k) => (
        <Box component="section" key={k.id} sx={{ mt: 5, pt: 4, borderTop: 1, borderColor: "divider" }}>
          <Typography variant="h3" sx={{ mb: 2 }}>{k.title}</Typography>
          <KbBody body={k.body} />
          <Src>Source: <Source text={k.source_ref} />{k.verified_by ? `, verified by ${k.verified_by}` : ""}</Src>
        </Box>
      ))}
      <ReportForm key={id} elementId={id} />
    </Box>
  );
}
