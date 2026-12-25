// Offline support. Network first, so a new version on GitHub shows up as soon as the device is online;
// the cached copy is used only when there is no connection.
const CACHE = 'pizza-math-v3';
const CORE = ['./', 'index.html', 'js/gen.js', '../shared/game.js', 'js/app.js', '../shared/cloud.js', '../shared/firebase/firebase-app.js', '../shared/firebase/firebase-auth.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.startsWith('pizza-math-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  // same-origin files: always ask GitHub whether they changed (skip the 10-minute browser cache) so updates show at once
  const req = u.origin === location.origin ? new Request(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : r;
  e.respondWith(fetch(req).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
