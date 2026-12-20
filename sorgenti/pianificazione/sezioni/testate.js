/* ---------- 🖼️ TESTATE ILLUSTRATE (9/12/2026, rinnovo grafico fase 2) ----------
   Ogni sezione si apre con una fascia bassa (circa 100 px): il disegno della sezione (lo stesso della tessera di Oggi, HZ_ART,
   con gli stessi dati vivi HZ_D), il titolo e accanto una o due cifre prese da funzioni già presenti (nessun calcolo nuovo).
   Il passaggio animato dalla tessera atterra sul disegno della testata (.tt-art, in sezioni/casa.js → hzApri).
   Prende il posto del vecchio disegno a striscia (SEC_IMG) e del titolo <h1> (che resta, dentro la testata).
   Le cifre mostrate qui non si ripetono subito sotto: le sezioni guardano ttHa("…") e tolgono il doppione dal loro riepilogo.
   Tutto è protetto: se qualcosa va storto la sezione si apre come prima, con il suo titolo. Nessun dato personale nel codice. */
let ttMostra={},ttUlt="";
const ttHa=id=>!!(ttMostra&&ttMostra[id]);
const ttData=(d,o)=>fmt(d,o||{day:"numeric",month:"short",year:"numeric"});
const ttG=(n,a,b)=>n===1?a:b;
/* nomi e colori delle testate (la chiave del disegno è quella della tessera di Oggi) */
const TT_NOMI={piano:"Piano",cal:"Calendario",pens:"Pensione",inv:"Investimenti",dia:"Diario",cd:"Cultura digitale",corsi:"Corsi online",auto:"Auto",condo:"Condominio",tl:"Tempo libero",st:"Stampa di oggi",arch:"Archivio",set:"Impostazioni",bene:"Come sto",altro:"Altro"};
/* un disegno in più per «Altro» (quattro tessere colorate), stesso stile di HZ_ART */
const TT_ART={altro:()=>`<rect class="a" x="16" y="16" width="31" height="31" rx="9"/><rect class="w o" x="53" y="16" width="31" height="31" rx="9"/><rect class="w o" x="16" y="53" width="31" height="31" rx="9"/><rect class="g" x="53" y="53" width="31" height="31" rx="9"/><circle class="w" cx="31.5" cy="31.5" r="6"/><rect class="b" x="60" y="29" width="17" height="5" rx="2.5"/>`};

