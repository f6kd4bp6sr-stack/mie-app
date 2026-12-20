/* ---------- 🏠 CASA A DISEGNI in cima a ☀️ Oggi (9/12/2026, rinnovo grafico fase 1) ----------
   Una tessera illustrata per funzione: il disegno (SVG nel codice, stile dei disegni dell'Ikigai: forme semplici, colori pieni,
   linee morbide), il nome e una riga di stato. Una parte del disegno mostra un dato GIÀ calcolato dall'app (nessun calcolo nuovo:
   solo proporzioni per riempire il disegno). I numeri stanno in HTML sopra o accanto al disegno, mai come scritte dentro l'SVG.
   Griglia di 12 tessere grandi (4 colonne in orizzontale, 3 in verticale) + una riga di 5 tessere piccole per le funzioni che servono
   ogni tanto (Auto, Condominio, Tempo libero, Archivio, Impostazioni). Se una tessera grande sparisce (Licenze archiviata dopo l'ultimo
   giorno in servizio), sale al suo posto la prima delle piccole: la griglia resta piena.
   ⚡ «Adesso»: al massimo 3 scorciatoie scelte con le regole di HZ_REGOLE (qui sotto, in ordine di importanza).
   Passaggio animato: View Transitions dove ci sono (stesso documento; tra pagine con @view-transition, inserito dal build in
   index, licenze, taichi e progressi; non nella Cassaforte), altrimenti una dissolvenza breve. Con «Riduci movimento» tutto istantaneo.
   Nessun dato personale nel codice: tutto viene dai dati dell'iPad. */

/* icone a tratto (24×24, colore del testo + un accento del colore della sezione: classe «ac») */
const ICO={
  sun:'<circle class="ac" cx="12" cy="12" r="4.3"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M5.4 18.6l1.5-1.5M17.1 6.9l1.5-1.5"/>',
  compass:'<circle cx="12" cy="12" r="8.8"/><path class="ac" d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
  cal:'<rect x="3.6" y="5" width="16.8" height="15.4" rx="3"/><path d="M3.6 10h16.8M8 3v4M16 3v4"/><rect class="ac" x="12.6" y="13" width="4.4" height="4.2" rx="1"/>',
  /* 9/12/2026 (fase 2): «Soldi» è un portamonete (la pila di monete sembrava il simbolo di un database) */
  wallet:'<path d="M4.4 9h13.8a2 2 0 0 1 2 2v7.2a2 2 0 0 1-2 2H6.4a2 2 0 0 1-2-2z"/><path d="M4.4 9V7.6a2 2 0 0 1 1.5-1.9l9.2-2.5a1.6 1.6 0 0 1 2 1.5V9"/><rect class="ac" x="14.6" y="12.4" width="5.6" height="4.6" rx="2.3"/>',
  lotus:'<path d="M12 20c-4.2 0-8-2.8-8-6.8 3 0 6 1.2 8 4 2-2.8 5-4 8-4 0 4-3.8 6.8-8 6.8z"/><path class="ac" d="M12 16.8c-1.9-1.9-3-4.6-3-6.8s1.4-4.4 3-6c1.6 1.6 3 3.8 3 6s-1.1 4.9-3 6.8z"/>',
  book:'<path d="M4 5.5c2.5-1 5.5-1 8 .5 2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path class="ac" d="M4 5.5c2.5-1 5.5-1 8 .5v13.5c-2.5-1.5-5.5-1.5-8-.5z"/>',
  grid:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect class="ac" x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  hourglass:'<path d="M6 3h12M6 21h12M7.2 3c0 5 4.8 6 4.8 9s-4.8 4-4.8 9M16.8 3c0 5-4.8 6-4.8 9s4.8 4 4.8 9"/><path class="ac" d="M8.6 20c0-2.6 3.4-3.6 3.4-5.2 0 1.6 3.4 2.6 3.4 5.2z"/>',
  sprout:'<path d="M12 21v-9"/><path class="ac" d="M12 12C7.2 12 5 9.2 5 5c5 0 7 3 7 7z"/><path d="M12 14c0-4 2.6-7 7-7 0 4-2.6 7-7 7z"/>',
  heart:'<path class="ac" d="M12 20s-7.2-4.4-7.2-10A4 4 0 0 1 12 7.5 4 4 0 0 1 19.2 10c0 5.6-7.2 10-7.2 10z"/>',
  note:'<rect x="5" y="3" width="14" height="18" rx="2.6"/><path d="M10.5 8h5M10.5 12h5M10.5 16h3"/><rect class="ac" x="5" y="3" width="3.4" height="18" rx="1.5"/>',
  yin:'<circle cx="12" cy="12" r="8.8"/><path class="ac" d="M12 3.2a8.8 8.8 0 0 1 0 17.6 4.4 4.4 0 0 1 0-8.8 4.4 4.4 0 0 0 0-8.8z"/>',
  flower:'<circle cx="12" cy="6.6" r="3"/><circle cx="17.2" cy="10.4" r="3"/><circle cx="15.2" cy="16.6" r="3"/><circle cx="8.8" cy="16.6" r="3"/><circle cx="6.8" cy="10.4" r="3"/><circle class="ac" cx="12" cy="12" r="2.4"/>',
  chat:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V17A2 2 0 0 1 4 15z"/><circle class="ac" cx="9.4" cy="10.5" r="1.5"/><circle class="ac" cx="14.6" cy="10.5" r="1.5"/>',
  cap:'<path class="ac" d="M2.6 9.4L12 5l9.4 4.4L12 13.8z"/><path d="M6.6 11.4v4.2c0 1.5 2.4 3 5.4 3s5.4-1.5 5.4-3v-4.2M21.4 9.4v5"/>',
  car:'<path d="M3.8 16.4V13l2.1-5c.3-.8 1-1.3 1.9-1.3h8.4c.9 0 1.6.5 1.9 1.3l2.1 5v3.4z"/><circle class="ac" cx="8" cy="16.6" r="2.1"/><circle class="ac" cx="16" cy="16.6" r="2.1"/>',
  bldg:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/><rect class="ac" x="10.2" y="17" width="3.6" height="4"/>',
  ticket:'<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path class="ac" d="M12 8.6l1 2.2 2.4.3-1.8 1.6.5 2.4-2.1-1.2-2.1 1.2.5-2.4-1.8-1.6 2.4-.3z"/>',
  box:'<rect x="3.6" y="4" width="16.8" height="5" rx="1.5"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9"/><rect class="ac" x="9.4" y="11.6" width="5.2" height="2.2" rx="1.1"/>',
  gear:'<circle class="ac" cx="12" cy="12" r="2.8"/><circle cx="12" cy="12" r="6.4"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8"/>',
  flag:'<path d="M6 21V4"/><path class="ac" d="M6 4h11l-2.5 4L17 12H6z"/>',
  lock:'<rect class="ac" x="5" y="11" width="14" height="10" rx="2.6"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  euro:'<circle class="ac" cx="12" cy="12" r="8.8"/><path d="M15.2 8.6a4.4 4.4 0 1 0 0 6.8M7.4 11h6M7.4 13.4h6"/>',
  umbrella:'<path class="ac" d="M3 12a9 8 0 0 1 18 0z"/><path d="M12 12v6.4a2 2 0 0 1-4 0"/>',
  paper:'<rect x="4" y="5" width="13" height="15" rx="2"/><path d="M17 9h2.5a.5.5 0 0 1 .5.5V18a2 2 0 0 1-2 2H6"/><rect class="ac" x="7" y="8" width="7" height="3" rx="1"/><path d="M7 14h7M7 17h4"/>'
};
const ico=(k,cl)=>ICO[k]?`<svg class="ico${cl?" "+cl:""}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICO[k]}</svg>`:"";
/* icone del menu delle 7 sezioni (SECT) e delle linguette dei gruppi */
const SECT_ICO={oggi:"sun",piano:"compass",cal:"cal",soldi:"wallet",bene:"lotus",imp:"book",altro:"grid"};
const TAB_ICO={pens:"hourglass",inv:"sprout",bene:"heart",dia:"note",cd:"chat",corsi:"cap",auto:"car",condo:"bldg",tl:"ticket",arch:"box",set:"gear","taichi.html":"yin","taichi.html#ikigai":"flower"};
const noEmo=s=>String(s).replace(/^[^\p{L}\p{N}]+/u,"");

