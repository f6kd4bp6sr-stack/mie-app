/* ================= 📒 I MIEI QUADERNI (dentro 🎨 Disegno) =================
   Bacheca dei quaderni → griglia delle schede → tela semplice (quella di disegno.js) oppure pixel art.
   Due giochi: ⏱️ Disegno a tempo e 🔎 Trova l'intruso. Contenuti: data/domande/disegno-quaderni.js.
   Nessun premio, di proposito: niente stelle, punti, livelli, gemme, giorni di fila o punteggi.
   Dati (tutti facoltativi, quelli di prima non cambiano):
     store 'disegno'      → quad: { id: 1 } per i disegni finiti
     store 'disegno-quad' → riepilogo per i genitori: { quaderno: { f: fatti, t: totale } }
     IndexedDB 'mondo-disegni' → 'bozza-q-<id>' (una bozza per disegno) */
const dqLists = () => ({ kawaii: DQ_KAWAII, animali: DQ_ANIMALI, neon: DQ_NEON, pixel: DQ_PIXEL, mare: DQ_MARE, natura: DQ_NATURA, animalim: DQ_ANIMALIM, fiori: DQ_FIORI, paesaggi: DQ_PAESAGGI });
const dqList = q => dqLists()[q] || [];
const dqAll = () => DIS_QUAD.reduce((a, q) => a.concat(dqList(q.id)), []);
const dqFind = id => dqAll().find(d => d.id === id) || null;
const dqBook = d => DIS_QUAD.find(q => dqList(q.id).includes(d)) || DIS_QUAD[0];
const dqIsPix = d => !!d.righe;
const dqIsMat = d => d.tipo === 'matita';   /* disegni dal vero, a matita, con le ombre: troppo lunghi per i giochi a tempo e «manca una parte» */
const dqDone = (s, id) => !!(s.quad && s.quad[id]);
let dqSel = 'kawaii';

function dqSummary(s) {
  const o = {}; DIS_QUAD.forEach(q => { const L = dqList(q.id); o[q.id] = { f: L.filter(d => dqDone(s, d.id)).length, t: L.length }; });
  if (JSON.stringify(store.get('disegno-quad', null)) === JSON.stringify(o)) return;
  if (store.get('disegno-quad', null) || Object.values(o).some(x => x.f)) store.set('disegno-quad', o);
}

