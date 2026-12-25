import { useState } from "react";
import OutlinedInput from "@mui/material/OutlinedInput";
import Typography from "@mui/material/Typography";
import { decodeSerial } from "../../lib/serial";
import { MONO } from "../../theme";
import { Section } from "../../ui/Page";
import { Facts } from "../../ui/styles";

const FIELDS = [["engine", "Engine"], ["year", "Year"], ["plant", "Plant"], ["body", "Body"], ["sequence", "Unit number"]] as const;

export function SerialDecoder() {
  const [q, setQ] = useState("");
  const s = q.trim() ? decodeSerial(q) : null;
  return (
    <Section title="Serial number decoder">
      <OutlinedInput
        fullWidth placeholder="e.g. U4FG123456" value={q} onChange={(e) => setQ(e.target.value)} sx={{ maxWidth: 360 }}
        slotProps={{ input: { "aria-label": "1954 car serial number", autoCapitalize: "characters", spellCheck: false, style: { fontFamily: MONO } } }}
      />
      {q.trim() && !s && <Typography color="textSecondary" sx={{ mt: 3 }}>A 1954 serial has an engine letter, the digit 4, a plant letter, a body letter and then the unit number.</Typography>}
      {s && (
        <Facts>
          {FIELDS.map(([k, name]) => (
            <div key={k} style={{ display: "contents" }}>
              <dt>{name}{k !== "sequence" && ` (${s[k].code})`}</dt>
              <dd>{s[k].value ?? "Unknown code"}</dd>
            </div>
          ))}
        </Facts>
      )}
    </Section>
  );
}