/* ---------- i disegni delle tessere (viewBox 100×100) ----------
   classi: a = colore della sezione · b = tinta chiara della sezione · w = fondo del riquadro · o = contorno leggero
           k = inchiostro · g = oro · r = rosso d'avviso · v = verde «fatto» · l = tratto del colore della sezione */
const HZ_ART={
  piano:d=>{const n=d.n||0,late=!!d.late;return `<rect class="w o" x="22" y="16" width="56" height="72" rx="9"/><rect class="a" x="37" y="9" width="26" height="13" rx="5"/>`+
    [34,52,70].map((y,i)=>`<g class="m" style="--i:${i}"><circle class="t ${i===0&&late?"r":i<n?"a":"w o"}" cx="36" cy="${y}" r="6"/><rect class="b" x="48" y="${y-3.5}" width="${i===1?16:22}" height="7" rx="3.5"/></g>`).join("");},
  cal:d=>`<rect class="w o" x="16" y="20" width="68" height="66" rx="11"/><path class="a" d="M16 31a11 11 0 0 1 11-11h46a11 11 0 0 1 11 11v8H16z"/><g class="t m dn"><rect class="k" x="31" y="12" width="6" height="16" rx="3"/><rect class="k" x="63" y="12" width="6" height="16" rx="3"/></g>`+
    (d.flag?`<rect class="k" x="72" y="64" width="3" height="26" rx="1.5"/><path class="t2 m ${d.flag==="late"?"r":"g"}" style="--i:1" d="M75 64h15l-4.5 5.5L90 75H75z"/>`:""),
  cassa:d=>{const f=d.f==null?0:Math.max(0,Math.min(1,d.f)),h=(48*f).toFixed(1);return `<defs><clipPath id="hzPig"><ellipse cx="48" cy="57" rx="32" ry="24"/></clipPath></defs>`+
    `<circle class="g t m dn" cx="48" cy="17" r="8"/><path class="a" d="M30 40l5-14 11 9z"/><rect class="a" x="28" y="74" width="9" height="13" rx="3"/><rect class="a" x="58" y="74" width="9" height="13" rx="3"/>`+
    `<ellipse class="w o" cx="48" cy="57" rx="32" ry="24"/><rect class="g hz-fill" x="14" y="${(81-48*f).toFixed(1)}" width="70" height="${h}" clip-path="url(#hzPig)" opacity=".85"/>`+
    `<rect class="b o" x="77" y="50" width="12" height="14" rx="5"/><circle class="k" cx="66" cy="49" r="2.8"/><rect class="k" x="41" y="35" width="15" height="3.4" rx="1.7"/>`+
    (d.neg?`<path class="r" d="M16 8l13 22H3z"/><rect class="w" x="14.6" y="14.5" width="2.8" height="8" rx="1.4"/><circle class="w" cx="16" cy="26" r="1.7"/>`:"");},
  pens:d=>{const r=d.rem==null?.5:Math.max(0,Math.min(1,d.rem)),e=1-r;return `<defs><clipPath id="hzHgT"><path d="M30 20C30 38 46 44 46 50H54C54 44 70 38 70 20z"/></clipPath><clipPath id="hzHgB"><path d="M46 50C46 56 30 62 30 80H70C70 62 54 56 54 50z"/></clipPath></defs>`+
    `<g class="t m"><path class="w o" d="M30 20C30 38 46 44 46 50S30 62 30 80H70C70 62 54 56 54 50S70 38 70 20z"/>`+
    `<rect class="g hz-sand" x="28" y="${(50-30*r).toFixed(1)}" width="44" height="${(30*r).toFixed(1)}" clip-path="url(#hzHgT)"/><rect class="g" x="28" y="${(80-30*e).toFixed(1)}" width="44" height="${(30*e).toFixed(1)}" clip-path="url(#hzHgB)"/>`+
    (r>0&&r<1?`<rect class="g" x="49" y="49" width="2" height="${(31-30*e).toFixed(1)}"/>`:"")+`<rect class="a" x="24" y="11" width="52" height="10" rx="5"/><rect class="a" x="24" y="79" width="52" height="10" rx="5"/></g>`;},
  inv:()=>`<ellipse class="g" cx="50" cy="82" rx="24" ry="7"/><rect class="g" x="26" y="70" width="48" height="12" opacity=".8"/><ellipse class="g" cx="50" cy="70" rx="24" ry="7"/><ellipse class="w" cx="50" cy="70" rx="15" ry="3.6" opacity=".55"/>`+
    `<g class="t m gr"><path class="l" d="M50 66V36"/><path class="a" d="M50 48C35 48 28 40 28 28c13 0 22 7 22 20z"/><path class="a" d="M50 40c0-11 8-18 21-18 0 11-8 18-21 18z" opacity=".75"/></g>`,
  lic:()=>`<circle class="g m gr" style="--i:1" cx="76" cy="24" r="10"/><rect class="k" x="47.5" y="46" width="4" height="38" rx="2"/><g class="t m dn"><path class="a" d="M14 52a36 30 0 0 1 72 0z"/><path class="w" d="M50 22c-9 8-12 20-12 30h24c0-10-3-22-12-30z" opacity=".55"/></g><rect class="g" x="14" y="84" width="72" height="7" rx="3.5" opacity=".7"/>`,
  dia:d=>`<rect class="a" x="22" y="12" width="54" height="76" rx="9"/><rect class="w" x="30" y="18" width="44" height="64" rx="5"/><rect class="b" x="68" y="44" width="10" height="12" rx="3"/>`+
    [32,44,56,68].map((y,i)=>`<rect class="${d.ok?"a":"b"}" x="37" y="${y}" width="${[30,26,30,16][i]}" height="4" rx="2"${d.ok?' opacity=".45"':""}/>`).join("")+
    (d.ok?`<g class="t m gr"><circle class="v" cx="74" cy="78" r="12"/><path class="ck" d="M68 78l4.5 4.5 8-9"/></g>`:`<g class="t m sl"><g transform="rotate(32 76 60)"><rect class="g" x="72" y="34" width="9" height="40" rx="2.5"/><path class="k" d="M72 74h9l-4.5 9z"/></g></g>`),
  tc:d=>`<g class="t m sp"><circle class="w o" cx="50" cy="40" r="27"/><path class="a" d="M50 13a27 27 0 0 1 0 54 13.5 13.5 0 0 1 0-27 13.5 13.5 0 0 0 0-27z"/><circle class="w" cx="50" cy="53.5" r="4.2"/><circle class="a" cx="50" cy="26.5" r="4.2"/></g>`+
    [0,1,2,3,4,5,6].map(i=>`<circle class="m ${(d.wk||[])[i]?"a":"w o"}" style="--i:${i}" cx="${17+i*11}" cy="85" r="4.6"/>`).join(""),
  cd:()=>`<path class="w o m" d="M16 27a11 11 0 0 1 11-11h46a11 11 0 0 1 11 11v28a11 11 0 0 1-11 11H42L28 79V66a11 11 0 0 1-12-11z"/><circle class="a" cx="39" cy="40" r="5.5"/><circle class="a" cx="61" cy="40" r="5.5"/><path class="l" d="M41 53q9 6 18 0"/><path class="g t m gr" style="--i:2" d="M84 8l3 7.5 7.5 3-7.5 3-3 7.5-3-7.5-7.5-3 7.5-3z"/>`,
  corsi:()=>`<rect class="g" x="20" y="76" width="60" height="10" rx="3"/><rect class="b o" x="24" y="65" width="54" height="11" rx="3"/><rect class="w o" x="18" y="54" width="58" height="11" rx="3"/>`+
    `<path class="a" d="M24 36v10c0 7 52 7 52 0V36L50 46z"/><g class="t m dn"><path class="a" d="M50 14l38 16-38 16-38-16z"/><path class="l g-s" d="M86 31v15"/><circle class="g" cx="86" cy="48" r="3.5"/></g>`,
  st:d=>`<rect class="b o t m sl" x="68" y="28" width="18" height="58" rx="5"/><rect class="w o" x="14" y="20" width="62" height="66" rx="6"/><rect class="a" x="22" y="28" width="46" height="9" rx="3"/><rect class="b" x="22" y="44" width="20" height="17" rx="3"/>`+
    [45,52,59].map(y=>`<rect class="k" x="47" y="${y}" width="21" height="3.4" rx="1.7" opacity=".3"/>`).join("")+[68,75].map(y=>`<rect class="k" x="22" y="${y}" width="${y===75?32:46}" height="3.4" rx="1.7" opacity=".3"/>`).join("")+
    (d.ok?`<circle class="v" cx="80" cy="20" r="11"/><path class="ck" d="M74.5 20l4 4 7-8"/>`:""),
  cas:()=>`<path class="l t m dn" d="M34 46V34a16 16 0 0 1 32 0v12" style="stroke-width:8"/><rect class="a" x="22" y="44" width="56" height="44" rx="10"/><circle class="w" cx="50" cy="62" r="6"/><rect class="w" x="47.5" y="64" width="5" height="12" rx="2.5"/>`,
  auto:()=>`<g class="t m sl"><path class="a" d="M12 64c0-6 4-10 10-10l11-15c2-3 5-4 8-4h20c3 0 6 1 8 4l11 15c6 0 8 4 8 10v10H12z"/><path class="w" d="M38 40h12v14H29z"/><path class="w" d="M55 40h9l9 14H55z"/><circle class="k" cx="32" cy="75" r="10"/><circle class="w" cx="32" cy="75" r="4"/><circle class="k" cx="70" cy="75" r="10"/><circle class="w" cx="70" cy="75" r="4"/></g>`,
  condo:()=>`<rect class="a" x="24" y="14" width="52" height="74" rx="6"/>`+[24,38,52].map(y=>[33,46,59].map(x=>`<rect class="w" x="${x}" y="${y}" width="8" height="9" rx="2"/>`).join("")).join("")+`<rect class="g t m up" x="43" y="70" width="14" height="18" rx="3"/>`,
  tl:()=>`<g class="t m"><g transform="rotate(-12 50 50)"><path class="b o" d="M18 26h64v10a6 6 0 0 0 0 12v10H18V48a6 6 0 0 0 0-12z"/></g></g><g class="m" style="--i:1"><path class="a" d="M14 44h72v10a6 6 0 0 0 0 12v10H14V66a6 6 0 0 0 0-12z"/><path class="w" d="M50 50l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L50 66.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z"/></g>`,
  arch:()=>`<rect class="w o" x="20" y="38" width="60" height="48" rx="6"/><rect class="a t m dn" x="15" y="24" width="70" height="16" rx="5"/><rect class="a" x="40" y="50" width="20" height="7" rx="3.5"/>`,
  /* 🧾 Contratto 2025-2027 (10/12/2026): un cedolino con una freccia che sale (stesso disegno della testata di contratto.html) */
  ctr:()=>`<rect class="w o" x="16" y="12" width="52" height="74" rx="8"/><path class="a" d="M16 20a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v6H16z"/><rect class="b" x="24" y="34" width="36" height="5" rx="2.5"/><rect class="b" x="24" y="46" width="28" height="5" rx="2.5"/><rect class="b" x="24" y="58" width="32" height="5" rx="2.5"/><rect class="k" x="24" y="72" width="20" height="5" rx="2.5" opacity=".35"/><g class="t m up"><path d="M42 84L58 66l9 8 19-24" fill="none" stroke="#f2b53a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path class="g" d="M93 41l-3 17-14-11z"/></g>`,
  set:()=>`<g class="a t m sp">${[0,1,2,3,4,5,6,7].map(i=>`<rect x="44" y="16" width="12" height="18" rx="4" transform="rotate(${i*45} 50 50)"/>`).join("")}<circle cx="50" cy="50" r="24"/></g><circle class="w" cx="50" cy="50" r="10"/>`
};

