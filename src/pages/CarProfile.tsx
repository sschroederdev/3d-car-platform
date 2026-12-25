import { useEffect, useState } from "react";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import OutlinedInput from "@mui/material/OutlinedInput";
import Typography from "@mui/material/Typography";
import { styled } from "@mui/material/styles";
import { ChevronDown } from "lucide-react";
import { profile, vehicle } from "../data";
import { href } from "../lib/router";
import { decodeValue, loadDraft, saveDraft } from "../lib/profile";
import type { Field } from "../lib/codes";
import type { ProfileField } from "../lib/types";
import { Source } from "../components/Source";
import { MONO } from "../theme";
import { Page } from "../ui/Page";
import { Facts, Mono, Src } from "../ui/styles";

const CERT: Record<Field["certainty"], string> = { sourced: "sourced", inferred: "pattern, check on the car", unknown: "unknown code" };
const partName = (id: string) => vehicle.parts.find((p) => p.id === id)?.name ?? id;

const Affects = styled("ul")({ margin: 0, paddingLeft: 20, "& li + li": { marginTop: 12 } });

function Decoded({ fields }: { fields: Field[] }) {
  return (
    <Facts sx={{ borderTop: 1, borderColor: "divider" }}>
      {fields.map((f, i) => (
        <div key={i} style={{ display: "contents" }}>
          <dt>{f.label} <Mono>({f.code})</Mono></dt>
          <dd>
            {f.value ?? "Not in any source found"}
            <Typography component="span" variant="caption" sx={{ ml: 2, color: f.certainty === "sourced" ? "text.secondary" : "warning.main" }}>{CERT[f.certainty]}</Typography>
            {f.note && <Typography variant="body2" color="textSecondary">{f.note}</Typography>}
            {f.source && <Src as="div"><Source text={f.source} /></Src>}
          </dd>
        </div>
      ))}
    </Facts>
  );
}

function FieldRow({ field, draft, onChange }: { field: ProfileField; draft: string | undefined; onChange: (v: string) => void }) {
  const value = draft ?? field.value ?? "";
  const decoded = value.trim() ? decodeValue(field.decoder, value) : null;
  const isPhoto = field.decoder === "photo";
  return (
    <Box component="section" id={`field-${field.id}`} aria-label={field.label} sx={{ display: "grid", gridTemplateColumns: { md: "minmax(0, 2fr) minmax(0, 3fr)" }, gap: { xs: 3, md: 10 }, py: 8, borderTop: 1, borderColor: "divider" }}>
      <div>
        <Typography variant="h2">{field.label}</Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>{field.where}</Typography>
      </div>
      <Box sx={{ minWidth: 0 }}>
        {!isPhoto && (
          <OutlinedInput
            fullWidth value={value} onChange={(e) => onChange(e.target.value)} placeholder="Type what is stamped" sx={{ maxWidth: 360 }}
            slotProps={{ input: { "aria-label": field.label, autoCapitalize: "characters", spellCheck: false, style: { fontFamily: value ? MONO : undefined, textTransform: value ? "uppercase" : undefined } } }}
          />
        )}
        <Typography variant="body2" color="textSecondary" sx={{ mt: isPhoto ? 1 : 2 }}>
          {field.value !== null ? <>Recorded: <Mono>{field.value}</Mono> ({field.source_ref})</> : isPhoto ? "Photo not in yet." : "Not read yet."}
          {draft !== undefined && draft !== (field.value ?? "") && " Your entry is saved on this device only."}
        </Typography>
        {value.trim() && !isPhoto && (decoded ? <Decoded fields={decoded} />
          : <Typography variant="body2" sx={{ mt: 2, color: "warning.main" }}>That does not look like a {field.label.toLowerCase()}. Check the photo and type it as stamped.</Typography>)}
        <Typography variant="body2" sx={{ mt: 4 }}><Box component="span" sx={{ color: "text.secondary" }}>Photo to take:</Box> {field.photo}</Typography>
        <Accordion sx={{ mt: 2, borderBottom: 0 }} slotProps={{ transition: { unmountOnExit: true } }}>
          <AccordionSummary expandIcon={<ChevronDown size={18} strokeWidth={1.5} aria-hidden />} sx={{ minHeight: 44, display: "inline-flex", gap: 2 }}>
            <Typography component="span" variant="body2" sx={{ fontWeight: 500 }}>What it decides</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Affects>
              {field.affects.map((d, i) => (
                <li key={i}>
                  {d.why}{" "}
                  {d.part_ids.length > 0 && <>Parts: {d.part_ids.map((id, j) => <span key={id}>{j > 0 && ", "}<a href={href.part(id)}>{partName(id)}</a></span>)}.</>}
                  <Src as="div"><Source text={d.source_ref} /></Src>
                </li>
              ))}
            </Affects>
          </AccordionDetails>
        </Accordion>
      </Box>
    </Box>
  );
}

export function CarProfilePage() {
  const [draft, setDraft] = useState<Record<string, string>>(() => loadDraft());
  useEffect(() => saveDraft(draft), [draft]);
  const target = new URLSearchParams(location.hash.split("?")[1]).get("field");
  useEffect(() => {
    if (target) document.getElementById(`field-${target}`)?.scrollIntoView();
  }, [target]);
  const read = profile.fields.filter((f) => f.value !== null).length;

  return (
    <Page
      title={profile.name}
      intro={`The codes stamped on the car decide which parts fit. Read each one off the car, type it here to decode it, and send a photo so it can go into the record. ${read} of ${profile.fields.length} recorded.`}
    >
      <Typography variant="body2" color="textSecondary" sx={{ mt: 3, mb: 8, maxWidth: "68ch" }}>Decoded values say where they come from. "Pattern" means it follows a Ford scheme seen in other years and needs checking on this car.</Typography>
      {profile.fields.map((f) => (
        <FieldRow key={f.id} field={f} draft={draft[f.id]} onChange={(v) => setDraft((d) => ({ ...d, [f.id]: v }))} />
      ))}
    </Page>
  );
}
