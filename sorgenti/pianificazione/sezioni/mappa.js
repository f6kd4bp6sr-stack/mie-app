/* ---------- 🗺️ MAPPA DEL PERCORSO (9/12/2026, rinnovo grafico fase 2) — Piano › 🛣️ La strada › Mappa ----------
   Una strada disegnata da oggi fino a dopo il primo giorno di pensione. Le tappe sono SOLO quelle che l'app calcola già:
   piTappe (ultimo giorno in servizio, decorrenza, incassi della scheda, primo accredito, dichiarazione, tappe tue),
   pensTappe (tappe della scheda e licenza in coda), lastPresence (ultimo giorno in ufficio), pensOpen (adempimenti e leve aperti),
   diaTappe (tappe del Diario) e l'apertura della lettera sigillata. Le tappe di più di due mesi fa restano solo nell'«Elenco».
   Una colonna per ogni mese con tappe (i mesi vuoti diventano un tratto «N mesi»), sopra e sotto la strada a colonne alterne;
   al massimo 2 tappe una sopra l'altra: un mese con più tappe si allarga (fino a 3 file affiancate), oltre le 6 compare «+N altre». Date e nomi sono in HTML (≥13 px); il disegno non ha scritte.
   Al tocco: la parte giusta dell'app, con lo stesso passaggio animato delle tessere (hzApri); le tappe senza destinazione
   aprono un riquadro con il dettaglio. Se qualcosa va storto, la linguetta mostra l'Elenco di prima. */
let piSV=(()=>{try{return sessionStorage.getItem("pn-piano-sv")==="elenco"?"elenco":"mappa";}catch(e){return "mappa";}})(),mpSel=null,mpX=null,mpT=[];
/* tipo → [icona, colore] */
const MP_TIPI={lic:["hourglass","lic"],uff:["bldg","lic"],coda:["umbrella","lic"],dec:["sun","pens"],pen:["wallet","pens"],inc:["euro","pens"],tax:["paper","pens"],
  adem:["flag","scad"],leva:["sprout","pens"],dia:["note","dia"],lett:["heart","dia"],scheda:["hourglass","pens"],mia:["compass","piano"]};
/* dove porta una tappa (stesse forme di HZ_T: {s, pre} per una sezione, {h} per un'altra pagina) */
const MP_GO={
  lic:()=>({h:"licenze.html"}),
  pens:v=>({s:"pens",pre:()=>{pensV=v;try{sessionStorage.setItem("pn-pensv",v);}catch(e){}}}),
  dia:()=>({s:"dia",pre:()=>{diaV="tappe";}}),
  cal:d=>({s:"cal",pre:()=>{setCalV("giorno");calD=calSel=d;}})};
const MP_DOVE=g=>!g?"":g.h==="licenze.html"?"Licenze":g.s==="cal"?"Calendario":g.s==="dia"?"Diario › Tappe":g.s==="pens"?"Pensione":"";

function mpTappe(){const t=today(),da=add(t,-62),L=[],seen={};
  const put=x=>{if(!x||!x.d||!/^\d{4}-\d{2}-\d{2}$/.test(x.d)||x.d<da)return;const k=x.d+"|"+pnNorm(x.t).replace(/[^a-z0-9]/g,"");if(seen[k])return;seen[k]=1;
    x.past=x.d<t&&!x.late;L.push(x);};
  hzTry(piTappe,[]).forEach(x=>{let ty="mia",g=null;
    if(x.src==="Licenze"){ty="lic";g=MP_GO.lic();}
    else if(x.src==="Pensione"){ty="dec";g=MP_GO.pens("cifre");}
    else if(x.src==="Pensione · scheda"){ty="inc";g=MP_GO.pens("cassa");}
    else if(x.src==="Pensione · cassa"){ty="pen";g=MP_GO.pens("cassa");}
    else if(x.src==="Pensione · tasse"){ty="tax";g=MP_GO.pens("cassa");}
    else g=MP_GO.cal(x.d);
    put({d:x.d,t:x.t,ty,g,src:x.src==="mia"?"tappa tua, nel Piano":x.src,imp:x.imp,u:x.u});});
  const S=hzTry(licS,null),lp=hzTry(lastPresence,null);
  if(S&&lp&&lp!==S.end)put({d:lp,t:"Ultimo giorno in ufficio",ty:"uff",g:MP_GO.lic(),src:"Licenze"});
  hzTry(pensTappe,[]).forEach(x=>put(x.id==="lic"?{d:x.da,t:x.t,ty:"coda",g:MP_GO.lic(),src:"Licenze",det:x.nota}:{d:x.da,a:x.a,t:x.t,ty:"scheda",g:null,src:"Pensione · scheda",det:x.nota}));
  hzTry(()=>pensHas()?pensOpen():[],[]).forEach(a=>put({d:a.d,t:a.t,ty:a.leva?"leva":"adem",g:MP_GO.pens(a.leva?"leve":"adem"),src:a.leva?"Pensione · leve":"Pensione · adempimenti",late:a.d<t}));
  hzTry(diaTappe,[]).forEach(x=>{if(x.id==="ultimo"&&L.some(y=>y.ty==="lic"&&y.d===x.dt))return;  /* stesso giorno dell'ultimo giorno in servizio: una tappa sola */
    put({d:x.dt,t:x.n,ty:"dia",g:MP_GO.dia(),src:"Diario · tappe"});});
  hzTry(()=>{const c=diaCess();if(c&&DIA.lettera&&DIA.lettera.sig)put({d:add(c,1),t:"Si apre la lettera sigillata",ty:"lett",g:MP_GO.dia(),src:"Diario · lettera"});},null);
  return L.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);}