/* ---------- i dati vivi (solo letture di funzioni già presenti; ogni errore lascia la tessera pulita) ---------- */
const hzTry=(f,d)=>{try{const v=f();return v==null?d:v;}catch(e){return d;}};
const hzNum=n=>typeof n==="number"&&isFinite(n);
const hzG=n=>n+" "+(n===1?"giorno":"giorni");
const hzE=n=>eur0(n).replace(" €","\u00a0€");  /* importo senza andare a capo prima di € */
/* 9/12/2026 (fase 2): un dato per chiave, così la tessera di Oggi e la testata della sezione mostrano lo stesso valore */
const HZ_D={
  /* 🧭 Piano: cose da fare oggi e in ritardo */
  piano:()=>{const t=today();return hzTry(()=>{const I=piItems(),late=I.filter(x=>piBucket(x.d)==="rit").length,og=I.filter(x=>piBucket(x.d)==="oggi").length,pr=piPrio().length,n=late+og;
    return {n,late,og,v:n?String(n):"",u:n?(late?(og?"da fare, di cui "+late+" in ritardo":"in ritardo, niente in programma per oggi"):"da fare oggi"):"niente per oggi",s:pr?"🎯 "+pr+" priorità della settimana":"priorità da scegliere"};},{});},
  /* 📆 Calendario: il giorno di oggi e la prossima scadenza */
  cal:()=>{const t=today();return hzTry(()=>{const I=piItems().filter(x=>x.d),nx=I[0],day=parse(t).getDate();
    if(!nx)return {day,s:"nessuna scadenza aperta"};const n=diff(t,nx.d);
    return {day,flag:n<0?"late":n<=7?"soon":"",u:nx.t,s:n<0?"scaduta da "+hzG(-n):rel(nx.d)};},{day:parse(t).getDate()});},
  /* 💶 Cassa: saldo di oggi tra il punto più basso e il più alto previsti */
  cassa:()=>{const t=today();return hzTry(()=>{if(!P.pens||!P.pens.cassa||!P.pens.cassa.ini)return {s:"scrivi da quanto parti"};if(typeof pensHas==="function"&&!pensHas())return {s:"carica la scheda pensione"};const K=cassaCalc();if(!K||!K.ini||!hzNum(K.oggi))return {s:"scrivi da quanto parti"};
    const lim=add(t,365).slice(0,7),fins=K.rows.filter(r=>!r.ym||r.ym<=lim).map(r=>r.fin).filter(hzNum) /* scala del salvadanaio: i prossimi 12 mesi */,hi=Math.max(K.oggi,...fins),lo=Math.min(0,hzNum(K.min)?K.min:0),f=hi>lo?(K.oggi-lo)/(hi-lo):0,neg=hzNum(K.min)&&K.min<0;
    return {f,neg,v:hzE(K.oggi),u:"saldo di oggi",s:neg?"⚠️ sotto zero "+(K.negFrom?(K.negFrom<=t?"già oggi":""+art("dal",K.negFrom)+fmt(K.negFrom,{day:"numeric",month:"short"})):""):(hzNum(K.min)?(K.minD&&K.minD<=t?"oggi è il più basso da qui in avanti":"punto più basso previsto "+hzE(K.min)):""),negFrom:K.negFrom||"",K};},{});},
  /* 🎖️ Pensione: giorni al congedo (data della scheda o delle Licenze) */
  pens:()=>{const t=today();return hzTry(()=>{const S=licS(),R=lsJ("licenze-marco-v1")||{},cess=((P.pens&&P.pens.dati)||{}).cess||R.end;if(!cess)return {s:"carica la scheda pensione"};if(cess<t)return {rem:0,cess,s:"servizio concluso "+art("il",cess)+fmt(cess,{day:"numeric",month:"long",year:"numeric"})};const n=Math.max(0,diff(t,cess)),st=(S&&S.start&&S.start<cess)?S.start:add(cess,-365),tot=Math.max(1,diff(st,cess));
    return {rem:Math.min(1,n/tot),cess,v:String(n),u:n===1?"giorno al congedo":"giorni al congedo",s:fmt(cess,{day:"numeric",month:"long",year:"numeric"})};},{});},
  /* 📅 Licenze: prossima assenza o licenza da collocare */
  lic:()=>{const t=today();return hzTry(()=>{const S=licS();if(!S)return {s:"imposta rientro e saldi"};const L=licCalc(S),B=absBlocks(S).filter(b=>b.to>=t)[0];
    return B?{v:B.from<=t?"a casa":fmt(B.from,{day:"numeric",month:"short"}),u:B.from<=t?"fino "+art("al",B.to)+fmt(B.to,{day:"numeric",month:"short"}):"prossima assenza",s:B.abs+" "+(B.abs===1?"giorno":"giorni")+" a casa"}
      :{s:"nessuna assenza in programma"};},{});},
  /* 📓 Diario: oggi è scritto? */
  dia:()=>{const t=today();return hzTry(()=>{const ok=diaHasNota(t);return {ok,s:ok?"nota di oggi scritta ✓":"due righe per oggi"};},{});},
  /* 🧘 Tai Chi: sessioni della settimana (pallini dei giorni) */
  tc:()=>{const t=today();return hzTry(()=>{const m=monday(t),S=tcSessions(),wk=[0,1,2,3,4,5,6].map(i=>S.some(s=>s.d===add(m,i))),n=S.filter(s=>s.d>=m&&s.d<add(m,7)).length,og=S.some(s=>s.d===t);
    return {wk,n,og,v:String(n),u:n===1?"sessione questa settimana":"sessioni questa settimana",s:og?"oggi fatto ✓":""};},{s:"esercizi, Ikigai, volontariato"});},
  /* 🔐 Cassaforte: SOLO il numero di scadenze vicine (cf-avvisi-v1) */
  cas:()=>{const t=today();return hzTry(()=>{const c=lsJ("cf-avvisi-v1"),n=c&&hzNum(+c.n)?+c.n:0;return {n,s:n?n+" "+(n===1?"scadenza vicina":"scadenze vicine"):"documenti al sicuro"};},{});},
  /* 🗞️ Stampa: edizione di oggi pronta? */
  st:()=>{const t=today();return hzTry(()=>{const u=stData().updated;if(!u)return {s:"in attesa della prima edizione"};const ok=iso(new Date(u))===t;
    return {ok,s:ok?(stData().edizione==="pomeriggio"?"edizione del pomeriggio pronta":"edizione di oggi pronta"):"edizione di "+fmt(iso(new Date(u)),{weekday:"long"})};},{});},
  /* le altre: un dato semplice */
  inv:()=>{const t=today();return {s:"riserva, somme in arrivo, simulatore"};},
  cd:()=>{const t=today();return hzTry(()=>{const F=(P.cd&&P.cd.fatte)||{},n=(typeof CD_D!=="undefined"&&CD_D&&typeof cdVis==="function")?CD_D.schede.filter(s=>cdVis(s)&&F[s.id]).length:Object.keys(F).length;return {s:n?n+" "+(n===1?"scheda fatta":"schede fatte"):"IA e app, una scheda alla volta"};},{});},
  corsi:()=>{const t=today();return hzTry(()=>{const C=(P.corsi&&P.corsi.st)||{},v=Object.values(C),i=v.filter(x=>x==="in").length,s=v.filter(x=>x==="da").length;return {s:i?i+" in corso":s?s+" "+(s===1?"scelto":"scelti")+" con ⭐":"corsi gratuiti in italiano"};},{});},
  auto:()=>{const t=today();return hzTry(()=>{const g=auGiorni((P.auto||{}).scad);return {s:g==null?"riconsegna del noleggio":g>0?"riconsegna tra "+hzG(g):g===0?"riconsegna oggi":"riconsegna passata"};},{});},
  condo:()=>{const t=today();return hzTry(()=>{if(!P.condo||!cnHas())return {s:"rate e rendiconto"};const r=cnProssima();if(!r)return {s:"rate in regola ✓"};const g=cnGiorni(r.d);return {s:g<0?"⚠️ rata scaduta":g===0?"rata oggi":"rata tra "+hzG(g)};},{});},
  tl:()=>{const t=today();return hzTry(()=>{const n=((P.tl&&P.tl.voci)||[]).filter(v=>v.st==="corso").length;return {s:n?n+" in corso":"libri, film, teatro"};},{});},
  arch:()=>{const t=today();return hzTry(()=>{const n=(arAuto()?1:0)+(arLic()?1:0);return {s:n?n+" "+(n===1?"sezione conclusa":"sezioni concluse"):"sezioni concluse"};},{});},
  set:()=>{const t=today();return {s:"blocco, copie, testo"};},
  /* 🧾 Contratto: aumento lordo dal 2027 del grado scelto sull'iPad (pn-contratto-v1; grado valido a gennaio 2027); mai importi se il saldo in Oggi è nascosto */
  ctr:()=>hzTry(()=>{const c=lsJ("pn-contratto-v1");if(!c||!c.grado||typeof CTR_MINI==="undefined")return {s:"aumenti, arretrati e netto"};
    const id=c.grado2&&c.grado2_dal&&c.grado2_dal<="2027-01"?c.grado2:c.grado,g=CTR_MINI.g[id];if(!g)return {s:"aumenti, arretrati e netto"};
    if(!hzSaldoVis())return {s:"il mio cedolino dal 2027"};
    const r=x=>Math.round(Number((x*100).toFixed(6)))/100,n=r(r(g[0]*CTR_MINI.p27/12)-r(g[0]*CTR_MINI.p0/12)+g[1]);
    return hzNum(n)?{s:"+"+n.toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/,".")+"\u00a0€ lordi al mese dal 2027"}:{s:"aumenti, arretrati e netto"};},{s:"aumenti, arretrati e netto"}),
};
function hzDati(){const D={};for(const k in HZ_D)D[k]=hzTry(HZ_D[k],{});return D;}

