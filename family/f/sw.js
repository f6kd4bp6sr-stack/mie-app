// Family: funziona anche senza internet. Cache family-f-54c9e5f965
const CACHE = 'family-f-54c9e5f965';
const PREF = CACHE.replace(/-[0-9a-f]+$/, '-');
const FILES = ['./', './index.html', './avvio.js', './profilo.js', './app.js', './motore.js', './vicino.js', './mappa.js', './percorso.js', './disegni.js', './festa.js', './avvisi.js', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREF) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const SCOPE = new URL(self.registration.scope).pathname;
const MODULI = new URL('../moduli/', self.registration.scope).pathname;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === self.location.origin && u.pathname.startsWith(MODULI)) { // moduli e catalogo: dalla rete, senza rete l'ultima copia
    const chiave = u.pathname.endsWith('.json') ? u.origin + u.pathname : e.request; // il catalogo una copia sola
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(chiave, cp)); return r; } return caches.open(CACHE).then(c => c.match(chiave, { ignoreSearch: true })).then(h => h || r); }).catch(() => caches.open(CACHE).then(c => c.match(chiave, { ignoreSearch: true })).then(h => h || Response.error())));  // anche con un errore del sito (404, 500) vale l'ultima copia buona
    return; }
  if (u.origin === self.location.origin && /\/muoviti\/(fermate|strade)\.json$/.test(u.pathname)) { // fermate e vie GTT di «Fermate vicine» (cambiano ogni settimana): dalla rete, senza rete l'ultima copia
    const chiave = u.origin + u.pathname;
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(chiave, cp)); } return r; }).catch(() => caches.open(CACHE).then(c => c.match(chiave)).then(h => h || Response.error())));
    return; }
  if (u.origin !== self.location.origin || !u.pathname.startsWith(SCOPE)) return; // GitHub, GTT e altre app: sempre dalla rete
  if (u.pathname.endsWith('version.json') || u.pathname.endsWith('/muoviti/avvisi-gtt.json') || u.pathname.includes('/muoviti/mappa/')) return; // la mappa ha la sua memoria (fm-mappa), tenuta da mappa.js // sempre dalla rete, mai in cache
  if (e.request.mode === 'navigate') { // rete con limite di 3 s, poi copia salvata
    const rete = fetch(e.request, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return r; });
    const limite = new Promise(ok => setTimeout(ok, 3000)).then(() => caches.open(CACHE).then(c => c.match('./index.html')));
    e.respondWith(Promise.race([rete.catch(() => caches.open(CACHE).then(c => c.match('./index.html'))), limite.then(h => h || rete)]).then(r => r || rete));
    return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(h => h || Response.error()))));  // senza rete: la copia installata (es. motore.js senza ?v=)
});
