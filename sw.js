// Service Worker per al joc de Truc Valencià - v31 (Network-First)
const CACHE_NAME = 'truc-valencia-v31';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => caches.delete(key)) // Elimina tots els caches antics immediatament
      );
    })
  );
  self.clients.claim();
});

// Estratègia Network-First: cerca sempre la versió més actual a la xarxa, i si està offline, usa la memòria cau
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // No cachejar descàrregues APK, API dinàmica ni WebSockets
  if (
    event.request.method !== 'GET' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/descargar/') ||
    url.pathname.endsWith('.apk')
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});