/* ---------- il disegno della strada (SVG senza scritte) e le colonne in HTML ---------- */
const MP_W={m:184,gap:78,fine:96},MP_H=72;
function mpMappa(){const t=today(),T=mpTappe(),y0=t.slice(0,7),anim=!document.querySelector("#main .mp")&&!hzRid();if(anim)mpX=null;mpT=T;
  const mi=a=>+a.slice(0,4)*12+ +a.slice(5,7),M=[...new Set(T.map(x=>x.d.slice(0,7)).concat(y0))].sort(),C=[];
  M.forEach((m,i)=>{if(i&&mi(m)-mi(M[i-1])>1)C.push({gap:mi(m)-mi(M[i-1])-1});C.push({ym:m,L:T.map((x,j)=>[x,j]).filter(([x])=>x.d.slice(0,7)===m)});});
  C.push({fine:1});
  let j=0,x=0;C.forEach(c=>{if(c.ym)c.sub=c.L.length<=2?1:c.L.length<=4?2:3;c.w=c.ym?MP_W.m*c.sub:c.gap?MP_W.gap:MP_W.fine;c.x=x+c.w/2;x+=c.w;if(c.ym){c.up=j%2===0;c.k=j++;}});
  const W=x,yy=i=>MP_H/2+(i%2?5:-5),pts=C.map((c,i)=>[c.x,c.ym?yy(c.k):i?yy(C[i-1].k||0):MP_H/2]);
  /* strada morbida: curve tra i centri delle colonne */
  let d=`M0 ${pts[0][1].toFixed(1)}`;let px=0,py=pts[0][1];pts.forEach(([a,b])=>{const m=(px+a)/2;d+=` C${m.toFixed(1)} ${py.toFixed(1)} ${m.toFixed(1)} ${b.toFixed(1)} ${a.toFixed(1)} ${b.toFixed(1)}`;px=a;py=b;});d+=` L${W} ${py.toFixed(1)}`;
  const ci=C.findIndex(c=>c.ym===y0),xo=C[ci].x;
  let svg=`<svg class="mp-rd" width="${W}" height="${MP_H}" viewBox="0 0 ${W} ${MP_H}" aria-hidden="true" focusable="false"><defs><clipPath id="mpPass"><rect x="0" y="0" width="${xo.toFixed(1)}" height="${MP_H}"/></clipPath></defs>`+
    `<path class="r0" d="${d}"/><path class="r1" d="${d}"/><path class="rp" d="${d}" clip-path="url(#mpPass)"/><path class="rc" d="${d}"/>`;
  C.forEach((c,i)=>{const y=pts[i][1];
    if(c.ym&&c.ym!==y0)svg+=`<circle class="st${c.ym<y0?" p":""}" cx="${c.x.toFixed(1)}" cy="${y.toFixed(1)}" r="8"/>`;
    if(c.gap)svg+=[-14,0,14].map(o=>`<circle class="gp" cx="${(c.x+o).toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`).join("");
    if(c.fine)svg+=`<rect class="fl0" x="${(c.x-3).toFixed(1)}" y="${(y-30).toFixed(1)}" width="4" height="34" rx="2"/><path class="fl1" d="M${(c.x+1).toFixed(1)} ${(y-30).toFixed(1)}h22l-6 7 6 7h-22z"/>`;});
  svg+=`<circle class="og0" cx="${xo.toFixed(1)}" cy="${pts[ci][1].toFixed(1)}" r="15"/><circle class="og" cx="${xo.toFixed(1)}" cy="${pts[ci][1].toFixed(1)}" r="10"/></svg>`;
  /* una tappa */
  const card=([x,i],n)=>{const [ic,col]=MP_TIPI[x.ty]||MP_TIPI.mia,on=mpSel&&mpSel.i===i;
    return `<button class="mp-t${x.past?" past":""}${x.late?" late":""}${on?" on":""}" data-mpi="${i}" style="--c:var(--${col});--cb:var(--${col}-bg)${anim?";animation-delay:"+Math.min(n,8)*35+"ms":""}" aria-label="${esc(x.t)}, ${esc(fmt(x.d,{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}${x.g?", apre "+esc(MP_DOVE(x.g)):", dettagli"}">${ico(ic)}<span><b>${esc(fmt(x.d,{weekday:"short",day:"numeric",month:"short"}))}${x.a?" – "+esc(fmt(x.a,{month:"short",year:"2-digit"})):""}</b><small>${esc(x.t)}</small></span></button>`;};
  let n=0,cells="";
  C.forEach((c,i)=>{const col=`grid-column:${i+1}`;
    if(c.gap){cells+=`<div class="mp-g" style="${col}">${c.gap} ${c.gap===1?"mese":"mesi"}</div>`;return;}
    if(c.fine){cells+=`<div class="mp-m mp-fin" style="${col};grid-row:3">dopo</div>`;return;}
    const og=c.ym===y0,L=c.L,cap=c.sub*2,show=L.length>cap?L.slice(0,cap-1):L,more=L.length-show.length;
    const stack=show.map(z=>card(z,n++)).join("")+(more?`<button class="mp-more" data-mpm="${c.ym}">+${more} ${more===1?"altra":"altre"} di ${esc(fmt(c.ym+"-01",{month:"long"}))}</button>`:"")+(og&&!L.length&&!T.length?`<p class="mp-vuoto">Nessuna tappa ancora</p>`:"");
    const lab=`<div class="mp-m${og?" mp-oggi":""}" style="${col};grid-row:${c.up?3:1}">${esc(fmt(c.ym+"-01",{month:"long",year:"numeric"}))}${og?`<span class="mp-ol">oggi · ${esc(fmt(t,{day:"numeric",month:"short"}))}</span>`:""}</div>`;
    cells+=lab+(stack?`<div class="${c.up?"mp-up":"mp-dn"}" style="${col};grid-template-columns:repeat(${c.sub},minmax(0,1fr))">${stack}</div>`:"");});
  const nx=T.find(z=>z.d>=t);
  let o=`<div class="card k-piano mp-card"><h3>🗺️ La strada fino alla pensione <span class="lbl" style="margin-left:auto">${nx?`prossimo passo: ${esc(nx.t)} · ${esc(rel(nx.d))}`:""}</span></h3>`+
    `<div class="mp-w${anim?" mp-anim":""}"><div class="mp" tabindex="0" role="group" aria-label="Mappa del percorso: scorri in orizzontale"><div class="mp-in" style="grid-template-columns:${C.map(c=>c.w+"px").join(" ")}">${svg}${cells}</div></div>`+
    `<button class="mp-a l" data-mps="-1" aria-label="Più indietro nel tempo">‹</button><button class="mp-a r" data-mps="1" aria-label="Più avanti nel tempo">›</button></div>`+
    `<p class="lbl mp-leg">${T.length?"Tocca una tappa: si apre la parte dell’app che la riguarda. Le tappe passate sono più chiare. La mappa raccoglie anche le tappe del Diario, gli adempimenti e le leve aperti: per questo ne mostra più dell’Elenco.":"Le tappe arrivano da Licenze, Pensione e Diario: imposta l’ultimo giorno in Licenze e carica la scheda in Pensione."} Le cose da preparare e le tue tappe sono nell’«Elenco».</p></div>`;
  return o+mpDet(T);}

