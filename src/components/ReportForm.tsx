import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import OutlinedInput from "@mui/material/OutlinedInput";
import Typography from "@mui/material/Typography";
import { track } from "../lib/analytics";

// POSTs to VITE_REPORT_URL (e.g. a Cloudflare Pages Function or form service). Falls back to mailto; hidden if neither is set.
const ENDPOINT = import.meta.env.VITE_REPORT_URL as string | undefined;
const EMAIL = import.meta.env.VITE_REPORT_EMAIL as string | undefined;

export function ReportForm({ elementId }: { elementId: string }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [contact, setContact] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  if (!ENDPOINT && !EMAIL) return null;
  if (sent) return <Typography role="status" sx={{ mt: 5, color: "success.main" }}>{ENDPOINT ? "Report received" : "Opening your email app"}</Typography>;
  if (!open) return <Button onClick={() => setOpen(true)} sx={{ mt: 5 }}>Report a mistake</Button>;

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`Correction: ${elementId}`)}&body=${encodeURIComponent(msg)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    track("report", { element: elementId });
    if (!ENDPOINT) {
      location.href = mailto;
      setSent(true);
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ element_id: elementId, message: msg, contact }),
      });
      if (res.ok) setSent(true);
      else setError(res.status === 429 ? "Too many reports from your network. Try again in an hour." : "Could not send the report. Try again.");
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ mt: 5, display: "grid", gap: 2, justifyItems: "start" }}>
      <OutlinedInput
        multiline minRows={3} fullWidth required placeholder="What's wrong? e.g. this wire is black with a red tracer on my car" value={msg} onChange={(e) => setMsg(e.target.value)}
        slotProps={{ input: { "aria-label": "What is wrong", maxLength: 2000 } }}
      />
      {ENDPOINT && (
        <>
          <OutlinedInput
            type="email" fullWidth placeholder="Email (optional)" value={contact} onChange={(e) => setContact(e.target.value)}
            slotProps={{ input: { "aria-label": "Email (optional)", "aria-describedby": "report-privacy", maxLength: 200 } }}
          />
          <Typography id="report-privacy" variant="caption" color="textSecondary">Used only to reply about this report. Reports are deleted after 180 days.</Typography>
        </>
      )}
      {error && <Typography role="alert" color="error">{error} {EMAIL && <a href={mailto}>Email it instead</a>}</Typography>}
      <Button type="submit" variant="contained" disabled={sending}>{sending ? "Sending" : "Send report"}</Button>
    </Box>
  );
}
