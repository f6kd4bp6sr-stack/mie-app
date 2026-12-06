// Family: funziona anche senza internet. Cache family-r-78a97ea0c8
const CACHE = 'family-r-78a97ea0c8';
const PREF = CACHE.replace(/-[0-9a-f]+$/, '-');
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREF) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const SCOPE = new URL(self.registration.scope).pathname;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(SCOPE)) return; // altri siti e altre app: sempre dalla rete
  const rel = u.pathname.slice(SCOPE.length);
  if (rel.includes('/')) return; // ingressi dei membri nelle sottocartelle: non toccarli
  if (rel.endsWith('version.json')) return; // sempre dalla rete, mai in cache
  if (e.request.mode === 'navigate') { // rete con limite di 3 s, poi copia salvata
    const rete = fetch(e.request, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return r; });
    const limite = new Promise(ok => setTimeout(ok, 3000)).then(() => caches.open(CACHE).then(c => c.match('./index.html')));
    e.respondWith(Promise.race([rete.catch(() => caches.open(CACHE).then(c => c.match('./index.html'))), limite.then(h => h || rete)]).then(r => r || rete));
    return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })));
});
