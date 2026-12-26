// Offline-Cache für die Etiketten-App (Version hochzählen bei Änderungen)
const V = 'etiketten-v1';
const CORE = ['./', 'index.html', 'manifest.json', 'liste.json', 'ean.json', 'fotos/index.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), foto = u.pathname.includes('/fotos/p');
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    // Fotos: Cache zuerst. Rest: Netz zuerst (immer aktuell), Cache als Offline-Reserve.
    if (hit && foto) return hit;
    return fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(ch => ch.put(e.request, c)); } return r; }).catch(() => hit || Response.error());
  }));
});
