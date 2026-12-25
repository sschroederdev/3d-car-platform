import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, test } from "vitest";

const html = (body: string) => new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8" } });
const asset = (body: string) => new Response(body, { headers: { "Content-Type": "text/javascript" } });

function loadWorker(site: Record<string, () => Response>) {
  const store = new Map<string, Response>();
  const path = (k: string | { url: string }) => (typeof k === "string" ? k : new URL(k.url).pathname);
  const cache = {
    keys: async () => [...store.keys()].map((k) => ({ url: `https://car.test${k}` })),
    delete: async (k: { url: string }) => store.delete(path(k)),
    match: async (k: string) => store.get(path(k))?.clone(),
    put: async (k: string, res: Response) => void store.set(path(k), new Response(await res.text())),
    addAll: async (urls: string[]) => void (await Promise.all(urls.map(async (u) => cache.put(u, await fetch(u))))),
  };
  // Like Cloudflare Pages, unknown paths get index.html with status 200.
  const fetch = async (k: string | { url: string }) => (site[path(k)] ?? site["/"])();
  const handlers: Record<string, (e: unknown) => void> = {};
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: { addEventListener: (t: string, h: (e: unknown) => void) => (handlers[t] = h), skipWaiting: () => {} },
    // Opening a real cache takes longer than the page takes to start reading a response.
    caches: { match: cache.match, open: () => new Promise((r) => setTimeout(() => r(cache), 5)) },
    location: { origin: "https://car.test" },
    fetch,
    URL,
    Response,
  });
  return { store, handlers };
}

test("install caches every hashed file reachable from index.html, but never the HTML fallback", async () => {
  const { store, handlers } = loadWorker({
    "/": () => html('<script src="/assets/index-a1.js"></script><link href="/assets/index-b2.css">'),
    "/assets/index-a1.js": () => asset('import("./assets/Viewer-c3.js"),"assets/gone-d4.js"'),
    "/assets/Viewer-c3.js": () => asset('from"./assets/index-a1.js"'),
    "/assets/index-b2.css": () => asset("src:url(/assets/font-e5.woff2)"),
    "/assets/font-e5.woff2": () => asset("font"),
  });
  let done: Promise<unknown> | undefined;
  handlers.install({ waitUntil: (p: Promise<unknown>) => (done = p) });
  await done;
  expect([...store.keys()].filter((k) => k.startsWith("/assets/")).sort()).toEqual([
    "/assets/Viewer-c3.js",
    "/assets/font-e5.woff2",
    "/assets/index-a1.js",
    "/assets/index-b2.css",
  ]);
});

test("a fetched asset is cached even when the page reads it straight away", async () => {
  const { store, handlers } = loadWorker({ "/": () => html(""), "/assets/new-f6.js": () => asset("code") });
  const waits: Promise<unknown>[] = [];
  let reply: Promise<string> | undefined;
  handlers.fetch({
    request: { method: "GET", mode: "cors", url: "https://car.test/assets/new-f6.js" },
    respondWith: (p: Promise<Response>) => (reply = p.then((res) => res.text())),
    waitUntil: (p: Promise<unknown>) => waits.push(p),
  });
  expect(await reply).toBe("code");
  await Promise.all(waits);
  expect(store.has("/assets/new-f6.js")).toBe(true);
});

test("a new version of a model file replaces the old one, and only that one", async () => {
  const { store, handlers } = loadWorker({ "/": () => html(""), "/assets/car-light-bbbbbbbb.bin": () => asset("new car") });
  for (const f of ["car-light-aaaaaaaa", "car-full-aaaaaaaa"]) store.set(`/assets/${f}.bin`, asset("old"));
  const waits: Promise<unknown>[] = [];
  handlers.fetch({
    request: { method: "GET", mode: "cors", url: "https://car.test/assets/car-light-bbbbbbbb.bin" },
    respondWith: (p: Promise<Response>) => waits.push(p),
    waitUntil: (p: Promise<unknown>) => waits.push(p),
  });
  await waits[0];
  await Promise.all(waits);
  expect([...store.keys()].sort()).toEqual(["/assets/car-full-aaaaaaaa.bin", "/assets/car-light-bbbbbbbb.bin"]);
});
