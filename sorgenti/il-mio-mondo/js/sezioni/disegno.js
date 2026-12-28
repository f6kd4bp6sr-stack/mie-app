/* ================= 🎨 DISEGNO: tela libera, impara a disegnare, il mio museo =================
   - Tela: matita, pennarello, pastello, acquerello, sfumino, gomma, secchiello, forme (linea, rettangolo, ovale),
     righello (linee dritte), simmetria a specchio, livelli (fino a 5), foglio di ricalco (una foto o un modello sotto),
     annulla/ripeti. Apple Pencil: pressione (matita, pastello, acquerello), inclinazione (matita), anteprima al passaggio;
     quando la penna tocca il foglio il dito e il palmo non disegnano («✏️ Solo Pencil», si può cambiare).
   - I miei quaderni: js/sezioni/disegno-quaderni.js (stessa tela in versione semplice, neon, pixel art, due giochi).
   - Impara: il percorso di data/domande/disegno.js (5 fasi, progetti a livelli). Ogni progetto: passi con la guida
     tratteggiata da ricalcare («Guarda» mostra il tratto animato), poi «Ora da sola» senza guida.
   - Il mio museo: ogni disegno salvato diventa un quadro; il museo cresce (sale, cornici, arredi, visitatori).
   Dati: store 'disegno' (progressi, elenco dei quadri con anteprima piccola: entra nelle copie);
   immagini grandi e livelli nel database dell'iPad 'mondo-disegni' (restano sull'iPad: per tenerle altrove, «Condividi»). */