/* ---------- le tessere: [chiave, nome, colore, dove porta, disegno] ----------
   dove porta: «#sezione» (con l'eventuale linguetta) oppure una pagina. Le minori stanno nella riga piccola. */
const HZ_T=[
  ["piano","Piano","piano",{s:"piano",pre:()=>{if(piItems().some(x=>["rit","oggi"].includes(piBucket(x.d)))){piV="fare";piF="oggi";}}}],
  ["cal","Calendario","cal",{s:"cal",pre:()=>{calD=calSel=today();}}],
  ["cassa","Cassa","pens",{s:"pens",pre:()=>{pensV="cassa";try{sessionStorage.setItem("pn-pensv","cassa");}catch(e){}}}],
  ["pens","Pensione","pens",{s:"pens",pre:()=>{pensV="adem";try{sessionStorage.setItem("pn-pensv","adem");}catch(e){}}}],
  ["inv","Investimenti","inv",{s:"inv"}],
  ["lic","Licenze","lic",{h:"licenze.html"}],
  ["dia","Diario","dia",{s:"dia",pre:()=>{diaV="giorno";}}],
  ["tc","Tai Chi e Ikigai","ben",{h:"taichi.html"}],
  ["cd","Cultura digitale","cd",{s:"cd"}],
  ["corsi","Corsi online","corsi",{s:"corsi"}],
  ["st","Stampa di oggi","st",{s:"st"}],
  ["cas","Cassaforte","cas",{h:"cassaforte.html"}]
];
const HZ_MIN=[["ctr","Contratto","ctr",{h:"contratto.html"}],["tl","Tempo libero","tl",{s:"tl"}],["condo","Condominio","condo",{s:"condo"}],["auto","Auto","auto",{s:"auto"}],["arch","Archivio","set",{s:"arch"}],["set","Impostazioni","set",{s:"set"}]];
const HZ_MIN_ICO={ctr:"paper",tl:"ticket",condo:"bldg",auto:"car",arch:"box",set:"gear"};
/* regole di visibilità già presenti: Licenze va in Archivio dopo l'ultimo giorno in servizio, Auto dopo la riconsegna */
const hzVis=k=>k==="lic"?!hzTry(arLic,""):k==="auto"?!hzTry(arAuto,""):true;
function hzTiles(){const big=HZ_T.filter(x=>hzVis(x[0])),small=HZ_MIN.filter(x=>hzVis(x[0]));
  while(big.length<12&&small.length>2)big.push(small.shift());  /* la griglia resta piena: sale la prima delle minori */
  return {big,small};}
