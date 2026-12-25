// Far Waters: keeps the four games on the device so the home-screen app opens without a connection.
// Pages are fetched fresh when there is a connection (so a new version arrives at once) and from the copy when there
// is none. Fonts and pictures are served from the copy and refreshed behind it.
const CACHE = 'far-waters-v1';
const CORE = ['./', 'pepper/', 'saffron/', 'chili/', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url), own = url.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!own && !font) return;
  const keep = res => { if (res && (res.ok || res.type === 'opaque')){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; };
  if (own && (r.mode === 'navigate' || r.destination === 'document'))
    e.respondWith(fetch(r).then(keep).catch(() => caches.match(r, {ignoreSearch:true}).then(m => m || caches.match('./'))));
  else e.respondWith(caches.match(r).then(m => { const net = fetch(r).then(keep).catch(() => m); return m || net; }));
});
