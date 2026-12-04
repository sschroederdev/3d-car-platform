// Pure helpers for /api/report. No Cloudflare APIs here so vitest can run them in Node.

export const MAX_BODY_BYTES = 8 * 1024;
export const RATE_LIMIT = 10; // reports per IP per hour

export interface Report {
  element_id: string;
  message: string;
  contact?: string;
}

const ELEMENT_ID = /^[a-z0-9_:.-]{1,64}$/i;
const ALLOWED_KEYS = new Set(["element_id", "message", "contact"]);

export function isJson(contentType: string | null): boolean {
  return (contentType ?? "").split(";")[0].trim().toLowerCase() === "application/json";
}

// Browsers always send Origin on a POST from fetch(); a missing header means a non-browser client.
export function isSameOrigin(origin: string | null, requestUrl: string): boolean {
  return origin !== null && origin === new URL(requestUrl).origin;
}

export function parseReport(text: string): Report | null {
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const o = body as Record<string, unknown>;
  if (Object.keys(o).some((k) => !ALLOWED_KEYS.has(k))) return null;
  const { element_id, message, contact } = o;
  if (typeof element_id !== "string" || !ELEMENT_ID.test(element_id)) return null;
  if (typeof message !== "string" || message.trim().length === 0 || message.length > 2000) return null;
  if (contact !== undefined && (typeof contact !== "string" || contact.length > 200)) return null;
  const report: Report = { element_id, message };
  if (contact?.trim()) report.contact = contact.trim();
  return report;
}

export async function hashIp(ip: string, salt: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