const hzHref=g=>g.h||"#"+g.s;
const hzCol=c=>c==="cas"||c==="ctr"?`--c:var(--app-${c});--cb:color-mix(in srgb,var(--app-${c}) 14%,var(--card))`:`--c:var(--${c});--cb:var(--${c}-bg)`;
/* ⚙️ Impostazioni › «Mostra il saldo nella pagina Oggi» (pn-v1 → oggiSaldo; manca = mostra): spento, la Cassa resta il solo salvadanaio con l'eventuale avviso */
const hzSaldoVis=()=>!(typeof P==="object"&&P&&P.oggiSaldo===false);
function hzTile(x,D,small){const [k,n,c]=x;let d=D[k]||{};if(k==="cassa"&&!hzSaldoVis())d={f:d.f,neg:d.neg,s:d.neg?"⚠️ saldo previsto sotto zero":""};const art=HZ_ART[k]?HZ_ART[k](d):"";
  /* numeri in HTML sopra il disegno: giorno del foglietto, conteggio del Piano, scadenze della Cassaforte */
  const ov=k==="cal"&&hzNum(d.day)?`<i class="hz-day">${d.day}</i>`:k==="cas"&&d.n?`<i class="hz-n w">${d.n}</i>`:"";
  const v=small?"":d.v?`<span class="hz-v${d.late?" w":""}">${esc(d.v)}${d.u?` <small>${esc(d.u)}</small>`:""}</span>`:d.u?`<span class="hz-u">${esc(d.u)}</span>`:"";
  const s=d.s?`<span class="hz-s">${esc(d.s)}</span>`:"";
  return `<a class="hz-t${small?" hz-sm":""}" href="${hzHref(x[3])}" data-hz="${k}" style="${hzCol(c)}"><span class="hz-art"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${art}</svg>${ov}</span><span class="hz-tx"><b>${esc(n)}</b>${v}${s}</span></a>`;}

