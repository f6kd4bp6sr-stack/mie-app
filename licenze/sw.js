// Pianificazione: funziona anche senza internet. Versione 77484ae701
const CACHE = 'licenze-77484ae701';
const FILES = ['./', './index.html', './licenze.html', './taichi.html', './progressi.html', './contratto.html', './cassaforte.html', './metodo.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './jsqr.js', './qrcode.js', './cultura-dati.js', './investimenti.js', './cedolino_pdf.js', './orologio.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('licenze-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // GitHub e altri siti: sempre dalla rete, mai in cache
  if (new URL(e.request.url).pathname.endsWith('version.json')) return; // sempre dalla rete
  if (/(news-pensione|scheda-pensione\.cifrata|occasioni-torino|cultura-novita|stampa-oggi)\.json$/.test(new URL(e.request.url).pathname)) return; // novità e scheda cifrata: sempre dalla rete (l'app ne tiene una copia)
  if (e.request.mode === 'navigate') { const pn = new URL(e.request.url).pathname, page = pn.endsWith('taichi.html') ? './taichi.html' : pn.endsWith('cassaforte.html') ? './cassaforte.html' : pn.endsWith('progressi.html') ? './progressi.html' : pn.endsWith('contratto.html') ? './contratto.html' : pn.endsWith('licenze.html') ? './licenze.html' : pn.endsWith('metodo.html') ? './metodo.html' : './index.html'; e.respondWith(fetch(e.request, { cache: 'no-store' }).then(r => { const cp = r.clone(); if (r.ok) caches.open(CACHE).then(c => { c.put(page, cp); c.match('./progressi.html').then(h => h || c.addAll(FILES).catch(() => {})); }); return r.ok ? r : caches.open(CACHE).then(c => c.match(page)).then(h => h || r); }).catch(() => caches.open(CACHE).then(c => c.match(page)))); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })));
});
