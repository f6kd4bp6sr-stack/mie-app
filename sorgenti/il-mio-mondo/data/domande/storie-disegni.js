/* 🌙 Raccontami una storia: i disegni animati (uno per storia). Fanno da copertina del libro nella libreria
   e da scena nel lettore. Solo forme disegnate qui: nessuna immagine esterna, nessun marchio, nessun testo lungo.

   ===================== FORMATO (per chi disegna le storie nuove) =====================
   ST_DISEGNI.<id della storia> = { svg: '…', f: [0, 2, 4, 6] }
   - Tela: viewBox 0 0 400 240 (5:3). Il primo elemento è lo sfondo pieno: <rect width="400" height="240" fill="…"/>.
     Tutto deve stare dentro la tela; i bordi (10 px) possono venire tagliati nella copertina: niente di importante lì.
     In basso a sinistra del lettore c'è l'avatar (circa 70×70): lasciare libero quell'angolo dei personaggi principali.
   - Momenti (scene): fino a 4, nei gruppi <g class="f1">…</g>, <g class="f2">…</g>, <g class="f3">…</g>, <g class="f4">…</g>.
     Ciò che sta fuori dai gruppi fN (cielo, terreno, casa…) si vede sempre; si vede un momento alla volta, con dissolvenza.
     Un elemento può stare in più momenti: class="f2 f3". La copertina della libreria mostra sempre f1: deve dire subito
     di che storia si tratta.
   - «f»: da quale paragrafo (contando da 0) comincia ogni momento, in ordine: [0, 2, 4, 6] per 4 momenti su 8 paragrafi.
     Il primo è sempre 0 e l'ultimo deve essere minore del numero di paragrafi (lo controlla tools/controlla.py:
     scrivere «f» subito dopo la graffa, prima di «svg», come nell'esempio).
     Se «f» manca, i momenti f1…fN trovati nel disegno si dividono da soli in parti uguali lungo i paragrafi.
     Le 24 storie di prima hanno due momenti e il vecchio campo «f2» (paragrafo in cui comincia f2): restano così.
   - Stile: forme piatte, contorno scuro con SD_I (stroke #33304a, spessore 3, angoli arrotondati), colori pieni,
     niente sfumature pesanti né filtri (iPad leggero). Massimo circa 60 elementi per momento.
   - Tavolozza: contorno #33304a · notte #23265c #2f3a78 #4a4a86 · cielo #8fd3ff #bfe8ff · prato #6cc24a #4f9a6a ·
     terra/legno #c9905f #9b6a3c #d9a773 · pelle #ffd9b8 · capelli #7a4a2a · rosa #ff7a9c #ff5c8a · giallo #ffd23f ·
     luna/luce #fff5cf · verde acqua #4bc0a8 · azzurro #5aa9ff #dcedff · viola #a879ff · rosso #e5484d · arancio #ff9f43.
   - Animazioni (facoltative, leggere): classi sd-… di css/storie.css (sd-float, sd-sway, sd-twinkle, sd-glow, sd-pop,
     sd-drift, sd-wave, sd-puff, sd-rain, sd-spin, sd-spinslow, sd-heart, sd-ring, sd-shake, sd-tap, sd-dash, sd-bar,
     sd-gomma); ritardo con style="animation-delay:.5s". Al massimo 3-4 elementi animati per momento. Con «Riduci
     movimento» si fermano da sole; nella libreria le copertine stanno ferme.
   - Testi nel disegno: evitarli (al massimo un numero o una parola corta, font-family="system-ui,sans-serif").
   - Aiuti già pronti: SD_I (contorno), SD_STELLE (sette stelline per i cieli di notte).

   Esempio (4 momenti su 8 paragrafi):
   s25: { f: [0, 2, 4, 6], svg:
     '<rect width="400" height="240" fill="#8fd3ff"/><rect y="186" width="400" height="54" fill="#6cc24a"/>' +   // sempre
     '<g class="f1"><circle cx="320" cy="56" r="26" fill="#ffd23f"/></g>' +                                         // inizio: il sole
     '<g class="f2"><path class="sd-sway" d="M200 190 v-70" ' + SD_I + '/></g>' +                                   // il seme diventa piantina
     '<g class="f3 f4"><circle cx="200" cy="110" r="24" fill="#ff7a9c" ' + SD_I + '/></g>' +                        // il fiore (anche nel 4)
     '<g class="f4"><rect width="400" height="240" fill="#23265c" opacity=".55"/>' + SD_STELLE + '</g>' },          // la sera
*/
const SD_I = 'stroke="#33304a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const SD_STELLE = [[30, 26], [92, 14], [150, 40], [214, 18], [262, 44], [318, 20], [372, 38]].map((p, k) => '<circle class="sd-twinkle" style="animation-delay:' + (k * 0.37).toFixed(2) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="#fff"/>').join('');
const ST_DISEGNI = {
  /* 💬 Il gruppo senza di me: pioggia alla finestra, il tablet che si accende; poi smette di piovere e arrivano i palloncini */
  s01: { f2: 4, svg:
    '<rect width="400" height="240" fill="#4a4a86"/><rect y="176" width="400" height="64" fill="#c9905f"/>' +
    '<rect x="34" y="26" width="132" height="112" rx="8" fill="#7f95c9" ' + SD_I + '/>' +
    '<g class="f1">' + [48, 70, 92, 114, 136, 152].map((x, k) => '<path class="sd-rain" style="animation-delay:' + (k * 0.21).toFixed(2) + 's" d="M' + x + ' 34 l-6 18" stroke="#dcedff" stroke-width="3" stroke-linecap="round"/>').join('') + '</g>' +
    '<g class="f2"><rect x="36" y="28" width="128" height="108" rx="6" fill="#2f3a78"/><circle cx="118" cy="66" r="20" fill="#fff5cf"/><circle cx="110" cy="60" r="18" fill="#2f3a78"/>' + '<circle class="sd-twinkle" cx="64" cy="54" r="2.5" fill="#fff"/><circle class="sd-twinkle" style="animation-delay:.6s" cx="84" cy="104" r="2.5" fill="#fff"/><circle class="sd-twinkle" style="animation-delay:1.1s" cx="142" cy="108" r="2.5" fill="#fff"/></g>' +
    '<path d="M100 26 v112 M34 82 h132" ' + SD_I + ' fill="none"/>' +
    '<ellipse cx="236" cy="204" rx="150" ry="24" fill="#ff7a9c" ' + SD_I + '/><ellipse cx="236" cy="204" rx="112" ry="15" fill="none" stroke="#ffd3de" stroke-width="4" stroke-dasharray="6 9"/>' +
    '<ellipse cx="150" cy="186" rx="34" ry="14" fill="#ffd23f" ' + SD_I + '/>' +
    '<g transform="rotate(-10 250 150)"><rect x="196" y="108" width="112" height="78" rx="10" fill="#33304a"/><rect class="sd-glow" x="204" y="116" width="96" height="62" rx="5" fill="#dcedff"/>' +
    '<g class="f1"><rect x="212" y="124" width="62" height="9" rx="4" fill="#a879ff"/><rect x="212" y="139" width="44" height="9" rx="4" fill="#b9c6e6"/><rect x="212" y="154" width="54" height="9" rx="4" fill="#b9c6e6"/></g>' +
    '<g class="f2"><circle cx="228" cy="146" r="11" fill="#ff7a9c"/><circle cx="252" cy="140" r="11" fill="#ffd23f"/><circle cx="276" cy="148" r="11" fill="#4bc0a8"/></g></g>' +
    '<g class="f1 sd-pop"><circle cx="322" cy="88" r="24" fill="#ff5c8a" ' + SD_I + '/><text x="322" y="97" text-anchor="middle" font-size="24" font-weight="900" font-family="system-ui,sans-serif" fill="#fff">14</text></g>' +
    '<g class="f2">' + [[300, 92, '#ff7a9c', 0], [334, 72, '#ffd23f', .5], [362, 100, '#4bc0a8', 1]].map(b => '<g class="sd-float" style="animation-delay:' + b[3] + 's"><path d="M' + b[0] + ' ' + (b[1] + 20) + ' q6 22 -4 46" fill="none" stroke="#fff" stroke-width="2"/><ellipse cx="' + b[0] + '" cy="' + b[1] + '" rx="16" ry="20" fill="' + b[2] + '" ' + SD_I + '/></g>').join('') + '</g>' },

  /* 🎮 L'amico di Roblox: la casa sull'albero a cubetti e il tappeto volante; poi lo scudo che blocca le domande */
  s02: { f2: 5, svg:
    '<rect width="400" height="240" fill="#8fd3ff"/><rect y="186" width="400" height="54" fill="#6cc24a"/><rect y="186" width="400" height="10" fill="#57a83a"/>' +
    '<g class="sd-drift"><rect x="40" y="30" width="56" height="18" fill="#fff"/><rect x="56" y="18" width="30" height="14" fill="#fff"/></g><g class="sd-drift" style="animation-delay:-6s"><rect x="290" y="44" width="64" height="18" fill="#fff"/><rect x="306" y="32" width="28" height="14" fill="#fff"/></g>' +
    '<rect x="150" y="120" width="40" height="70" fill="#9b6a3c" ' + SD_I + '/><rect x="92" y="34" width="156" height="50" fill="#3fa84a" ' + SD_I + '/><rect x="116" y="14" width="108" height="30" fill="#4bc05a" ' + SD_I + '/>' +
    '<rect x="112" y="78" width="116" height="52" fill="#ffb347" ' + SD_I + '/><path d="M104 80 L170 50 L236 80 Z" fill="#e5484d" ' + SD_I + '/><rect x="128" y="94" width="24" height="24" fill="#dcedff" ' + SD_I + '/><rect x="176" y="98" width="24" height="32" fill="#9b6a3c" ' + SD_I + '/>' +
    '<path d="M228 112 L300 184 L276 184 L228 136 Z" fill="#ffd23f" ' + SD_I + '/><rect x="286" y="182" width="92" height="30" rx="6" fill="#5aa9ff" ' + SD_I + '/><path class="sd-wave" d="M296 194 q8 -6 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
    '<g transform="translate(0 20)"><g class="sd-float"><rect x="250" y="40" width="74" height="16" rx="3" fill="#a879ff" ' + SD_I + '/><path d="M258 48 h58" stroke="#ffd23f" stroke-width="3" stroke-dasharray="5 6"/><path d="M252 56 v8 M262 56 v8 M312 56 v8 M322 56 v8" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/>' +
    '<rect x="276" y="14" width="22" height="26" fill="#ff7a9c" ' + SD_I + '/><rect x="274" y="-8" width="26" height="24" fill="#ffd9b8" ' + SD_I + '/><rect x="280" y="0" width="4" height="5" fill="#33304a"/><rect x="290" y="0" width="4" height="5" fill="#33304a"/><path d="M281 9 h12" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/></g></g>' +
    '<g class="f1"><rect x="34" y="150" width="26" height="38" fill="#3b7ff6" ' + SD_I + '/><rect x="30" y="122" width="34" height="30" fill="#5aa9ff" ' + SD_I + '/><path d="M30 122 l6 -12 l8 12 M50 122 l8 -12 l6 12" fill="#5aa9ff" ' + SD_I + '/><rect x="38" y="132" width="5" height="6" fill="#33304a"/><rect x="51" y="132" width="5" height="6" fill="#33304a"/>' +
    '<g class="sd-pop"><path d="M70 96 h46 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-30 l-12 12 v-12 h-4 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8z" fill="#fff" ' + SD_I + '/><text x="90" y="124" text-anchor="middle" font-size="26" font-weight="900" font-family="system-ui,sans-serif" fill="#e5484d">?</text></g></g>' +
    '<g class="f2 sd-pop"><path d="M48 104 l34 12 v28 q0 26 -34 40 q-34 -14 -34 -40 v-28 z" fill="#4bc0a8" ' + SD_I + '/><path d="M32 144 l12 12 l22 -24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>' },

  /* 👟 La scarpa che non entrava più: la scarpa rossa e i segni sulla porta; poi la scarpa sul ripiano alto */
  s03: { f2: 6, svg:
    '<rect width="400" height="240" fill="#ffe9d6"/><rect y="190" width="400" height="50" fill="#d9a773"/>' +
    '<rect x="26" y="20" width="74" height="172" fill="#fff8ec" ' + SD_I + '/><circle cx="88" cy="112" r="4" fill="#33304a"/>' +
    [168, 150, 134, 116, 96].map((y, k) => '<path d="M100 ' + y + ' h' + (16 + k * 2) + '" stroke="#ff7a9c" stroke-width="4" stroke-linecap="round"/>').join('') +
    '<path class="sd-pop" d="M100 74 h30" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/><path class="sd-float" d="M144 88 v-22 m-7 8 l7 -8 l7 8" fill="none" stroke="#e5484d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<rect x="252" y="24" width="124" height="168" fill="#b98352" ' + SD_I + '/><rect x="262" y="34" width="104" height="40" fill="#fff5cf"/><rect x="262" y="86" width="104" height="40" fill="#fff5cf"/><rect x="262" y="138" width="104" height="44" fill="#fff5cf"/>' +
    [[268, 98, '#5aa9ff', 26], [282, 94, '#4bc0a8', 30], [296, 100, '#a879ff', 24], [312, 96, '#ff9f43', 28]].map(b => '<rect x="' + b[0] + '" y="' + b[1] + '" width="12" height="' + b[3] + '" fill="' + b[2] + '" stroke="#33304a" stroke-width="2"/>').join('') +
    [[270, 150, '#ff7a9c', 30], [286, 146, '#ffd23f', 34], [302, 152, '#5aa9ff', 28]].map(b => '<rect x="' + b[0] + '" y="' + b[1] + '" width="13" height="' + b[3] + '" fill="' + b[2] + '" stroke="#33304a" stroke-width="2"/>').join('') +
    '<g class="f1 sd-sway"><g transform="translate(150 150)"><path d="M0 34 Q-2 8 22 6 L44 6 Q52 22 78 26 Q96 28 96 40 L0 40 Z" fill="#e5484d" ' + SD_I + '/><rect x="-2" y="38" width="100" height="9" rx="4" fill="#fff" ' + SD_I + '/><path d="M40 12 l10 8 M32 14 l10 8 M48 10 l10 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>' +
    '<g class="f2"><g transform="translate(280 36) scale(.72)"><path d="M0 34 Q-2 8 22 6 L44 6 Q52 22 78 26 Q96 28 96 40 L0 40 Z" fill="#e5484d" ' + SD_I + '/><rect x="-2" y="38" width="100" height="9" rx="4" fill="#fff" ' + SD_I + '/><path d="M40 12 l10 8 M32 14 l10 8 M48 10 l10 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>' +
    '<path class="sd-twinkle" d="M356 30 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z" fill="#ffd23f"/><path class="sd-twinkle" style="animation-delay:.7s" d="M270 30 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z" fill="#ffd23f"/>' +
    '<g transform="translate(176 172) scale(.34)"><path d="M0 34 Q-2 8 22 6 L44 6 Q52 22 78 26 Q96 28 96 40 L0 40 Z" fill="#fff" stroke="#33304a" stroke-width="7" stroke-linejoin="round"/></g></g>' },

  /* 🌋 Il vulcano nello zaino: il vulcano che sbuffa e le cose che volano; poi i tre segnali, uno dopo l'altro */
  s04: { f2: 4, svg:
    '<rect width="400" height="240" fill="#ffb37a"/><rect width="400" height="110" fill="#ff8f6b" opacity=".55"/><circle cx="330" cy="62" r="26" fill="#fff5cf" opacity=".9"/>' +
    '<path d="M0 240 L70 150 L120 190 L160 240 Z" fill="#b5764d"/><path d="M60 240 L170 70 L196 62 L226 70 L340 240 Z" fill="#8a5a3c" ' + SD_I + '/><path d="M170 70 L196 62 L226 70 L212 96 L200 82 L186 100 Z" fill="#ff5c3a" ' + SD_I + '/>' +
    '<path class="sd-glow" d="M186 100 q-10 36 -22 60 M212 96 q8 30 26 52" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round"/>' +
    [[188, 0], [204, .9], [196, 1.8]].map(p => '<circle class="sd-puff" style="animation-delay:' + p[1] + 's" cx="' + p[0] + '" cy="54" r="15" fill="#fff8ec" opacity=".9"/>').join('') +
    '<g class="f1"><g class="sd-spin" ><rect x="62" y="68" width="48" height="10" rx="3" fill="#ffd23f" ' + SD_I + '/><path d="M110 68 l12 5 l-12 5z" fill="#33304a"/></g>' +
    '<g class="sd-spin" style="animation-duration:2.6s"><rect x="300" y="108" width="32" height="20" rx="5" fill="#ff7a9c" ' + SD_I + '/></g>' +
    '<g class="sd-spin" style="animation-duration:3.4s"><rect x="34" y="146" width="36" height="12" rx="6" fill="#5aa9ff" ' + SD_I + '/></g>' +
    '<path class="sd-pop" d="M270 40 l8 16 l18 2 l-13 12 l4 18 l-17 -9 l-17 9 l4 -18 l-13 -12 l18 -2z" fill="#e5484d" ' + SD_I + '/></g>' +
    '<g class="f2">' + [[70, 86, '#ff7a9c', '1', 0], [330, 110, '#ffd23f', '2', .5], [86, 176, '#5aa9ff', '3', 1]].map(c => '<g class="sd-pop" style="animation-delay:' + c[4] + 's"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="24" fill="' + c[2] + '" ' + SD_I + '/><text x="' + c[0] + '" y="' + (c[1] + 10) + '" text-anchor="middle" font-size="28" font-weight="900" font-family="system-ui,sans-serif" fill="#33304a">' + c[3] + '</text></g>').join('') +
    '<path class="sd-rain" d="M318 170 q-10 14 0 20 q10 -6 0 -20z" fill="#5aa9ff" stroke="#33304a" stroke-width="2.5"/></g>' },

  /* 📸 La foto perfetta: la foto sul frigorifero e il telefono con i cuori; poi dalla foto «si sente» la risata */
  s05: { f2: 5, svg:
    '<rect width="400" height="240" fill="#d8f5ee"/><rect y="200" width="400" height="40" fill="#b9dfd5"/>' +
    '<rect x="40" y="14" width="200" height="214" rx="16" fill="#eef3f8" ' + SD_I + '/><path d="M40 84 h200" ' + SD_I + '/><rect x="56" y="38" width="8" height="30" rx="4" fill="#9aa7b8"/><rect x="56" y="100" width="8" height="46" rx="4" fill="#9aa7b8"/>' +
    '<g class="sd-sway" style="transform-origin:50% 0%"><rect x="98" y="100" width="104" height="112" fill="#fff" ' + SD_I + '/><rect x="106" y="108" width="88" height="80" fill="#8fd3ff"/><path d="M106 170 q22 -10 44 0 t44 0 v18 h-88z" fill="#5aa9ff"/>' +
    '<circle cx="150" cy="146" r="26" fill="#ffd9b8" ' + SD_I + '/><path d="M126 138 q-6 -30 16 -22 M138 122 q4 -22 14 -2 M152 120 q14 -20 12 4 M166 126 q18 -8 8 14" fill="none" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M139 140 q4 -5 8 0 M155 140 q4 -5 8 0" fill="none" stroke="#33304a" stroke-width="3" stroke-linecap="round"/><path d="M136 150 q14 22 28 0 z" fill="#7a2f3a" ' + SD_I + '/><rect x="141" y="150" width="5" height="5" fill="#fff"/><rect x="155" y="150" width="5" height="5" fill="#fff"/></g>' +
    '<ellipse cx="150" cy="100" rx="15" ry="10" fill="#ffd23f" ' + SD_I + '/><path d="M162 96 q5 -4 7 2" fill="none" stroke="#3fa84a" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="f1"><rect x="290" y="70" width="70" height="128" rx="12" fill="#33304a"/><rect x="297" y="82" width="56" height="96" rx="4" fill="#ffe3ea"/><circle cx="325" cy="122" r="17" fill="#ffe9d6"/><circle cx="319" cy="120" r="3.5" fill="#33304a"/><circle cx="331" cy="120" r="3.5" fill="#33304a"/><path d="M319 129 q6 4 12 0" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path class="sd-twinkle" d="M300 62 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4 l12 -4z" fill="#fff"/>' +
    [[282, 150, 0], [368, 130, .8], [346, 60, 1.6]].map(h => '<g transform="translate(' + h[0] + ' ' + h[1] + ')"><path class="sd-heart" style="animation-delay:' + h[2] + 's" d="M0 6 q-10 -12 -10 -18 a5 5 0 0 1 10 -2 a5 5 0 0 1 10 2 q0 6 -10 18z" fill="#ff5c8a"/></g>').join('') + '</g>' +
    '<g class="f2">' + [0, 1, 2].map(k => '<path class="sd-ring" style="animation-delay:' + (k * 0.5) + 's" d="M' + (228 + k * 22) + ' ' + (110 - k * 12) + ' q' + (18 + k * 6) + ' ' + (40 + k * 12) + ' 0 ' + (80 + k * 24) + '" fill="none" stroke="#ff9f43" stroke-width="6" stroke-linecap="round"/>').join('') +
    '<text class="sd-pop" x="330" y="80" text-anchor="middle" font-size="30" font-weight="900" font-family="system-ui,sans-serif" fill="#ff5c8a">ah ah!</text><text class="sd-pop" style="animation-delay:.6s" x="340" y="204" text-anchor="middle" font-size="24" font-weight="900" font-family="system-ui,sans-serif" fill="#a879ff">ah ah ah</text></g>' },

  /* ⏳ Ancora cinque minuti: lo schermo acceso e l'orologio di gomma; poi lo schermo spento, la gallina che suona e la porta d'uscita */
  s06: { f2: 6, svg:
    '<rect width="400" height="240" fill="#2f2a55"/><rect y="196" width="400" height="44" fill="#4a3f7a"/>' +
    '<rect x="36" y="42" width="200" height="124" rx="12" fill="#33304a" stroke="#5b5890" stroke-width="4"/><rect x="118" y="166" width="36" height="20" fill="#5b5890"/><rect x="90" y="184" width="92" height="10" rx="5" fill="#5b5890"/>' +
    '<g class="f1"><rect class="sd-glow" x="46" y="52" width="180" height="104" rx="6" fill="#5aa9ff"/><path d="M60 138 l28 -30 l22 18 l30 -40 l34 30 l28 -22 v42 h-142z" fill="#3fa84a" opacity=".85"/><circle class="sd-float" cx="134" cy="92" r="12" fill="#ffd23f" ' + SD_I + '/>' +
    '<rect x="60" y="62" width="110" height="12" rx="6" fill="#1f2a5a"/><rect class="sd-bar" x="62" y="64" width="100" height="8" rx="4" fill="#ffd23f"/><text x="200" y="74" text-anchor="middle" font-size="13" font-weight="900" font-family="system-ui,sans-serif" fill="#fff">2 min</text>' +
    '<g class="sd-gomma"><circle cx="316" cy="96" r="44" fill="#fff8ec" ' + SD_I + '/><path d="M316 96 v-28 M316 96 l20 12" fill="none" stroke="#33304a" stroke-width="5" stroke-linecap="round"/><circle cx="316" cy="96" r="5" fill="#e5484d"/>' + [0, 90, 180, 270].map(a => '<path transform="rotate(' + a + ' 316 96)" d="M316 58 v8" stroke="#33304a" stroke-width="3" stroke-linecap="round"/>').join('') + '</g></g>' +
    '<g class="f2"><rect x="46" y="52" width="180" height="104" rx="6" fill="#16142a"/><rect class="sd-glow" x="112" y="72" width="48" height="84" rx="4" fill="#fff5cf"/><rect x="118" y="78" width="36" height="78" fill="#ffd23f"/><circle cx="147" cy="118" r="3.5" fill="#33304a"/>' +
    '<g class="sd-shake" style="transform-origin:50% 100%"><ellipse cx="316" cy="140" rx="42" ry="36" fill="#fff" ' + SD_I + '/><circle cx="330" cy="100" r="22" fill="#fff" ' + SD_I + '/><path d="M320 80 q4 -14 10 -2 q6 -12 10 2" fill="#e5484d" ' + SD_I + '/><path d="M350 100 l16 6 l-16 6z" fill="#ff9f43" ' + SD_I + '/><circle cx="336" cy="96" r="3.5" fill="#33304a"/><path d="M344 112 q2 12 -4 14" fill="none" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="306" cy="144" r="17" fill="#dcedff" stroke="#33304a" stroke-width="2.5"/><path d="M306 144 v-10 M306 144 l7 4" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/><path d="M300 176 v12 M326 176 v12" stroke="#ff9f43" stroke-width="5" stroke-linecap="round"/></g>' +
    '<path class="sd-twinkle" d="M262 78 q-10 8 -4 20 M374 82 q10 8 4 20" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/></g>' },

  /* 🚪 La porta della scuola grande: il portone chiuso e le domande; poi la porta aperta e la strada sulla piantina */
  s07: { f2: 4, svg:
    '<rect width="400" height="240" fill="#bfe3ff"/><rect y="204" width="400" height="36" fill="#c9c2b4"/>' +
    '<rect x="60" y="18" width="280" height="190" fill="#f4c58a" ' + SD_I + '/><path d="M48 22 L200 -6 L352 22 Z" fill="#c9764d" ' + SD_I + '/>' +
    [[82, 44], [280, 44], [82, 116], [280, 116]].map(w => '<rect x="' + w[0] + '" y="' + w[1] + '" width="38" height="46" rx="4" fill="#dcedff" ' + SD_I + '/><path d="M' + (w[0] + 19) + ' ' + w[1] + ' v46 M' + w[0] + ' ' + (w[1] + 23) + ' h38" stroke="#33304a" stroke-width="2"/>').join('') +
    '<path d="M150 208 V96 Q150 44 200 44 Q250 44 250 96 V208 Z" fill="#6b4a36" ' + SD_I + '/>' +
    '<g class="f1"><path d="M200 44 V208" ' + SD_I + '/><circle cx="190" cy="134" r="5" fill="#ffd23f" stroke="#33304a" stroke-width="2"/><circle cx="210" cy="134" r="5" fill="#ffd23f" stroke="#33304a" stroke-width="2"/>' +
    [[118, 150, 0, 30], [286, 176, .7, 24], [304, 96, 1.3, 20]].map(q => '<text class="sd-float" style="animation-delay:' + q[2] + 's" x="' + q[0] + '" y="' + q[1] + '" text-anchor="middle" font-size="' + q[3] + '" font-weight="900" font-family="system-ui,sans-serif" fill="#8b5cf6">?</text>').join('') + '</g>' +
    '<g class="f2"><path class="sd-glow" d="M158 208 V98 Q158 52 200 52 Q242 52 242 98 V208 Z" fill="#fff5cf"/><path d="M150 208 V96 Q150 60 168 50 L168 208 Z M250 208 V96 Q250 60 232 50 L232 208 Z" fill="#8a6248" ' + SD_I + '/><path d="M176 208 L128 240 H272 L224 208 Z" fill="#fff5cf" opacity=".8"/>' +
    '<g transform="rotate(8 320 170)"><rect x="278" y="128" width="96" height="78" rx="4" fill="#fff" ' + SD_I + '/><path class="sd-dash" d="M290 194 h30 v-26 h24 v-24 h16" fill="none" stroke="#e5484d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="7 7"/><circle cx="290" cy="194" r="5" fill="#33304a"/><path class="sd-pop" d="M360 136 l3 7 l7 1 l-5 5 l1 7 l-6 -4 l-6 4 l1 -7 l-5 -5 l7 -1z" fill="#ffd23f" stroke="#33304a" stroke-width="2"/></g></g>' +
    '<g class="sd-sway" style="transform-origin:50% 100%"><circle cx="200" cy="174" r="11" fill="#ffd9b8" ' + SD_I + '/><path d="M189 172 q0 -16 11 -14 q11 -2 11 14" fill="#7a4a2a" ' + SD_I + '/><path d="M186 214 q0 -28 14 -28 q14 0 14 28z" fill="#ff7a9c" ' + SD_I + '/><rect x="191" y="188" width="18" height="20" rx="5" fill="#a879ff" ' + SD_I + '/></g>' },

  /* 🦴 Mary e il mostro nella roccia: la tempesta e il cranio nella scogliera; poi il sole e lo scheletro intero */
  s08: { f2: 3, svg:
    '<rect width="400" height="240" fill="#9fc6d8"/><g class="f2"><rect width="400" height="240" fill="#bfe8ff"/><circle class="sd-glow" cx="52" cy="46" r="24" fill="#ffd23f"/></g>' +
    '<g class="f1"><g class="sd-drift"><ellipse cx="60" cy="38" rx="44" ry="20" fill="#6f8796"/><ellipse cx="100" cy="30" rx="34" ry="18" fill="#6f8796"/></g>' + [30, 56, 82, 108].map((x, k) => '<path class="sd-rain" style="animation-delay:' + (k * 0.27).toFixed(2) + 's" d="M' + x + ' 62 l-6 16" stroke="#e8f4ff" stroke-width="3" stroke-linecap="round"/>').join('') + '</g>' +
    '<rect y="188" width="400" height="52" fill="#3b7ff6"/><path class="sd-wave" d="M-40 196 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 v20 h-440z" fill="#5aa9ff"/><path d="M0 214 q60 -14 150 4 l-150 22z" fill="#e8d7a8"/>' +
    '<path d="M130 240 L150 60 L210 30 L400 22 V240 Z" fill="#8d97a8" ' + SD_I + '/><path d="M146 98 q120 -22 254 -10 M140 146 q130 -20 260 -8 M136 192 q130 -16 264 -6" fill="none" stroke="#6f788a" stroke-width="3"/>' +
    '<path class="sd-spinslow" d="M352 62 m0 -16 a16 16 0 1 1 -16 16 a11 11 0 1 1 11 11 a6 6 0 1 1 6 -6" fill="none" stroke="#fff8ec" stroke-width="4" stroke-linecap="round"/>' +
    '<g><path d="M176 132 L244 112 Q270 108 276 128 Q272 150 244 148 Z" fill="#fff8ec" ' + SD_I + '/><circle cx="254" cy="128" r="9" fill="#8d97a8" stroke="#33304a" stroke-width="3"/><path d="M188 132 l4 6 l4 -7 l4 7 l4 -8 l4 8 l4 -9 l4 9 l4 -10 l4 10 l4 -10" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linejoin="round"/></g>' +
    '<g class="f2"><path d="M276 130 q40 -4 70 14 q18 12 34 34" fill="none" stroke="#fff8ec" stroke-width="7" stroke-linecap="round"/>' + [0, 1, 2, 3, 4, 5].map(k => '<path class="sd-pop" style="animation-delay:' + (k * 0.18).toFixed(2) + 's" d="M' + (288 + k * 13) + ' ' + (132 + k * 4) + ' q-8 16 -2 ' + (30 - k * 2) + '" fill="none" stroke="#fff8ec" stroke-width="4" stroke-linecap="round"/>').join('') +
    '<path d="M290 150 q-14 18 -30 20 q10 -14 14 -26z M372 166 l22 -14 l-8 22 l10 16z" fill="#fff8ec" ' + SD_I + '/></g>' +
    '<g class="f1 sd-tap" style="transform-origin:0% 100%"><path d="M170 196 L206 150" stroke="#9b6a3c" stroke-width="7" stroke-linecap="round"/><rect x="196" y="136" width="30" height="16" rx="3" transform="rotate(38 211 144)" fill="#5b6270" ' + SD_I + '/></g>' +
    '<g class="f1"><path class="sd-twinkle" d="M232 98 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g>' },

  /* ===== raccolta 2 · Storie dal mondo (13/11/2026) ===== */
  /* 🍲 La zuppa di pietra: il paiolo sul fuoco in piazza; poi la zuppa si riempie e si accendono le lanterne */
  s09: { f2: 4, svg:
    '<rect width="400" height="240" fill="#3b4a86"/>' + SD_STELLE + '<rect y="192" width="400" height="48" fill="#8a6a50"/>' +
    '<rect x="12" y="112" width="92" height="82" fill="#e0a76a" ' + SD_I + '/><path d="M4 116 L58 72 L112 116Z" fill="#b5523f" ' + SD_I + '/><rect class="sd-glow" x="38" y="132" width="30" height="30" fill="#ffe08a" ' + SD_I + '/>' +
    '<rect x="296" y="112" width="92" height="82" fill="#e0a76a" ' + SD_I + '/><path d="M288 116 L342 72 L396 116Z" fill="#7a5ca8" ' + SD_I + '/><rect class="sd-glow" style="animation-delay:.8s" x="330" y="132" width="30" height="30" fill="#ffe08a" ' + SD_I + '/>' +
    '<g class="f2"><path d="M58 76 Q200 112 342 76" fill="none" stroke="#33304a" stroke-width="2.5"/>' + [[104, 92, '#ff7a9c'], [152, 100, '#ffd23f'], [200, 102, '#4bc0a8'], [248, 100, '#a879ff'], [296, 92, '#ff9a3c']].map((l, k) => '<circle class="sd-glow" style="animation-delay:' + (k * 0.4).toFixed(1) + 's" cx="' + l[0] + '" cy="' + (l[1] + 6) + '" r="9" fill="' + l[2] + '" ' + SD_I + '/>').join('') + '</g>' +
    '<path d="M168 214 L232 196 M168 196 L232 214" stroke="#6b4a2e" stroke-width="9" stroke-linecap="round"/>' +
    '<path class="sd-sway" d="M178 202 q-12 -28 8 -44 q2 14 12 8 q4 -12 2 -18 q26 22 6 54z" fill="#ff9a3c"/><path class="sd-sway" style="animation-delay:.5s" d="M190 202 q-4 -16 8 -24 q8 10 8 24z" fill="#ffd23f"/>' +
    '<path d="M150 124 h100 q12 34 -10 56 q-40 14 -80 0 q-22 -22 -10 -56z" fill="#3a3a4a" ' + SD_I + '/><path d="M146 126 h-10 M254 126 h10" stroke="#33304a" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="200" cy="124" rx="50" ry="10" fill="#7fd0e8" ' + SD_I + '/>' +
    '<g class="f1"><ellipse cx="200" cy="124" rx="15" ry="7" fill="#b7bcc6" ' + SD_I + '/><ellipse cx="196" cy="122" rx="5" ry="2.5" fill="#e6e9ef"/></g>' +
    '<g class="f2"><ellipse cx="200" cy="124" rx="48" ry="9" fill="#f2b95c"/><rect x="170" y="116" width="22" height="9" rx="4" transform="rotate(-18 181 120)" fill="#ff8a3c" ' + SD_I + '/><ellipse class="sd-float" cx="214" cy="121" rx="10" ry="6" fill="#c9905f" ' + SD_I + '/><circle class="sd-float" style="animation-delay:.6s" cx="198" cy="124" r="7" fill="#fff1d6" ' + SD_I + '/><path d="M226 124 q8 -8 14 0" fill="none" stroke="#4bc05a" stroke-width="4" stroke-linecap="round"/></g>' +
    [[176, 0], [200, .9], [224, 1.8]].map(q => '<ellipse class="sd-puff" style="animation-delay:' + q[1] + 's" cx="' + q[0] + '" cy="112" rx="10" ry="7" fill="#fff"/>').join('') },

  /* 🕊️ La gru riconoscente: la gru nella neve davanti alla casetta; poi vola nel cielo con la stoffa luminosa */
  s10: { f2: 5, svg: (() => {
    const gru = (vola) => (vola ? '<path d="M34 24 Q20 -22 -14 -34 Q8 2 22 28Z" fill="#fff" ' + SD_I + '/>' : '<path d="M36 44 v28 M48 44 v28 M30 72 h12 M42 72 h12" stroke="#33304a" stroke-width="3" fill="none" stroke-linecap="round"/>') +
      '<ellipse cx="42" cy="32" rx="30" ry="16" fill="#fff" ' + SD_I + '/><path d="M16 30 l-16 8 l18 4z" fill="#33304a"/>' +
      '<path d="M64 24 Q80 14 78 -12" fill="none" stroke="#33304a" stroke-width="11" stroke-linecap="round"/><path d="M64 24 Q80 14 78 -12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="79" cy="-16" r="8" fill="#fff" ' + SD_I + '/><path d="M86 -16 l20 4 l-20 4z" fill="#ffb347" ' + SD_I + '/><circle cx="78" cy="-23" r="3.5" fill="#e5484d"/><circle cx="81" cy="-17" r="1.8" fill="#33304a"/>' +
      (vola ? '<path d="M30 28 Q4 6 -20 8 Q4 26 26 38Z" fill="#f3f6ff" ' + SD_I + '/>' : '');
    return '<rect width="400" height="240" fill="#a9bfe8"/><path d="M0 150 L70 70 L130 140 L200 60 L280 150 L340 90 L400 150 V240 H0Z" fill="#dfe8fb"/><rect y="176" width="400" height="64" fill="#fff"/><path d="M0 176 Q100 160 200 176 T400 176" fill="#fff" ' + SD_I + '/>' +
      '<g class="f2"><circle class="sd-glow" cx="316" cy="46" r="26" fill="#fff5cf"/></g>' +
      '<g class="f1">' + [[40, 30], [90, 70], [150, 40], [210, 90], [270, 30], [340, 80], [370, 40], [60, 120], [330, 130]].map((p, k) => '<circle class="sd-float" style="animation-delay:' + (k * 0.3).toFixed(1) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff"/>').join('') + '</g>' +
      '<rect x="256" y="120" width="104" height="70" fill="#d9a066" ' + SD_I + '/><path d="M246 124 L308 78 L370 124Z" fill="#f3f6ff" ' + SD_I + '/><rect class="sd-glow" x="276" y="140" width="28" height="28" fill="#ffe08a" ' + SD_I + '/><rect x="324" y="146" width="22" height="44" fill="#8a5a3a" ' + SD_I + '/><ellipse class="sd-puff" cx="336" cy="74" rx="8" ry="6" fill="#fff"/>' +
      '<g class="f1"><g transform="translate(70 100)">' + gru(false) + '</g></g>' +
      '<g class="f2 sd-float"><g transform="translate(60 70) rotate(-8) scale(.9)">' + gru(true) + '</g><path d="M-6 100 q30 24 60 4 q30 -22 60 -2" transform="translate(6 -6)" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/></g>' +
      '<g class="f2">' + [[160, 60], [200, 30], [236, 70]].map((p, k) => '<path class="sd-twinkle" style="animation-delay:' + (k * 0.5).toFixed(1) + 's" d="M' + p[0] + ' ' + p[1] + ' l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/>').join('') + '</g>';
  })() },

  /* 🐦 L'usignolo dell'imperatore: l'usignolo canta sul ramo; poi accanto c'è l'uccello d'oro, muto, e quello vero torna a cantare */
  s11: { f2: 4, svg: (() => {
    const nota = (x, y, k) => '<g class="sd-float" style="animation-delay:' + (k * 0.5).toFixed(1) + 's"><ellipse cx="' + x + '" cy="' + y + '" rx="7" ry="5" fill="#ffd23f" ' + SD_I + '/><path d="M' + (x + 6) + ' ' + y + ' v-22 l10 6" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/></g>';
    const usi = '<ellipse cx="0" cy="0" rx="26" ry="18" fill="#b89b7a" ' + SD_I + '/><path d="M-22 -2 l-24 8 l6 -14z" fill="#9a7d5c" ' + SD_I + '/><circle cx="22" cy="-12" r="12" fill="#c9ad8c" ' + SD_I + '/><path d="M32 -16 l16 5 l-16 6z" fill="#ffb347" ' + SD_I + '/><circle cx="25" cy="-14" r="2.5" fill="#33304a"/><ellipse cx="-4" cy="4" rx="14" ry="9" fill="#e7d3b6"/>';
    return '<rect width="400" height="240" fill="#2a3f6b"/>' + SD_STELLE + '<circle class="sd-glow" cx="320" cy="62" r="34" fill="#fff5cf"/><circle cx="332" cy="54" r="30" fill="#2a3f6b"/>' +
      '<rect y="196" width="400" height="44" fill="#1f4a50"/><rect x="90" y="150" width="120" height="48" fill="#c9553f" ' + SD_I + '/><path d="M74 152 L150 118 L226 152Z" fill="#e5484d" ' + SD_I + '/><path d="M110 118 L150 92 L190 118Z" fill="#ffb347" ' + SD_I + '/><rect class="sd-glow" x="136" y="164" width="28" height="34" fill="#ffe08a" ' + SD_I + '/>' +
      '<path d="M400 128 Q330 130 270 150 Q230 160 210 150" fill="none" stroke="#5b3d2a" stroke-width="9" stroke-linecap="round"/><path d="M340 134 q-8 10 0 22 M300 142 q-8 12 -2 24 M368 130 q8 12 0 22" fill="none" stroke="#4bc05a" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="translate(300 118)">' + usi + '</g>' +
      '<g class="f1">' + nota(250, 90, 0) + nota(280, 56, 1) + nota(210, 66, 2) + '</g>' +
      '<g class="f2"><path d="M30 190 h96 v10 h-96z" fill="#a879ff" ' + SD_I + '/><g transform="translate(78 160)"><ellipse rx="26" ry="18" fill="#ffd23f" ' + SD_I + '/><circle cx="22" cy="-12" r="12" fill="#ffd23f" ' + SD_I + '/><path d="M32 -16 l16 5 l-16 6z" fill="#ff9a3c" ' + SD_I + '/><circle cx="25" cy="-14" r="2.5" fill="#33304a"/><path d="M-20 -4 l-26 -4 l8 14z" fill="#e5484d" ' + SD_I + '/><circle cx="-4" cy="2" r="4" fill="#4bc0a8" stroke="#33304a" stroke-width="2"/><circle cx="8" cy="8" r="3" fill="#e5484d" stroke="#33304a" stroke-width="2"/></g><path d="M62 130 q16 -8 32 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".0"/>' + nota(262, 76, 0) + nota(236, 44, 1) + nota(290, 40, 2) + '</g>';
  })() },

  /* 🌹 Biancaneve e Rosarossa: l'orso alla porta nella neve d'inverno; poi l'estate, con i rosai bianco e rosso e le gemme sull'erba */
  s12: { f2: 4, svg: (() => {
    const rosaio = (x, c) => '<g transform="translate(' + x + ' 190)"><path d="M0 0 V-40" stroke="#33304a" stroke-width="3"/><circle cx="0" cy="-48" r="26" fill="#3fa84a" ' + SD_I + '/>' + [[-10, -54], [10, -44], [0, -36], [-6, -42], [12, -58]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + c + '" ' + SD_I + '/>').join('') + '</g>';
    return '<rect width="400" height="240" fill="#8a99b8"/>' +
      '<g class="f1"><rect width="400" height="240" fill="#6e7fae"/><rect y="188" width="400" height="52" fill="#f4f7ff"/><path d="M0 188 Q100 170 200 188 T400 188" fill="#f4f7ff"/></g>' +
      '<g class="f2"><rect width="400" height="240" fill="#9fdcff"/><circle class="sd-spinslow" cx="344" cy="40" r="20" fill="#ffd23f" ' + SD_I + '/><rect y="188" width="400" height="52" fill="#6cc24a"/><path d="M0 188 Q100 176 200 188 T400 188" fill="#6cc24a"/></g>' +
      '<rect x="30" y="104" width="150" height="88" fill="#e0a76a" ' + SD_I + '/><path d="M20 108 L105 54 L190 108Z" fill="#b5523f" ' + SD_I + '/><rect x="140" y="62" width="20" height="30" fill="#8a5a3a" ' + SD_I + '/><ellipse class="sd-puff" cx="150" cy="54" rx="8" ry="6" fill="#fff"/><rect class="sd-glow" x="46" y="126" width="34" height="32" fill="#ffe08a" ' + SD_I + '/><rect x="116" y="142" width="34" height="50" fill="#8a5a3a" ' + SD_I + '/>' +
      '<g class="f1">' + [[210, 40], [250, 90], [300, 30], [340, 80], [380, 40], [230, 130], [360, 120], [60, 40]].map((p, k) => '<circle class="sd-float" style="animation-delay:' + (k * 0.25).toFixed(2) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff"/>').join('') +
      '<g class="sd-sway" style="transform-origin:50% 100%"><ellipse cx="290" cy="170" rx="42" ry="40" fill="#8a5a3a" ' + SD_I + '/><circle cx="290" cy="116" r="30" fill="#9b6a3c" ' + SD_I + '/><circle cx="268" cy="92" r="11" fill="#9b6a3c" ' + SD_I + '/><circle cx="312" cy="92" r="11" fill="#9b6a3c" ' + SD_I + '/><ellipse cx="290" cy="126" rx="14" ry="10" fill="#e8c9a0" ' + SD_I + '/><circle cx="290" cy="122" r="4" fill="#33304a"/><circle cx="278" cy="108" r="3" fill="#33304a"/><circle cx="302" cy="108" r="3" fill="#33304a"/><path d="M283 132 q7 6 14 0" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/></g></g>' +
      '<g class="f2">' + rosaio(224, '#fff') + rosaio(282, '#e5484d') + '<g class="sd-float"><path d="M340 120 q-14 -10 -6 -20 q8 6 6 20 q14 -10 6 -20 q-8 6 -6 20z" fill="#ff9a3c" ' + SD_I + '/></g>' + [[320, 204, '#5aa9ff'], [352, 212, '#ff7a9c'], [376, 200, '#4bc0a8']].map((g, k) => '<path class="sd-twinkle" style="animation-delay:' + (k * 0.5).toFixed(1) + 's" d="M' + g[0] + ' ' + (g[1] - 9) + ' l8 9 l-8 9 l-8 -9z" fill="' + g[2] + '" ' + SD_I + '/>').join('') + '</g>';
  })() },

  /* 👑 Il segreto del re con le orecchie di cavallo: il re con il cappuccio; poi il salice, l'arpa che canta e il re a testa scoperta */
  s13: { f2: 5, svg: (() => {
    const re = (cap) => '<path d="M-26 0 q-4 -34 26 -34 q30 0 26 34" fill="none"/>' +
      (cap ? '' : '<path d="M-22 -16 L-34 -52 L-10 -30Z M22 -16 L34 -52 L10 -30Z" fill="#ffd9b8" ' + SD_I + '/><path d="M-22 -22 L-29 -42 L-16 -30Z M22 -22 L29 -42 L16 -30Z" fill="#ff9aa8"/>') +
      '<path d="M-34 74 Q-34 30 0 30 Q34 30 34 74Z" fill="#a879ff" ' + SD_I + '/><circle r="28" fill="#ffd9b8" ' + SD_I + '/><path d="M-22 14 Q0 46 22 14 Q22 36 0 44 Q-22 36 -22 14Z" fill="#e8e1d6" ' + SD_I + '/><circle cx="-10" cy="-4" r="3" fill="#33304a"/><circle cx="10" cy="-4" r="3" fill="#33304a"/><path d="M-9 10 q9 7 18 0" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/>' +
      (cap ? '<path d="M-34 6 Q-36 -40 0 -40 Q36 -40 34 6 Q28 -14 0 -16 Q-28 -14 -34 6Z" fill="#7a5ca8" ' + SD_I + '/>' : '') +
      '<path d="M-26 -26 l-6 -16 l12 8 l14 -14 l14 14 l12 -8 l-6 16z" fill="#ffd23f" ' + SD_I + '/>';
    return '<rect width="400" height="240" fill="#6b2f4f"/><rect y="190" width="400" height="50" fill="#4a1f38"/>' +
      '<g class="f1"><path d="M0 0 Q60 70 40 240 H0Z M400 0 Q340 70 360 240 H400Z" fill="#b53a55" ' + SD_I + '/><g transform="translate(200 110) scale(1.5)"><g class="sd-pop">' + re(true) + '</g></g><g class="sd-twinkle"><path d="M100 60 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g><g class="sd-twinkle" style="animation-delay:.9s"><path d="M310 50 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g></g>' +
      '<g class="f2"><rect width="400" height="240" fill="#2a3f6b"/>' + SD_STELLE + '<rect y="196" width="400" height="44" fill="#1f4a50"/>' +
      '<g class="sd-sway" style="transform-origin:50% 0%"><rect x="60" y="80" width="22" height="116" fill="#6b4a2e" ' + SD_I + '/><path d="M70 90 Q10 60 8 110" fill="none" stroke="#4bc05a" stroke-width="5" stroke-linecap="round"/>' + [8, 26, 46, 94, 112, 130].map((x, k) => '<path d="M' + (71) + ' 84 Q' + (x - 10) + ' 100 ' + x + ' ' + (150 + (k % 3) * 14) + '" fill="none" stroke="#4bc05a" stroke-width="5" stroke-linecap="round"/>').join('') + '</g>' +
      '<g transform="translate(236 194)"><path d="M-40 -90 Q10 -130 60 -126 L60 0 Z" fill="#ffd23f" ' + SD_I + '/><path d="M-40 -90 L-40 -86 L60 0" fill="none" stroke="#33304a" stroke-width="3"/>' + [-28, -14, 0, 14, 28, 42].map(x => '<path d="M' + x + ' ' + (-96 - (x + 40) * 0.0 + 10 - (x + 40) * 0.12) + ' V' + (-86 + (x + 40) * 0.9) + '" stroke="#33304a" stroke-width="2" fill="none"/>').join('') + '</g>' +
      [[220, 96, 0], [290, 70, 1], [320, 120, 2]].map(q => '<g class="sd-float" style="animation-delay:' + (q[2] * 0.5).toFixed(1) + 's"><ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="7" ry="5" fill="#ffd23f" ' + SD_I + '/><path d="M' + (q[0] + 6) + ' ' + q[1] + ' v-22 l10 6" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/></g>').join('') +
      '<g transform="translate(350 76) scale(.7)">' + re(false) + '</g></g>';
  })() },

  /* 🐸 Tiddalik: la rana gonfia sulla terra secca; poi ride e l'acqua torna, con l'anguilla che si annoda */
  s14: { f2: 4, svg: (() => {
    const rana = (ride) => '<ellipse cy="40" rx="' + (ride ? 62 : 84) + '" ry="' + (ride ? 38 : 56) + '" fill="#6cc24a" ' + SD_I + '/><ellipse cy="52" rx="' + (ride ? 40 : 56) + '" ry="' + (ride ? 24 : 36) + '" fill="#d9f2a8"/><circle cx="-26" cy="-16" r="16" fill="#6cc24a" ' + SD_I + '/><circle cx="26" cy="-16" r="16" fill="#6cc24a" ' + SD_I + '/><circle cx="-26" cy="-17" r="7" fill="#fff"/><circle cx="26" cy="-17" r="7" fill="#fff"/><circle cx="-25" cy="-16" r="3.5" fill="#33304a"/><circle cx="27" cy="-16" r="3.5" fill="#33304a"/>' +
      (ride ? '<path d="M-34 10 Q0 50 34 10 Q0 26 -34 10Z" fill="#e5484d" ' + SD_I + '/><path d="M-28 14 Q0 30 28 14" fill="none" stroke="#fff" stroke-width="3"/>' : '<path d="M-26 12 Q0 22 26 12" fill="none" stroke="#33304a" stroke-width="3.5" stroke-linecap="round"/>');
    return '<rect width="400" height="240" fill="#ffd9a0"/>' +
      '<g class="f1"><circle class="sd-spinslow" cx="340" cy="44" r="26" fill="#ffb347" ' + SD_I + '/><rect y="150" width="400" height="90" fill="#d9a066"/><path d="M20 170 l30 14 l-10 22 M110 200 l26 -10 l16 18 M290 176 l34 10 l8 24 M360 214 l-26 -8 M60 224 l20 -16" fill="none" stroke="#8a5a3a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(200 76)">' + rana(false) + '</g></g>' +
      '<g class="f2"><rect width="400" height="240" fill="#bfe8ff"/><rect y="130" width="400" height="110" fill="#5aa9ff"/><path class="sd-wave" d="M-40 140 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path class="sd-wave" d="M-40 190 q8 -8 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#dcedff" stroke-width="3" stroke-linecap="round"/>' +
      '<g class="sd-sway"><path d="M270 214 q-30 -16 -10 -34 q22 -16 6 -36 q-14 -16 20 -26" fill="none" stroke="#33304a" stroke-width="15" stroke-linecap="round"/><path d="M270 214 q-30 -16 -10 -34 q22 -16 6 -36 q-14 -16 20 -26" fill="none" stroke="#8d97a8" stroke-width="9" stroke-linecap="round"/><circle cx="286" cy="118" r="5" fill="#fff" ' + SD_I + '/></g>' +
      '<g transform="translate(130 72)">' + rana(true) + '</g>' + [[60, 40], [220, 38], [60, 100]].map((h, k) => '<path class="sd-heart" style="animation-delay:' + (k * 0.8).toFixed(1) + 's" d="M' + h[0] + ' ' + h[1] + ' q-10 -12 -16 -2 q-4 10 16 22 q20 -12 16 -22 q-6 -10 -16 2z" fill="#ff7a9c"/>').join('') + '</g>';
  })() },

  /* 🌸 Il gigante egoista: il muro e l'inverno nel giardino; poi la primavera, i bambini e il gigante che gioca */
  s15: { f2: 5, svg: (() => {
    const albero = (x, fiori) => '<g transform="translate(' + x + ' 190)"><path d="M0 0 V-70 M0 -40 L-24 -66 M0 -52 L22 -80" stroke="#6b4a2e" stroke-width="9" stroke-linecap="round" fill="none"/>' +
      (fiori ? [[-24, -70], [22, -84], [0, -86], [-10, -56], [14, -60], [-34, -52]].map((p, k) => '<circle class="sd-pop" style="animation-delay:' + (k * 0.3).toFixed(1) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="#ffb3c7" ' + SD_I + '/>').join('') : '<path d="M-24 -66 q-10 -6 -14 0 M22 -80 q10 -6 14 0" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>') + '</g>';
    const bimbo = (x, y, c, k) => '<g class="sd-float" style="animation-delay:' + (k * 0.35).toFixed(2) + 's"><circle cx="' + x + '" cy="' + (y - 16) + '" r="9" fill="#ffd9b8" ' + SD_I + '/><path d="M' + (x - 10) + ' ' + (y + 20) + ' L' + x + ' ' + (y - 6) + ' L' + (x + 10) + ' ' + (y + 20) + 'Z" fill="' + c + '" ' + SD_I + '/></g>';
    return '<rect width="400" height="240" fill="#a9bfe8"/>' +
      '<g class="f1"><rect y="176" width="400" height="64" fill="#f4f7ff"/>' + albero(90, false) + albero(220, false) + '<g class="sd-drift"><path d="M270 60 h70 M284 76 h80 M262 92 h60" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>' + [[40, 50], [140, 40], [190, 90], [250, 120], [60, 120], [330, 140]].map((p, k) => '<circle class="sd-float" style="animation-delay:' + (k * 0.3).toFixed(1) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff"/>').join('') + '</g>' +
      '<g class="f2"><rect width="400" height="240" fill="#bfe8ff"/><circle class="sd-spinslow" cx="160" cy="34" r="18" fill="#ffd23f" ' + SD_I + '/><rect y="176" width="400" height="64" fill="#6cc24a"/>' + albero(70, true) + albero(190, true) +
      '<rect x="300" y="170" width="26" height="18" rx="6" fill="#6b4a2e" ' + SD_I + '/><rect x="344" y="170" width="26" height="18" rx="6" fill="#6b4a2e" ' + SD_I + '/><path d="M296 100 Q250 120 232 150" stroke="#33304a" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M296 100 Q250 120 232 150" stroke="#5b7fd0" stroke-width="16" stroke-linecap="round" fill="none"/><circle cx="230" cy="152" r="9" fill="#ffd9b8" ' + SD_I + '/><rect x="288" y="82" width="86" height="96" rx="12" fill="#5b7fd0" ' + SD_I + '/><circle cx="331" cy="62" r="26" fill="#ffd9b8" ' + SD_I + '/><path d="M306 54 Q331 24 356 54 Q346 44 331 44 Q316 44 306 54Z" fill="#8a5a3a" ' + SD_I + '/><circle cx="321" cy="62" r="3" fill="#33304a"/><circle cx="341" cy="62" r="3" fill="#33304a"/><path d="M319 74 q12 10 24 0" fill="none" stroke="#33304a" stroke-width="3" stroke-linecap="round"/>' +
      bimbo(120, 200, '#ff7a9c', 0) + bimbo(178, 210, '#ffd23f', 1) + bimbo(150, 196, '#4bc0a8', 2) + bimbo(214, 206, '#a879ff', 3) + '</g>' +
      '<g class="f1"><rect x="262" y="60" width="130" height="130" fill="#c9905f" ' + SD_I + '/><path d="M262 94 h130 M262 128 h130 M262 160 h130 M304 60 v34 M348 94 v34 M304 128 v32" stroke="#33304a" stroke-width="2.5" fill="none"/><rect x="296" y="30" width="62" height="34" rx="4" fill="#fff8ec" ' + SD_I + '/><path d="M308 47 h38" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/></g>';
  })() },

  /* 🧮 Ada e la macchina dei numeri: gli ingranaggi e le schede forate; poi dalla macchina escono note musicali e simboli */
  s16: { f2: 4, svg: (() => {
    const ing = (cx, cy, r, n, col, cl, k) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = Math.PI * i / n, rr = i % 2 ? r : r + 7; pts.push((cx + rr * Math.cos(a - Math.PI / (2 * n) * 0)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1)); } return '<g class="' + cl + '" style="animation-delay:' + k + 's"><path d="M' + pts.join(' L') + 'Z" fill="' + col + '" ' + SD_I + '/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.35).toFixed(1) + '" fill="#3a2a55" ' + SD_I + '/></g>'; };
    return '<rect width="400" height="240" fill="#40336e"/>' + SD_STELLE + '<rect y="196" width="400" height="44" fill="#2c2250"/>' +
      '<rect x="70" y="56" width="260" height="140" rx="14" fill="#d9a441" ' + SD_I + '/><rect x="86" y="72" width="228" height="108" rx="8" fill="#6b4a2e" ' + SD_I + '/>' +
      ing(130, 124, 26, 10, '#ffd966', 'sd-spin', 0) + ing(186, 100, 18, 8, '#f2b95c', 'sd-spin', 0) + ing(234, 132, 22, 9, '#ffd966', 'sd-spin', 0) + ing(284, 98, 14, 7, '#f2b95c', 'sd-spin', 0) +
      '<g class="f1"><rect x="28" y="206" width="344" height="22" fill="#fff8ec" ' + SD_I + '/>' + [48, 78, 108, 138, 168, 198, 228, 258, 288, 318, 348].map((x, k) => '<circle cx="' + x + '" cy="217" r="4.5" fill="' + (k % 3 ? '#33304a' : '#fff8ec') + '"/>').join('') + '</g>' +
      '<g class="f2">' + [[110, 44, 0], [210, 38, 1], [300, 46, 2]].map(q => '<g class="sd-float" style="animation-delay:' + (q[2] * 0.5).toFixed(1) + 's"><ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="8" ry="6" fill="#ffd23f" ' + SD_I + '/><path d="M' + (q[0] + 7) + ' ' + q[1] + ' v-24 l11 6" fill="none" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/></g>').join('') +
      '<g class="sd-float" style="animation-delay:.3s"><path d="M156 40 l6 -14 l6 14z" fill="#4bc0a8" ' + SD_I + '/></g><g class="sd-pop"><circle cx="256" cy="34" r="8" fill="#ff7a9c" ' + SD_I + '/></g><g class="sd-pop" style="animation-delay:.7s"><rect x="340" y="28" width="14" height="14" fill="#5aa9ff" ' + SD_I + '/></g>' +
      '<path class="sd-twinkle" d="M50 80 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/><path class="sd-twinkle" style="animation-delay:.8s" d="M356 90 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g>';
  })() },

  /* ===== raccolta 3 · Fiabe e meraviglie (13/11/2026) ===== */
  /* 🎺 I musicanti di Brema: la torre di animali davanti alla casetta illuminata; poi la casa tranquilla, con il fumo dal camino */
  s17: { f2: 5, svg:
    '<rect width="400" height="240" fill="#2f3a78"/>' + SD_STELLE +
    '<rect y="190" width="400" height="50" fill="#4a7a5a"/>' +
    [[30, 120], [372, 130]].map(t => '<path d="M' + (t[0] - 30) + ' 196 L' + t[0] + ' ' + t[1] + ' L' + (t[0] + 30) + ' 196Z" fill="#2f6b4f" ' + SD_I + '/><rect x="' + (t[0] - 5) + '" y="196" width="10" height="14" fill="#7a4a2a"/>').join('') +
    '<path d="M246 124 L300 80 L354 124Z" fill="#b0563f" ' + SD_I + '/><rect x="256" y="124" width="88" height="68" fill="#e0ad72" ' + SD_I + '/><rect x="324" y="82" width="12" height="26" fill="#8a6248" ' + SD_I + '/>' +
    '<rect class="sd-glow" x="268" y="140" width="34" height="28" rx="3" fill="#ffd23f" ' + SD_I + '/><path d="M285 140 v28 M268 154 h34" ' + SD_I + ' fill="none"/><rect x="314" y="150" width="22" height="42" rx="3" fill="#6b4a36" ' + SD_I + '/>' +
    /* f1: la torre di animali */
    '<g class="f1"><g class="sd-sway" style="transform-origin:50% 100%">' +
    '<path d="M96 192 v-16 M140 192 v-16" stroke="#7d838e" stroke-width="7" stroke-linecap="round"/><ellipse cx="118" cy="168" rx="34" ry="19" fill="#9aa0aa" ' + SD_I + '/><ellipse cx="150" cy="150" rx="13" ry="16" fill="#9aa0aa" ' + SD_I + '/><path d="M144 138 l-4 -20 l10 14z M156 138 l6 -18 l4 20z" fill="#9aa0aa" ' + SD_I + '/><circle cx="154" cy="148" r="2.5" fill="#33304a"/><ellipse cx="156" cy="158" rx="6" ry="4" fill="#d9d2c5"/>' +
    '<ellipse cx="116" cy="136" rx="22" ry="12" fill="#c58b52" ' + SD_I + '/><circle cx="136" cy="128" r="10" fill="#c58b52" ' + SD_I + '/><path d="M130 122 q-6 10 0 16z" fill="#8a5a2d" ' + SD_I + '/><circle cx="140" cy="127" r="2" fill="#33304a"/><circle cx="146" cy="131" r="3" fill="#33304a"/>' +
    '<ellipse cx="114" cy="112" rx="15" ry="10" fill="#ff9f43" ' + SD_I + '/><circle cx="126" cy="104" r="8" fill="#ff9f43" ' + SD_I + '/><path d="M120 98 l0 -9 l6 6z M128 97 l4 -8 l3 9z" fill="#ff9f43" ' + SD_I + '/><circle cx="129" cy="104" r="1.8" fill="#33304a"/>' +
    '<ellipse cx="112" cy="92" rx="11" ry="9" fill="#fff" ' + SD_I + '/><circle cx="121" cy="82" r="7" fill="#fff" ' + SD_I + '/><path d="M118 74 q3 -9 7 0z" fill="#e5484d" ' + SD_I + '/><path d="M127 83 l7 2 l-7 3z" fill="#ffd23f" ' + SD_I + '/><circle cx="121" cy="81" r="1.6" fill="#33304a"/></g>' +
    [[60, 90, 0], [190, 104, .7], [176, 60, 1.3]].map(n => '<g class="sd-float" style="animation-delay:' + n[2] + 's"><ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="7" ry="5" fill="#ffd23f" ' + SD_I + '/><path d="M' + (n[0] + 6) + ' ' + n[1] + ' v-24 l9 6" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/></g>').join('') + '</g>' +
    /* f2: la casa tranquilla */
    '<g class="f2"><circle cx="60" cy="52" r="20" fill="#fff5cf"/><circle cx="52" cy="46" r="18" fill="#2f3a78"/>' +
    [0, 1, 2].map(k => '<circle class="sd-puff" style="animation-delay:' + (k * 0.9) + 's" cx="330" cy="76" r="8" fill="#dfe6f5"/>').join('') +
    '<ellipse cx="170" cy="194" rx="30" ry="14" fill="#9aa0aa" ' + SD_I + '/><circle cx="194" cy="188" r="10" fill="#9aa0aa" ' + SD_I + '/><path d="M190 180 l-3 -12 l8 8z" fill="#9aa0aa" ' + SD_I + '/><path d="M192 187 q3 2 6 0" fill="none" stroke="#33304a" stroke-width="2"/>' +
    '<ellipse cx="226" cy="200" rx="14" ry="9" fill="#ff9f43" ' + SD_I + '/><circle cx="238" cy="198" r="6" fill="#ff9f43" ' + SD_I + '/>' +
    '<path d="M104 196 q10 -14 22 0 q-4 -12 -22 0z" fill="#c58b52" ' + SD_I + '/></g>' },

  /* 👑 Il vestito nuovo dell'imperatore: il telaio vuoto dei due tessitori; poi la sfilata, il bambino e l'imperatore con il mantello che non c'è */
  s18: { f2: 5, svg:
    '<rect width="400" height="240" fill="#ffe6b8"/><rect y="196" width="400" height="44" fill="#d8b98a"/>' +
    '<g class="f1"><rect x="26" y="40" width="130" height="150" rx="6" fill="#d9a066" ' + SD_I + '/><rect x="42" y="56" width="98" height="108" fill="#fff8ec" ' + SD_I + '/>' +
    [58, 74, 90, 106, 122].map(x => '<path d="M' + x + ' 56 V164" stroke="#ffd23f" stroke-width="2.5"/>').join('') +
    '<path class="sd-dash" d="M42 110 H140" stroke="#a879ff" stroke-width="4" stroke-dasharray="7 7" fill="none"/>' +
    '<path class="sd-twinkle" d="M130 70 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/><path class="sd-twinkle" style="animation-delay:.8s" d="M64 138 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g>' +
    '<g class="f2">' + [30, 78, 126, 174].map((x, k) => '<path d="M' + x + ' 20 l24 0 l-12 22z" fill="' + ['#ff7a9c', '#ffd23f', '#4bc0a8', '#a879ff'][k] + '"/>').join('') + '<path d="M20 20 H200" stroke="#33304a" stroke-width="2"/>' +
    [[30, 188], [66, 196], [112, 190]].map((h, k) => '<circle cx="' + h[0] + '" cy="' + h[1] + '" r="12" fill="#ffd9b8" ' + SD_I + '/><path d="M' + (h[0] - 12) + ' 240 q0 -26 12 -26 q12 0 12 26z" fill="' + ['#4bc0a8', '#ff9f43', '#a879ff'][k] + '" ' + SD_I + '/>').join('') +
    '<g class="sd-tap" style="transform-origin:100% 100%"><circle cx="162" cy="160" r="12" fill="#ffd9b8" ' + SD_I + '/><path d="M148 212 q0 -34 14 -34 q14 0 14 34z" fill="#ff7a9c" ' + SD_I + '/><path d="M174 190 L206 150" stroke="#ffd9b8" stroke-width="7" stroke-linecap="round"/></g>' +
    '<text class="sd-pop" x="226" y="140" font-size="40" font-weight="900" font-family="system-ui,sans-serif" fill="#e5484d" stroke="#33304a" stroke-width="1.5">!</text></g>' +
    '<g transform="translate(300 0)"><path class="sd-dash" d="M-40 104 Q-52 170 -46 206 L40 206 Q50 170 40 104Z" fill="none" stroke="#a879ff" stroke-width="4" stroke-dasharray="7 7"/>' +
    '<rect x="-17" y="106" width="34" height="62" rx="12" fill="#fff8ec" ' + SD_I + '/><path d="M-12 168 v34 M12 168 v34" stroke="#33304a" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="0" cy="84" r="20" fill="#ffd9b8" ' + SD_I + '/><path d="M-20 70 l6 -22 l10 12 l8 -16 l8 16 l10 -12 l6 22z" fill="#ffd23f" ' + SD_I + '/><circle cx="-7" cy="86" r="2.5" fill="#33304a"/><circle cx="7" cy="86" r="2.5" fill="#33304a"/><path d="M-6 95 q6 5 12 0" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/></g>' },

  /* 🕷️ Anansi e le storie del cielo: il ragno sul suo filo con le quattro prove; poi Nyame nel cielo e le storie che scendono */
  s19: { f2: 6, svg:
    '<rect width="400" height="240" fill="#3a2f6b"/>' + SD_STELLE + '<rect y="204" width="400" height="36" fill="#5b8a5a"/>' +
    '<g class="f1"><path d="M60 204 q-10 -26 14 -34 q20 -6 18 -28 q22 14 4 34 q14 10 -2 28z" fill="#4bc0a8" ' + SD_I + '/><circle cx="84" cy="136" r="3" fill="#33304a"/>' +
    '<circle cx="330" cy="190" r="20" fill="#e0b24a" ' + SD_I + '/><path d="M326 168 q4 -10 12 -2" fill="none" stroke="#7a4a2a" stroke-width="4"/><circle class="sd-float" cx="316" cy="150" r="4" fill="#ffd23f"/><circle class="sd-float" style="animation-delay:.6s" cx="332" cy="146" r="4" fill="#ffd23f"/>' +
    '<circle cx="258" cy="190" r="16" fill="#ff9f43" ' + SD_I + '/><circle cx="252" cy="186" r="3" fill="#7a4a2a"/><circle cx="266" cy="192" r="3" fill="#7a4a2a"/><circle cx="256" cy="198" r="2.5" fill="#7a4a2a"/><path d="M246 178 l-4 -8 l9 3z M270 178 l4 -8 l-9 3z" fill="#ff9f43" ' + SD_I + '/>' +
    '<circle cx="170" cy="176" r="7" fill="#ffd9b8" ' + SD_I + '/><path d="M158 202 q0 -20 12 -20 q12 0 12 20z" fill="#ff7a9c" ' + SD_I + '/><path d="M158 186 q-12 -10 -14 2 q8 6 14 -2z M182 186 q12 -10 14 2 q-8 6 -14 -2z" fill="#dff6ff" ' + SD_I + '/></g>' +
    '<g class="f2"><circle class="sd-glow" cx="200" cy="34" r="40" fill="#ffe08a" opacity=".4"/><circle cx="200" cy="34" r="24" fill="#ffd23f" ' + SD_I + '/><g class="sd-spinslow">' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => '<path d="M200 -8 v12" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" transform="rotate(' + a + ' 200 34)"/>').join('') + '</g>' +
    [[120, 120, '#ff7a9c', 0], [276, 130, '#4bc0a8', .6], [330, 190, '#a879ff', 1.2]].map(b => '<g class="sd-float" style="animation-delay:' + b[3] + 's"><rect x="' + (b[0] - 22) + '" y="' + (b[1] - 14) + '" width="44" height="28" rx="10" fill="' + b[2] + '" ' + SD_I + '/><path d="M' + (b[0] - 6) + ' ' + (b[1] + 14) + ' l-4 10 l14 -10z" fill="' + b[2] + '" ' + SD_I + '/><path d="M' + (b[0] - 12) + ' ' + b[1] + ' h24" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>').join('') + '</g>' +
    '<g class="f1"><path d="M200 60 V104" stroke="#fff" stroke-width="2.5"/></g>' +
    '<g class="sd-sway" style="transform-origin:50% 0%"><path d="M200 60 V110" stroke="#fff" stroke-width="2.5"/>' +
    '<g stroke="#33304a" stroke-width="3.5" stroke-linecap="round" fill="none"><path d="M184 118 q-18 -8 -26 6 M186 126 q-22 0 -28 14 M214 118 q18 -8 26 6 M214 126 q22 0 28 14 M188 134 q-14 12 -12 24 M212 134 q14 12 12 24 M190 112 q-10 -10 -22 -6 M210 112 q10 -10 22 -6"/></g>' +
    '<ellipse cx="200" cy="130" rx="18" ry="22" fill="#7a4a2a" ' + SD_I + '/><circle cx="200" cy="108" r="13" fill="#9b6a3c" ' + SD_I + '/><circle cx="195" cy="106" r="4" fill="#fff"/><circle cx="205" cy="106" r="4" fill="#fff"/><circle cx="196" cy="107" r="2" fill="#33304a"/><circle cx="206" cy="107" r="2" fill="#33304a"/><path d="M195 114 q5 4 10 0" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/></g>' },

  /* 👠 Le dodici principesse danzanti: le scarpe consumate e la botola, il soldato con il mantello; poi i boschi d argento, d oro e di diamanti e il lago con le barche */
  s20: { f2: 4, svg:
    '<rect width="400" height="240" fill="#3b2f6b"/>' + SD_STELLE +
    '<g class="f1"><rect y="170" width="400" height="70" fill="#9b6a8a"/><rect x="40" y="46" width="90" height="96" rx="8" fill="#2a2458" ' + SD_I + '/><circle cx="96" cy="86" r="16" fill="#fff5cf"/><circle cx="90" cy="82" r="15" fill="#2a2458"/><path d="M85 46 v96 M40 94 h90" ' + SD_I + ' fill="none"/>' +
    '<rect x="196" y="186" width="90" height="40" rx="4" fill="#6b4a36" ' + SD_I + '/><circle cx="270" cy="206" r="5" fill="#ffd23f" ' + SD_I + '/>' +
    [0, 1, 2, 3, 4, 5].map(k => '<g transform="translate(' + (24 + k * 30) + ' 200)"><path d="M0 16 q0 -14 14 -14 q6 0 6 8 l8 6 v6z" fill="' + ['#ff7a9c', '#ffd23f', '#4bc0a8', '#a879ff', '#ff9f43', '#7fb2ff'][k] + '" ' + SD_I + '/>' + (k % 2 ? '<circle cx="10" cy="14" r="3" fill="#33304a"/>' : '') + '</g>').join('') +
    '<g class="sd-glow"><path d="M330 110 Q326 150 322 200 L372 200 Q368 150 364 110 Q347 100 330 110z" fill="none" stroke="#fff5cf" stroke-width="4" stroke-dasharray="7 7"/><circle cx="347" cy="94" r="14" fill="none" stroke="#fff5cf" stroke-width="4" stroke-dasharray="6 6"/></g></g>' +
    '<g class="f2"><rect y="150" width="400" height="90" fill="#2d6f9a"/><path class="sd-wave" d="M-40 170 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 v70 h-520z" fill="#4a95c8"/>' +
    [[50, '#dfe6f0'], [130, '#ffd23f'], [210, '#9fe8ff']].map((t, k) => '<g class="sd-sway" style="animation-delay:' + (k * .5) + 's;transform-origin:50% 100%"><rect x="' + (t[0] - 5) + '" y="84" width="10" height="64" fill="#7a4a2a" ' + SD_I + '/><circle cx="' + t[0] + '" cy="70" r="30" fill="' + t[1] + '" ' + SD_I + '/><path d="M' + (t[0] - 10) + ' 66 l8 -8 M' + (t[0] + 6) + ' 76 l8 -8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>').join('') +
    '<path d="M264 140 q40 -26 80 0 l-12 26 h-56z" fill="#a5523f" ' + SD_I + '/><path d="M300 90 v50 M300 94 h-28 q10 20 28 26z" stroke="#33304a" stroke-width="3" fill="#fff"/>' +
    [[300, 126], [340, 112], [376, 126]].map((p, k) => '<g class="sd-float" style="animation-delay:' + (k * .5) + 's"><circle cx="' + p[0] + '" cy="' + (p[1] - 18) + '" r="9" fill="#ffd9b8" ' + SD_I + '/><path d="M' + (p[0] - 14) + ' ' + (p[1] + 18) + ' L' + p[0] + ' ' + (p[1] - 8) + ' L' + (p[0] + 14) + ' ' + (p[1] + 18) + 'z" fill="' + ['#ff7a9c', '#a879ff', '#4bc0a8'][k] + '" ' + SD_I + '/></g>').join('') + '</g>' },

  /* 🐭 Il marito della signorina Talpa: il sole, la nuvola e il vento; poi la statua di pietra e le due talpe */
  s21: { f2: 5, svg:
    '<rect width="400" height="240" fill="#bfe3ff"/>' +
    '<path d="M0 170 Q100 130 200 160 T400 150 V240 H0Z" fill="#7bc47f" ' + SD_I + '/><rect y="206" width="400" height="34" fill="#8a6248"/>' +
    '<g class="f1"><g class="sd-spinslow">' + [0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => '<path d="M70 20 v12" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" transform="rotate(' + a + ' 70 60)"/>').join('') + '</g><circle cx="70" cy="60" r="26" fill="#ffd23f" ' + SD_I + '/>' +
    '<g class="sd-drift"><ellipse cx="190" cy="60" rx="40" ry="20" fill="#fff" ' + SD_I + '/><ellipse cx="226" cy="52" rx="30" ry="18" fill="#fff" ' + SD_I + '/><ellipse cx="160" cy="68" rx="24" ry="14" fill="#fff" ' + SD_I + '/></g>' +
    '<g class="sd-wave"><path d="M270 104 h90 q18 0 18 -12 q0 -12 -14 -8 M280 124 h60 q14 0 14 10 q0 10 -12 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></g>' +
    '<g class="f2"><path d="M60 170 q-6 -64 14 -90 q8 -12 22 0 q20 26 14 90z" fill="#aab2bd" ' + SD_I + '/><circle cx="85" cy="76" r="22" fill="#b9c0ca" ' + SD_I + '/><path d="M76 74 q4 -3 8 0 M88 74 q4 -3 8 0 M80 86 q6 4 12 0" fill="none" stroke="#33304a" stroke-width="2.5" stroke-linecap="round"/>' +
    [0, 1, 2].map(k => '<path class="sd-heart" style="animation-delay:' + (k * .8) + 's" d="M' + (330 + k * 14) + ' 168 c-6 -8 -16 0 -8 8 l8 7 l8 -7 c8 -8 -2 -16 -8 -8z" fill="#ff5c8a"/>').join('') +
    '<g><path d="M284 206 q-6 -22 16 -24 q22 2 16 24z" fill="#6b5b6e" ' + SD_I + '/><circle cx="318" cy="196" r="3" fill="#ff9fb5"/><circle cx="302" cy="192" r="2" fill="#fff"/></g></g>' +
    '<ellipse cx="236" cy="206" rx="54" ry="20" fill="#6b4a36" ' + SD_I + '/>' +
    '<g class="sd-pop"><ellipse cx="226" cy="192" rx="22" ry="17" fill="#6b5b6e" ' + SD_I + '/><ellipse cx="206" cy="188" rx="10" ry="8" fill="#ff9fb5" ' + SD_I + '/><path d="M218 184 q4 -3 8 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M226 186 q4 -3 8 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="240" cy="177" r="5" fill="#ff7a9c"/><circle cx="246" cy="181" r="4" fill="#ffd23f"/><ellipse cx="212" cy="204" rx="8" ry="5" fill="#ffd9b8" ' + SD_I + '/></g>' },

  /* 🌌 Come nacquero la luna e le stelle: il cielo di corallo vicinissimo, la donna che pesta il riso; poi il cielo alto, la luna e le stelle */
  s22: { f2: 5, svg:
    '<rect width="400" height="240" fill="#8fd0e8"/>' +
    '<g class="f1"><path d="M0 0 H400 V86 q-20 16 -40 0 q-20 14 -40 0 q-20 16 -40 0 q-20 14 -40 0 q-20 16 -40 0 q-20 14 -40 0 q-20 16 -40 0 q-20 14 -40 0 q-20 16 -40 0z" fill="#f4cdb8" ' + SD_I + '/>' +
    [[40, 30], [120, 50], [200, 24], [290, 54], [360, 30]].map(c => '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="9" fill="#e8b49a"/>').join('') +
    '<g class="sd-sway" style="transform-origin:50% 0%"><path d="M118 86 q-6 30 4 42 q10 -12 4 -42" fill="none" stroke="#33304a" stroke-width="2"/>' + ['#ff7a9c', '#ffd23f', '#4bc0a8', '#a879ff'].map((c, k) => '<circle cx="' + (112 + k * 4) + '" cy="' + (96 + k * 9) + '" r="5" fill="' + c + '" ' + SD_I + '/>').join('') + '</g>' +
    '<g class="sd-sway" style="transform-origin:50% 0%;animation-delay:.5s"><path d="M168 86 v8" stroke="#33304a" stroke-width="2"/><rect x="156" y="94" width="26" height="12" rx="2" fill="#e8b24a" ' + SD_I + '/>' + [0, 1, 2, 3, 4].map(k => '<path d="M' + (160 + k * 5) + ' 106 v8" stroke="#33304a" stroke-width="2" stroke-linecap="round"/>').join('') + '</g></g>' +
    '<g class="f2"><rect width="400" height="240" fill="#26306b"/>' + SD_STELLE + [[60, 90], [140, 50], [240, 90], [330, 60], [96, 130], [300, 120]].map((p, k) => '<circle class="sd-twinkle" style="animation-delay:' + (k * .4) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#ffd23f"/>').join('') +
    '<path d="M196 30 q-26 20 -6 52 q-34 -4 -34 -34 q4 -28 40 -18z" fill="#fff5cf" transform="translate(70 0)"/>' + '</g>' +
    '<rect y="196" width="400" height="44" fill="#6a9a5a"/><path d="M0 196 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 V240 H0z" fill="#6a9a5a" ' + SD_I + '/>' +
    '<path d="M240 160 h70 l-8 40 h-54z" fill="#a5703f" ' + SD_I + '/><ellipse cx="275" cy="160" rx="35" ry="7" fill="#7a4a2a" ' + SD_I + '/>' +
    '<g class="f1"><g class="sd-tap" style="transform-origin:50% 100%"><path d="M262 54 L270 164" stroke="#8a6248" stroke-width="9" stroke-linecap="round"/><path d="M262 54 L270 164" stroke="#33304a" stroke-width="2" stroke-linecap="round" fill="none"/></g></g>' +
    '<g><circle cx="190" cy="148" r="14" fill="#ffd9b8" ' + SD_I + '/><path d="M176 146 q0 -20 14 -18 q16 0 14 20 q-6 -10 -14 -10 q-8 0 -14 8z" fill="#33304a" ' + SD_I + '/><path d="M172 208 q0 -40 18 -40 q18 0 18 40z" fill="#ff7a9c" ' + SD_I + '/><path d="M206 176 L250 150" stroke="#ffd9b8" stroke-width="7" stroke-linecap="round"/></g>' +
    '<g class="f2"><path d="M262 120 L300 190" stroke="#8a6248" stroke-width="9" stroke-linecap="round"/></g>' },

  /* 🪕 L'arpa delle fate: la casetta, l'arpa magica e le note; poi le montagne e le lucine delle fate */
  s23: { f2: 6, svg:
    '<rect width="400" height="240" fill="#2a3a7a"/>' + SD_STELLE +
    '<circle cx="332" cy="52" r="20" fill="#fff5cf"/><circle cx="324" cy="46" r="18" fill="#2a3a7a"/>' +
    '<path d="M-10 196 L90 100 L170 170 L250 90 L330 160 L410 120 V240 H-10Z" fill="#4a5f9a" ' + SD_I + '/><path d="M-10 214 Q100 170 200 196 T410 190 V240 H-10Z" fill="#4f9a6a" ' + SD_I + '/>' +
    '<g class="f1"><rect x="40" y="152" width="80" height="58" fill="#e0ad72" ' + SD_I + '/><path d="M30 154 L80 112 L130 154Z" fill="#a5523f" ' + SD_I + '/><rect class="sd-glow" x="68" y="170" width="24" height="40" rx="3" fill="#ffd23f" ' + SD_I + '/>' +
    '<g class="sd-sway" style="transform-origin:50% 100%"><path d="M300 214 V66 Q262 50 246 104 L258 214 Z" fill="#ffd23f" ' + SD_I + '/>' + [0, 1, 2, 3, 4, 5].map(k => '<path d="M' + (292 - k * 7) + ' ' + (72 + k * 5) + ' L' + (292 - k * 5.5) + ' 206" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>').join('') + '<path d="M244 214 h64" ' + SD_I + '/></g>' +
    [[196, 120, 0], [320, 120, .7], [300, 70, 1.3]].map(n => '<g class="sd-float" style="animation-delay:' + n[2] + 's"><ellipse cx="' + n[0] + '" cy="' + n[1] + '" rx="7" ry="5" fill="#ff9fb5" ' + SD_I + '/><path d="M' + (n[0] + 6) + ' ' + n[1] + ' v-22 l9 6" fill="none" stroke="#ff9fb5" stroke-width="3" stroke-linecap="round"/></g>').join('') + '</g>' +
    '<g class="f2">' + [[70, 120, '#9fffb8'], [130, 80, '#ffe08a'], [200, 120, '#9fffb8'], [260, 60, '#ffe08a'], [320, 110, '#9fffb8'], [370, 160, '#ffe08a'], [110, 170, '#ffe08a']].map((p, k) => '<g class="sd-float" style="animation-delay:' + (k * .45) + 's"><circle class="sd-glow" cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="' + p[2] + '" opacity=".35"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + p[2] + '"/><path d="M' + (p[0] - 3) + ' ' + p[1] + ' q-9 -8 -12 0 q8 2 12 0z M' + (p[0] + 3) + ' ' + p[1] + ' q9 -8 12 0 q-8 2 -12 0z" fill="#fff" opacity=".8"/></g>').join('') + '<path class="sd-twinkle" d="M200 40 q8 -10 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>' },

  /* 🦋 La bambina dei bruchi: la foglia con il bruco e la bambina con la lente; poi la farfalla e il quaderno dei disegni */
  s24: { f2: 4, svg:
    '<rect width="400" height="240" fill="#fbf1da"/><rect y="204" width="400" height="36" fill="#a5d6a0"/>' +
    '<path d="M180 220 Q196 120 210 60" stroke="#4f9a5a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M200 130 q70 -40 130 8 q-60 44 -130 -8z" fill="#7bc47f" ' + SD_I + '/><path d="M200 130 q60 -8 120 8" fill="none" stroke="#4f9a5a" stroke-width="3"/>' +
    '<path d="M204 90 q-60 -30 -100 14 q54 30 100 -14z" fill="#7bc47f" ' + SD_I + '/>' +
    '<g class="f1"><g class="sd-sway" style="transform-origin:0% 100%">' + [0, 1, 2, 3, 4].map(k => '<circle cx="' + (234 + k * 16) + '" cy="' + (118 - Math.sin(k * 1.2) * 3 - k * 2) + '" r="' + (k == 4 ? 10 : 9) + '" fill="' + (k == 4 ? '#ffd23f' : '#9fd45a') + '" ' + SD_I + '/>').join('') + '<circle cx="302" cy="106" r="2" fill="#33304a"/></g></g>' +
    '<g class="f2"><path d="M118 40 v22" stroke="#33304a" stroke-width="2.5"/><ellipse cx="118" cy="76" rx="8" ry="16" fill="#c9a66b" ' + SD_I + '/>' +
    '<g class="sd-pop"><path d="M300 90 q-40 -50 -50 -10 q4 30 50 10z" fill="#ff9f43" ' + SD_I + '/><path d="M300 90 q40 -50 50 -10 q-4 30 -50 10z" fill="#ff9f43" ' + SD_I + '/><path d="M300 98 q-30 36 -44 12 q4 -14 44 -12z" fill="#ffd23f" ' + SD_I + '/><path d="M300 98 q30 36 44 12 q-4 -14 -44 -12z" fill="#ffd23f" ' + SD_I + '/><circle cx="270" cy="84" r="5" fill="#fff"/><circle cx="330" cy="84" r="5" fill="#fff"/><rect x="296" y="80" width="8" height="30" rx="4" fill="#33304a"/></g>' +
    '<g transform="rotate(-6 70 190)"><rect x="24" y="168" width="90" height="48" rx="4" fill="#fff" ' + SD_I + '/><path d="M69 168 v48" ' + SD_I + '/><path d="M36 196 q10 -18 24 -4" fill="none" stroke="#7bc47f" stroke-width="3"/><circle cx="90" cy="190" r="5" fill="#ff9f43"/><circle cx="100" cy="196" r="4" fill="#ffd23f"/></g></g>' +
    '<g><circle cx="64" cy="140" r="18" fill="#ffd9b8" ' + SD_I + '/><path d="M46 138 q0 -22 18 -20 q18 -2 18 20 q-8 -8 -18 -8 q-10 0 -18 8z" fill="#7a4a2a" ' + SD_I + '/><path d="M48 142 q-6 16 0 30 M80 142 q6 16 0 30" fill="none" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/><circle cx="58" cy="143" r="2" fill="#33304a"/><circle cx="70" cy="143" r="2" fill="#33304a"/><path d="M59 150 q5 4 10 0" fill="none" stroke="#33304a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M44 220 q0 -44 20 -44 q20 0 20 44z" fill="#ff7a9c" ' + SD_I + '/>' +
    '<g class="sd-tap" style="transform-origin:0% 100%"><path d="M82 188 L120 156" stroke="#ffd9b8" stroke-width="6" stroke-linecap="round"/><circle cx="136" cy="140" r="16" fill="#dcedff" fill-opacity=".7" ' + SD_I + '/><path d="M124 152 L116 160" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/></g></g>' }
};


/* ===================== Raccolta 4 «Storie di lontano» (s25…s32): quattro momenti per storia ===================== */
/* Aiuti comuni. Ogni disegno sta dentro S4.W(…): un gruppo che dà a tutto il contorno SD_I; le forme senza contorno
   hanno S4.N (stroke="none"). S4.t sposta/scala/ruota; S4.P persona stilizzata (piedi in 0,0, alta circa 56);
   S4.Q occhi e bocca; S4.L capelli lunghi; S4.topo un topolino. */
const S4 = (() => {
  const N = ' stroke="none"';
  const W = s => '<g ' + SD_I + '>' + s + '</g>';
  const t = (x, y, s, k, r) => '<g transform="translate(' + x + ' ' + y + ')' + (r ? ' rotate(' + r + ')' : '') + (k && k !== 1 ? ' scale(' + k + ')' : '') + '">' + s + '</g>';
  /* occhi e bocca (punti fatti con linee a capo tondo). m: niente = sorriso, 'o' bocca aperta, '-' tranquilla, 'c' occhi chiusi, 'u' guarda in su */
  const Q = (y, m) => (m === 'c' ? '<path d="M-6.5 ' + y + 'q2.5 2 5 0M1.5 ' + y + 'q2.5 2 5 0" fill="none" stroke-width="1.8"/>' : '<path d="M-4 ' + (m === 'u' ? y - 2 : y) + 'h0M4 ' + (m === 'u' ? y - 2 : y) + 'h0" stroke-width="3.6"/>') +
    (m === 'o' ? '<path d="M0 ' + (y + 6) + 'v1" stroke-width="5"/>' : '<path d="M-3.5 ' + (y + 5) + (m === '-' ? 'h7' : 'q3.5 3 7 0') + '" fill="none" stroke-width="1.8"/>');
  /* c vestito, h capelli (null: niente), a braccia (path: pelle con contorno), x cose sopra la testa, m bocca */
  const P = (c, h, a, x, m) => '<path d="M-13 0 L-9 -32 Q0 -37 9 -32 L13 0Z" fill="' + c + '"/>' +
    (a ? '<path d="' + a + '" fill="none" stroke-width="8"/><path d="' + a + '" fill="none" stroke="#ffd9b8" stroke-width="4"/>' : '') +
    '<circle cy="-44" r="11" fill="#ffd9b8"/>' + (h ? '<path d="M-11 -45 q0 -12 11 -11 q11 -1 11 11 q-5 -6 -11 -6 q-6 0 -11 6z" fill="' + h + '"/>' : '') + Q(-43, m) + (x || '');
  const L = h => '<path d="M-10 -46 q-5 14 -2 22 M10 -46 q5 14 2 22" fill="none" stroke="' + h + '" stroke-width="5"/>';
  const topo = c => '<path d="M-10 -4 q-14 -2 -12 -12" fill="none" stroke="#9b6a3c" stroke-width="2.5"/><ellipse cy="-8" rx="12" ry="8" fill="' + c + '"/><circle cx="9" cy="-21" r="4.5" fill="#ffb3c4"/><circle cx="11" cy="-13" r="6.5" fill="' + c + '"/><circle cx="13" cy="-14" r="1.6" fill="#33304a"' + N + '/><circle cx="18" cy="-12" r="2" fill="#ff7a9c"' + N + '/>';
  const S = '<g stroke="none">' + SD_STELLE + '</g>';
  return { N, W, S, t, Q, P, L, topo };
})();

/* 🐢 I quattro amici del laghetto: gli amici sulla riva al tramonto; il cacciatore porta via la tartaruga legata al bastone;
   il cervo fa finta e il topo rosicchia la cordicella; di notte di nuovo tutti insieme, con la luna e le rane */
ST_DISEGNI.s25 = { f: [0, 2, 4, 7], svg: (() => {
  const N = S4.N, T = S4.t;
  const tart = '<ellipse cx="2" cy="-2" rx="22" ry="5" fill="#9bd17a"/><circle cx="24" cy="-8" r="6.5" fill="#9bd17a"/><circle cx="26" cy="-9" r="1.6" fill="#33304a"' + N + '/><path d="M-18 -3 q20 -32 40 0z" fill="#4f9a6a"/><path d="M-5 -4 l3 -11 h8 l3 11" fill="none" stroke="#2f6b4f" stroke-width="2"/>';
  const testaC = '<circle cx="7" cy="-30" r="8" fill="#3a3a4a"/><circle cx="9" cy="-32" r="2.4" fill="#fff"' + N + '/><circle cx="9.6" cy="-32" r="1.1" fill="#33304a"' + N + '/><path d="M14 -32 l9 3 l-9 3z" fill="#ffd23f"/>';
  const corvo = '<path d="M-3 0 v-6 M3 0 v-6" stroke-width="2"/><path d="M-8 -12 l-13 5 l3 -11z" fill="#3a3a4a"/><ellipse cy="-16" rx="11" ry="12" fill="#3a3a4a"/><path d="M-5 -20 q7 -3 11 6" fill="none" stroke="#6a6a80" stroke-width="2.5"/>' + testaC;
  const testaV = '<path d="M25 -52 l-4 -10 l-5 -1 M21 -62 l3 -5 M31 -53 l3 -10 l5 -2" fill="none" stroke="#9b6a3c" stroke-width="2.5"/><ellipse cx="29" cy="-48" rx="9" ry="7" fill="#c9905f"/><circle cx="31" cy="-49" r="1.7" fill="#33304a"' + N + '/><circle cx="37" cy="-46" r="2.2" fill="#33304a"' + N + '/>';
  const cervo = z => (z ? '<path d="M-14 0 v-18 M-6 0 v-18 M12 0 v-18 M19 0 v-18" stroke="#9b6a3c" stroke-width="4"/>' : '') + '<path d="M16 -28 l9 -16" stroke-width="12"/><path d="M16 -28 l9 -16" stroke="#c9905f" stroke-width="7"/><ellipse cx="2" cy="-24" rx="24" ry="11" fill="#c9905f"/>' +
    [[-10, -27], [0, -30], [-2, -21], [9, -25]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.5" fill="#fff"' + N + '/>').join('') + testaV;
  return '<rect width="400" height="240" fill="#8fd3ff"/>' + S4.W(
    '<g class="f1"><rect width="400" height="140" fill="#ffc48a"' + N + '/><rect y="84" width="400" height="56" fill="#ff9f7a" opacity=".5"' + N + '/><circle cx="316" cy="104" r="28" fill="#ffd23f"' + N + '/></g>' +
    '<g class="f4"><rect width="400" height="140" fill="#23265c"' + N + '/>' + S4.S + '</g>' +
    [14, 52, 92, 134, 300, 340, 384].map((x, k) => '<circle cx="' + x + '" cy="' + (136 + (k % 2) * 6) + '" r="' + (24 + (k % 3) * 4) + '" fill="#4f9a6a"/>').join('') +
    '<rect y="142" width="400" height="98" fill="#6cc24a"' + N + '/><ellipse cx="250" cy="168" rx="134" ry="22" fill="#5aa9ff"/>' +
    '<g class="f1"><path d="M290 160 h44 M298 169 h30 M306 177 h16" stroke="#ffd23f"/></g>' +
    '<g class="f4"><rect y="120" width="400" height="120" fill="#1b1d4a" opacity=".42"' + N + '/><circle class="sd-glow" cx="250" cy="48" r="26" fill="#ffd23f"/><ellipse class="sd-glow" cx="250" cy="170" rx="22" ry="5" fill="#fff5cf"' + N + '/>' +
    [[340, 172, 0], [162, 170, 1]].map(r => '<ellipse cx="' + r[0] + '" cy="' + r[1] + '" rx="16" ry="5" fill="#4f9a6a"/><g class="sd-float" style="animation-delay:' + r[2] * .8 + 's"><ellipse cx="' + r[0] + '" cy="' + (r[1] - 6) + '" rx="9" ry="6" fill="#6cc24a"/><circle cx="' + (r[0] - 4) + '" cy="' + (r[1] - 12) + '" r="3" fill="#fff"/><circle cx="' + (r[0] + 4) + '" cy="' + (r[1] - 12) + '" r="3" fill="#fff"/></g>').join('') + '</g>' +
    '<g class="f1 f4">' + T(112, 226, tart, 1.35) + T(170, 226, S4.topo('#e8b84a'), 1.35) + T(214, 226, corvo, 1.35) + T(266, 228, cervo(1), 1.35) + '</g>' +
    /* f2: il cacciatore con il bastone e la tartaruga; gli amici spiano da dietro il cespuglio */
    '<g class="f2">' + T(92, 200, '<circle cx="9" cy="-21" r="4.5" fill="#ffb3c4"/><circle cx="11" cy="-13" r="6.5" fill="#e8b84a"/><circle cx="13" cy="-14" r="1.6" fill="#33304a"' + N + '/>', 1.3) +
    T(138, 230, testaV, 1.3) + T(126, 208, testaC, 1.3) + '<path d="M78 230 q-6 -30 22 -34 q10 -22 38 -12 q26 -8 40 12 q18 4 14 34z" fill="#4f9a6a"/>' +
    T(276, 230, S4.P('#4bc0a8', '#7a4a2a', 'M8 -30 l7 -9', '<ellipse cy="-52" rx="19" ry="4.5" fill="#ffd23f"/><path d="M-9 -54 q9 -14 18 0z" fill="#ffd23f"/>') + '<path d="M4 -33 L64 -58" stroke="#9b6a3c" stroke-width="5"/><path d="M52 -53 v12" stroke-width="1.8"/>' + T(46, -32, tart, .62, -6), 1.45) + '</g>' +
    /* f3: il cervo fa finta, il corvo gli saltella accanto, il topo rosicchia la cordicella */
    '<g class="f3">' + T(150, 214, cervo(0), 1.3) + '<path d="M128 206 q22 6 44 0" fill="none" stroke="#6cc24a" stroke-width="7"/>' + T(214, 204, corvo, 1.25) +
    '<path d="M226 222 L384 190" stroke="#9b6a3c" stroke-width="7"/><path d="M340 199 q-8 8 -4 18" fill="none" stroke-width="2" stroke-dasharray="3 3"/>' + T(336, 232, tart, 1.15) +
    '<g class="sd-shake">' + T(280, 228, S4.topo('#e8b84a'), 1.75) + '</g><path d="M326 196 l6 -6 M330 205 l9 -2" stroke="#fff"/></g>');
})() };

/* ⛰️ Yu Gong e le due montagne: il vecchio davanti a casa e le due montagne; la famiglia in fila con le ceste verso il mare;
   due giganti gentili portano via le montagne; la strada dritta e il cielo rosa della sera */
ST_DISEGNI.s26 = { f: [0, 3, 6, 7], svg: (() => {
  const N = S4.N, T = S4.t, P = S4.P;
  const yu = (a, x, m) => P('#7f95c9', '#f4f4f4', a, '<path d="M-6 -36 q6 14 12 0z" fill="#fff"/>' + (x || ''), m);
  const cesta = '<path d="M8 -50 h22 l-4 16 h-14z" fill="#d9a773"/><path d="M12 -43 h14" stroke-width="1.5"/>';
  const monti = (a, b) => '<path d="M' + (a - 102) + ' 162 L' + a + ' 30 L' + (a + 102) + ' 162Z" fill="#6f9a7a"/><path d="M' + (b - 106) + ' 162 L' + b + ' 46 L' + (b + 106) + ' 162Z" fill="#8a94a8"/>' +
    '<ellipse class="sd-drift" cx="' + a + '" cy="48" rx="40" ry="10" fill="#fff" opacity=".85"' + N + '/><ellipse class="sd-drift" style="animation-delay:-5s" cx="' + b + '" cy="62" rx="40" ry="10" fill="#fff" opacity=".85"' + N + '/>';
  const gigante = (x, c, h, m) => T(x, 184, P(c, h, 'M-8 -30 l-16 -24 M8 -30 l16 -24') + '<path d="M-30 -56 L2 -96 L32 -56Z" fill="' + m + '"/><ellipse cx="2" cy="-86" rx="14" ry="4" fill="#fff" opacity=".85"' + N + '/>', 1.68);
  return '<rect width="400" height="240" fill="#8fd3ff"/>' + S4.W(
    '<g class="f4"><rect width="400" height="162" fill="#ffb3c4"' + N + '/><rect y="104" width="400" height="58" fill="#ff9f7a" opacity=".55"' + N + '/><circle cx="300" cy="156" r="22" fill="#ffd23f"' + N + '/></g>' +
    '<g class="f1 f2">' + monti(112, 236) + '</g>' +
    '<rect y="160" width="400" height="80" fill="#6cc24a"' + N + '/><path d="M296 160 H400 V184 Q350 172 296 160Z" fill="#5aa9ff"/>' +
    '<g class="f3">' + gigante(206, '#a879ff', '#7a4a2a', '#6f9a7a') + gigante(322, '#4bc0a8', '#33304a', '#8a94a8') + '</g>' +
    '<g class="f4"><path d="M226 160 h14 L340 240 H250Z" fill="#d9a773"/><path d="M170 176 L90 240 M300 176 L398 226" stroke="#4f9a6a" stroke-width="2"/></g>' +
    '<rect x="88" y="138" width="72" height="46" fill="#f0dcb8"/><path d="M74 142 q10 -2 16 -22 h68 q6 20 16 22z" fill="#b5523f"/><rect x="94" y="150" width="14" height="12" fill="#ffd23f"/><rect x="118" y="156" width="18" height="28" fill="#9b6a3c"/>' +
    '<g class="f1">' + T(190, 210, yu('M8 -30 l8 -6', '<path d="M17 4 V-48" stroke="#9b6a3c" stroke-width="4"/>'), 1.35) + '</g>' +
    /* f2: in fila con le ceste verso il mare; il bambino piccolo saltella dietro */
    '<g class="f2"><path d="M160 216 Q262 208 320 174" fill="none" stroke="#d9a773" stroke-width="18"/>' +
    T(302, 190, yu('M8 -30 l10 -12', cesta)) + T(264, 204, P('#e5484d', '#33304a', 'M8 -30 l10 -12', cesta), 1.05) + T(226, 212, P('#ffd23f', '#7a4a2a', 'M8 -30 l10 -12', cesta), .9) +
    '<g class="sd-float">' + T(188, 218, P('#ff9f43', '#33304a', 'M8 -30 l10 -12', '<path d="M10 -48 h14 l-3 10 h-8z" fill="#d9a773"/>'), .65) + '</g></g>' +
    /* f3: la famiglia guarda a bocca aperta */
    '<g class="f3">' + T(178, 222, yu(0, 0, 'o'), .75) + T(204, 224, P('#e5484d', '#33304a', 0, 0, 'o'), .75) + T(228, 226, P('#ff9f43', '#33304a', 0, 0, 'o'), .6) + '</g>' +
    /* f4: seduti sulla panca davanti a casa, guardano il cielo rosa */
    '<g class="f4">' + T(182, 212, yu(0, 0, 'u'), 1.05) + T(210, 212, P('#ffd23f', '#7a4a2a', 0, 0, 'u'), .8) + T(232, 212, P('#ff9f43', '#33304a', 0, 0, 'u'), .7) +
    '<rect x="164" y="200" width="82" height="9" fill="#9b6a3c"/><path d="M172 209 v10 M238 209 v10" stroke-width="4"/></g>');
})() };

/* 🐐 I tre capri sul ponte: i tre capri davanti al ponte; il piccolo passa e sotto spuntano occhi e naso del troll;
   il capro grande dà la spinta e il troll fa il tuffo (buffo); sera sul monte, i tre capri dormono vicini */
ST_DISEGNI.s27 = { f: [0, 3, 5, 6], svg: (() => {
  const N = S4.N, T = S4.t;
  const capro = (c, z, m) => (z ? '<path d="M-12 0 v-14 M-5 0 v-14 M8 0 v-14 M14 0 v-14" stroke-width="3.5"/>' : '') + '<path d="M-19 -24 l-6 -4" stroke-width="3"/><ellipse cy="-20" rx="20" ry="11" fill="' + c + '"/>' +
    '<path d="M18 -36 q-6 -16 -16 -8" fill="none" stroke="#9b6a3c" stroke-width="4"/><ellipse cx="22" cy="-30" rx="8" ry="10" fill="' + c + '"/><path d="M23 -21 l-1 8 l5 -6z" fill="#fff"/>' +
    (m ? '<path d="M21 -32 q2 1.5 4 0" fill="none" stroke-width="1.6"/>' : '<path d="M24 -32 h0" stroke-width="3.6"/>');
  const occhi = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="9" fill="#fff"/><circle cx="' + (x + 20) + '" cy="' + y + '" r="9" fill="#fff"/><path d="M' + (x + 1) + ' ' + (y + 1) + 'h0M' + (x + 21) + ' ' + (y + 1) + 'h0" stroke-width="7"/>';
  const naso = (x, y) => '<path d="M' + x + ' ' + y + ' q22 -2 30 8 q-2 8 -12 4 q-10 -4 -18 -4z" fill="#ff9fb2"/>';
  return '<rect width="400" height="240" fill="#8fd3ff"/>' + S4.W(
    '<path d="M170 130 Q290 0 410 118 V140 H170Z" fill="#4f9a6a"/><rect y="124" width="400" height="20" fill="#9bd17a"' + N + '/>' +
    '<rect x="110" y="140" width="180" height="100" fill="#5aa9ff"' + N + '/><path d="M150 200 q10 -5 20 0 M220 222 q10 -5 20 0 M240 178 q10 -5 20 0" fill="none" stroke="#dcedff"/>' +
    '<path d="M-4 140 H126 L140 244 H-4Z" fill="#6cc24a"/><path d="M404 140 H274 L262 244 H404Z" fill="#6cc24a"/>' +
    '<path d="M126 140 Q200 186 274 140Z" fill="#2f3a78" opacity=".55"' + N + '/>' +
    '<g class="f2">' + occhi(178, 154) + naso(198, 162) + '</g>' +
    '<rect x="100" y="128" width="200" height="12" fill="#c9905f"/><path d="M132 128 v12 M164 128 v12 M196 128 v12 M228 128 v12 M260 128 v12" stroke-width="2"/><path d="M104 128 v-18 M296 128 v-18 M104 112 H296" stroke="#9b6a3c" stroke-width="4"/>' +
    '<g class="f1">' + T(44, 140, capro('#b08a64', 1), 1.25) + T(102, 140, capro('#d9c3a0', 1), 1) + T(148, 128, capro('#f4ecdf', 1), .75) + '</g>' +
    '<g class="f2">' + T(44, 140, capro('#b08a64', 1), 1.25) + T(102, 140, capro('#d9c3a0', 1), 1) + '<g class="sd-float">' + T(200, 128, capro('#f4ecdf', 1), .75) + '</g></g>' +
    /* f3: il capro grande spinge con le corna; il troll, buffo, cade nel torrente */
    '<g class="f3">' + T(312, 140, capro('#f4ecdf', 1), .75) + T(360, 140, capro('#d9c3a0', 1), 1) + T(186, 128, capro('#b08a64', 1), 1.35, 14) +
    '<g class="sd-shake">' + T(248, 186, '<path d="M-14 -10 l-14 -18 M14 -10 l16 -16" stroke="#9bcf8a" stroke-width="8"/><circle r="22" fill="#9bcf8a"/><path d="M-14 -16 l-4 -12 l9 7 l3 -11 l6 10 l6 -9 l1 12" fill="#7a4a2a"/>' + occhi(-14, -6) + naso(-2, 4) + '<path d="M-6 14 v1" stroke-width="7"/>') + '</g>' +
    [[214, 206, 0], [284, 198, .4], [228, 182, .8], [270, 214, 1.2]].map(d => '<circle class="sd-pop" style="animation-delay:' + d[2] + 's" cx="' + d[0] + '" cy="' + d[1] + '" r="5" fill="#dcedff"/>').join('') + '</g>' +
    /* f4: sera sul monte */
    '<g class="f4"><rect width="400" height="240" fill="#2f3a78"' + N + '/>' + S4.S + '<circle class="sd-glow" cx="320" cy="50" r="22" fill="#fff5cf"' + N + '/><circle cx="330" cy="44" r="20" fill="#2f3a78"' + N + '/>' +
    '<path d="M-4 168 Q200 104 404 168 V244 H-4Z" fill="#4f9a6a"/><path d="M110 200 l4 -8 l4 8 M300 214 l4 -8 l4 8 M60 160 l4 -8 l4 8" fill="none" stroke="#9bd17a" stroke-width="2"/>' +
    T(150, 194, capro('#b08a64', 0, 1), 1.6) + T(238, 186, capro('#d9c3a0', 0, 1), 1.25) + T(310, 184, capro('#f4ecdf', 0, 1), .95) + '</g>');
})() };

/* 🌕 La luna nel pozzo: Nasreddin si affaccia al pozzo nel cortile; dentro il pozzo, il riflesso della luna;
   tira la corda con tutte le forze; seduto per terra, sorride alla luna al suo posto nel cielo */
ST_DISEGNI.s28 = { f: [0, 2, 3, 4], svg: (() => {
  const N = S4.N, T = S4.t, P = S4.P;
  const turb = '<path d="M-12 -49 q0 -12 12 -12 q12 0 12 12 q-12 -5 -24 0z" fill="#fff"/><path d="M-6 -36 q6 9 12 0" fill="#9aa0aa"' + N + '/>';
  const nas = (a, m, x) => P('#4bc0a8', 0, a, turb + (x || ''), m);
  return '<rect width="400" height="240" fill="#4a4a86"/>' + S4.W(
    '<circle class="sd-glow" cx="318" cy="50" r="26" fill="#fff5cf"/><circle cx="310" cy="44" r="4" fill="#efe3b0"' + N + '/><circle cx="326" cy="58" r="5" fill="#efe3b0"' + N + '/>' +
    '<g class="f4">' + S4.S + '<circle cx="318" cy="50" r="36" fill="none" stroke="#fff5cf" stroke-width="2" opacity=".5"/></g>' +
    '<path d="M-4 170 V112 H70 V96 H130 V170Z" fill="#d9a773"/><path d="M276 170 V104 H360 V120 H404 V170Z" fill="#d9a773"/><rect x="92" y="114" width="14" height="16" fill="#ffd23f"/><rect x="300" y="122" width="14" height="16" fill="#ffd23f"/><rect x="372" y="134" width="12" height="14" fill="#ffd23f"/>' +
    '<rect y="168" width="400" height="72" fill="#c9905f"' + N + '/>' +
    '<path d="M164 142 V92 M236 142 V92 M156 92 H244" stroke="#9b6a3c" stroke-width="6"/><path d="M200 92 V140" stroke="#d9a773" stroke-width="2.5"/>' +
    '<rect x="158" y="140" width="84" height="46" fill="#a7a3b8"/><path d="M158 156 h84 M158 171 h84 M184 140 v16 M214 156 v15 M190 171 v15" stroke-width="2"/><ellipse cx="200" cy="140" rx="42" ry="10" fill="#8a86a0"/><ellipse cx="200" cy="140" rx="33" ry="6" fill="#23265c"' + N + '/>' +
    '<g class="f1">' + T(270, 204, nas('M-8 -30 l-12 8', 'o'), 1.4, -24) + '<path d="M232 136 h14 l-2 10 h-10z" fill="#9b6a3c"/></g>' +
    /* f3: tira la corda come al tiro alla fune */
    '<g class="f3"><path d="M200 138 L216 116 L270 150" fill="none" stroke="#d9a773" stroke-width="3"/>' + T(286, 214, nas('M-8 -30 l-18 -2 M8 -30 l-30 4', 'o'), 1.2, 16) + '<path d="M326 140 l10 -4 M328 152 l12 0 M326 164 l10 4" stroke="#fff5cf"/></g>' +
    /* f4: seduto per terra con un pezzo di corda, sorride alla luna */
    '<g class="f4">' + T(300, 214, '<path d="M-4 -2 h-34 v-6 M6 0 h-38 v-6" fill="none" stroke-width="12"/><path d="M-4 -2 h-34 v-6 M6 0 h-38 v-6" fill="none" stroke="#4bc0a8" stroke-width="7"/>' + nas('M-8 -30 l-14 10 M8 -30 l14 -14', 'u', '<path d="M22 -46 q8 -6 4 -14 q-6 -6 2 -12" fill="none" stroke="#d9a773" stroke-width="3"/>'), 1.15, -8) + '</g>' +
    /* f2: primo piano dentro il pozzo, con il riflesso della luna */
    '<g class="f2"><rect width="400" height="240" fill="#2f3a78"' + N + '/><ellipse cx="200" cy="156" rx="178" ry="86" fill="#a7a3b8"/><path d="M60 110 l20 14 M330 100 l-16 16 M120 220 l10 -16 M290 222 l-8 -16" stroke-width="2"/>' +
    '<ellipse cx="200" cy="160" rx="132" ry="58" fill="#1b1d4a"/><ellipse class="sd-pop" cx="206" cy="164" rx="46" ry="12" fill="none" stroke="#fff5cf" stroke-width="2" opacity=".5"/><ellipse class="sd-glow" cx="206" cy="164" rx="26" ry="20" fill="#fff5cf"/>' +
    '<path d="M252 82 L210 122" stroke="#d9a773" stroke-width="3"/><path d="M198 120 h24 l-3 16 h-18z" fill="#9b6a3c"/>' +
    T(200, 112, '<circle cy="-44" r="11" fill="#ffd9b8"/>' + turb + S4.Q(-41, 'o'), 1.6) + '<path d="M180 56 L148 82 M220 56 L252 82" stroke-width="10"/><path d="M180 56 L148 82 M220 56 L252 82" stroke="#ffd9b8" stroke-width="6"/></g>');
})() };

/* ☀️ Perché il Sole e la Luna vivono nel cielo: il Sole e la Luna davanti alla casetta; il Sole costruisce il grande cortile;
   l'Acqua entra con pesci, granchi e tartarughe fino alle ginocchia; la sera, il Sole e la Luna in cielo guardano il fiume */
ST_DISEGNI.s29 = { f: [0, 3, 4, 6], svg: (() => {
  const N = S4.N, T = S4.t;
  const sole = (m, z) => (z ? '<path d="M-7 20 v14 M7 20 v14" stroke-width="4"/>' : '') + '<path d="M0 -36 v-8 M0 36 v8 M-36 0 h-8 M36 0 h8 M-26 -26 l-6 -6 M26 -26 l6 -6 M-26 26 l-6 6 M26 26 l6 6" stroke="#ff9f43" stroke-width="5"/><circle r="26" fill="#ffd23f"/><circle cx="-14" cy="6" r="4" fill="#ff9f7a"' + N + '/><circle cx="14" cy="6" r="4" fill="#ff9f7a"' + N + '/>' + S4.Q(-4, m);
  const luna = (m, z) => (z ? '<path d="M-6 18 v14 M6 18 v14" stroke-width="4"/>' : '') + '<circle r="22" fill="#dcedff"/><circle cx="-10" cy="-12" r="4" fill="#b9c6e6"' + N + '/><circle cx="12" cy="10" r="3" fill="#b9c6e6"' + N + '/>' + S4.Q(-2, m);
  const pesce = (x, y, c) => '<path d="M' + x + ' ' + y + ' q10 -9 18 0 q-8 9 -18 0z M' + x + ' ' + y + ' l-7 -5 v10z" fill="' + c + '"/>';
  return '<rect width="400" height="240" fill="#8fd3ff"/>' + S4.W(
    '<g class="f4"><rect width="400" height="150" fill="#2f3a78"' + N + '/><rect y="112" width="400" height="38" fill="#a879ff" opacity=".45"' + N + '/>' + S4.S + '</g>' +
    '<rect y="148" width="400" height="92" fill="#6cc24a"' + N + '/><path d="M330 148 h22 q-6 40 52 62 v34 h-44 q-56 -40 -30 -96z" fill="#5aa9ff"/>' +
    '<path d="M44 150 q-6 -50 10 -86" fill="none" stroke="#9b6a3c" stroke-width="7"/><path d="M54 64 q-24 -10 -40 6 M54 64 q-10 -24 -32 -22 M54 64 q14 -24 36 -18 M54 64 q26 -4 34 16 M54 64 q-2 -20 4 -32" fill="none" stroke="#4f9a6a" stroke-width="7"/>' +
    '<g class="f1"><rect x="180" y="150" width="40" height="34" fill="#e8c99a"/><path d="M174 152 L200 128 L226 152Z" fill="#c9905f"/><rect x="194" y="166" width="12" height="18" fill="#9b6a3c"/>' + T(136, 156, sole(), 1, 0) + T(270, 160, luna()) + '</g>' +
    '<g class="f2 f3"><path d="M96 118 H388 V136 H96Z M70 182 L96 118 V136 L70 200Z" fill="#e8c99a"/><rect x="210" y="104" width="62" height="40" fill="#f0dcb8"/><path d="M202 106 L241 80 L280 106Z" fill="#c9905f"/><rect x="234" y="120" width="14" height="24" fill="#9b6a3c"/></g>' +
    '<g class="f2"><path d="M76 200 H180 V218 H70Z M222 200 H392 V218 H222Z" fill="#e8c99a"/><path d="M90 209 h20 M140 209 h20 M240 209 h20 M300 209 h20 M350 209 h20" stroke-width="2"/>' +
    T(150, 156, sole() + '<rect x="24" y="0" width="20" height="12" fill="#c9905f"/>', .9) + T(336, 166, luna(), .9) + '<rect class="sd-float" x="190" y="186" width="20" height="12" fill="#c9905f"/></g>' +
    '<g class="f3"><path d="M96 136 H388 V218 H70Z" fill="#5aa9ff" opacity=".85"/>' + T(150, 158, sole('o', 1), .9) + T(316, 166, luna('o', 1), .9) +
    '<path class="sd-wave" d="M76 190 q12 -6 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0" fill="none" stroke="#dcedff"/><path d="M76 200 H180 V218 H70Z M222 200 H392 V218 H222Z" fill="#e8c99a"/>' +
    pesce(208, 176, '#ff9f43') + pesce(250, 194, '#ffd23f') + '<ellipse cx="370" cy="190" rx="13" ry="8" fill="#4f9a6a"/><circle cx="386" cy="188" r="5" fill="#9bd17a"/>' +
    '<g class="sd-float"><ellipse cx="110" cy="198" rx="11" ry="7" fill="#e5484d"/><path d="M100 194 l-6 -8 M120 194 l6 -8" stroke="#e5484d" stroke-width="4"/></g></g>' +
    '<g class="f4"><rect y="148" width="400" height="92" fill="#23265c" opacity=".35"' + N + '/>' + T(176, 56, sole(), .85) + T(290, 52, luna(), .95) +
    [[352, 176, 0], [374, 210, .6], [360, 230, 1.2]].map(p => '<path class="sd-twinkle" style="animation-delay:' + p[2] + 's" d="M' + p[0] + ' ' + (p[1] - 7) + ' v14 M' + (p[0] - 7) + ' ' + p[1] + ' h14" stroke="#fff5cf"/>').join('') + '</g>');
})() };

/* 🌸 Fiori e diamanti: la ragazza gentile dà da bere alla vecchina; a casa, a ogni parola cadono rose, perle e diamanti;
   la sorella alla fontana con la signora vestita da principessa (e un piccolo rospo buffo); il principe e, lontano, la sorella gentile anche lei */
ST_DISEGNI.s30 = { f: [0, 3, 4, 5], svg: (() => {
  const N = S4.N, T = S4.t, P = S4.P, L = S4.L;
  const brocca = c => '<path d="M-7 0 q-6 -10 0 -18 v-4 h14 v4 q6 8 0 18z M7 -16 q7 2 2 10" fill="' + c + '"/>';
  const bimba = (a, x, m) => P('#ff7a9c', '#7a4a2a', a, L('#7a4a2a') + (x || ''), m);
  const sorella = (a, x, m) => P('#a879ff', '#33304a', a, L('#33304a') + (x || ''), m);
  const vecchina = (a, m) => P('#8a86a0', '#e6e6ee', a, '<path d="M-12 -30 q12 10 24 0 l-2 10 q-10 6 -20 0z" fill="#4bc0a8"/>', m);
  const fontana = '<rect x="96" y="150" width="76" height="36" fill="#b9b5c8"/><ellipse cx="134" cy="150" rx="38" ry="7" fill="#5aa9ff"/><rect x="126" y="110" width="16" height="40" fill="#b9b5c8"/><path d="M142 118 q14 0 16 30" fill="none" stroke="#5aa9ff" stroke-width="4" stroke-dasharray="6 6" class="sd-dash"/>';
  const rospo = '<ellipse cx="0" cy="-7" rx="10" ry="7" fill="#6cc24a"/><circle cx="-5" cy="-14" r="3.5" fill="#fff"/><circle cx="5" cy="-14" r="3.5" fill="#fff"/><path d="M-5 -14h0M5 -14h0" stroke-width="3"/><path d="M-4 -6 q4 3 8 0" fill="none" stroke-width="1.6"/>';
  const fiori = '<g stroke="none">' + [[230, 214, '#ff7a9c'], [330, 222, '#ffd23f'], [360, 196, '#a879ff'], [100, 206, '#fff']].map(f => '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="4" fill="' + f[2] + '"/>').join('') + '</g>';
  return '<rect width="400" height="240" fill="#bfe8ff"/>' + S4.W(
    '<rect y="168" width="400" height="72" fill="#6cc24a"' + N + '/><circle cx="30" cy="150" r="30" fill="#4f9a6a"/><circle cx="380" cy="146" r="34" fill="#4f9a6a"/><rect y="166" width="400" height="4" fill="#6cc24a"' + N + '/>' +
    '<g class="f1 f3">' + fontana + '</g>' +
    '<g class="f1">' + fiori + T(212, 212, bimba('M8 -30 l18 -10'), 1.3) + T(242, 186, brocca('#c9905f')) + T(296, 212, vecchina('M-8 -30 l-12 -6'), 1.3) + '</g>' +
    '<g class="f3">' + T(206, 212, sorella('M8 -30 l4 14', T(14, -12, brocca('#dcedff'), .8), '-'), 1.3) +
    T(296, 212, '<path d="M-10 -32 L-26 0 H26 L10 -32Z" fill="#dcedff"/>' + P('#dcedff', '#ffd23f', 'M-8 -30 l-10 -8', '<path d="M-7 -56 l2 -7 l5 5 l5 -5 l2 7z" fill="#ffd23f"/>'), 1.3) +
    '<g class="sd-float">' + T(252, 226, rospo, 1.3) + '</g></g>' +
    /* f2: la cucina, a ogni parola rose, perle e diamanti */
    '<g class="f2"><rect width="400" height="240" fill="#f3d9b0"' + N + '/><rect y="182" width="400" height="58" fill="#c9905f"' + N + '/><path d="M0 182 H400" stroke-width="3"/>' +
    '<rect x="160" y="30" width="80" height="60" fill="#bfe8ff"/><path d="M200 30 v60 M160 60 h80" stroke-width="3"/><path d="M300 182 V90 H380 V182 M300 110 H380" fill="#d9a773"/><path d="M318 182 q22 -40 44 0" fill="#ff9f43"/>' +
    T(110, 220, P('#c9905f', '#7a4a2a', 0, '<circle cy="-58" r="6" fill="#7a4a2a"/>', 'o'), 1.35) + T(290, 222, sorella(0, 0, 'o'), 1.3) + T(200, 220, bimba(), 1.35) +
    [[238, 148, '#ff7a9c', 0], [162, 164, '#ff5c8a', .7], [250, 198, '#ff7a9c', 1.4]].map(r => '<g class="sd-float" style="animation-delay:' + r[3] + 's"><circle cx="' + r[0] + '" cy="' + r[1] + '" r="7" fill="' + r[2] + '"/><path d="M' + (r[0] - 3) + ' ' + r[1] + ' q3 -4 6 0" fill="none" stroke-width="1.5"/></g>').join('') +
    '<g stroke="none"><circle cx="228" cy="176" r="4" fill="#fff"/><circle cx="172" cy="198" r="4" fill="#fff"/><circle cx="232" cy="226" r="4" fill="#fff"/></g>' +
    [[156, 136, 0], [246, 172, .9], [176, 226, .4]].map(d => '<path class="sd-twinkle" style="animation-delay:' + d[2] + 's" d="M' + d[0] + ' ' + (d[1] - 8) + ' l6 8 l-6 8 l-6 -8z" fill="#bfe8ff" stroke-width="2"/>').join('') + '</g>' +
    /* f4: il bosco al tramonto; lontano, la sorella porge l'acqua alla vecchina */
    '<g class="f4"><rect width="400" height="168" fill="#ffc48a"' + N + '/><circle cx="200" cy="150" r="26" fill="#ffd23f"' + N + '/><rect y="168" width="400" height="72" fill="#4f9a6a"' + N + '/>' +
    [[20, 110], [72, 130], [128, 96], [356, 104], [396, 120]].map(t => '<path d="M' + (t[0] - 26) + ' 178 L' + t[0] + ' ' + t[1] + ' L' + (t[0] + 26) + ' 178Z" fill="#2f6b4f"/>').join('') +
    T(130, 222, P('#5aa9ff', '#7a4a2a', 'M8 -30 l16 4', '<path d="M-9 -32 l-8 30 h8z" fill="#e5484d"/><path d="M-7 -55 l2 -6 l5 4 l5 -4 l2 6z" fill="#ffd23f"/>'), 1.35) + T(186, 222, bimba('M-8 -30 l-14 6'), 1.35) +
    '<g class="sd-heart"><path d="M158 140 q-6 -8 0 -10 q4 0 4 4 q0 -4 4 -4 q6 2 0 10 l-4 4z" fill="#ff5c8a"/></g>' +
    T(286, 196, '<rect x="-20" y="-26" width="40" height="26" fill="#b9b5c8"/><ellipse cy="-26" rx="20" ry="4" fill="#5aa9ff"/>' + T(-30, 0, sorella('M8 -30 l12 -6')) + T(4, -34, brocca('#dcedff'), .7) + T(40, 0, vecchina('M-8 -30 l-10 -6')), .75) + '</g>');
})() };

/* 🐓 Il gallo e il topo: il topo sul noce lancia la noce in testa al gallo; il gallo va dalla vecchietta (dietro: cane, forno, bosco);
   la catena: fontana, bosco, forno, cane, casetta, e il gallo con la brocca; il gallo con la testa fasciata e il topo dividono le noci */
ST_DISEGNI.s31 = { f: [0, 3, 4, 6], svg: (() => {
  const N = S4.N, T = S4.t;
  const gallo = (b, x) => '<path d="M-4 0 v-12 M4 0 v-12" stroke="#ff9f43" stroke-width="3"/><path d="M-12 -22 q-22 -20 -6 -36 q2 16 14 20z" fill="#4f9a6a"/><path d="M-12 -20 q-18 -6 -14 -26 q8 12 18 14z" fill="#4bc0a8"/>' +
    '<ellipse cy="-20" rx="16" ry="13" fill="#e5484d"/><path d="M-8 -22 q8 10 16 0" fill="none" stroke="#a8323a" stroke-width="2.5"/><circle cx="12" cy="-38" r="8" fill="#e5484d"/><path d="M8 -44 q2 -8 5 -2 q3 -8 5 0 q3 -4 3 2z" fill="#ff5c8a"/>' +
    '<path d="M19 -40 l8 3 l-8 3z" fill="#ffd23f"/><path d="M14 -40h0" stroke-width="3.6"/><path d="M18 -33 q2 6 -2 6z" fill="#ff5c8a"/>' + (b ? '<path d="M4 -42 q8 -5 16 0" fill="none" stroke-width="7"/><path d="M4 -42 q8 -5 16 0" fill="none" stroke="#fff" stroke-width="4"/>' : '') + (x || '');
  const noce = (x, y, c) => '<circle' + (c ? ' class="' + c + '"' : '') + ' cx="' + x + '" cy="' + y + '" r="5" fill="#9b6a3c"/>';
  const albero = '<path d="M310 214 V110 M310 132 L262 102" stroke="#9b6a3c" stroke-width="14"/><circle cx="280" cy="72" r="40" fill="#4f9a6a"/><circle cx="340" cy="66" r="42" fill="#4f9a6a"/><circle cx="312" cy="36" r="34" fill="#4f9a6a"/>' + noce(300, 50) + noce(350, 80) + noce(330, 34);
  const cane = '<path d="M-14 0 v-10 M10 0 v-10" stroke-width="4"/><ellipse cy="-14" rx="18" ry="10" fill="#c9905f"/><path d="M-16 -18 q-10 -8 -6 -14" fill="none" stroke-width="3"/><circle cx="16" cy="-26" r="10" fill="#c9905f"/><path d="M10 -32 q-6 8 0 14" fill="#9b6a3c"/><path d="M18 -28h0" stroke-width="3.4"/><circle cx="25" cy="-24" r="2.5" fill="#33304a"/>';
  const forno = '<path d="M-24 0 q0 -38 24 -38 q24 0 24 38z" fill="#d9a773"/><path d="M-10 0 q0 -16 10 -16 q10 0 10 16z" fill="#33304a"/><path d="M-4 0 q4 -10 8 0z" fill="#ff9f43"' + N + '/>';
  const bosco = '<path d="M-14 0 v-14 M14 0 v-10" stroke="#9b6a3c" stroke-width="5"/><circle cx="-14" cy="-26" r="16" fill="#4f9a6a"/><circle cx="14" cy="-22" r="14" fill="#2f6b4f"/>';
  const casa = '<rect x="-24" y="-34" width="48" height="34" fill="#f0dcb8"/><path d="M-30 -32 L0 -54 L30 -32Z" fill="#e5484d"/><rect x="-8" y="-20" width="16" height="20" fill="#9b6a3c"/>';
  const fonte = '<rect x="-18" y="-22" width="36" height="22" fill="#b9b5c8"/><rect x="-5" y="-42" width="10" height="20" fill="#b9b5c8"/><path d="M5 -36 q8 0 8 14" fill="none" stroke="#5aa9ff" stroke-width="3"/>';
  const nonna = S4.P('#8a86a0', '#e6e6ee', 'M8 -30 l10 6', '<path d="M-12 -30 q12 10 24 0 l-2 10 q-10 6 -20 0z" fill="#4bc0a8"/>');
  return '<rect width="400" height="240" fill="#8fd3ff"/>' + S4.W(
    '<path d="M-4 150 Q100 110 220 146 Q320 118 404 146 V244 H-4Z" fill="#9bd17a"/><rect y="168" width="400" height="72" fill="#6cc24a"' + N + '/>' +
    '<g class="f1 f4"><circle class="sd-glow" cx="80" cy="44" r="22" fill="#ffd23f"/>' + albero + '</g>' +
    '<g class="f1">' + T(230, 212, gallo(), 1.6) + T(262, 102, S4.topo('#a7a3b8'), 1.2, -10) + '<path d="M270 90 l-10 -8" stroke="#ffd9b8" stroke-width="3"/>' + noce(258, 122, 'sd-float') + '<path d="M246 136 l-6 -8 M262 136 l6 -8" stroke="#fff"/></g>' +
    /* f2: la strada verso la vecchietta; dietro, il cane, il forno e il bosco */
    '<g class="f2"><path d="M80 240 Q200 196 300 196 H404 V214 H310 Q220 214 150 244Z" fill="#e8d2a8"/>' + T(110, 162, bosco, .9) + T(170, 160, forno, .7) + T(226, 160, cane, .8) +
    T(340, 196, casa, 1.5) + '<rect x="300" y="186" width="26" height="8" fill="#9b6a3c"/>' + T(300, 196, nonna, 1.2) + '<g class="sd-float">' + T(206, 226, gallo(), 1.3) + '</g></g>' +
    /* f3: la catena, uno accanto all'altro */
    '<g class="f3"><path d="M-4 196 H404 V212 H-4Z" fill="#e8d2a8"/>' + T(80, 170, fonte, 1.1) + T(146, 170, bosco, 1.1) + T(214, 170, forno, .9) + T(278, 170, cane, 1.1) + T(350, 170, casa, 1.1) +
        T(170, 232, gallo(1, '<path d="M14 -30 q12 0 14 10" fill="none" stroke-width="3"/><path d="M22 -20 q-4 8 2 16 h10 q6 -8 2 -16z" fill="#5aa9ff"/>'), 1.1) + '</g>' +
    /* f4: la testa fasciata, e le noci una a testa */
    '<g class="f4">' + T(236, 222, gallo(1), 1.5) + T(292, 222, S4.topo('#a7a3b8'), 1.5, 0) + noce(262, 218) + noce(272, 222) + '<path d="M254 214 l4 -4" stroke="#fff" stroke-width="2"/></g>');
})() };

/* 🌊 Marie e la mappa del mare nascosto (storia vera): la ragazza con il libro di musica davanti all'università, tra le foglie d'autunno;
   al tavolo da disegno con i fogli di numeri, il mare e una nave dalla finestra; il disegno delle montagne sott'acqua con la valle a V
   e la lente; la grande mappa dei fondali appesa alla parete, alla luce calma della sera */
ST_DISEGNI.s32 = { f: [0, 2, 4, 6], svg: (() => {
  const N = S4.N, T = S4.t, P = S4.P;
  const marie = (c, a, x, m) => P(c, '#7a4a2a', a, '<path d="M-12 -44 q-4 8 2 12 M12 -44 q4 8 -2 12" fill="none" stroke="#7a4a2a" stroke-width="4"/>' + (x || ''), m);
  const righe = (x, y, n) => '<path d="' + Array.from({ length: n }, (_, k) => 'M' + x + ' ' + (y + k * 7) + 'h' + (14 + (k * 7) % 12) + 'm4 0h8').join('') + '" stroke="#8a86a0" stroke-width="2" stroke-dasharray="3 2"/>';
  const dorsale = 'L60 172 L90 186 L120 140 L150 160 L174 112 L190 150 L200 178 L210 150 L226 112 L250 160 L280 140 L310 186 L340 172';
  return '<rect width="400" height="240" fill="#bfe8ff"/>' + S4.W(
    /* f1: l'università, le foglie d'autunno */
    '<g class="f1"><rect y="190" width="400" height="50" fill="#c9905f"' + N + '/><path d="M120 92 L220 52 L320 92Z" fill="#e8dcc8"/><rect x="126" y="92" width="188" height="88" fill="#f0e6d2"/>' +
    '<path d="M148 100 v76 M180 100 v76 M212 100 v76 M244 100 v76 M276 100 v76 M300 100 v76" stroke="#b9b5c8" stroke-width="8"/><rect x="116" y="178" width="208" height="12" fill="#d9d2c5"/>' +
    '<path d="M50 190 V120" stroke="#9b6a3c" stroke-width="10"/><circle cx="50" cy="96" r="38" fill="#ff9f43"/><path d="M364 190 V128" stroke="#9b6a3c" stroke-width="10"/><circle cx="364" cy="104" r="34" fill="#e5484d"/>' +
    [[100, 60, 0, '#ffd23f'], [340, 60, 1.2, '#ff9f43'], [96, 150, 2.1, '#e5484d']].map(f => '<path class="sd-float" style="animation-delay:' + f[2] + 's" d="M' + f[0] + ' ' + f[1] + ' q8 -8 14 0 q-8 8 -14 0z" fill="' + f[3] + '"/>').join('') +
    T(282, 222, marie('#a879ff', 'M8 -30 l4 14', '<rect x="8" y="-24" width="14" height="18" fill="#e5484d"/><path d="M17 -11 v-8" stroke="#fff" stroke-width="2"/><circle cx="15" cy="-11" r="2.5" fill="#fff"' + N + '/>'), 1.35) +
    '<rect x="322" y="196" width="68" height="8" fill="#9b6a3c"/><path d="M330 204 v26 M382 204 v26" stroke-width="4"/><ellipse cx="340" cy="190" rx="10" ry="7" fill="#9aa0aa"/><ellipse cx="360" cy="191" rx="8" ry="6" fill="#c9905f"/><ellipse cx="376" cy="192" rx="7" ry="5" fill="#7d838e"/></g>' +
    /* f2: l'ufficio, il tavolo da disegno, la finestra sul mare */
    '<g class="f2"><rect width="400" height="240" fill="#f3e6cc"' + N + '/><rect y="200" width="400" height="40" fill="#c9905f"' + N + '/>' +
    '<rect x="270" y="26" width="100" height="80" fill="#8fd3ff"/><rect x="270" y="72" width="100" height="34" fill="#5aa9ff"/><g class="sd-drift"><path d="M300 72 h28 l-5 8 h-18z" fill="#fff"/><path d="M314 72 v-18 l10 12z" fill="#fff"/></g><path d="M320 26 v80" stroke-width="3"/>' +
    '<rect x="80" y="30" width="44" height="56" fill="#fff"/>' + righe(86, 38, 7) + '<path d="M130 200 L170 140 M226 200 L200 150" stroke="#9b6a3c" stroke-width="6"/><path d="M100 150 L238 130 L242 150 L104 170Z" fill="#fff"/>' + righe(118, 146, 2) +
    '<path d="M150 154 L220 144" stroke="#5aa9ff"/><rect x="170" y="124" width="56" height="5" fill="#ffd23f" transform="rotate(-8 198 126)"/>' +
    T(276, 204, marie('#4bc0a8', 'M-8 -30 l-26 -6', '', '-'), 1.35) + '<rect x="256" y="200" width="40" height="8" fill="#9b6a3c"/><path d="M264 208 v24 M288 208 v24" stroke-width="4"/>' +
    '<path d="M330 200 h50 v-10 h-46z M336 190 h40 v-8 h-38z" fill="#fff"/></g>' +
    /* f3: il foglio con le montagne sotto il mare e la valle a V; la lente */
    '<g class="f3"><rect width="400" height="240" fill="#f3e6cc"' + N + '/><rect x="22" y="18" width="356" height="208" fill="#fffaf0"/><path d="M40 60 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V206 H40Z" fill="#8fd3ff"/>' +
    '<path d="M40 206 V190 ' + dorsale + ' L360 190 V206Z" fill="#c9905f"/>' + righe(40, 30, 2) + righe(250, 30, 2) +
    '<g class="sd-float"><path d="M228 186 L262 222" stroke-width="10"/><path d="M228 186 L262 222" stroke="#9b6a3c" stroke-width="6"/><circle cx="204" cy="160" r="34" fill="#fff" fill-opacity=".35" stroke-width="6"/></g>' +
    '<path d="M300 40 L360 96" stroke="#ffd23f" stroke-width="7"/><path d="M360 96 l4 6 l-7 -1z" fill="#33304a"/></g>' +
    /* f4: la grande mappa appesa alla parete, la lampada, la finestra di sera */
    '<g class="f4"><rect width="400" height="240" fill="#e8d6b6"' + N + '/><rect y="206" width="400" height="34" fill="#9b6a3c"' + N + '/>' +
    '<rect x="16" y="28" width="46" height="60" fill="#23265c"/><g stroke="none"><circle cx="30" cy="44" r="2" fill="#fff"/><circle cx="48" cy="64" r="2" fill="#fff"/><circle cx="34" cy="76" r="1.6" fill="#fff"/></g>' +
    '<rect x="84" y="22" width="236" height="150" fill="#2f6fbf"/><path d="M84 40 q30 10 34 40 q-8 30 10 50 q-4 26 -22 42 H84Z M320 30 q-36 10 -40 40 q14 20 0 40 q-10 30 14 62 H320Z" fill="#e8d2a8"/>' +
    '<path d="M200 30 q-20 24 -4 46 q16 22 -6 50 q-12 22 6 40" fill="none" stroke="#7fd0ff" stroke-width="5"/><path d="M200 30 q-20 24 -4 46 q16 22 -6 50 q-12 22 6 40" fill="none" stroke="#c9905f" stroke-width="2"/>' +
    '<path d="M150 60 l10 6 M160 120 l12 4 M240 70 l-10 6 M236 140 l-12 2" stroke="#5aa9ff" stroke-width="3"/>' +
    '<path d="M356 206 V120" stroke-width="4"/><path d="M340 122 l16 -26 l16 26z" fill="#ffd23f"/><circle class="sd-glow" cx="356" cy="126" r="30" fill="#fff5cf" opacity=".45"' + N + '/>' +
    T(300, 222, marie('#5aa9ff', 'M-8 -30 l-14 -12', '', 'u'), 1.25) + '</g>');
})() };


/* ===== raccolta 5 · Un passo alla volta (8/12/2026): quattro momenti per storia (f1…f4) ===== */
/* Aiuti per le figure stilizzate viste di spalle, senza viso: in piedi (pers) e sedute (sed); n = contorno già dato dal gruppo intorno, z = colore dello zaino. a = braccio: 'u' alzato, 'o' mani aperte, 'b' libro, 'c' cucchiaio, 'p' indica */
const SD5 = {
  pers: (x, y, s, c, h, a, n, z) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + (n ? '' : ' ' + SD_I) + '><path d="M-7 -2 v-18 M7 -2 v-18" stroke-width="8"/>' + SD5.busto(c, h, a, -18, z) + '</g>',
  sed: (x, y, s, c, h, a, n, z) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"' + (n ? '' : ' ' + SD_I) + '>' + SD5.busto(c, h, a, 0, z) + '</g>',
  busto: (c, h, a, y, z) => '<path d="M-17 ' + y + ' q0 -38 17 -38 q17 0 17 38z" fill="' + c + '"/>' + (
    a === 'u' ? '<path d="M12 ' + (y - 28) + ' q8 -14 10 -36" stroke="' + c + '" stroke-width="8" fill="none"/><circle cx="22" cy="' + (y - 66) + '" r="5" fill="#ffd9b8"/>'
    : a === 'p' ? '<path d="M12 ' + (y - 28) + ' l22 -22" stroke="' + c + '" stroke-width="8"/><circle cx="36" cy="' + (y - 52) + '" r="5" fill="#ffd9b8"/>'
    : a === 'b' ? '<path d="M8 ' + (y - 50) + ' l38 -8 l4 26 l-38 8z M27 ' + (y - 54) + ' l4 26" fill="#fff"/>'
    : a === 'o' ? '<path d="M-14 ' + (y - 28) + ' l-16 14 M14 ' + (y - 28) + ' l16 14" stroke="' + c + '" stroke-width="8"/><circle cx="-32" cy="' + (y - 12) + '" r="5" fill="#ffd9b8"/><circle cx="32" cy="' + (y - 12) + '" r="5" fill="#ffd9b8"/>'
    : a === 'c' ? '<path d="M12 ' + (y - 26) + ' l16 -16" stroke="' + c + '" stroke-width="8"/><path d="M30 ' + (y - 44) + ' l10 -14" stroke-width="4"/><ellipse cx="43" cy="' + (y - 64) + '" rx="6" ry="9" transform="rotate(35 43 ' + (y - 64) + ')" fill="#c5ccd8"/><circle cx="29" cy="' + (y - 43) + '" r="5" fill="#ffd9b8"/>' : '') +
    (z ? '<rect x="-11" y="' + (y - 34) + '" width="22" height="26" rx="5" fill="' + z + '"/>' : '') + '<circle cy="' + (y - 50) + '" r="14" fill="' + h + '"/>'
};

/* 📖 La parola che inciampa: in piedi con il libro e la parola attorcigliata; al banco con il palloncino grigio; in cucina con la parola a pezzetti; la mano alzata nel sole */
ST_DISEGNI.s33 = { f: [0, 2, 4, 5], svg: (() => {
  const P = SD5.pers, S = SD5.sed, I = '<g ' + SD_I + '>';
  const fila = I + '<path d="M88 124 h60 v10 h-60z M170 124 h60 v10 h-60z M252 124 h60 v10 h-60z" fill="#c9905f"/></g>';
  return '<rect width="400" height="240" fill="#f6e7c8"/>' +
    '<g class="f1 f2 f4">' + I + '<path d="M0 160 h400 v80 h-400z" fill="#d9a773" stroke="none"/><rect x="148" y="22" width="150" height="72" rx="4" fill="#3f6b5a"/><rect x="22" y="22" width="92" height="88" rx="4" fill="#bfe8ff"/></g>' +
    '<path d="M164 42 h40 M164 56 h70 M164 70 h30" stroke="#cfe3da" stroke-width="3" stroke-linecap="round" opacity=".6"/>' + fila + '</g>' +
    '<g class="f4"><circle class="sd-glow" cx="44" cy="44" r="14" fill="#ffd23f"/><path d="M22 110 L114 22 L330 240 L60 240z" fill="#fff2a8" opacity=".5"/></g>' +
    '<path class="f1 f2 f4" d="M68 22 v88 M22 66 h92" ' + SD_I + '/>' +
    '<g class="f1 f4">' + I + [[118, '#5aa9ff', '#33304a'], [200, '#ffd23f', '#9b6a3c'], [282, '#4bc0a8', '#7a4a2a']].map(q => S(q[0], 138, .55, q[1], q[2], 0, 1)).join('') + '<rect x="94" y="170" width="70" height="12" rx="2" fill="#c9905f"/>' + S(128, 186, .7, '#a879ff', '#33304a', 0, 1) + '</g></g>' +
    /* 1: in piedi con il libro; la parola si attorciglia come un nastro */
    '<g class="f1">' + P(250, 222, 1, '#ff7a9c', '#7a4a2a', 'b') +
    '<path class="sd-float" d="M266 108 q14 -26 30 -6 q12 18 -8 16 q-18 -2 0 -20 q18 -16 28 4 q8 18 -10 12" fill="none" stroke="#e5484d" stroke-width="5" stroke-linecap="round"/></g>' +
    /* 2 e 4: il suo banco */
    '<rect class="f2 f4" x="150" y="176" width="150" height="14" rx="2" fill="#c9905f" ' + SD_I + '/>' +
    /* 2: seduta al banco, cerchi sul quaderno, il palloncino grigio fermo in aria */
    '<g class="f2"><rect x="244" y="168" width="44" height="14" fill="#fff" ' + SD_I + '/><path d="M252 175 a14 4 0 1 0 28 0 a14 4 0 1 0 -28 0 m6 0 a8 2 0 1 0 16 0 a8 2 0 1 0 -16 0" fill="none" stroke="#5aa9ff" stroke-width="1.5"/>' +
    S(212, 222, 1.05, '#ff7a9c', '#7a4a2a') +
    '<g class="sd-float"><path d="M214 98 q-6 20 2 40" fill="none" stroke="#6f788a" stroke-width="2"/>' + I + '<circle cx="214" cy="70" r="30" fill="#9aa3b5"/><path d="M210 99 l4 -4 l4 4z" fill="#9aa3b5"/></g><path d="M200 58 q6 -8 14 -8" fill="none" stroke="#dfe3ea" stroke-width="4" stroke-linecap="round"/></g></g>' +
    /* 3: in cucina, la parola tagliata a pezzetti come una torta; il cucchiaio, il bicchiere e il pane */
    '<g class="f3"><rect width="400" height="240" fill="#ffe9d6"/><path d="M0 60 h400 M0 100 h400 M0 140 h400" stroke="#f3d2b4" stroke-width="3"/><rect y="200" width="400" height="40" fill="#c9905f"/>' + I +
    '<rect x="26" y="20" width="84" height="70" rx="4" fill="#2f3a78"/><circle cx="88" cy="44" r="10" fill="#fff5cf" stroke="none"/><circle cx="83" cy="40" r="9" fill="#2f3a78" stroke="none"/><path d="M68 20 v70"/>' +
    '<rect x="150" y="146" width="220" height="16" rx="3" fill="#fff"/><path d="M150 162 v30 h220 v-30" fill="#ff7a9c"/><ellipse cx="196" cy="150" rx="22" ry="6" fill="#dcedff"/><path d="M246 150 l-4 -30 h22 l-4 30z" fill="#bfe8ff"/><ellipse cx="322" cy="140" rx="30" ry="16" fill="#d9a773"/><path d="M308 132 l8 6 M322 128 l8 6 M336 132 l6 5" stroke="#9b6a3c"/></g>' +
    P(122, 226, 1, '#ff7a9c', '#7a4a2a', 'c') + I +
    ['#ff7a9c', '#ffd23f', '#4bc0a8', '#a879ff', '#5aa9ff', '#ff9f43', '#6cc24a'].map((c, k) => '<rect ' + (k % 3 === 1 ? 'class="sd-pop" style="animation-delay:' + (k * .3).toFixed(1) + 's" ' : '') + 'x="' + (150 + k * 28) + '" y="' + (96 - Math.round(40 * Math.sin(k * Math.PI / 6))) + '" width="20" height="20" rx="5" fill="' + c + '"/>').join('') + '</g></g>' +
    /* 4: il giorno dopo, nel sole: la mano alzata, il palloncino non c'è più */
    '<g class="f4">' + S(222, 222, 1.05, '#ff7a9c', '#7a4a2a', 'u') + '<path class="sd-twinkle" d="M268 128 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g>';
})() };

/* 🔭 La signora delle stelle: il salto davanti alla cupola della città; la stella che «respira» (cefeide); la luce che si apre nei colori; l'osservatorio sul mare e il cielo spiegato a tutti */
ST_DISEGNI.s34 = { f: [0, 2, 3, 5], svg: (() => {
  const P = SD5.pers, S = SD5.sed, I = '<g ' + SD_I + '>';
  const st = (x, y, r, c, cl) => '<path ' + (cl ? 'class="' + cl + '" ' : '') + 'd="M' + x + ' ' + (y - r) + ' L' + (x + r * .3) + ' ' + (y - r * .3) + ' L' + (x + r) + ' ' + y + ' L' + (x + r * .3) + ' ' + (y + r * .3) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * .3) + ' ' + (y + r * .3) + ' L' + (x - r) + ' ' + y + ' L' + (x - r * .3) + ' ' + (y - r * .3) + 'z" fill="' + c + '"/>';
  return '<rect width="400" height="240" fill="#23265c"/>' + SD_STELLE.replace(/class="sd-twinkle" style="[^"]*" /g, '') +
    /* 1: il salto in alto sul prato, dietro i tetti e la grande cupola */
    '<g class="f1"><rect width="400" height="240" fill="#bfe8ff"/>' + I + '<path d="M0 150 h60 v-26 l18 -12 l18 12 v26 h20 v-34 h40 v34 h14 v-20 l14 -10 l14 10 v20 h16 v-30 h44 v30 h20 v-24 l16 -12 l16 12 v24 h46 v-28 h30 v28 h24 v20 h-400z" fill="#e9b48a"/>' +
    '<path d="M266 126 v-30 h84 v30z" fill="#f3e6c8"/><path d="M262 98 q0 -62 46 -64 q46 2 46 64z" fill="#c9603a"/><path d="M308 34 v64 M286 42 q-8 24 -6 56 M330 42 q8 24 6 56" fill="none" stroke="#fff5cf"/><path d="M300 34 v-14 h16 v14z" fill="#f3e6c8"/></g>' +
    '<rect y="160" width="400" height="80" fill="#6cc24a"/>' + I + '<path d="M180 214 v-48 M300 214 v-48" stroke-width="5"/><path d="M178 172 h124" stroke="#ff9f43" stroke-width="5"/></g>' +
    '<path d="M110 214 q120 -150 240 -10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 8"/><g transform="rotate(78 196 136)">' + P(196, 136, .85, '#5aa9ff', '#33304a') + '</g></g>' +
    /* 2: la stella che diventa più luminosa, più debole, di nuovo luminosa; sotto il tavolo con il grande foglio */
    '<g class="f2">' + I + st(90, 70, 34, '#ffd23f', 'sd-glow') + st(200, 70, 16, '#b9a46a') + st(310, 70, 34, '#ffd23f', 'sd-glow') + '</g>' +
    '<path d="M134 70 h22 l-6 -5 m6 5 l-6 5 M244 70 h22 l-6 -5 m6 5 l-6 5" fill="none" stroke="#fff5cf" stroke-width="3" stroke-linecap="round"/>' +
    I + '<rect x="70" y="160" width="260" height="14" rx="3" fill="#9b6a3c"/><path d="M90 174 v50 M310 174 v50" stroke-width="6"/><path d="M110 162 l14 -26 h160 l-12 26z" fill="#fff"/></g>' +
    '<path d="M134 152 q16 -16 32 0 t32 0 t32 0 t32 0" fill="none" stroke="#5aa9ff" stroke-width="3"/></g>' +
    /* 3: un raggio di luce entra nel prisma e si apre nei colori, con le righe scure degli «indizi» */
    '<g class="f3"><rect width="400" height="240" fill="#2a2458"/><path d="M0 92 L170 118" stroke="#fff5cf" stroke-width="8" class="sd-glow"/>' +
    ['#e5484d', '#ff9f43', '#ffd23f', '#6cc24a', '#5aa9ff', '#a879ff'].map((c, k) => '<path d="M210 118 L392 ' + (40 + k * 22) + ' v22 L210 ' + (120 + k * 2) + 'z" fill="' + c + '"/>').join('') +
    '<path d="M330 50 v124 M352 46 v136 M366 44 v140" stroke="#33304a" stroke-width="2.5"/>' +
    '<path d="M140 166 L196 70 L252 166z" fill="#dcedff" fill-opacity=".85" ' + SD_I + '/><rect y="200" width="400" height="40" fill="#4a4a86"/>' + P(110, 232, 1, '#a879ff', '#7a4a2a') + '</g>' +
    /* 4: l'osservatorio vicino al mare, di notte; lei indica il cielo ai ragazzi seduti sull'erba */
    '<g class="f4"><circle class="sd-twinkle" cx="140" cy="70" r="2.5" fill="#fff"/><circle class="sd-twinkle" style="animation-delay:.9s" cx="240" cy="90" r="2.5" fill="#fff"/>' +
    '<rect x="240" y="150" width="160" height="90" fill="#2f3a78"/><path class="sd-wave" d="M240 170 h20 m20 0 h20 m20 0 h20 m20 0 h20 m20 0 h20 M250 196 h20 m20 0 h20 m20 0 h20 m20 0 h20 m20 0 h20" stroke="#8fa8e8" stroke-width="3" stroke-linecap="round"/>' +
    I + '<path d="M0 132 q120 -10 250 18 v90 h-250z" fill="#4f9a6a"/><path d="M262 120 v-40 h76 v40z" fill="#dcedff"/><path d="M256 82 q0 -44 44 -44 q44 0 44 44z" fill="#bfc8da"/><path d="M290 42 l18 0 v40 h-18z" fill="#2f3a78"/></g>' +
    P(120, 168, .75, '#a879ff', '#b9c0cc', 'p') + [[150, '#ff7a9c'], [190, '#ffd23f'], [230, '#4bc0a8'], [170, '#5aa9ff'], [210, '#ff9f43']].map((q, k) => S(q[0], k < 3 ? 206 : 228, .6, q[1], ['#7a4a2a', '#33304a', '#9b6a3c'][k % 3])).join('') + '</g>';
})() };

/* 📘 Il quaderno dei pensieri: il quaderno blu che scivola dallo zaino; il quaderno stretto e l'amica sul letto; una sola pagina, il gatto viola con il cappello; a casa al tramonto, lo zaino leggero */
ST_DISEGNI.s35 = { f: [0, 3, 5, 7], svg: (() => {
  const P = SD5.pers, S = SD5.sed, I = '<g ' + SD_I + '>';
  return '<rect width="400" height="240" fill="#e6dcf5"/>' +
    /* la cameretta di Sara (momenti 1 e 2) */
    '<g class="f1 f2">' + I + '<rect x="28" y="24" width="86" height="76" rx="4" fill="#ffd9a0"/><path d="M71 24 v76 M28 62 h86" fill="none"/></g>' +
    '<rect y="170" width="400" height="70" fill="#c9905f"/>' + I + '<rect x="250" y="120" width="140" height="46" rx="6" fill="#4bc0a8"/><rect x="252" y="160" width="136" height="20" fill="#9b6a3c"/><rect x="356" y="90" width="30" height="72" rx="6" fill="#9b6a3c"/><ellipse cx="190" cy="206" rx="120" ry="22" fill="#ff7a9c"/></g></g>' +
    /* 1: sedute sul tappeto, lo zaino aperto e il quaderno blu che scivola fuori */
    '<g class="f1">' + S(136, 212, 1.1, '#ffd23f', '#33304a') + S(206, 212, 1.1, '#ff7a9c', '#7a4a2a') + I + '<path d="M250 214 v-34 q0 -10 14 -10 h20 q14 0 14 10 v34z" fill="#5aa9ff"/><path d="M250 186 h48" fill="none"/></g>' +
    '<g class="sd-float"><rect x="276" y="188" width="34" height="24" rx="3" fill="#2f5bd0" transform="rotate(18 293 200)" ' + SD_I + '/></g></g>' +
    /* 2: il quaderno stretto al petto; Sara sdraiata sul letto guarda il soffitto */
    '<g class="f2">' + I + '<rect x="320" y="106" width="34" height="16" rx="7" fill="#fff"/><path d="M262 124 q0 -18 30 -18 h34 v18z" fill="#ffd23f"/><circle cx="334" cy="102" r="12" fill="#33304a"/></g>' + P(170, 224, 1.05, '#ff7a9c', '#7a4a2a') +
    I + '<rect x="186" y="150" width="14" height="30" rx="2" fill="#2f5bd0"/><path d="M150 166 q20 8 38 -2" stroke="#ff7a9c" stroke-width="8" fill="none"/></g>' +
    '<circle class="sd-glow" cx="50" cy="44" r="10" fill="#ff9f43"/></g>' +
    /* 3: una sola pagina: il gatto viola con il cappello; le altre coperte dalla mano */
    '<g class="f3"><rect width="400" height="240" fill="#c9905f"/>' + I + '<path d="M80 30 h240 v150 h-240z" fill="#2f5bd0"/><path d="M88 36 h110 v138 h-110z M202 36 h110 v138 h-110z" fill="#fff"/>' +
    '<path d="M110 150 q0 -40 34 -40 q34 0 34 40z M120 116 l6 -26 l12 18z M168 116 l-6 -26 l-12 18z" fill="#a879ff"/><path d="M118 98 h52 l-6 -10 h-40z M130 88 l14 -30 l14 30z" fill="#ffd23f"/><path d="M178 146 q20 -6 10 -30" fill="none" stroke="#a879ff" stroke-width="6"/>' +
    '<path d="M236 200 v-84 q0 -22 28 -22 q28 0 28 22 v84z M236 146 q-18 -4 -16 -24 q10 -2 16 8" fill="#ffd9b8"/><path d="M250 96 v18 M264 94 v20 M278 96 v18" fill="none" stroke-width="2"/></g>' +
    '<circle cx="134" cy="126" r="3" fill="#33304a"/><circle cx="154" cy="126" r="3" fill="#33304a"/>' +
    S(150, 244, 1, '#ffd23f', '#33304a') + S(240, 244, 1, '#ff7a9c', '#7a4a2a') +
    '<path class="sd-twinkle" d="M196 18 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/><path class="sd-twinkle" style="animation-delay:.7s" d="M344 60 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g>' +
    /* 4: la strada alberata al tramonto: a casa con il papà, lo zaino leggero */
    '<g class="f4"><rect width="400" height="240" fill="#ffc48a"/><circle class="sd-glow" cx="190" cy="124" r="30" fill="#ff7a5c"/><rect y="140" width="400" height="100" fill="#b4a0c8"/><path d="M150 240 L240 140 h20 L330 240z" fill="#d9c6e6"/>' +
    [[40, 150, 1], [110, 146, .8], [360, 150, 1], [310, 146, .8]].map(t => '<g transform="translate(' + t[0] + ' ' + t[1] + ') scale(' + t[2] + ')" ' + SD_I + '><path d="M0 0 v-40" stroke-width="7"/><circle cy="-60" r="28" fill="#4f9a6a"/></g>').join('') +
    P(232, 214, .95, '#ff7a9c', '#7a4a2a') + P(278, 214, 1.35, '#4bc0a8', '#33304a') + '<rect x="221" y="166" width="22" height="26" rx="6" fill="#5aa9ff" ' + SD_I + '/></g>';
})() };

/* ☕ La tazza sotto il divano: la tazza a fiori gialli rotta davanti alla credenza; i pezzi sotto il divano; in cucina, di sera, con la mamma; la tazza aggiustata con le righe dorate */
ST_DISEGNI.s36 = { f: [0, 1, 4, 6], svg: (() => {
  const P = SD5.pers, S = SD5.sed, I = '<g ' + SD_I + '>';
  const fiori = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#ffd23f" stroke="none"/><circle cx="' + x + '" cy="' + y + '" r="1.8" fill="#ff9f43" stroke="none"/>';
  const pezzi = (x, y) => '<g transform="translate(' + x + ' ' + y + ') scale(1.7)" ' + SD_I + ' stroke-width="1.6"><path d="M-2 0 l18 -2 l-4 -20 l-16 2z M20 2 l20 -2 l-2 -18 l-16 -4z M44 0 q14 -4 8 -20 l-10 4z" fill="#fff"/>' + fiori(6, -8) + fiori(29, -6) + '</g>';
  return '<rect width="400" height="240" fill="#f3e2c4"/><rect y="180" width="400" height="60" fill="#c9905f"/>' +
    /* 1: la credenza piena di tazze; la tazza a fiori rotta in tre pezzi; Leo con le mani aperte */
    '<g class="f1">' + I + '<rect x="210" y="20" width="160" height="164" rx="6" fill="#9b6a3c"/><rect x="222" y="32" width="136" height="120" fill="#dcedff"/><path d="M222 72 h136 M222 112 h136 M290 32 v120" fill="none"/>' +
    [236, 262, 302, 330].map(x => '<path d="M' + x + ' 70 v-14 h16 v14z M' + x + ' 110 v-14 h16 v14z" fill="' + (x % 4 ? '#ff7a9c' : '#5aa9ff') + '"/>').join('') + '<path d="M262 70 v-14 h16 v14z" fill="#f3e2c4" stroke-dasharray="3 4"/></g>' +
    pezzi(170, 222) + P(130, 200, 1, '#6cc24a', '#9b6a3c', 'o') + '<path class="sd-pop" d="M186 180 l6 -8 M210 178 v-10 M234 180 l-6 -8" stroke="#33304a" stroke-width="3" stroke-linecap="round"/></g>' +
    /* 2: il divano con i pezzi che spuntano da sotto; lei seduta lontano, le mani in grembo */
    '<g class="f2">' + I + '<rect x="40" y="100" width="210" height="60" rx="16" fill="#a879ff"/><rect x="30" y="140" width="230" height="44" rx="12" fill="#8a5fe0"/><path d="M50 184 v10 M240 184 v10" stroke-width="5"/></g>' +
    pezzi(96, 218) + S(330, 214, 1, '#ff7a9c', '#7a4a2a') + I + '<rect x="306" y="214" width="48" height="16" rx="4" fill="#4bc0a8"/></g></g>' +
    /* 3: la cucina di sera, il fornello spento; seduta accanto alla mamma */
    '<g class="f3"><rect width="400" height="180" fill="#ffe3c2"/>' + I + '<rect x="40" y="26" width="90" height="70" rx="4" fill="#2f3a78"/><path d="M85 26 v70" fill="none"/><rect x="250" y="100" width="120" height="84" fill="#dcedff"/><path d="M262 100 h36 M322 100 h36" stroke-width="6"/><path d="M278 98 v-30 h64 v30z M270 72 h80" fill="#9aa3b5"/></g>' +
    '<circle cx="62" cy="50" r="9" fill="#fff5cf"/>' + S(150, 228, 1.3, '#ffd23f', '#7a4a2a') + S(212, 228, 1, '#ff7a9c', '#7a4a2a') +
    '<path class="sd-heart" d="M184 120 c-6 -8 -18 -2 -10 8 l10 8 l10 -8 c8 -10 -4 -16 -10 -8z" fill="#ff5c8a"/></g>' +
    /* 4: la tazza aggiustata sul tavolo, con due righe dorate tra i fiori; tre figure intorno */
    '<g class="f4">' + I + '<rect x="90" y="150" width="240" height="16" rx="4" fill="#9b6a3c"/><path d="M174 148 l-6 -56 h80 l-6 56z" fill="#fff"/><path d="M248 106 q26 0 18 22 q-6 10 -20 8" fill="none" stroke-width="5"/></g>' +
    fiori(190, 110) + fiori(226, 104) + fiori(204, 132) + fiori(234, 128) +
    '<path class="sd-glow" d="M186 92 l10 18 l-6 14 l12 24 M222 92 l-4 20 l14 12 l-4 24" fill="none" stroke="#e0a800" stroke-width="3"/>' +
    '<path class="sd-twinkle" d="M264 82 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/>' +
    S(130, 236, 1.1, '#4bc0a8', '#b9c0cc') + S(206, 236, .9, '#6cc24a', '#9b6a3c') + S(276, 236, .9, '#ff7a9c', '#7a4a2a') + '</g>';
})() };

/* 🏔️ In cima al mondo: la gita di classe sul sentiero verde; le alpiniste davanti alla parete; la cordata sulla cresta di neve, in basso le tende; la vetta, sopra tutte le cime */
ST_DISEGNI.s37 = { f: [0, 2, 3, 5], svg: (() => {
  const P = SD5.pers, I = '<g ' + SD_I + '>';
  const fila = (pp, s, hh) => I + pp.map((p, k) => P(p[0], p[1], s, p[2], hh[k % hh.length], 0, 1, p[3])).join('') + '</g>';
  return '<rect width="400" height="240" fill="#bfe8ff"/>' +
    /* 1: la gita di classe: bambini in fila sul sentiero verde, davanti una montagna chiara */
    '<g class="f1">' + I + '<path d="M120 150 L240 40 L370 150z" fill="#dcedff"/><path d="M212 66 L240 40 L268 66 l-14 8 l-14 -10 l-14 10z" fill="#fff"/><path d="M0 150 q200 -30 400 0 v90 h-400z" fill="#6cc24a"/></g>' +
    '<path d="M110 240 q30 -50 120 -70 q60 -10 80 -26" fill="none" stroke="#d9a773" stroke-width="18" stroke-linecap="round"/>' +
    fila([[146, 216, '#ff7a9c', '#ffd23f'], [196, 192, '#5aa9ff', '#ff9f43'], [240, 178, '#ffd23f', '#4bc0a8'], [280, 166, '#a879ff', '#ff7a9c']], .62, ['#33304a', '#7a4a2a']) + '<circle class="sd-glow" cx="60" cy="44" r="20" fill="#ffd23f"/></g>' +
    /* 2: il club di alpiniste, con gli zaini, davanti a una parete di roccia e neve */
    '<g class="f2">' + I + '<path d="M40 190 L110 40 L190 70 L250 24 L360 190z" fill="#8d97a8"/><path d="M90 84 L110 40 L132 50 l-10 16 l-14 -6z M224 44 L250 24 L280 52 l-16 6 l-12 -10z M150 110 l30 -10 l20 16 l-26 6z" fill="#fff"/><path d="M0 186 h400 v54 h-400z" fill="#dcedff"/></g>' +
    fila([[130, 220, '#e5484d', '#ffd23f'], [178, 214, '#ff9f43', '#5aa9ff'], [226, 220, '#a879ff', '#ff7a9c'], [274, 214, '#4bc0a8', '#ffd23f'], [322, 220, '#ff7a9c', '#a879ff']], .8, ['#33304a'])  + '</g>' +
    /* 3: la cordata: due figure legate da una corda sulla cresta di neve; più in basso le tende colorate */
    '<g class="f3"><rect width="400" height="240" fill="#8fd3ff"/>' + I + '<path d="M0 240 L0 200 L120 160 L300 50 L400 90 V240z" fill="#fff"/></g>' +
    [[120, '#e5484d'], [154, '#ffd23f'], [188, '#4bc0a8']].map(t => '<path d="M' + (t[0] - 16) + ' 226 l16 -24 l16 24z" fill="' + t[1] + '" ' + SD_I + '/>').join('') +
    fila([[214, 120, '#e5484d', '#ffd23f'], [256, 96, '#5aa9ff', '#ff9f43']], .58, ['#33304a']) +
    '<path d="M220 100 q16 10 30 -22" fill="none" stroke="#ff7a9c" stroke-width="2.5"/><path d="M180 132 l8 -4 M196 126 l8 -5" stroke="#9aa3b5" stroke-width="3" stroke-linecap="round"/></g>' +
    /* 4: in cima: una figura minuscola sulla vetta, tante cime bianche e il cielo limpido */
    '<g class="f4"><rect width="400" height="240" fill="#5aa9ff"/><rect y="150" width="400" height="90" fill="#8fd3ff"/>' + I +
    [[30, 190, 70], [100, 200, 56], [300, 196, 60], [370, 188, 64]].map(m => '<path d="M' + (m[0] - m[2]) + ' 240 L' + m[0] + ' ' + (m[1] - m[2]) + ' L' + (m[0] + m[2]) + ' 240z" fill="#e6eefc"/>').join('') +
    '<path d="M100 240 L200 60 L300 240z" fill="#fff"/></g>' + '<g class="sd-glow"><circle cx="330" cy="46" r="18" fill="#fff5cf"/></g>' + P(200, 62, .38, '#e5484d', '#33304a', 'u') +
    '<path class="sd-sway" style="transform-origin:0% 100%" d="M212 60 v-30 l14 6 l-14 6" fill="#ffd23f" ' + SD_I + ' stroke-width="2"/></g>';
})() };

/* 🤝 Scusa, senza il ma: la città di mattoncini a metà con il ponte in mano; l'amica alla finestra e il ponte per terra; di notte, la pecora che si mangia il prato; la città piena di ponti nel sole */
ST_DISEGNI.s38 = { f: [0, 1, 3, 5], svg: (() => {
  const S = SD5.sed, P = SD5.pers, I = '<g ' + SD_I + '>';
  const m = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/>';
  const ponte = (x, y) => '<path d="M' + x + ' ' + y + ' q22 -22 44 0 v6 q-22 -16 -44 0z" fill="#d9a773"/>';
  const citta = m(96, 150, 24, 30, '#e5484d') + m(124, 160, 24, 20, '#e5484d') + m(266, 110, 26, 70, '#ffd23f') + m(296, 150, 24, 30, '#e5484d') + '<path d="M150 192 l20 -20 h80 l-14 20z" fill="#5aa9ff"/>';
  return '<rect width="400" height="240" fill="#ffe9d6"/><rect y="150" width="400" height="90" fill="#c9905f"/>' +
    '<g class="f1 f2 f4">' + I + '<rect x="300" y="20" width="80" height="80" rx="4" fill="#bfe8ff"/><path d="M340 20 v80" fill="none"/><ellipse cx="190" cy="190" rx="150" ry="34" fill="#4bc0a8"/>' + citta + '</g></g>' +
    /* 1: due figure chine sulla città, una con il ponte in mano */
    '<g class="f1">' + I + S(170, 236, 1, '#ff7a9c', '#7a4a2a', 0, 1) + S(250, 236, 1, '#a879ff', '#33304a', 'u', 1) + ponte(252, 170) + '</g></g>' +
    /* 2: l'amica seduta alla finestra, di spalle; lei in piedi vicino alla città a metà, il ponte per terra */
    '<g class="f2">' + I + '<rect x="318" y="146" width="44" height="8" fill="#9b6a3c"/><path d="M322 154 v26 M358 154 v26" stroke-width="4"/>' + S(340, 146, .9, '#a879ff', '#33304a', 0, 1) + P(130, 228, 1, '#ff7a9c', '#7a4a2a', 0, 1) + ponte(214, 214) + '</g></g>' +
    /* 3: di notte a letto; nella nuvoletta una pecora che si mangia il prato */
    '<g class="f3"><rect width="400" height="240" fill="#2f3a78"/>' + I + '<rect x="290" y="20" width="80" height="80" rx="4" fill="#23265c"/><circle cx="340" cy="52" r="14" fill="#fff5cf"/><circle cx="333" cy="47" r="13" fill="#23265c" stroke="none"/>' +
    '<rect x="80" y="160" width="260" height="60" rx="8" fill="#5aa9ff"/><rect x="90" y="140" width="60" height="26" rx="10" fill="#fff"/><circle cx="130" cy="150" r="16" fill="#7a4a2a"/><path d="M80 220 v14 M340 220 v14" stroke-width="5"/>' +
    '<path d="M150 116 q-30 0 -22 -26 q-10 -30 24 -34 q10 -26 46 -18 q30 -18 52 6 q34 0 26 30 q16 30 -24 36 q-16 20 -50 8 q-34 14 -52 -2z" fill="#fff"/><circle cx="152" cy="124" r="5" fill="#fff"/><circle cx="146" cy="134" r="3" fill="#fff"/>' +
    '<path d="M150 108 h40 M150 104 h40" stroke="#c9905f" stroke-width="3"/><path d="M190 108 q10 -12 20 -2 q10 -12 20 -2 q14 -12 30 -2 v6 h-70z" fill="#6cc24a" stroke="none"/><path d="M196 78 q0 -18 22 -18 q24 0 24 18 q0 14 -24 14 q-22 0 -22 -14z" fill="#fff"/><path d="M204 92 v12 M232 92 v12" stroke-width="4"/><ellipse cx="190" cy="92" rx="8" ry="11" fill="#33304a" class="sd-tap" style="transform-origin:100% 0%"/></g>' +
    '<path class="sd-twinkle" d="M50 40 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#fff5cf"/></g>' +
    /* 4: la città piena di ponti e torri, il lago di carta, il sole dalla finestra */
    '<g class="f4"><circle class="sd-glow" cx="320" cy="44" r="12" fill="#ffd23f"/><path d="M300 100 L380 100 L300 240 L90 240z" fill="#fff2a8" opacity=".45"/>' + I + m(196, 140, 20, 40, '#ffd23f') + m(230, 128, 20, 52, '#5aa9ff') + ponte(166, 166) + ponte(124, 176) + ponte(232, 176) + '<path d="M326 186 v-40 h10 v-10 h10" fill="none" stroke="#a879ff" stroke-width="6"/>' +
    S(96, 240, .9, '#ff7a9c', '#7a4a2a', 0, 1) + S(300, 240, .9, '#a879ff', '#33304a', 0, 1) + '</g><path class="sd-pop" d="M190 124 c-5 -7 -15 -2 -8 7 l8 7 l8 -7 c7 -9 -3 -14 -8 -7z" fill="#ff5c8a"/></g>';
})() };

/* 🔘 Il museo dei bottoni: la noia sul divano, la pioggia e la nonna con il libro; la scatola rovesciata e i bottoni sparsi; il museo sul tavolino con i cartoncini; i visitatori sotto la lampada */
ST_DISEGNI.s39 = { f: [0, 2, 4, 5], svg: (() => {
  const S = SD5.sed, P = SD5.pers, I = '<g ' + SD_I + '>';
  const bp = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const bt = (x, y, r, c) => bp(x, y, r, c) + '<circle cx="' + (x - r / 3).toFixed(1) + '" cy="' + y + '" r="1.5" fill="#33304a" stroke="none"/><circle cx="' + (x + r / 3).toFixed(1) + '" cy="' + y + '" r="1.5" fill="#33304a" stroke="none"/>';
  const col = ['#ffd23f', '#e5484d', '#5aa9ff', '#fff', '#9b6a3c', '#a879ff', '#4bc0a8', '#ff9f43'];
  const pioggia = '<g class="f1 f4">' + [270, 310, 346].map((x, k) => '<path class="sd-rain" style="animation-delay:' + (k * .23).toFixed(2) + 's" d="M' + x + ' 30 l-4 12" stroke="#dcedff" stroke-width="3" stroke-linecap="round"/>').join('') + '</g>';
  const museo = (cl) => '<g class="' + cl + '">' + I + '<path d="M90 150 h220 l14 50 h-248z" fill="#fff"/><path d="M120 150 l-8 50 M200 150 v50 M280 150 l8 50" fill="none" stroke="#dcdfe8"/>' +
    [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(k => bp(124 + k * 22 + r * 3, 163 + r * 14, 5 + r % 2, col[(k + r * 3) % 8])).join('')).join('') +
    '<rect x="236" y="158" width="18" height="10" fill="#fff"/><rect x="236" y="172" width="18" height="10" fill="#fff"/><rect x="236" y="186" width="18" height="10" fill="#fff"/></g></g>';
  return '<rect width="400" height="240" fill="#e8dcc8"/><rect y="170" width="400" height="70" fill="#9b6a3c"/>' + I + '<rect x="250" y="22" width="110" height="80" rx="4" fill="#7f95c9"/><path d="M305 22 v80" fill="none"/></g>' + pioggia +
    /* 1: sdraiata sul divano a guardare il soffitto; la nonna in poltrona con il libro */
    '<g class="f1">' + I + '<rect x="90" y="120" width="150" height="40" rx="12" fill="#4bc0a8"/><rect x="84" y="150" width="162" height="34" rx="10" fill="#3aa58f"/><rect x="216" y="134" width="22" height="18" rx="8" fill="#fff"/><path d="M110 156 q0 -18 30 -18 h70 v18z" fill="#ff7a9c"/><circle cx="222" cy="132" r="13" fill="#7a4a2a"/>' +
    '<rect x="300" y="130" width="70" height="60" rx="12" fill="#a879ff"/>' + S(334, 168, .85, '#5aa9ff', '#b9c0cc', 0, 1) + '<path d="M350 152 l10 -4 l10 4 v12 l-10 -4 l-10 4z" fill="#e5484d"/></g></g>' +
    /* 2: la scatola di latta rovesciata sul tappeto e i bottoni sparsi, con il tintinnio */
    '<g class="f2">' + I + '<ellipse cx="210" cy="200" rx="160" ry="30" fill="#ff7a9c"/><path d="M140 186 l10 -40 l60 -6 l-4 46z" fill="#5aa9ff"/><path d="M160 150 l40 -4" fill="none" stroke="#ffd23f" stroke-width="4"/>' +
    [[110, 196], [140, 210], [176, 196], [214, 208], [236, 190], [266, 206], [296, 196], [326, 210], [200, 222], [250, 222], [160, 222], [300, 222]].map((p, k) => (k % 2 ? bp : bt)(p[0], p[1], 6 + (k % 3) * 2, col[k % 8])).join('') +
    S(330, 192, .9, '#ff7a9c', '#7a4a2a', 0, 1) + '</g><path class="sd-twinkle" d="M232 156 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z" fill="#ffd23f"/></g>' +
    /* 3: il museo sul tavolino coperto dal lenzuolo, cartoncini bianchi; lei sistema l'ultimo bottone */
    museo('f3 f4') + '<g class="f3">' + S(286, 238, 1, '#ff7a9c', '#7a4a2a', 'p') + '</g>' +
    /* 4: i visitatori sotto la lampada accesa, mentre fuori piove */
    '<g class="f4"><path class="sd-glow" d="M138 64 h34 L262 156 H80z" fill="#fff5cf" opacity=".6"/></g><g class="f3 f4">' + I + '<path d="M40 176 v-140 q0 -10 10 -10 h105 v14" fill="none" stroke-width="5"/><path d="M138 64 l8 -26 h18 l8 26z" fill="#ffd23f"/></g></g>' +
    '<g class="f4">' + I + P(130, 236, .95, '#4a4a86', '#33304a', 0, 1) + P(206, 236, .9, '#5aa9ff', '#b9c0cc', 0, 1) + P(276, 236, .75, '#ff7a9c', '#7a4a2a', 0, 1) + '</g></g>';
})() };

/* 🌨️ Il vetro pulito: il tram d'altri tempi sotto la neve; il conducente sceso a pulire il vetro con le mani; il disegno della leva con la striscia di gomma; l'automobile di oggi sotto la pioggia, con il tergicristallo */
ST_DISEGNI.s40 = { f: [0, 3, 4, 6], svg: (() => {
  const P = SD5.pers, S = SD5.sed, I = '<g ' + SD_I + '>';
  const fiocchi = (cl) => '<g class="' + cl + '">' + [[110, 20], [230, 34], [350, 24]].map((p, k) => '<circle class="sd-rain" style="animation-delay:' + (k * .45).toFixed(2) + 's;animation-duration:2.4s" cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#fff"/>').join('') + '</g>';
  return '<rect width="400" height="240" fill="#a9bad6"/>' +
    /* la strada di città d'inverno e il tram (momenti 1 e 2) */
    '<g class="f1 f2">' + I + '<path d="M0 120 v-70 h50 v-20 h40 v90 h30 v-60 h60 v60 h40 v-80 h50 v80 h40 v-50 h50 v50 h40 v20 h-400z" fill="#7f8fae"/><rect y="186" width="400" height="54" fill="#f2f6fc"/><path d="M0 46 h400" fill="none" stroke-width="2"/>' +
    '<path d="M60 186 v-86 q0 -12 14 -12 h214 l20 10 v88z" fill="#e5484d"/><path d="M308 98 l34 16 v72 h-34z" fill="#c13a3f"/><path d="M60 164 h282" fill="none" stroke="#ffd23f" stroke-width="5"/>' +
    '<rect x="76" y="104" width="40" height="40" rx="3" fill="#dcedff"/><rect x="128" y="104" width="40" height="40" rx="3" fill="#dcedff"/><rect x="180" y="104" width="40" height="40" rx="3" fill="#dcedff"/><rect x="232" y="104" width="40" height="40" rx="3" fill="#dcedff"/>' +
    '<path d="M314 108 l22 10 v34 l-22 -8z" fill="#dcedff"/><path d="M180 88 l40 -42 M200 88 l20 -42" fill="none" stroke-width="2.5"/><circle cx="100" cy="196" r="10" fill="#4a4a86"/><circle cx="280" cy="196" r="10" fill="#4a4a86"/>' +
    S(200, 144, .5, '#a879ff', '#7a4a2a', 0, 1) + '<path d="M190 120 h20 l-3 -6 h-14z" fill="#33304a"/></g>' +
    '<path class="f1" d="M314 108 l22 10 v34 l-22 -8z" fill="#fff" ' + SD_I + '/><path class="f1" d="M60 88 q120 -10 248 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>' + fiocchi('f1 f2') +
    /* 2: il tram fermo; il conducente sceso a togliere la neve dal vetro con le mani */
    '<g class="f2"><path d="M314 108 l22 10 v12 l-22 -8z" fill="#fff" ' + SD_I + '/>' + I + '<path d="M336 130 v22 l-22 -8 v-14" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 4"/>' +
    '<g transform="translate(366 230) scale(1.05)"><path d="M-7 -2 v-18 M7 -2 v-18" stroke-width="8"/><path d="M-17 -18 q0 -38 17 -38 q17 0 17 38z" fill="#2f3a78"/><path d="M-12 -46 q-12 -10 -24 -22" stroke="#2f3a78" stroke-width="8" class="sd-shake"/><circle cy="-68" r="14" fill="#33304a"/><path d="M-16 -74 h32 v-8 q-16 -8 -32 0z" fill="#2f3a78"/></g></g></g>' +
    /* 3: il disegno: la leva dentro, il braccio con la striscia di gomma fuori, sul vetro */
    '<g class="f3"><rect width="400" height="240" fill="#c9905f"/><path d="M0 60 h400 M0 130 h400 M0 200 h400" stroke="#b07a4c" stroke-width="3"/>' + I + '<rect x="128" y="22" width="220" height="190" rx="2" fill="#fff" transform="rotate(-4 238 117)"/></g>' +
    '<g fill="none" stroke="#5aa9ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M168 132 l18 -76 h110 l16 76z"/><path d="M190 108 a56 56 0 0 1 98 -6" stroke-dasharray="4 6"/><path d="M240 132 v34 h-30"/><path d="M152 150 h170" stroke-dasharray="8 6" stroke="#9aa3b5"/></g>' +
    '<circle cx="240" cy="132" r="5" fill="#33304a"/><path d="M210 166 l-14 -22" stroke="#33304a" stroke-width="4" stroke-linecap="round"/><circle cx="194" cy="141" r="6" fill="#e5484d" ' + SD_I + '/>' +
    '<g class="sd-tap" style="transform-origin:100% 100%"><path d="M240 132 L204 82" stroke="#33304a" stroke-width="5" stroke-linecap="round"/><path d="M196 92 L214 70" stroke="#e5484d" stroke-width="6" stroke-linecap="round"/></g>' +
    S(116, 240, 1.15, '#a879ff', '#7a4a2a', 'p') + '</g>' +
    /* 4: oggi: un'automobile senza marchi sotto la pioggia, il tergicristallo che passa sul vetro */
    '<g class="f4"><rect width="400" height="240" fill="#6f7f9e"/><rect y="170" width="400" height="70" fill="#4a4a86"/><path d="M180 240 L196 170 h8 L220 240z" fill="#dcedff" opacity=".6"/>' + I +
    '<path d="M130 196 v-30 q0 -14 14 -18 l20 -36 q4 -6 12 -6 h48 q8 0 12 6 l20 36 q14 4 14 18 v30z" fill="#4bc0a8"/><path d="M168 146 l14 -28 h36 l14 28z" fill="#bfe8ff"/><rect x="138" y="196" width="22" height="14" rx="3" fill="#33304a"/><rect x="240" y="196" width="22" height="14" rx="3" fill="#33304a"/>' +
    '<circle cx="148" cy="170" r="8" fill="#fff5cf"/><circle cx="252" cy="170" r="8" fill="#fff5cf"/><rect x="172" y="174" width="56" height="10" rx="3" fill="#3aa58f"/></g>' +
    '<path class="sd-tap" style="transform-origin:0% 100%;animation-duration:1.4s" d="M178 144 L208 122" stroke="#33304a" stroke-width="4" stroke-linecap="round"/>' +
    [70, 300, 350].map((x, k) => '<path class="sd-rain" style="animation-delay:' + (k * .23).toFixed(2) + 's" d="M' + x + ' ' + (30 + k * 12) + ' l-4 12" stroke="#dcedff" stroke-width="3" stroke-linecap="round"/>').join('') + '</g>';
})() };
