/*
 * cedolino_pdf.js — lettore del cedolino NoiPA in PDF, in JavaScript puro.
 *
 * Gira nel browser (Safari 16.4+ su iPad, Chrome, Firefox) e in Node 18+.
 * Nessuna libreria esterna, nessun import, nessun eval. Il PDF non lascia mai
 * il dispositivo: tutto avviene in memoria.
 *
 * Funzioni esposte (in globalThis nel browser, in module.exports in Node):
 *   await cedPdfTesto(arrayBuffer)  → { pagine: [{ numero, larghezza, altezza, elementi, righe }] }
 *          elementi: [{ x, y, s, x2, h }]   s = testo, x2 = fine a destra, h = corpo del font
 *          righe:    [{ pagina, y, h, testo, celle: [{ x, x2, s, h }] }]   dall'alto in basso
 *   cedPdfLeggi(righe)              → dati utili al simulatore (vedi LEGGIMI.md); accetta
 *          il risultato di cedPdfTesto, un elenco di pagine o un elenco di righe
 *   cedPdfControlli(dati)           → { ok, avvisi, controlli, puntoParametrale }
 *   cedPdfPerSimulatore(dati, opz)  → oggetto «contratto-v1» per ctApplica(…, {modo:"unisci"}) della pagina Contratto
 *   await cedPdfLeggiFile(arrayBuffer) → scorciatoia: cedPdfLeggi(await cedPdfTesto(...))
 *
 * Ogni errore è un CedPdfErrore (sottoclasse di Error) con messaggio in italiano
 * e un campo `codice` ("non-pdf", "troppo-grande", "protetto", "senza-testo",
 * "danneggiato", "non-cedolino", "troppe-pagine", "troppo-complesso", "non-supportato").
 *
 * NON vengono estratti né restituiti dati anagrafici o bancari: cognome, nome,
 * codice fiscale, data di nascita, domicilio, partita, IBAN, banca, uffici,
 * ID del cedolino, codice a barre. Le descrizioni delle «altre ritenute» sono
 * rese generiche, così che non resti il nome di terzi (per esempio di una banca).
 */
