// Cloudflare Pages Function: POST /api/report
// Bindings (Pages project settings): KV namespace REPORTS, secret IP_SALT. Build env: VITE_REPORT_URL=/api/report.
import { MAX_BODY_BYTES, RATE_LIMIT, hashIp, ipKey, isJson, isSameOrigin, parseReport, readLimited } from "./_validate";

const REPORT_TTL = 15_552_000; // 180 days, the retention promised next to the email field

interface Env {
  REPORTS?: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
  };
  IP_SALT?: string;
}

const reply = (status: number, text: string, headers: Record<string, string> = {}) =>
  new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...headers } });

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.IP_SALT || !env.REPORTS) return reply(503, "reports unavailable");
  if (!isSameOrigin(request.headers.get("Origin"), request.url)) return reply(403, "forbidden");
  if (!isJson(request.headers.get("Content-Type"))) return reply(415, "expected application/json");
  if (Number(request.headers.get("Content-Length") ?? 0) > MAX_BODY_BYTES) return reply(413, "too large");

  const ip = request.headers.get("CF-Connecting-IP");
  if (!ip) return reply(400, "missing client address");

  const text = await readLimited(request.body, MAX_BODY_BYTES);
  if (text === null) return reply(413, "too large");

  const ipHash = await hashIp(ipKey(ip), env.IP_SALT);
  // shortcut: KV is eventually consistent and read-then-write races, so the limit is approximate; the WAF rule in docs/DEPLOY.md is the hard cap. Move to a Durable Object if abused.
  const rlKey = `rl:${ipHash}:${Math.floor(Date.now() / 3_600_000)}`;
  const count = Number((await env.REPORTS.get(rlKey)) ?? 0);
  if (count >= RATE_LIMIT) return reply(429, "too many reports", { "Retry-After": "3600" });

  const report = parseReport(text);
  if (!report) return reply(400, "invalid report");

  await env.REPORTS.put(rlKey, String(count + 1), { expirationTtl: 3600 });
  const created_at = new Date().toISOString();
  const key = `report:${created_at}:${crypto.randomUUID()}`;
  await env.REPORTS.put(key, JSON.stringify({ ...report, created_at, ip_hash: ipHash }), { expirationTtl: REPORT_TTL });
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
};