/* ---------- il riquadro del dettaglio (tappe senza destinazione e «+N altre») ---------- */
function mpDet(T){if(!mpSel)return "";const t=today();
  const riga=(x,i)=>{const [ic,col]=MP_TIPI[x.ty]||MP_TIPI.mia;return `<button class="row mp-r" data-mpi="${i}" style="--c:var(--${col});--cb:var(--${col}-bg)">${ico(ic)}<div class="grow"><b>${esc(x.t)}</b><small>${esc(fmt(x.d,{weekday:"short",day:"numeric",month:"long",year:"numeric"}))} · ${esc(x.src)}</small></div><span class="pill">${x.g?"Apri ›":"Dettagli"}</span></button>`;};
  if(mpSel.m){const L=T.map((x,i)=>[x,i]).filter(([x])=>x.d.slice(0,7)===mpSel.m);if(!L.length){mpSel=null;return "";}
    return `<div class="card k-piano nofold mp-det" id="mpDet"><div class="mp-dh"><b>${esc(fmt(mpSel.m+"-01",{month:"long",year:"numeric"}))} · ${L.length} tappe</b><button class="btn sm" data-mpx="1">Chiudi</button></div>${L.map(([x,i])=>riga(x,i)).join("")}</div>`;}
  const x=T[mpSel.i];if(!x){mpSel=null;return "";}const [ic,col]=MP_TIPI[x.ty]||MP_TIPI.mia,n=diff(t,x.d);
  return `<div class="card k-piano nofold mp-det" id="mpDet" style="--c:var(--${col});--cb:var(--${col}-bg)"><div class="mp-dh">${ico(ic)}<b>${esc(x.t)}</b><button class="btn sm" data-mpx="1">Chiudi</button></div>`+
    `<p class="mp-dd">${esc(fmt(x.d,{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}${x.a?" – "+esc(fmt(x.a,{month:"long",year:"numeric"})):""} · ${n>0?"tra "+hzG(n):n===0?"oggi":hzG(-n)+" fa"}</p>`+
    `<p class="lbl" style="margin:0">${esc(x.src)}${x.imp?` · ${x.u?"−":""}${esc(eur0(x.imp))}`:""}</p>${x.det?`<p style="margin:6px 0 0">${esc(x.det)}</p>`:""}`+
    `<div class="btns">${x.g?`<button class="btn sm pri" data-mpgo="${mpSel.i}">Apri ${esc(MP_DOVE(x.g))} ›</button>`:""}<button class="btn sm" data-mpcal="${esc(x.d)}">Il Calendario di quel giorno ›</button></div></div>`;}