const DS_KEY = 'disegno', DS_W = 1200, DS_H = 900, DS_S = 1.25, DS_MAXL = 5;
const dsState = () => { const s = Object.assign({ done: {}, museo: [], opts: {}, visti: {} }, store.get(DS_KEY, {})); if (!Array.isArray(s.museo)) s.museo = []; return s; };
const dsSave = s => store.set(DS_KEY, s);
const DSDB = {
  db() { return new Promise((res, rej) => { try { const r = indexedDB.open('mondo-disegni', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }); },
  async op(mode, fn) { const db = await this.db(); return new Promise((res, rej) => { const tx = db.transaction('f', mode), st = tx.objectStore('f'), q = fn(st); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }); },
  get(k) { return this.op('readonly', s => s.get(k)).catch(() => null); },
  put(k, v) { return this.op('readwrite', s => s.put(v, k)).catch(() => null); },
  del(k) { return this.op('readwrite', s => s.delete(k)).catch(() => null); }
};
const dsCol = k => DIS_COL[k] || k || '#222222';
const dsFase = id => DIS_FASI.find(f => f.id === id);
const dsProj = id => DIS_PROG.find(p => p.id === id);
/* sblocco progressivo: la prima fase è aperta; ogni fase si apre con 3 progetti finiti della precedente; dentro la fase, un progetto alla volta */
function dsFaseOpen(i, s) { if (i === 0 || DIS_FASI[i].libera) return true; while (i > 0 && DIS_FASI[i - 1].libera) i--; if (i === 0) return true; const prev = DIS_PROG.filter(p => p.f === DIS_FASI[i - 1].id); return prev.filter(p => s.done[p.id]).length >= Math.min(3, prev.length); }
function dsProjOpen(p, s) { const i = DIS_FASI.findIndex(f => f.id === p.f); if (!dsFaseOpen(i, s)) return false; if (DIS_FASI[i].libera) return true; const L = DIS_PROG.filter(q => q.f === p.f), k = L.indexOf(p); return k === 0 || !!s.done[L[k - 1].id] || !!s.done[p.id]; }
const dsNext = s => DIS_PROG.find(p => !s.done[p.id] && dsProjOpen(p, s));

/* ================= 🏛️ il museo che cresce ================= */
const DS_LIV = [[0, 'La mia piccola galleria'], [3, 'La mia galleria'], [8, 'Il mio museo'], [15, 'Il grande museo'], [30, 'Il museo nazionale'], [50, 'Il museo dei capolavori']];
const DS_ARR = [[2, '🪑', 'una panchina per i visitatori'], [4, '🪴', 'le piante all’ingresso'], [6, '💡', 'le luci per i quadri'], [9, '🗿', 'una statua'], [12, '🟥', 'il tappeto rosso'], [16, '⛲', 'la fontana'], [20, '🎻', 'la musica nelle sale'], [25, '🎟️', 'la biglietteria'], [35, '🌟', 'la sala dei capolavori illuminata'], [50, '🏛️', 'la facciata con le colonne']];
const dsLiv = n => DS_LIV.filter(x => n >= x[0]).pop()[1];
const dsCornice = n => n >= 15 ? 'oro' : n >= 5 ? 'argento' : 'legno';
/* i disegni dei quaderni si conservano nel museo, ma non contano per livelli, arredi, cornici e visitatori: salvare non è un premio */
const dsNPrem = s => s.museo.filter(q => q.sala !== 'quad').length;
const dsQuanti = n => n + (n === 1 ? ' quadro' : ' quadri');
const dsSale = s => { const R = [{ id: 'libera', ic: '🖌️', n: 'Sala della fantasia' }].concat(DIS_FASI.map(f => ({ id: f.id, ic: f.ic, n: f.sala }))); R.push({ id: 'quad', ic: '📒', n: 'Sala dei quaderni' }); if (s.museo.some(q => q.top)) R.push({ id: 'top', ic: '⭐', n: 'Sala dei capolavori' }); return R; };
const dsInSala = (s, id) => id === 'top' ? s.museo.filter(q => q.top) : s.museo.filter(q => (q.sala || 'libera') === id);
const dsVisit = n => n ? Math.round(n * 37 + Math.sqrt(n) * 113) : 0;

/* ================= pagina ================= */
let dsView = 'home', dsSala = null;
/* illustrazioni delle quattro parti (disegni originali in SVG) */
const DS_ILL = {
  impara: '<svg viewBox="0 0 220 150" aria-hidden="true"><rect x="28" y="12" width="150" height="126" rx="10" fill="#fffdf7" stroke="#c9ccd8" stroke-width="3"/><g fill="none" stroke="#4f7fe0" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 8"><circle cx="103" cy="56" r="28"/><ellipse cx="103" cy="107" rx="36" ry="23"/></g><g fill="none" stroke="#33304a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M81 39 L77 18 L97 29"/><path d="M110 29 L130 18 L125 39"/></g><circle cx="93" cy="54" r="4" fill="#33304a"/><circle cx="114" cy="54" r="4" fill="#33304a"/><g transform="rotate(38 176 100)"><rect x="166" y="40" width="20" height="78" rx="3" fill="#ffc73c"/><rect x="166" y="34" width="20" height="14" rx="4" fill="#ff8fb3"/><path d="M166 118 L176 140 L186 118Z" fill="#f3d9a4"/><path d="M172 131 L176 140 L180 131Z" fill="#33304a"/></g></svg>',
  quad: '<svg viewBox="0 0 220 180" aria-hidden="true"><g transform="rotate(-9 90 100)"><rect x="32" y="30" width="112" height="136" rx="10" fill="#ffd7e5" stroke="#e0568b" stroke-width="3"/></g><g transform="rotate(7 130 100)"><rect x="76" y="28" width="112" height="136" rx="10" fill="#d8f0ea" stroke="#0f766e" stroke-width="3"/></g><rect x="52" y="30" width="116" height="140" rx="10" fill="#fffdf7" stroke="#c9ccd8" stroke-width="3"/><circle cx="110" cy="31" r="10" fill="#7c3aed"/><circle cx="107" cy="28" r="3" fill="#fff" opacity=".8"/><path d="M76 96 Q76 62 110 62 Q144 62 144 96 Q144 126 110 126 Q76 126 76 96Z" fill="#ffe08a" stroke="#33304a" stroke-width="4"/><circle cx="96" cy="91" r="5" fill="#33304a"/><circle cx="124" cy="91" r="5" fill="#33304a"/><path d="M100 104 Q110 115 120 104" fill="none" stroke="#33304a" stroke-width="4" stroke-linecap="round"/><ellipse cx="87" cy="104" rx="7" ry="4" fill="#ff8fb3"/><ellipse cx="133" cy="104" rx="7" ry="4" fill="#ff8fb3"/><path d="M76 146 H144 M86 157 H134" stroke="#c9ccd8" stroke-width="5" stroke-linecap="round"/></svg>',
  libera: '<svg viewBox="0 0 220 150" aria-hidden="true"><rect x="20" y="18" width="160" height="116" rx="10" fill="#fffdf7" stroke="#c9ccd8" stroke-width="3"/><path d="M38 108 Q62 30 88 82 T140 66" fill="none" stroke="#e0568b" stroke-width="11" stroke-linecap="round"/><path d="M40 118 Q90 92 160 112" fill="none" stroke="#2e9e44" stroke-width="9" stroke-linecap="round"/><circle cx="148" cy="44" r="15" fill="#ffc73c"/><g transform="rotate(40 180 80)"><rect x="174" y="24" width="14" height="70" rx="7" fill="#3fa9f5"/><rect x="173" y="90" width="16" height="14" fill="#c9ccd8"/><path d="M173 104 Q171 126 181 138 Q191 126 189 104Z" fill="#7c3aed"/></g></svg>',
  museo: '<svg viewBox="0 0 220 150" aria-hidden="true"><path d="M110 8 L196 42 H24Z" fill="#e9dcc3" stroke="#8b6f47" stroke-width="3" stroke-linejoin="round"/><rect x="34" y="42" width="152" height="88" fill="#f7efe0" stroke="#8b6f47" stroke-width="3"/><rect x="22" y="130" width="176" height="12" rx="3" fill="#c9b48c"/><rect x="52" y="58" width="50" height="42" fill="#cfe8fb" stroke="#8b5a2b" stroke-width="7"/><path d="M58 92 L72 74 L82 86 L88 80 L97 92Z" fill="#2e9e44"/><rect x="118" y="58" width="50" height="42" fill="#fff" stroke="#8b5a2b" stroke-width="7"/><circle cx="143" cy="79" r="12" fill="#e0568b"/></svg>'
};
PAGES.disegno = el => {
  const s = dsState(), n = s.museo.length, np = dsNPrem(s), nx = dsNext(s), ndone = Object.keys(s.done).length;
  el.classList.add('ds-page');
  if (dsView === 'impara') return dsImpara(el, s);
  if (dsView === 'museo') return dsMuseo(el, s);
  if (dsView !== 'home' && typeof dqView === 'function' && dqView(el, s)) return;
  dsView = 'home';
  if (typeof dqSummary === 'function') { dqSummary(s); dqWarm(); }
  const idea = DIS_IDEE[(new Date().getDate() + new Date().getMonth() * 31) % DIS_IDEE.length];
  const card = (id, ill, t, d, big) => '<button type="button" class="ds-door' + (big ? ' big' : '') + '" id="ds-' + id + '">' + DS_ILL[ill] + '<span><b>' + t + '</b><small>' + d + '</small></span></button>';
  el.innerHTML = '<button type="button" class="v2-back" id="ds-casa">← Casa</button><h1 class="v2-h1">🎨 Disegno</h1>' +
    '<div class="ds-doors">' +
    card('quad', 'quad', 'I miei quaderni', 'Scegli un disegno e fallo un passo alla volta', true) +
    card('impara', 'impara', 'Impara a disegnare', ndone + ' progetti su ' + DIS_PROG.length + (nx ? ' · prossimo: ' + esc(nx.n) : ' · tutti fatti!')) +
    card('libera', 'libera', 'Disegno libero', 'Foglio bianco e tutti gli strumenti') +
    card('museo', 'museo', 'Il mio museo', n ? dsQuanti(n) + ' · ' + esc(dsLiv(np)) : 'Il primo disegno salvato finisce qui') + '</div>' +
    '<div class="card ds-idea"><p><b>💡 Idea di oggi:</b> disegna ' + esc(idea) + '.</p><button type="button" class="btn small ghost" id="ds-idea">Comincia</button></div>' + dsComeHtml();
  const open = v => { dsView = v; dsSala = null; PAGES.disegno(el); window.scrollTo(0, 0); };
  $('ds-casa').onclick = () => go('home');
  $('ds-quad').onclick = () => open('quad');
  $('ds-libera').onclick = () => dsFree();
  $('ds-impara').onclick = () => open('impara');
  $('ds-museo').onclick = () => open('museo');
  $('ds-idea').onclick = () => dsEditor({ title: 'Idea: ' + idea });
};
function dsBack(el, html, label) { return '<button type="button" class="v2-back" id="ds-back">← ' + (label || 'Disegno') + '</button>' + html; }
function dsWireBack(el) { const b = $('ds-back'); if (b) b.onclick = () => { if (dsView === 'museo' && dsSala) { dsSala = null; } else dsView = dsView === 'quadg' ? 'quad' : 'home'; PAGES.disegno(el); window.scrollTo(0, 0); }; }

/* ---------- 💡 Come si disegna, e perché (14/11/2026): quattro abitudini, ognuna con «così no / così sì», il come e il perché ---------- */
const dsMini = (inner, ok) => '<span class="ds-cm ' + (ok ? 'si' : 'no') + '"><svg viewBox="0 0 120 90" aria-hidden="true"><rect x="2" y="2" width="116" height="86" rx="8" fill="#fffdf7" stroke="#cfd6e4" stroke-width="2"/>' + inner + '</svg><small>' + (ok ? '✅ così sì' : '🙈 così no') + '</small></span>';
const DS_COME = [
  { ic: '🔵', t: 'Prima le forme grandi, poi i dettagli',
    come: 'Guarda il soggetto e cerca le forme semplici: cerchi, ovali, rettangoli, triangoli. Disegna prima quelle, grandi e leggere. Solo dopo aggiungi occhi, baffi e tutto il resto.',
    perche: 'Se le forme grandi sono al posto giusto, è più facile mettere i dettagli dove vanno. Se parti da un dettaglio, può succedere che il resto non entri più nel foglio.',
    no: '<circle cx="86" cy="30" r="13" fill="none" stroke="#222" stroke-width="2"/><circle cx="86" cy="30" r="5" fill="#222"/><path d="M70 22 Q86 6 104 22" fill="none" stroke="#222" stroke-width="2"/><path d="M118 8 Q60 6 62 60 Q64 88 118 86" fill="none" stroke="#222" stroke-width="2"/>',
    si: '<circle cx="60" cy="30" r="18" fill="none" stroke="#8a8a8a" stroke-width="1.6"/><ellipse cx="60" cy="64" rx="24" ry="18" fill="none" stroke="#8a8a8a" stroke-width="1.6"/><path d="M47 18 L44 5 L56 13 M64 13 L76 5 L73 18" fill="none" stroke="#8a8a8a" stroke-width="1.6"/><circle cx="54" cy="29" r="2.2" fill="#222"/><circle cx="66" cy="29" r="2.2" fill="#222"/>' },
  { ic: '🪶', t: 'Schizzo leggero, poi ripasso deciso',
    come: 'All’inizio disegna con linee sottili e leggere, anche due o tre una vicina all’altra, per cercare la forma. Quando la forma ti piace, ripassa solo le linee che vuoi tenere.',
    perche: 'Una linea leggera si corregge e si copre facilmente. Una linea scura fatta subito resta lì, anche se non è quella che volevi.',
    no: '<path d="M30 60 Q34 14 62 16 Q94 18 90 62 Q60 84 30 60Z" fill="none" stroke="#222" stroke-width="5"/><path d="M34 58 Q44 22 66 24" fill="none" stroke="#222" stroke-width="5"/>',
    si: '<path d="M30 58 Q32 16 60 16 Q90 16 90 58 Q60 82 30 58Z M33 60 Q36 20 61 19 Q87 20 87 60 Q60 78 33 60Z" fill="none" stroke="#b9c0cc" stroke-width="1.4"/><path d="M31 59 Q34 18 60 17 Q88 18 88 59 Q60 80 31 59Z" fill="none" stroke="#222" stroke-width="3.4"/>' },
  { ic: '〰️', t: 'Spessori diversi',
    come: 'Usa una linea più spessa per il contorno e per le cose vicine. Usa una linea sottile per i dettagli e per le cose lontane.',
    perche: 'Di solito le linee spesse si notano per prime. Così chi guarda capisce subito qual è la figura, che cosa è vicino e che cosa è lontano.',
    no: '<path d="M22 70 Q40 20 62 70 Z" fill="none" stroke="#222" stroke-width="2.4"/><path d="M68 70 Q80 38 94 70 Z" fill="none" stroke="#222" stroke-width="2.4"/><path d="M10 70 H110" stroke="#222" stroke-width="2.4"/>',
    si: '<path d="M14 74 Q40 10 68 74 Z" fill="none" stroke="#222" stroke-width="5"/><path d="M76 60 Q86 36 98 60 Z" fill="none" stroke="#222" stroke-width="1.4"/><path d="M70 60 H112" stroke="#222" stroke-width="1.4"/><path d="M36 50 l5 6 M44 40 l5 7" stroke="#222" stroke-width="1.4"/>' },
  { ic: '🎨', t: 'Colori scelti con uno scopo',
    come: 'Prima di colorare scegli pochi colori: spesso tre bastano. Tieni il colore più acceso per la cosa più importante. Puoi anche decidere se vuoi un disegno dai colori caldi o dai colori freddi.',
    perche: 'Un colore acceso in mezzo a colori tenui attira lo sguardo. Pochi colori ripetuti tengono unito il disegno; tanti colori accesi tutti insieme si fanno concorrenza.',
    no: '<rect x="10" y="12" width="32" height="30" fill="#d62828"/><rect x="44" y="12" width="32" height="30" fill="#2e9e44"/><rect x="78" y="12" width="32" height="30" fill="#f6d000"/><rect x="10" y="46" width="32" height="30" fill="#7b3fa0"/><rect x="44" y="46" width="32" height="30" fill="#f28c1b"/><rect x="78" y="46" width="32" height="30" fill="#1f5fbf"/>',
    si: '<rect x="8" y="8" width="104" height="74" rx="6" fill="#cfe8fb"/><path d="M8 62 Q60 48 112 62 V82 H8Z" fill="#c8c8c8"/><path d="M60 62 V40" stroke="#5e5e5e" stroke-width="2"/><path d="M42 40 Q60 14 78 40 Z" fill="#d62828"/>' }
];
function dsComeHtml() {
  return '<details class="card ds-come"><summary><span>💡</span><b>Come si disegna, e perché</b><small>Quattro abitudini di chi disegna bene</small><i aria-hidden="true">▾</i></summary><div class="ds-cgrid">' +
    DS_COME.map((c, i) => '<div class="ds-cc"><b class="ds-ct">' + c.ic + ' ' + (i + 1) + '. ' + esc(c.t) + '</b><div class="ds-cdue">' + dsMini(c.no, false) + dsMini(c.si, true) + '</div>' +
      '<p><span class="ds-ce a">👣 Come</span> ' + esc(c.come) + '</p><p><span class="ds-ce b">💡 Perché</span> ' + esc(c.perche) + '</p>' + sayBtn(c.t + '. ' + c.come + ' ' + c.perche) + '</div>').join('') + '</div></details>';
}
/* a che cosa serve ogni strumento (riga di aiuto nella tela, sotto «Spessore») */
const DS_AIUTO = {
  matita: 'Matita: per lo schizzo e i dettagli. Leggera all’inizio, più decisa nel ripasso.',
  pennarello: 'Pennarello: linea piena e decisa, per i contorni e le scritte.',
  pastello: 'Pastello: tratto un po’ ruvido, per colorare le zone.',
  acquerello: 'Acquerello: colore trasparente, per i fondi e il cielo. Usalo con lo Spessore alto.',
  sfumino: 'Sfumino: sfuma il colore già steso, per ombre morbide.',
  gomma: 'Gomma: cancella. Sottile per ritoccare, spessa per le zone grandi.',
  secchiello: 'Secchiello: riempie di colore una zona chiusa. Se il colore esce, c’è un buco nel contorno.',
  linea: 'Linea: una linea dritta da un punto all’altro.', rett: 'Rettangolo: trascina da un angolo all’altro.', ovale: 'Ovale: trascina per fare ovali e cerchi.'
};
const dsAiutoW = w => w <= 5 ? 'sottile: dettagli e linee lontane' : w <= 14 ? 'medio: le linee di tutti i giorni' : 'spesso: contorni, cose vicine, zone grandi';

/* ---------- 📚 impara ---------- */
function dsImpara(el, s) {
  const nx = dsNext(s);
  el.innerHTML = dsBack(el, '<h1 class="v2-h1">📚 Impara a disegnare</h1><p class="v2-sub">Cinque tappe, dal più semplice al più difficile. In ogni progetto ricalchi la guida passo passo, poi lo rifai da sola.</p>' + dsComeHtml() +
    DIS_FASI.map((f, i) => {
      const L = DIS_PROG.filter(p => p.f === f.id), dn = L.filter(p => s.done[p.id]).length, open = dsFaseOpen(i, s);
      return '<div class="card ds-fase' + (open ? '' : ' chiusa') + '"><div class="ds-fh"><span class="ds-fi">' + f.ic + '</span><div><b>' + (f.libera ? '' : (i + 1) + '. ') + esc(f.n) + '</b><small>' + (f.libera ? dn + ' su ' + L.length + ' fatti · sempre aperta, nell’ordine che vuoi' : open ? dn + ' su ' + L.length + ' fatti' : '🔒 si apre con 3 progetti della tappa prima') + '</small></div></div>' +
        '<p class="ds-ft">' + esc(f.t) + '</p>' + (open ? '<div class="ds-plist">' + L.map(p => {
          const ok = !!s.done[p.id], av = dsProjOpen(p, s), me = nx && nx.id === p.id;
          return '<button type="button" class="ds-proj' + (ok ? ' ok' : '') + (me ? ' me' : '') + '" data-dp="' + p.id + '"' + (av ? '' : ' disabled') + '><span class="ds-pi">' + (av ? p.ic : '🔒') + '</span><span class="ds-pt"><b>' + esc(p.n) + '</b><small>' + '★'.repeat(p.lv) + '☆'.repeat(3 - p.lv) + ' · impari ' + esc(p.impara) + '</small></span><span class="ds-ps">' + (ok ? '✓' : me ? '▶' : '') + '</span></button>';
        }).join('') + '</div>' : '') + '</div>';
    }).join(''));
  dsWireBack(el);
  el.querySelectorAll('[data-dp]').forEach(b => b.onclick = async () => {
    const pid = b.dataset.dp, bz = await DSDB.get('bozza');
    if (bz && bz.pid === pid && bz.layers && bz.layers.length) {
      openModal('<div style="font-size:46px">' + dsProj(pid).ic + '</div><div class="big" style="font-size:22px">Avevi cominciato questo progetto</div><button type="button" class="btn" id="dsb-c" data-focus>Continua da dove eri</button> <button type="button" class="btn ghost" id="dsb-n">Ricomincia</button>', ['#c2410c', '#ffedd5']);
      $('dsb-c').onclick = () => { closeModal(); dsEditor({ pid, cont: bz }); };
      $('dsb-n').onclick = () => { closeModal(); DSDB.del('bozza'); dsEditor({ pid }); };
    } else dsEditor({ pid });
  });
}

/* ---------- 🏛️ museo ---------- */
function dsMuseo(el, s) {
  const n = dsNPrem(s), tot = s.museo.length, sale = dsSale(s), arr = DS_ARR.filter(a => n >= a[0]), nextA = DS_ARR.find(a => n < a[0]);
  if (dsSala) {
    const sa = sale.find(x => x.id === dsSala) || sale[0], Q = dsInSala(s, sa.id).slice().reverse();
    el.innerHTML = dsBack(el, '<h1 class="v2-h1">' + sa.ic + ' ' + esc(sa.n) + '</h1><p class="v2-sub">' + dsQuanti(Q.length) + ' · cornici ' + dsCornice(n) + '</p>' +
      (Q.length ? '<div class="ds-wall">' + Q.map(q => '<button type="button" class="ds-frame ' + (q.top ? 'oro top' : dsCornice(n)) + '" data-dq="' + q.id + '"><img alt="" src="' + q.th + '"><span class="ds-tag"><b>' + esc(q.t || 'Senza titolo') + '</b><small>' + esc(fmtShort(q.d)) + (q.tec ? ' · ' + esc(q.tec) : '') + '</small></span></button>').join('') + '</div>'
        : '<div class="card"><p>Questa sala è ancora vuota: ' + (sa.id === 'libera' ? 'salva un disegno libero.' : sa.id === 'quad' ? 'finisci un disegno dei quaderni.' : sa.id === 'top' ? 'segna un quadro come capolavoro ⭐.' : 'salva un progetto di questa tappa.') + '</p></div>'));
    dsWireBack(el);
    el.querySelectorAll('[data-dq]').forEach(b => b.onclick = () => dsQuadro(b.dataset.dq, el));
    return;
  }
  el.innerHTML = dsBack(el, '<h1 class="v2-h1">🏛️ ' + esc(dsLiv(n)) + '</h1><p class="v2-sub">' + dsQuanti(tot) + (n ? ' · ' + dsVisit(n) + ' visitatori immaginari · cornici ' + dsCornice(n) : '') + '</p>' +
    '<div class="card ds-hall"><div class="ds-arr">' + (arr.length ? arr.map(a => '<span title="' + esc(a[2]) + '">' + a[1] + '</span>').join('') : '<small>L’ingresso è ancora vuoto.</small>') + '</div>' +
    (nextA ? '<small>Con ' + nextA[0] + ' quadri' + (tot > n ? ' nelle altre sale' : '') + ' arriva ' + esc(nextA[2]) + ' ' + nextA[1] + '.</small>' : '<small>Il museo è completo: continua a riempire le sale!</small>') + '</div>' +
    '<div class="ds-sale">' + sale.map(sa => { const Q = dsInSala(s, sa.id), open = Q.length || sa.id === 'libera'; return '<button type="button" class="ds-sala' + (open ? '' : ' chiusa') + '" data-ds="' + sa.id + '"' + (open ? '' : ' disabled') + '><span class="ds-si">' + (open ? sa.ic : '🚧') + '</span><b>' + esc(sa.n) + '</b><small>' + (open ? Q.length + (Q.length === 1 ? ' quadro' : ' quadri') : 'si apre con il primo quadro') + '</small>' + (Q.length ? '<span class="ds-mini">' + Q.slice(-3).map(q => '<img alt="" src="' + q.th + '">').join('') + '</span>' : '') + '</button>'; }).join('') + '</div>');
  dsWireBack(el);
  el.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { dsSala = b.dataset.ds; PAGES.disegno(el); window.scrollTo(0, 0); });
}
async function dsQuadro(id, el) {
  const s = dsState(), q = s.museo.find(x => x.id === id); if (!q) return;
  const blob = await DSDB.get('img-' + id), url = blob ? URL.createObjectURL(blob) : q.th, lay = await DSDB.get('lay-' + id);
  openModal('<div class="ds-qbig"><img alt="" src="' + url + '"></div><div class="big" style="font-size:22px">' + esc(q.t || 'Senza titolo') + '</div><p style="margin:4px 0 10px;font-weight:700">' + esc(fmtDay(q.d)) + (q.tec ? ' · ' + esc(q.tec) : '') + (blob ? '' : ' · anteprima (l’originale non è su questo iPad)') + '</p>' +
    '<div class="ds-qbtn">' + (lay ? '<button type="button" class="btn small" id="dq-cont">✏️ Continua</button>' : '') + '<button type="button" class="btn small" id="dq-top">' + (q.top ? '☆ Non più capolavoro' : '⭐ Capolavoro') + '</button><button type="button" class="btn small" id="dq-nome">✍️ Titolo</button>' + (blob ? '<button type="button" class="btn small" id="dq-sh">📤 Condividi o salva</button>' : '') + '<button type="button" class="btn small ghost" id="dq-del">🗑️ Togli</button><button type="button" class="btn small ghost" id="dq-ok" data-focus>Chiudi</button></div>', ['#c2410c', '#ffedd5']);
  const done = () => { closeModal(); if (blob) URL.revokeObjectURL(url); PAGES.disegno(el); };
  $('dq-ok').onclick = done;
  if ($('dq-cont')) $('dq-cont').onclick = async () => { const bz = lay.quad ? await DSDB.get('bozza-m-' + id) : null; done(); const d = lay.quad && typeof dqFind === 'function' ? dqFind(lay.quad) : null; if (lay.pix) { if (d) dqPixel(d, { qid: id, cells: bz && bz.cells || lay.pix.cells, mode: bz && bz.mode }); else toastV2('Questo disegno non si può più modificare'); return; } dsEditor({ qid: id, title: q.t, sala: q.sala, pid: q.pid, cont: bz && bz.layers ? bz : lay, quad: d, simple: !!(d && lay.simple), neon: !!lay.neon }); };
  $('dq-top').onclick = () => { q.top = !q.top; dsSave(s); toastV2(q.top ? '⭐ Nella sala dei capolavori' : 'Tolto dai capolavori'); done(); };
  $('dq-nome').onclick = () => { const t = prompt('Titolo del quadro:', q.t || ''); if (t == null) return; q.t = t.trim().slice(0, 60); dsSave(s); done(); };
  if ($('dq-sh')) $('dq-sh').onclick = async () => { try { const f = new File([blob], (q.t || 'disegno').replace(/[^\wàèéìòù -]/gi, '').slice(0, 40) + (blob.type === 'image/png' ? '.png' : '.jpg'), { type: blob.type || 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: q.t || 'Il mio disegno' }); else { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); } } catch (e) {} };
  $('dq-del').onclick = async () => { if (!confirm('Togliere questo quadro dal museo? Non si potrà recuperare.')) return; s.museo = s.museo.filter(x => x.id !== id); dsSave(s); await DSDB.del('img-' + id); await DSDB.del('lay-' + id); await DSDB.del('bozza-m-' + id); toastV2('Quadro tolto'); done(); };
}

