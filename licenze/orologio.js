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

  var LAT = 45.07, LON = 7.69;               // Torino centro, come nell'originale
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

  /* ---------------- La luna (Meeus, cap. 49), come nell'originale ---------------- */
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
  // Sagoma della parte illuminata in un quadrato 0..1 (disco di diametro 1)
  function sagomaLuna(m) {
    var c = 0.276, t = (1 - 2 * Math.min(1, Math.max(0, m.lit))) * 0.5, q = function (n) { return m.waxing ? n : 1 - n; };
    var e = [['M', 0.5, 0], ['C', q(0.5 + t * 0.5523), 0, q(0.5 + t), 0.5 - c, q(0.5 + t), 0.5], ['C', q(0.5 + t), 0.5 + c, q(0.5 + t * 0.5523), 1, 0.5, 1],
      ['C', q(0.5 + c), 1, q(1), 0.5 + c, q(1), 0.5], ['C', q(1), 0.5 - c, q(0.5 + c), 0, 0.5, 0], ['Z']];
    return e.map(function (s) { return s[0] + s.slice(1).map(r3).join(' '); }).join('');
  }

  /* ---------------- Cifre a tratto (stessa geometria dell'originale) ---------------- */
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
  function mano(pts, fessura) { return { d: contorno(pts) + (fessura ? contorno(fessura) : ''), f: meta(pts) + (fessura ? meta(fessura) : '') }; }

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

    s += '<svg><defs>';
    s += '<linearGradient id="' + id + 'bx" x1="0" y1="0" x2="0" y2="1">' + st(0, '#3A3129') + st(1, '#110E0C') + '</linearGradient>';
    s += cuoreGrad('ca', st(0, '#FFFFFF'), st(0.25, '#E3E1DC'), st(0.5, '#7E7A73') + st(0.72, '#1B1917') + st(1, '#B9B5AC'));          // lunetta: luce in alto a sinistra, ombra in basso a destra
    s += cuoreGrad('cb', st(0, '#1B1916'), st(0.5, '#77716A'), st(1, '#E8E2D4'));                                // smusso interno, luce inversa
    s += '<radialGradient id="' + id + 'qd" cx=".42" cy=".36" r=".78">' + st(0, '#33230F') + st(0.5, '#1A120A') + st(0.86, '#0C0705') + st(1, '#050302') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'vl" cx=".3" cy=".24" r=".5">' + st(0, '#9A7440', 0.2) + st(1, '#9A7440', 0) + '</radialGradient>';
    s += '<radialGradient id="' + id + 'ln" cx=".5" cy=".5" r=".5">' + st(0.7, '#000', 0) + st(1, '#000', 0.5) + '</radialGradient>';
    s += '<linearGradient id="' + id + 'or" gradientUnits="userSpaceOnUse" x1=".15" y1=".1" x2=".85" y2=".9">' + st(0, '#FFF6DC') + st(0.5, '#C39B4F') + st(1, '#FFF0C4') + '</linearGradient>';
    s += cuoreGrad('oh', st(0, '#FFFFFF'), st(0.5, '#C09A4E'), st(1, '#FFF0C4'));                               // lancetta minuti (livello alto)
    s += cuoreGrad('o2', st(0, '#E8CF98'), st(0.5, '#7E602C'), st(1, '#C4A466'));                               // lancetta ore (livello basso)
    s += '<linearGradient id="' + id + 'rb" gradientUnits="userSpaceOnUse" x1=".2" y1=".3" x2=".8" y2=".8">' + st(0, '#FF8A6E') + st(1, '#98301F') + '</linearGradient>';
    s += '<linearGradient id="' + id + 'rs" x1="0" y1="0" x2="1" y2="0">' + st(0, '#FF9C84') + st(0.5, '#D9503F') + st(1, '#7A2316') + '</linearGradient>';
    s += cuoreGrad('vt', st(0, '#FFFFFF', 0.8), st(0.45, '#FFFFFF', 0.3), st(1, '#FFFFFF', 0.22));
    s += '<linearGradient id="' + id + 'v2" x1="0" y1="0" x2="1" y2="1">' + st(0, '#FFFFFF', 0.1) + st(1, '#FFFFFF', 0.5) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'is" x1="0" y1="0" x2="1" y2="1">' + st(0, '#000', 0.95) + st(0.45, '#000', 0.25) + st(1, '#000', 0) + '</linearGradient>';
    s += '<radialGradient id="' + id + 'cp" cx=".34" cy=".28" r=".75">' + st(0, '#FFFFFF', 0.16) + st(0.55, '#FFFFFF', 0.03) + st(1, '#FFFFFF', 0) + '</radialGradient>';
    s += '<radialGradient id="' + id + 'lu" cx=".38" cy=".34" r=".75">' + st(0, '#FFFFFF') + st(0.5, '#DDD6C4') + st(1, '#9C8552') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'cr" cx=".5" cy=".5" r=".5">' + st(0, '#5C4A28', 0.7) + st(0.8, '#7C6A44', 0.5) + st(1, '#7C6A44', 0) + '</radialGradient>';
    s += '<linearGradient id="' + id + 'cl" x1="0" y1="0" x2="1" y2="1">' + st(0, '#FFFFFF', 0) + st(1, '#FFFFFF', 0.65) + '</linearGradient>';
    s += '<linearGradient id="' + id + 'ic" x1="0" y1="0" x2="1" y2="1">' + st(0, '#000', 0.98) + st(0.5, '#000', 0.2) + st(1, '#F2DDB0', 0.5) + '</linearGradient>';
    s += '<radialGradient id="' + id + 'pn" cx=".35" cy=".3" r=".75">' + st(0, '#FFFFFF') + st(0.45, '#D8B867') + st(1, '#6B5120') + '</radialGradient>';
    s += '<radialGradient id="' + id + 'om" cx=".5" cy=".5" r=".5">' + st(0.8, '#000', 0.55) + st(1, '#000', 0) + '</radialGradient>';
    s += '<clipPath id="' + id + 'cc"><path data-r="lunaClip" d=""/></clipPath>';
    s += '</defs>';

    // Riquadro scuro arrotondato
    s += '<rect width="1000" height="1000" rx="78" fill="' + u('bx') + '"/>';
    s += '<rect x="1.5" y="1.5" width="997" height="997" rx="76.5" fill="none" stroke="#FFF3D6" stroke-opacity=".11" stroke-width="3"/>';
    s += '<g transform="translate(60 60) scale(880)">';
    // Ombra della cassa sul riquadro (senza filtri)
    s += '<circle cx=".5" cy=".535" r=".56" fill="' + u('om') + '"/>';
    // Cassa: lunetta in acciaio con smusso
    s += '<circle cx=".5" cy=".5" r=".4838" fill="none" stroke="' + u('ca') + '" stroke-width=".0325"/>';
    s += '<circle cx=".5" cy=".5" r=".4725" fill="none" stroke="' + u('cb') + '" stroke-width=".009"/>';
    s += '<circle cx=".5" cy=".5" r=".4995" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".002"/>';
    s += '<circle cx=".5" cy=".5" r=".4668" fill="none" stroke="#000" stroke-opacity=".75" stroke-width=".004"/>';

    // Quadrante (coordinate dell'originale, ridotte per stare dentro la lunetta)
    s += '<g transform="translate(.5 .5) scale(.935) translate(-.5 -.5)">';
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('qd') + '"/>';
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('vl') + '"/>';                                              // brunito caldo, tenue
    s += '<circle cx=".5" cy=".5" r=".5" fill="none" stroke="' + u('is') + '" stroke-width=".06"/>';    // ombra interna della cassa, netta in alto a sinistra
    s += '<circle cx=".5" cy=".5" r=".5" fill="' + u('ln') + '"/>';
    // Binario dei minuti: due anelli sottili e 120 tacche
    s += '<circle cx=".5" cy=".5" r=".4805" fill="none" stroke="#D9BE84" stroke-opacity=".35" stroke-width=".003"/>';
    s += '<circle cx=".5" cy=".5" r=".426" fill="none" stroke="#D9BE84" stroke-opacity=".3" stroke-width=".003"/>';
    s += '<circle cx=".5" cy=".5" r=".452" pathLength="120" transform="rotate(-90 .5 .5)" fill="none" stroke="#D9BE84" stroke-opacity=".6" stroke-width=".03" stroke-dasharray=".16 .84" stroke-dashoffset=".08"/>';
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

    // Contatori: disco incavato, anello di 30 tacche
    var cont = function (c) {
      var o = '<circle cx="' + c[0] + '" cy="' + c[1] + '" r=".1245" fill="#080503" fill-opacity=".75"/>';
      o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r=".126" fill="none" stroke="' + u('ic') + '" stroke-width=".011"/>';
      o += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r=".108" pathLength="30" transform="rotate(-90 ' + c[0] + ' ' + c[1] + ')" fill="none" stroke="#D9BE84" stroke-opacity=".5" stroke-width=".022" stroke-dasharray=".12 .88" stroke-dashoffset=".06"/>';
      return o;
    };
    s += cont(SUBS.t) + cont(SUBS.p) + cont(SUBS.g);
    // Archi rossi dentellati (riempiti dai dati): base piena sottile + denti
    ['t', 'p', 'g'].forEach(function (k) {
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="#000" stroke-opacity=".45" stroke-width=".03" transform="translate(.003 .005)"/>';
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="' + u('rb') + '" stroke-width=".012" stroke-linecap="round"/>';
      s += '<path data-r="arc' + k + '" d="" fill="none" stroke="' + u('rb') + '" stroke-width=".026" stroke-dasharray=".0072 .0046"/>';
    });
    // Segno delle 24 ore sul bordo (mezzogiorno in alto)
    s += '<g transform="translate(.5 .735)"><g data-r="m24"><path d="M0 -.1L0 -.142" stroke="#000" stroke-opacity=".5" stroke-width=".014" stroke-linecap="round" transform="translate(.003 .004)"/><path d="M0 -.1L0 -.142" stroke="' + u('rb') + '" stroke-width=".011" stroke-linecap="round"/></g></g>';

    // Luna: oblò, disco spento, parte illuminata, crateri, ombreggiatura sferica
    s += '<circle cx=".5" cy=".735" r=".0895" fill="#090604" stroke="#000" stroke-opacity=".6" stroke-width=".006"/>';
    s += '<g transform="translate(' + r3(0.5 - MR) + ' ' + r3(0.735 - MR) + ') scale(' + MR * 2 + ')">';
    s += '<circle cx=".5" cy=".5" r=".5" fill="#2A2217"/>';
    s += '<path data-r="lunaLit" d="" fill="' + u('lu') + '"/>';
    s += '<g clip-path="' + u('cc') + '">';
    [[0.67, 0.63, 0.13], [0.63, 0.27, 0.07], [0.44, 0.5, 0.04], [0.4, 0.76, 0.06], [0.33, 0.33, 0.08], [0.2, 0.55, 0.05]].forEach(function (c) {
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + u('cr') + '"/><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="none" stroke="' + u('cl') + '" stroke-width=".014"/>';
    });
    s += '</g><circle cx=".5" cy=".5" r=".5" fill="' + u('ln') + '"/></g>';
    s += '<circle cx=".5" cy=".735" r=".0845" fill="none" stroke="' + u('or') + '" stroke-width=".014"/>';
    s += '<circle cx=".5" cy=".735" r=".0755" fill="none" stroke="#000" stroke-opacity=".55" stroke-width=".005"/>';
    s += '<circle cx=".5" cy=".735" r=".0935" fill="none" stroke="#000" stroke-opacity=".5" stroke-width=".005"/>';

    // Numeri in rilievo: ombra a strati, bordo scuro, oro, filo di luce
    var NC = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
    s += '<path id="' + id + 'n" d="' + N + '" ' + NC + ' transform="translate(.008 .012)" stroke="#000" stroke-opacity=".3" stroke-width=".03"/>';
    s += '<path d="' + N + '" ' + NC + ' transform="translate(.007 .011)" stroke="#000" stroke-opacity=".9" stroke-width=".0245"/>';
    s += '<path d="' + N + '" ' + NC + ' stroke="#3B2A10" stroke-width=".0255"/>';
    s += '<path d="' + N + '" ' + NC + ' stroke="' + u('or') + '" stroke-width=".0215"/>';
    s += '<path d="' + N + '" ' + NC + ' stroke="#FFF9E6" stroke-opacity=".95" stroke-width=".007" transform="translate(-.003 -.004)"/>';
    // Cifre dei contatori (temperatura e pioggia)
    s += '<path data-r="txt" d="" ' + NC + ' transform="translate(.004 .006)" stroke="#000" stroke-opacity=".6" stroke-width=".016"/>';
    s += '<path data-r="txt" d="" ' + NC + ' stroke="' + CREMA + '" stroke-width=".0115"/>';
    s += '<path data-r="txt" d="" ' + NC + ' stroke="#FFF" stroke-opacity=".5" stroke-width=".0035" transform="translate(-.0016 -.002)"/>';
    s += '</g>';   // fine quadrante

    // Vetro bombato: falce di luce in alto a sinistra e rimando in basso a destra, cupola tenue
    s += '<circle cx=".5" cy=".5" r=".4668" fill="' + u('cp') + '"/>';
    s += '<path d="M.04 .39A.47 .47 0 0 1 .74 .09L.62 .17Q.27 .27 .13 .6Q.06 .5 .04 .39Z" fill="' + u('vt') + '"/>';       // fascia chiara in alto a sinistra, bordo netto
    s += '<path d="M.955 .64A.47 .47 0 0 1 .6 .955Q.76 .85 .955 .64Z" fill="' + u('v2') + '"/>';                        // rimando in basso a destra
    s += '<circle cx=".5" cy=".5" r=".4605" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".006" stroke-dasharray=".9 2" stroke-dashoffset="-2.15"/>';

    // Lancette, in primo piano: ore (sotto), minuti, perno, secondi (sopra)
    s += '<g transform="translate(.5 .5) scale(.935)">';
    var ombra = function (k, m, dx, dy) {
      return '<g transform="translate(' + dx + ' ' + dy + ')" fill="#000" stroke="#000" stroke-linejoin="round"><g data-r="' + k + '"><path d="' + m.d + '" fill-rule="evenodd" fill-opacity=".55" stroke="none"/></g></g>';
    };
    var corpo = function (k, m, fill) {
      return '<g data-r="' + k + '"><path d="' + m.d + '" fill-rule="evenodd" fill="' + fill + '" stroke="#3B2A10" stroke-width=".0028" stroke-linejoin="round"/><path d="' + m.f + '" fill-rule="evenodd" fill="#000" fill-opacity=".2"/><path d="' + m.d + '" fill="none" stroke="#FFF" stroke-opacity=".8" stroke-width=".002" stroke-linejoin="round" transform="translate(-.0016 -.0016)"/></g>';
    };
    s += ombra('ore', ore, 0.007, 0.011) + corpo('ore', ore, u('o2'));
    s += ombra('min', min, 0.017, 0.027) + corpo('min', min, u('oh'));
    // Perno centrale rifinito
    s += '<circle r=".046" cx=".008" cy=".012" fill="#000" fill-opacity=".3"/>';
    s += '<circle r=".04" fill="' + u('oh') + '" stroke="#3B2A10" stroke-width=".003"/>';
    s += '<circle r=".031" fill="#2A1E0C"/>';
    s += '<circle r=".027" fill="' + u('pn') + '"/>';
    s += '<circle r=".027" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".002" transform="translate(-.001 -.001)"/>';
    s += '<circle r=".011" fill="#3B2A10" fill-opacity=".7"/>';
    // Secondi: sottile, lunga come i minuti, con contrappeso; ombra sfalsata
    s += '<g transform="translate(.03 .046)" opacity=".5"><g data-r="sec"><path d="' + sec.d + '" fill="#000"/><circle cy=".086" r=".017" fill="#000"/></g></g>';
    s += '<g data-r="sec"><path d="' + sec.d + '" fill="' + u('rs') + '"/>';
    s += '<circle cy=".086" r=".017" fill="' + u('rs') + '" stroke="#5A1A10" stroke-width=".0018"/><circle cy=".086" r=".0065" fill="#1A0C08"/>';
    s += '<circle r=".0155" fill="' + u('rs') + '" stroke="#5A1A10" stroke-width=".002"/><circle r=".0055" fill="#E8CF98"/></g>';
    s += '</g></g></svg>';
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
  function mostraLuna(inst, ms) {
    var blocco = Math.floor(ms / 600e3);     // la fase cambia pianissimo: ogni 10 minuti basta
    if (blocco === inst.blocco) return;
    inst.blocco = blocco;
    var d = sagomaLuna(lunaA(ms));
    imposta(inst, 'lunaLit', 'd', d); imposta(inst, 'lunaClip', 'd', d);
  }
  function aggiorna(inst, d) {
    var h = d.getHours(), m = d.getMinutes(), s = d.getSeconds();
    var ore = r3(((h % 12) + m / 60 + s / 3600) * 30), min = r3((m + s / 60) * 6), g24 = r3((h + m / 60 - 12) * 15);
    if (!inst.anims) {                       // senza Web Animations: attributo transform, una volta al secondo
      if (ore !== inst.aOre) { inst.aOre = ore; imposta(inst, 'ore', 'transform', 'rotate(' + ore + ')'); }
      if (min !== inst.aMin) { inst.aMin = min; imposta(inst, 'min', 'transform', 'rotate(' + min + ')'); }
      imposta(inst, 'sec', 'transform', 'rotate(' + r3(s * 6) + ')');
    }
    var et = 'Orologio: ore ' + pad2(h) + ':' + pad2(m);
    if (et !== inst.et) {                    // al minuto: etichetta, segno delle 24 ore, luna
      inst.et = et; inst.svg.setAttribute('aria-label', et);
      imposta(inst, 'm24', 'transform', 'rotate(' + g24 + ')');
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
    if (!n0 || !n0[0] || typeof n0[0].animate !== 'function') { inst.anims = null; return; }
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
    var svg = el.firstChild;
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('viewBox', '0 0 1000 1000');
    svg.setAttribute('role', 'img');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('style', 'display:block;width:100%;height:auto;max-width:100%;border-radius:7.8%;box-shadow:0 .9% 2.2% rgba(0,0,0,.5),0 .2% .5% rgba(0,0,0,.6)');
    var inst = { el: el, svg: svg, ora: typeof op.ora === 'function' ? op.ora : null, meteo: op.meteo !== false, vivo: true, on: false, dentro: true,
      timer: 0, anims: null, rif: {}, visto: svg.isConnected, aOre: null, aMin: null, et: '', blocco: null, letto: 0, io: null };
    Array.prototype.forEach.call(svg.querySelectorAll('[data-r]'), function (n) {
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
        if (inst.visto && !svg.isConnected) { smonta(inst); return; }
        inst.visto = inst.visto || svg.isConnected;
        valuta(inst);
      });
      inst.io.observe(el);
    }
    valuta(inst);
    return { smonta: function () { smonta(inst); } };
  };
  w.orologioMonta.attivi = function () { return registro.length; };   // diagnostica: istanze vive
})(window);