/* ---------- anteprime: disegnate dai dati (mai immagini esterne) ---------- */
const dqCache = {};
/* ---- grafite: come sarebbe il disegno fatto a matita. Sempre uguale a sé stesso (nessuna casualità) ---- */
const dqWob = (n, k) => Math.sin(n * 12.9898 + k * 4.137) * 0.6 + Math.sin(n * 3.71 + k) * 0.4;
/* ombra: velo dai bordi morbidi + tratti paralleli irregolari dentro la zona */
function dqShade(x, g, W, H) {
  const t = g[2], P = new Path2D(g[1]), r = (+g[3] || 0) * Math.PI / 180, k = 10;
  const s = document.createElement('canvas'); s.width = DS_W / k; s.height = DS_H / k; const y = s.getContext('2d');
  y.scale(1 / k, 1 / k); y.fillStyle = 'rgba(70,70,74,' + [0, 0.13, 0.26, 0.5][t] + ')'; y.fill(P);
  x.save(); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, DS_W, DS_H);   /* piccolo e poi ingrandito = bordo sfumato */
  x.clip(P); x.translate(DS_W / 2, DS_H / 2); x.rotate(r); x.lineCap = 'round'; x.strokeStyle = ['', '#77777c', '#55555a', '#2c2c30'][t];
  const pas = [0, 9, 7, 5][t];
  for (let v = -760, n = 0; v < 760; v += pas * (1 + 0.28 * dqWob(n, 1)), n++) { x.globalAlpha = [0, 0.3, 0.42, 0.62][t] * (0.8 + 0.35 * dqWob(n, 2)); x.lineWidth = 2.6 + 1.1 * dqWob(n, 3); const j = 7 * dqWob(n, 4); x.beginPath(); x.moveTo(-760, v + j); x.quadraticCurveTo(0, v - j * 0.6, 760, v + j * 0.4); x.stroke(); }
  x.restore();
}
const dqPathOf = g => g[0] === 'p' ? g[1] : g[0] === 'l' ? 'M' + g[1] + ' ' + g[2] + 'L' + g[3] + ' ' + g[4] : (() => { const a = g[3], b = g[0] === 'c' ? g[3] : g[4]; return 'M' + (g[1] - a) + ' ' + g[2] + 'A' + a + ' ' + b + ' 0 1 1 ' + (g[1] + a) + ' ' + g[2] + 'A' + a + ' ' + b + ' 0 1 1 ' + (g[1] - a) + ' ' + g[2]; })();
/* contorno: linea viva, più grossa al centro del tratto e sottile alle estremità */
function dqGraph(x, g, n) {
  if (g[0] === 'r') return dqPrim(x, g);
  const E = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  dqPathOf(g).split(/(?=M)/).forEach((d, m) => {
    if (d.trim().length < 3) return; E.setAttribute('d', d); const L = E.getTotalLength(), N = Math.max(3, Math.min(44, Math.ceil(L / 14))), closed = /[zZ]\s*$/.test(d) || g[0] === 'c' || g[0] === 'e';
    let a = E.getPointAtLength(0);
    for (let i = 1; i <= N; i++) { const b = E.getPointAtLength(L * i / N), u = i / N, tap = closed ? 1 : Math.min(1, 0.45 + Math.min(u, 1 - u) * Math.min(6, L / 40)); x.lineWidth = Math.max(1.8, 5.4 * tap * (1 + 0.22 * dqWob(i * 0.31 + n, m))); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); a = b; }
  });
}
function dqPrim(x, g) {
  const k = g[0];
  if (k === 'p') return x.stroke(new Path2D(g[1]));
  x.beginPath();
  if (k === 'l') { x.moveTo(g[1], g[2]); x.lineTo(g[3], g[4]); }
  else if (k === 'c') x.arc(g[1], g[2], g[3], 0, Math.PI * 2);
  else if (k === 'e') x.ellipse(g[1], g[2], g[3], g[4], 0, 0, Math.PI * 2);
  else if (k === 'r') x.rect(g[1], g[2], g[3], g[4]);
  else return;
  x.stroke();
}
const dqIsLine = g => ['l', 'c', 'e', 'r', 'p'].includes(g[0]);
const dqPrims = d => d.passi.reduce((a, p) => a.concat((p.g || []).filter(dqIsLine)), []);
/* riempie nel canvas piccolo le zone chiuse intorno ai pallini, come farà il secchiello (una sola lettura e scrittura) */
function dqFlood(x, W, H, dots) {
  const im = x.getImageData(0, 0, W, H), d = im.data, src = new Uint8ClampedArray(d), mask = new Uint8Array(W * H), stack = new Int32Array(W * H * 4 + 4);
  dots.forEach((g, num) => {
    const sx = Math.round(g[1] * W / DS_W), sy = Math.round(g[2] * H / DS_H); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
    const i0 = (sy * W + sx) * 4, R = src[i0], G = src[i0 + 1], B = src[i0 + 2], mark = num + 1, box = [sx, sy, sx, sy]; let top = 0; stack[top++] = sy * W + sx;
    while (top) {
      const i = stack[--top], k = i * 4; if (mask[i] === mark || Math.abs(src[k] - R) + Math.abs(src[k + 1] - G) + Math.abs(src[k + 2] - B) > 60) continue;
      mask[i] = mark; const px = i % W, py = (i - px) / W;
      if (px < box[0]) box[0] = px; if (px > box[2]) box[2] = px; if (py < box[1]) box[1] = py; if (py > box[3]) box[3] = py;
      if (px) stack[top++] = i - 1; if (px < W - 1) stack[top++] = i + 1; if (py) stack[top++] = i - W; if (py < H - 1) stack[top++] = i + W;
    }
    const n = parseInt(dsCol(g[3]).slice(1), 16), C = [n >> 16, n >> 8 & 255, n & 255];
    for (let py = Math.max(0, box[1] - 1); py <= Math.min(H - 1, box[3] + 1); py++) for (let px = Math.max(0, box[0] - 1); px <= Math.min(W - 1, box[2] + 1); px++) {
      const i = py * W + px, inside = mask[i] === mark;
      if (!inside && mask[i - 1] !== mark && mask[i + 1] !== mark && mask[i - W] !== mark && mask[i + W] !== mark) continue;
      const k = i * 4, a = inside ? 1 : (src[k] + src[k + 1] + src[k + 2]) / 765;   /* sul bordo sfumato la linea resta scura */
      for (let c = 0; c < 3; c++) d[k + c] = inside ? C[c] : src[k + c] * (1 - a) + C[c] * a;
    }
  });
  x.putImageData(im, 0, 0);
}
/* le anteprime si preparano una per volta quando si entra in Disegno, così la bacheca si apre senza scatti */
let dqWarming = false;
function dqWarm() {
  if (dqWarming) return; dqWarming = true;
  const L = DIS_QUAD.map(q => dqList(q.id)[0]).filter(Boolean).concat(dqAll());
  const next = () => { const d = L.shift(); if (!d) return; dqThumb(d); setTimeout(next, 30); };
  setTimeout(next, 300);
}
function dqPixCanvas(d, cells) {
  const c = document.createElement('canvas'); c.width = d.w; c.height = d.h; const x = c.getContext('2d');
  cells.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect(i % d.w, Math.floor(i / d.w), 1, 1); } });
  return c;
}
/* immagine quadrata con le caselle nette */
function dqPixImage(d, cells, size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), k = Math.floor(size / Math.max(d.w, d.h));
  x.fillStyle = '#fff'; x.fillRect(0, 0, size, size); x.imageSmoothingEnabled = false;
  x.drawImage(dqPixCanvas(d, cells), (size - d.w * k) / 2, (size - d.h * k) / 2, d.w * k, d.h * k);
  return c;
}
const dqTarget = d => d.righe.join('').split('').map(ch => ch === '.' ? '' : d.pal[ch].toLowerCase());
/* o: line (senza colore) · skip (indice della linea che manca) · mark (indice evidenziato in arancione) */
function dqThumb(d, o) {
  o = o || {}; const key = d.id + '|' + (o.line ? 1 : 0) + '|' + o.skip + '|' + o.mark;
  if (dqCache[key]) return dqCache[key];
  if (dqIsPix(d)) return (dqCache[key] = dqPixImage(d, dqTarget(d), 360).toDataURL('image/png'));
  const W = dqIsMat(d) ? 640 : 400, H = W * 0.75, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = d.neon ? '#07070f' : dqIsMat(d) ? '#fffdf8' : '#fff'; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  x.save(); x.scale(W / DS_W, H / DS_H);
  const P = dqPrims(d), w = d.w || 8;
  if (d.neon) {
    const col = dsCol(d.col);
    [[w * 3.4, 0.22, col], [w * 1.9, 0.5, col], [w * 0.8, 1, '#fff']].forEach(v => { x.lineWidth = v[0]; x.globalAlpha = v[1]; x.strokeStyle = v[2]; P.forEach((g, i) => { if (i !== o.skip) dqPrim(x, g); }); });
  } else {
    if (dqIsMat(d)) {
      d.passi.forEach(p => (p.g || []).forEach(g => { if (g[0] === 'omb') dqShade(x, g); }));
      x.strokeStyle = '#37373b'; P.forEach((g, i) => dqGraph(x, g, i));
      x.globalAlpha = 0.34; x.fillStyle = x.createPattern(dsGrain('#fffdf8', false, 0.3), 'repeat'); x.fillRect(0, 0, DS_W, DS_H); x.globalAlpha = 1;   /* i granelli della carta */
    } else { x.lineWidth = Math.max(9, w * 1.2); x.strokeStyle = '#222222'; P.forEach((g, i) => { if (i !== o.skip) dqPrim(x, g); }); }
  }
  x.restore();
  if (dqIsMat(d)) return (dqCache[key] = c.toDataURL('image/jpeg', 0.88));
  if (!d.neon && !o.line) dqFlood(x, W, H, d.passi.reduce((a, p) => a.concat((p.g || []).filter(g => g[0] === 'dot')), []));
  if (!o.line) (d.neri || []).forEach(n => { x.fillStyle = '#222222'; x.beginPath(); x.ellipse(n[0] * W / DS_W, n[1] * H / DS_H, n[2] * W / DS_W, n[3] * H / DS_H, 0, 0, Math.PI * 2); x.fill(); });
  if (o.mark != null) { x.save(); x.scale(W / DS_W, H / DS_H); x.strokeStyle = '#ea580c'; x.lineWidth = 22; dqPrim(x, P[o.mark]); x.restore(); }
  return (dqCache[key] = c.toDataURL('image/png'));
}
/* i disegni a matita costano di più: se non sono pronti la scheda appare subito e le immagini arrivano una alla volta */
let dqLazy = 0;
function dqFill() {
  const e = document.querySelector('img[data-dqt]'); if (!e) { dqLazy = 0; return; }
  const d = dqFind(e.dataset.dqt); e.removeAttribute('data-dqt'); if (d) e.src = dqThumb(d); dqLazy = setTimeout(dqFill, 16);
}
const dqImg = (d, o) => {
  const wait = !o && dqIsMat(d) && !dqCache[d.id + '|0|undefined|undefined']; if (wait && !dqLazy) dqLazy = setTimeout(dqFill, 0);
  return '<img class="dq-img' + (d.neon ? ' neon' : dqIsMat(d) ? ' mat' : '') + '" alt="" ' + (wait ? 'data-dqt="' + d.id + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="' : 'src="' + dqThumb(d, o) + '"') + '>';
};

/* ---------- pagine ---------- */
function dqGo(v) { dsView = v; PAGES.disegno($('p-disegno')); window.scrollTo(0, 0); }
function dqView(el, s) {
  if (dsView === 'quad') { dqBoard(el, s); return true; }
  if (dsView === 'quadg') { dqGrid(el, s); return true; }
  if (dsView === 'intr') { dqIntrusoPage(el); return true; }
  return false;
}
function dqBoard(el, s) {
  el.innerHTML = dsBack(el, '<h1 class="v2-h1">📒 I miei quaderni</h1>' + [['A colori', q => q.tipo !== 'matita', ''], ['A matita, dal vero', q => q.tipo === 'matita', ' mat']].map(G => '<h2 class="dq-h2">' + G[0] + '</h2><div class="dq-board' + G[2] + '">' + DIS_QUAD.filter(G[1]).map(q => {
    const L = dqList(q.id), f = L.filter(d => dqDone(s, d.id)).length;
    return '<button type="button" class="dq-book" data-book="' + q.id + '" style="--qc:' + q.colore + '"' + (L.length ? '' : ' disabled') + '>' + (q.tipo === 'matita' ? '<i class="dq-spir" aria-hidden="true"></i>' : '<i class="dq-pin" aria-hidden="true"></i>') + (L.length ? dqImg(L[0]) : '<span class="dq-img vuoto">' + q.ic + '</span>') +
      '<b>' + q.ic + ' ' + esc(q.nome) + '</b><small>' + (L.length ? f + (f === 1 ? ' fatto su ' : ' fatti su ') + L.length : 'in arrivo') + '</small></button>';
  }).join('') + '</div>').join('') + '<h2 class="dq-h2">Due giochi con i quaderni</h2><div class="dq-games">' +
    '<button type="button" class="ds-door" id="dq-tempo"><span class="dq-gi">⏱️</span><span><b>Disegno a tempo</b><small>Guardi il modello, poi lo disegni come lo ricordi</small></span></button>' +
    '<button type="button" class="ds-door" id="dq-intr"><span class="dq-gi">🔎</span><span><b>Trova l’intruso</b><small>Sei disegni: uno non va con gli altri</small></span></button></div>');
  dsWireBack(el);
  el.querySelectorAll('[data-book]').forEach(b => b.onclick = () => { dqSel = b.dataset.book; dqGo('quadg'); });
  $('dq-tempo').onclick = dqTimeAsk;
  $('dq-intr').onclick = () => { dqIn = null; dqGo('intr'); };
}
function dqGrid(el, s) {
  const q = DIS_QUAD.find(x => x.id === dqSel) || DIS_QUAD[0], L = dqList(q.id);
  el.innerHTML = dsBack(el, '<h1 class="v2-h1">' + q.ic + ' ' + (q.tipo === 'matita' ? 'A matita: ' + esc(q.nome.charAt(0).toLowerCase() + q.nome.slice(1)) : esc(q.nome)) + '</h1><p class="v2-sub">' + esc(q.sotto) + '</p><div class="dq-grid" style="--qc:' + q.colore + '">' + L.map(d =>
    '<button type="button" class="dq-sheet' + (dqDone(s, d.id) ? ' ok' : '') + '" data-qd="' + d.id + '"><i class="dq-tape" aria-hidden="true"></i>' + dqImg(d) + '<b>' + esc(d.n) + '</b>' + (dqDone(s, d.id) ? '<span class="dq-ok" role="img" aria-label="già fatto">✓</span>' : '') + '</button>').join('') + '</div>', 'Quaderni');
  dsWireBack(el);
  el.querySelectorAll('[data-qd]').forEach(b => b.onclick = () => dqOpen(dqFind(b.dataset.qd)));
}
async function dqOpen(d) {
  const bz = await DSDB.get('bozza-q-' + d.id);
  const start = cont => dqIsPix(d) ? dqPixel(d, cont || {}) : dsEditor({ quad: d, simple: true, cont, qid: cont && cont.qid });
  if (!bz || !(bz.layers || bz.cells)) return start();
  openModal('<div class="dq-mimg">' + dqImg(d) + '</div><div class="big" style="font-size:24px">Avevi cominciato questo disegno</div><div class="row center"><button type="button" class="btn ds-go" id="dqb-c" data-focus>Continua</button><button type="button" class="btn ghost" id="dqb-n">Ricomincia</button></div>', ['#c2410c', '#ffedd5']);
  $('dqb-c').onclick = () => { closeModal(); start(bz); };
  $('dqb-n').onclick = async () => { closeModal(); await DSDB.del('bozza-q-' + d.id); start(); };
}
function dqMarkDone(d) { const s = dsState(); s.quad = Object.assign({}, s.quad); s.quad[d.id] = 1; dsSave(s); dqSummary(s); }
function dqBackToBook(d) {
  dqSel = dqBook(d).id; dsView = 'quadg';
  if (current === 'disegno') PAGES.disegno($('p-disegno'));
  const c = document.querySelector('[data-qd="' + d.id + '"]'); if (c) c.scrollIntoView({ block: 'nearest' });
  toastV2('Salvato nel museo, nella Sala dei quaderni');
}
/* «Ho finito» sulla tela: il disegno va nel museo, la scheda prende il segno ✓ */
async function dqFinish() {
  if (!DS || DS.finishing) return;
  const t = document.createElement('canvas'); t.width = 300; t.height = 225; const x = t.getContext('2d');
  DS.layers.forEach(L => { if (L.vis) x.drawImage(L.c, 0, 0, 300, 225); });
  if (!x.getImageData(0, 0, 300, 225).data.some((v, i) => i % 4 === 3 && v)) return toastV2('Il foglio è ancora vuoto: disegna qualcosa e poi tocca «Ho finito»');
  DS.finishing = true; const d = DS.quad;
  const k = dsBkey(); await dsStore(DS.title || d.n, 'quad'); dqMarkDone(d); await DSDB.del(k);
  await dsClose(true); dqBackToBook(d);
}

/* ================= 👾 pixel art ================= */
let PX = null;
function dqPixel(d, o) {
  if (PX || DS) return;
  const s = dsState(), ov = document.createElement('div'); ov.className = 'ds-ed ds-simple dp'; ov.id = 'dp-ed';
  const n = d.w * d.h, pal = Object.keys(d.pal).map(k => d.pal[k].toLowerCase());
  PX = { d, ov, pal, target: dqTarget(d), cells: o.cells && o.cells.length === n ? o.cells.slice() : new Array(n).fill(''), mode: o.mode === 'occhio' ? 'occhio' : 'num', col: pal[0], gom: false, undo: [], marks: new Set(), pen: s.opts.pen !== 0 && s.opts.pen !== false, qid: o.qid || '', dirty: false };
  ov.innerHTML = '<div class="ds-top"><button type="button" class="ds-ib" id="de-x" aria-label="Chiudi">✕</button><b class="ds-ttl">👾 ' + esc(d.n) + '</b>' +
    '<div class="dp-mode" role="group" aria-label="Modo"><button type="button" id="dp-num">🔢 Con i numeri</button><button type="button" id="dp-occ">👀 A occhio</button></div><button type="button" class="ds-ib ds-penb" id="dp-penb" hidden></button></div>' +
    '<div class="ds-body"><div class="dp-left" id="dp-left"></div><div class="ds-stage" id="dp-stage"><canvas class="dp-cv" id="dp-cv" aria-label="Griglia da colorare"></canvas></div><div class="dp-model" id="dp-model"><b>Modello</b><img alt="Il modello" src="' + dqThumb(d) + '"></div><div class="ds-pop" id="de-pop" hidden></div></div>' +
    '<p class="ds-penhelp" id="dp-help" hidden>Con la Apple Pencil: tocca o trascina la punta sulle caselle.</p>' +
    '<div class="ds-bar"><button type="button" class="ds-bb undo" id="dp-un"><span>↶</span> Annulla</button><div class="ds-step"><div><p id="dp-msg" aria-live="polite"></p></div></div><button type="button" class="ds-bb" id="dp-chk">🔍 Controlla</button><button type="button" class="ds-bb go" id="dp-fin">✓ Ho finito</button></div>';
  document.body.appendChild(ov); document.body.classList.add('ds-open');
  $('de-x').onclick = () => dqPixClose();
  const mode = m => { PX.mode = m; dqPixUI(); dqPixFit(); dqPixDirty(); };
  $('dp-num').onclick = () => mode('num'); $('dp-occ').onclick = () => mode('occhio');
  $('dp-penb').onclick = () => { PX.pen = !PX.pen; const st = dsState(); st.opts.pen = PX.pen ? 1 : 0; dsSave(st); dqPixUI(); };
  $('dp-un').onclick = () => { const u = PX.undo.pop(); if (!u) return toastV2('Niente da annullare'); u.forEach((v, i) => { PX.cells[i] = v; }); PX.marks.clear(); dqPixDraw(); dqPixDirty(); };
  $('dp-chk').onclick = () => {
    PX.marks = new Set(PX.cells.map((v, i) => (PX.mode === 'num' ? v !== PX.target[i] : (v || '#ffffff') !== (PX.target[i] || '#ffffff')) ? i : -1).filter(i => i >= 0)); dqPixDraw();
    $('dp-msg').textContent = PX.marks.size ? 'Ho cerchiato le caselle diverse dal modello. Puoi cambiarle, oppure lasciarle a modo tuo.' : 'È uguale al modello, casella per casella.';
  };
  $('dp-fin').onclick = dqPixFinish;
  window.addEventListener('resize', dqPixFit);
  dqPixInput($('dp-cv'));
  dqPixUI(); dqPixFit();
}
function dqPixUI() {
  const box = $('dp-left'), num = PX.mode === 'num';
  const sw = (c, i) => '<button type="button" class="dp-sw' + (!PX.gom && PX.col === c ? ' on' : '') + '" data-c="' + c + '" aria-label="Colore ' + (i + 1) + '" aria-pressed="' + (!PX.gom && PX.col === c) + '"><i style="background:' + c + '"></i>' + (i < 0 ? '' : '<b>' + (i + 1) + '</b>') + '</button>';
  const extra = !PX.gom && !PX.pal.includes(PX.col);
  box.innerHTML = '<div class="dp-pal">' + PX.pal.map(sw).join('') + '</div><button type="button" class="ds-big' + (extra ? ' on' : '') + '" id="dp-more"><span>' + (extra ? '<i class="ds-cur" style="background:' + PX.col + '"></i>' : '🎨') + '</span><small>Altri colori</small></button>' +
    '<button type="button" class="ds-big' + (PX.gom ? ' on' : '') + '" id="dp-gom" aria-pressed="' + PX.gom + '"><span>🧽</span><small>Gomma</small></button>';
  box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { PX.col = b.dataset.c; PX.gom = false; $('de-pop').hidden = true; dqPixUI(); });
  $('dp-gom').onclick = () => { PX.gom = true; $('de-pop').hidden = true; dqPixUI(); };
  $('dp-more').onclick = () => {
    const p = $('de-pop'); if (!p.hidden) { p.hidden = true; return; }
    p.innerHTML = DS_PAL.map(k => '<button type="button" class="ds-sw" style="background:' + dsCol(k) + '" data-x="' + dsCol(k) + '" aria-label="' + k + '"></button>').join(''); p.hidden = false;
    p.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { PX.col = b.dataset.x; PX.gom = false; p.hidden = true; dqPixUI(); });
  };
  $('dp-num').setAttribute('aria-pressed', num); $('dp-occ').setAttribute('aria-pressed', !num);
  $('dp-model').hidden = num;
  $('dp-msg').textContent = num ? 'Ogni numero è un colore: colora le caselle con lo stesso numero. Puoi anche usare altri colori.' : 'Guarda il modello piccolo e colora le caselle. Puoi anche usare altri colori.';
  const pb = $('dp-penb'); pb.hidden = $('dp-help').hidden = !DS_PENSEEN; pb.textContent = PX.pen ? '✏️ Solo Pencil' : '✋ Pencil e dito'; pb.setAttribute('aria-pressed', PX.pen);
}
function dqPixFit() {
  if (!PX) return;
  const st = $('dp-stage'), cv = $('dp-cv'), d = PX.d, cs = getComputedStyle(st);
  const cell = Math.max(16, Math.min(48, Math.floor((st.clientWidth - parseFloat(cs.paddingLeft) * 2) / d.w), Math.floor((st.clientHeight - parseFloat(cs.paddingTop) * 2) / d.h)));
  const r = window.devicePixelRatio || 1; PX.cell = cell;
  cv.style.width = d.w * cell + 'px'; cv.style.height = d.h * cell + 'px'; cv.width = d.w * cell * r; cv.height = d.h * cell * r;
  cv.getContext('2d').setTransform(r, 0, 0, r, 0, 0);
  dqPixDraw();
}
function dqPixDraw() {
  const cv = $('dp-cv'), x = cv.getContext('2d'), d = PX.d, k = PX.cell;
  x.fillStyle = '#fff'; x.fillRect(0, 0, d.w * k, d.h * k);
  x.font = '800 ' + Math.max(13, Math.min(18, Math.round(k * 0.4))) + 'px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif'); x.textAlign = 'center'; x.textBaseline = 'middle';
  PX.cells.forEach((v, i) => {
    const px = i % d.w * k, py = Math.floor(i / d.w) * k;
    if (v) { x.fillStyle = v; x.fillRect(px, py, k, k); }
    else if (PX.mode === 'num' && PX.target[i]) { x.fillStyle = '#5b6070'; x.fillText(String(PX.pal.indexOf(PX.target[i]) + 1), px + k / 2, py + k / 2 + 1); }
  });
  x.strokeStyle = '#c3c8d4'; x.lineWidth = 1; x.beginPath();
  for (let i = 0; i <= d.w; i++) { x.moveTo(i * k + 0.5, 0); x.lineTo(i * k + 0.5, d.h * k); }
  for (let j = 0; j <= d.h; j++) { x.moveTo(0, j * k + 0.5); x.lineTo(d.w * k, j * k + 0.5); }
  x.stroke();
  PX.marks.forEach(i => {
    const cx = i % d.w * k + k / 2, cy = Math.floor(i / d.w) * k + k / 2;
    [['#fff', 6], ['#c2410c', 3]].forEach(s => { x.strokeStyle = s[0]; x.lineWidth = s[1]; x.beginPath(); x.arc(cx, cy, k / 2 - 5, 0, Math.PI * 2); x.stroke(); });
  });
}
function dqPixInput(cv) {
  const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const paint = (s, x, y) => {
    const i = Math.floor(x / PX.cell), j = Math.floor(y / PX.cell); if (i < 0 || j < 0 || i >= PX.d.w || j >= PX.d.h) return;
    const k = j * PX.d.w + i, v = PX.gom ? '' : PX.col; if (PX.cells[k] === v) return;
    if (!s.old.has(k)) s.old.set(k, PX.cells[k]); PX.cells[k] = v; PX.marks.delete(k);
  };
  dsInput(cv, {
    solo: () => PX.pen,
    blocked: () => toastV2('✏️ Qui colora la Pencil. Per usare il dito tocca «Solo Pencil» in alto'),
    penUsed: () => { if (PX) { dqPixUI(); dqPixFit(); } },
    hover: () => {},
    down: e => { if (!$('de-pop').hidden) { $('de-pop').hidden = true; return null; } const s = { old: new Map(), at: at(e) }; paint(s, s.at[0], s.at[1]); dqPixDraw(); return s; },
    /* fra un punto e l'altro si passa a piccoli passi: trascinando in fretta non si saltano caselle */
    move: (s, L) => {
      for (const ev of L) { const [x, y] = at(ev), [a, b] = s.at, n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / (PX.cell / 4))); for (let i = 1; i <= n; i++) paint(s, a + (x - a) * i / n, b + (y - b) * i / n); s.at = [x, y]; }
      dqPixDraw();
    },
    up: s => { if (s.old.size) { PX.undo.push(s.old); if (PX.undo.length > 60) PX.undo.shift(); dqPixDirty(); } },
    cancel: s => { s.old.forEach((v, i) => { PX.cells[i] = v; }); dqPixDraw(); }
  });
}
function dqPixDirty() { PX.dirty = true; clearTimeout(PX.bt); PX.bt = setTimeout(dqPixBozza, 600); }
const dqPixKey = () => PX.qid ? 'bozza-m-' + PX.qid : 'bozza-q-' + PX.d.id;
async function dqPixBozza() { if (!PX || PX.saving) return; await DSDB.put(dqPixKey(), { cells: PX.cells.slice(), mode: PX.mode, qid: PX.qid, at: Date.now() }); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && PX && PX.dirty) dqPixBozza(); });
async function dqPixClose(done) {
  if (!PX) return;
  clearTimeout(PX.bt);
  if (!done && PX.dirty) { await dqPixBozza(); toastV2('Disegno conservato: lo ritrovi nella sua scheda'); }
  if (!PX) return;
  window.removeEventListener('resize', dqPixFit); PX.ov.remove(); document.body.classList.remove('ds-open'); PX = null;
  if (!done && current === 'disegno') PAGES.disegno($('p-disegno'));
}
async function dqPixFinish() {
  if (!PX || PX.saving) return;
  if (!PX.cells.some(v => v)) return toastV2('Le caselle sono ancora vuote: colorane qualcuna e poi tocca «Ho finito»');
  PX.saving = true; clearTimeout(PX.bt);
  const d = PX.d, s = dsState(), id = PX.qid || 'q' + Date.now().toString(36), cells = PX.cells.slice();
  const blob = await new Promise(r => dqPixImage(d, cells, 800).toBlob(r, 'image/png'));
  await DSDB.put('img-' + id, blob); await DSDB.put('lay-' + id, { pix: { id: d.id, cells }, quad: d.id });
  const q = { id, t: d.n, d: todayIso(), sala: 'quad', tec: 'pixel art', th: dqPixImage(d, cells, 320).toDataURL('image/png'), pid: '', quad: d.id }, old = s.museo.find(x => x.id === id);
  if (old) Object.assign(old, q, { top: old.top, t: old.t }); else s.museo.push(q);
  dsSave(s); dqMarkDone(d); await DSDB.del(dqPixKey());
  await dqPixClose(true); dqBackToBook(d);
}

