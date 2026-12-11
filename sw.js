// The apps moved to /math/ and /minha/, each with its own offline worker. This one removes itself.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.map(k => k === 'pizza-math-v1' ? caches.delete(k) : 0))).then(() => self.registration.unregister())));
