import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { vehicle } from "../data";
import { KbEntryView } from "../components/kb/KbEntryView";
import { SerialDecoder } from "../components/kb/SerialDecoder";
import { Page, Section } from "../ui/Page";
import { SearchField } from "../ui/SearchField";

// shortcut: "common problem" is the kb-problem- id prefix until KbEntry gets a category field.
const isProblem = (id: string) => id.startsWith("kb-problem-");

export function Kb() {
  const [q, setQ] = useState("");
  const target = new URLSearchParams(location.hash.split("?")[1]).get("entry");
  const query = q.trim().toLowerCase();
  const entries = vehicle.kb.filter(
    (e) => e.status === "published" && (!query || `${e.title}\n${e.body}`.toLowerCase().includes(query)),
  );
  const problems = entries.filter((e) => isProblem(e.id));
  const reference = entries.filter((e) => !isProblem(e.id));

  useEffect(() => {
    if (target) document.getElementById(`kb-${target}`)?.scrollIntoView();
  }, [target]);

  const view = (e: (typeof entries)[number]) => <KbEntryView key={e.id} entry={e} open={!!query || e.id === target} />;

  return (
    <Page title="Knowledge">
      <Box sx={{ mt: 6 }}><SearchField label="Search knowledge" placeholder="Search, e.g. firing order" value={q} onChange={setQ} /></Box>
      {entries.length === 0 && <Typography color="textSecondary" sx={{ mt: 6 }}>No entries match "{q.trim()}".</Typography>}
      {problems.length > 0 && <Section title="Common problems">{problems.map(view)}</Section>}
      {reference.length > 0 && <Section title="Reference">{reference.map(view)}</Section>}
      <SerialDecoder />
    </Page>
  );
}
