const CACHE = 'salah-garden-v6-1-firebase';

const FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './js/config.js',
  './js/utils.js',
  './js/storage.js',
  './js/prayers.js',
  './js/checklist.js',
  './js/garden.js',
  './js/reports.js',
  './manifest.webmanifest',
  './icon.svg'
];

// INSTALL
self.addEventListener('install', event => {
  self.skipWaiting();

  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES))
  );
});

// ACTIVATE
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// FETCH
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Firebase and external requests bypass the cache.
  if (url.origin !== self.location.origin) return;

  // Handle page navigation separately.
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() =>
        caches.match('./index.html')
      )
    );
    return;
  }

  // Static assets: cache first, then network.
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE).then(cache =>
            cache.put(event.request, copy)
          );
        }

        return response;
      });
    })
  );
});