/* ================= 🖌️ la tela ================= */
const DS_TOOLS = [['matita', '✏️', 'Matita'], ['pennarello', '🖊️', 'Pennarello'], ['pastello', '🖍️', 'Pastello'], ['acquerello', '💧', 'Acquerello'], ['sfumino', '👆', 'Sfumino'], ['gomma', '🧽', 'Gomma'], ['secchiello', '🪣', 'Secchiello'], ['linea', '📏', 'Linea'], ['rett', '▭', 'Rettangolo'], ['ovale', '◯', 'Ovale']];
const DS_PAL = ['nero', 'grigio', 'bianco', 'marrone', 'rosa', 'rosso', 'arancione', 'giallo', 'verdechiaro', 'verde', 'azzurro', 'blu', 'viola', 'celestino'];
let DS = null;
function dsFree() {
  DSDB.get('bozza').then(b => {
    if (b && b.layers && b.layers.length && !b.pid) {
      openModal('<div style="font-size:46px">🖌️</div><div class="big" style="font-size:22px">Hai un disegno lasciato a metà</div><p style="font-weight:700">' + esc(b.title || 'Senza titolo') + '</p><button type="button" class="btn" id="dsb-c" data-focus>Continua</button> <button type="button" class="btn ghost" id="dsb-n">Foglio nuovo</button>', ['#c2410c', '#ffedd5']);
      $('dsb-c').onclick = () => { closeModal(); dsEditor({ title: b.title, cont: b, bozza: 1 }); };
      $('dsb-n').onclick = () => { closeModal(); DSDB.del('bozza'); dsEditor({}); };
    } else dsEditor({});
  });
}
function dsCanvas() { const c = document.createElement('canvas'); c.width = Math.round(DS_W * DS_S); c.height = Math.round(DS_H * DS_S); return c; }
function dsGrain(col, coarse, density) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), im = x.createImageData(96, 96), h = col.replace('#', ''), r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < im.data.length; i += 4) { const v = rnd(); im.data[i] = r; im.data[i + 1] = g; im.data[i + 2] = b; im.data[i + 3] = density ? (v < density ? 255 : 0) : coarse ? (v < 0.28 ? 0 : 150 + v * 105) : (v < 0.12 ? 40 : 170 + v * 85); }
  x.putImageData(im, 0, 0); return c;
}
/* o: {pid} progetto del percorso · {quad} disegno di un quaderno (passi o neon) · {simple} tela semplice · {game} disegno a tempo ·
      {cont} livelli da riprendere · {qid, sala, title} quadro del museo · {neon} foglio nero */
