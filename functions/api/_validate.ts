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

// Rate-limit key: IPv4 as is, IPv6 by its /64 prefix (one subscriber usually gets a whole /64).
export function ipKey(ip: string): string {
  if (!ip.includes(":")) return ip;
  if (ip.includes(".")) return ip.slice(ip.lastIndexOf(":") + 1); // IPv4-mapped, e.g. ::ffff:1.2.3.4
  const [head, tail = ""] = ip.toLowerCase().split("%")[0].split("::");
  const h = head ? head.split(":") : [];
  const t = ip.includes("::") ? (tail ? tail.split(":") : []) : [];
  const full = ip.includes("::") ? [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t] : h;
  return full.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "")).join(":") + "::/64";
}

// Reads a body stream, giving up once it exceeds max bytes (chunked uploads have no Content-Length).
export async function readLimited(body: ReadableStream<Uint8Array> | null, max: number): Promise<string | null> {
  if (!body) return "";
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let off = 0;
  for (const c of chunks) {
    all.set(c, off);
    off += c.byteLength;
  }
  return new TextDecoder().decode(all);
}