function mpBind(){const box=document.querySelector("#main .mp");if(!box)return;const w=box.parentElement;
  if(mpX!=null)box.scrollLeft=mpX;else{const o=box.querySelector(".mp-oggi");if(o)box.scrollLeft=Math.max(0,o.offsetLeft-24);}
  const upd=()=>{mpX=box.scrollLeft;w.classList.toggle("mp-l",box.scrollLeft>4);w.classList.toggle("mp-r",box.scrollLeft+box.clientWidth<box.scrollWidth-4);};upd();
  box.addEventListener("scroll",upd,{passive:true});
  w.querySelectorAll("[data-mps]").forEach(b=>b.onclick=()=>box.scrollBy({left:+b.dataset.mps*box.clientWidth*.7,behavior:hzRid()?"auto":"smooth"}));
  const vai=(x,el)=>{mpSel=null;hzApri(x.g,el);};
  document.querySelectorAll("#main [data-mpi]").forEach(b=>b.onclick=()=>{const x=mpT[+b.dataset.mpi];if(!x)return;
    if(x.g)return vai(x,b);mpSel={i:+b.dataset.mpi};render();mpVedi();});
  document.querySelectorAll("#main [data-mpm]").forEach(b=>b.onclick=()=>{mpSel={m:b.dataset.mpm};render();mpVedi();});
  document.querySelectorAll("#main [data-mpx]").forEach(b=>b.onclick=()=>{mpSel=null;render();});
  document.querySelectorAll("#main [data-mpgo]").forEach(b=>b.onclick=()=>{const x=mpT[+b.dataset.mpgo];if(x&&x.g)vai(x,b);});
  document.querySelectorAll("#main [data-mpcal]").forEach(b=>b.onclick=()=>{mpSel=null;hzApri(MP_GO.cal(b.dataset.mpcal),b);});}
function mpVedi(){const d=$("mpDet");if(d&&d.scrollIntoView)try{d.scrollIntoView({block:"nearest",behavior:hzRid()?"auto":"smooth"});}catch(e){}}

/* la linguetta «La strada»: Mappa (predefinita) o Elenco (la vista di prima, con le cose da preparare e le tappe tue) */
function piStradaV(){const sw=`<div class="seg mp-sw" role="tablist" aria-label="Come vedere la strada">${[["mappa","🗺️ Mappa"],["elenco","📋 Elenco"]].map(([k,n])=>`<button role="tab" data-pisv="${k}" class="${piSV===k?"on":""}" aria-selected="${piSV===k}">${n}</button>`).join("")}</div>`;
  if(piSV==="mappa"){try{return sw+mpMappa();}catch(e){mpSel=null;}}
  return sw+piStrada();}
