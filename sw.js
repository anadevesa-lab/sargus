// SARGUS — funciona sem rede depois da primeira visita.
const V = '20261214171930';
const CORE = ['./', 'index.html', 'dc-mini.js', 'vendor/firebase/hpnl-cloud.js', 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', 'assets/logo.svg', 'assets/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open('hpnl-' + V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('hpnl-') && k !== 'hpnl-' + V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // previsões e mapa vêm sempre da rede
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then((res) => { const cp = res.clone(); caches.open('hpnl-' + V).then((c) => c.put('index.html', cp)); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open('hpnl-' + V).then((c) => c.put(r, cp)); } return res; })));
});
