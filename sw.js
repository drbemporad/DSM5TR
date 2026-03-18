/**
 * DSM-5-TR PWA Service Worker
 *
 * Strategy:
 *   - Cache-first for all app assets (works fully offline after first load)
 *   - On every fetch, also kick off a background network request
 *   - If the network returns a DIFFERENT response, post a message to the
 *     client so the app can prompt the user to refresh
 *   - The cache name is versioned — bump CACHE_VERSION to force a full
 *     cache refresh on the next visit (even without a new SW registration)
 */

const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = `dsm5tr-${CACHE_VERSION}`;

// All files that make up the app shell
const APP_SHELL = [
  './index.html',
  './manifest.json',
  './icons/icon-192x192.png',
  './icons/icon-512x512.png'
];

// ─── Install ────────────────────────────────────────────────────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  // Take control immediately (don't wait for old SW to die)
  self.skipWaiting();
});

// ─── Activate ───────────────────────────────────────────────────────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k.startsWith('dsm5tr-') && k !== CACHE_NAME)
          .map(k => {
            console.log('[SW] Deleting old cache:', k);
            return caches.delete(k);
          })
      )
    ).then(() => self.clients.claim())
  );
});

// ─── Fetch ───────────────────────────────────────────────────────────────────
self.addEventListener('fetch', event => {
  // Only handle GET requests for same-origin / relative URLs
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;

  // Skip non-http(s) requests (chrome-extension://, etc.)
  if (!url.protocol.startsWith('http')) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(event.request);

      // Fire off a background fetch regardless
      const fetchPromise = fetch(event.request.clone()).then(async networkResponse => {
        if (networkResponse && networkResponse.status === 200) {
          // Store a clone in cache
          cache.put(event.request, networkResponse.clone());

          // If we already served a cached copy, check whether the network
          // version differs — if so, tell the client to offer a reload
          if (cached) {
            const [cachedText, networkText] = await Promise.all([
              cached.clone().text().catch(() => null),
              networkResponse.clone().text().catch(() => null)
            ]);
            if (cachedText !== null && networkText !== null && cachedText !== networkText) {
              notifyClients({ type: 'UPDATE_AVAILABLE', version: CACHE_VERSION });
            }
          }
        }
        return networkResponse;
      }).catch(() => null); // network failure — swallow, we'll use cache

      // Serve cache immediately if we have it, otherwise wait for network
      return cached || fetchPromise;
    })
  );
});

// ─── Message from client ────────────────────────────────────────────────────
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  if (event.data && event.data.type === 'GET_VERSION') {
    event.source.postMessage({ type: 'VERSION', version: CACHE_VERSION });
  }
});

// ─── Helper: broadcast to all clients ───────────────────────────────────────
function notifyClients(msg) {
  self.clients.matchAll({ type: 'window' }).then(clients => {
    clients.forEach(c => c.postMessage(msg));
  });
}