/* ================= ⏱️ disegno a tempo ================= */
let dqLast = '';
function dqTimeAsk() {
  const L = dqAll().filter(d => !dqIsPix(d) && !d.neon && !dqIsMat(d));
  if (!L.length) return toastV2('Non ci sono ancora disegni per questo gioco');
  openModal('<div style="font-size:46px">⏱️</div><div class="big" style="font-size:26px">Disegno a tempo</div><p>Guardi un disegno per 5 secondi, poi lo rifai come lo ricordi. Ti puoi fermare quando vuoi.</p><p>Quanto tempo vuoi per disegnare?</p><div class="row center">' +
    [1, 2, 3].map(m => '<button type="button" class="btn ' + (m === 2 ? 'ds-go' : 'ghost') + '" data-min="' + m + '"' + (m === 2 ? ' data-focus' : '') + '>' + m + (m === 1 ? ' minuto' : ' minuti') + '</button>').join('') + '</div><div class="row center"><button type="button" class="btn ghost" id="dqt-no">Non ora</button></div>', ['#c2410c', '#ffedd5']);
  $('dqt-no').onclick = closeModal;
  $('modal-box').querySelectorAll('[data-min]').forEach(b => b.onclick = () => { closeModal(); dqTimeShow(+b.dataset.min * 60); });
}
function dqTimeShow(sec) {
  const L = dqAll().filter(d => !dqIsPix(d) && !d.neon && !dqIsMat(d)), others = L.filter(d => d.id !== dqLast), d = pick(others.length ? others : L); dqLast = d.id;
  const o = document.createElement('div'); o.className = 'dq-full'; o.id = 'dq-show';
  o.innerHTML = '<button type="button" class="ds-ib" id="dqs-x" aria-label="Chiudi">✕</button><h2>Guarda bene: ' + esc(d.n) + '</h2>' + dqImg(d) + '<p class="dq-count" id="dqs-n">5</p>';
  document.body.appendChild(o); document.body.classList.add('ds-open');
  let n = 5; const t = setInterval(() => { n--; if (n > 0) { $('dqs-n').textContent = n; return; } clearInterval(t); o.remove(); dsEditor({ quad: d, simple: true, game: { sec } }); }, 1000);
  $('dqs-x').onclick = () => { clearInterval(t); o.remove(); document.body.classList.remove('ds-open'); };
}
function dqGameClock() {
  const G = DS.game; if (!G.end) G.end = Date.now() + G.sec * 1000;
  $('db-glass').innerHTML = '<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M6 4h28v8L23 28l11 16v8H6v-8l11-16L6 12Z" fill="#fff" stroke="#8b6f47" stroke-width="3" stroke-linejoin="round"/><path class="su" d="M11 13h18L20 26Z" fill="#f2b33d"/><path class="giu" d="M9 50v-5l11-13 11 13v5Z" fill="#f2b33d"/></svg>';
  const tick = () => {
    if (!DS || !DS.game || DS.game.over) return;
    const left = Math.max(0, Math.ceil((G.end - Date.now()) / 1000)), f = left / G.sec, el = $('db-time');
    if (el) el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') + ' ancora';
    const su = DS.ov.querySelector('.su'), giu = DS.ov.querySelector('.giu');
    if (su) { su.style.transform = 'scale(' + f + ')'; giu.style.transform = 'scaleY(' + (1 - f) + ')'; }
    if (!left) dqGameEnd();
  };
  clearInterval(DS.clock); DS.clock = setInterval(tick, 250); tick();
}
function dqGameEnd() {
  if (!DS || !DS.game || DS.game.over) return;
  DS.game.over = true; clearInterval(DS.clock);
  const d = DS.quad, o = document.createElement('div'); o.className = 'dq-full';
  o.innerHTML = '<h2>Che cosa ti è venuto bene?</h2><div class="dq-pair"><figure>' + dqImg(d) + '<figcaption>Il modello</figcaption></figure><figure><img class="dq-img" alt="" src="' + dsFlatten(600).toDataURL('image/jpeg', 0.85) + '"><figcaption>Il tuo</figcaption></figure></div>' +
    '<div class="row center"><button type="button" class="btn ds-go" id="dqe-new">Un altro disegno</button><button type="button" class="btn ghost" id="dqe-mus">💾 Mettilo nel museo</button><button type="button" class="btn ghost" id="dqe-end">Torna ai quaderni</button></div>';
  DS.ov.appendChild(o);
  const sec = DS.game.sec;
  $('dqe-new').onclick = async () => { await dsClose(true); dqTimeShow(sec); };
  $('dqe-mus').onclick = async e => { const b = e.currentTarget; b.disabled = true; await dsStore(d.n + ' (a tempo)', 'quad'); b.textContent = '✓ È nel museo'; };
  $('dqe-end').onclick = () => { dsView = 'quad'; dsClose(true); };
}

