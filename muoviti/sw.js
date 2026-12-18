// Muoviti: funziona anche senza internet. Versione eaff0e0bb5
const CACHE = 'muoviti-eaff0e0bb5';
const FILES = ['./', './index.html', './family-motore.js', './family-qr.js', './vicino.js', './mappa.js', './percorso.js', './disegni.js', './festa.js', './avvisi.js', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('muoviti-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === self.location.origin && u.pathname.includes('/family/moduli/')) { // moduli di Family e catalogo: dalla rete, senza rete l'ultima copia
    const chiave = u.pathname.endsWith('.json') ? u.origin + u.pathname : e.request; // il catalogo una copia sola
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(chiave, cp)); return r; } return caches.open(CACHE).then(c => c.match(chiave, { ignoreSearch: true })).then(h => h || r); }).catch(() => caches.open(CACHE).then(c => c.match(chiave, { ignoreSearch: true })).then(h => h || Response.error())));  // anche con un errore del sito (404, 500) vale l'ultima copia buona
    return; }
  if (u.origin !== self.location.origin || !u.pathname.includes('/muoviti/')) return; // altri siti e altre app: sempre dalla rete
  if (/(version|avvisi-gtt)\.json$/.test(u.pathname) || u.pathname.includes('/muoviti/mappa/')) return; // dati che cambiano: sempre dalla rete, mai in cache
  if (/\/(fermate|strade)\.json$/.test(u.pathname)) { // fermate e vie GTT (cambiano ogni settimana): dalla rete, senza rete l'ultima copia
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(u.origin + u.pathname, cp)); } return r; }).catch(() => caches.open(CACHE).then(c => c.match(u.origin + u.pathname)).then(h => h || Response.error())));
    return; }
  if (e.request.mode === 'navigate') { // rete con limite di 3 s, poi copia salvata
    const rete = fetch(e.request, { cache: 'no-store' }).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); } return r; });
    const limite = new Promise(ok => setTimeout(ok, 3000)).then(() => caches.match('./index.html'));
    e.respondWith(Promise.race([rete.catch(() => caches.match('./index.html')), limite.then(h => h || rete)]).then(r => r || rete));
    return; }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(h => h || Response.error()))));  // senza rete: la copia installata (es. family-motore.js senza ?v=)
});