/* ---------- ⚡ Adesso: le regole delle scorciatoie (in ordine di importanza; al massimo 3, una per regola) ----------
   1 scadenza in ritardo            (Piano, Pensione, Calendario, Auto)        → il punto della lista dove si trova
   2 saldo previsto sotto zero entro 30 giorni (Cassa)                         → Pensione › Cassa
   3 avvisi della Cassaforte (cf-avvisi-v1 → n > 0)                            → Cassaforte
   4 scadenza entro 7 giorni (se non c'è già la 1)                             → come la 1
   5 oggi arriva lo stipendio o la pensione (voci della Cassa con la data di oggi) → Pensione › Cassa
   6 domani assenza o rientro (Licenze)                                        → Licenze
   7 sera (dalle 19) e diario di oggi non scritto                              → Diario › Giorno
   8 pomeriggio (dalle 16) e Tai Chi non fatto oggi                            → Tai Chi */
function hzDove(x){return x.go==="cal"?{s:"cal",pre:()=>{calFixed=false;setCalV("scad");}}:x.go==="pens"?{s:"pens",pre:()=>{pensV="adem";try{sessionStorage.setItem("pn-pensv","adem");}catch(e){}}}:x.go==="auto"?{s:"auto"}:{s:"piano",pre:()=>{piV="fare";piF="mese";}};}
const HZ_REGOLE=[
  (t,D,I)=>{const x=I.find(y=>y.d&&y.d<t);return x&&{ic:"flag",c:"scad",w:1,t:x.t,u:"scaduta da "+hzG(diff(x.d,t))+" · "+x.src,g:hzDove(x)};},
  (t,D)=>{const f=D.cassa.negFrom;return f&&diff(t,f)<=30&&{ic:"euro",c:"scad",w:1,t:"Saldo previsto sotto zero",u:(f<=t?"già oggi":""+"dal "+fmt(f,{weekday:"short",day:"numeric",month:"short"}))+" · guarda la Cassa",g:HZ_T[2][3]};},
  (t,D)=>D.cas.n>0&&{ic:"lock",c:"cas",w:1,t:D.cas.n+" "+(D.cas.n===1?"scadenza":"scadenze")+" in Cassaforte",u:"documenti da rinnovare presto",g:{h:"cassaforte.html"}},
  (t,D,I)=>{if(I.some(y=>y.d&&y.d<t))return null;const x=I.find(y=>y.d&&y.d>=t&&diff(t,y.d)<=7);return x&&{ic:"flag",c:"soon",t:x.t,u:rel(x.d)+" · "+x.src,g:hzDove(x)};},
  (t,D)=>{const K=D.cassa.K;if(!K)return null;const M=P.pens.mov||[],x=(K.items||[]).find(i=>i.d===t&&i.tipo==="e"&&(/^pen:/.test(i.k)||(i.mov&&K.movCat(M.find(m=>m.id===i.mov)||{})==="stip")));
    return x&&{ic:"wallet",c:"pens",t:/^pen:/.test(x.k)?"Oggi arriva la pensione":"Oggi arriva lo stipendio",u:hzSaldoVis()?hzE(x.imp)+" · nella Cassa":"guarda la Cassa",g:HZ_T[2][3]};},
  (t)=>{if(arLic())return null;const S=licS();if(!S)return null;const B=absBlocks(S).find(b=>b.to>=t),d1=add(t,1);if(!B)return null;
    if(B.from===d1)return {ic:"umbrella",c:"lic",t:"Domani sei a casa",u:B.abs+" "+(B.abs===1?"giorno":"giorni")+" a casa, fino "+art("al",B.to)+fmt(B.to,{day:"numeric",month:"short"}),g:{h:"licenze.html"}};
    if(B.from<=t&&add(B.to,1)===d1&&licDay(S,d1).c==="P")return {ic:"umbrella",c:"lic",t:"Domani si rientra in ufficio",u:"finisce il periodo a casa",g:{h:"licenze.html"}};return null;},
  (t,D,I,h)=>h>=19&&!D.dia.ok&&{ic:"note",c:"dia",t:"Due righe nel diario",u:"la nota di oggi è ancora da scrivere",g:HZ_T[6][3]},
  (t,D,I,h)=>h>=16&&D.tc.og===false&&{ic:"yin",c:"ben",t:"Tai Chi di oggi",u:"non ancora fatto · "+(D.tc.n||0)+" questa settimana",g:{h:"taichi.html"}}
];
function hzScelte(D){const t=today(),h=new Date().getHours(),I=hzTry(piItems,[]),out=[];
  for(const r of HZ_REGOLE){if(out.length>=3)break;const x=hzTry(()=>r(t,D,I,h),null);if(x&&x.t)out.push(x);}
  return out;}
