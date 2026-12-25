import { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import { vehicle } from "../data";
import { href } from "../lib/router";
import { loadDone, matchesWalkthrough } from "../lib/walkthroughs";
import { Page, Section } from "../ui/Page";
import { SearchField } from "../ui/SearchField";

const Guides = styled("ul")(({ theme }) => ({
  listStyle: "none", margin: 0, padding: 0, borderTop: `1px solid ${theme.palette.divider}`,
  "& li": { borderBottom: `1px solid ${theme.palette.divider}`, transition: "background-color 150ms" },
  "& li:hover": { backgroundColor: theme.palette.action.hover },
  "& a": { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", gap: theme.spacing(1, 6), padding: theme.spacing(4, 0), textDecoration: "none" },
  "& .name": { fontWeight: 500 },
  "& .meta": { fontSize: 14, color: theme.palette.text.secondary, fontVariantNumeric: "tabular-nums" },
  "& .sum": { fontSize: 15, lineHeight: "20px", color: theme.palette.text.secondary, maxWidth: "68ch" },
  [theme.breakpoints.down("sm")]: { "& a": { gridTemplateColumns: "minmax(0, 1fr)" }, "& .meta": { order: 1 } },
}));

export function Services() {
  const [query, setQuery] = useState("");
  const shown = vehicle.walkthroughs.filter((w) => w.status === "published" && matchesWalkthrough(w, query));
  // A job left half done on this device shows how far it got.
  const [ticked] = useState(() => new Map(vehicle.walkthroughs.map((w) => [w.id, loadDone(w.id).size])));

  return (
    <Page title="Service walkthroughs" intro="Step by step guides for common jobs. Every value cites its page in the factory literature; steps without a source are general shop practice and say so.">
      <Box sx={{ mt: 6 }}><SearchField label="Search walkthroughs" placeholder="Search, e.g. timing or thermostat" value={query} onChange={setQuery} /></Box>
      {shown.length === 0 && <Typography color="textSecondary" sx={{ mt: 6 }}>No walkthroughs match.</Typography>}
      {vehicle.systems.map((s) => {
        const list = shown.filter((w) => w.system_id === s.id);
        if (!list.length) return null;
        return (
          <Section key={s.id} title={s.name} label={s.name}>
            <Guides>
              {list.map((w) => (
                <li key={w.id}>
                  <a href={href.service(w.id)}>
                    <span className="name">{w.title}</span>
                    <span className="meta">{ticked.get(w.id) ? `${ticked.get(w.id)} of ${w.steps.length} steps done` : `${w.steps.length} steps`}, {w.difficulty}</span>
                    <span className="sum">{w.summary}</span>
                  </a>
                </li>
              ))}
            </Guides>
          </Section>
        );
      })}
    </Page>
  );
}
