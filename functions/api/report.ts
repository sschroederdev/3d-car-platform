// Cloudflare Pages Function: POST /api/report
// Bind a KV namespace named REPORTS in the Pages project settings. Set VITE_REPORT_URL=/api/report.
interface Env {
  REPORTS: { put(key: string, value: string): Promise<void> };
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const body = (await request.json().catch(() => null)) as { element_id?: string; message?: string } | null;
  if (!body?.element_id || !body.message || body.message.length > 2000) {
    return new Response("bad request", { status: 400 });
  }
  const key = `${new Date().toISOString()}:${body.element_id}:${crypto.randomUUID().slice(0, 8)}`;
  await env.REPORTS.put(key, JSON.stringify(body));
  return new Response("ok");
};