function hzAdesso(out){if(!out.length)return "";
  return `<section class="hz-now" aria-label="Adesso"><h2 class="hz-h">Adesso</h2><div class="hz-nr">${out.map((x,i)=>`<a class="hz-q${x.w?" w":""}" href="${hzHref(x.g)}" data-hzq="${i}" style="${hzCol(x.c==="soon"?"pens":x.c)}">${ico(x.ic)}<span><b>${esc(x.t)}</b><small>${esc(x.u)}</small></span><i aria-hidden="true">›</i></a>`).join("")}</div></section>`;}

/* ---------- la casa ---------- */
let hzQ=[],hzT0=0;  /* ingresso di Oggi (20/12/2026): il riempimento parte UNA volta all'apertura; i ridisegni nei primi 700 ms lo riprendono dal punto giusto invece di toglierlo */
function vCasa(){const c=vCasaParti();return c.now+c.home;}
function vCasaParti(){const D=hzDati(),{big,small}=hzTiles();
  const Q=hzScelte(D),now=hzAdesso(Q);hzQ=Q.map(x=>x.g);  /* le scorciatoie ricordano dove portano */
  /* grandezza del testo (pn-aa, applicata con zoom da comune/barra.html): con «Grande» e «Molto grande» meno colonne, niente testi tagliati */
  const aa=hzTry(()=>+localStorage.getItem("pn-aa")||0,0);
  if(!hzT0)hzT0=Date.now();const hzEl=Date.now()-hzT0,hzAn=hzEl<700?Math.max(hzEl,0)||-1:0;  /* hzAn: 0 = niente animazione; -1 = prima volta; >0 = ms già trascorsi */
  const o=`<section class="hz-home${hzAn?" hz-anim":""}${aa>0?" hz-aa"+aa:""}"${hzAn&&hzAn>0?` style="--hz-d:-${hzAn}ms"`:""} aria-label="Le funzioni"><div class="hz-grid">${big.map(x=>hzTry(()=>hzTile(x,D),"")).join("")}</div>`+
    (small.length?`<div class="hz-mini">${small.map(x=>hzTry(()=>hzTile(x,D,true),"")).join("")}</div>`:"")+`</section>`;
  return {now,home:o};}

/* ---------- ⌚ Orologio in Oggi (20/12/2026) ----------
   Solo orologio (sezioni/orologio.js, file a parte caricato la prima volta che si apre Oggi). Non è un comando: nessun effetto al tocco.
   Il contenitore #ogClock riserva lo spazio (quadrato) prima che il file arrivi. Oggi si ridisegna spesso (render, softRender):
   il nodo già disegnato (hzClk) viene rimesso al posto del nuovo segnaposto, così non ci sono lampi né doppie istanze.
   Fuori da Oggi l'orologio è smontato (hzClockOff, chiamata da bind()).
   Impostazioni › «Orologio in Oggi» (pn-v1 → oggiOrologio: false = spento) e «Meteo nell'orologio» (oggiMeteo: false = nessuna richiesta di rete). */
