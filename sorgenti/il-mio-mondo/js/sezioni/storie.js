/* ================= 🌙 RACCONTAMI UNA STORIA =================
   Una libreria di racconti brevi, da leggere («Leggo io») o da ascoltare («Ascolto», con la solita voce dell'app).
   Il libro lo sceglie lei; ogni sera uno è «consigliato» (quello del giorno della settimana). Ogni storia ha il suo
   disegno animato (data/domande/storie-disegni.js): copertina nella libreria e scena nel lettore. I testi stanno in data/storie/raccolta-N.json (STORIE, generato dal build):
   per aggiungere una raccolta basta un file nuovo, senza toccare questo codice.
   La protagonista ha il nome scelto dalla bambina ({N} nei testi): resta solo sull'iPad, nella chiave «storie».
   Sul finale l'avatar sbadiglia, si addormenta e russa; poi la domanda «E tu?», che si può portare nel 📅 Diario.
   Niente stelle, gemme o coriandoli: è il momento calmo della sera.
   Dati sul dispositivo: storie = { n: nome della protagonista, visti: { id: ultimo giorno }, modo, nq: { k: giorno, q: domanda },
   sc: raccolta aperta nella libreria (facoltativo, dall'8/12/2026; «ap» delle versioni prima resta ma non si usa più) }
   Scene del lettore: ogni disegno può avere da 1 a 4 momenti (f1…f4), distribuiti lungo i paragrafi: vedi stFasi e
   l'intestazione di data/domande/storie-disegni.js. */
