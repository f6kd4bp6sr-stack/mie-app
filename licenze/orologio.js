/*
 * Orologio a lancette «cronografo d'epoca» — modulo autonomo, senza librerie.
 *
 *   window.orologioMonta(el, opzioni)  -> disegna l'orologio dentro `el` (sostituisce il contenuto)
 *   window.orologioSmonta(el)          -> ferma timer/ascoltatori e svuota `el`
 *
 * opzioni (tutte facoltative):
 *   meteo: false     spegne del tutto la richiesta a open-meteo (contatori con «–»)
 *   ora:   () => Date  ora simulata (solo per le prove)
 *
 * Disegno: un solo <svg viewBox="0 0 1000 1000"> senza testo e senza font (le cifre sono tracciati).
 * Lancette: ore e minuti cambiano l'attributo transform una volta al secondo; i secondi sono
 * un'animazione lineare di 60 s (Web Animations) sincronizzata all'ora vera.
 * Nessun filtro SVG: le ombre sono a strati, così Safari non ridisegna filtri a ogni fotogramma.
 */
(function (w) {
  'use strict';

  var LAT = 45.07, LON = 7.69;               // Torino centro
  var CHIAVE = 'pn-orologio-meteo';
  var ATTESA = 15 * 60e3;                    // al massimo una richiesta ogni 15 minuti
  var VALIDO = 3 * 3600e3;                   // un dato in cache più vecchio di 3 ore non si mostra
  var TIMEOUT = 6000, DAY = 864e5;
  var CREMA = '#EBD6A4', ROSSO = '#D9503F';
  var CS = 0.235, RS = 0.113;                // distanza e raggio dei contatori
  var SUBS = { t: [0.5 - CS, 0.5], p: [0.5 + CS, 0.5], g: [0.5, 0.5 + CS] };
  var MR = 0.07;                             // raggio della luna

  var uid = 0, registro = [], globali = false, mql = null;
  var dati = null, caricato = false, ultimo = 0, inVolo = false;

  var r3 = function (v) { return Math.round(v * 1000) / 1000; };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  // Punto sul quadrante: gradi orari da mezzogiorno, raggio come parte del diametro
  function pt(deg, r, cx, cy) {
    var a = deg * Math.PI / 180;
    return [r3(cx + r * Math.sin(a)), r3(cy - r * Math.cos(a))];
  }
  // Arco di cerchio in gradi orari da mezzogiorno (cerchio intero = due semiarchi)
  function arco(c, r, da, a) {
    if (a - da < 2) return '';
    var cx = c[0], cy = c[1], p0 = pt(da, r, cx, cy);
    if (a - da >= 359.9) { var m = pt(da + 180, r, cx, cy); return 'M' + p0 + 'A' + r + ' ' + r + ' 0 0 1 ' + m + 'A' + r + ' ' + r + ' 0 0 1 ' + p0; }
    return 'M' + p0 + 'A' + r + ' ' + r + ' 0 ' + (a - da > 180 ? 1 : 0) + ' 1 ' + pt(a, r, cx, cy);
  }

  /* ---------------- La luna (Meeus, cap. 49) ---------------- */
  var MOON_0 = 10962.76, MONTH = 29.530588861;
  function faseLunare(k) {                   // istante in ms della fase k (intero = luna nuova, +0.25 primo quarto…)
    var T = k / 1236.85, E = 1 - 0.002516 * T, r = Math.PI / 180, q = Math.round((k % 1 + 1) % 1 * 4);
    var M = (2.5534 + 29.1053567 * k) * r, A = (201.5643 + 385.81693528 * k + 0.0107582 * T * T) * r;
    var F = (160.7108 + 390.67050284 * k - 0.0016118 * T * T) * r, O = (124.7746 - 1.56375588 * k) * r, s = Math.sin, c = Math.cos;
    var fix = q % 2 === 0
      ? (q ? -0.40614 : -0.4072) * s(A) + (q ? 0.17302 : 0.17241) * E * s(M) + (q ? 0.01614 : 0.01608) * s(2 * A) + (q ? 0.01043 : 0.01039) * s(2 * F) + (q ? 0.00734 : 0.00739) * E * s(A - M) - (q ? 0.00515 : 0.00514) * E * s(A + M) + (q ? 0.00209 : 0.00208) * E * E * s(2 * M)
        - 0.00111 * s(A - 2 * F) - 0.00057 * s(A + 2 * F) + 0.00056 * E * s(2 * A + M) - 0.00042 * s(3 * A) + 0.00042 * E * s(M + 2 * F) + 0.00038 * E * s(M - 2 * F) - 0.00024 * E * s(2 * A - M) - 0.00017 * s(O)
      : -0.62801 * s(A) + 0.17172 * E * s(M) - 0.01183 * E * s(A + M) + 0.00862 * s(2 * A) + 0.00804 * s(2 * F) + 0.00454 * E * s(A - M) + 0.00204 * E * E * s(2 * M) - 0.0018 * s(A - 2 * F) - 0.0007 * s(A + 2 * F) - 0.0004 * s(3 * A)
        - 0.00034 * E * s(2 * A - M) + 0.00032 * E * s(M + 2 * F) + 0.00032 * E * s(M - 2 * F) - 0.00028 * E * E * s(A + 2 * M) + 0.00027 * E * s(2 * A + M) - 0.00017 * s(O)
        + (q === 1 ? 1 : -1) * (0.00306 - 0.00038 * E * c(M) + 0.00026 * c(A));
    return (2451550.09766 + 29.530588861 * k + 0.00015437 * T * T + fix - 2440587.5) * DAY - 70000;   // TT -> orologi: circa 70 s
  }
  function lunaA(now) {                      // { lit: quota illuminata 0..1, waxing: sta crescendo }
    var k = Math.floor((now / DAY - MOON_0) / MONTH * 4) / 4 - 0.5;
    while (faseLunare(k) <= now) k += 0.25;
    var next = faseLunare(k), q = Math.round((k % 1 + 1) % 1 * 4) % 4;
    var kk = Math.round((next / DAY - MOON_0) / MONTH * 4) / 4, before = faseLunare(kk - 0.25);
    var turn = (((q - 1 + (now - before) / (next - before)) / 4) % 1 + 1) % 1;
    return { turn: turn, lit: (1 - Math.cos(turn * 2 * Math.PI)) / 2, waxing: turn < 0.5 };
  }
  // Luna: disco di centro (0.5, 0.735) e raggio MR, in coordinate assolute del quadrante (niente clip, mask o trasformazioni annidate).
  var LC = [0.5, 0.735];
  var CRATERI = [[0.67, 0.63, 0.13], [0.63, 0.27, 0.07], [0.44, 0.5, 0.04], [0.4, 0.76, 0.06], [0.33, 0.33, 0.08], [0.2, 0.55, 0.05]];   // x, y, raggio nel disco 0..1
  // Parte illuminata = un solo tracciato: semicerchio del bordo + terminatore ellittico (due archi).
  function sagomaLuna(m) {
    var f = Math.min(1, Math.max(0, m.lit));
    if (f < 0.004) return '';
    var R = MR, cx = LC[0], cy = LC[1], b = R * (1 - 2 * f), rx = Math.max(Math.abs(b), 0.0001);
    var top = r3(cx) + ' ' + r3(cy - R), bot = r3(cx) + ' ' + r3(cy + R);
    if (m.waxing) return 'M' + top + 'A' + R + ' ' + R + ' 0 0 1 ' + bot + 'A' + r3(rx) + ' ' + R + ' 0 0 ' + (b > 0 ? 0 : 1) + ' ' + top + 'Z';
    return 'M' + top + 'A' + R + ' ' + R + ' 0 0 0 ' + bot + 'A' + r3(rx) + ' ' + R + ' 0 0 ' + (b > 0 ? 1 : 0) + ' ' + top + 'Z';
  }
  // Un cratere è «in luce» se sta oltre il terminatore (lato illuminato)
  function craterInLuce(c, m) {
    var f = Math.min(1, Math.max(0, m.lit)), b = 1 - 2 * f;
    var u = (c[0] - 0.5) * 2, v = (c[1] - 0.5) * 2, term = b * Math.sqrt(Math.max(0, 1 - v * v)), rr = c[2] * 2 * 0.7;
    return (m.waxing ? u - rr > term : -u - rr > term) && f >= 0.004;
  }

  /* ---------------- Cifre a tratto ---------------- */
  var GL = {
    0: [0.62, [['M', 0.31, 0], ['Q', 0, 0, 0, 0.5], ['Q', 0, 1, 0.31, 1], ['Q', 0.62, 1, 0.62, 0.5], ['Q', 0.62, 0, 0.31, 0]]],
    1: [0.36, [['M', 0.02, 0.24], ['L', 0.28, 0], ['L', 0.28, 1]]],
    2: [0.62, [['M', 0.04, 0.24], ['Q', 0.08, 0, 0.32, 0], ['Q', 0.6, 0, 0.58, 0.27], ['Q', 0.56, 0.47, 0.02, 1], ['L', 0.62, 1]]],
    3: [0.62, [['M', 0.04, 0.14], ['Q', 0.3, -0.08, 0.56, 0.14], ['Q', 0.7, 0.4, 0.28, 0.46], ['Q', 0.72, 0.52, 0.6, 0.82], ['Q', 0.36, 1.1, 0, 0.84]]],
    4: [0.66, [['M', 0.48, 1], ['L', 0.48, 0], ['L', 0, 0.7], ['L', 0.66, 0.7]]],
    5: [0.62, [['M', 0.56, 0], ['L', 0.1, 0], ['L', 0.05, 0.44], ['Q', 0.2, 0.36, 0.34, 0.36], ['Q', 0.62, 0.38, 0.62, 0.68], ['Q', 0.6, 1, 0.3, 1], ['Q', 0.1, 1, 0, 0.82]]],
    6: [0.62, [['M', 0.52, 0.04], ['Q', 0.06, 0.3, 0.06, 0.72], ['M', 0.6, 0.72], ['A', 0.33, 0.72, 0.27]]],
    7: [0.62, [['M', 0, 0], ['L', 0.62, 0], ['L', 0.22, 1]]],
    8: [0.62, [['M', 0.52, 0.23], ['A', 0.31, 0.23, 0.21], ['M', 0.58, 0.72], ['A', 0.31, 0.72, 0.27]]],
    9: [0.62, [['M', 0.1, 0.96], ['Q', 0.56, 0.7, 0.56, 0.28], ['M', 0.56, 0.28], ['A', 0.29, 0.28, 0.27]]],
    '°': [0.28, [['M', 0.25, 0.13], ['A', 0.14, 0.13, 0.11]]],
    '%': [0.8, [['M', 0.29, 0.2], ['A', 0.16, 0.2, 0.13], ['M', 0.77, 0.8], ['A', 0.64, 0.8, 0.13], ['M', 0.66, 0], ['L', 0.14, 1]]],
    '-': [0.4, [['M', 0.04, 0.52], ['L', 0.36, 0.52]]]
  };
  function largo(t) { return String(t).split('').reduce(function (a, c) { return a + GL[c][0] + 0.16; }, -0.16); }
  // Stringa di tracciato per `testo`, centrata in (px,py), alta h
  function cifre(testo, px, py, h) {
    var x = px - largo(testo) * h / 2, y = py - h / 2, d = '';
    String(testo).split('').forEach(function (c) {
      GL[c][1].forEach(function (s) {
        var k = s[0];
        if (k === 'A') {                      // cerchio intero: due semiarchi
          var cx = x + s[1] * h, cy = y + s[2] * h, r = s[3] * h;
          d += 'A' + r3(r) + ' ' + r3(r) + ' 0 0 1 ' + r3(cx - r) + ' ' + r3(cy) + 'A' + r3(r) + ' ' + r3(r) + ' 0 0 1 ' + r3(cx + r) + ' ' + r3(cy);
        } else {
          d += k + s.slice(1).map(function (n, i) { return r3(i % 2 ? y + n * h : x + n * h); }).join(' ');
        }
      });
      x += (GL[c][0] + 0.16) * h;
    });
    return d;
  }

  /* ---------------- Lancette: profili [lungo l'asse, mezza larghezza] dalla coda alla punta ---------------- */
  var ORE = [[-0.052, 0], [-0.044, 0.012], [-0.03, 0.012], [-0.022, 0.008], [0.045, 0.008], [0.1, 0.03], [0.13, 0.026], [0.21, 0.01], [0.245, 0]];
  var ORE_F = [[0.09, 0], [0.105, 0.014], [0.195, 0.003], [0.2, 0]];
  var MIN = [[-0.09, 0], [-0.08, 0.013], [-0.06, 0.013], [-0.05, 0.007], [0.1, 0.006], [0.17, 0.022], [0.21, 0.019], [0.37, 0.006], [0.435, 0]];
  var MIN_F = [[0.155, 0], [0.175, 0.011], [0.33, 0.002], [0.335, 0]];
  var SEC = [[-0.125, 0], [-0.118, 0.004], [-0.05, 0.0045], [0.3, 0.0027], [0.435, 0]];   // punta a 0.435: pari misura dei minuti
  function lista(p) { return p.map(function (q) { return r3(q[0]) + ' ' + r3(q[1]); }).join('L'); }
  function contorno(pts) {                    // sagoma chiusa: lato destro poi sinistro, con la punta in alto (y negativa)
    var a = pts.map(function (p) { return [p[1], -p[0]]; });
    var b = pts.slice(1, -1).reverse().map(function (p) { return [-p[1], -p[0]]; });
    return 'M' + lista(a.concat(b)) + 'Z';
  }
  function meta(pts) { return 'M' + lista(pts.map(function (p) { return [p[1], -p[0]]; })) + 'Z'; }   // mezza sagoma: dà il filo di luce
  function metaS(pts) { return 'M' + lista(pts.map(function (p) { return [-p[1], -p[0]]; })) + 'Z'; }   // metà sinistra (in luce)
  function mano(pts, fessura) { return { d: contorno(pts) + (fessura ? contorno(fessura) : ''), f: meta(pts) + (fessura ? meta(fessura) : ''), l: metaS(pts) + (fessura ? metaS(fessura) : '') }; }

  /* ---------------- Costruzione del disegno ---------------- */
  var NUMERI = [12, 1, 2, 4, 5, 7, 8, 10, 11];
  function svgTesto(id) {
    var u = function (n) { return 'url(#' + id + n + ')'; };
    var N = '';
    NUMERI.forEach(function (h) { var p = pt(h * 30, 0.362, 0.5, 0.5); N += cifre(h, p[0], p[1], 0.088); });
    var ore = mano(ORE, ORE_F), min = mano(MIN, MIN_F), sec = mano(SEC);
    var s = '';
    var cuoreGrad = function (n, a, b, c) { return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="1" y2="1">' + a + b + (c || '') + '</linearGradient>'; };
    var st = function (o, c, a) { return '<stop offset="' + o + '" stop-color="' + c + '"' + (a != null ? ' stop-opacity="' + a + '"' : '') + '/>'; };

    s += '<div data-orl style="position:relative;overflow:hidden;border-radius:15%;contain:layout paint;isolation:isolate"><svg><defs>';
    s += '<linearGradient id="' + id + 'bx" x1="0" y1="0" x2="0" y2="1">' + st(0, '#3A3129') + st(1, '#110E0C') + '</linearGradient>';
    s += cuoreGrad('ca', st(0, '#FFFFFF'), st(0.25, '#E3E1DC'), st(0.5, '#7E7A73') + st(0.72, '#1B1917') + st(1, '#B9B5AC'));          // lunetta: luce in alto a sinistra, ombra in basso a destra
    s += cuoreGrad('cb', st(0, '#1B1916'), st(0.5, '#77716A'), st(1, '#E8E2D4'));                                // smusso interno, luce inversa
    s += '<radialGradient id="' + id + 'qd" cx=".42" cy=".36" r=".78">' + st(0, '#33230F') + st(0.5, '#1A120A') + st(0.86, '#0C0705') + st(1, '#050302') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'vl" cx=".3" cy=".24" r=".5">' + st(0, '#9A7440', 0.2) + st(1, '#9A7440', 0) + '</radialGradient>';
    s += '<radialGradient id="' + id + 'ln" cx=".5" cy=".5" r=".5">' + st(0.7, '#000', 0) + st(1, '#000', 0.5) + '</radialGradient>';
    s += '<linearGradient id="' + id + 'or" gradientUnits="userSpaceOnUse" x1=".15" y1=".1" x2=".85" y2=".9">' + st(0, '#FFF6DC') + st(0.5, '#C39B4F') + st(1, '#FFF0C4') + '</linearGradient>';
    s += '<linearGradient id="' + id + 'rb" gradientUnits="userSpaceOnUse" x1=".2" y1=".3" x2=".8" y2=".8">' + st(0, '#FF8A6E') + st(1, '#98301F') + '</linearGradient>';
    s += cuoreGrad('vt', st(0, '#FFFFFF', 0.8), st(0.45, '#FFFFFF', 0.3), st(1, '#FFFFFF', 0.22));
    s += '<linearGradient id="' + id + 'v2" x1="0" y1="0" x2="1" y2="1">' + st(0, '#FFFFFF', 0.1) + st(1, '#FFFFFF', 0.5) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'is" x1="0" y1="0" x2="1" y2="1">' + st(0, '#000', 0.95) + st(0.45, '#000', 0.25) + st(1, '#000', 0) + '</linearGradient>';
    s += '<radialGradient id="' + id + 'cp" cx=".34" cy=".28" r=".75">' + st(0, '#FFFFFF', 0.16) + st(0.55, '#FFFFFF', 0.03) + st(1, '#FFFFFF', 0) + '</radialGradient>';
    s += '<radialGradient id="' + id + 'lu" gradientUnits="userSpaceOnUse" cx=".47" cy=".705" r=".105">' + st(0, '#F1EEE3') + st(0.5, '#BEB7A4') + st(1, '#7A725E') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'ds" cx=".4" cy=".35" r=".7">' + st(0, '#2E2418') + st(1, '#0F0A06') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'cr" cx=".5" cy=".5" r=".5">' + st(0, '#0E0905', 0.92) + st(0.75, '#2C2316', 0.8) + st(1, '#5A4E38', 0.3) + '</radialGradient>';
    s += '<linearGradient id="' + id + 'cl" x1="0" y1="0" x2="1" y2="1">' + st(0, '#FFFFFF', 0) + st(1, '#FFFFFF', 0.65) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'ic" x1="0" y1="0" x2="1" y2="1">' + st(0, '#000', 0.98) + st(0.5, '#000', 0.2) + st(1, '#F2DDB0', 0.5) + '</linearGradient>';
    s += '<radialGradient id="' + id + 'pn" cx=".35" cy=".3" r=".75">' + st(0, '#FFFFFF') + st(0.45, '#D8B867') + st(1, '#6B5120') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'om" cx=".5" cy=".5" r=".5">' + st(0.8, '#000', 0.55) + st(1, '#000', 0) + '</radialGradient>';
    // --- 3D: una sola luce in alto a sinistra ---
    s += '<radialGradient id="' + id + 'bq" gradientUnits="userSpaceOnUse" cx="300" cy="230" r="1050">' + st(0, '#4E4338') + st(0.45, '#2E2620') + st(1, '#0E0B09') + '</radialGradient>';   // riquadro lievemente convesso
    s += '<linearGradient id="' + id + 'bb" x1="0" y1="0" x2="1" y2="1">' + st(0, '#FFF3D6', 0.5) + st(0.35, '#FFF3D6', 0.06) + st(0.65, '#000', 0.1) + st(1, '#000', 0.75) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'bi" x1="0" y1="0" x2="1" y2="1">' + st(0, '#000', 0.5) + st(0.4, '#000', 0) + st(0.6, '#FFF3D6', 0) + st(1, '#FFF3D6', 0.18) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'c1" gradientUnits="userSpaceOnUse" x1=".08" y1=".08" x2=".92" y2=".92">' + st(0, '#FFFFFF') + st(0.2, '#F4F2EC') + st(0.24, '#A29F97') + st(0.46, '#4C4944') + st(0.5, '#171513') + st(0.54, '#76726B') + st(0.76, '#DAD7CF') + st(0.8, '#FFFFFF') + st(1, '#EDEAE3') + '</linearGradient>';   // smusso lucido: passaggi netti chiaro/scuro
    s += '<linearGradient id="' + id + 'c2" gradientUnits="userSpaceOnUse" x1=".08" y1=".08" x2=".92" y2=".92">' + st(0, '#FAF8F2') + st(0.3, '#D0CDC5') + st(0.5, '#74716B') + st(0.7, '#9A978F') + st(1, '#DEDBD3') + '</linearGradient>';   // satinatura, luce da ore 10-11
    s += '<linearGradient id="' + id + 'c3" gradientUnits="userSpaceOnUse" x1=".92" y1=".08" x2=".08" y2=".92">' + st(0, '#FFF', 0) + st(0.22, '#FFF', 0.3) + st(0.32, '#FFF', 0) + st(0.62, '#000', 0.28) + st(0.72, '#000', 0) + st(0.9, '#FFF', 0.18) + st(1, '#FFF', 0) + '</linearGradient>';   // seconda direzione: spazzolatura circolare
    s += '<linearGradient id="' + id + 'c4" gradientUnits="userSpaceOnUse" x1=".08" y1=".08" x2=".92" y2=".92">' + st(0, '#0B0806') + st(0.45, '#2A231B') + st(0.55, '#6A5A44') + st(1, '#A8977A') + '</linearGradient>';   // rehaut inclinato
    s += '<radialGradient id="' + id + 'so" gradientUnits="userSpaceOnUse" cx=".47" cy=".47" r=".52">' + st(0, '#6A4B26', 0.34) + st(0.5, '#3A2812', 0.14) + st(1, '#000', 0) + '</radialGradient>';   // alone caldo centrale
    s += '<linearGradient id="' + id + 'g1" gradientUnits="userSpaceOnUse" x1=".1" y1=".08" x2=".55" y2=".5">' + st(0, '#FFF', 0.92) + st(0.45, '#FFF', 0.4) + st(1, '#FFF', 0) + '</linearGradient>';   // fascia del vetro: sfuma verso il centro
    s += '<linearGradient id="' + id + 'fl" x1="0" y1="0" x2="1" y2="1">' + st(0, '#FFF', 0.95) + st(0.4, '#FFF', 0.05) + st(0.6, '#FFF', 0.05) + st(1, '#FFF', 0.7) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'cm" gradientUnits="userSpaceOnUse" x1=".15" y1=".1" x2=".85" y2=".9">' + st(0, '#FFF8E2') + st(0.5, '#EBD6A4') + st(1, '#D2B77E') + '</linearGradient>';   // faccia dei numeri: crema
    s += '</defs>';

    // Riquadro scuro arrotondato: superficie convessa, smusso chiaro in alto a sinistra e scuro in basso a destra
    s += '<rect width="1000" height="1000" rx="150" fill="' + u('bq') + '"/>';
    s += '<rect x="2.5" y="2.5" width="995" height="995" rx="147.5" fill="none" stroke="' + u('bb') + '" stroke-width="5"/>';
    s += '<rect x="9" y="9" width="982" height="982" rx="141" fill="none" stroke="' + u('bi') + '" stroke-width="3"/>';
    s += '<g transform="translate(60 60) scale(880)">';
    // Ombra di contatto della cassa sul riquadro: in basso a destra (gradiente, nessun filtro)
    s += '<circle cx=".522" cy=".552" r=".545" fill="' + u('om') + '"/>';
    // Cassa in acciaio: smusso esterno lucido, corpo satinato (due direzioni), gola scura, rehaut inclinato
    s += '<circle cx=".5" cy=".5" r=".4965" fill="none" stroke="' + u('c1') + '" stroke-width=".007"/>';
    s += '<circle cx=".5" cy=".5" r=".4815" fill="none" stroke="' + u('c2') + '" stroke-width=".0235"/>';
    s += '<circle cx=".5" cy=".5" r=".4815" fill="none" stroke="' + u('c3') + '" stroke-width=".0235"/>';
    s += '<circle cx=".5" cy=".5" r=".4685" fill="none" stroke="' + u('c1') + '" stroke-width=".0035"/>';
    s += '<circle cx=".5" cy=".5" r=".4655" fill="none" stroke="#000" stroke-opacity=".85" stroke-width=".003"/>';
    s += '<circle cx=".5" cy=".5" r=".4605" fill="none" stroke="' + u('c4') + '" stroke-width=".009"/>';

    // Quadrante (ridotto per stare dentro la lunetta)
    s += '<g transform="translate(.5 .5) scale(.935) translate(-.5 -.5)">';
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('qd') + '"/>';
    var W = '';                                                        // finitura soleil: 24 spicchi alternati, appena percettibili
    for (var wi = 0; wi < 24; wi += 2) W += 'M.5 .5L' + pt(wi * 15, 0.5, 0.5, 0.5) + 'A.5 .5 0 0 1 ' + pt(wi * 15 + 15, 0.5, 0.5, 0.5) + 'Z';
    s += '<path d="' + W + '" fill="#FFE7B8" fill-opacity=".016"/>';
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('so') + '"/>';
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('vl') + '"/>';
    s += '<circle cx=".5" cy=".5" r=".5" fill="none" stroke="' + u('is') + '" stroke-width=".07"/>';    // ombra della cassa sul quadrante, in alto a sinistra
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('ln') + '"/>';
    // Binario dei minuti: due anelli sottili e 120 tacche
    s += '<circle cx=".5" cy=".5" r=".4805" fill="none" stroke="#D9BE84" stroke-opacity=".35" stroke-width=".003"/>';
    s += '<circle cx=".5" cy=".5" r=".426" fill="none" stroke="#D9BE84" stroke-opacity=".3" stroke-width=".003"/>';
    var TM = '';
    for (var k = 0; k < 120; k++) TM += 'M' + pt(k * 3, 0.437, 0.5, 0.5) + 'L' + pt(k * 3, 0.467, 0.5, 0.5);
    s += '<path d="' + TM + '" fill="none" stroke="#D9BE84" stroke-opacity=".6" stroke-width=".0038"/>';
    // Tacche delle ore: 12 batoncini crema, più lunghi a 3, 6, 9
    var B = '', B2 = '';
    for (var i = 0; i < 12; i++) {
      var a = pt(i * 30, 0.43, 0.5, 0.5), b = pt(i * 30, 0.476, 0.5, 0.5);
      if (i % 3 === 0 && i) B2 += 'M' + a + 'L' + b; else B += 'M' + a + 'L' + b;
    }
    s += '<path d="' + B + '" stroke="#000" stroke-opacity=".5" stroke-width=".02" transform="translate(.004 .006)"/>';
    s += '<path d="' + B2.replace(/M/g, 'M') + '" stroke="#000" stroke-opacity=".5" stroke-width=".026" transform="translate(.004 .006)"/>';
    s += '<path d="' + B + '" stroke="' + CREMA + '" stroke-width=".017"/>';
    var L = ''; [3, 6, 9].forEach(function (h) { var a = pt(h * 30, 0.414, 0.5, 0.5), b = pt(h * 30, 0.478, 0.5, 0.5); L += 'M' + a + 'L' + b; });
    s += '<path d="' + L + '" stroke="#000" stroke-opacity=".5" stroke-width=".026" transform="translate(.004 .006)"/>';
    s += '<path d="' + L + '" stroke="' + CREMA + '" stroke-width=".022"/>';
    s += '<path d="' + L + '" stroke="#FFF" stroke-opacity=".55" stroke-width=".005" transform="translate(-.004 0)"/>';

    // Contatori incassati: parete in ombra in alto a sinistra e in luce in basso a destra, fondo a cerchi concentrici
    var cont = function (c) {
      var x = c[0], y = c[1];
      var o = '<circle cx="' + x + '" cy="' + y + '" r=".1275" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".006" transform="translate(-.002 -.003)"/>';
      var cf = '';
      for (var q = 0; q < 9; q++) { var rr = r3(0.02 + q * 0.012); cf += 'M' + r3(x + rr) + ' ' + y + 'A' + rr + ' ' + rr + ' 0 1 0 ' + r3(x - rr) + ' ' + y + 'A' + rr + ' ' + rr + ' 0 1 0 ' + r3(x + rr) + ' ' + y; }
      o += '<circle cx="' + x + '" cy="' + y + '" r=".1245" fill="#0B0704"/><path d="' + cf + '" fill="none" stroke="#1C130B" stroke-width=".006"/>';
      o += '<circle cx="' + x + '" cy="' + y + '" r=".1215" fill="none" stroke="' + u('ic') + '" stroke-width=".0125"/>';
      o += '<circle cx="' + x + '" cy="' + y + '" r=".1135" fill="none" stroke="' + u('is') + '" stroke-opacity=".9" stroke-width=".014"/>';
      var ct = '';
      for (var z = 0; z < 30; z++) ct += 'M' + pt(z * 12, 0.097, x, y) + 'L' + pt(z * 12, 0.119, x, y);
      o += '<path d="' + ct + '" fill="none" stroke="#D9BE84" stroke-opacity=".5" stroke-width=".0027"/>';
      return o;
    };
    s += cont(SUBS.t) + cont(SUBS.p) + cont(SUBS.g);
    // Archi rossi dentellati in rilievo: ombra sotto, luce sul bordo alto
    ['t', 'p', 'g'].forEach(function (k) {
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="#000" stroke-opacity=".65" stroke-width=".028" stroke-dasharray=".0072 .0046" transform="translate(.0035 .005)"/>';
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="' + u('rb') + '" stroke-width=".012" stroke-linecap="round"/>';
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="' + u('rb') + '" stroke-width=".026" stroke-dasharray=".0072 .0046"/>';
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="#FFD2C2" stroke-opacity=".6" stroke-width=".0035" stroke-dasharray=".0072 .0046" transform="translate(-.0018 -.0028)"/>';
    });
    // Segno delle 24 ore (mezzogiorno in alto): piccola lancetta rubino rifinita, con ombra, che sporge dal bordo come nell'originale
    s += '<path data-r="m24" d="" stroke="#000" stroke-opacity=".6" stroke-width=".017" stroke-linecap="round" transform="translate(.004 .006)"/>';
    s += '<path data-r="m24" d="" stroke="#6E1F12" stroke-width=".0155" stroke-linecap="round"/><path data-r="m24" d="" stroke="#D9503F" stroke-width=".0105" stroke-linecap="round"/>';
    s += '<path data-r="m24" d="" stroke="#FF9C84" stroke-opacity=".85" stroke-width=".003" stroke-linecap="round" transform="translate(-.0022 0)"/>';

    // Luna (coordinate assolute): pozzo scuro, disco in ombra con crateri tenui, parte illuminata, crateri scavati, sfera, anello d'oro in rilievo
    var LX = LC[0], LY = LC[1];
    s += '<circle cx="' + LX + '" cy="' + LY + '" r=".0895" fill="#070503" stroke="#000" stroke-opacity=".6" stroke-width=".006"/>';
    s += '<circle cx="' + LX + '" cy="' + LY + '" r="' + MR + '" fill="' + u('ds') + '"/>';
    var cc = function (c) { return [r3(LX - MR + c[0] * MR * 2), r3(LY - MR + c[1] * MR * 2), r3(c[2] * MR * 2)]; };
    CRATERI.forEach(function (c, i) {
      var q = cc(c);
      s += '<circle data-r="cd' + i + '" cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#000" fill-opacity=".35" stroke="#EBD6A4" stroke-opacity=".22" stroke-width=".0035"/>';
    });
    s += '<path data-r="lunaLit" d="" fill="' + u('lu') + '"/>';
    CRATERI.forEach(function (c, i) {
      var q = cc(c);
      s += '<g data-r="cl' + i + '" opacity="0"><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + u('cr') + '"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="none" stroke="' + u('cl') + '" stroke-width=".0035"/></g>';
    });
    s += '<circle cx="' + LX + '" cy="' + LY + '" r="' + MR + '" fill="' + u('ln') + '"/>';
    s += '<circle cx="' + LX + '" cy="' + LY + '" r="' + MR + '" fill="none" stroke="#000" stroke-opacity=".7" stroke-width=".004"/>';
    s += '<circle cx="' + LX + '" cy="' + LY + '" r=".0845" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".016" transform="translate(.004 .006)"/>';
    s += '<circle cx="' + LX + '" cy="' + LY + '" r=".0845" fill="none" stroke="' + u('or') + '" stroke-width=".019"/>';
    s += '<circle cx="' + LX + '" cy="' + LY + '" r=".0845" fill="none" stroke="#FFF9E6" stroke-opacity=".7" stroke-width=".0035" transform="translate(-.0025 -.0035)"/>';
    s += '<circle cx="' + LX + '" cy="' + LY + '" r=".0755" fill="none" stroke="#000" stroke-opacity=".7" stroke-width=".006"/>';

    // Numeri in rilievo: ombra a strati, bordo scuro, oro, filo di luce
    var NC = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
    s += '<path d="' + N + '" ' + NC + ' transform="translate(.0065 .0095)" stroke="#000" stroke-opacity=".85" stroke-width=".0235"/>';                    // ombra portata corta e netta
    s += '<path d="' + N + '" ' + NC + ' transform="translate(.009 .013)" stroke="#000" stroke-opacity=".22" stroke-width=".027"/>';
    s += '<path d="' + N + '" ' + NC + ' transform="translate(.0015 .002)" stroke="#2A1C08" stroke-width=".0235"/>';                                          // fianco scuro (lato opposto alla luce)
    s += '<path d="' + N + '" ' + NC + ' transform="translate(-.0013 -.0017)" stroke="#FFF1C8" stroke-width=".0225"/>';                                      // fianco smussato chiaro (lato luce)
    s += '<path d="' + N + '" ' + NC + ' stroke="' + u('cm') + '" stroke-width=".0185"/>';                                                                   // faccia superiore crema
    s += '<path d="' + N + '" ' + NC + ' stroke="#FFFDF2" stroke-opacity=".9" stroke-width=".0055" transform="translate(-.0028 -.0036)"/>';
    // Cifre dei contatori (temperatura e pioggia)
    s += '<path data-r="txt" d="" ' + NC + ' transform="translate(.004 .006)" stroke="#000" stroke-opacity=".6" stroke-width=".016"/>';
    s += '<path data-r="txt" d="" ' + NC + ' stroke="' + CREMA + '" stroke-width=".0115"/>';
    s += '<path data-r="txt" d="" ' + NC + ' stroke="#FFF" stroke-opacity=".5" stroke-width=".0035" transform="translate(-.0016 -.002)"/>';
    s += '</g>';   // fine quadrante

    // Vetro zaffiro bombato: cupola, fascia curva in alto a sinistra che sfuma verso il centro, rimando sottile in basso a destra, filo di luce sullo spigolo
    s += '<circle cx=".5" cy=".5" r=".4668" fill="' + u('cp') + '"/>';
    s += '<path d="M.05 .36A.47 .47 0 0 1 .72 .085Q.56 .13 .4 .26Q.22 .4 .13 .63Q.07 .5 .05 .36Z" fill="' + u('g1') + '"/>';
    s += '<path d="M.955 .64A.47 .47 0 0 1 .6 .955Q.76 .85 .955 .64Z" fill="' + u('v2') + '"/>';
    s += '<circle cx=".5" cy=".5" r=".4655" fill="none" stroke="' + u('fl') + '" stroke-width=".005"/>';

    s += '</g></svg>';   // fine del livello 0 (statico)

    // Livelli mobili: ogni lancetta è un <svg> proprio dentro un <div> che ruota (transform CSS sul div, mai su elementi SVG).
    // L'ombra è un div esterno fermo, spostato in basso a destra, che contiene il div che ruota con la lancetta.
    var SV = function (defs, body) { return '<svg viewBox="0 0 1000 1000" width="100%" height="100%" aria-hidden="true" focusable="false" style="display:block"><defs>' + defs + '</defs><g transform="translate(500 500) scale(822.8)">' + body + '</g></svg>'; };
    var LV = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;';
    var ruota = function (k, body, defs, tr) {
      return '<div style="' + LV + (tr ? 'transform:translate(' + tr[0] + '%,' + tr[1] + '%)' : '') + '"><div data-r="' + k + '" style="' + LV + 'transform-origin:50% 50%;will-change:transform">' + SV(defs, body) + '</div></div>';
    };
    var T = '';                              // suffisso: ogni livello ha i suoi gradienti (id unici)
    var dg = function (n, a, b, c) { return '<linearGradient id="' + id + T + n + '" x1="0" y1="0" x2="1" y2="1">' + st(0, a) + st(0.5, b) + st(1, c) + '</linearGradient>'; };
    var gH = function () { return dg('h1', '#FFFFFF', '#C09A4E', '#FFF0C4'); }, gO = function () { return dg('h2', '#E8CF98', '#7E602C', '#C4A466'); };
    var gS = function () { return '<linearGradient id="' + id + T + 'h3" x1="0" y1="0" x2="1" y2="0">' + st(0, '#FF9C84') + st(0.5, '#D9503F') + st(1, '#7A2316') + '</linearGradient>'; };
    var f = function (n) { return 'url(#' + id + T + n + ')'; };
    var ombra = function (m, op, soft) {
      return '<path d="' + m.d + '" fill="#000" fill-rule="evenodd" fill-opacity="' + op + '"/><path d="' + m.d + '" fill="#000" fill-rule="evenodd" fill-opacity="' + r3(op * 0.3) + '" stroke="#000" stroke-linejoin="round" stroke-opacity="' + r3(op * 0.3) + '" stroke-width="' + soft + '"/>';
    };
    // Sezione a due falde (dauphine): metà in luce, metà in ombra lungo l'asse
    var corpo = function (m, fill) {
      return '<path d="' + m.d + '" fill-rule="evenodd" fill="' + fill + '" stroke="#3B2A10" stroke-width=".0028" stroke-linejoin="round"/><path d="' + m.f + '" fill-rule="evenodd" fill="#000" fill-opacity=".34"/><path d="' + m.l + '" fill-rule="evenodd" fill="#FFF" fill-opacity=".2"/><path d="' + m.d + '" fill="none" stroke="#FFF" stroke-opacity=".8" stroke-width=".002" stroke-linejoin="round" transform="translate(-.0016 -.0016)"/>';
    };
    var pc = ' fill="#000" fill-opacity=".42"';
    var gP = function () { return '<radialGradient id="' + id + T + 'h4" cx=".32" cy=".28" r=".8">' + st(0, '#FFFFFF') + st(0.3, '#F1D98F') + st(0.7, '#A98938') + st(1, '#4E3A12') + '</radialGradient>'; };
    var perno = function () { return '<circle r=".047" cx=".009" cy=".013" fill="#000" fill-opacity=".45"/>'
      + '<circle r=".042" fill="' + f('h2') + '" stroke="#2A1D08" stroke-width=".003"/>'
      + '<circle r=".0385" fill="none" stroke="#FFF" stroke-opacity=".6" stroke-width=".0022" transform="translate(-.0012 -.0014)"/>'
      + '<circle r=".0335" fill="' + f('h1') + '" stroke="#3B2A10" stroke-width=".003"/><circle r=".027" fill="#1E1406"/><circle r=".0245" fill="' + f('h4') + '"/>'
      + '<ellipse cx="-.0075" cy="-.009" rx=".0085" ry=".005" fill="#FFF" fill-opacity=".85" transform="rotate(-38 -.0075 -.009)"/>'; };
    var sHand = function () { return '<path d="' + sec.d + '" fill="' + f('h3') + '"/><circle cy=".086" r=".017" fill="' + f('h3') + '" stroke="#5A1A10" stroke-width=".0018"/><circle cy=".086" r=".0065" fill="#1A0C08"/>'
      + '<circle r=".0155" fill="' + f('h3') + '" stroke="#5A1A10" stroke-width=".002"/><circle r=".0055" fill="#E8CF98"/><circle cx="-.004" cy="-.005" r=".0032" fill="#FFF" fill-opacity=".8"/>'; };
    T = 'a'; s += ruota('ore', ombra(ore, 0.6, 0.004), '', [0.494, 0.74]);
    T = 'b'; s += ruota('ore', corpo(ore, f('h2')), gO());
    T = 'c'; s += ruota('min', ombra(min, 0.5, 0.008), '', [1.234, 1.975]);
    T = 'd'; s += ruota('min', corpo(min, f('h1')), gH());
    T = 'e'; s += '<div style="' + LV + '">' + SV(gO() + gH() + gP(), perno()) + '</div>';
    T = 'f'; s += ruota('sec', '<path d="' + sec.d + '"' + pc + '/><circle cy=".086" r=".017"' + pc + '/>', '', [2.14, 3.29]);
    T = 'g'; s += ruota('sec', sHand(), gS());
    s += '</div>';
    return s;
  }

  /* ---------------- Meteo: cache e richiesta unica condivisa ---------------- */
  function leggiCache() {
    if (caricato) return;
    caricato = true;
    try {
      var o = JSON.parse(localStorage.getItem(CHIAVE) || 'null');
      if (o && isFinite(o.ora) && isFinite(o.temp) && Array.isArray(o.giorni)) {
        dati = { ora: +o.ora, temp: +o.temp, giorni: o.giorni.filter(function (g) { return g && isFinite(g.at) && isFinite(g.rise) && isFinite(g.set); }) };
        ultimo = Math.max(ultimo, dati.ora);
      }
    } catch (e) { dati = null; }
  }
  function meteoOra() {                      // quello che si può mostrare adesso, o null per ogni valore mancante
    var v = { temp: null, pop: null, rise: null, set: null };
    leggiCache();
    var now = Date.now();
    if (!dati || now - dati.ora > VALIDO || now < dati.ora - 60000) return v;
    v.temp = dati.temp;
    for (var i = 0; i < dati.giorni.length; i++) {
      var g = dati.giorni[i];
      if (g.at <= now && now < g.at + DAY + 3600e3) { v.pop = isFinite(g.pop) ? g.pop : null; v.rise = g.rise; v.set = g.set; }
    }
    return v;
  }
  function richiediMeteo() {
    leggiCache();
    var t = Date.now();
    if (inVolo || t - ultimo < ATTESA || typeof fetch !== 'function') return;
    ultimo = t; inVolo = true;
    var ctl = typeof AbortController === 'function' ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, TIMEOUT);
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON + '&current=temperature_2m'
      + '&daily=precipitation_probability_max,sunrise,sunset&forecast_days=2&timezone=Europe%2FRome&timeformat=unixtime';
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (j) {
      var d = j.daily, c = j.current && j.current.temperature_2m;
      if (typeof c !== 'number' || !isFinite(c) || !d || !Array.isArray(d.time)) throw new Error('dati');
      var giorni = d.time.map(function (x, i) {
        return { at: x * 1000, pop: d.precipitation_probability_max && d.precipitation_probability_max[i], rise: d.sunrise[i] * 1000, set: d.sunset[i] * 1000 };
      }).filter(function (g) { return isFinite(g.at) && isFinite(g.rise) && isFinite(g.set); });
      dati = { ora: Date.now(), temp: c, giorni: giorni };
      try { localStorage.setItem(CHIAVE, JSON.stringify(dati)); } catch (e) { /* spazio pieno o navigazione privata */ }
      registro.forEach(function (i) { if (i.meteo) mostraMeteo(i); });
    }).catch(function () { /* senza rete l'orologio funziona lo stesso */ })
      .then(function () { clearTimeout(tm); inVolo = false; });
  }

  /* ---------------- Aggiornamento dei contatori e delle lancette ---------------- */
  function imposta(inst, k, attr, val) {
    var l = inst.rif[k];
    if (l) for (var i = 0; i < l.length; i++) l[i].setAttribute(attr, val);
  }
  function mostraMeteo(inst) {
    var v = inst.meteo ? meteoOra() : { temp: null, pop: null, rise: null, set: null };
    var tx = v.temp == null ? '-' : (Math.round(v.temp) || 0) + '°';
    var px = v.pop == null ? '-' : Math.round(v.pop) + '%';
    var sz = function (t) { return Math.min(0.066, 0.163 / largo(t)); };
    var q = function (n, lo, hi) { return Math.max(0, Math.min(1, (n - lo) / (hi - lo))); };
    imposta(inst, 'txt', 'd', cifre(tx, SUBS.t[0], SUBS.t[1], sz(tx)) + cifre(px, SUBS.p[0], SUBS.p[1], sz(px)));
    imposta(inst, 'arct', 'd', v.temp == null ? '' : arco(SUBS.t, RS, 0, 360 * q(v.temp, -10, 40)));
    imposta(inst, 'arcp', 'd', v.pop == null ? '' : arco(SUBS.p, RS, 0, 360 * q(v.pop, 0, 100)));
    var h24 = function (ms) { var d = new Date(ms); return (d.getHours() + d.getMinutes() / 60 - 12) * 15; };
    imposta(inst, 'arcg', 'd', v.rise == null ? '' : arco(SUBS.g, RS, h24(v.rise), h24(v.set)));
  }
  function ruotaDiv(inst, k, deg) {
    var l = inst.rif[k];
    if (l) for (var i = 0; i < l.length; i++) l[i].style.transform = 'rotate(' + deg + 'deg)';
  }
  function mostraLuna(inst, ms) {
    var blocco = Math.floor(ms / 600e3);     // la fase cambia pianissimo: ogni 10 minuti basta
    if (blocco === inst.blocco) return;
    inst.blocco = blocco;
    var m = lunaA(ms);
    imposta(inst, 'lunaLit', 'd', sagomaLuna(m));
    CRATERI.forEach(function (c, i) {
      var l = craterInLuce(c, m);
      imposta(inst, 'cl' + i, 'opacity', l ? 1 : 0); imposta(inst, 'cd' + i, 'opacity', l ? 0 : 1);
    });
    inst.luna = m;
  }
  function aggiorna(inst, d) {
    var h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    var ore = r3(((h % 12) + m / 60 + s / 3600) * 30), min = r3((m + s / 60) * 6), g24 = r3((h + m / 60 - 12) * 15);
    if (!inst.anims) {                       // senza Web Animations: style.transform sui div, una volta al secondo
      ruotaDiv(inst, 'ore', ore); ruotaDiv(inst, 'min', min); ruotaDiv(inst, 'sec', r3(s * 6));
    }
    var et = 'Orologio: ore ' + pad2(h) + ':' + pad2(m);
    if (et !== inst.et) {                    // al minuto: etichetta, segno delle 24 ore, luna
      inst.et = et; inst.lab.setAttribute('aria-label', et);
      var q1 = pt(g24, 0.104, 0.5, 0.735), q2 = pt(g24, 0.128, 0.5, 0.735), dm = 'M' + q1 + 'L' + q2;
      imposta(inst, 'm24', 'd', dm);
      mostraLuna(inst, d.getTime());
    }
  }

  /* ---------------- Secondi: animazione lineare di 60 s ---------------- */
  function movRidotto() { return !!(mql && mql.matches); }
  function easing() { return movRidotto() ? 'steps(60, end)' : 'linear'; }
  // Ore, minuti e secondi sono animazioni lineari (43200 s, 3600 s, 60 s) sincronizzate all'ora vera:
  // nessun cambio di attributo ogni secondo, quindi nessun layout ripetuto.
  var PERIODI = { ore: 43200000, min: 3600000, sec: 60000 };
  function creaAnim(inst) {
    var n0 = inst.rif.sec;
    if (!n0 || !n0[0] || typeof n0[0].animate !== 'function') { inst.anims = null; return; }   // ripiego: style.transform al secondo
    var kf = [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }];
    inst.anims = [];
    Object.keys(PERIODI).forEach(function (k) {
      inst.rif[k].forEach(function (n) {
        var a = n.animate(kf, { duration: PERIODI[k], iterations: Infinity, easing: k === 'sec' ? easing() : 'linear' });
        a.pause(); inst.anims.push({ a: a, k: k });
      });
    });
  }
  function sincro(inst, d, forza) {
    if (!inst.anims) return;
    var s = d.getSeconds() + d.getMilliseconds() / 1000;
    var t = { sec: s * 1000, min: (d.getMinutes() * 60 + s) * 1000, ore: ((d.getHours() % 12) * 3600 + d.getMinutes() * 60 + s) * 1000 };
    inst.anims.forEach(function (x) {
      var per = PERIODI[x.k], diff = (((x.a.currentTime || 0) - t[x.k] + per / 2) % per + per) % per - per / 2;   // scarto dall'ora vera
      if (forza || Math.abs(diff) > 150) x.a.currentTime = t[x.k];
      if (!inst.ora && x.a.playState !== 'running') x.a.play();                  // con ora simulata resta ferma sul secondo
    });
  }
  function adesso(inst) { return inst.ora ? inst.ora() : new Date(); }

  /* ---------------- Ciclo di vita ---------------- */
  function prossimo(inst) {
    var passo = inst.anims ? 60000 : 1000;      // con le animazioni basta svegliarsi al minuto
    inst.timer = setTimeout(function () { inst.timer = 0; tick(inst); }, passo - (Date.now() % passo) + 8);
  }
  function tick(inst) {
    if (!inst.vivo) return;
    if (inst.visto && !inst.svg.isConnected) { smonta(inst); return; }          // la sezione è stata ridisegnata
    var d = adesso(inst);
    aggiorna(inst, d); sincro(inst, d, !!inst.ora);
    if (inst.meteo) richiediMeteo();
    if (inst.meteo && Date.now() - inst.letto > 60000) { inst.letto = Date.now(); mostraMeteo(inst); }
    prossimo(inst);
  }
  function avvia(inst) {
    var d = adesso(inst);
    inst.blocco = null; inst.et = '';
    aggiorna(inst, d); sincro(inst, d, true);
    if (inst.meteo) { richiediMeteo(); mostraMeteo(inst); inst.letto = Date.now(); }
    clearTimeout(inst.timer); prossimo(inst);
  }
  function ferma(inst) {
    clearTimeout(inst.timer); inst.timer = 0;
    if (inst.anims) inst.anims.forEach(function (x) { x.a.pause(); });
  }
  function valuta(inst) {
    if (!inst.vivo) return;
    var on = !document.hidden && inst.dentro;
    if (on && !inst.on) { inst.on = true; avvia(inst); }
    else if (!on && inst.on) { inst.on = false; ferma(inst); }
  }
  function spazza() {                         // toglie le istanze il cui disegno non è più nella pagina
    registro.slice().forEach(function (i) { if (i.visto && !i.svg.isConnected) smonta(i); });
  }
  function suVisibilita() { spazza(); registro.slice().forEach(valuta); }
  function suMovimento() {
    registro.forEach(function (i) {
      if (!i.anims) return;
      i.anims.forEach(function (x) { if (x.k === 'sec') try { x.a.effect.updateTiming({ easing: easing() }); } catch (e) { /* vecchi browser */ } });
    });
  }
  function globali_(on) {
    if (on === globali) return;
    globali = on;
    var f = on ? 'addEventListener' : 'removeEventListener';
    document[f]('visibilitychange', suVisibilita);
    if (!mql && w.matchMedia) mql = w.matchMedia('(prefers-reduced-motion: reduce)');
    if (mql) { if (mql[f]) mql[f]('change', suMovimento); else if (on) mql.addListener(suMovimento); else mql.removeListener(suMovimento); }
  }
  function smonta(inst) {
    if (!inst.vivo) return;
    inst.vivo = false; inst.on = false;
    clearTimeout(inst.timer); inst.timer = 0;
    if (inst.io) { inst.io.disconnect(); inst.io = null; }
    if (inst.anims) { inst.anims.forEach(function (x) { x.a.cancel(); }); inst.anims = null; }
    var i = registro.indexOf(inst);
    if (i >= 0) registro.splice(i, 1);
    if (!registro.length) globali_(false);
    if (inst.svg.parentNode === inst.el) inst.el.removeChild(inst.svg);
    inst.rif = {};
  }

  w.orologioSmonta = function (el) {
    registro.slice().forEach(function (i) { if (i.el === el) smonta(i); });
  };
  w.orologioMonta = function (el, opzioni) {
    if (!el) return null;
    var op = opzioni || {};
    w.orologioSmonta(el);                     // un solo ciclo per elemento, anche se si monta due volte
    spazza();
    var id = 'or' + (++uid) + '-';
    el.innerHTML = svgTesto(id);
    var root = el.firstChild, svg = root.firstChild;
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('style', 'display:block;width:100%;height:auto;max-width:100%');  // angoli e ombra del riquadro sono nel CSS della pagina (.og-clock)
    var inst = { el: el, svg: root, lab: svg, ora: typeof op.ora === 'function' ? op.ora : null, meteo: op.meteo !== false, vivo: true, on: false, dentro: true,
      timer: 0, anims: null, rif: {}, visto: root.isConnected, aOre: null, aMin: null, et: '', blocco: null, letto: 0, io: null };
    Array.prototype.forEach.call(root.querySelectorAll('[data-r]'), function (n) {
      var k = n.getAttribute('data-r');
      (inst.rif[k] = inst.rif[k] || []).push(n);
    });
    if (!registro.length) globali_(true);
    registro.push(inst);
    creaAnim(inst);
    mostraMeteo(inst);
    aggiorna(inst, adesso(inst));
    if (typeof IntersectionObserver === 'function') {
      inst.io = new IntersectionObserver(function (es) {
        inst.dentro = es[es.length - 1].isIntersecting;
        if (inst.visto && !root.isConnected) { inst.dentro = false; valuta(inst); return; }   // staccato: in pausa; se ritorna riparte, altrimenti lo toglie spazza()
        inst.visto = inst.visto || root.isConnected;
        valuta(inst);
      });
      inst.io.observe(el);
    }
    valuta(inst);
    return { smonta: function () { smonta(inst); } };
  };
  w.orologioMonta.attivi = function () { return registro.length; };   // diagnostica: istanze vive
})(window);