/* ================= 🔎 trova l'intruso ================= */
let dqIn = null;
/* una linea da togliere che si veda davvero: l'anteprima deve cambiare abbastanza */
function dqMissing(d) {
  const n = dqPrims(d).length, data = src => { const i = new Image(); i.src = src; return i.decode().then(() => { const c = document.createElement('canvas'); c.width = 120; c.height = 90; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 120, 90); return x.getImageData(0, 0, 120, 90).data; }); };
  return data(dqThumb(d, { line: true })).then(async full => {
    for (const k of shuffle(Array.from({ length: n }, (_, i) => i))) {
      const b = await data(dqThumb(d, { line: true, skip: k })); let diff = 0;
      for (let i = 0; i < b.length; i += 4) if (Math.abs(b[i] - full[i]) + Math.abs(b[i + 1] - full[i + 1]) > 60) diff++;
      if (diff > 70 && diff < 1200) return k;
    }
    return -1;
  });
}
async function dqRound(last) {
  const books = DIS_QUAD.filter(q => dqList(q.id).length), big = books.filter(q => dqList(q.id).length >= 5 && books.length > 1);
  if (big.length && Math.random() < 0.6) {
    const q = pick(big), other = pick(books.filter(x => x.id !== q.id)), x = pick(dqList(other.id));
    const items = shuffle(shuffle(dqList(q.id)).slice(0, 5).map(d => ({ src: dqThumb(d), neon: d.neon })).concat([{ src: dqThumb(x), neon: x.neon, bad: true }]));
    return { id: x.id, items, why: '«' + x.n + '» viene dal quaderno ' + other.nome + '. Gli altri cinque vengono dal quaderno ' + q.nome + '.' };
  }
  for (const d of shuffle(dqAll().filter(d => !dqIsPix(d) && !dqIsMat(d) && d.id !== last))) {
    const k = await dqMissing(d); if (k < 0) continue;
    const same = { src: dqThumb(d, { line: true }), neon: d.neon };
    const items = shuffle([same, same, same, same, same, { src: dqThumb(d, { line: true, skip: k }), neon: d.neon, bad: true, show: dqThumb(d, { line: true, mark: k }) }]);
    return { id: d.id, items, why: 'In questo mancava una parte di «' + d.n + '»: ora la vedi in arancione.' };
  }
  return null;
}
async function dqIntrusoPage(el) {
  if (!dqIn) dqIn = { turn: 1, r: null };
  const G = dqIn;
  el.innerHTML = dsBack(el, '<h1 class="v2-h1">🔎 Trova l’intruso</h1>', 'Quaderni') + '<div id="dq-in"></div>';
  $('ds-back').onclick = () => dqGo('quad');
  if (G.turn > 6) {
    $('dq-in').innerHTML = '<div class="card dq-end"><p><b>Abbiamo guardato tutti e sei i gruppi.</b></p><div class="row center"><button type="button" class="btn ds-go" id="dqi-again">Gioca ancora</button><button type="button" class="btn ghost" id="dqi-out">Torna ai quaderni</button></div></div>';
    $('dqi-again').onclick = () => { dqIn = null; dqGo('intr'); }; $('dqi-out').onclick = () => dqGo('quad'); return;
  }
  if (!G.r) { $('dq-in').innerHTML = '<p class="v2-sub">Preparo i disegni…</p>'; const r = await dqRound(G.last); if (dqIn !== G || dsView !== 'intr') return; G.r = r; if (!r) { $('dq-in').innerHTML = '<p class="v2-sub">Non ci sono ancora abbastanza disegni.</p>'; return; } G.found = false; }
  const r = G.r, box = $('dq-in'); if (!box) return;
  box.innerHTML = '<p class="v2-sub">Gruppo ' + G.turn + ' di 6 · Quale non va con gli altri? Toccalo.</p><div class="dq-six">' + r.items.map((it, i) =>
    '<button type="button" class="dq-sheet" data-i="' + i + '" aria-label="Disegno ' + (i + 1) + '"><img class="dq-img' + (it.neon ? ' neon' : '') + '" alt="" src="' + it.src + '"></button>').join('') + '</div><div class="dq-say" aria-live="polite"><p id="dqi-msg"></p><button type="button" class="btn ds-go" id="dqi-nx" hidden>Avanti ▶</button></div>';
  const solved = () => {
    const i = r.items.findIndex(x => x.bad), b = box.querySelector('[data-i="' + i + '"]'); b.classList.add('found'); if (r.items[i].show) b.querySelector('img').src = r.items[i].show;
    $('dqi-msg').innerHTML = '<b>Trovato!</b> ' + esc(r.why); $('dqi-nx').hidden = false;
  };
  if (G.found) solved();
  box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    if (G.found) return;
    if (r.items[+b.dataset.i].bad) { G.found = true; solved(); }
    else { $('dqi-msg').textContent = 'Riprova: guarda bene…'; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); }
  });
  $('dqi-nx').onclick = () => { G.last = r.id; G.turn++; G.r = null; dqGo('intr'); };
}
