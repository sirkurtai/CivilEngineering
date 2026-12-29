// Her açılışta önce sunucudaki en yeni sürüm alınır; internet yoksa telefondaki kopya açılır.
const AD = 'santiye', LISTE = ['./', 'hesap.js', 'birlestir.js', 'uc.js', 'kapi.js', 'imza.js', 'ekip.js', 'harita.js', 'uygulama.js', 'manifest.json', 'ikon-180.png', 'ikon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => c.addAll(LISTE.map(u => new Request(u, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (/^fonts\.g/.test(u.host)) return e.respondWith(caches.open(AD + '-yazi').then(async c => await c.match(e.request) || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; })));
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(AD).then(async c => {
    try { const r = await fetch(new Request(u.href, { cache: 'no-cache' })); if (r.ok) c.put(u.origin + u.pathname, r.clone()); return r; }
    catch (h) { const r = await c.match(u.origin + u.pathname) || await c.match('./'); if (r) return r; throw h; }
  }));
});