async function dsEditor(o) {
  if (DS) return;
  const s = dsState(), quad = o.quad || null, proj = o.pid ? dsProj(o.pid) : (quad && !o.game ? quad : null);
  const ov = document.createElement('div'); ov.id = 'ds-ed'; ov.className = 'ds-ed';
  document.body.appendChild(ov); document.body.classList.add('ds-open');
  const neon = !!(o.neon || (quad && quad.neon));
  DS = { o, ov, proj, quad, game: o.game || null, neon, simple: !!o.simple, step: 0, solo: false, layers: [], act: 0, tool: 'matita', stroke: 'matita', mina: 1, col: '#222222', w: 8, alpha: 1, sym: false, ruler: false, pen: s.opts.pen !== 0 && s.opts.pen !== false, undo: [], redo: [], guide: !o.game, ric: null, ricOp: 0.35, ricVis: true, tec: new Set(), pats: {}, title: o.title || (proj || quad ? (proj || quad).n : ''), dirty: false, guided: null };
  const stack = DS.stack = document.createElement('div'); stack.className = 'ds-stack'; stack.id = 'de-stack';
  DS.bg = document.createElement('div'); DS.bg.className = 'ds-paper'; stack.appendChild(DS.bg);
  DS.ricImg = document.createElement('img'); DS.ricImg.className = 'ds-ric'; DS.ricImg.alt = ''; DS.ricImg.hidden = true; stack.appendChild(DS.ricImg);
  DS.tmp = dsCanvas(); DS.tmp.className = 'ds-tmp';
  if (neon) DS.nb = [0.22, 0.5, 1].map(a => { const c = dsCanvas(); c.className = 'ds-nb'; c.style.opacity = a; return c; });
  DS.guideEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); DS.guideEl.setAttribute('viewBox', '0 0 ' + DS_W + ' ' + DS_H); DS.guideEl.setAttribute('class', 'ds-guide');
  DS.hov = document.createElement('div'); DS.hov.className = 'ds-hover'; DS.hov.hidden = true;
  if (o.cont && o.cont.layers) { for (const L of o.cont.layers) await dsAddLayer(L.n, L.blob, L.vis !== false, L.op); DS.act = Math.min(o.cont.act || 0, DS.layers.length - 1); }
  else { dsAddLayer('Colore'); dsAddLayer('Linee'); DS.act = 1; }
  const d = proj || quad;
  if (d) {
    DS.tool = neon ? 'neon' : d.tool || 'pennarello'; DS.col = dsCol(d.col || (neon ? DS_NEON[2] : 'nero')); if (d.w) DS.w = d.w;
    DS.step = o.cont && o.cont.step != null ? Math.min(o.cont.step, d.passi.length - 1) : 0; if (o.cont && o.cont.solo) DS.solo = true;
  } else if (neon) { DS.tool = 'neon'; DS.col = DS_NEON[2]; DS.w = 10; }
  else if (DS.simple) DS.tool = 'pennarello';
  DS.stroke = neon ? 'neon' : DS.tool === 'matita' ? 'matita' : 'pennarello';
  dsChrome();
  if (DS.simple && d && !DS.game) dsStepApply();
  window.addEventListener('resize', dsFit);
  dsPointer(stack);
}
/* la cornice intorno al foglio: completa (strumenti e livelli) o semplice (quaderni). Il foglio resta lo stesso. */
function dsChrome() {
  const ov = DS.ov, fin = DS.quad ? '✓ Ho finito' : '💾 Nel museo';
  ov.className = 'ds-ed' + (DS.simple ? ' ds-simple' : '') + (DS.neon ? ' ds-neon' : '') + (dsMat() ? ' ds-mat' : '');
  const head = '<button type="button" class="ds-ib" id="de-x" aria-label="Chiudi">✕</button><b class="ds-ttl" id="de-ttl"></b>';
  const penb = '<button type="button" class="ds-ib ds-penb" id="de-penb" hidden></button>';
  ov.innerHTML = '<div class="ds-top">' + head + (DS.simple
    ? '<label class="ds-size"><span>Spessore</span><input type="range" id="de-w" min="2" max="40" value="' + DS.w + '"><i class="ds-dotw"><i id="de-dot"></i></i></label>' + (dsMat() && !DS.game ? '<button type="button" class="ds-ib" id="de-mod" aria-pressed="false">🖼️ Modello</button>' : '') + (DS.quad && !DS.game ? '<button type="button" class="ds-ib" id="de-gd"></button>' : '') + penb
    : penb + '<button type="button" class="ds-ib" id="de-un" aria-label="Annulla">↶</button><button type="button" class="ds-ib" id="de-re" aria-label="Ripeti">↷</button><button type="button" class="ds-ib go" id="de-sv">' + fin + '</button>') + '</div>' +
    '<div class="ds-body"><div class="' + (DS.simple ? 'ds-left' : 'ds-tools') + '" id="de-tools"></div><div class="ds-stage" id="de-stage"></div>' + (DS.simple ? '<div class="ds-pop" id="de-pop" hidden></div>' : '<div class="ds-side" id="de-side"></div>') + '</div>' +
    '<p class="ds-penhelp" id="de-help" hidden></p>' + (DS.simple ? '<div class="ds-bar" id="de-bar"></div>' : '<div class="ds-lez" id="de-lez" hidden></div>');
  $('de-stage').appendChild(DS.stack); dsRestack();
  $('de-x').onclick = () => dsClose();
  $('de-penb').onclick = () => { DS.pen = !DS.pen; const s = dsState(); s.opts.pen = DS.pen ? 1 : 0; dsSave(s); dsPenUI(); };
  if (DS.simple) {
    $('de-w').oninput = e => { DS.w = +e.target.value; dsDotSize(); };
    if ($('de-mod')) $('de-mod').onclick = () => {   /* il disegno finito, in piccolo: si chiude toccandolo */
      const b = $('de-mod'), im = $('de-modi');
      if (im) { im.remove(); b.setAttribute('aria-pressed', 'false'); return; }
      const n = document.createElement('button'); n.type = 'button'; n.id = 'de-modi'; n.className = 'ds-modi'; n.setAttribute('aria-label', 'Il modello: tocca per chiudere'); n.innerHTML = dqImg(DS.quad); n.onclick = () => b.onclick();
      ov.querySelector('.ds-body').appendChild(n); b.setAttribute('aria-pressed', 'true');
    };
    if ($('de-gd')) $('de-gd').onclick = () => { DS.guide = !DS.guide; dsLeft(); dsGuide(); };
  } else {
    $('de-un').onclick = () => dsUndo(); $('de-re').onclick = () => dsRedo();
    $('de-sv').onclick = () => dsSaveAsk();
  }
  dsTools(); dsSide(); dsTitle(); dsPenUI(); dsLesson(); dsFit();
}
/* ---------- tela semplice ---------- */
const DS_NEON = ['#39ff14', '#ff2bd6', '#00e5ff', '#ffe600', '#ff7a00'];
const DS_STRUM = { matita: ['✏️', 'Matita'], pennarello: ['🖊️', 'Pennarello'], neon: ['🌟', 'Neon'] };
function dsDotSize() { const d = $('de-dot'); if (!d) return; const px = Math.max(3, Math.min(34, DS.w * (DS.sc || 0.7))); d.style.width = d.style.height = px + 'px'; d.style.background = DS.col; }
/* quaderni «A matita»: niente secchiello, al suo posto lo sfumino per le ombre */
const DS_MINE = [['Mina chiara', '✏️ Mina dura (H): fa un segno chiaro'], ['Mina media', '✏️ Mina media (HB): né chiara né scura'], ['Mina scura', '✏️ Mina morbida (B): fa un segno scuro']];
const dsMat = () => !!(DS.quad && DS.quad.tipo === 'matita');
function dsLeft() {
  const box = $('de-tools'), b = (id, ic, n, on) => '<button type="button" class="ds-big' + (on ? ' on' : '') + '" id="' + id + '" aria-pressed="' + !!on + '"><span>' + ic + '</span><small>' + n + '</small></button>';
  const st = DS_STRUM[DS.stroke];
  box.innerHTML = b('de-str', st[0], st[1], DS.tool === DS.stroke) + b('de-gom', '🧽', 'Gomma', DS.tool === 'gomma') + (DS.neon ? '' : dsMat() ? b('de-sfu', '👆', 'Sfumino', DS.tool === 'sfumino') : b('de-sec', '🪣', 'Secchiello', DS.tool === 'secchiello')) +
    b('de-col', '<i class="ds-cur" style="background:' + DS.col + '"></i>', 'Colori', false) + (DS.neon ? '' : dsMat() ? b('de-min', '<i class="ds-mina m' + DS.mina + '"></i>', DS_MINE[DS.mina][0], false) : b('de-goc', '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path d="M16 4C11 11 8 15.500 8 20a8 8 0 0 0 16 0C24 15.500 21 11 16 4Z" fill="' + DS.col + '" stroke="#8a8fa3" stroke-width="2"/></svg>', 'Contagocce', DS.tool === 'goccia')) +
    (DS.game ? '' : '<button type="button" class="ds-big more" id="de-more"><span>🧰</span><small>Più strumenti</small></button>');
  const set = t => { DS.tool = t; $('de-pop').hidden = true; dsLeft(); dsPenUI(); };
  /* il «tratto» è uno solo: toccandolo di nuovo si passa da pennarello a matita (con la Pencil la matita sente la pressione) */
  $('de-str').onclick = () => { if (DS.tool === DS.stroke && !DS.neon) { DS.stroke = DS.stroke === 'matita' ? 'pennarello' : 'matita'; toastV2(DS.stroke === 'matita' ? '✏️ Ora è una matita' : '🖊️ Ora è un pennarello'); } set(DS.stroke); };
  $('de-gom').onclick = () => set('gomma');
  if ($('de-sec')) $('de-sec').onclick = () => set('secchiello');
  if ($('de-sfu')) $('de-sfu').onclick = () => { set('sfumino'); toastV2('👆 Passa sulle ombre: i tratti diventano morbidi'); };
  if ($('de-min')) $('de-min').onclick = () => { DS.mina = (DS.mina + 1) % 3; DS.stroke = 'matita'; set('matita'); toastV2(DS_MINE[DS.mina][1]); };
  if ($('de-goc')) $('de-goc').onclick = () => { set('goccia'); toastV2('Tocca il colore che vuoi riprendere'); };
  $('de-col').onclick = () => dsPop();
  if ($('de-more')) $('de-more').onclick = () => { DS.simple = false; dsChrome(); dsDirty(); };
  if ($('de-gd')) { $('de-gd').textContent = DS.guide ? '👁️ Guida: sì' : '🚫 Guida: no'; $('de-gd').setAttribute('aria-pressed', DS.guide); }
  dsDotSize();
}
function dsPop() {
  const p = $('de-pop'); if (!p.hidden) { p.hidden = true; return; }
  const L = DS.neon ? DS_NEON.map(c => [c, 'neon']) : DS_PAL.map(k => [dsCol(k), k]);
  p.innerHTML = L.map(x => '<button type="button" class="ds-sw' + (DS.col === x[0] ? ' on' : '') + '" style="background:' + x[0] + '" data-c="' + x[0] + '" aria-label="' + x[1] + '"></button>').join('');
  p.classList.toggle('neon', DS.neon); p.hidden = false;
  p.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { DS.col = b.dataset.c; if (DS.tool === 'gomma' || DS.tool === 'goccia') DS.tool = DS.stroke; p.hidden = true; dsLeft(); });
}
/* al cambio di passo: nel passo del colore arriva il secchiello, poi si torna al tratto */
function dsStepApply() {
  const d = DS.proj, st = d.passi[DS.step];
  if (st.tool === 'secchiello') { DS.tool = 'secchiello'; DS.col = dsCol(st.col || d.col); }
  else if (DS.tool === 'secchiello') { DS.tool = DS.stroke; DS.col = dsCol(d.col || 'nero'); }
  else DS.tool = DS.stroke;
  /* a matita, nei passi d'ombra la mina parte già giusta: chiara per le ombre leggere, scura per le più forti (si può sempre cambiare) */
  if (dsMat()) { const T = (st.g || []).filter(g => g[0] === 'omb').map(g => g[2]); DS.mina = T.length ? Math.min(...T) - 1 : 1; }
  dsLeft(); dsPenUI();
}
function dsBar() {
  const box = $('de-bar'), d = DS.proj, un = '<button type="button" class="ds-bb undo" id="db-un"><span>↶</span> Annulla</button>';
  if (!d) {
    box.innerHTML = un + (DS.game ? '<div class="ds-step game"><i class="ds-clessidra" id="db-glass"></i><div><b id="db-time"></b><p>Disegna come lo ricordi.</p></div></div>' : '<div class="ds-step"><div><b>' + esc(DS.title || 'Il mio disegno') + '</b></div></div>') + '<button type="button" class="ds-bb go" id="db-fin">✓ Ho finito</button>';
    if (DS.game) dqGameClock();
  } else {
    const st = d.passi[DS.step], last = DS.step === d.passi.length - 1;
    box.innerHTML = un + '<button type="button" class="ds-bb nav" id="db-pr" aria-label="Passo indietro"' + (DS.step ? '' : ' disabled') + '>◀</button>' +
      '<div class="ds-step"><div><b>Passo ' + (DS.step + 1) + ' di ' + d.passi.length + '</b><p>' + esc(st.t) + '</p></div></div>' +
      '<button type="button" class="ds-bb nav' + (last ? '' : ' next') + '" id="db-nx" aria-label="Passo avanti"' + (last ? ' disabled' : '') + '>▶</button><button type="button" class="ds-bb' + (last ? ' go' : '') + '" id="db-fin">✓ Ho finito</button>';
    const move = k => { DS.step += k; dsStepApply(); dsTitle(); dsBar(); dsGuide(); dsDirty(); };
    $('db-pr').onclick = () => move(-1); $('db-nx').onclick = () => move(1);
  }
  $('db-un').onclick = () => dsUndo();
  $('db-fin').onclick = () => DS.game ? dqGameEnd() : DS.quad ? dqFinish() : dsSaveAsk();
}
/* ---------- Apple Pencil: interruttore e riga di aiuto (compaiono solo quando la penna è stata usata) ---------- */
const DS_PENNOTA = { matita: 'premi di più per un segno più spesso e più scuro, inclinala per sfumare', pastello: 'premi di più per una linea più spessa', acquerello: 'premi di più per un colore più intenso', pennarello: 'il pennarello resta quasi uguale anche se premi. La matita invece sente quanto premi', neon: 'il neon resta uguale anche se premi', gomma: 'la gomma resta della misura scelta con lo spessore' };
function dsPenUI() {
  const b = $('de-penb'), h = $('de-help'); if (!b) return;
  b.hidden = h.hidden = !DS_PENSEEN;
  b.textContent = DS.pen ? '✏️ Solo Pencil' : '✋ Pencil e dito'; b.setAttribute('aria-pressed', DS.pen);
  h.textContent = 'Con la Apple Pencil: ' + (DS_PENNOTA[DS.tool] || 'tocca il foglio con la punta') + '.';
  dsFit();
}
async function dsAddLayer(n, blob, vis, op) {
  if (DS.layers.length >= DS_MAXL) { toastV2('Al massimo ' + DS_MAXL + ' livelli'); return; }
  const c = dsCanvas(), L = { id: 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: n || 'Livello ' + (DS.layers.length + 1), c, x: c.getContext('2d'), vis: vis !== false, op: op == null ? 1 : op };
  if (blob) { try { const bm = await createImageBitmap(blob); L.x.drawImage(bm, 0, 0, c.width, c.height); } catch (e) {} }
  c.className = 'ds-layer'; DS.layers.push(L); return L;
}
function dsRestack() {
  const st = DS.stack; if (!st) return;
  const top = () => { st.appendChild(DS.tmp); (DS.nb || []).forEach(c => st.appendChild(c)); };
  DS.layers.forEach(L => L.c.remove()); DS.tmp.remove(); DS.guideEl.remove(); DS.hov.remove();
  DS.layers.forEach((L, i) => { L.c.style.opacity = L.vis ? L.op : 0; st.appendChild(L.c); if (i === DS.act) top(); });
  if (!DS.layers.length) top();
  st.appendChild(DS.guideEl); st.appendChild(DS.hov);
}
function dsFit() {
  const st = $('de-stage'), k = DS && DS.stack; if (!st || !k) return;
  const r = st.getBoundingClientRect(), cs = getComputedStyle(st), sc = Math.min((r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / DS_W, (r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / DS_H);
  k.style.width = DS_W * sc + 'px'; k.style.height = DS_H * sc + 'px'; DS.sc = sc; dsDotSize();
}
function dsTitle() { const t = $('de-ttl'); if (t) t.textContent = DS.game ? '⏱️ Disegno a tempo' : DS.proj ? (DS.proj.ic || '📒') + ' ' + DS.proj.n + (DS.simple ? '' : DS.solo ? ' · da sola' : ' · passo ' + (DS.step + 1) + ' di ' + DS.proj.passi.length) : (DS.title || 'Disegno libero'); }
function dsTools() {
  if (DS.simple) return dsLeft();
  const box = $('de-tools'), T = DS.neon ? [['neon', '🌟', 'Neon']].concat(DS_TOOLS.filter(t => t[0] !== 'secchiello')) : DS_TOOLS;
  box.innerHTML = T.map(t => '<button type="button" class="ds-tb' + (DS.tool === t[0] ? ' on' : '') + '" data-dt="' + t[0] + '" title="' + t[2] + '"><span>' + t[1] + '</span><small>' + t[2] + '</small></button>').join('') +
    '<button type="button" class="ds-tb' + (DS.ruler ? ' on' : '') + '" id="de-rul" title="Righello: linee dritte"><span>📐</span><small>Dritto</small></button>' +
    '<button type="button" class="ds-tb' + (DS.sym ? ' on' : '') + '" id="de-sym" title="Simmetria a specchio"><span>🦋</span><small>Specchio</small></button>';
  box.querySelectorAll('[data-dt]').forEach(b => b.onclick = () => { DS.tool = b.dataset.dt; dsTools(); dsSide(); dsPenUI(); });
  $('de-rul').onclick = () => { DS.ruler = !DS.ruler; dsTools(); toastV2(DS.ruler ? '📐 Righello: ogni tratto viene dritto' : 'Righello spento'); };
  $('de-sym').onclick = () => { DS.sym = !DS.sym; dsTools(); dsGuide(); toastV2(DS.sym ? '🦋 Specchio: disegni anche dall’altra parte' : 'Specchio spento'); };
}
function dsSide() {
  if (DS.simple) return;
  const box = $('de-side'), shape = ['linea', 'rett', 'ovale'].includes(DS.tool);
  box.innerHTML = '<div class="ds-pal">' + (DS.neon ? DS_NEON : DS_PAL).map(k => '<button type="button" class="ds-sw' + (DS.col === dsCol(k) ? ' on' : '') + '" style="background:' + dsCol(k) + '" data-dc="' + k + '" aria-label="' + k + '"></button>').join('') + '<label class="ds-sw ds-pick" title="Altro colore"><input type="color" id="de-pick" value="' + DS.col + '"></label></div>' +
    (DS.tool !== 'secchiello' ? '<label class="ds-rng"><span>Spessore <i class="ds-dotw"><i id="de-dot"></i></i></span><input type="range" id="de-w" min="1" max="60" value="' + DS.w + '"></label><small class="ds-aiuto" id="de-wa">' + dsAiutoW(DS.w) + '</small>' : '') +
    (DS_AIUTO[DS.tool] ? '<small class="ds-aiuto">' + DS_AIUTO[DS.tool] + '</small>' : '') +
    (shape ? '<label class="ds-chk"><input type="checkbox" id="de-fill"' + (DS.fill ? ' checked' : '') + '> forma piena</label>' : '') +
    '<div class="ds-lay"><b>Livelli</b>' + DS.layers.map((L, i) => '<div class="ds-li' + (i === DS.act ? ' on' : '') + '"><button type="button" class="ds-ln" data-la="' + i + '">' + esc(L.n) + '</button><button type="button" class="ds-lv" data-lv="' + i + '" aria-label="Mostra o nascondi">' + (L.vis ? '👁️' : '🚫') + '</button>' + (i ? '<button type="button" class="ds-lv" data-ld="' + i + '" aria-label="Giù">⬇️</button>' : '') + '</div>').reverse().join('') +
    '<div class="ds-lrow"><button type="button" class="btn small ghost" id="de-ladd">➕</button><button type="button" class="btn small ghost" id="de-ldel">🗑️</button><label class="ds-op">trasparenza<input type="range" id="de-lop" min="10" max="100" value="' + Math.round((DS.layers[DS.act] || { op: 1 }).op * 100) + '"></label></div></div>' +
    '<div class="ds-lay"><b>Foglio di ricalco</b><div class="ds-lrow"><label class="btn small ghost" style="cursor:pointer">🖼️ Foto<input type="file" accept="image/*" id="de-ricf" hidden></label>' + (DS.ric ? '<button type="button" class="btn small ghost" id="de-ricv">' + (DS.ricVis ? '🙈 Nascondi' : '👁️ Mostra') + '</button><button type="button" class="btn small ghost" id="de-ricx">✕</button>' : '') + '</div>' + (DS.ric ? '<label class="ds-op">visibile<input type="range" id="de-rico" min="10" max="80" value="' + Math.round(DS.ricOp * 100) + '"></label>' : '<small>Metti sotto una foto o un disegno da ricalcare: non finisce nel quadro.</small>') + '</div>' +
    '<small class="ds-aiuto">✏️ Apple Pencil: quando tocca il foglio, il dito e il palmo non disegnano. Il tasto in alto «Solo Pencil» permette di usare anche il dito. La matita sente pressione e inclinazione, il pastello la pressione, l’acquerello premendo diventa più intenso.</small>' +
    '<button type="button" class="btn small ghost" id="de-clr">🧹 Pulisci il livello</button>';
  dsDotSize();
  box.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => { DS.col = dsCol(b.dataset.dc); dsSide(); });
  const pk = $('de-pick'); if (pk) pk.oninput = () => { DS.col = pk.value; dsDotSize(); };
  const w = $('de-w'); if (w) w.oninput = () => { DS.w = +w.value; dsDotSize(); const a = $('de-wa'); if (a) a.textContent = dsAiutoW(DS.w); };
  const fi = $('de-fill'); if (fi) fi.onchange = () => { DS.fill = fi.checked; };
  box.querySelectorAll('[data-la]').forEach(b => b.onclick = () => { DS.act = +b.dataset.la; dsRestack(); dsSide(); });
  box.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { const L = DS.layers[+b.dataset.lv]; L.vis = !L.vis; dsRestack(); dsSide(); });
  box.querySelectorAll('[data-ld]').forEach(b => b.onclick = () => { const i = +b.dataset.ld, L = DS.layers.splice(i, 1)[0]; DS.layers.splice(i - 1, 0, L); if (DS.act === i) DS.act = i - 1; else if (DS.act === i - 1) DS.act = i; dsRestack(); dsSide(); dsDirty(); });
  $('de-ladd').onclick = async () => { const L = await dsAddLayer(); if (L) { DS.act = DS.layers.length - 1; dsRestack(); dsSide(); } };
  $('de-ldel').onclick = () => { if (DS.layers.length < 2) return toastV2('Serve almeno un livello'); if (!confirm('Togliere il livello «' + DS.layers[DS.act].n + '» con quello che c’è disegnato?')) return; const L = DS.layers.splice(DS.act, 1)[0]; L.c.remove(); DS.act = Math.max(0, DS.act - 1); DS.undo = DS.undo.filter(u => u.L !== L); dsRestack(); dsSide(); dsDirty(); };
  const lo = $('de-lop'); if (lo) lo.oninput = () => { const L = DS.layers[DS.act]; L.op = lo.value / 100; dsRestack(); };
  $('de-ricf').onchange = e => { const f = e.target.files && e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); DS.ric = u; DS.ricImg.src = u; DS.ricImg.hidden = false; DS.ricVis = true; DS.ricImg.style.opacity = DS.ricOp; dsSide(); };
  if ($('de-ricv')) $('de-ricv').onclick = () => { DS.ricVis = !DS.ricVis; DS.ricImg.hidden = !DS.ricVis; dsSide(); };
  if ($('de-ricx')) $('de-ricx').onclick = () => { DS.ric = null; DS.ricImg.hidden = true; DS.ricImg.removeAttribute('src'); dsSide(); };
  const ro = $('de-rico'); if (ro) ro.oninput = () => { DS.ricOp = ro.value / 100; DS.ricImg.style.opacity = DS.ricOp; };
  $('de-clr').onclick = () => { const L = DS.layers[DS.act]; if (!confirm('Cancellare tutto il livello «' + L.n + '»?')) return; const u = dsSnapBefore(L); L.x.clearRect(0, 0, L.c.width, L.c.height); dsPushUndo(u, L, 0, 0, L.c.width, L.c.height); };
}

