const cacheName = 'nutrition-quick-add-v1';
const assets = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const assetUrls = new Set(assets.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('nutrition-') && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !assetUrls.has(request.url)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        try {
          const cache = await caches.open(cacheName);
          await cache.put(request, response.clone());
        } catch {}
      }
      return response;
    } catch {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) || Response.error();
    }
  })());
});
