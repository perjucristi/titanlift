const CACHE_NAME = "titanlift-v19";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./cloud.js",
  "./exercise-visuals.js",
  "./victory-card.js",
  "./stealth-ui.js",
  "./hypertrophy-coach.js",
  "./workout-pro.js",
  "./weight-tracker.js",
  "./titan-pro.js",
  "./titan-3d.js",
  "./icons/icon-192x192.png",
  "./icons/icon-512x512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(ASSETS.map((url) => cache.add(url).catch(() => null)))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  // Nu interceptăm Firebase / Web3Forms / CDN-uri externe
  if (url.origin !== self.location.origin) return;

  // Network-first pentru fișierele locale (ia update-urile rapid, dar merge și offline)
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match("./index.html"))
      )
  );
});