/* ---------- annulla / ripeti: solo il rettangolo toccato ---------- */
function dsSnapBefore(L) { const c = document.createElement('canvas'); c.width = L.c.width; c.height = L.c.height; c.getContext('2d').drawImage(L.c, 0, 0); return c; }
function dsPushUndo(before, L, x, y, w, h) {
  x = Math.max(0, Math.floor(x)); y = Math.max(0, Math.floor(y)); w = Math.min(L.c.width - x, Math.ceil(w)); h = Math.min(L.c.height - y, Math.ceil(h)); if (w <= 0 || h <= 0) return;
  const b = before.getContext('2d').getImageData(x, y, w, h), a = L.x.getImageData(x, y, w, h);
  DS.undo.push({ L, x, y, b, a }); if (DS.undo.length > 30) DS.undo.shift(); DS.redo = []; dsDirty();
}
function dsUndo() { const u = DS.undo.pop(); if (!u) return toastV2('Niente da annullare'); u.L.x.putImageData(u.b, u.x, u.y); DS.redo.push(u); dsDirty(); }
function dsRedo() { const u = DS.redo.pop(); if (!u) return; u.L.x.putImageData(u.a, u.x, u.y); DS.undo.push(u); dsDirty(); }
function dsDirty() { DS.dirty = true; clearTimeout(DS.bt); DS.bt = setTimeout(dsBozza, 1500); }
async function dsLayersData() { const out = []; for (const L of DS.layers) { const b = await new Promise(r => L.c.toBlob(r, 'image/png')); out.push({ n: L.n, vis: L.vis, op: L.op, blob: b }); } return out; }
/* bozze: tela libera e percorso in «bozza» (come prima); ogni disegno dei quaderni ha la sua ('bozza-q-<disegno>'; 'bozza-m-<quadro>' se si continua un quadro del museo), così non si sovrascrivono; il gioco a tempo non ne ha */
const dsBkey = () => DS.game ? '' : DS.quad ? (DS.o.qid ? 'bozza-m-' + DS.o.qid : 'bozza-q-' + DS.quad.id) : 'bozza';
async function dsBozza() { if (!DS || DS.saving) return; const k = dsBkey(); if (!k) return; try { await DSDB.put(k, { title: DS.title, pid: DS.proj && !DS.quad ? DS.proj.id : '', quad: DS.quad ? DS.quad.id : '', qid: DS.o.qid || '', neon: DS.neon ? 1 : 0, step: DS.step, solo: DS.solo ? 1 : 0, act: DS.act, layers: await dsLayersData(), at: Date.now() }); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && DS && DS.dirty) dsBozza(); });

