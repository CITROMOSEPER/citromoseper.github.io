// The launcher without a connection. It is registered for /index.html only: the apps and their sites, at the same address, have nothing to do with it.
// Raise the number when a file in the list changes.
const CACHE = 'launcher-v1';
const FILES = ['index.html', 'manifest.webmanifest', 'img/icon.svg', 'img/icon-192.png', 'fonts/inter-latin.woff2', 'fonts/inter-latin-ext.woff2', 'fonts/inter-cyrillic.woff2', 'fonts/bricolage-latin.woff2', 'fonts/bricolage-latin-ext.woff2',
  ...['whiteboard', 'circuit', 'physics', 'chemistry'].flatMap((k) => [`img/${k}.svg`, `img/${k}-light.webp`, `img/${k}-dark.webp`])];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('launcher-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const kept = () => caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true }));
  // the page itself as it is now, if there is a connection; everything else as it was kept
  e.respondWith(req.mode === 'navigate' ? fetch(req).catch(async () => (await kept()) || Response.error()) : kept().then((r) => r || fetch(req)));
});
