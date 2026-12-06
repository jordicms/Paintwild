/* Paintwild · service worker: la app abre sin conexión y se actualiza sola en segundo plano */
const CACHE = 'paintwild-v2';
const CORE = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/icons.js', 'js/templates.js', 'js/brushes.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const rq = e.request; if (rq.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(rq, { ignoreSearch: rq.mode === 'navigate' });
    const net = fetch(rq).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(rq, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
