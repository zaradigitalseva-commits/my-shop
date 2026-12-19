const CACHE_NAME = "my-shop-shell-v2";
const APP_SHELL = ["/", "/index.html", "/manifest.webmanifest", "/icons/my-shop.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("my-shop-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Firebase/auth/data requests must always go directly to the network.
  if (url.pathname.startsWith("/__/") || url.pathname.includes("firestore")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", copy)));
        }
        return response;
      }).catch(async () => {
        return (await caches.match("/index.html")) || (await caches.match("/"));
      })
    );
    return;
  }

  // Use fresh JS and CSS after every deployment. Fall back to cache only offline.
  if (["style", "script", "font", "image"].includes(request.destination)) {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      }).catch(async () => {
        return (await caches.match(request)) || Response.error();
      })
    );
  }
});