if (!$('p-storie')) { const sec = document.createElement('section'); sec.id = 'p-storie'; sec.dataset.page = ''; sec.hidden = true; $('main').appendChild(sec); }
HOME_DO.unshift(['storie', '🌙', 'Raccontami una storia']);
const ST_NOMI = ['Bea', 'Nina', 'Luna', 'Mia', 'Zoe', 'Emma'];
const ST_GIORNI = ['', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
let ST = null;             /* storia aperta: { x, mode, P, i, j, play, solo, timer, wd, snore } */
const stState = () => Object.assign({ n: '', visti: {}, modo: 'ascolta' }, store.get('storie', {}));
const stSave = s => store.set('storie', s);
const stTutte = () => (typeof STORIE !== 'undefined' ? STORIE : []).reduce((a, r, i) => a.concat(r.storie.map(x => Object.assign({ r: r.id, ri: i }, x))), []);
const stNome = () => stState().n || ST_NOMI[0];
const stTxt = t => String(t).replace(/\{N\}/g, stNome());
const stGiorno = d => ((d || new Date()).getDay() + 6) % 7 + 1;   /* 1 lunedì … 7 domenica */
const stMin = x => Math.max(2, Math.round(x.p.join(' ').split(/\s+/).length / 115));
const stSera = () => { const h = new Date().getHours(); return h >= 18 || h < 5; };
/* la storia consigliata oggi: quella del giorno della settimana. Con più raccolte: prima quella mai sentita, poi a rotazione */
function stOggi() {
  const s = stState(), L = stTutte().filter(x => x.g === stGiorno());
  if (!L.length) return null;
  return L.find(x => s.visti[x.id] === todayIso()) || L.find(x => !s.visti[x.id]) || L[Math.floor(Date.now() / 604800000) % L.length];
}
/* 📝 la domanda «E tu?» dell'ultima storia diventa, per oggi, la domanda di «La mia nota» nel diario (js/sezioni/diario.js) */
function stNotaQ(key) { const q = stState().nq; return q && q.k === key ? q.q : ''; }
const stPet = cls => '<div class="st-pet ' + (cls || '') + '">' + avatarSVG(levelOf(D.energy), D.color) + '<span class="st-zz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span></div>';

/* cielo di stelline (posizioni fisse, calcolate una volta): sfondo del lettore, del finale e della testata */
const stCielo = (n, cls) => '<div class="st-sky ' + (cls || '') + '" aria-hidden="true">' + Array.from({ length: n }, (_, k) => { const a = (k * 73 + 11) % 100, b = (k * 37 + 7) % 100, z = 2 + (k * 13) % 4; return '<i style="left:' + a + '%;top:' + b + '%;width:' + z + 'px;height:' + z + 'px;animation-delay:' + ((k * 0.41) % 3).toFixed(2) + 's"></i>'; }).join('') + '<b class="st-cometa"></b></div>';
const stLucciole = n => '<div class="st-lucciole" aria-hidden="true">' + Array.from({ length: n }, (_, k) => '<i style="left:' + ((k * 29 + 9) % 92) + '%;animation-delay:-' + (k * 1.7).toFixed(1) + 's;animation-duration:' + (9 + (k * 3) % 7) + 's"></i>').join('') + '</div>';
/* ---------- la libreria (8/12/2026): il libro di stasera in evidenza, filtri, uno scaffale alla volta ----------
   Le raccolte sono linguette in fila (tutte sempre visibili, con quanti libri ha letto); sotto si vede uno scaffale
   solo, al massimo 8 libri in due file: niente scorrimento infinito né libri nascosti di lato.
   L'aspetto di ogni raccolta (colore, motivo, forma dell'etichetta e del dorso) si calcola dal suo posto nell'elenco
   (stLook): una raccolta nuova (data/storie/raccolta-N.json) ha subito il suo aspetto, senza toccare questo codice. */
const ST_RIC = { r1: '🌱', r2: '🌍', r3: '✨' };   /* icona della raccolta solo se nel file manca «ic» */
const stRaccolte = () => (typeof STORIE !== 'undefined' ? STORIE : []).map((r, i) => ({ id: r.id, i, ic: r.ic || ST_RIC[r.id] || '📚', titolo: r.titolo || 'Storie', storie: r.storie.map(x => Object.assign({ r: r.id, ri: i }, x)) }));
/* i motivi delle copertine: piastrelle SVG 24×24, una diversa per raccolta (poi ricominciano con un altro colore) */
const ST_MOTIVI = [
  c => '<circle cx="6" cy="6" r="2.4" fill="' + c + '"/><circle cx="18" cy="18" r="2.4" fill="' + c + '"/>',
  c => '<path d="M0 16 q6 -7 12 0 t12 0" fill="none" stroke="' + c + '" stroke-width="2.2"/>',
  c => '<path d="M12 4 l1.9 4.6 4.9 .4 -3.8 3.2 1.2 4.8 -4.2 -2.6 -4.2 2.6 1.2 -4.8 -3.8 -3.2 4.9 -.4z" fill="' + c + '"/>',
  c => '<path d="M12 3 q7 7 0 15 q-7 -8 0 -15z" fill="' + c + '"/><path d="M0 21 h4 M20 21 h4" stroke="' + c + '" stroke-width="2"/>',
  c => '<rect x="8.5" y="8.5" width="7" height="7" transform="rotate(45 12 12)" fill="' + c + '"/><circle cx="0" cy="0" r="2" fill="' + c + '"/><circle cx="24" cy="24" r="2" fill="' + c + '"/>',
  c => '<path d="M0 18 l6 -6 6 6 6 -6 6 6" fill="none" stroke="' + c + '" stroke-width="2.2"/>'
];
const stLook = i => ({ h: (148 + i * 71) % 360, m: i % ST_MOTIVI.length, lab: i % 4, dor: i % 3 });
/* una regola CSS per raccolta (.st-rcK): tinta e motivo; forme con le classi labN / dorN */
function stLooks(R) {
  const css = R.map(r => { const L = stLook(r.i), tile = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24">' + ST_MOTIVI[L.m]('#ffffff') + '</svg>';
    return '.st-rc' + r.i + '{--h:' + L.h + ';--mot:url("data:image/svg+xml,' + encodeURIComponent(tile) + '")}'; }).join('');
  let st = $('st-looks'); if (!st) { st = document.createElement('style'); st.id = 'st-looks'; document.head.appendChild(st); }
  if (st.textContent !== css) st.textContent = css;
}
const stScena = (id, cls) => { const d = typeof ST_DISEGNI !== 'undefined' && ST_DISEGNI[id]; return d ? '<svg class="sd ' + (cls || 'fase1') + '" viewBox="0 0 400 240" aria-hidden="true">' + d.svg + '</svg>' : ''; };
/* la copertina: dorso, finestra con il disegno, etichetta con emoji, titolo e origine; segnalibro se già letta */
function stCopertina(y, o) {
  const L = stLook(y.ri), s = o.s;
  return '<span class="st-cov st-rc' + y.ri + ' lab' + L.lab + ' dor' + L.dor + '"><i class="st-dorso" aria-hidden="true"></i>' +
    '<span class="st-win">' + (stScena(y.id) || '<span class="st-ci">' + y.ic + '</span>') + (y.vera ? '<i class="st-vera">🔎 storia vera</i>' : '') + (o.oggi ? '<i class="st-stasera">🌙 ' + (stSera() ? 'stasera' : 'oggi') + '</i>' : '') + '</span>' +
    '<span class="st-lab"><b>' + y.ic + ' ' + esc(stTxt(y.t)) + '</b>' + (y.da ? '<small>' + esc(y.da) + '</small>' : '') + '</span>' +
    (s.visti[y.id] ? '<i class="st-segno" aria-hidden="true"></i>' : '') + '</span>';
}
/* i filtri: si vedono solo quelli che hanno almeno un libro (si ricavano dai campi «vera» e «da») */
const ST_FILTRI = [
  ['tutte', '📚 Tutte', () => true],
  ['nuove', '📖 Da leggere', (y, s) => !s.visti[y.id]],
  ['vere', '🔎 Storie vere', y => !!y.vera],
  ['fiabe', '🏰 Fiabe', y => !y.vera && !!y.da],
  ['crescere', '🌱 Crescere', y => !y.vera && !y.da]
];
const ST_UI = { f: 'tutte', q: '' };   /* filtro e parola cercata: solo per questa visita, non si salvano */
const stNorm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
function stPassa(y, r, s) {
  const f = ST_FILTRI.find(z => z[0] === ST_UI.f) || ST_FILTRI[0];
  if (!f[2](y, s)) return false;
  const q = stNorm(ST_UI.q); return !q || stNorm([stTxt(y.t), y.tema, y.da, r.titolo].join(' ')).includes(q);
}
PAGES.storie = el => {
  if (!D) { el.innerHTML = ''; return; }
  const s = stState();
  if (!s.n) return stScegliNome(el);
  const R = stRaccolte(), T = stTutte(), x = stOggi(), oggi = todayIso(), n = T.filter(y => s.visti[y.id]).length;
  stLooks(R);
  const xo = x && Object.assign({}, x, { ri: (R.find(r => r.id === x.r) || { i: 0 }).i });
  const fatta = x && s.visti[x.id] === oggi;
  el.innerHTML = '<div class="st-sera">' + stCielo(16, 'hero') + '<span class="st-luna" aria-hidden="true"></span>' +
    (xo ? '<button type="button" class="st-book big" data-st="' + xo.id + '" aria-label="Apri ' + esc(stTxt(xo.t)) + '">' + stCopertina(xo, { s }) + '</button>' : '') +
    '<div class="st-sera-t"><div class="st-kick">🌙 La libreria di ' + esc(s.n) + '</div>' +
    (xo ? '<span class="st-pill">' + (stSera() ? 'Per stasera' : 'Il libro di oggi') + ', ' + ST_GIORNI[stGiorno()] + (fatta ? ' · ✅ già letto' : '') + '</span>' +
      '<h1 class="st-title">' + xo.ic + ' ' + esc(stTxt(xo.t)) + '</h1><p class="st-meta">' + (xo.da ? esc(xo.da) + ' · ' : '') + esc(xo.tema) + ' · circa ' + stMin(xo) + ' minuti' + (xo.vera ? ' · storia vera' : '') + '</p>' +
      '<div class="st-azioni"><button type="button" class="btn st-b1" data-ap="ascolta">🔊 Ascolta</button><button type="button" class="btn st-b3" data-ap="leggo">📖 Leggo io</button></div>'
      : '<h1 class="st-title">Scegli un libro</h1>') +
    '<p class="st-conta">' + (n ? 'Hai già aperto ' + (n === 1 ? '1 libro' : n + ' libri') + ' su ' + T.length + '. Oppure scegline un altro qui sotto.' : 'Oppure scegli tu un altro libro qui sotto.') + '</p></div>' +
    stPet('sveglio') + '</div>' +
    '<div class="st-tools"><div class="st-fils" role="group" aria-label="Quali libri vedere">' + ST_FILTRI.filter(f => f[0] === 'tutte' || T.some(y => f[2](y, s))).map(f => '<button type="button" class="st-fil" data-f="' + f[0] + '" aria-pressed="' + (ST_UI.f === f[0]) + '">' + f[1] + '</button>').join('') + '</div>' +
    '<label class="st-cerca"><span aria-hidden="true">🔍</span><input type="search" id="st-q" placeholder="Cerca titolo, tema o paese" autocomplete="off" enterkeyhint="search" value="' + esc(ST_UI.q) + '"><button type="button" id="st-qx" aria-label="Cancella la ricerca"' + (ST_UI.q ? '' : ' hidden') + '>✕</button></label></div>' +
    '<div id="st-lib"></div>' +
    '<p class="st-who">La bambina delle storie si chiama <b>' + esc(s.n) + '</b>. <button type="button" class="btn small ghost" id="st-ren">✏️ Cambia nome</button></p>';
  const apri = (b, m) => { b.classList.add('apre'); setTimeout(() => stOpen(b.dataset.st, m || stState().modo), reduce ? 0 : 380); };
  el.querySelectorAll('[data-ap]').forEach(b => b.addEventListener('click', () => apri(el.querySelector('.st-book.big'), b.dataset.ap)));
  const big = el.querySelector('.st-book.big'); if (big) big.addEventListener('click', () => apri(big));
  el.querySelectorAll('.st-fil').forEach(b => b.addEventListener('click', () => { ST_UI.f = b.dataset.f; el.querySelectorAll('.st-fil').forEach(c => c.setAttribute('aria-pressed', c === b)); stScaffale(el); }));
  const q = $('st-q'), qx = $('st-qx');
  q.addEventListener('input', () => { ST_UI.q = q.value; qx.hidden = !q.value; stScaffale(el); });
  q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); });
  qx.addEventListener('click', () => { q.value = ''; ST_UI.q = ''; qx.hidden = true; stScaffale(el); });
  $('st-ren').addEventListener('click', () => stScegliNome(el, true));
  stScaffale(el);
};
/* le linguette delle raccolte e lo scaffale aperto (si ridisegna da solo quando cambiano filtro o ricerca) */
function stScaffale(el) {
  const box = el.querySelector('#st-lib'); if (!box) return;
  const s = stState(), R = stRaccolte(), x = stOggi(), filtro = ST_UI.f !== 'tutte' || !!stNorm(ST_UI.q);
  const M = R.map(r => r.storie.filter(y => stPassa(y, r, s)));
  let k = R.findIndex(r => r.id === s.sc); if (k < 0) k = Math.max(0, R.findIndex(r => x && r.id === x.r));
  if (filtro && !M[k].length) { const j = M.findIndex(m => m.length); if (j >= 0) k = j; }   /* con un filtro si apre da sola una raccolta che ha libri */
  const tot = M.reduce((a, m) => a + m.length, 0), r = R[k];
  const libro = y => '<button type="button" class="st-book' + (s.visti[y.id] ? ' letto' : '') + '" data-st="' + y.id + '" aria-label="' + esc(stTxt(y.t)) + (s.visti[y.id] ? ', già letta' : '') + (y.vera ? ', storia vera' : '') + '">' +
    stCopertina(y, { s, oggi: x && y.id === x.id }) + '<small class="st-tema">' + esc(y.tema) + ' · ' + stMin(y) + ' min</small></button>';
  const via = ' <button type="button" class="st-tutti" id="st-tutti">Mostra tutti i libri</button>';
  if (filtro && tot <= 8) {   /* pochi libri trovati: tutti insieme su un solo scaffale, ognuno con l'aspetto della sua raccolta */
    box.innerHTML = '<div class="st-scaff mix"><p class="st-trov">' + (tot ? (tot === 1 ? 'Ho trovato 1 libro' : 'Ho trovato ' + tot + ' libri') + (R.length > 1 ? ' in tutte le raccolte.' : '.') : 'Nessun libro trovato. Prova un\'altra parola o un altro filtro.') + via + '</p>' +
      (tot ? '<div class="st-grid">' + M.reduce((a, m) => a.concat(m), []).map(libro).join('') + '</div>' : '') + '</div>';
  } else
  box.innerHTML = '<div class="st-tabs" role="tablist" aria-label="Le raccolte">' + R.map((q, j) => { const m = q.storie.filter(y => s.visti[y.id]).length, L = stLook(q.i);
      return '<button type="button" role="tab" class="st-tab st-rc' + q.i + ' lab' + L.lab + (filtro && !M[j].length ? ' vuota' : '') + '" data-sc="' + q.id + '" aria-selected="' + (j === k) + '"><span class="st-tab-ic" aria-hidden="true">' + q.ic + '</span><span class="st-tab-t"><b>' + esc(q.titolo) + '</b><small>' +
        (filtro ? (M[j].length ? (M[j].length === 1 ? '1 trovato' : M[j].length + ' trovati') : 'nessuno') : m === q.storie.length ? '✅ letti tutti' : m + ' di ' + q.storie.length + ' letti') + '</small></span></button>'; }).join('') + '</div>' +
    (!r ? '' : '<div class="st-scaff st-rc' + r.i + '" role="tabpanel">' +
      (filtro ? '<p class="st-trov">Ho trovato ' + tot + ' libri: qui ' + (M[k].length === 1 ? 'c\'è 1' : 'ce ne sono ' + M[k].length) + ', gli altri nelle linguette con il numero.' + via + '</p>' : '') +
      (M[k].length ? '<div class="st-grid">' + M[k].map(libro).join('') + '</div>' : '') + '</div>');
  box.querySelectorAll('.st-tab').forEach(b => b.addEventListener('click', () => { const t = stState(); t.sc = b.dataset.sc; stSave(t); stScaffale(el); }));
  box.querySelectorAll('.st-grid .st-book').forEach(b => b.addEventListener('click', () => { b.classList.add('apre'); setTimeout(() => stOpen(b.dataset.st, stState().modo), reduce ? 0 : 380); }));
  const tt = $('st-tutti'); if (tt) tt.addEventListener('click', () => { ST_UI.f = 'tutte'; ST_UI.q = ''; PAGES.storie(el); });
}
/* il nome della protagonista: lo sceglie lei (uno proposto, il suo, oppure inventato) */
function stScegliNome(el, cambia) {
  const s = stState(), mio = childName(), nomi = (mio ? [mio] : []).concat(ST_NOMI.filter(n => n.toLowerCase() !== mio.toLowerCase()));
  el.innerHTML = '<div class="st-hero st-nome">' + stPet('sveglio') + '<div class="st-hi"><div class="st-kick">🌙 Raccontami una storia</div><h1 class="st-title">Come si chiama la bambina delle storie?</h1>' +
    '<p class="st-meta">Ha dieci anni, come te. Il nome sceglilo tu: puoi anche inventarlo.</p><div class="st-nomi">' + nomi.map(n => '<button type="button" class="st-chip" data-n="' + esc(n) + '">' + esc(n) + '</button>').join('') + '</div>' +
    '<div class="st-row"><input type="text" id="st-nin" maxlength="14" placeholder="Un altro nome…" autocomplete="off" autocapitalize="words" value="' + esc(cambia ? s.n : '') + '"><button type="button" class="btn st-b1" id="st-nok">Va bene</button></div></div></div>';
  const ok = n => { n = String(n || '').replace(/[{}<>]/g, '').trim().slice(0, 14); if (!n) { floatText($('st-nok'), 'Scrivi o scegli un nome'); return; } const t = stState(); t.n = n; stSave(t); PAGES.storie(el); };
  el.querySelectorAll('.st-chip').forEach(b => b.addEventListener('click', () => ok(b.dataset.n)));
  $('st-nok').addEventListener('click', () => ok($('st-nin').value));
  $('st-nin').addEventListener('keydown', e => { if (e.key === 'Enter') ok($('st-nin').value); });
}

