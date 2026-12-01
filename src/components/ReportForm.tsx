import { useState } from "react";
import { track } from "../lib/analytics";

// POSTs to VITE_REPORT_URL (e.g. a Cloudflare Pages Function or form service). Falls back to mailto.
const ENDPOINT = import.meta.env.VITE_REPORT_URL as string | undefined;
const EMAIL = (import.meta.env.VITE_REPORT_EMAIL as string | undefined) ?? "reports@example.com";

export function ReportForm({ elementId }: { elementId: string }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [contact, setContact] = useState("");
  const [sent, setSent] = useState(false);

  if (sent) return <p className="sent">Thanks. Report received.</p>;
  if (!open) return <button className="link" onClick={() => setOpen(true)}>Something wrong here?</button>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const report = { element_id: elementId, message: msg, contact, created_at: new Date().toISOString() };
    track("report", { element: elementId });
    if (ENDPOINT) {
      await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report) });
    } else {
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Correction: ${elementId}`)}&body=${encodeURIComponent(msg)}`;
    }
    setSent(true);
  };

  return (
    <form className="report" onSubmit={submit}>
      <textarea required placeholder="What's wrong? e.g. this wire is black with a red tracer on my car" value={msg} onChange={(e) => setMsg(e.target.value)} />
      <input placeholder="Email (optional)" value={contact} onChange={(e) => setContact(e.target.value)} />
      <button type="submit">Send</button>
    </form>
  );
}