/* ---------- ingresso: dito, mouse e Apple Pencil (usato anche dalla pixel art) ----------
   Quando la penna tocca il foglio si passa in «modo Pencil» (per tutta la sessione): con «Solo Pencil» il dito e il palmo
   non lasciano segni; se il palmo è arrivato prima, il suo tratto viene tolto senza entrare in «annulla».
   h: solo() · blocked() · down(e)→tratto · move(tratto, eventi) · up(tratto) · cancel(tratto) · hover(e|null) · penUsed() */
let DS_PENSEEN = false, DS_PENORA = false; /* PENSEEN: Pencil già usata su questo iPad (ricordato in localStorage, fuori dalle copie); PENORA: vista in questa sessione */
try { DS_PENSEEN = localStorage.getItem('ds-pencil') === '1'; } catch (e) {}
function dsInput(el, h) {
  let cur = null, warned = false;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (e.pointerType === 'pen') { if (!DS_PENORA) { DS_PENORA = DS_PENSEEN = true; try { localStorage.setItem('ds-pencil', '1'); } catch (x) {} } if (cur && cur.type === 'touch') { h.cancel(cur.s); cur = null; } }
    else if (e.pointerType === 'touch' && DS_PENSEEN && h.solo()) { if ((!warned || !DS_PENORA) && !cur) { warned = true; h.blocked(); } return; }
    if (cur) return;
    h.hover(null);
    const s = h.down(e); if (!s) return;
    cur = { id: e.pointerId, type: e.pointerType, s };
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
  });
  el.addEventListener('pointermove', e => {
    if (cur && e.pointerId === cur.id) { e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; h.move(cur.s, L.length ? L : [e]); }
    else if (!cur && e.pointerType === 'pen' && e.buttons === 0) h.hover(e);
  });
  const end = (e, cancelled) => {
    if (!cur || e.pointerId !== cur.id) return;
    const c = cur; cur = null;
    if (cancelled && c.type === 'touch') h.cancel(c.s); else h.up(c.s, e);
    if (c.type === 'pen') h.penUsed();
  };
  el.addEventListener('pointerup', e => end(e, false)); el.addEventListener('pointercancel', e => end(e, true));
  el.addEventListener('pointerleave', e => { if (!cur && e.pointerType === 'pen') h.hover(null); });
  /* Safari: niente scorrimento, lente, menu, selezione o scrittura a mano sul foglio */
  ['touchstart', 'touchmove'].forEach(t => el.addEventListener(t, e => e.preventDefault(), { passive: false }));
  ['contextmenu', 'selectstart', 'dblclick', 'gesturestart'].forEach(t => el.addEventListener(t, e => e.preventDefault()));
}
/* inclinazione della penna: 0 = quasi verticale (nessun effetto), 1 = molto inclinata. Senza dati: 0 */
function dsTilt(e) {
  let alt = e.altitudeAngle;
  if (!(alt > 0 && alt < 1.56)) { const tx = e.tiltX || 0, ty = e.tiltY || 0; if (!tx && !ty) return 0; const r = Math.PI / 180; alt = Math.atan2(1, Math.hypot(Math.tan(Math.min(89, Math.abs(tx)) * r), Math.tan(Math.min(89, Math.abs(ty)) * r))); }
  return Math.max(0, Math.min(1, (0.8 - alt) / 0.5));
}
/* ---------- tratti ---------- */
function dsPointer(stack) {
  const pt = e => { const r = stack.getBoundingClientRect(), pen = e.pointerType === 'pen'; return { x: (e.clientX - r.left) / r.width * DS_W * DS_S, y: (e.clientY - r.top) / r.height * DS_H * DS_S, p: pen ? (e.pressure || 0.3) : null, k: pen ? dsTilt(e) : 0 }; };
  dsInput(stack, {
    solo: () => DS.pen,
    blocked: () => toastV2('✏️ Qui disegna la Pencil. Per usare il dito tocca «Solo Pencil» in alto'),
    penUsed: () => dsPenUI(),
    hover: e => {
      const H = DS && DS.hov; if (!H) return;
      if (!e || ['secchiello', 'goccia'].includes(DS.tool)) { H.hidden = true; return; }
      const r = stack.getBoundingClientRect(), d = Math.max(4, dsWidth(DS.tool, null) / DS_S * DS.sc);
      H.hidden = false; H.style.width = H.style.height = d + 'px'; H.style.transform = 'translate(' + (e.clientX - r.left - d / 2) + 'px,' + (e.clientY - r.top - d / 2) + 'px)';
    },
    down: e => {
      if ($('de-pop') && !$('de-pop').hidden) { $('de-pop').hidden = true; return null; }
      const L = DS.layers[DS.act]; if (!L) return null; if (!L.vis) { toastV2('Questo livello è nascosto: toccalo con 👁️ per vederlo'); return null; }
      const P = pt(e);
      /* secchiello e contagocce agiscono al rilascio: così un palmo appoggiato non colora niente */
      if (DS.tool === 'secchiello' || DS.tool === 'goccia') return { tap: P, L, x: e.clientX, y: e.clientY };
      const c = { L, tool: DS.tool, pts: [P], before: dsSnapBefore(L), box: [P.x, P.y, P.x, P.y], last: P, sp: P.p, sk: P.k, sum: P.p || 0, n: 1 };
      DS.tec.add(DS.tool);
      dsStrokeStart(c); return c;
    },
    move: (c, L) => { if (c.tap) return; for (const ev of L) dsStrokeMove(c, pt(ev)); },
    cancel: c => {
      if (c.tap) return;
      const T = DS.tmp; [T].concat(DS.nb || []).forEach(x => x.getContext('2d').clearRect(0, 0, x.width, x.height));
      c.L.x.clearRect(0, 0, c.L.c.width, c.L.c.height); c.L.x.drawImage(c.before, 0, 0);
    },
    up: (c, e) => {
      if (!c.tap) return dsStrokeEnd(c);
      if (Math.hypot(e.clientX - c.x, e.clientY - c.y) > 16) return;
      if (DS.tool === 'secchiello') { dsFill(c.L, c.tap.x, c.tap.y); DS.tec.add('secchiello'); }
      else dsPick(c.tap);
    }
  });
}
function dsPick(P) {
  const d = dsFlatten().getContext('2d').getImageData(Math.max(0, Math.floor(P.x)), Math.max(0, Math.floor(P.y)), 1, 1).data;
  DS.col = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); DS.tool = DS.stroke; dsTools(); toastV2('Colore preso');
}
const dsShape = () => ['linea', 'rett', 'ovale'].includes(DS.tool) || (DS.ruler && ['matita', 'pennarello', 'pastello', 'acquerello', 'gomma'].includes(DS.tool));
/* larghezza in punti del foglio. Col dito e col mouse (nessuna pressione) è quella scelta col cursore.
   Con la Pencil: matita e pastello dal 35% al 130% secondo la pressione; la matita inclinata si allarga; il pennarello quasi non cambia. */
function dsWidth(t, c) {
  const w = DS.w * DS_S, p = c ? c.sp : null, k = c ? c.sk : 0;
  if (t === 'matita') return w * (p == null ? 1 : 0.35 + 0.95 * Math.pow(p, 0.7)) * (1 + 1.6 * k);
  if (t === 'pastello') return w * (p == null ? 1 : 0.35 + 0.95 * Math.pow(p, 0.7));
  if (t === 'pennarello') return w * (p == null ? 1 : 0.94 + 0.12 * p);
  if (t === 'acquerello') return w * 1.45;
  if (t === 'gomma') return w * (DS.neon ? 3.2 : 1.4);
  if (['linea', 'rett', 'ovale'].includes(t)) return w * 0.8;
  return w;
}
/* Quanto è scuro il segno della matita (0-1): conta la pressione della Pencil e la mina scelta (0 chiara, 1 media, 2 scura).
   Col dito la mina media dà lo stesso segno di sempre. */
