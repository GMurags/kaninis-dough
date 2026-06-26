// Kanini's Dough — Service Worker
// Version: 1.0
// Purpose: Cache the app so it loads offline.
// This file does THREE things only:
//   1. On install: saves index.html to the device cache
//   2. On fetch: serves from cache if available, otherwise goes to network
//   3. On activate: cleans up any old cache versions
// It does NOT intercept JSONBin API calls (those always go direct to network).
// It does NOT read, store, or transmit any user data.

const CACHE_NAME = 'kaninis-dough-v1';

// Only these files get cached — nothing else
const FILES_TO_CACHE = [
  '/kaninis-dough/',
  '/kaninis-dough/index.html',
];

// INSTALL: cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// ACTIVATE: remove old cache versions
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// FETCH: serve from cache for app files, network for everything else
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API calls (JSONBin, Anthropic) always go direct to network — never cached
  if (url.hostname !== self.location.hostname) {
    return; // let browser handle it normally
  }

  // App files: try cache first, fall back to network
  event.respondWith(
    caches.match(event.request).then(cached => {
      return cached || fetch(event.request);
    })
  );
});
