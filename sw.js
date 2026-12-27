// Bewaart het zakboekje op het toestel, zodat het ook zonder internet opent.
const CACHE = 'zakboekje-ce9a84f40c2a';
const FILES = ["./", "manifest.webmanifest", "barlow-latin-400-normal.woff2", "barlow-latin-500-normal.woff2", "barlow-latin-600-normal.woff2", "barlow-semi-condensed-latin-600-normal.woff2", "barlow-semi-condensed-latin-700-normal.woff2", "icoon-61132c-180.png", "icoon-61132c-192.png", "icoon-61132c-48.png", "icoon-61132c-512.png", "logo.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('zakboekje-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Eerst de nieuwste pagina. Geen antwoord binnen 3 seconden: de bewaarde versie.
    e.respondWith((async () => {
      const bewaard = await caches.match('./');
      const net = fetch(e.request, {cache: 'no-cache'}).then(r => r.ok ? r : (bewaard || r));
      if (!bewaard) return net;
      const wacht = new Promise(r => setTimeout(() => r(bewaard), 3000));
      return Promise.race([net.catch(() => bewaard), wacht]);
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
