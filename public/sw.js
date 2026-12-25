// Hand-written service worker. Bump VERSION when the shell list or caching rules change; old caches are deleted on activate.
const VERSION = "v5";
const CACHE = `crp-${VERSION}`;
const SHELL = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

const isHtml = (res) => (res.headers.get("Content-Type") || "").includes("text/html");

// Clone before returning: once the page starts reading the response it can no longer be copied.
const save = (e, key, res) => {
  const copy = res.clone();
  e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy).then(() => dropOldModels(c, key))));
};

// A model file is megabytes and gets a new name whenever the car changes, so only the newest of each is kept.
const modelName = (url) => (new URL(url, location.origin).pathname.match(/^\/assets\/(.+)-[\w-]{8}\.bin$/) || [])[1];
async function dropOldModels(cache, key) {
  const url = typeof key === "string" ? key : key.url, name = modelName(url);
  if (!name) return;
  const old = (await cache.keys()).filter((k) => modelName(k.url) === name && k.url !== url);
  await Promise.all(old.map((k) => cache.delete(k)));
}

// The first visit loads its files before this worker runs, so install follows the hashed names from index.html itself.
async function addAssets(cache, text) {
  const names = new Set(text.match(/assets\/[\w.-]+\.(?:js|css|woff2)\b/g));
  await Promise.all(
    [...names].map(async (name) => {
      const url = `/${name}`;
      if (await cache.match(url)) return;
      const res = await fetch(url);
      if (!res.ok || isHtml(res)) return;
      await cache.put(url, res.clone());
      if (!name.endsWith(".woff2")) await addAssets(cache, await res.text());
    }),
  );
}

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(async (c) => {
        await c.addAll(SHELL);
        await addAssets(c, await (await c.match("/")).text());
      })
      .then(() => self.skipWaiting()),
  );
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
            if (res.ok && !isHtml(res)) save(e, req, res);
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
        if (res.ok && (req.mode !== "navigate" || isHtml(res))) save(e, req.mode === "navigate" ? "/" : req, res);
        return res;
      })
      .catch(() => caches.match(req.mode === "navigate" ? "/" : req).then((hit) => hit || Response.error())),
  );
});