function dsDark(p) { return p == null ? [0.35, 0.75, 1][DS.mina] : Math.min(1, (0.15 + 0.85 * Math.pow(p, 0.8)) * [0.6, 1, 1.3][DS.mina]); }
const dsMatAlpha = D => Math.min(1, 0.25 + 0.8 * D);
/* dens = quanti granelli di carta prendono il colore: 0 = grana piena */
function dsPattern(ctx, t, dens) {
  const key = DS.col + t + dens;
  return DS.pats[key] || (DS.pats[key] = ctx.createPattern(dsGrain(DS.col, t === 'pastello', dens), 'repeat'));
}
function dsMatDens(c) { const k = c ? c.sk : 0, d = (0.25 + Math.min(0.75, dsDark(c ? c.sp : null))) * (k > 0.66 ? 0.35 : k > 0.33 ? 0.6 : 1); return d >= 0.95 ? 0 : Math.round(d * 20) / 20; }
function dsStyle(ctx, c) {
  const t = DS.tool;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1, dsWidth(t, c));
  ctx.strokeStyle = t === 'gomma' ? '#000' : DS.col;
  if (t === 'matita' || t === 'pastello') ctx.strokeStyle = dsPattern(ctx, t, t === 'matita' ? dsMatDens(c) : 0);
  if (['linea', 'rett', 'ovale'].includes(t)) { ctx.fillStyle = DS.col; ctx.strokeStyle = DS.col; }
}
const DS_BUF = { matita: 0.85, pastello: 0.92, acquerello: 0.35, pennarello: 1, linea: 1, rett: 1, ovale: 1 };
/* un tratto di curva (con lo specchio): per il neon si scrive su tre fogli d'appoggio (alone largo, alone medio, anima chiara) */
function dsSeg(c, x0, y0, cx, cy, x1, y1) {
  const draw = ctx => {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    if (DS.sym) { const m = DS_W * DS_S; ctx.beginPath(); ctx.moveTo(m - x0, y0); ctx.quadraticCurveTo(m - cx, cy, m - x1, y1); ctx.stroke(); }
  };
  if (c.tool === 'neon') {
    const w = DS.w * DS_S, n = parseInt(DS.col.slice(1), 16), lite = 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (255 - v) * 0.82)).join(',') + ')';
    [[w * 3, DS.col], [w * 1.7, DS.col], [Math.max(2, w * 0.55), lite]].forEach((v, i) => { const x = DS.nb[i].getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.lineWidth = v[0]; x.strokeStyle = v[1]; draw(x); });
    return;
  }
  const ctx = c.buf ? DS.tmp.getContext('2d') : c.L.x; ctx.save(); if (c.tool === 'gomma') ctx.globalCompositeOperation = 'destination-out'; dsStyle(ctx, c); draw(ctx); ctx.restore();
}
function dsStrokeStart(c) {
  const t = c.tool, T = DS.tmp, x = T.getContext('2d'), P = c.last; x.clearRect(0, 0, T.width, T.height);
  c.alpha = t === 'acquerello' && P.p != null ? 0.18 + 0.34 * P.p : t === 'matita' && !dsShape() ? dsMatAlpha(dsDark(P.p)) : DS_BUF[t];
  T.style.opacity = c.alpha != null ? c.alpha : 1; T.style.mixBlendMode = t === 'acquerello' ? 'multiply' : 'normal';
  c.buf = DS_BUF[t] != null && t !== 'gomma';
  if (t === 'sfumino') { c.br = Math.max(6, DS.w * DS_S); return; }
  if (!dsShape()) dsSeg(c, P.x, P.y, P.x, P.y, P.x + 0.1, P.y);
}
function dsGrow(c, P, r) { const b = c.box; b[0] = Math.min(b[0], P.x - r); b[1] = Math.min(b[1], P.y - r); b[2] = Math.max(b[2], P.x + r); b[3] = Math.max(b[3], P.y + r); if (DS.sym) { const m = DS_W * DS_S; b[0] = Math.min(b[0], m - P.x - r); b[2] = Math.max(b[2], m - P.x + r); } }
function dsStrokeMove(c, P) {
  const t = c.tool, r = DS.w * DS_S * 2 + 4;
  dsGrow(c, P, r);
  if (t === 'sfumino') { dsSmudge(c, c.last, P); c.last = P; return; }
  if (dsShape()) { c.end = P; dsShapeDraw(c, DS.tmp.getContext('2d'), true); return; }
  if (P.p != null) { c.sp = c.sp == null ? P.p : c.sp * 0.6 + P.p * 0.4; c.sk = c.sk * 0.7 + P.k * 0.3; c.sum += P.p; c.n++; }
  if (t === 'acquerello' && P.p != null) { c.alpha = 0.18 + 0.34 * c.sum / c.n; DS.tmp.style.opacity = c.alpha; }
  if (t === 'matita' && P.p != null) { c.alpha = dsMatAlpha(dsDark(c.sum / c.n)); DS.tmp.style.opacity = c.alpha; }
  const a = c.last, mx = (a.x + P.x) / 2, my = (a.y + P.y) / 2;
  dsSeg(c, c.mid ? c.mid.x : a.x, c.mid ? c.mid.y : a.y, a.x, a.y, mx, my);
  c.mid = { x: mx, y: my }; c.last = P; c.pts.push(P);
}
function dsShapeDraw(c, ctx, preview) {
  const T = DS.tmp; if (preview) ctx.clearRect(0, 0, T.width, T.height);
  const a = c.pts[0], b = c.end || a, t = DS.tool; ctx.save(); if (t === 'gomma' && !preview) ctx.globalCompositeOperation = 'destination-out'; dsStyle(ctx, null);
  const one = (ax, bx) => { ctx.beginPath();
    if (t === 'rett') { ctx.rect(Math.min(ax, bx), Math.min(a.y, b.y), Math.abs(bx - ax), Math.abs(b.y - a.y)); }
    else if (t === 'ovale') { ctx.ellipse((ax + bx) / 2, (a.y + b.y) / 2, Math.abs(bx - ax) / 2 || 1, Math.abs(b.y - a.y) / 2 || 1, 0, 0, Math.PI * 2); }
    else { ctx.moveTo(ax, a.y); ctx.lineTo(bx, b.y); }
    if (DS.fill && (t === 'rett' || t === 'ovale')) ctx.fill(); else ctx.stroke(); };
  one(a.x, b.x); if (DS.sym) { const m = DS_W * DS_S; one(m - a.x, m - b.x); }
  ctx.restore();
}
function dsSmudge(c, a, b) {
  const L = c.L, r = c.br, d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(d / (r / 3)));
  const B = DS.smB || (DS.smB = document.createElement('canvas')); B.width = B.height = Math.ceil(r * 2); const bx = B.getContext('2d');
  for (let i = 1; i <= n; i++) {
    const px = a.x + (b.x - a.x) * (i - 1) / n, py = a.y + (b.y - a.y) * (i - 1) / n, qx = a.x + (b.x - a.x) * i / n, qy = a.y + (b.y - a.y) * i / n;
    bx.clearRect(0, 0, B.width, B.height); bx.save(); bx.beginPath(); bx.arc(r, r, r, 0, Math.PI * 2); bx.clip(); bx.drawImage(L.c, px - r, py - r, r * 2, r * 2, 0, 0, r * 2, r * 2); bx.restore();
    const g = bx.createRadialGradient(r, r, r * 0.2, r, r, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = g; bx.fillRect(0, 0, B.width, B.height); bx.globalCompositeOperation = 'source-over';
    L.x.save(); L.x.globalAlpha = 0.55; L.x.drawImage(B, qx - r, qy - r); L.x.restore();
  }
}
function dsStrokeEnd(c) {
  const t = c.tool, T = DS.tmp, L = c.L;
  if (dsShape()) { T.getContext('2d').clearRect(0, 0, T.width, T.height); if (c.end) { if (t === 'gomma') dsShapeDraw(c, L.x, false); else if (c.buf || ['linea', 'rett', 'ovale'].includes(t)) { const X = T.getContext('2d'); dsShapeDraw(c, X, false); dsCommitBuf(L, t); } } }
  else {
    if (c.mid && t !== 'sfumino') dsSeg(c, c.mid.x, c.mid.y, c.last.x, c.last.y, c.last.x, c.last.y);
    if (t === 'neon') {
      L.x.save(); DS.nb.forEach((b, i) => { L.x.globalCompositeOperation = i < 2 ? 'lighter' : 'source-over'; L.x.globalAlpha = [0.22, 0.5, 1][i]; L.x.drawImage(b, 0, 0); b.getContext('2d').clearRect(0, 0, b.width, b.height); }); L.x.restore();
    } else if (c.buf) dsCommitBuf(L, t, c.alpha);
  }
  const b = c.box, pad = DS.w * DS_S * 3 + 6; dsPushUndo(c.before, L, b[0] - pad, b[1] - pad, b[2] - b[0] + pad * 2, b[3] - b[1] + pad * 2);
}
function dsCommitBuf(L, t, alpha) { const T = DS.tmp; L.x.save(); L.x.globalAlpha = alpha != null ? alpha : DS_BUF[t] != null ? DS_BUF[t] : 1; if (t === 'acquerello') L.x.globalCompositeOperation = 'multiply'; L.x.drawImage(T, 0, 0); L.x.restore(); T.getContext('2d').clearRect(0, 0, T.width, T.height); }

/* ---------- 🪣 secchiello: riempie l'area chiusa guardando tutti i livelli visibili ---------- */
function dsFill(L, x0, y0) {
  const W = L.c.width, H = L.c.height, comp = document.createElement('canvas'); comp.width = W; comp.height = H; const cx = comp.getContext('2d');
  cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); DS.layers.forEach(Q => { if (Q.vis) { cx.globalAlpha = Q.op; cx.drawImage(Q.c, 0, 0); } }); cx.globalAlpha = 1;
  const src = cx.getImageData(0, 0, W, H).data, sx = Math.floor(x0), sy = Math.floor(y0); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
  const i0 = (sy * W + sx) * 4, R = src[i0], G = src[i0 + 1], Bc = src[i0 + 2], tol = 60, mask = new Uint8Array(W * H);
  const same = i => { const k = i * 4; return Math.abs(src[k] - R) + Math.abs(src[k + 1] - G) + Math.abs(src[k + 2] - Bc) <= tol; };
  const stack = [sx, sy]; let minx = sx, maxx = sx, miny = sy, maxy = sy, cnt = 0;
  while (stack.length) {
    let y = stack.pop(), x = stack.pop(), i = y * W + x;
    while (x >= 0 && !mask[i] && same(i)) { x--; i--; } x++; i++;
    let up = false, dn = false;
    while (x < W && !mask[i] && same(i)) {
      mask[i] = 1; cnt++; if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y;
      if (y > 0) { const j = i - W; if (!mask[j] && same(j)) { if (!up) { stack.push(x, y - 1); up = true; } } else up = false; }
      if (y < H - 1) { const j = i + W; if (!mask[j] && same(j)) { if (!dn) { stack.push(x, y + 1); dn = true; } } else dn = false; }
      x++; i++;
    }
  }
  if (!cnt) return;
  const before = dsSnapBefore(L), x1 = Math.max(0, minx - 2), y1 = Math.max(0, miny - 2), w = Math.min(W, maxx + 3) - x1, h = Math.min(H, maxy + 3) - y1;
  const im = L.x.getImageData(x1, y1, w, h), d = im.data, hx = DS.col.replace('#', ''), r = parseInt(hx.slice(0, 2), 16), g = parseInt(hx.slice(2, 4), 16), b = parseInt(hx.slice(4, 6), 16);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const X = x1 + xx, Y = y1 + yy, m = mask[Y * W + X] || (X > 0 && mask[Y * W + X - 1]) || (X < W - 1 && mask[Y * W + X + 1]) || (Y > 0 && mask[(Y - 1) * W + X]) || (Y < H - 1 && mask[(Y + 1) * W + X]);
    if (m) { const k = (yy * w + xx) * 4; d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255; }
  }
  L.x.putImageData(im, x1, y1); dsPushUndo(before, L, x1, y1, w, h);
  if (cnt > W * H * 0.6) toastV2('Hai colorato quasi tutto il foglio: per colorare una parte, chiudi bene i contorni');
}

