// Hand-written service worker. Bump VERSION when the shell list or caching rules change; old caches are deleted on activate.
const VERSION = "v2";
const CACHE = `crp-${VERSION}`;
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/diagrams/1954-ford.svg"];

const isHtml = (res) => (res.headers.get("Content-Type") || "").includes("text/html");

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("crp-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;

  // Vite content-hashes everything under /assets/, so a cached copy is never stale.
  if (url.pathname.startsWith("/assets/")) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            // A missing old chunk gets the SPA HTML fallback; never cache that as the asset.
            if (res.ok && !isHtml(res)) caches.open(CACHE).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // HTML and other unhashed files: network first so deploys show up, cache when offline.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && (req.mode !== "navigate" || isHtml(res))) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req.mode === "navigate" ? "/" : req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req.mode === "navigate" ? "/" : req).then((hit) => hit || Response.error())),
  );
});
