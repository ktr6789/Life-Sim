const scope = self.registration.scope;
self.addEventListener("message", (event) => {
  if (event.data === "apply-update") event.waitUntil(self.skipWaiting());
});
const assets = urls.map((path) => new URL(path.slice(1), scope).href);
self.addEventListener("install", (event) =>
  // A fresh cache name alone can still pick up yesterday's HTML from HTTP.
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll(
          assets.map((url) => new Request(url, { cache: "reload" })),
        ),
      ),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("years-between-") && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin || event.request.method !== "GET") return;
  url.search = "";
  const path =
    url.href === scope ? new URL("index.html", scope).href : url.href;
  if (assets.includes(path))
    event.respondWith(
      caches
        .open(cacheName)
        .then(
          async (cache) => (await cache.match(path)) || fetch(event.request),
        ),
    );
});
