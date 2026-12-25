import { useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Typography from "@mui/material/Typography";
import { ChevronDown } from "lucide-react";
import type { KbEntry } from "../../lib/types";
import { vehicle } from "../../data";
import { href } from "../../lib/router";
import { LinkList, Prose, Src } from "../../ui/styles";
import { Source } from "../Source";
import { parseBody } from "./parseBody";

export function KbBody({ body }: { body: string }) {
  return (
    <Prose>
      {parseBody(body).map((b, i) => (
        <div key={i}>
          {b.text.length > 0 && <p>{b.text.join(" ")}</p>}
          {b.items.length > 0 && <ul>{b.items.map((it, j) => <li key={j}>{it}</li>)}</ul>}
        </div>
      ))}
    </Prose>
  );
}

/** `open` holds it open, for a linked entry or a search. It can still be closed by hand. */
export function KbEntryView({ entry, open = false }: { entry: KbEntry; open?: boolean }) {
  const [expanded, setExpanded] = useState(open), [was, setWas] = useState(open);
  if (open !== was) { setWas(open); setExpanded(open); }
  return (
    <Accordion id={`kb-${entry.id}`} expanded={expanded} onChange={(_, e) => setExpanded(e)} slotProps={{ transition: { unmountOnExit: true, timeout: 0 } }}>
      <AccordionSummary expandIcon={<ChevronDown size={18} strokeWidth={1.5} aria-hidden />}>
        <Typography component="span" sx={{ fontWeight: 500 }}>{entry.title.replace(/^Common problem: (.)/, (_, first) => first.toUpperCase())}</Typography>
      </AccordionSummary>
      <AccordionDetails>{expanded && <Entry entry={entry} />}</AccordionDetails>
    </Accordion>
  );
}

function Entry({ entry }: { entry: KbEntry }) {
  const parts = vehicle.parts.filter((p) => entry.related_ids.includes(p.id));
  return (
    <>
      <KbBody body={entry.body} />
      {parts.length > 0 && (
        <>
          <Typography variant="h3" component="h4" sx={{ mt: 4 }}>Related parts</Typography>
          <LinkList sx={{ mb: 3 }}>{parts.map((p) => <li key={p.id}><a href={href.part(p.id)}>{p.name}</a></li>)}</LinkList>
        </>
      )}
      <Src>Sources: <Source text={entry.source_ref} /></Src>
    </>
  );
}
