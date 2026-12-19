const CACHE_NAME = "my-shop-shell-v3";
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
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put("/index.html", response.clone());
          } catch (error) {
            console.warn("MY SHOP navigation cache update skipped:", error);
          }
        }
        return response;
      } catch (error) {
        return (await caches.match("/index.html")) ||
          (await caches.match("/")) ||
          Response.error();
      }
    })());
    return;
  }

  // Use fresh JS and CSS after every deployment. Fall back to cache only offline.
  if (["style", "script", "font", "image"].includes(request.destination)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, response.clone());
          } catch (error) {
            console.warn("MY SHOP asset cache update skipped:", error);
          }
        }
        return response;
      } catch (error) {
        return (await caches.match(request)) || Response.error();
      }
    })());
  }
});
