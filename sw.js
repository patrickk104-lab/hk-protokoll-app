// HK Protokoll-App: App-Dateien am Gerät speichern, damit sie auch ohne Netz startet
const CACHE = 'hk-protokoll-14';
const SCHALE = ['./', 'index.html', 'logo.png', 'icon.png', 'manifest.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SCHALE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  const navi = e.request.mode === 'navigate';
  const schluessel = navi ? 'index.html' : e.request;
  const netz = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) { const k = r.clone(); caches.open(CACHE).then(c => c.put(schluessel, k)); } return r; });
  const gespeichert = caches.match(schluessel);
  const warte = new Promise(res => setTimeout(res, 2500));
  e.respondWith(Promise.race([netz.catch(() => null), warte.then(() => null)])
    .then(r => r || gespeichert.then(c => c || netz))
    .catch(() => gespeichert.then(c => c || caches.match('index.html'))));
});