(function (globale) {
  'use strict';

  // ───────────────────────── limiti di sicurezza ─────────────────────────
  const LIMITI = {
    file: 5 * 1024 * 1024,        // dimensione massima del file
    pagine: 10,                   // pagine massime
    flussi: 20 * 1024 * 1024,     // byte decompressi in tutto
    operazioni: 2000000,          // operatori di contenuto interpretati in tutto
    oggetti: 200000,              // voci della tabella xref
    profondita: 60,               // annidamento di array e dizionari
    prev: 64,                     // catena di aggiornamenti incrementali
    nodiPagine: 2000,             // nodi dell'albero delle pagine
    formAnnidati: 8,              // Form XObject uno dentro l'altro
    mappaUnicode: 200000          // voci totali delle CMap ToUnicode
  };

  class CedPdfErrore extends Error {
    constructor(messaggio, codice) {
      super(messaggio);
      this.name = 'CedPdfErrore';
      this.codice = codice || 'danneggiato';
    }
  }
  const MSG = {
    nonPdf: 'Il file scelto non è un PDF. Scegli il cedolino in formato PDF scaricato da NoiPA.',
    grande: 'Il file è troppo grande (più di 5 MB): un cedolino NoiPA pesa molto meno. Controlla di aver scelto il file giusto.',
    protetto: 'Il file è protetto (cifrato o con password): non posso leggerlo. Scarica di nuovo il cedolino da NoiPA senza protezione.',
    senzaTesto: 'Questo PDF non contiene testo leggibile: forse è una scansione o una foto. Serve il PDF originale scaricato da NoiPA.',
    danneggiato: 'Il PDF sembra incompleto o danneggiato: non riesco a leggerlo. Prova a scaricarlo di nuovo.',
    nonCedolino: 'Non sembra un cedolino NoiPA: non trovo la rata, i totali e il netto.',
    pagine: 'Il PDF ha troppe pagine (più di 10): non sembra un cedolino NoiPA.',
    complesso: 'Il PDF è troppo complesso da leggere in sicurezza (contenuto o compressione eccessivi).',
    filtro: 'Il PDF usa un tipo di compressione che questo lettore non conosce.'
  };
  const errore = (chiave, codice) => new CedPdfErrore(MSG[chiave], codice);

  // ───────────────────────── oggetti PDF ─────────────────────────
  class Nome { constructor(n) { this.n = n; } }
  class Op { constructor(v) { this.v = v; } }
  class Rif { constructor(num, gen) { this.num = num; this.gen = gen; } }
  class Str { constructor(b) { this.b = b; } }
  class Flusso { constructor(diz, dati) { this.diz = diz; this.grezzi = dati; this.decodificati = null; } }
  const FINE = { fine: true }, A_APRE = { a: 1 }, A_CHIUDE = { a: 2 }, D_APRE = { d: 1 }, D_CHIUDE = { d: 2 };

  const SPAZIO = new Uint8Array(256);
  [0, 9, 10, 12, 13, 32].forEach(c => { SPAZIO[c] = 1; });
  const DELIM = new Uint8Array(256);
  '()<>[]{}/%'.split('').forEach(c => { DELIM[c.charCodeAt(0)] = 1; });
  const RE_NUMERO = /^[+-]?(\d+\.?\d*|\.\d+)$/;

  function esa(c) {
    if (c >= 48 && c <= 57) return c - 48;
    if (c >= 65 && c <= 70) return c - 55;
    if (c >= 97 && c <= 102) return c - 87;
    return -1;
  }
  function latin(b, da, a) {
    let s = '';
    for (let i = da; i < a; i++) s += String.fromCharCode(b[i]);
    return s;
  }
  function testoLatin(b) {
    let s = '';
    for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, Math.min(b.length, i + 8192)));
    return s;
  }
  const nome = x => (x instanceof Nome ? x.n : null);

  // Analizzatore lessicale comune a file, CMap e flussi di contenuto.
  class Lex {
    constructor(b, pos, fine) { this.b = b; this.p = pos || 0; this.fine = fine == null ? b.length : fine; }
    spazi() {
      const b = this.b, e = this.fine; let p = this.p;
      while (p < e) {
        const c = b[p];
        if (c === 37) { while (p < e && b[p] !== 10 && b[p] !== 13) p++; } else if (SPAZIO[c]) p++; else break;
      }
      this.p = p;
    }
    tok() {
      const b = this.b, e = this.fine;
      for (;;) {
        this.spazi();
        if (this.p >= e) return FINE;
        const c = b[this.p];
        if (c === 47) { // nome
          let p = this.p + 1, s = '';
          while (p < e && !SPAZIO[b[p]] && !DELIM[b[p]]) {
            if (b[p] === 35 && p + 2 < e && esa(b[p + 1]) >= 0 && esa(b[p + 2]) >= 0) { s += String.fromCharCode(esa(b[p + 1]) * 16 + esa(b[p + 2])); p += 3; } else s += String.fromCharCode(b[p++]);
          }
          this.p = p; return new Nome(s);
        }
        if (c === 40) return this.letterale();
        if (c === 60) { if (b[this.p + 1] === 60) { this.p += 2; return D_APRE; } return this.esadecimale(); }
        if (c === 62) { if (b[this.p + 1] === 62) { this.p += 2; return D_CHIUDE; } this.p++; continue; }
        if (c === 91) { this.p++; return A_APRE; }
        if (c === 93) { this.p++; return A_CHIUDE; }
        if (c === 123 || c === 125 || c === 41) { this.p++; continue; }
        let p = this.p;
        while (p < e && !SPAZIO[b[p]] && !DELIM[b[p]]) p++;
        const s = latin(b, this.p, p); this.p = p;
        if (RE_NUMERO.test(s)) return parseFloat(s);
        if (s === 'true') return true;
        if (s === 'false') return false;
        if (s === 'null') return null;
        return new Op(s);
      }
    }
    letterale() {
      const b = this.b, e = this.fine, out = [];
      let p = this.p + 1, liv = 1;
      while (p < e) {
        const c = b[p++];
        if (c === 92) { // barra rovescia
          if (p >= e) break;
          const d = b[p++];
          if (d === 110) out.push(10); else if (d === 114) out.push(13); else if (d === 116) out.push(9);
          else if (d === 98) out.push(8); else if (d === 102) out.push(12);
          else if (d === 13) { if (b[p] === 10) p++; } else if (d === 10) { /* a capo ignorato */ }
          else if (d >= 48 && d <= 55) {
            let v = d - 48;
            for (let k = 0; k < 2 && p < e && b[p] >= 48 && b[p] <= 55; k++) v = v * 8 + (b[p++] - 48);
            out.push(v & 255);
          } else out.push(d);
        } else if (c === 40) { liv++; out.push(c); } else if (c === 41) { if (--liv === 0) break; out.push(c); } else out.push(c);
      }
      this.p = p; return new Str(Uint8Array.from(out));
    }
    esadecimale() {
      const b = this.b, e = this.fine, out = [];
      let p = this.p + 1, alto = -1;
      while (p < e && b[p] !== 62) {
        const v = esa(b[p++]);
        if (v < 0) continue;
        if (alto < 0) alto = v; else { out.push(alto * 16 + v); alto = -1; }
      }
      if (alto >= 0) out.push(alto * 16);
      this.p = p + 1; return new Str(Uint8Array.from(out));
    }
  }

  // Legge un oggetto a partire dal token t (già letto). conRif: riconosce «N G R».
  function oggetto(lx, t, conRif, prof) {
    if (prof > LIMITI.profondita) throw errore('complesso', 'troppo-complesso');
    if (t === A_APRE) {
      const a = [];
      for (;;) { const u = lx.tok(); if (u === A_CHIUDE || u === FINE) break; a.push(oggetto(lx, u, conRif, prof + 1)); }
      return a;
    }
    if (t === D_APRE) {
      const d = Object.create(null);
      for (;;) {
        const k = lx.tok();
        if (k === D_CHIUDE || k === FINE) break;
        if (!(k instanceof Nome)) continue;
        const v = lx.tok();
        if (v === D_CHIUDE || v === FINE) { d[k.n] = null; break; }
        d[k.n] = oggetto(lx, v, conRif, prof + 1);
      }
      return d;
    }
    if (conRif && typeof t === 'number' && Number.isInteger(t) && t >= 0) {
      const salva = lx.p, g = lx.tok();
      if (typeof g === 'number' && Number.isInteger(g)) {
        const r = lx.tok();
        if (r instanceof Op && r.v === 'R') return new Rif(t, g);
      }
      lx.p = salva;
    }
    return t;
  }

  // ───────────────────────── decompressione ─────────────────────────
  async function decomprimi(dati, formato, budget) {
    if (typeof DecompressionStream !== 'function') throw new CedPdfErrore('Questo browser è troppo vecchio per leggere i PDF: aggiorna iPadOS e Safari, poi riprova.', 'non-supportato');
    const ds = new DecompressionStream(formato);
    const w = ds.writable.getWriter();
    w.write(dati).catch(() => {});
    w.close().catch(() => {});
    const r = ds.readable.getReader();
    const pezzi = []; let tot = 0, guasto = false;
    try {
      for (;;) {
        const { done, value } = await r.read();
        if (done) break;
        tot += value.length;
        if (tot > budget.resto) { r.cancel().catch(() => {}); throw errore('complesso', 'troppo-complesso'); }
        pezzi.push(value);
      }
    } catch (e) {
      if (e instanceof CedPdfErrore) throw e;
      guasto = true; // flusso troncato o somma di controllo errata: si tiene quanto letto
    }
    budget.resto -= tot;
    const out = new Uint8Array(tot); let p = 0;
    for (const x of pezzi) { out.set(x, p); p += x.length; }
    return { out, guasto };
  }
  async function inflate(dati, budget) {
    let r = null;
    try { r = await decomprimi(dati, 'deflate', budget); } catch (e) { if (!(e instanceof CedPdfErrore) || e.codice === 'troppo-complesso' || e.codice === 'non-supportato') throw e; }
    if (r && r.out.length) return r.out;
    // senza intestazione zlib: si prova il formato «grezzo»
    if (dati.length > 2) {
      try { const g = await decomprimi(dati.subarray(2), 'deflate-raw', budget); if (g.out.length) return g.out; } catch (e) { if (e instanceof CedPdfErrore && e.codice === 'troppo-complesso') throw e; }
    }
    return r ? r.out : new Uint8Array(0);
  }
  function predittore(dati, parm) {
    const pred = parm && parm.Predictor ? parm.Predictor : 1;
    if (pred < 10) return dati;
    const col = (parm.Columns || 1) * (parm.Colors || 1) * ((parm.BitsPerComponent || 8) / 8);
    const bpp = Math.max(1, Math.round((parm.Colors || 1) * (parm.BitsPerComponent || 8) / 8));
    const righe = Math.floor(dati.length / (col + 1));
    const out = new Uint8Array(righe * col);
    let prima = new Uint8Array(col);
    for (let r = 0; r < righe; r++) {
      const tipo = dati[r * (col + 1)], riga = out.subarray(r * col, (r + 1) * col);
      for (let i = 0; i < col; i++) {
        const x = dati[r * (col + 1) + 1 + i], a = i >= bpp ? riga[i - bpp] : 0, b = prima[i], c = i >= bpp ? prima[i - bpp] : 0;
        let v;
        if (tipo === 1) v = x + a; else if (tipo === 2) v = x + b; else if (tipo === 3) v = x + ((a + b) >> 1);
        else if (tipo === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); } else v = x;
        riga[i] = v & 255;
      }
      prima = riga;
    }
    return out;
  }

  // ───────────────────────── documento ─────────────────────────
  class Documento {
    constructor(b) {
      this.b = b;
      this.xref = new Map();        // num → { o: posizione } | { flusso: num, i: indice }
      this.cache = new Map();
      this.inCorso = new Set();
      this.trailer = null;
      this.budget = { resto: LIMITI.flussi };
      this.ops = 0;
      this._testo = null;
      this._scansione = null;
      this.fontCache = new Map();
    }
    get testo() { if (this._testo === null) this._testo = testoLatin(this.b); return this._testo; }

    async apri() {
      let ok = false;
      try { ok = await this.leggiXref(); } catch (e) { if (e instanceof CedPdfErrore && e.codice !== 'danneggiato') throw e; ok = false; }
      if (!ok || !this.trailer || !this.trailer.Root) await this.ricostruisci();
      if (this.trailer && this.trailer.Encrypt) throw errore('protetto', 'protetto');
    }

    async leggiXref() {
      const t = this.testo, i = t.lastIndexOf('startxref');
      if (i < 0) return false;
      const m = /startxref\s+(\d+)/.exec(t.slice(i, i + 40));
      if (!m) return false;
      let pos = parseInt(m[1], 10);
      const visti = new Set();
      let n = 0;
      while (pos != null && pos >= 0 && pos < this.b.length && !visti.has(pos)) {
        if (++n > LIMITI.prev) break;
        visti.add(pos);
        const tr = await this.sezioneXref(pos);
        if (!tr) return n > 1 && !!this.trailer;
        if (!this.trailer) this.trailer = tr;
        else { for (const k of ['Root', 'Encrypt', 'Info']) if (!this.trailer[k] && tr[k]) this.trailer[k] = tr[k]; }
        if (typeof tr.XRefStm === 'number' && !visti.has(tr.XRefStm)) { visti.add(tr.XRefStm); await this.sezioneXref(tr.XRefStm); }
        pos = typeof tr.Prev === 'number' ? tr.Prev : null;
      }
      return !!(this.trailer && this.trailer.Root);
    }

    async sezioneXref(pos) {
      const lx = new Lex(this.b, pos);
      const t = lx.tok();
      if (t instanceof Op && t.v === 'xref') {
        for (;;) {
          const a = lx.tok();
          if (a instanceof Op && a.v === 'trailer') { const d = oggetto(lx, lx.tok(), true, 0); return (d && typeof d === 'object' && !Array.isArray(d)) ? d : null; }
          const c = lx.tok();
          if (typeof a !== 'number' || typeof c !== 'number' || c < 0 || c > LIMITI.oggetti) return null;
          for (let k = 0; k < c; k++) {
            const o = lx.tok(), g = lx.tok(), f = lx.tok();
            if (typeof o !== 'number' || typeof g !== 'number' || !(f instanceof Op)) return null;
            const num = a + k;
            if (!this.xref.has(num)) this.xref.set(num, f.v === 'n' ? { o } : null);
          }
        }
      }
      if (typeof t === 'number') { // flusso xref (PDF 1.5+)
        const g = lx.tok(), ob = lx.tok();
        if (typeof g !== 'number' || !(ob instanceof Op) || ob.v !== 'obj') return null;
        const f = await this.leggiCorpo(lx, -1);
        if (!(f instanceof Flusso) || nome(f.diz.Type) !== 'XRef') return null;
        const d = f.diz, W = d.W;
        if (!Array.isArray(W) || W.length < 3) return null;
        const dati = await this.datiFlusso(f);
        const idx = Array.isArray(d.Index) ? d.Index : [0, d.Size || 0];
        const larg = W[0] + W[1] + W[2];
        let p = 0;
        for (let s = 0; s + 1 < idx.length; s += 2) {
          if (idx[s + 1] > LIMITI.oggetti) return null;
          for (let k = 0; k < idx[s + 1] && p + larg <= dati.length; k++) {
            const campo = (w) => { let v = 0; for (let j = 0; j < w; j++) v = v * 256 + dati[p++]; return v; };
            const tipo = W[0] ? campo(W[0]) : 1, f2 = campo(W[1]), f3 = campo(W[2]);
            const num = idx[s] + k;
            if (this.xref.has(num)) continue;
            if (tipo === 1) this.xref.set(num, { o: f2 }); else if (tipo === 2) this.xref.set(num, { flusso: f2, i: f3 }); else this.xref.set(num, null);
          }
        }
        return d;
      }
      return null;
    }

    // Ricostruzione senza xref: cerca «N G obj» in tutto il file.
    scansione() {
      if (this._scansione) return this._scansione;
      const m = new Map(), re = /(\d+)\s+(\d+)\s+obj\b/g, t = this.testo;
      let r, n = 0;
      while ((r = re.exec(t))) { if (++n > LIMITI.oggetti) break; m.set(parseInt(r[1], 10), r.index); }
      this._scansione = m;
      return m;
    }
    async ricostruisci() {
      const sc = this.scansione();
      if (!sc.size) throw errore('danneggiato', 'danneggiato');
      this.xref = new Map();
      for (const [num, o] of sc) this.xref.set(num, { o });
      this.cache.clear();
      // trailer: l'ultimo che contiene /Root
      const t = this.testo, re = /trailer/g;
      let r, tr = null;
      while ((r = re.exec(t))) {
        try { const lx = new Lex(this.b, r.index + 7); const d = oggetto(lx, lx.tok(), true, 0); if (d && d.Root) tr = d; } catch (e) { /* ignora */ }
      }
      if (!tr) {
        for (const num of sc.keys()) {
          let o = null;
          try { o = await this.ogg(num); } catch (e) { continue; }
          const d = o instanceof Flusso ? o.diz : o;
          if (d && typeof d === 'object' && nome(d.Type) === 'Catalog') { tr = { Root: new Rif(num, 0) }; break; }
          if (o instanceof Flusso && nome(o.diz.Type) === 'XRef' && o.diz.Root) { tr = o.diz; if (o.diz.Encrypt) break; }
        }
      }
      if (/\/Encrypt\b/.test(t) && (!tr || !tr.Encrypt)) {
        // file cifrato con trailer illeggibile
        const lx = /trailer[\s\S]{0,400}?\/Encrypt/.exec(t);
        if (lx) throw errore('protetto', 'protetto');
      }
      if (!tr) throw errore('danneggiato', 'danneggiato');
      this.trailer = tr;
    }

    async leggiCorpo(lx, num) {
      const o = oggetto(lx, lx.tok(), true, 0);
      const salva = lx.p, t = lx.tok();
      if (!(t instanceof Op && t.v === 'stream') || !o || typeof o !== 'object' || Array.isArray(o)) { lx.p = salva; return o; }
      let p = lx.p;
      if (this.b[p] === 13) p++;
      if (this.b[p] === 10) p++;
      let lung = o.Length;
      if (lung instanceof Rif) lung = (lung.num !== num) ? await this.ogg(lung.num) : null;
      let fine = -1;
      if (typeof lung === 'number' && lung >= 0 && p + lung <= this.b.length) {
        const dopo = latin(this.b, p + lung, Math.min(this.b.length, p + lung + 20));
        if (/^\s*endstream/.test(dopo)) fine = p + lung;
      }
      if (fine < 0) {
        const k = this.testo.indexOf('endstream', p);
        if (k < 0) throw errore('danneggiato', 'danneggiato');
        fine = k;
        while (fine > p && (this.b[fine - 1] === 10 || this.b[fine - 1] === 13)) fine--;
      }
      return new Flusso(o, this.b.subarray(p, fine));
    }

    async ogg(num) {
      if (this.cache.has(num)) return this.cache.get(num);
      if (this.inCorso.has(num)) return null;
      const voce = this.xref.get(num);
      if (!voce) return null;
      this.inCorso.add(num);
      let v = null;
      try {
        if (voce.flusso != null) v = await this.daFlussoOggetti(voce.flusso, num);
        else {
          v = await this.oggA(voce.o, num);
          if (v === undefined) {
            const alt = this.scansione().get(num);
            v = (alt != null && alt !== voce.o) ? await this.oggA(alt, num) : undefined;
          }
          if (v === undefined) v = null;
        }
      } finally { this.inCorso.delete(num); }
      this.cache.set(num, v);
      return v;
    }
    async oggA(pos, num) {
      if (pos < 0 || pos >= this.b.length) return undefined;
      const lx = new Lex(this.b, pos);
      const a = lx.tok(), g = lx.tok(), o = lx.tok();
      if (a !== num || typeof g !== 'number' || !(o instanceof Op) || o.v !== 'obj') return undefined;
      return this.leggiCorpo(lx, num);
    }
    async daFlussoOggetti(numFlusso, num) {
      const f = await this.ogg(numFlusso);
      if (!(f instanceof Flusso)) return null;
      if (!f.indiceOggetti) {
        const dati = await this.datiFlusso(f);
        const n = Math.min(f.diz.N || 0, LIMITI.oggetti), primo = f.diz.First || 0;
        const lx = new Lex(dati, 0), mappa = new Map();
        for (let k = 0; k < n; k++) { const a = lx.tok(), b = lx.tok(); if (typeof a !== 'number' || typeof b !== 'number') break; mappa.set(a, primo + b); }
        f.indiceOggetti = { dati, mappa };
      }
      const pos = f.indiceOggetti.mappa.get(num);
      if (pos == null) return null;
      const lx = new Lex(f.indiceOggetti.dati, pos);
      return oggetto(lx, lx.tok(), true, 0);
    }
    async ris(x) {
      for (let k = 0; k < 32 && x instanceof Rif; k++) x = await this.ogg(x.num);
      return x instanceof Rif ? null : x;
    }
    async datiFlusso(f) {
      if (f.decodificati) return f.decodificati;
      let filtri = await this.ris(f.diz.Filter), parm = await this.ris(f.diz.DecodeParms);
      if (!Array.isArray(filtri)) filtri = filtri ? [filtri] : [];
      if (!Array.isArray(parm)) parm = [parm];
      let d = f.grezzi;
      for (let i = 0; i < filtri.length; i++) {
        const fl = nome(await this.ris(filtri[i]));
        const pm = await this.ris(parm[i]);
        if (fl === 'FlateDecode' || fl === 'Fl') d = predittore(await inflate(d, this.budget), pm);
        else if (fl === 'ASCIIHexDecode' || fl === 'AHx') d = new Lex(Uint8Array.from([60, ...d, 62]), 0).esadecimale().b;
        else throw errore('filtro', 'non-supportato');
      }
      f.decodificati = d;
      return d;
    }
  }

  // ───────────────────────── font e ToUnicode ─────────────────────────
  const NOMI_GLIFI = {
    space: ' ', period: '.', comma: ',', colon: ':', semicolon: ';', hyphen: '-', minus: '-', slash: '/', quotesingle: "'", quoteright: "'",
    parenleft: '(', parenright: ')', percent: '%', plus: '+', equal: '=', underscore: '_', numbersign: '#', ampersand: '&',
    zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
    agrave: 'à', egrave: 'è', eacute: 'é', igrave: 'ì', ograve: 'ò', ugrave: 'ù', Agrave: 'À', Egrave: 'È', Eacute: 'É', degree: '°', ordmasculine: 'º', Euro: '€'
  };
  function utf16(b) {
    let s = '';
    for (let i = 0; i + 1 < b.length; i += 2) s += String.fromCharCode(b[i] * 256 + b[i + 1]);
    if (b.length === 1) s = String.fromCharCode(b[0]);
    return s;
  }
  function codice(b) { let v = 0; for (let i = 0; i < b.length; i++) v = v * 256 + b[i]; return v; }

  function leggiCMap(dati) {
    const lx = new Lex(dati, 0), mappa = new Map();
    let lungCodice = 0, tot = 0, t;
    const tieni = (c, s) => { if (++tot > LIMITI.mappaUnicode) throw errore('complesso', 'troppo-complesso'); mappa.set(c, s); };
    while ((t = lx.tok()) !== FINE) {
      if (!(t instanceof Op)) continue;
      if (t.v === 'begincodespacerange') {
        const a = lx.tok(); lx.tok();
        if (a instanceof Str && !lungCodice) lungCodice = a.b.length;
      } else if (t.v === 'beginbfchar') {
        for (;;) {
          const a = lx.tok(); if (a === FINE || (a instanceof Op)) break;
          const b = lx.tok();
          if (a instanceof Str && b instanceof Str) tieni(codice(a.b), utf16(b.b));
          else if (a instanceof Str && b instanceof Nome) tieni(codice(a.b), NOMI_GLIFI[b.n] || (b.n.length === 1 ? b.n : ''));
        }
      } else if (t.v === 'beginbfrange') {
        for (;;) {
          const a = lx.tok(); if (a === FINE || (a instanceof Op)) break;
          const b = lx.tok(), c0 = lx.tok();
          const c = c0 === A_APRE ? oggetto(lx, c0, false, 0) : c0;
          if (!(a instanceof Str) || !(b instanceof Str)) continue;
          const lo = codice(a.b), hi = codice(b.b);
          if (hi < lo || hi - lo > 65535) continue;
          if (Array.isArray(c)) { for (let k = 0; k <= hi - lo && k < c.length; k++) if (c[k] instanceof Str) tieni(lo + k, utf16(c[k].b)); }
          else if (c instanceof Str) {
            const base = Array.from(c.b);
            for (let k = 0; k <= hi - lo; k++) {
              const d = base.slice(); let v = d[d.length - 1] + k, j = d.length - 1;
              d[j] = v & 255; v >>= 8;
              while (v && --j >= 0) { v += d[j]; d[j] = v & 255; v >>= 8; }
              tieni(lo + k, utf16(d));
            }
          }
        }
      }
    }
    return { mappa, lungCodice };
  }

  async function caricaFont(doc, rif) {
    const chiave = rif instanceof Rif ? rif.num : rif;
    if (doc.fontCache.has(chiave)) return doc.fontCache.get(chiave);
    const f = await doc.ris(rif);
    const font = { due: false, mappa: null, larg: new Map(), dw: 500, primo: 0, widths: null, nonMappati: 0 };
    if (f && typeof f === 'object' && !Array.isArray(f)) {
      const tipo = nome(f.Subtype);
      if (tipo === 'Type0') {
        font.due = true;
        const disc = await doc.ris(f.DescendantFonts);
        const cid = Array.isArray(disc) ? await doc.ris(disc[0]) : null;
        if (cid && typeof cid === 'object') {
          if (typeof cid.DW === 'number') font.dw = cid.DW;
          const W = await doc.ris(cid.W);
          if (Array.isArray(W)) {
            for (let i = 0; i < W.length && font.larg.size < 70000;) {
              const a = W[i], b = await doc.ris(W[i + 1]);
              if (Array.isArray(b)) { for (let k = 0; k < b.length; k++) font.larg.set(a + k, b[k]); i += 2; }
              else { const w = W[i + 2]; if (typeof a === 'number' && typeof b === 'number' && b - a < 70000) for (let k = a; k <= b; k++) font.larg.set(k, w); i += 3; }
            }
          }
        }
      } else {
        font.primo = typeof f.FirstChar === 'number' ? f.FirstChar : 0;
        const w = await doc.ris(f.Widths);
        if (Array.isArray(w)) font.widths = w;
        const enc = await doc.ris(f.Encoding);
        const diff = enc && typeof enc === 'object' && Array.isArray(enc.Differences) ? enc.Differences : null;
        if (diff) {
          font.diff = new Map();
          let c = 0;
          for (const x of diff) { if (typeof x === 'number') c = x; else if (x instanceof Nome) { font.diff.set(c, NOMI_GLIFI[x.n] || (x.n.length === 1 ? x.n : '')); c++; } }
        }
      }
      const tu = await doc.ris(f.ToUnicode);
      if (tu instanceof Flusso) {
        const cm = leggiCMap(await doc.datiFlusso(tu));
        font.mappa = cm.mappa;
        if (!font.due && cm.lungCodice === 2) font.due = true;
      }
    }
    doc.fontCache.set(chiave, font);
    return font;
  }
  function larghezza(font, c) {
    if (font.due) { const w = font.larg.get(c); return w == null ? font.dw : w; }
    if (font.widths) { const w = font.widths[c - font.primo]; if (typeof w === 'number') return w; }
    return c === 32 ? 278 : 500;
  }
  function carattere(font, c) {
    if (font.mappa) { const s = font.mappa.get(c); if (s != null) return s; font.nonMappati++; return ''; }
    if (font.due) { font.nonMappati++; return ''; }
    if (font.diff && font.diff.has(c)) return font.diff.get(c);
    if (c >= 32 && c < 127) return String.fromCharCode(c);
    if (c >= 160) return String.fromCharCode(c);
    return '';
  }

  // ───────────────────────── interprete del contenuto ─────────────────────────
  const mul = (m, n) => [
    m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3],
    m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3],
    m[4] * n[0] + m[5] * n[2] + n[4], m[4] * n[1] + m[5] * n[3] + n[5]
  ];
  const ID = [1, 0, 0, 1, 0, 0];
  const matrice = a => (Array.isArray(a) && a.length === 6 && a.every(x => typeof x === 'number')) ? a : null;

  async function interpreta(doc, dati, risorse, ctm0, elementi, pila) {
    const lx = new Lex(dati, 0);
    let gs = { ctm: ctm0, font: null, fs: 0, tc: 0, tw: 0, th: 1, tl: 0, rise: 0 };
    const pilaGs = [];
    let tm = ID, tlm = ID;
    let ops = [];
    const fontRes = await doc.ris(risorse && risorse.Font);
    const xobjRes = await doc.ris(risorse && risorse.XObject);

    const mostra = (str, spazioPrima) => {
      const font = gs.font;
      if (!font || !(str instanceof Str)) return;
      const b = str.b, passo = font.due ? 2 : 1;
      let testo = '', inizio = null;
      for (let i = 0; i + passo <= b.length; i += passo) {
        const c = passo === 2 ? b[i] * 256 + b[i + 1] : b[i];
        if (inizio === null) inizio = mul([gs.fs * gs.th, 0, 0, gs.fs, 0, gs.rise], mul(tm, gs.ctm));
        testo += carattere(font, c);
        const tx = ((larghezza(font, c) / 1000) * gs.fs + gs.tc + (passo === 1 && c === 32 ? gs.tw : 0)) * gs.th;
        tm = mul([1, 0, 0, 1, tx, 0], tm);
      }
      if (inizio === null) return;
      const fine = mul(tm, gs.ctm);
      elementi.push({ x: inizio[4], y: inizio[5], s: (spazioPrima ? ' ' : '') + testo, x2: fine[4], h: Math.abs(Math.hypot(inizio[2], inizio[3])) || gs.fs });
    };
    const aggiungiTJ = (arr) => {
      const prima = elementi.length;
      let spazio = false;
      for (const x of arr) {
        if (typeof x === 'number') {
          tm = mul([1, 0, 0, 1, (-x / 1000) * gs.fs * gs.th, 0], tm);
          if (x <= -150) spazio = true;
        } else { mostra(x, spazio && elementi.length > prima); spazio = false; }
      }
      // un solo elemento per TJ
      if (elementi.length - prima > 1) {
        const pezzi = elementi.splice(prima);
        const e = pezzi[0];
        e.s = pezzi.map(p => p.s).join('');
        e.x2 = pezzi[pezzi.length - 1].x2;
        elementi.push(e);
      }
    };
    const aCapo = (tx, ty) => { tlm = mul([1, 0, 0, 1, tx, ty], tlm); tm = tlm; };

    for (;;) {
      const t = lx.tok();
      if (t === FINE) break;
      if (!(t instanceof Op)) {
        ops.push(t === A_APRE || t === D_APRE ? oggetto(lx, t, false, 0) : t);
        if (ops.length > 64) ops = ops.slice(-16);
        continue;
      }
      if (++doc.ops > LIMITI.operazioni) throw errore('complesso', 'troppo-complesso');
      const o = ops; ops = [];
      const n = i => (typeof o[i] === 'number' ? o[i] : 0);
      switch (t.v) {
        case 'q': if (pilaGs.length < 256) pilaGs.push(Object.assign({}, gs)); break;
        case 'Q': if (pilaGs.length) gs = pilaGs.pop(); break;
        case 'cm': { const m = matrice(o.slice(-6)); if (m) gs.ctm = mul(m, gs.ctm); break; }
        case 'BT': tm = ID; tlm = ID; break;
        case 'ET': break;
        case 'Tf': {
          const k = nome(o[0]);
          gs.fs = n(1);
          gs.font = (k && fontRes && fontRes[k]) ? await caricaFont(doc, fontRes[k]) : null;
          break;
        }
        case 'Tc': gs.tc = n(0); break;
        case 'Tw': gs.tw = n(0); break;
        case 'Tz': gs.th = n(0) / 100; break;
        case 'TL': gs.tl = n(0); break;
        case 'Ts': gs.rise = n(0); break;
        case 'Tm': { const m = matrice(o.slice(-6)); if (m) { tm = m; tlm = m; } break; }
        case 'Td': aCapo(n(0), n(1)); break;
        case 'TD': gs.tl = -n(1); aCapo(n(0), n(1)); break;
        case 'T*': aCapo(0, -gs.tl); break;
        case 'Tj': mostra(o[0], false); break;
        case "'": aCapo(0, -gs.tl); mostra(o[0], false); break;
        case '"': gs.tw = n(0); gs.tc = n(1); aCapo(0, -gs.tl); mostra(o[2], false); break;
        case 'TJ': if (Array.isArray(o[0])) aggiungiTJ(o[0]); break;
        case 'BI': { // immagine in linea: si salta fino a EI
          const b = dati; let p = lx.p;
          for (;;) {
            const u = lx.tok();
            if (u === FINE) break;
            if (u instanceof Op && u.v === 'ID') { p = lx.p + 1; break; }
          }
          while (p + 2 < b.length && !(SPAZIO[b[p]] && b[p + 1] === 69 && b[p + 2] === 73 && (p + 3 >= b.length || SPAZIO[b[p + 3]] || DELIM[b[p + 3]]))) p++;
          lx.p = p + 3;
          break;
        }
        case 'Do': {
          const k = nome(o[0]);
          if (!k || !xobjRes || !xobjRes[k] || pila.length >= LIMITI.formAnnidati) break;
          const rif = xobjRes[k];
          const idf = rif instanceof Rif ? rif.num : -1;
          if (idf >= 0 && pila.includes(idf)) break;
          const x = await doc.ris(rif);
          if (!(x instanceof Flusso) || nome(x.diz.Subtype) !== 'Form') break;
          const m = matrice(await doc.ris(x.diz.Matrix)) || ID;
          const ris = (await doc.ris(x.diz.Resources)) || risorse;
          const d = await doc.datiFlusso(x);
          await interpreta(doc, d, ris, mul(m, gs.ctm), elementi, pila.concat([idf]));
          break;
        }
        default: break;
      }
    }
  }

  // ───────────────────────── righe ─────────────────────────
  function costruisciRighe(elementi, numPagina) {
    const el = elementi.filter(e => e.s.trim() !== '').map(e => Object.assign({}, e, { s: e.s.replace(/\s+/g, ' ') }));
    el.sort((a, b) => b.y - a.y || a.x - b.x);
    const righe = [];
    for (const e of el) {
      const r = righe.length ? righe[righe.length - 1] : null;
      const tol = Math.max(1.5, 0.3 * Math.min(e.h || 8, r ? r.h : 99));
      if (r && Math.abs(r.y - e.y) <= tol) { r.el.push(e); r.h = Math.max(r.h, e.h); } else righe.push({ y: e.y, h: e.h || 8, el: [e] });
    }
    return righe.map(r => {
      r.el.sort((a, b) => a.x - b.x);
      const celle = [];
      for (const e of r.el) {
        const c = celle[celle.length - 1];
        const gap = c ? e.x - c.x2 : 99;
        if (c && gap < 0.2 * r.h) { c.s += (gap > 0.1 * r.h && !/ $/.test(c.s) ? ' ' : '') + e.s; c.x2 = Math.max(c.x2, e.x2); }
        else celle.push({ x: e.x, x2: e.x2, s: e.s, h: e.h });
      }
      for (const c of celle) c.s = c.s.trim();
      return { pagina: numPagina, y: r.y, h: r.h, testo: celle.map(c => c.s).join(' '), celle };
    });
  }

  // ───────────────────────── cedPdfTesto ─────────────────────────
  async function cedPdfTesto(buffer) {
    let b;
    if (buffer instanceof Uint8Array) b = buffer;
    else if (buffer instanceof ArrayBuffer || (buffer && typeof buffer.byteLength === 'number' && typeof buffer.slice === 'function')) b = new Uint8Array(buffer);
    else throw errore('nonPdf', 'non-pdf');
    if (b.length > LIMITI.file) throw errore('grande', 'troppo-grande');
    const testa = latin(b, 0, Math.min(1024, b.length));
    if (testa.indexOf('%PDF-') < 0) throw errore('nonPdf', 'non-pdf');
    const doc = new Documento(b);
    try {
      await doc.apri();
      const pagine = await raccogliPagine(doc);
      if (!pagine.length) throw errore('danneggiato', 'danneggiato');
      const out = [];
      for (let i = 0; i < pagine.length; i++) {
        const p = pagine[i];
        const elementi = [];
        let cont = await doc.ris(p.diz.Contents);
        if (!Array.isArray(cont)) cont = cont ? [cont] : [];
        const parti = [];
        for (const c of cont) {
          const f = await doc.ris(c);
          if (f instanceof Flusso) parti.push(await doc.datiFlusso(f));
        }
        let tot = 0; for (const x of parti) tot += x.length + 1;
        const dati = new Uint8Array(tot); let k = 0;
        for (const x of parti) { dati.set(x, k); k += x.length; dati[k++] = 10; }
        await interpreta(doc, dati, p.risorse || {}, ID, elementi, []);
        const mb = p.mediaBox || [0, 0, 595.28, 841.89];
        out.push({ numero: i + 1, larghezza: mb[2] - mb[0], altezza: mb[3] - mb[1], elementi, righe: costruisciRighe(elementi, i + 1) });
      }
      const caratteri = out.reduce((s, p) => s + p.elementi.reduce((a, e) => a + e.s.replace(/\s/g, '').length, 0), 0);
      // file troncato: manca «%%EOF» in fondo
      const incompleto = latin(b, Math.max(0, b.length - 2048), b.length).indexOf('%%EOF') < 0;
      if (caratteri < 10) throw incompleto ? errore('danneggiato', 'danneggiato') : errore('senzaTesto', 'senza-testo');
      return { pagine: out, incompleto };
    } catch (e) {
      if (e instanceof CedPdfErrore) throw e;
      if (e instanceof RangeError) throw errore('complesso', 'troppo-complesso');
      throw errore('danneggiato', 'danneggiato');
    }
  }

  async function raccogliPagine(doc) {
    const root = await doc.ris(doc.trailer.Root);
    if (!root || typeof root !== 'object') throw errore('danneggiato', 'danneggiato');
    const radice = root.Pages;
    const pagine = [], visti = new Set();
    let nodi = 0;
    const visita = async (rif, risorse, mediaBox, prof) => {
      if (++nodi > LIMITI.nodiPagine || prof > 32) throw errore('complesso', 'troppo-complesso');
      if (rif instanceof Rif) { if (visti.has(rif.num)) return; visti.add(rif.num); }
      const n = await doc.ris(rif);
      if (!n || typeof n !== 'object' || Array.isArray(n) || n instanceof Flusso) return;
      const ris = n.Resources ? await doc.ris(n.Resources) : risorse;
      const mb = matriceBox(await doc.ris(n.MediaBox)) || mediaBox;
      const figli = await doc.ris(n.Kids);
      if (nome(n.Type) === 'Pages' || Array.isArray(figli)) {
        if (typeof n.Count === 'number' && prof === 0 && n.Count > LIMITI.pagine) throw errore('pagine', 'troppe-pagine');
        if (Array.isArray(figli)) for (const f of figli) await visita(f, ris, mb, prof + 1);
      } else {
        pagine.push({ diz: n, risorse: ris, mediaBox: mb });
        if (pagine.length > LIMITI.pagine) throw errore('pagine', 'troppe-pagine');
      }
    };
    await visita(radice, null, null, 0);
    return pagine;
  }
  function matriceBox(a) { return Array.isArray(a) && a.length === 4 && a.every(x => typeof x === 'number') ? a : null; }

  // ───────────────────────── cedPdfLeggi ─────────────────────────
  const MESI = ['GENNAIO', 'FEBBRAIO', 'MARZO', 'APRILE', 'MAGGIO', 'GIUGNO', 'LUGLIO', 'AGOSTO', 'SETTEMBRE', 'OTTOBRE', 'NOVEMBRE', 'DICEMBRE'];
  const RE_IMPORTO = /^[-+]?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}-?$/;
  const RE_CODICE = /^[A-Z0-9]{2,5}(?:\/[A-Z0-9]{2,5})?$/;
  function numero(s) {
    if (s == null) return null;
    s = String(s).trim();
    let neg = false;
    if (/-$/.test(s)) { neg = true; s = s.slice(0, -1); }
    if (/^-/.test(s)) { neg = true; s = s.slice(1); }
    s = s.replace(/^\+/, '').replace(/\./g, '').replace(',', '.');
    const v = parseFloat(s);
    if (!isFinite(v)) return null;
    return neg ? -v : v;
  }
  const chiave = s => s.toUpperCase().replace(/\s+/g, '');
  const cent = v => Math.round(v * 100);
  const arrot = v => Math.round(v * 100) / 100;
  function dopoEtichetta(K, re) { const m = re.exec(K); return m ? numero(m[1]) : null; }
  const RE_K_IMP = '([-+]?(?:\\d{1,3}(?:\\.\\d{3})+|\\d+),\\d{2,3})';

  function normalizzaRighe(x) {
    if (!x) return [];
    if (Array.isArray(x.pagine)) x = x.pagine;
    if (Array.isArray(x) && x.length && Array.isArray(x[0].righe)) return x.reduce((a, p) => a.concat(p.righe.map(r => Object.assign({ pagina: p.numero }, r, { _larghezza: p.larghezza }))), []);
    if (Array.isArray(x)) return x;
    return [];
  }

  function scadenza(testo) {
    const m = /(?:SCAD\.?\s*)?(\d{1,2})\s*\/\s*(\d{4})/i.exec(testo);
    if (!m) return null;
    const mese = parseInt(m[1], 10);
    if (mese < 1 || mese > 12) return null;
    return m[2] + '-' + String(mese).padStart(2, '0');
  }

  function classificaCompetenza(cod, descr) {
    const K = chiave(descr);
    if (/STIPENDIOTABELLARE|^STIPENDIO$/.test(K)) return 'stipendioTabellare';
    if (/^I\.?I\.?S\.?(CONGL|$)|INDENNITA'?INTEGRATIVASPECIALE|IND\.?INTEGR/.test(K)) return 'iis';
    if (/VACANZACONTR|^I\.?V\.?C\.?$/.test(K)) return 'ivc';
    if (/^IND(ENNITA'?)?\.?PENS(IONABILE)?\.?(MENS)?/.test(K)) return 'indPensionabile';
    if (/ASSEGNOFUNZ|ASS\.FUNZ/.test(K)) return 'assegnoFunzionale';
    return null;
  }
  function tipoAltraCompetenza(descr) {
    const K = chiave(descr);
    if (/STRAORD/.test(K)) return 'straordinario';
    if (/TREDICES|13\^?MENS/.test(K)) return 'tredicesima';
    if (/ASS(EGNO|\.)?PERS|ADPERSONAM|ASS\.?AD\.?PERS/.test(K)) return 'assegnoPersonale';
    if (/ARRETR/.test(K)) return 'arretrati';
    if (/^IND|INDENN|COMPENSO|PREMIO|FESI|FUA/.test(K)) return 'indennita';
    return 'altro';
  }
  function classificaPrevidenziale(descr) {
    const K = chiave(descr);
    const magg = /^MAGG/.test(K);
    if (/CREDITO/.test(K)) return magg ? 'maggFondoCredito' : 'fondoCredito';
    if (/FONDOPREV/.test(K)) return magg ? 'maggFondoPrevidenza' : 'fondoPrevidenza';
    if (/OPERA/.test(K)) return magg ? 'maggOperaPrevidenza' : 'operaPrevidenza';
    if (/F\.?POL|PENS|INPDAP|INPS|CPS|CTPS/.test(K)) return magg ? 'maggPensione' : 'pensione';
    if (/BUONUSC|TFS|TFR|ENPAS/.test(K)) return magg ? 'maggBuonuscita' : 'buonuscita';
    return magg ? 'maggAltro' : 'altro';
  }
  function classificaRitenuta(cod, descr) {
    const K = chiave(descr), C = (cod || '').toUpperCase();
    if (/RISC/.test(K)) {
      if (/BUONUSC|TFS|INDEN/.test(K)) return { tipo: 'riscatto', descr: 'Riscatto buonuscita' };
      if (/PENS|RICONGIUNZ/.test(K)) return { tipo: 'riscatto', descr: 'Riscatto ai fini della pensione' };
      if (/LAUREA|STUDI/.test(K)) return { tipo: 'riscatto', descr: 'Riscatto laurea' };
      return { tipo: 'riscatto', descr: 'Riscatto' };
    }
    if (/RICONGIUNZ/.test(K)) return { tipo: 'riscatto', descr: 'Ricongiunzione' };
    if (/CESS.*QUINTO|QUINTO/.test(K)) return { tipo: 'prestito', descr: 'Cessione del quinto' };
    if (/DELEGA/.test(K)) return { tipo: 'prestito', descr: 'Delegazione di pagamento' };
    if (/PRESTITO|PREST\.|FINANZ|MUTUO|PICC\.?PREST|CESSIONE/.test(K)) return { tipo: 'prestito', descr: 'Prestito' };
    if (/SINDAC/.test(K) || /\/SN/.test(C)) return { tipo: 'sindacale', descr: 'Ritenuta sindacale' };
    if (/RECUP|REC\.|RIPETIZ|INDEBIT/.test(K)) return { tipo: 'recupero', descr: 'Recupero somme' };
    if (/PIGNOR/.test(K)) return { tipo: 'altro', descr: 'Pignoramento' };
    if (/ASSICUR|POLIZZA/.test(K)) return { tipo: 'altro', descr: 'Assicurazione' };
    if (/MENSA|VITTO/.test(K)) return { tipo: 'altro', descr: 'Mensa' };
    if (/ASSOC|CIRCOLO|QUOTA|CONTRIB/.test(K)) return { tipo: 'altro', descr: 'Quota associativa' };
    return { tipo: 'altro', descr: 'Altra ritenuta' };
  }
  function classificaConguaglio(descr) {
    const K = chiave(descr);
    if (/ADD.*REG/.test(K)) return { addizionale: 'regionale' };
    if (/ADD.*COM/.test(K)) return { addizionale: /ACCONTO/.test(K) ? 'comunale acconto' : 'comunale saldo' };
    if (/730/.test(K)) return { descr: 'Conguaglio 730' };
    if (/TRATT.*INTEGR|BONUS|CUNEO/.test(K)) return { descr: 'Trattamento integrativo o bonus' };
    if (/IRPEF/.test(K)) return { descr: 'Conguaglio IRPEF' };
    if (/PREVID|INPDAP|INPS/.test(K)) return { descr: 'Conguaglio previdenziale' };
    return { descr: 'Altro conguaglio' };
  }

  function cedPdfLeggi(ingresso) {
    const righe = normalizzaRighe(ingresso);
    const d = {
      rata: null, tredicesima: false, inquadramento: null, qualifica: null, parametro: null, tipoLiquidazione: null,
      stipendioTabellare: null, iis: null, stipendio: null, ivc: null, indPensionabile: null,
      assegnoFunzionale: null, altreCompetenze: [], lordo: null,
      previdenziali: [], totPrevidenziali: null,
      imponibileIrpef: null, irpefLorda: null, detrazioni: null,
      detrazioniDettaglio: { lavoratore: null, figli: null, altri: null, totale: null },
      irpefNetta: null, aliquotaMassima: null, aliquotaMedia: null,
      progressivi: { imponibileAC: null, irpefAC: null, imponibileAP: null, irpefAP: null },
      fiscaliAltre: [],
      altreRitenute: [], totAltreRitenute: null,
      addizionali: [], totAddizionali: null, altriConguagli: [], totConguagli: null,
      riepilogo: { stipendio: null, altriAssegni: null, previdenziali: null, fiscali: null, altreRitenute: null, conguagli: null, altre: [] },
      totaleRitenute: null, totaleCompetenze: null, netto: null, quintoCedibile: null,
      avvisi: []
    };
    let zona = 'testa', sotto = null, gruppo = null;
    let colonne = null, paginaColonne = -1, xDescr = null;
    let ultimaRit = null;
    const testoDetrazioni = [];
    let testoProgressivi = '';

    const colonnaDi = (cella, r) => {
      if (colonne && paginaColonne === r.pagina) return Math.abs(cella.x2 - colonne.rit) < Math.abs(cella.x2 - colonne.comp) ? 'R' : 'C';
      const L = r._larghezza || 595;
      return cella.x2 > L * 0.9 ? 'C' : 'R';
    };

    for (const r of righe) {
      const celle = r.celle && r.celle.length ? r.celle : [{ x: 0, x2: 0, s: r.testo || '' }];
      const testo = celle.map(c => c.s).join(' ');
      const K = chiave(testo);
      const importi = celle.filter(c => RE_IMPORTO.test(c.s));

      // intestazioni di colonna «Ritenute / Competenze»
      const cr = celle.find(c => chiave(c.s) === 'RITENUTE'), cc = celle.find(c => chiave(c.s) === 'COMPETENZE');
      if (cr && cc && cc.x > cr.x) {
        colonne = { rit: cr.x2, comp: cc.x2 }; paginaColonne = r.pagina;
        const cd = celle.find(c => chiave(c.s) === 'DESCRIZIONE');
        xDescr = cd ? cd.x : null;
        continue;
      }

      // etichette valide in qualunque punto
      if (/^RATA:?/.test(K)) {
        const m = /RATA:?\s*([A-Za-zÀ-ÿ']+)\s*(\d{4})/i.exec(testo);
        if (m && !d.rata) {
          const mese = MESI.indexOf(m[1].toUpperCase());
          if (mese >= 0) d.rata = m[2] + '-' + String(mese + 1).padStart(2, '0');
        }
        if (/TREDICES/.test(K)) d.tredicesima = true;
        continue;
      }
      if (/^INQUAD/.test(K)) {
        const m = /Inquad[a-z]*\.?\s*:\s*(.*?)\s*(?:Tipo\s*rapporto\s*:|Qualifica\s*:|$)/i.exec(testo);
        if (m && d.inquadramento == null) d.inquadramento = m[1].trim() || null;
        const q = /QUALIFICA:([A-Z0-9]+)/.exec(K);
        if (q && d.qualifica == null) d.qualifica = q[1];
        zona = 'posizione';
        continue;
      }
      if (/TIPOLIQUIDAZ/.test(K) || /^PARAMETRO:/.test(K)) {
        const m = /TIPOLIQUIDAZ[A-Z]*\.?:([A-Z0-9]+?)(?=PARAMETRO:|CASSA|$)/.exec(K);
        if (m && d.tipoLiquidazione == null) d.tipoLiquidazione = m[1];
        const p = /PARAMETRO:(\d+(?:,\d+)?)/.exec(K);
        if (p && d.parametro == null) d.parametro = numero(p[1]);
        continue;
      }
      if (/^DETTAGLIODETRAZIONI/.test(K)) { zona = 'detrazioni'; continue; }
      if (/^ESTREMIDIPAGAMENTO/.test(K)) { zona = 'pagamento'; continue; }
      if (/^DATIRIEPILOGATIVI/.test(K)) { zona = 'riepilogo'; sotto = null; continue; }
      if (/^DATIDIDETTAGLIO/.test(K)) { zona = 'dettaglio'; sotto = null; continue; }
      if (/^IMPORTIPROGRESSIVI/.test(K)) { zona = 'progressivi'; continue; }
      if (/^ANAGRAFICADELDIPENDENTE|^COGNOME:|^NOME:|^CODICEFISCALE|^DOMICILIO|^N°PARTITA|^NPARTITA|^COORD\.?IBAN|^PAGAMENTOTRAMITE|^UFFICIO/.test(K)) continue;

      if (/^TOTALENETTO:?/.test(K)) {
        const v = dopoEtichetta(K, new RegExp('^TOTALENETTO:?' + RE_K_IMP));
        if (v != null && d.netto == null) d.netto = v;
        continue;
      }
      if (/^QUINTOCEDIBILE:?/.test(K)) {
        const v = dopoEtichetta(K, new RegExp('^QUINTOCEDIBILE:?' + RE_K_IMP));
        if (v != null && d.quintoCedibile == null) d.quintoCedibile = v;
        continue;
      }
      if (/^TOTALE:/.test(K) && zona !== 'detrazioni') {
        for (const c of importi) {
          const col = colonnaDi(c, r), v = numero(c.s);
          if (col === 'R' && d.totaleRitenute == null) d.totaleRitenute = v;
          if (col === 'C' && d.totaleCompetenze == null) d.totaleCompetenze = v;
        }
        if (zona === 'dettaglio') zona = 'riepilogo';
        sotto = null; continue;
      }

      if (zona === 'detrazioni') { testoDetrazioni.push(K); continue; }
      if (zona === 'progressivi') { testoProgressivi += K; continue; }

      if (zona === 'riepilogo') {
        if (/^COMPETENZE/.test(K) && !importi.length) { sotto = 'competenze'; continue; }
        if (/^RITENUTE$/.test(K)) { sotto = 'ritenute'; continue; }
        if (/^CONGUAGLI/.test(K)) { sotto = 'conguagli'; continue; }
        if (!importi.length) continue;
        const v = numero(importi[importi.length - 1].s);
        const etich = celle.filter(c => !RE_IMPORTO.test(c.s)).map(c => c.s).join(' ').trim();
        const E = chiave(etich);
        const rp = d.riepilogo;
        if (E === 'STIPENDIO' && rp.stipendio == null) rp.stipendio = v;
        else if (E === 'ALTRIASSEGNI' && rp.altriAssegni == null) rp.altriAssegni = v;
        else if (E === 'PREVIDENZIALI' && rp.previdenziali == null) rp.previdenziali = v;
        else if (E === 'FISCALI' && rp.fiscali == null) rp.fiscali = v;
        else if (E === 'ALTRERITENUTE' && rp.altreRitenute == null) rp.altreRitenute = v;
        else if (E === 'TOTALE' && sotto === 'conguagli' && rp.conguagli == null) rp.conguagli = v;
        else if (!rp.altre.some(a => a.descr === etich)) rp.altre.push({ descr: etich, importo: v, colonna: colonnaDi(importi[importi.length - 1], r) });
        continue;
      }

      if (zona !== 'dettaglio') continue;

      // ── dettaglio ──
      if (/^RITENUTE$/.test(K)) { sotto = 'ritenute'; continue; }
      if (/^PREVIDENZIALI/.test(K) && !importi.length) { sotto = 'previdenziali'; continue; }
      if (/^FISCALI/.test(K) && !importi.length) { sotto = 'fiscali'; continue; }
      if (/^ALTRERITENUTE/.test(K) && !importi.length) { sotto = 'altre'; ultimaRit = null; continue; }
      if (/^CONGUAGLI/.test(K) && !importi.length) { sotto = 'conguagli'; ultimaRit = null; continue; }
      if (/^COMPETENZE/.test(K) && !importi.length) { sotto = 'competenze'; gruppo = null; continue; }

      if (sotto === 'competenze') {
        if (!importi.length) { gruppo = testo.trim(); continue; }
        let cod = null, resto = celle.filter(c => !RE_IMPORTO.test(c.s));
        if (resto.length && RE_CODICE.test(resto[0].s) && (xDescr == null || resto[0].x < xDescr - 2) && (resto.length > 1 || xDescr != null)) { cod = resto[0].s; resto = resto.slice(1); }
        const descr = resto.map(c => c.s).join(' ').trim();
        for (const c of importi) {
          const v = numero(c.s), col = colonnaDi(c, r);
          const imp = col === 'R' ? -v : v;
          const tipo = classificaCompetenza(cod, descr);
          if (tipo && d[tipo] == null && col === 'C') {
            d[tipo] = imp;
            if (tipo === 'assegnoFunzionale') d.assegnoFunzionaleDescr = descr;
            if (tipo === 'stipendioTabellare' && cod && d.qualifica == null) d.qualifica = cod;
          } else {
            const voce = { cod, descr, importo: imp, tipo: tipoAltraCompetenza(descr + ' ' + (gruppo || '')) };
            const ore = /(\d+(?:,\d+)?)\s*ORE\b|\bORE\s*(?:N\.?)?\s*(\d+(?:,\d+)?)/i.exec(descr);
            if (ore) voce.ore = numero(ore[1] || ore[2]);
            if (gruppo) voce.gruppo = gruppo;
            d.altreCompetenze.push(voce);
          }
        }
        continue;
      }

      if (sotto === 'previdenziali') {
        if (/^TOTALERITENUTEPREVIDENZIALI/.test(K)) { if (importi.length) d.totPrevidenziali = numero(importi[importi.length - 1].s); continue; }
        if (!importi.length) continue;
        const al = /(\d+(?:,\d+)?)\s*su\s*(\d+)/i.exec(testo);
        const cel = celle.filter(c => !RE_IMPORTO.test(c.s));
        let descr = cel.map(c => c.s).join(' ');
        if (al) descr = descr.replace(al[0], '');
        descr = descr.replace(/\s+/g, ' ').trim();
        const vals = importi.map(c => numero(c.s));
        d.previdenziali.push({
          voce: classificaPrevidenziale(descr), descr,
          imponibile: vals.length >= 2 ? vals[0] : null,
          aliquota: al ? numero(al[1]) : null,
          base: al ? parseInt(al[2], 10) : 100,
          importo: vals[vals.length - 1]
        });
        continue;
      }

      if (sotto === 'fiscali') {
        const vals = importi.map(c => numero(c.s));
        const ultimo = vals.length ? vals[vals.length - 1] : null;
        if (/^IRPEFADALIQUOTAMASSIMA/.test(K)) { if (ultimo != null && d.aliquotaMassima == null) d.aliquotaMassima = ultimo; continue; }
        if (/^IRPEFADALIQUOTAMEDIA/.test(K)) { if (ultimo != null && d.aliquotaMedia == null) d.aliquotaMedia = ultimo; continue; }
        if (/^IRPEFADALIQUOTAPROGRESSIVA|^IRPEFLORDA/.test(K)) {
          if (vals.length >= 2) { d.imponibileIrpef = vals[0]; d.irpefLorda = vals[vals.length - 1]; } else if (ultimo != null) d.irpefLorda = ultimo;
          continue;
        }
        if (/^TOTALEDETRAZIONI/.test(K)) { if (ultimo != null) d.detrazioni = ultimo; continue; }
        if (/^TOTALERITENUTEFISCALI/.test(K)) { if (ultimo != null) d.irpefNetta = ultimo; continue; }
        if (ultimo != null) d.fiscaliAltre.push({ descr: celle.filter(c => !RE_IMPORTO.test(c.s)).map(c => c.s).join(' ').trim(), importo: ultimo });
        continue;
      }

      if (sotto === 'altre' || sotto === 'conguagli') {
        if (!importi.length) {
          // riga di continuazione: scadenza o seguito della descrizione
          if (ultimaRit) {
            const sc = scadenza(testo);
            if (sc && !ultimaRit.scad) ultimaRit.scad = sc;
            ultimaRit._descr += ' ' + testo;
          }
          continue;
        }
        let cod = null, resto = celle.filter(c => !RE_IMPORTO.test(c.s));
        if (resto.length && RE_CODICE.test(resto[0].s) && (xDescr == null || resto[0].x < xDescr - 2) && (resto.length > 1 || xDescr != null)) { cod = resto[0].s; resto = resto.slice(1); }
        const descrPdf = resto.map(c => c.s).join(' ').trim();
        const c = importi[importi.length - 1];
        const col = colonnaDi(c, r);
        const v = numero(c.s);
        const sc = scadenza(descrPdf);
        const descrSenzaScad = descrPdf.replace(/scad\.?\s*(\d{1,2}\s*\/\s*\d{4})?/ig, '').trim();
        if (sotto === 'altre') {
          const cl = classificaRitenuta(cod, descrSenzaScad);
          ultimaRit = { cod, tipo: cl.tipo, descr: cl.descr, importo: col === 'C' ? -v : v, scad: sc, _descr: descrSenzaScad };
          d.altreRitenute.push(ultimaRit);
        } else {
          const cl = classificaConguaglio(descrSenzaScad);
          if (cl.addizionale) {
            ultimaRit = { tipo: cl.addizionale, importo: col === 'C' ? -v : v, scad: sc, _descr: descrSenzaScad };
            d.addizionali.push(ultimaRit);
          } else {
            ultimaRit = { cod, descr: cl.descr, importo: col === 'C' ? -v : v, colonna: col, scad: sc, _descr: descrSenzaScad };
            d.altriConguagli.push(ultimaRit);
          }
        }
        continue;
      }
    }

    // detrazioni (pagina 1)
    const KD = testoDetrazioni.join('|');
    const dd = d.detrazioniDettaglio;
    dd.lavoratore = dopoEtichetta(KD, new RegExp('LAVORATORE:' + RE_K_IMP));
    dd.figli = dopoEtichetta(KD, new RegExp('DETR\\.?FIGLI:' + RE_K_IMP));
    dd.altri = dopoEtichetta(KD, new RegExp('DETR\\.?ALTRIFAM[A-Z]*\\.?:' + RE_K_IMP));
    dd.totale = dopoEtichetta(KD, new RegExp('TOTALE:' + RE_K_IMP));
    if (d.detrazioni == null && dd.totale != null) d.detrazioni = dd.totale;

    // progressivi
    const KP = testoProgressivi, pr = d.progressivi;
    pr.imponibileAC = dopoEtichetta(KP, new RegExp('IMPONIBILEAC:' + RE_K_IMP));
    pr.irpefAC = dopoEtichetta(KP, new RegExp('IRPEFAC:' + RE_K_IMP));
    pr.imponibileAP = dopoEtichetta(KP, new RegExp('IMPONIBILEAP:' + RE_K_IMP));
    pr.irpefAP = dopoEtichetta(KP, new RegExp('IRPEFAP:' + RE_K_IMP));
    if (d.aliquotaMassima == null) d.aliquotaMassima = dopoEtichetta(KP, new RegExp('ALIQUOTAMASSIMA:' + RE_K_IMP));
    if (d.aliquotaMedia == null) d.aliquotaMedia = dopoEtichetta(KP, new RegExp('ALIQUOTAMEDIA:' + RE_K_IMP));

    const incompleto = !!(ingresso && ingresso.incompleto);
    if (!d.rata || d.netto == null || (d.totaleCompetenze == null && d.riepilogo.stipendio == null)) {
      throw incompleto ? errore('danneggiato', 'danneggiato') : errore('nonCedolino', 'non-cedolino');
    }

    // valori derivati
    d.stipendio = d.riepilogo.stipendio != null ? d.riepilogo.stipendio
      : (d.stipendioTabellare != null && d.iis != null ? arrot(d.stipendioTabellare + d.iis) : null);
    d.lordo = d.totaleCompetenze;
    if (d.tredicesima === false && d.altreCompetenze.some(c => c.tipo === 'tredicesima')) d.tredicesima = true;
    for (const x of d.altreRitenute.concat(d.addizionali, d.altriConguagli)) delete x._descr;
    d.totAltreRitenute = d.altreRitenute.length ? arrot(d.altreRitenute.reduce((s, x) => s + x.importo, 0)) : 0;
    d.totAddizionali = arrot(d.addizionali.reduce((s, x) => s + x.importo, 0));
    d.totConguagli = d.riepilogo.conguagli;
    if (d.totPrevidenziali == null) d.totPrevidenziali = d.riepilogo.previdenziali;
    if (d.irpefNetta == null) d.irpefNetta = d.riepilogo.fiscali;

    const ctl = cedPdfControlli(d);
    d.puntoParametrale = ctl.puntoParametrale;
    d.controlli = ctl.controlli;
    d.avvisi = ctl.avvisi;
    if (incompleto) d.avvisi.unshift('Il file PDF sembra incompleto (manca la fine): controlla bene i valori o scaricalo di nuovo.');
    return d;
  }

  // ───────────────────────── cedPdfControlli ─────────────────────────
  const euro = v => (v == null ? '—' : v.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €');

  function cedPdfControlli(d) {
    const controlli = [], avvisi = [];
    const prova = (nome, ok, frase) => { controlli.push({ nome, ok }); if (!ok) avvisi.push(frase); };
    const somma = a => a.reduce((s, x) => s + cent(x || 0), 0);
    const nn = (...v) => v.every(x => typeof x === 'number' && isFinite(x));

    for (const [campo, nomeCampo] of [['rata', 'la rata'], ['parametro', 'il parametro'], ['stipendio', 'lo stipendio'], ['totaleCompetenze', 'il totale delle competenze'], ['totaleRitenute', 'il totale delle ritenute'], ['netto', 'il netto']]) {
      if (d[campo] == null) avvisi.push('Non ho trovato ' + nomeCampo + ': inseriscilo a mano.');
    }

    if (nn(d.stipendioTabellare, d.iis, d.stipendio)) {
      const ok = Math.abs(cent(d.stipendioTabellare) + cent(d.iis) - cent(d.stipendio)) <= 1;
      prova('stipendio', ok, 'Lo stipendio letto (' + euro(d.stipendio) + ') non è uguale a tabellare + IIS (' + euro(arrot(d.stipendioTabellare + d.iis)) + ').');
    }

    if (nn(d.totaleCompetenze)) {
      const voci = [d.stipendioTabellare, d.iis, d.ivc, d.indPensionabile, d.assegnoFunzionale]
        .concat(d.altreCompetenze.map(c => c.importo))
        .concat(d.altriConguagli.filter(c => c.colonna === 'C').map(c => -c.importo));
      const tot = somma(voci);
      prova('competenze', Math.abs(tot - cent(d.totaleCompetenze)) <= 1,
        'La somma delle competenze lette (' + euro(tot / 100) + ') non è uguale al totale competenze (' + euro(d.totaleCompetenze) + '): forse manca una voce.');
    }

    if (d.previdenziali.length && nn(d.totPrevidenziali)) {
      const tot = somma(d.previdenziali.map(p => p.importo));
      prova('previdenziali', Math.abs(tot - cent(d.totPrevidenziali)) <= 1,
        'La somma delle ritenute previdenziali lette (' + euro(tot / 100) + ') non è uguale al totale (' + euro(d.totPrevidenziali) + ').');
    }
    for (const p of d.previdenziali) {
      if (!nn(p.imponibile, p.aliquota, p.importo)) continue;
      const atteso = p.imponibile * p.aliquota / 100 * (p.base || 100) / 100;
      prova('aliquota:' + p.voce, Math.abs(cent(atteso) - cent(p.importo)) <= 2,
        'La ritenuta «' + p.descr + '» (' + euro(p.importo) + ') non corrisponde a imponibile × aliquota (' + euro(arrot(atteso)) + ').');
    }

    if (nn(d.irpefLorda, d.detrazioni, d.irpefNetta)) {
      prova('irpef', Math.abs(cent(d.irpefLorda) - cent(d.detrazioni) - cent(d.irpefNetta)) <= 1,
        "L'IRPEF netta (" + euro(d.irpefNetta) + ') non è uguale a IRPEF lorda meno detrazioni (' + euro(arrot(d.irpefLorda - d.detrazioni)) + ').');
    }

    if (nn(d.totaleCompetenze, d.totaleRitenute, d.netto)) {
      prova('netto', Math.abs(cent(d.totaleCompetenze) - cent(d.totaleRitenute) - cent(d.netto)) <= 1,
        'Totale competenze meno totale ritenute (' + euro(arrot(d.totaleCompetenze - d.totaleRitenute)) + ') non è uguale al netto (' + euro(d.netto) + ').');
    }

    const rp = d.riepilogo || {};
    if (nn(d.totaleRitenute)) {
      const parti = [rp.previdenziali, rp.fiscali, rp.altreRitenute, rp.conguagli];
      if (parti.some(x => x != null)) {
        const tot = somma(parti);
        prova('ritenute', Math.abs(tot - cent(d.totaleRitenute)) <= 1,
          'Previdenziali + fiscali + altre ritenute + conguagli (' + euro(tot / 100) + ') non è uguale al totale ritenute (' + euro(d.totaleRitenute) + ').');
      }
    }
    if (d.altreRitenute.length || rp.altreRitenute != null) {
      const tot = somma(d.altreRitenute.map(x => x.importo));
      prova('altreRitenute', Math.abs(tot - cent(rp.altreRitenute || 0)) <= 1,
        'La somma delle altre ritenute lette (' + euro(tot / 100) + ') non è uguale al riepilogo (' + euro(rp.altreRitenute || 0) + ').');
    }
    if (d.addizionali.length || d.altriConguagli.length || rp.conguagli != null) {
      const tot = somma(d.addizionali.map(x => x.importo).concat(d.altriConguagli.filter(c => c.colonna !== 'C').map(c => c.importo)));
      prova('conguagli', Math.abs(tot - cent(rp.conguagli || 0)) <= 1,
        'La somma dei conguagli letti (' + euro(tot / 100) + ') non è uguale al riepilogo (' + euro(rp.conguagli || 0) + ').');
    }

    let P = null;
    if (nn(d.stipendio, d.parametro) && d.parametro > 0) {
      P = arrot(d.stipendio * 12 / d.parametro);
      const ok = P >= 100 && P <= 400 && Math.abs(cent(d.parametro * P / 12) - cent(d.stipendio)) <= 1;
      prova('parametro', ok, 'Lo stipendio (' + euro(d.stipendio) + ') non torna con parametro × punto / 12 (punto ricavato ' + P.toLocaleString('it-IT') + ' €): controlla il parametro.');
    }
    return { ok: avvisi.length === 0, avvisi, controlli, puntoParametrale: P };
  }

  // ───────────────────────── cedPdfPerSimulatore ─────────────────────────
  // Produce l'oggetto nel formato «contratto-v1» di «📋 Incolla i miei dati» della pagina Contratto
  // (pagine/contratto.html: CT_VUOTO e ctConvalida), da passare a ctApplica(oggetto, { modo: "unisci" }).
  // Contiene SOLO le chiavi con un valore letto: in modo "unisci" una chiave a null cancellerebbe
  // quanto l'utente ha già scritto. Opzioni:
  //   gradi:    l'elenco GRADI della pagina ([{ id, nome, parametro: { v } }]) per riconoscere il grado
  //             (senza elenco la chiave «grado» non viene messa: un grado sconosciuto farebbe rifiutare tutto);
  //   aliquote: l'elenco dei nomi di aliquota ammessi (Object.keys(CT_D.aliquote)); di norma quelli sotto.
  const ALIQUOTE_NOTE = ['pensione', 'sei_scatti', 'credito', 'fondo_previdenza', 'buonuscita', 'buonuscita_base'];
  // Parole del grado; le abbreviazioni del cedolino diventano prefissi («qual.» → qual…),
  // iniziali («q.s.» → q… s…) o contrazioni («m.llo» → m…llo), confrontati con i nomi dei gradi della pagina.
  function paroleGrado(s) {
    const t = String(s || '').toLowerCase().replace(/con\s+\d+\s+anni.*$/, '');
    const out = [];
    for (const tok of t.match(/[a-zà-ù]+(?:\.[a-zà-ù]+)*\.?/g) || []) {
      const parti = tok.split('.').filter(Boolean), punto = tok.endsWith('.');
      if (parti.length === 2 && parti[0].length === 1 && parti[1].length >= 2 && !punto) out.push({ inizio: parti[0], fine: parti[1] });
      else parti.forEach((p, k) => out.push((k < parti.length - 1 || punto) ? { inizio: p } : { esatta: p }));
    }
    return out;
  }
  function stessoGrado(inq, nome) {
    const a = paroleGrado(inq), b = paroleGrado(nome).map(x => x.esatta || x.inizio);
    if (!a.length || a.length !== b.length) return false;
    // «lgt.» → luogotenente: lettere nell'ordine, stessa iniziale
    const sottosequenza = (ab, w) => { let i = 0; for (const ch of w) if (ch === ab[i]) i++; return i === ab.length && ab[0] === w[0]; };
    return a.every((x, k) => x.esatta ? x.esatta === b[k]
      : ((b[k].startsWith(x.inizio) || (x.inizio.length >= 3 && sottosequenza(x.inizio, b[k]))) && (!x.fine || b[k].endsWith(x.fine))));
  }
  function trovaGrado(d, gradi) {
    if (!Array.isArray(gradi) || !d.inquadramento) return null;
    const cand = gradi.filter(g => g && g.id && String(g.nome || '').split('/').some(n => stessoGrado(d.inquadramento, n)));
    const par = (g) => g.parametro && typeof g.parametro.v === 'number' ? g.parametro.v : null;
    const stesso = cand.filter(g => d.parametro != null && par(g) === d.parametro);
    if (stesso.length === 1) return stesso[0].id;
    const validi = cand.filter(g => par(g) != null);
    return validi.length === 1 ? validi[0].id : null;
  }
  function cedPdfPerSimulatore(d, opz) {
    opz = opz || {};
    const o = { formato: 'contratto-v1' };
    const somma = (a) => arrot(a.reduce((s, x) => s + x.importo, 0));
    const metti = (k, v) => { if (typeof v === 'number' && isFinite(v) && v >= 0) o[k] = arrot(v); };
    const anno = d.rata ? parseInt(d.rata.slice(0, 4), 10) : null;
    const g = trovaGrado(d, opz.gradi);
    if (g) o.grado = g;
    if (d.rata) o.mese = parseInt(d.rata.slice(5, 7), 10);
    metti('assegno_funzionale', d.assegnoFunzionale);
    const ap = d.altreCompetenze.filter(c => c.tipo === 'assegnoPersonale');
    if (ap.length) metti('assegno_personale', somma(ap));
    // indennità pensionabile «prima del contratto»: solo da un cedolino pagato con le tabelle di prima (fino a dicembre 2026)
    if (d.rata && d.rata <= '2026-12') metti('ip_prima', d.indPensionabile);
    if (anno === 2025) metti('ivc_2025', d.ivc);
    if (anno === 2026) metti('ivc_2026', d.ivc);
    metti('detrazione', d.detrazioni);
    const per = (t) => d.altreRitenute.filter(x => x.tipo === t && x.importo > 0);
    if (per('riscatto').length) metti('riscatto', somma(per('riscatto')));
    if (per('prestito').length) {
      metti('prestito', somma(per('prestito')));
      const fine = per('prestito').map(x => x.scad).filter(Boolean).sort().pop();
      if (fine && /^20[2-4]\d-(0[1-9]|1[0-2])$/.test(fine)) o.prestito_fine = fine;
    }
    if (per('sindacale').length) metti('sindacato', somma(per('sindacale')));
    const reg = d.addizionali.filter(a => a.tipo === 'regionale'), com = d.addizionali.filter(a => a.tipo !== 'regionale');
    if (reg.length) metti('add_regionale', somma(reg));
    if (com.length) metti('add_comunale', somma(com));
    // straordinario: le ore solo se scritte nella descrizione della voce
    const str = d.altreCompetenze.filter(c => c.tipo === 'straordinario');
    if (str.length && str.every(c => c.ore != null)) {
      o.str_on = true;
      for (const c of str) {
        const K = chiave(c.descr);
        const k = /NOTT.*FEST|FEST.*NOTT/.test(K) ? 'ore_notturne_festive' : /NOTT|FEST/.test(K) ? 'ore_notturne_o_festive' : 'ore_feriali';
        o[k] = arrot((o[k] || 0) + c.ore);
      }
    }
    if (typeof d.aliquotaMedia === 'number' && d.aliquotaMedia >= 0 && d.aliquotaMedia <= 50) o.arr_aliquota_media = d.aliquotaMedia;
    // aliquote previdenziali lette
    const ammesse = Array.isArray(opz.aliquote) ? opz.aliquote : ALIQUOTE_NOTE;
    const al = {};
    const prendi = (voce, k, campo) => { const p = d.previdenziali.find(x => x.voce === voce && x.aliquota != null); if (p && ammesse.includes(k) && al[k] == null) al[k] = campo ? p[campo] : p.aliquota; };
    prendi('pensione', 'pensione');
    prendi('fondoCredito', 'credito');
    prendi('fondoPrevidenza', 'fondo_previdenza');
    prendi('operaPrevidenza', 'buonuscita');
    prendi('operaPrevidenza', 'buonuscita_base', 'base');
    if (al.buonuscita == null) { prendi('buonuscita', 'buonuscita'); prendi('buonuscita', 'buonuscita_base', 'base'); }
    // maggiorazione «sei scatti»: imponibile della maggiorazione / (stipendio + IVC), se viene una percentuale «tonda»
    const mg = d.previdenziali.find(x => x.voce === 'maggPensione' && x.imponibile != null);
    if (mg && d.stipendio && ammesse.includes('sei_scatti')) {
      const perc = mg.imponibile / (d.stipendio + (d.ivc || 0)) * 100, tonda = Math.round(perc * 10) / 10;
      if (Math.abs(perc - tonda) < 0.02) al.sei_scatti = tonda;
    }
    // stesso ordine delle chiavi della pagina (andata e ritorno identici con «Copia i miei dati»)
    const ordinate = {};
    for (const k of ammesse) if (al[k] != null) ordinate[k] = al[k];
    if (Object.keys(ordinate).length) o.aliquote = ordinate;
    return o;
  }

  async function cedPdfLeggiFile(buffer) { return cedPdfLeggi(await cedPdfTesto(buffer)); }

  const api = { cedPdfTesto, cedPdfLeggi, cedPdfControlli, cedPdfPerSimulatore, cedPdfLeggiFile, CedPdfErrore, CED_PDF_LIMITI: LIMITI };
  if (typeof module === 'object' && module && module.exports) module.exports = api;
  else Object.assign(globale, api);
})(typeof globalThis !== 'undefined' ? globalThis : this);
