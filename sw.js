
const CACHE_VERSION = "v2";
const CACHE_NAME = `gestao-caixa-${CACHE_VERSION}`;

const urlsToCache = [
  "./",
  "./index.html",
  "./offline.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        await cache.addAll(urlsToCache);
      } catch (err) {
        console.warn("Failed to cache some resources during install:", err);
      }
      self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) return caches.delete(key);
        })
      );
      self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;

  // Only handle GET requests for internal resources or navigations
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  
  // Skip caching for external APIs like Supabase
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await fetch(req);
        } catch (err) {
          console.log("Fetch failed, serving offline page:", err);
          const cache = await caches.open(CACHE_NAME);
          const offlinePage = await cache.match("./offline.html");
          return offlinePage || new Response("Sem internet", { status: 503 });
        }
      })()
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(req);
      if (cached) return cached;

      try {
        const response = await fetch(req);
        if (response && response.status === 200 && response.type === 'basic') {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, response.clone());
        }
        return response;
      } catch (err) {
        // Return a silent failure for non-navigation assets
        return new Response("Erro de carregamento", { status: 408 });
      }
    })()
  );
});