/* ---------- che cosa mostra ogni testata: {a: disegno, c: colore, d: dati del disegno, f: [cifre {v, l, w}], na: nome} ---------- */
function ttSpec(k){const t=today();
  if(k==="piano"){const d=HZ_D.piano();return {a:"piano",c:"piano",d,f:[{v:String(d.og||0),l:ttG(d.og||0,"cosa da fare oggi","cose da fare oggi")},{v:String(d.late||0),l:"in ritardo",w:(d.late||0)>0}]};}
  if(k==="cal"){const d=HZ_D.cal(),nx=hzTry(()=>piItems().filter(x=>x.d)[0],null),f=[{v:fmt(t,{weekday:"long"}),l:fmt(t,{day:"numeric",month:"long",year:"numeric"})}];
    if(nx){const n=diff(t,nx.d);f.push({v:n<0?"scaduta":fmt(nx.d,{day:"numeric",month:"short"}),l:nx.t+" · "+(n<0?"da "+hzG(-n):rel(nx.d))+(nx.go&&nx.go!=="cal"?" · dalla sezione "+nx.src.replace(/^\S+\s/,"")+" (non è tra le Scadenze)":""),w:n<0});}else f.push({v:"—",l:"nessuna scadenza aperta"});
    return {a:"cal",c:"cal",d,f,ov:hzNum(d.day)?d.day:null};}
  if(k==="pens"){
    if(typeof pensV!=="undefined"&&pensV==="cassa"){const d=HZ_D.cassa(),K=d.K;if(!K)return {a:"cassa",c:"pens",d,na:"Cassa",f:[]};
      return {a:"cassa",c:"pens",d,na:"Cassa",f:[{v:eur0(K.oggi),l:"saldo di oggi"},{v:eur0(K.min),l:K.minD&&K.minD<=K.t?"il più basso da qui in avanti (è quello di oggi)":"punto più basso previsto · "+(K.minD?ttData(K.minD):ymLab(K.minM)),w:K.min<0}]};}
    const d=HZ_D.pens();ttMostra.cess=!!d.cess;
    if(!d.cess)return {a:"pens",c:"pens",d,f:[]};
    if(d.cess<t)return {a:"pens",c:"pens",d,f:[{v:"concluso",l:"il servizio"},{v:ttData(d.cess),l:"ultimo giorno di servizio"}]};
    return {a:"pens",c:"pens",d,f:[{v:d.v,l:d.u},{v:ttData(d.cess),l:"ultimo giorno di servizio"}]};}
  if(k==="inv"){if(typeof riserva!=="function")return null;  /* il codice di Investimenti si carica a parte: la testata arriva con lui */
    const K=invCassa(),S=somme(),r=riserva(),f=[{v:eurI(r),l:"riserva di sicurezza ("+(+(INV().ris.mesi||6))+" mesi di spese)"}];ttMostra.ris=1;
    if(S.length){f.push({v:eurI(S.reduce((a,x)=>a+x.imp,0)),l:"somme in arrivo fino "+"al "+fmt(S[S.length-1].d,{month:"short",year:"numeric"})});ttMostra.som=1;}
    else if(K&&K.oggi!=null){f.push({v:eurI(K.oggi),l:"liquidità di oggi (Cassa)"});ttMostra.liq=1;}
    return {a:"inv",c:"inv",d:{},f};}
  if(k==="dia"){const d=HZ_D.dia(),m=monday(t);let n=0;for(let i=0;i<7;i++){const x=add(m,i);if(x<=t&&diaHasNota(x))n++;}
    return {a:"dia",c:"dia",d,f:[{v:String(n),l:ttG(n,"giorno scritto questa settimana","giorni scritti questa settimana")},{v:d.ok?"scritta":"da scrivere",l:"la nota di oggi"}]};}
  if(k==="cd"){if(typeof CD_D==="undefined"||!CD_D||typeof cdVis!=="function")return null;const c=CD(),tot=CD_D.schede.filter(cdVis).length,fatte=CD_D.schede.filter(s=>cdVis(s)&&c.fatte[s.id]).length,due=cdDue().length;ttMostra.cdK=1;
    return {a:"cd",c:"cd",d:{},f:[{v:fatte+"/"+tot,l:"schede fatte"},{v:String(due),l:ttG(due,"domanda da ripassare oggi","domande da ripassare oggi")}]};}
  if(k==="corsi"){const C=coD().st,L=(typeof CO_D!=="undefined"&&CO_D.corsi)||[],i=L.filter(c=>C[c.id]==="in").length,s=L.filter(c=>C[c.id]==="da").length;
    return {a:"corsi",c:"corsi",d:{},f:[{v:String(i),l:"in corso"},{v:String(s),l:ttG(s,"scelto con ⭐","scelti con ⭐")}]};}
  if(k==="auto"){const A=auD(),g=auGiorni(A.scad);if(g==null)return {a:"auto",c:"auto",d:{},f:[]};ttMostra.auBig=1;
    return {a:"auto",c:"auto",d:{},f:[{v:g>0?String(g):g===0?"oggi":"passata",l:g>0?ttG(g,"giorno alla riconsegna","giorni alla riconsegna"):g===0?"la riconsegna":"la riconsegna, "+hzG(-g)+" fa"},
      {v:fmt(A.scad,{day:"numeric",month:"short"}),l:[fmt(A.scad,{weekday:"long",day:"numeric",month:"long",year:"numeric"}),A.ora?"alle "+A.ora:"",A.luogo||""].filter(Boolean).join(" · ")}]};}
  if(k==="condo"){if(!cnHas())return {a:"condo",c:"condo",d:{},f:[]};const r=cnProssima();ttMostra.cnBig=1;
    if(!r)return {a:"condo",c:"condo",d:{},f:[{v:"✓",l:"tutte le rate caricate risultano pagate"}]};const g=cnGiorni(r.d);
    return {a:"condo",c:"condo",d:{},f:[{v:g>0?String(g):g===0?"oggi":String(-g),l:g>0?ttG(g,"giorno alla prossima rata","giorni alla prossima rata"):g===0?"scade una rata":ttG(-g,"giorno di ritardo di una rata","giorni di ritardo di una rata"),w:g<0},
      {v:euro(r.i),l:r.n+" · "+fmt(r.d,{day:"numeric",month:"short",year:"numeric"})}]};}
  if(k==="tl"){const V=TL().voci,c=V.filter(v=>v.st==="corso").length,w=V.filter(v=>v.st==="voglio").length;
    return {a:"tl",c:"tl",d:{},f:[{v:String(c),l:"in corso"},{v:String(w),l:"che vorrei fare"}]};}
  if(k==="st"){const d=HZ_D.st(),N=stData();if(!N.updated)return {a:"st",c:"st",d,f:[{v:"—",l:"in attesa della prima edizione"}]};ttMostra.stEd=1;
    const L=stLette(),tutte=stAll(),n=tutte.filter(z=>!L[z.id]).length,u=new Date(N.updated),ud=iso(u);ttMostra.stN=1;
    return {a:"st",c:"st",d,f:[{v:String(n),l:(n===1?"notizia":"notizie")+" da leggere su "+tutte.length},
      {v:u.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"}),l:(N.edizione==="pomeriggio"?"edizione del pomeriggio":N.edizione==="sera"?"edizione della sera":"edizione del mattino")+(ud===t?"":" di "+fmt(ud,{weekday:"long",day:"numeric",month:"short"}))}]};}
  if(k==="arch"){const n=(arAuto()?1:0)+(arLic()?1:0);return {a:"arch",c:"set",d:{},f:[{v:String(n),l:ttG(n,"sezione conclusa","sezioni concluse")}]};}
  if(k==="set"){const aa=typeof window.pnAa==="function"?window.pnAa():0,L=window.__pnLock,on=!!(L&&L.cfg&&(L.cfg()||{}).on);
    return {a:"set",c:"set",d:{},f:[{v:["normale","grande","molto grande"][aa]||"normale",l:"grandezza del testo"},{v:on?"attivo":"spento",l:"blocco con Face ID"}]};}
  if(k==="bene"){const b=beneMini(),d=HZ_D.tc();return {a:"tc",c:"ben",d,f:[{v:String(b.tc),l:ttG(b.tc,"sessione di Tai Chi questa settimana","sessioni di Tai Chi questa settimana")},{v:b.m!=null?String(b.m).replace(".",",")+"/5":"—",l:"umore medio degli ultimi 7 giorni"}]};}
  if(k==="altro")return {a:"altro",c:"set",d:{},f:[]};
  return null;}

/* ---------- la testata (HTML) ---------- */
function ttHead(k){ttMostra={};const S=ttSpec(k);if(!S)return "";
  const art=(HZ_ART[S.a]||TT_ART[S.a])(S.d||{}),key=k+"|"+S.a,anim=key!==ttUlt&&!hzRid()&&!(typeof hzVtOn!=="undefined"&&hzVtOn);ttUlt=key;
  const ov=S.ov!=null?`<i class="hz-day">${S.ov}</i>`:"";
  const f=(S.f||[]).filter(x=>x&&x.v!=null&&x.v!=="").map(x=>`<div class="tt-n${x.w?" w":""}"><b>${esc(String(x.v))}</b><span>${esc(x.l||"")}</span></div>`).join("");
  const aa=hzTry(()=>+localStorage.getItem("pn-aa")||0,0);  /* «Grande» e «Molto grande»: la testata si compatta (lo zoom non cambia le regole @media) */
  return `<header class="tt${anim?" tt-anim":""}${f?"":" tt-nof"}${aa>0?" tt-aa"+aa:""}" data-tt="${k}" style="${hzCol(S.c)}"><span class="tt-art hz-art"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${art}</svg>${ov}</span>`+
    `<div class="tt-tx"><h1>${esc(S.na||TT_NOMI[k]||"")}</h1></div>${f?`<div class="tt-f">${f}</div>`:""}</header>`;}
/* la testata prende il posto del titolo della sezione; il titolo di prima, se diceva altro (per esempio il mese nel Calendario), resta come sottotitolo */
function ttMetti(m,html){const h=m.querySelector("h1");if(!h)return false;
  const w=document.createElement("div");w.innerHTML=html;const hd=w.firstElementChild;if(!hd)return false;
  const vecchio=(h.textContent||"").replace(/^[^\p{L}\p{N}]+/u,"").trim(),nome=(hd.querySelector("h1")||{}).textContent||"";
  if(vecchio&&vecchio.toLowerCase()!==nome.toLowerCase()){const p=document.createElement("p");p.className="tt-sub";p.textContent=vecchio;hd.querySelector(".tt-tx").appendChild(p);}
  const top=h.parentElement===m?h:h.closest("main > *");
  if(top===h)h.replaceWith(hd);else{top.before(hd);h.remove();top.classList.add("tt-via");}
  /* la testata sta subito sotto le linguette del gruppo (in Imparare prima della «prossima cosa da studiare») */
  const g=m.querySelector(":scope > .grp");if(g&&g.nextElementSibling!==hd&&(g.compareDocumentPosition(hd)&Node.DOCUMENT_POSITION_FOLLOWING))g.after(hd);
  /* la riga che spiega la sezione entra nella testata, sotto il titolo: meno spazio in alto, stesso testo */
  let p=hd.nextElementSibling;for(let i=0;p&&i<2&&!(p.tagName==="P"&&p.classList.contains("sub"));i++)p=p.nextElementSibling;
  if(p&&p.tagName==="P"&&p.classList.contains("sub")){p.classList.remove("sub");p.classList.add("tt-d");hd.querySelector(".tt-tx").appendChild(p);}
  return true;}
