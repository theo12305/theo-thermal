// Keeps the whole game on the phone so it opens offline.
// The web build replaces __BUILD__ with the commit id, so each published version gets a fresh cache.
const PREFIX = 'theo-thermal-', CACHE = PREFIX + '__BUILD__';
const FILES = ['./', 'geology.js', 'rocks.js', 'towns.js', 'game.js', 'map/world.webp', 'manifest.webmanifest', 'fonts/lilita-one.woff2', 'fonts/nunito.woff2', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));

// Other sites on the same github.io address can have caches too, so only this game's own old caches are removed.
self.addEventListener('activate', e => e.waitUntil((async () => {
  const update = (await caches.keys()).some(k => k.startsWith(PREFIX) && k !== CACHE);
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
  // Pages from before version 7 cannot reload themselves, so they are reloaded from here. Newer ones answer and choose a good moment.
  if (update) for (const c of await self.clients.matchAll({ type: 'window' })) { const yes = await new Promise(ok => { const m = new MessageChannel(); m.port1.onmessage = () => ok(true); c.postMessage('can-reload', [m.port2]); setTimeout(() => ok(false), 1500); }); if (!yes) c.navigate(c.url).catch(() => {}); }
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