let hzClkFail=false;  /* il file dell'orologio non è arrivato: niente colonna riservata finché la pagina resta aperta */
const hzClockOn=()=>!hzClkFail&&!(typeof P==="object"&&P&&P.oggiOrologio===false);
const hzMeteoOn=()=>!(typeof P==="object"&&P&&P.oggiMeteo===false);
const hzClockHtml=()=>hzClockOn()?`<div class="og-clock" id="ogClock" aria-live="off"></div>`:"";
let hzClk=null;
function hzClockOff(){if(hzClk){try{if(window.orologioSmonta)window.orologioSmonta(hzClk);}catch(e){}hzClk=null;}}
function hzClockMonta(){const ph=document.getElementById("ogClock");
  if(!ph||!hzClockOn()){hzClockOff();return;}
  if(hzClk&&hzClk!==ph&&hzClk.firstChild){ph.replaceWith(hzClk);return;}  /* già disegnato: lo rimetto, l'orologio non riparte */
  if(typeof window.orologioMonta==="function"){hzClk=ph;try{window.orologioMonta(ph,{meteo:hzMeteoOn()});}catch(e){hzClk=null;}return;}
  if(typeof lazyJS==="function")lazyJS("orologio.js",()=>{if(cur==="oggi")hzClockMonta();});
  clearTimeout(hzClockMonta.t);hzClockMonta.t=setTimeout(()=>{const x=document.getElementById("ogClock");if(x&&!x.firstChild){hzClkFail=true;x.classList.add("off");const o=x.parentNode;if(o&&o.classList)o.classList.remove("has-clk");}},8000);}  /* senza il file (né rete né copia) lo spazio si libera */

/* ---------- passaggio animato ---------- */
const hzRid=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
let hzBusy=0,hzVtOn=0;
function hzApri(g,el){if(hzBusy&&Date.now()-hzBusy<400)return;hzBusy=Date.now();
  const art=el&&el.querySelector(".hz-art,.ico");
  if(g.h){ /* un'altra pagina: transizione tra documenti se il browser la sa fare (e non è la Cassaforte), altrimenti breve dissolvenza */
    const vtDoc="onpagereveal" in window&&g.h!=="cassaforte.html";
    if(hzRid()||vtDoc){location.href=g.h;return;}
    if(el)el.classList.add("hz-out");location.href=g.h;return;}  /* subito: nessuna attesa artificiale */
  const fai=()=>{if(g.pre)hzTry(g.pre);go(g.s,true);};
  if(hzRid()){fai();hzBusy=0;return;}
  /* Investimenti e Cultura digitale si caricano a parte: si apre subito con lo scheletro «Un attimo…» (vInv/cdPronto) e il contenuto arriva appena pronto (20/12/2026: niente attesa) */
  const meta=()=>document.querySelector("#main .tt-art")||document.querySelector("#main h1");
  if(document.startViewTransition&&art){
    art.style.viewTransitionName="hz-eroe";hzVtOn=1;  /* durante il passaggio la testata non fa la sua animazione d'ingresso: si muove solo il disegno */
    let vt;try{vt=document.startViewTransition(()=>{fai();const h=meta();if(h)h.style.viewTransitionName="hz-eroe";});}catch(e){art.style.viewTransitionName="";hzVtOn=0;fai();hzBusy=0;return;}
    vt.ready.catch(()=>{});vt.updateCallbackDone.catch(()=>{});
    vt.finished.catch(()=>{}).finally(()=>{const h=meta();if(h)h.style.viewTransitionName="";art.style.viewTransitionName="";hzBusy=0;hzVtOn=0;});return;}
  fai();const m=$("main");m.classList.remove("hz-in");void m.offsetWidth;m.classList.add("hz-in");setTimeout(()=>{m.classList.remove("hz-in");hzBusy=0;},320);}
/* transizioni tra pagine interrotte (per esempio un secondo tocco o Indietro durante il passaggio): nessun errore */
["pagereveal","pageswap"].forEach(ev=>window.addEventListener(ev,e=>{const v=e.viewTransition;if(v){if(ev==="pageswap"&&/cassaforte\.html/.test(((e.activation||{}).entry||{}).url||""))v.skipTransition();  /* la Cassaforte non aderisce */
  v.ready.catch(()=>{});v.finished.catch(()=>{});if(v.updateCallbackDone)v.updateCallbackDone.catch(()=>{});}}));
function bindCasa(){const T=HZ_T.concat(HZ_MIN);hzTry(hzClockMonta);
  document.querySelectorAll("[data-hz]").forEach(a=>a.onclick=e=>{const x=T.find(y=>y[0]===a.dataset.hz);if(!x)return;e.preventDefault();hzApri(x[3],a);});
  document.querySelectorAll("[data-hzq]").forEach(a=>a.onclick=e=>{const g=hzQ[+a.dataset.hzq];if(!g)return;e.preventDefault();hzApri(g,a);});}

/* passaggi morbidi tra le linguette: dopo un tocco su una linguetta o una voce del menu il contenuto entra con una breve dissolvenza */
let hzTab=false,hzTabI=-1;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".seg button,.sect button,.grp-tabs button");if(b){hzTab=true;const m=document.getElementById("main"),a=b.closest("main>*");hzTabI=a&&m?[...m.children].indexOf(a):-1;}},true);
/* 20/12/2026: dissolvenza di 120 ms (opacità .6 → 1) solo sul pannello che cambia, cioè ciò che sta dopo le linguette toccate (o dopo la testata, per il menu); la pagina e la testata non lampeggiano */
function hzDopo(m){if(!hzTab)return;hzTab=false;if(hzRid())return;const K=[...m.children];let da=hzTabI>=0?hzTabI+1:0;
  if(hzTabI<0)K.forEach((c,i)=>{if(c.matches&&c.matches(".tt,.tt-via,.grp,.sec-cf,.og-head,.cal-head"))da=i+1;});
  const P=K.slice(da).filter(c=>!(c.matches&&c.matches(".tt,.tt-via")));P.forEach(c=>{c.classList.remove("hz-pn");void c.offsetWidth;c.classList.add("hz-pn");});
  clearTimeout(hzDopo.t);hzDopo.t=setTimeout(()=>P.forEach(c=>c.classList.remove("hz-pn")),160);}