/* ---------- 📚 lezione: guida, «Guarda», passi, «Ora da sola» ---------- */
function dsLesson() {
  if (DS.simple) { dsBar(); dsGuide(); return; }
  const box = $('de-lez'); if (!DS.proj) { box.hidden = true; dsGuide(); return; }
  const P = DS.proj, st = P.passi[DS.step];
  box.hidden = false;
  if (DS.solo) {
    box.innerHTML = '<div class="ds-lt"><b>🌟 Ora da sola</b><p>Rifai «' + esc(P.n) + '» senza la guida, come ti viene: guarda il tuo disegno piccolo qui accanto se ti serve. Quando hai finito, mettilo nel museo.</p></div>' + (DS.guided ? '<img class="ds-ref" alt="" src="' + DS.guided + '">' : '') +
      '<div class="ds-lb"><button type="button" class="btn small ghost" id="dl-pr">← Torna alla guida</button><button type="button" class="btn small" id="dl-fin">💾 Nel museo</button></div>';
    $('dl-pr').onclick = () => { DS.solo = false; DS.step = P.passi.length - 1; dsTitle(); dsLesson(); };
    $('dl-fin').onclick = () => dsSaveAsk();
    dsGuide(); return;
  }
  const tool = st.tool || (DS.neon ? 'neon' : P.tool), col = st.col || (DS.neon ? DS.col : P.col), sp = st.w || P.w || 0;
  DS.tool = tool; DS.col = dsCol(col); if (sp) DS.w = sp; dsTools(); dsSide();
  box.innerHTML = '<div class="ds-lt"><b>' + P.ic + ' Passo ' + (DS.step + 1) + ' di ' + P.passi.length + '</b><p>' + esc(st.t) + '</p><small>Strumento: ' + esc((DS_TOOLS.find(x => x[0] === tool) || ['', '', tool === 'neon' ? 'Neon' : tool])[2]) + ' · colore ' + esc((DS.neon ? 'a scelta' : col).replace('verdechiaro', 'verde chiaro').replace(/^(blu|g)(\d)$/, (m, a, n) => (a === 'g' ? 'grigio ' : 'blu ') + n)) + (sp && tool !== 'secchiello' ? ' · spessore ' + (sp <= 5 ? 'sottile' : sp <= 14 ? 'medio' : 'spesso') : '') + '</small></div>' +
    '<div class="ds-lb"><button type="button" class="btn small ghost" id="dl-pr"' + (DS.step ? '' : ' disabled') + '>←</button>' + (st.g && st.g.some(g => !['dot', 'txt', 'sun'].includes(g[0])) ? '<button type="button" class="btn small ghost" id="dl-see">▶ Guarda</button>' : '') +
    '<button type="button" class="btn small ghost" id="dl-gd">' + (DS.guide ? '🙈 Guida' : '👁️ Guida') + '</button><button type="button" class="btn small" id="dl-nx">' + (DS.step < P.passi.length - 1 ? 'Fatto →' : DS.quad ? '✓ Ho finito' : 'Ora da sola →') + '</button></div>';
  $('dl-pr').onclick = () => { if (DS.step) { DS.step--; dsTitle(); dsLesson(); } };
  if ($('dl-see')) $('dl-see').onclick = () => dsGuide(true);
  $('dl-gd').onclick = () => { DS.guide = !DS.guide; dsLesson(); };
  $('dl-nx').onclick = () => { if (DS.step < P.passi.length - 1) { DS.step++; dsTitle(); dsLesson(); dsDirty(); } else if (DS.quad) dqFinish(); else dsToSolo(); };
  dsGuide();
}
function dsGuideHtml(prims, cls, color, w) {
  /* w = spessore consigliato del passo: la guida lo mostra (linea più grossa o più fine) */
  const sw = 'stroke="' + color + '"' + (w ? ' style="stroke-width:' + (cls === 'ds-g' ? Math.max(3, Math.min(30, w * 0.9)) : Math.max(2, Math.min(18, w * 0.55))) + (cls === 'ds-g' && w > 14 ? ';stroke-dasharray:26 18' : '') + '"' : '');
  return prims.map((g, i) => {
    const k = g[0];
    if (k === 'omb') {   /* zona da ombreggiare: velo e tratti nella direzione giusta, più fitti dove l'ombra è più scura */
      if (cls !== 'ds-g') return '';
      const id = 'ds-om' + i, pas = [0, 30, 21, 13][g[2]] || 21;
      return '<pattern id="' + id + '" width="' + pas + '" height="' + pas + '" patternUnits="userSpaceOnUse" patternTransform="rotate(' + (+g[3] || 0) + ')"><line x1="0" y1="' + pas / 2 + '" x2="' + pas + '" y2="' + pas / 2 + '" stroke="' + color + '" stroke-width="3" opacity=".55"/></pattern><path d="' + g[1] + '" fill="' + color + '" opacity=".08"/><path class="ds-om" d="' + g[1] + '" fill="url(#' + id + ')"/>';
    }
    if (k === 'l') return '<line class="' + cls + '" ' + sw + ' x1="' + g[1] + '" y1="' + g[2] + '" x2="' + g[3] + '" y2="' + g[4] + '"/>';
    if (k === 'c') return '<circle class="' + cls + '" ' + sw + ' cx="' + g[1] + '" cy="' + g[2] + '" r="' + g[3] + '"/>';
    if (k === 'e') return '<ellipse class="' + cls + '" ' + sw + ' cx="' + g[1] + '" cy="' + g[2] + '" rx="' + g[3] + '" ry="' + g[4] + '"/>';
    if (k === 'r') return '<rect class="' + cls + '" ' + sw + ' x="' + g[1] + '" y="' + g[2] + '" width="' + g[3] + '" height="' + g[4] + '"/>';
    if (k === 'p') return '<path class="' + cls + '" ' + sw + ' d="' + g[1] + '"/>';
    if (cls !== 'ds-g') return '';
    if (k === 'dot') return '<g class="ds-dot"><circle cx="' + g[1] + '" cy="' + g[2] + '" r="22" fill="' + g[3] + '" stroke="#fff" stroke-width="5"/><text x="' + g[1] + '" y="' + (g[2] + 52) + '" text-anchor="middle">' + esc(g[4] || '') + '</text></g>';
    if (k === 'txt') return '<text class="ds-gt" x="' + g[1] + '" y="' + g[2] + '" text-anchor="middle">' + esc(g[3]) + '</text>';
    if (k === 'sun') return '<g class="ds-sun"><circle cx="' + g[1] + '" cy="' + g[2] + '" r="34" fill="#f6d000"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return '<line x1="' + (g[1] + Math.cos(r) * 46) + '" y1="' + (g[2] + Math.sin(r) * 46) + '" x2="' + (g[1] + Math.cos(r) * 66) + '" y2="' + (g[2] + Math.sin(r) * 66) + '" stroke="#f6a800" stroke-width="7" stroke-linecap="round"/>'; }).join('') + '<text x="' + g[1] + '" y="' + (g[2] + 104) + '" text-anchor="middle">luce</text></g>';
    return '';
  }).join('');
}
function dsGuide(anim) {
  const G = DS.guideEl, gp = DS.neon ? '#8b90b8' : '#9aa7b8', gc = DS.neon ? '#ffffff' : '#2563eb'; let h = '';
  if (DS.sym) h += '<line x1="600" y1="0" x2="600" y2="900" class="ds-axis"/>';
  if (DS.proj && !DS.solo && DS.guide) {
    const P = DS.proj;
    h += P.passi.slice(0, DS.step).map(s => dsGuideHtml(s.g || [], 'ds-gp', gp, s.w || P.w)).join('') + dsGuideHtml(P.passi[DS.step].g || [], 'ds-g', gc, P.passi[DS.step].w || P.w);
  }
  G.innerHTML = h;
  if (anim) G.querySelectorAll('.ds-g').forEach((e, j, all) => { try { const i = j * Math.min(1, 7 / all.length); /* con tante linee il ricalco animato resta sotto gli 8 secondi */ const len = e.getTotalLength(); e.style.strokeDasharray = len; e.style.strokeDashoffset = len; e.getBoundingClientRect(); e.style.transition = 'stroke-dashoffset 1.1s ease ' + (i * 0.9) + 's'; e.style.strokeDashoffset = 0; setTimeout(() => { e.style.transition = ''; e.style.strokeDasharray = ''; e.style.strokeDashoffset = ''; }, 1200 + i * 900); } catch (x) {} });
}
function dsFlatten(maxW) {
  const W = DS.layers[0] ? DS.layers[0].c.width : DS_W * DS_S, H = DS.layers[0] ? DS.layers[0].c.height : DS_H * DS_S, k = maxW ? Math.min(1, maxW / W) : 1;
  const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const x = c.getContext('2d');
  x.fillStyle = DS.neon ? '#07070f' : dsMat() ? '#fffdf8' : '#fff'; x.fillRect(0, 0, c.width, c.height); DS.layers.forEach(L => { if (L.vis) { x.globalAlpha = L.op; x.drawImage(L.c, 0, 0, c.width, c.height); } }); x.globalAlpha = 1; return c;
}
async function dsToSolo() {
  const guided = dsFlatten(480).toDataURL('image/jpeg', 0.8);
  openModal('<div style="font-size:46px">🌟</div><div class="big" style="font-size:22px">Bravissima, hai finito la guida!</div><p style="font-weight:700">Adesso lo rifai da sola, su un foglio nuovo. Vuoi mettere nel museo anche questo disegno fatto con la guida?</p><button type="button" class="btn" id="dg-si" data-focus>Sì, mettilo nel museo</button> <button type="button" class="btn ghost" id="dg-no">No, vado avanti</button>', ['#c2410c', '#ffedd5']);
  const go = async keep => { closeModal(); if (keep) await dsStore(DS.proj.n + ' (con la guida)'); DS.guided = guided; DS.solo = true; for (const L of DS.layers) { L.x.clearRect(0, 0, L.c.width, L.c.height); } DS.undo = []; DS.redo = []; DS.tec = new Set(); dsTitle(); dsLesson(); dsDirty(); };
  $('dg-si').onclick = () => go(true); $('dg-no').onclick = () => go(false);
}

/* ---------- 💾 salvare nel museo ---------- */
function dsSaveAsk() {
  if (DS.quad) return dqFinish();
  const def = DS.proj ? DS.proj.n : (DS.title || ''), s = dsState();
  const sale = [['libera', '🖌️ Sala della fantasia']].concat(DIS_FASI.map(f => [f.id, f.ic + ' ' + f.sala])), defS = DS.o.sala || (DS.proj ? DS.proj.f : 'libera');
  if (defS === 'quad') sale.push(['quad', '📒 Sala dei quaderni']);
  openModal('<div style="font-size:46px">🏛️</div><div class="big" style="font-size:22px">Nel museo</div><label class="ds-fl">Titolo del quadro<input id="dsv-t" maxlength="60" value="' + esc(def) + '"></label><label class="ds-fl">In quale sala<select id="dsv-s">' + sale.map(x => '<option value="' + x[0] + '"' + (x[0] === defS ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select></label>' +
    '<button type="button" class="btn" id="dsv-ok" data-focus>Appendi il quadro</button> <button type="button" class="btn ghost" id="dsv-no">Non ancora</button>', ['#c2410c', '#ffedd5']);
  $('dsv-no').onclick = closeModal;
  $('dsv-ok').onclick = async () => { const t = $('dsv-t').value.trim() || 'Senza titolo', sa = $('dsv-s').value; closeModal(); const before = dsNPrem(s); await dsStore(t, sa); if (DS.proj && DS.solo) { const s2 = dsState(); s2.done[DS.proj.id] = todayIso(); dsSave(s2); DSDB.del('bozza'); DS.dirty = false; } dsCelebrate(before); };
}
const DS_TEC = { neon: 'neon', matita: 'matita', pennarello: 'pennarelli', pastello: 'pastelli', acquerello: 'acquerello', sfumino: 'sfumino', secchiello: 'colori pieni', linea: 'righello', rett: 'forme', ovale: 'forme', gomma: '' };
async function dsStore(t, sala) {
  DS.saving = true;
  const s = dsState(), id = DS.o.qid && !/con la guida/.test(t) ? DS.o.qid : 'q' + Date.now().toString(36);
  clearTimeout(DS.bt);
  const big = dsFlatten(), th = dsFlatten(320).toDataURL('image/jpeg', 0.72), blob = await new Promise(r => big.toBlob(r, 'image/jpeg', 0.9));
  await DSDB.put('img-' + id, blob); await DSDB.put('lay-' + id, { layers: await dsLayersData(), act: DS.act, step: DS.step, quad: DS.quad ? DS.quad.id : '', neon: DS.neon ? 1 : 0, simple: DS.simple ? 1 : 0 });
  const tec = [...new Set([...DS.tec].map(k => DS_TEC[k]).filter(Boolean))].join(', ');
  const old = s.museo.find(q => q.id === id), q = { id, t, d: todayIso(), sala: sala || (DS.proj ? DS.proj.f : 'libera'), tec, th, pid: DS.proj && !DS.quad ? DS.proj.id : '' };
  if (DS.quad) q.quad = DS.quad.id;
  if (old) Object.assign(old, q, { top: old.top }); else s.museo.push(q);
  dsSave(s); DS.o.qid = id; DS.saving = false; DS.dirty = false;
  if (!DS.proj && !DS.quad) DSDB.del('bozza');
  return q;
}
function dsCelebrate(before) {
  const s = dsState(), n = dsNPrem(s), tot = s.museo.length, arr = DS_ARR.find(a => a[0] > before && a[0] <= n), liv = dsLiv(before) !== dsLiv(n) ? dsLiv(n) : '';
  const extra = (liv ? '<p style="font-weight:800">🎉 Ora è «' + esc(liv) + '»!</p>' : '') + (arr ? '<p style="font-weight:800">' + arr[1] + ' Nel museo arriva ' + esc(arr[2]) + '!</p>' : '');
  openModal('<div style="font-size:52px">🖼️</div><div class="big" style="font-size:22px">Quadro appeso!</div><p style="font-weight:700">Il museo ha ' + dsQuanti(tot) + '.</p>' + extra + '<button type="button" class="btn" id="dc-m" data-focus>Vai al museo</button> <button type="button" class="btn ghost" id="dc-c">Continua a disegnare</button>', ['#c2410c', '#ffedd5']);
  $('dc-m').onclick = () => { closeModal(); dsClose(true); dsView = 'museo'; dsSala = null; go('disegno'); };
  $('dc-c').onclick = closeModal;
}
async function dsClose(force) {
  if (!DS || DS.closing) return;
  DS.closing = true; clearTimeout(DS.bt); clearInterval(DS.clock);
  if (!force && DS.dirty && !DS.game) { await dsBozza(); if (DS.quad) toastV2('Disegno conservato: lo ritrovi nella sua scheda'); else if (!DS.proj) toastV2('Disegno conservato: lo ritrovi in «Disegno libero»'); }
  window.removeEventListener('resize', dsFit);
  const old = DS.layers; setTimeout(() => old.forEach(L => { L.c.width = L.c.height = 1; }), 4000); /* Safari libera la memoria, dopo gli eventuali salvataggi in corso */
  const ov = $('ds-ed'); if (ov) ov.remove(); document.body.classList.remove('ds-open');
  if (DS.ric) try { URL.revokeObjectURL(DS.ric); } catch (e) {}
  DS = null; if (current === 'disegno') PAGES.disegno($('p-disegno'));
}
if (!$('p-disegno')) { const s = document.createElement('section'); s.id = 'p-disegno'; s.dataset.page = ''; s.hidden = true; $('main').appendChild(s); }
