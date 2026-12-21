const CACHE = 'salah-garden-v9-bundle';
const FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './journal-v9.js',
  './js/config.js',
  './js/utils.js',
  './js/storage.js',
  './js/prayers.js',
  './js/checklist.js',
  './js/garden.js',
  './js/badges.js',
  './js/cloud.js',
  './js/reports.js',
  './manifest.webmanifest',
  './icon.svg'
];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(file=>new Request(file,{cache:'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  // Prefer the deployed files when online and keep a copy for offline use.
  event.respondWith(
    fetch(event.request,{cache:'no-cache'}).then(async response => {
      if (response.ok) {
        const cache=await caches.open(CACHE);
        await cache.put(event.request,response.clone());
      }
      return response;
    }).catch(async ()=>{
      const cached=await caches.match(event.request);
      if (cached) return cached;
      if (event.request.mode==='navigate') return caches.match('./index.html');
      return Response.error();
    })
  );
});