/* ---------- il lettore ---------- */
/* un paragrafo → frasi (per la voce e per illuminare la frase letta); i pezzetti corti restano attaccati al vicino */
function stSplit(par) {
  const raw = (stTxt(par).match(/[^.!?…]+[.!?…]+[»”"]*\s*|[^.!?…]+$/g) || [stTxt(par)]).filter(x => x.trim()), out = [];
  raw.forEach(x => { if (out.length && out[out.length - 1].trim().length < 45) out[out.length - 1] += x; else out.push(x); });
  if (out.length > 1 && out[out.length - 1].trim().length < 25) { const l = out.pop(); out[out.length - 1] += l; }
  return out;
}
/* i momenti del disegno: da quale paragrafo (da 0) comincia ciascuno.
   «f»: [0, 2, 4, 6] scritto nel disegno; altrimenti «f2» (le storie a due momenti); altrimenti i momenti f1…fN trovati
   nel disegno (o «n») divisi in parti uguali lungo i paragrafi. */
function stFasi(id, np) {
  const d = typeof ST_DISEGNI !== 'undefined' && ST_DISEGNI[id]; if (!d) return [0];
  if (Array.isArray(d.f) && d.f.length) return d.f.map(v => Math.max(0, Math.min(np - 1, +v || 0)));
  let n = +d.n || 0;
  if (!n) String(d.svg).replace(/class="([^"]*)"/g, (_, c) => { c.split(/\s+/).forEach(w => { const m = /^f([1-9])$/.exec(w); if (m) n = Math.max(n, +m[1]); }); return ''; });
  if (n <= 1) return [0];
  if (n === 2 && d.f2 != null) return [0, +d.f2];
  return Array.from({ length: n }, (_, k) => Math.round(k * np / n));
}
function stFase(svg, F, i) {
  if (!svg || !F) return;
  let k = 0; F.forEach((v, j) => { if (i >= v) k = j; });
  for (let j = 1; j <= Math.max(F.length, 2); j++) svg.classList.toggle('fase' + j, j === k + 1);
}
function stOpen(id, mode) {
  const x = stTutte().find(y => y.id === id); if (!x || !D) return;
  stClose(true);
  const s = stState(); s.modo = mode === 'leggo' ? 'leggo' : 'ascolta'; stSave(s);
  ST = { x, mode: s.modo, P: x.p.map(stSplit), F: stFasi(x.id, x.p.length), i: 0, j: 0, play: s.modo === 'ascolta', solo: false, timer: null, wd: null, snore: null };
  let ov = $('st-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'st-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'La storia'); document.body.appendChild(ov); }
  ov.hidden = false; ov.classList.remove('fine'); document.body.classList.add('in-lesson');
  ov.innerHTML = stCielo(40) + '<span class="st-luna" aria-hidden="true"></span>' + stLucciole(6) + '<div class="st-top"><span class="st-epn">' + x.ic + '</span><b>' + esc(stTxt(x.t)) + (x.da ? '<small class="st-da">' + esc(x.da) + '</small>' : '') + '</b><button type="button" class="st-sw" id="st-sw"></button><button type="button" class="st-x" id="st-x" aria-label="Chiudi">✕</button></div>' +
    '<div class="st-stage" id="st-stage"><div class="st-scene" id="st-scene">' + (stScena(x.id) || '<span class="st-ci">' + x.ic + '</span>') + stPet('sveglio') + '</div><div class="st-text" id="st-text" aria-live="off"></div></div>' +
    '<div class="st-dots" id="st-dots">' + x.p.map(() => '<i></i>').join('') + '</div><div class="st-ctl" id="st-ctl"></div>';
  $('st-x').onclick = () => stClose();
  $('st-sw').onclick = () => { ST.mode = ST.mode === 'ascolta' ? 'leggo' : 'ascolta'; ST.play = ST.mode === 'ascolta'; ST.solo = false; const t = stState(); t.modo = ST.mode; stSave(t); stGo(ST.i, 0); };
  stCtl(); stGo(0, 0);
}
function stCtl() {
  if (!ST) return; const c = $('st-ctl'), asc = ST.mode === 'ascolta', last = ST.i >= ST.P.length - 1;
  $('st-sw').textContent = asc ? '📖 Leggo io' : '🔊 Ascolto';
  $('st-ov').classList.toggle('leggo', !asc);
  c.innerHTML = asc ? '<button type="button" id="st-prev" aria-label="Rileggi questo pezzo">⏮</button><button type="button" id="st-pp" aria-label="' + (ST.play ? 'Pausa' : 'Riprendi') + '">' + (ST.play ? '⏸' : '▶️') + '</button><button type="button" id="st-next" aria-label="Avanti">⏭</button>'
    : '<button type="button" id="st-prev" aria-label="Indietro"' + (ST.i ? '' : ' disabled') + '>◀</button><button type="button" id="st-pp" aria-label="Leggimi questo pezzo">' + (ST.play ? '⏸' : '🔊') + '</button><button type="button" class="wide" id="st-next">' + (last ? 'Fine 🌙' : 'Avanti ▶') + '</button>';
  $('st-prev').onclick = () => { ST.solo = false; if (asc) stGo(ST.j > 0 ? ST.i : ST.i - 1, 0); else { ST.play = false; stGo(ST.i - 1, 0); } };
  $('st-next').onclick = () => { ST.solo = false; if (!asc) ST.play = false; stGo(ST.i + 1, 0); };
  $('st-pp').onclick = () => {
    if (ST.play) { ST.play = false; ST.solo = false; stStop(); stHi(); }
    else { ST.play = true; ST.solo = !asc; if (!asc) ST.j = 0; stSay(); }
    stCtl();
  };
}
function stStop() { if (!ST) return; clearTimeout(ST.timer); clearTimeout(ST.wd); try { speechSynthesis.cancel(); } catch (e) {} }
function stHi() {   /* illumina la frase che la voce sta leggendo */
  const on = ST && ST.play; document.querySelectorAll('#st-text span').forEach((e, k) => { e.className = on ? (k === ST.j ? 'cur' : k < ST.j ? 'old' : 'next') : ''; });
}
function stGo(i, j) {
  if (!ST) return; stStop();
  if (i >= ST.P.length) return stFine();
  if (i < 0) i = 0; const prima = ST.i; ST.i = i; ST.j = j || 0;
  const box = $('st-text'), indietro = i < prima; box.classList.remove('in', 'back'); void box.offsetWidth;
  $('st-ov').style.setProperty('--pg', ST.P.length > 1 ? (i / (ST.P.length - 1)).toFixed(3) : '0');   /* la luna sale mentre la storia va avanti */
  const scn = $('st-scene'); if (scn && i !== prima) { scn.classList.remove('cambia'); void scn.offsetWidth; scn.classList.add('cambia'); }
  box.innerHTML = '<p>' + ST.P[i].map(t => '<span>' + esc(t) + '</span>').join('') + '</p>'; box.classList.add('in'); if (indietro) box.classList.add('back'); box.scrollTop = 0;
  $('st-dots').querySelectorAll('i').forEach((e, k) => { e.className = k < i ? 'on' : k === i ? 'cur' : ''; });
  stFase(document.querySelector('#st-scene .sd'), ST.F, i);   /* il disegno passa da un momento all'altro (f1 … f4) */
  stCtl(); stHi();
  if (ST.play) stSay();
}
function stSay() {
  if (!ST || !ST.play) return;
  const me = ST, i = ST.i, j = ST.j, t = ST.P[i][j], w = t.split(/\s+/).length; let done = false;
  clearTimeout(ST.timer); clearTimeout(ST.wd); stHi();
  const cur = document.querySelector('#st-text span.cur'); if (cur && cur.scrollIntoView) { try { cur.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } catch (e) {} }
  const pet = document.querySelector('#st-ov .st-pet'); if (pet) { pet.classList.remove('parla'); void pet.offsetWidth; pet.classList.add('parla'); }
  const next = () => {
    if (done) return; done = true;
    if (ST !== me || !ST.play || ST.i !== i || ST.j !== j) return;
    clearTimeout(ST.wd);
    if (j + 1 < ST.P[i].length) { ST.j = j + 1; ST.timer = setTimeout(stSay, 160); }
    else if (ST.solo) { ST.play = false; ST.solo = false; stCtl(); stHi(); }
    else ST.timer = setTimeout(() => { if (ST === me) stGo(i + 1, 0); }, 850);
  };
  /* rete di sicurezza: se la voce dell'iPad non avvisa la fine della frase, si va avanti lo stesso */
  if (Voice.ok) { ST.wd = setTimeout(next, 4000 + 520 * w); Voice.say(t, null, { onend: next }); }
  else ST.timer = setTimeout(next, 900 + 380 * w);
}

/* ---------- il finale: l'avatar sbadiglia, si addormenta e russa; poi «E tu?» ---------- */
function stRussa(n, vol) {
  const a = audio(); if (!a) return;
  for (let k = 0; k < n; k++) {
    try {
      const t = a.currentTime + 0.05 + k * 2.4;
      /* inspiro: un suono grave che vibra */
      const o = a.createOscillator(), f = a.createBiquadFilter(), tr = a.createGain(), lfo = a.createOscillator(), ld = a.createGain(), g = a.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(60, t); o.frequency.linearRampToValueAtTime(76, t + 1.05);
      f.type = 'lowpass'; f.frequency.value = 430;
      lfo.type = 'sine'; lfo.frequency.value = 23; ld.gain.value = 0.45; tr.gain.value = 0.55; lfo.connect(ld); ld.connect(tr.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.5); g.gain.linearRampToValueAtTime(0.0001, t + 1.15);
      o.connect(f); f.connect(tr); tr.connect(g); g.connect(a.destination); o.start(t); lfo.start(t); o.stop(t + 1.2); lfo.stop(t + 1.2);
      /* espiro: un fischietto leggero */
      const o2 = a.createOscillator(), g2 = a.createGain();
      o2.type = 'sine'; o2.frequency.setValueAtTime(640, t + 1.3); o2.frequency.exponentialRampToValueAtTime(430, t + 2.0);
      g2.gain.setValueAtTime(0.0001, t + 1.3); g2.gain.linearRampToValueAtTime(vol * 0.22, t + 1.5); g2.gain.linearRampToValueAtTime(0.0001, t + 2.05);
      o2.connect(g2); g2.connect(a.destination); o2.start(t + 1.3); o2.stop(t + 2.1);
    } catch (e) {}
  }
}
function stFine() {
  if (!ST) return; stStop();
  const me = ST, x = ST.x, asc = ST.mode === 'ascolta', s = stState(), q = stTxt(x.d);
  s.visti[x.id] = todayIso(); stSave(s);
  ST.play = false; ST.fine = true;
  ['st-dots', 'st-ctl', 'st-sw'].forEach(k => { const e = $(k); if (e) e.style.display = 'none'; });
  $('st-ov').classList.add('fine');
  $('st-stage').innerHTML = '<div class="st-end"><svg class="st-notte sd" viewBox="0 0 400 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' + SD_STELLE + '<circle cx="340" cy="34" r="15" fill="#fff5cf"/><circle cx="333" cy="29" r="14" fill="#1c1e4c"/></svg>' + stPet('sbadiglio') + '<div class="st-card-end" id="st-ce" hidden><div class="st-fine">Fine</div><div class="st-etu">E tu?</div><p>' + esc(q) + '</p>' +
    '<div class="st-acts">' + (typeof dayForm === 'function' ? '<button type="button" class="btn st-b2" id="st-dia">📝 Lo scrivo nel diario</button>' : '') + '<button type="button" class="btn st-b1" id="st-notte">🌙 Buonanotte</button></div>' +
    '<button type="button" class="st-again" id="st-again">🔁 Da capo</button></div></div>';
  const later = (ms, fn) => setTimeout(() => { if (ST === me) fn(); }, ms);
  later(reduce ? 200 : 1500, () => { const p = document.querySelector('#st-ov .st-pet'); if (p) { p.classList.remove('sbadiglio'); p.classList.add('dorme'); } stRussa(2, 0.11); });
  later(2800, () => {
    const c = $('st-ce'); if (!c) return; c.hidden = false;
    if ($('st-dia')) $('st-dia').onclick = () => {
      const t = stState(), k = todayIso(); t.nq = { k, q }; stSave(t); stClose(true); go('diario');
      openModal('<div class="big" style="font-size:26px">📝 Il mio diario</div><div id="m-form"></div><div class="row center" style="margin-top:8px"><button type="button" class="btn small ghost" id="m-close">Chiudi</button></div>', ['var(--c1)', 'var(--c1-soft)']);
      $('m-close').addEventListener('click', closeModal);
      dayForm($('m-form'), k, () => { closeModal(); go('diario'); });
    };
    $('st-notte').onclick = () => stClose();
    $('st-again').onclick = () => stOpen(x.id, me.mode);
  });
  if (asc) later(6200, () => { if (Voice.ok) Voice.say('E tu? ' + q); });
  /* poi continua a russare piano, ogni tanto */
  let n = 0; ST.snore = setInterval(() => { let sp = false; try { sp = speechSynthesis.speaking; } catch (e) {} if (ST !== me || ++n > 8) { clearInterval(me.snore); return; } if (!sp) stRussa(1, 0.05); }, 7000);
}
function stClose(silent) {
  if (ST) { clearTimeout(ST.timer); clearTimeout(ST.wd); clearInterval(ST.snore); }
  const was = ST; ST = null;
  try { speechSynthesis.cancel(); } catch (e) {}
  const ov = $('st-ov'); if (ov) { ov.hidden = true; ov.innerHTML = ''; }
  if (was) document.body.classList.remove('in-lesson');
  if (!silent && was && typeof current !== 'undefined' && current === 'storie') go('storie');
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ST) stClose(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' && ST && ST.play) { ST.play = false; ST.solo = false; stStop(); if (!ST.fine) { stCtl(); stHi(); } } });

/* ---------- in 🏠 Casa, la sera: il richiamo alla storia di stasera (finché non l'ha sentita) ---------- */
(function stHome() {
  const h0 = PAGES.home;
  PAGES.home = el => {
    h0(el);
    try {
      if (!D || !stSera() || el.querySelector('.st-home')) return;
      const x = stOggi(), s = stState(); if (!x || s.visti[x.id] === todayIso()) return;
      const hello = el.querySelector('.v2-hello'); if (!hello) return;
      hello.insertAdjacentHTML('afterend', '<button type="button" class="st-home"><span aria-hidden="true">🌙</span><b>La storia di stasera</b><small>' + (s.n ? 'Consigliata: ' + esc(stTxt(x.t)) + ' · ' : '') + 'scegli tu dalla libreria</small></button>');
      el.querySelector('.st-home').addEventListener('click', () => go('storie'));
    } catch (e) {}
  };
})();
