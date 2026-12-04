import { useState } from "react";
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
  if (sent) return <p className="sent" role="status">{ENDPOINT ? "Thanks. Report received." : "Opening your email app."}</p>;
  if (!open) return <button type="button" className="link" onClick={() => setOpen(true)}>Something wrong here?</button>;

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
      else setError(res.status === 429 ? "Too many reports from your network. Try again in an hour or send by email." : "Could not send the report. Try again or send it by email.");
    } catch {
      setError("Network error. Try again or send it by email.");
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="report" onSubmit={submit}>
      <textarea aria-label="What is wrong" required maxLength={2000} placeholder="What's wrong? e.g. this wire is black with a red tracer on my car" value={msg} onChange={(e) => setMsg(e.target.value)} />
      {ENDPOINT && (
        <>
          <input type="email" aria-label="Email (optional)" aria-describedby="report-privacy" maxLength={200} placeholder="Email (optional)" value={contact} onChange={(e) => setContact(e.target.value)} />
          <p id="report-privacy" className="hint">Optional. Used only to follow up on this report; reports are deleted after 180 days.</p>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {error} {EMAIL && <a href={mailto}>Email it instead</a>}
        </p>
      )}
      <button type="submit" disabled={sending}>{sending ? "Sending..." : "Send"}</button>
    </form>
  );
}
