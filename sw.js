/* Paintwild · service worker: la app abre sin conexión y con conexión siempre carga la última versión */
const CACHE = 'paintwild-v6';
const CORE = ['./', 'index.html', 'css/style.css', 'js/core.js', 'js/icons.js', 'js/templates.js', 'js/brushes.js', 'js/gif.js', 'js/lessons.js', 'js/app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const rq = e.request; if (rq.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    try { const r = await fetch(rq); if (r && (r.ok || r.type === 'opaque')) c.put(rq, r.clone()); return r; }
    catch (err) { const hit = await c.match(rq, { ignoreSearch: rq.mode === 'navigate' }); if (hit) return hit; throw err; }
  }));
});
