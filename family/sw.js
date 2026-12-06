// Regia è passata dentro Muoviti: questo service worker si toglie da solo.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('family-r-')).map(k => caches.delete(k)))).then(() => self.registration.unregister())));
