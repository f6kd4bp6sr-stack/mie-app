/* ---------- 🎖️ PENSIONE: il passaggio dal servizio alla pensione ----------
   Adempimenti con scadenze (compaiono nel Calendario e nel file per il Calendario dell'iPad), leve ancora attivabili,
   cifre stimate con il confronto con gli importi reali, cronologia degli incassi, cassa mese per mese fino al TFS,
   documenti allegati (PDF). Tutto resta su questo dispositivo (pn-v1 → «pens»; file nel database, chiavi «pf-…»):
   il codice pubblico non contiene nessun dato. I dati si caricano da un file privato «scheda pensione» (.json).
   Solo fatti e numeri dei documenti: nessun consiglio.
   📰 Novità su contratto e pensione per il personale della Guardia di Finanza: file pubblico «news-pensione.json»
   (aggiornato ogni notte da un'attività programmata, solo notizie generali con fonte e data, con l'elenco delle fonti controllate), collegato qui sull'iPad
   alle tue leve, cifre e adempimenti («Cosa cambia per te»), con i parametri ancora attesi che servono al ricalcolo. */
const PV=[["news","Novità"],["adem","Adempimenti"],["leve","Leve"],["cifre","Cifre"],["ced","Cedolino"],["cassa","Cassa"],["cont","Contatti e testi"],["doc","Documenti"]];
let pensV=(()=>{try{const v=sessionStorage.getItem("pn-pensv");return PV.some(x=>x[0]===v)?v:"adem";}catch(e){return "adem";}})(), pensEd=null;
const LV_ST={da:["Da fare","soon"],corso:["In corso","fam"],fatta:["Fatta","ok"],no:["Non serve",""]};
function PENS(){if(!P.pens||typeof P.pens!=="object")P.pens={};const p=P.pens;["adem","leve","cifre","incassi","files","cedolini","contatti","testi","tappe","newsSeen","ipotesi","docAttesi","uscite","mov"].forEach(k=>{if(!Array.isArray(p[k]))p[k]=[];});
  ["dati","cassa","calc","io","ricalc","esito"].forEach(k=>{if(!p[k]||typeof p[k]!=="object")p[k]={};});
  if(!p.cassa.v2){const C=p.cassa,d0=today().slice(0,7)+"-01";p.uscite.forEach(u=>p.mov.push({id:u.id||uid(),tipo:"u",t:u.t||"uscita",imp:+u.imp||0,freq:"una",da:u.ym+"-15",a:"",cal:1}));p.uscite=[];
    if(+C.spese)p.mov.push({id:uid(),tipo:"u",t:"Spese di casa",imp:+C.spese,freq:"m",da:d0,a:"",cal:0});if(+C.altre)p.mov.push({id:uid(),tipo:"e",t:"Altre entrate",imp:+C.altre,freq:"m",da:d0,a:"",cal:0});C.v2=1;}
  return p;}
const pensHas=()=>!!(P.pens&&((P.pens.adem||[]).length||(P.pens.leve||[]).length||(P.pens.cifre||[]).length));
const eur0=n=>n==null||n===""?"—":(Math.round(+n)).toLocaleString("it-IT")+" €";
const rng=(a,b)=>a!=null&&b!=null&&+a!==+b?eur0(a).replace(" €","")+" – "+eur0(b):eur0(a!=null?a:b);
/* scadenze aperte: per il Calendario, il riepilogo di oggi e il numero sulla scheda */
function pensOpen(){return PENS().adem.filter(a=>!a.fatto&&a.d).concat(PENS().leve.filter(l=>(l.stato==="da"||l.stato==="corso")&&l.d).map(l=>({id:"lv-"+l.id,d:l.d,t:"Leva "+l.n+": "+l.t,leva:1}))).sort((a,b)=>a.d<b.d?-1:1);}
function pensOn(s){return P.pens?pensOpen().filter(a=>a.d===s):[];}
const pensLate=()=>P.pens?pensOpen().filter(a=>a.d<today()).length:0;
/* ultimo giorno di presenza in ufficio secondo le Licenze */
/* 8/12/2026: l'ultimo giorno di servizio è sempre «in servizio» (in Licenze non può avere assenze). Se subito prima c'è un blocco di assenze
   (licenza in coda) l'ultimo giorno in ufficio è l'ultima presenza prima di quel blocco; altrimenti è l'ultimo giorno di servizio stesso. */
function lastPresence(){const S=licS();if(!S)return null;let p=null,coda=false;
  for(let s=add(S.end,-1);s>=(S.start||today());s=add(s,-1)){const d=licDay(S,s);if(d.k!=="LAV")continue;if(d.c==="P"){p=s;break;}coda=true;}
  if(coda)return p;return licDay(S,S.end).k==="LAV"?S.end:p;}
/* «licenza in coda»: solo se tra l'ultimo giorno in ufficio e l'ultimo giorno di servizio ci sono davvero giorni lavorativi di assenza */
function licInCoda(lp){const S=licS();if(!S||!lp)return false;for(let s=add(lp,1);s<S.end;s=add(s,1)){const d=licDay(S,s);if(d.k==="LAV"&&d.c!=="P")return true;}return false;}

function vPens(){
  const p=PENS(),t=today(),D=p.dati,cess=D.cess||(licS()||{}).end;
  let o=`<h1>🎖️ Pensione</h1>`;
  if(pensHas()&&window.innerWidth>=640)o=`<div class="pn-h"><h1>🎖️ Pensione</h1>${pensTlLine()}</div>`;
  if(!pensHas())return o+`<p class="sub">Il passaggio dal servizio alla pensione: adempimenti, leve, cifre, incassi e cassa fino al TFS (trattamento di fine servizio).</p>`+skCard()+pensImport(true);
  const op=pensOpen(),late=op.filter(a=>a.d<t),next=op.filter(a=>a.d>=t).slice(0,1)[0],lp=lastPresence();
  o+=`<p class="sub">${esc(p.src||"Dati della scheda pensione")}${p.rev?" · scheda rev. "+esc(String(p.rev))+(p.revAt?" "+art("del",p.revAt.slice(0,10))+fmt(p.revAt.slice(0,10),{day:"numeric",month:"long"}):""):""}${p.at?" · caricati "+art("il",iso(new Date(p.at)))+fmt(iso(new Date(p.at)),{day:"numeric",month:"long",year:"numeric"}):""}</p>
  <div class="pn-top"><div class="kpi">${cess&&!(typeof ttHa==="function"&&ttHa("cess"))?`<div><b>${Math.max(0,diff(t,cess))}</b><span>giorni al congedo (ultimo giorno di servizio: ${fmt(cess,{day:"numeric",month:"short",year:"numeric"})})</span></div>`:""}
    ${lp?`<div><b>${fmt(lp,{day:"numeric",month:"short"})}</b><span>ultimo giorno in ufficio (ultima presenza, dalle Licenze)</span></div>`:""}
    <div><b style="${late.length?"color:var(--scad)":""}">${late.length||op.length}</b><span>${late.length?"scadenze passate da guardare":"adempimenti e leve aperti"}</span></div>
    ${next?`<div><b>${fmt(next.d,{day:"numeric",month:"short"})}</b><span>prossima: ${esc(next.t.slice(0,60))}</span></div>`:""}</div>${window.innerWidth<640?pensTimeline2():""}</div>`;
  /* 3/11/2026: la linea del tempo sta accanto ai numeri; il riquadro dei promemoria per il Calendario non c'è più qui (resta nel Calendario) */
  if(D.rientro){const S=licS();if(S&&S.start&&S.start!==D.rientro)o+=`<div class="warnbox" style="margin:0 0 12px">In Licenze il rientro è ${art("il",S.start)}${fmt(S.start,{day:"numeric",month:"long"})}, nella scheda ${art("il",D.rientro)}${fmt(D.rientro,{day:"numeric",month:"long"})}: controlla quale è giusto in <a href="licenze.html">Licenze</a>.</div>`;}
  o+=`<div class="seg" role="tablist" style="margin:0 0 14px;width:max-content;max-width:100%">${PV.map(([k,n])=>`<button role="tab" data-pv="${k}" class="${pensV===k?"on":""}" aria-selected="${pensV===k}">${n}${k==="adem"&&late.length?`<span class="n">${late.length}</span>`:""}${k==="news"&&newsNew()?`<span class="n">${newsNew()}</span>`:""}</button>`).join("")}</div>`;
  return o+({news:pensNews,adem:pensAdem,leve:pensLeve,cifre:pensCifre,ced:pensCed,cassa:pensCassa,cont:pensCont,doc:pensDoc}[pensV]||pensAdem)();
}
/* ---- adempimenti ---- */
function pensAdem(){
  const p=PENS(),t=today(),L=p.adem.slice().sort((a,b)=>((a.d||"9")<(b.d||"9")?-1:(a.d||"9")>(b.d||"9")?1:0)),open=L.filter(a=>!a.fatto&&a.fase!=="dopo"),dopo=L.filter(a=>!a.fatto&&a.fase==="dopo"),done=L.filter(a=>a.fatto);
  const row=a=>{const st=a.fatto?"ok":!a.d?"":a.d<t?"warn":diff(t,a.d)<=14?"soon":"";
    return `<div class="row"><button class="chk${a.fatto?" done":""}" data-pa2="${a.id}" aria-label="${a.fatto?"Riapri":"Segna fatto"}">✓</button><div class="grow${a.fatto?" lbl":""}"><b>${esc(a.t)}</b>${a.det?`<small>${esc(a.det)}</small>`:""}${a.nota?`<small>📝 ${esc(a.nota)}</small>`:""}</div>
      <span class="pill ${st}">${a.d?fmt(a.d,{day:"numeric",month:"short",year:"2-digit"}):esc(a.quando||"senza data")}</span><button class="btn sm" data-pae="${a.id}" aria-label="Modifica">✏️</button></div>
      ${pensEd===a.id?`<div class="form addf"><label>Data<input type="date" data-paf="d" value="${esc(a.d||"")}"></label><label class="wide">Nota (protocollo, risposta, ufficio…)<input data-paf="nota" maxlength="200" value="${esc(a.nota||"")}"></label><div class="btns wide"><button class="btn sm" data-pae="">Chiudi</button><button class="btn sm danger" data-pax="${a.id}">Togli</button></div></div>`:""}`;};
  let o=pensEsito()+`<div class="card k-pens"><h3>🎖️ Fino al congedo</h3>${open.length?open.map(row).join(""):'<p class="empty">Tutto fatto. 👍</p>'}
    <div class="btns"><input id="paT" maxlength="140" placeholder="Aggiungi un adempimento" class="pin"><input id="paD" type="date" class="pin" style="flex:0 1 170px;min-width:150px"><button class="btn sm" data-pa3="add">Aggiungi</button></div></div>`;
  if(dopo.length)o+=`<h2>🧭 Dopo il congedo</h2><div class="card k-pens">${dopo.map(row).join("")}</div>`;
  if(done.length)o+=`<details class="more"><summary>Fatti (${done.length})</summary><div class="card k-pens">${done.map(row).join("")}</div></details>`;
  return o+`<p class="lbl">Gli adempimenti con una data compaiono nel Calendario e nel file dei promemoria per il Calendario dell’iPad.</p>`;
}
/* ---- leve ---- */
function pensLeve(){
  const p=PENS(),L=p.leve.slice().sort((a,b)=>{const r=s=>s==="fatta"||s==="no"?1:0;return r(a.stato)-r(b.stato)||((a.d||"9")<(b.d||"9")?-1:1);});
  const aperte=L.filter(l=>l.stato!=="fatta"&&l.stato!=="no").length;
  return `<div class="card k-pens"><h3>🎚️ Le leve <span class="lbl" style="font-weight:400">${aperte} da fare o in corso su ${L.length}</span></h3>${L.map(l=>{const st=LV_ST[l.stato]||LV_ST.da;return `<div class="fx"><div class="row" style="border:0;padding:0"><span class="pill pens">${esc(String(l.n))}</span><div class="grow"><b>${esc(l.t)}</b><small>💶 ${esc(l.val||"—")} · ⏱️ ${esc(l.term||"—")}${l.d?" ("+fmt(l.d,{day:"numeric",month:"short",year:"numeric"})+")":""}</small>${l.nota?`<small>📝 ${esc(l.nota)}</small>`:""}</div>
      <select data-lvs="${l.id}" aria-label="Stato" class="pin" style="flex:0 0 auto;min-width:0">${Object.entries(LV_ST).map(([k,v])=>`<option value="${k}"${l.stato===k?" selected":""}>${v[0]}</option>`).join("")}</select><button class="btn sm" data-lve="${pensEd===l.id?"":l.id}" aria-label="Nota">📝</button></div>
      ${pensEd===l.id?`<div class="form" style="margin-top:6px"><label class="wide">Nota<input data-lvn="${l.id}" maxlength="240" value="${esc(l.nota||"")}" placeholder="a chi l’hai chiesto, risposta, numero di protocollo…"></label></div>`:""}</div>`;}).join("")||'<p class="empty">Nessuna leva.</p>'}</div>
    <p class="lbl">Valori e termini sono quelli della scheda: verificali con il patronato, l’Amministrazione o un legale prima di decidere.</p>`;
}
/* ---- cifre e incassi ---- */
function pensCifre(){
  const p=PENS(),t=today();
  let o=pensIpotesi()+pensRicalc()+`<div class="card k-pens"><h3>📊 Le cifre stimate e quelle reali</h3>${p.cifre.map(c=>{const r=c.reale!=null&&c.reale!==""?+c.reale:null,lo=c.min!=null?+c.min:c.val,hi=c.max!=null?+c.max:c.val;
    const fuori=r!=null&&lo!=null&&(r<lo*0.98||r>hi*1.02);
    return `<div class="row"><div class="grow"><b>${esc(c.t)}</b><small>stima: ${c.min!=null||c.max!=null?rng(c.min,c.max):eur0(c.val)}${c.centr!=null?" · valore centrale "+eur0(c.centr):""}${c.nota?" · "+esc(c.nota):""}</small>${r!=null?`<small style="color:var(${fuori?"--scad":"--ok"});font-weight:700">${fuori?"⚠️ fuori dalla forbice stimata":"✓ dentro la forbice"}: reale ${eur0(r)}</small>`:""}</div>
      <input data-cfr="${c.id}" inputmode="decimal" placeholder="reale €" value="${r!=null?esc(String(r).replace(".",",")):""}" class="pin" style="flex:0 0 110px;min-width:0" aria-label="Importo reale"></div>`;}).join("")||'<p class="empty">Nessuna cifra.</p>'}
    <p class="lbl">Quando arriva un importo vero (provvedimento INPS, prospetto del Fondo, liquidazione), scrivilo a destra: l’app lo confronta con la stima.</p></div>`;
  const I=p.incassi.slice().sort((a,b)=>(a.d||"9")<(b.d||"9")?-1:1);
  const tot=I.filter(x=>x.una).reduce((s,x)=>s+(+x.netto||0),0);
  o+=`<h2>🗓️ Gli incassi attesi</h2><div class="card k-pens">${I.map(x=>`<div class="row"><span class="pill ${x.ok?"ok":x.d&&x.d<t?"warn":"pens"}">${esc(x.quando||fmt(x.d,{month:"short",year:"numeric"}))}</span><div class="grow"><b>${esc(x.t)}</b><small>${[x.lordo?eur0(x.lordo)+" lordi":"",x.netto?"≈ "+eur0(x.netto)+" netti":"",x.nota?esc(x.nota):""].filter(Boolean).join(" · ")}</small></div>
      <button class="btn sm${x.ok?" ok":""}" data-inc="${x.id}">${x.ok?"✓ Arrivato":"Arrivato?"}</button></div>`).join("")||'<p class="empty">Nessun incasso.</p>'}
    ${tot?`<p class="lbl" style="margin:8px 0 0">Una tantum netti attesi in tutto: <b>≈ ${eur0(tot)}</b></p>`:""}</div>`;
  return o;
}
/* ---- cassa: dalla decorrenza della pensione al primo incasso del TFS ---- */
/* ---- 💶 Cassa: da oggi a due anni dopo la decorrenza, aggiornata passo passo ----
   Entrate automatiche: stipendi dal Cedolino (giorno 27), pensione dal Ricalcolo (giorno 1, tredicesima a dicembre in proporzione ai mesi),
   incassi della scheda nel loro mese (senza doppioni con il Cedolino). Movimenti miei in P.pens.mov (una volta o ricorrenti, anche nel Calendario).
   P.pens.cassa: ini {d,imp} punto di partenza, saldi {ym: saldo reale a fine mese}, spunte {chiave: {ok, imp}}, sposta {chiave: ym}, rit, pens. */
/* le date vengono dai dati sull'iPad (scheda e impostazioni), mai dal codice pubblico */
const decYM=()=>((((typeof PENS==="function"?PENS().dati:null)||{}).decor)||"").slice(0,7)||(()=>{const c=typeof cessAt==="function"?cessAt():"";return c?add(c,1).slice(0,7):"";})()||ymAdd(today().slice(0,7),1);  /* senza decorrenza: il mese del giorno dopo la cessazione (8/12/2026) */
const csFineYM=()=>ymAdd(decYM(),24),Y1=()=>+decYM().slice(0,4)+1;
const cessAt=()=>{try{const D=(PENS().dati||{});return D.cess||((typeof licS==="function"&&licS())||{}).end||"";}catch(e){return "";}};
const CS_FREQ={una:["una volta",0],m:["ogni mese",1],"2m":["ogni 2 mesi",2],"3m":["ogni 3 mesi",3],"6m":["ogni 6 mesi",6],a:["ogni anno",12]};
let csEd=null,csIt=null,csIniEd=false,csQ="";
const ymAdd=(ym,n)=>{let[y,m]=ym.split("-").map(Number);m+=n;y+=Math.floor((m-1)/12);m=((m-1)%12+12)%12+1;return y+"-"+String(m).padStart(2,"0");};
const ymDays=ym=>{const[y,m]=ym.split("-").map(Number);return new Date(y,m,0).getDate();};
const dayIn=(ym,d)=>ym+"-"+String(Math.max(1,Math.min(+d||1,ymDays(ym)))).padStart(2,"0");
const ymLab=(ym,long)=>parse(ym+"-01").toLocaleDateString("it-IT",long?{month:"long",year:"numeric"}:{month:"short",year:"2-digit"});
const has=v=>v!=null&&v!=="";
function movDates(x,from,to){if(!x||!x.da)return[];const st=CS_FREQ[x.freq]?CS_FREQ[x.freq][1]:0,end=x.a&&x.a<to?x.a:to,out=[];
  if(!st)return x.da>=from&&x.da<=end?[x.da]:[];
  for(let ym=x.da.slice(0,7),i=0;i<600;i++,ym=ymAdd(ym,st)){const d=dayIn(ym,x.da.slice(8,10));if(d>end)break;if(d>=from)out.push(d);}return out;}
function cassaPen(){const p=PENS(),C=p.cassa,rcN=p.calc&&p.calc.base25?rcState().netto:null,penRc=rcN?Math.round(rcN/13):null;
  return{pen:+(has(C.pens)?C.pens:(penRc||p.dati.pensNetta||0)),penRc,man:has(C.pens)};}
/* perequazione: ogni gennaio la pensione cresce con l'inflazione, a scaglioni (100% fino a 4 volte il minimo INPS, 90% fino a 5, 75% oltre).
   20/12/2026: l'adeguamento di un gennaio si calcola sull'inflazione MEDIA dell'anno prima (indice provvisorio a novembre, conguaglio l'anno dopo),
   non sul dato di un mese. Fatto: dal 1° gennaio 2027 l'indice provvisorio è 3,2% (decreto interministeriale del 13 novembre 2026, Gazzetta Ufficiale;
   notizie del 25–27/11/2026). Per i gennaio dopo il 2027 il dato non esiste ancora: si usa un'IPOTESI (stesso 3,2%, modificabile).
   Non verificato: se il primo adeguamento di chi va in pensione in corso d'anno spetta per intero o in proporzione ai mesi; l'app lo calcola per intero (stima). */
const PEREQ={anno:2027,pct:3.2};
function cassaPerq(){const C=PENS().cassa,mn=has(C.minimo)?+C.minimo:611.85,inf=has(C.perq)?+C.perq:PEREQ.pct;
  const p=PENS(),rc=p.calc&&p.calc.base25?rcState():null,{pen}=cassaPen(),L=rc&&rc.lordo?rc.lordo/13:pen/0.74,m4=4*mn,m5=5*mn;
  const quota=L>0?(Math.min(L,m4)+Math.max(0,Math.min(L,m5)-m4)*0.9+Math.max(0,L-m5)*0.75)/L:1,base=L*quota*0.64,lordoUp=L*inf/100*quota,nettoUp=lordoUp*0.64;
  /* tasso di un gennaio: il 2027 è quello ufficiale (vale per chi è già in pensione), dopo è l'ipotesi */
  const rate=a=>a===PEREQ.anno?PEREQ.pct:inf;
  return{inf,quota,lordo:L,lordoUp,nettoUp,mn,base,rate,uff:!has(C.perq)};}
function cassaCalc(){const p=PENS(),C=p.cassa,D=p.dati,t=today(),T=t.slice(0,7),ini=C.ini&&C.ini.d&&has(C.ini.imp)?C.ini:null,start=ini?ini.d.slice(0,7):T;
  const SP=C.spunte||{},MV=C.sposta||{},SA=C.saldi||{},{pen}=cassaPen(),rit=+(C.rit||0),dec=decYM(),items=[];
  const put=(k,d,tipo,t,exp,x)=>{if(MV[k])d=dayIn(MV[k],d.slice(8,10));const s=SP[k]||{};
    items.push(Object.assign({k,d,ym:d.slice(0,7),tipo,t,exp,imp:has(s.imp)?+s.imp:exp,real:has(s.imp),ok:!!s.ok,moved:!!MV[k]},x||{}));return items[items.length-1];};
  /* niente doppioni: se c'è già uno stipendio tuo ricorrente in quel mese (per esempio il 23), lo stipendio del Cedolino non si aggiunge (arretrati e tredicesima restano) */
  /* doppioni (3/11/2026): ogni voce del Cedolino ha un tipo (stipendio, tredicesima, arretrati); se nello stesso mese c'è già una tua entrata
     dello stesso tipo (anche con un altro nome: un'entrata «ogni mese» con importo simile allo stipendio conta come stipendio), la voce del
     Cedolino non si aggiunge. Le tue entrate «stipendio» si fermano da sole quando parte la pensione. */
  const cat=t=>/tredic/i.test(t||"")?"13":/arretr/i.test(t||"")&&!/stipend/i.test(t||"")?"arr":/stipend|cedolin|busta paga|\bpaga\b/i.test(t||"")?"stip":"";
  const cedStip=p.cedolini.filter(c=>cat(c.t)==="stip").map(c=>+c.netto||0).filter(v=>v>0),stipRef=cedStip.length?cedStip.sort((a,b)=>a-b)[Math.floor(cedStip.length/2)]:0;
  const movCat=x=>{if(x.tipo!=="e"||x.inv)return "";const k=cat(x.t);if(k)return k;return x.freq==="m"&&stipRef&&+x.imp>0&&Math.abs(+x.imp-stipRef)<=0.25*stipRef?"stip":"";};
  const ownIn=(ym,k)=>p.mov.filter(x=>movCat(x)===k&&movDates(x,ym+"-01",ym+"-31").length);
  const stipMov=p.mov.filter(x=>movCat(x)==="stip"),stipAmt=c=>{const x=stipMov.find(x=>movDates(x,c.ym+"-01",c.ym+"-31").length);return x?+x.imp||0:null;};
  const dupSkip=[];
  p.cedolini.forEach(c=>{if(!c.ym)return;
    const ck=cat(c.t);if((ck==="13"||ck==="arr")&&ownIn(c.ym,ck).length){dupSkip.push({ym:c.ym,t:c.t,why:"c’è già la tua entrata «"+ownIn(c.ym,ck)[0].t+"»"});return;}
    if(ck==="stip"){const sa=stipAmt(c);if(sa!=null){if(!/arretr/i.test(c.t||""))dupSkip.push({ym:c.ym,t:c.t,why:"c’è già il tuo stipendio del mese"});
      /* lo stipendio c'è già (il tuo, per esempio il 23): del Cedolino resta solo la parte in più degli arretrati */
      if(!/arretr/i.test(c.t||""))return;const extra=Math.round((has(c.ric)?+c.ric:+c.netto||0)-sa);if(extra<=0)return;
      const ia=put("ced:"+c.id,c.ym+"-27","e","Arretrati (dal Cedolino, oltre lo stipendio)",extra,{src:"Cedolino"});if(has(c.ric)){ia.ok=true;}return;}}
    const it=put("ced:"+c.id,c.ym+"-27","e",c.t,+c.netto||0,{src:"Cedolino",ced:c.id});if(has(c.ric)){it.imp=+c.ric;it.real=true;it.ok=true;}});
  const PQ=pen?cassaPerq():null,penY=y=>{let v=pen,f=1;for(let a=+dec.slice(0,4)+1;a<=y;a++){const r=PQ?PQ.rate(a):0;v+=PQ?PQ.base*r/100*f:0;f*=1+r/100;}return Math.round(v);};
  for(let ym=dec,i=0;ym<=csFineYM()&&pen;ym=ymAdd(ym,1),i++){if(i<rit)continue;const py=penY(+ym.slice(0,4)),up=py>pen&&ym.slice(5)==="01";
    put("pen:"+ym,dayIn(ym,1),"e",i===rit&&rit?"Pensione + "+rit+" "+(rit===1?"mese":"mesi")+" arretrati":"Pensione"+(up?(+ym.slice(0,4)===PEREQ.anno?" (adeguata all’inflazione: indice ufficiale provvisorio)":" (adeguata all’inflazione: ipotesi)"):""),i===rit?pen*(rit+1):py,{src:"Ricalcolo"+(py>pen?" + perequazione":"")});
    if(ym.slice(5)==="12"&&ownIn(ym,"13").length)dupSkip.push({ym,t:"Tredicesima della pensione",why:"c’è già la tua entrata «"+ownIn(ym,"13")[0].t+"»"});
    else if(ym.slice(5)==="12"){const mesi=Math.min(12,12-(+dec.slice(0,4)===+ym.slice(0,4)?+dec.slice(5)-1:0));put("pen13:"+ym,dayIn(ym,1),"e","Tredicesima della pensione"+(mesi<12?" ("+mesi+"/12)":""),Math.round(py*mesi/12),{src:"Ricalcolo"});}}
  /* tasse da mettere in conto: dichiarazione dei redditi e addizionali trattenute sulla pensione (stime tue) */
  const TX=C.tax||{};if(has(TX.dich)&&+TX.dich)put("tax:dich",(TX.dichM||(Y1()+"-08"))+"-20",+TX.dich>0?"e":"u",+TX.dich>0?"Rimborso dalla dichiarazione dei redditi":"Saldo da pagare della dichiarazione dei redditi",Math.abs(+TX.dich),{src:"Tasse (stima)"});
  if(has(TX.add)&&+TX.add)for(let ym=TX.addDa||(Y1()+"-01");ym<=(TX.addA||(Y1()+"-11"))&&ym<=csFineYM();ym=ymAdd(ym,1))put("tax:add:"+ym,ym+"-01","u","Addizionali trattenute sulla pensione",+TX.add,{src:"Tasse (stima)"});
  const kw=s=>String(s||"").split(/\s/)[0].toLowerCase();
  p.incassi.forEach(x=>{if(!x.d)return;if(!x.una&&(/pension|cedolino/i.test(x.t)||p.cedolini.some(c=>kw(c.t)===kw(x.t))))return;
    const ri=x.una&&!x.ok&&+(C.ritInc||0)?+C.ritInc:0,dd=ri?dayIn(ymAdd(x.d.slice(0,7),ri),x.d.slice(8,10)):x.d;
    const it=put("inc:"+x.id,dd,"e",x.t,+x.netto||0,{src:"Scheda"+(ri?" · in ritardo di "+ri+" "+(ri===1?"mese":"mesi"):""),inc:x.id,nd:!x.netto,d0:x.d});if(x.ok)it.ok=true;});
  /* se in un mese ci sono due tuoi stipendi (per esempio due importi quasi uguali), vale solo quello impostato più di recente */
  const stipOf={},stipPick=ym=>{if(!(ym in stipOf)){const c=stipMov.filter(m=>movDates(m,ym+"-01",ym+"-31").length);stipOf[ym]=c.length>1?c.slice().sort((a,b)=>(a.da||"")<(b.da||"")?1:(a.da||"")>(b.da||"")?-1:p.mov.indexOf(b)-p.mov.indexOf(a))[0].id:null;}return stipOf[ym];};
  p.mov.forEach(x=>{const st=movCat(x)==="stip"&&x.freq!=="una"&&pen;movDates(x,start+"-01",csFineYM()+"-31").forEach(d=>{if(movCat(x)==="stip"){const k=stipPick(d.slice(0,7));if(k&&k!==x.id)return;}if(st&&d.slice(0,7)>=dec){if(!dupSkip.some(z=>z.stop===x.id))dupSkip.push({ym:dec,t:x.t,stop:x.id,why:"da qui c’è la pensione: lo stipendio si ferma"});return;}put("mov:"+x.id+":"+d,d,x.tipo,x.t,+x.imp||0,{mov:x.id,freq:x.freq,src:x.inv?"🌱 Investimenti":undefined});});});
  /* controllo finale: se in un mese restano due stipendi o due tredicesime, lo segnalo */
  items.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  /* saldi veri: partenza, fine mese (saldi) e a una data qualsiasi (punti); da ognuno il conto riparte */
  const eom=ym=>ym+"-"+String(ymDays(ym)).padStart(2,"0"),cps=[];
  if(ini)cps.push({ev:"c",cp:"ini",d:ini.d,imp:+ini.imp});
  Object.keys(SA).forEach(ym=>{if(has(SA[ym])&&(!ini||eom(ym)>ini.d))cps.push({ev:"c",cp:"m",ym,d:eom(ym),imp:+SA[ym]});});
  (C.punti||[]).forEach(x=>{if(x.d&&has(x.imp)&&(!ini||x.d>ini.d))cps.push({ev:"c",cp:"p",id:x.id,d:x.d,imp:+x.imp});});
  const EV=items.filter(i=>!ini||i.d>ini.d).map(i=>Object.assign(i,{ev:"i"})).concat(cps).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.cp==="ini"?-1:b.cp==="ini"?1:(a.ev==="c")-(b.ev==="c")));
  let bal=ini?+ini.imp:0;EV.forEach(x=>{if(x.ev==="i")bal+=x.tipo==="e"?x.imp:-x.imp;else{x.diff=x.cp==="ini"?null:x.imp-bal;bal=x.imp;}x.bal=bal;});
  const balAt=d=>{if(ini&&d<ini.d)return null;let r=ini?+ini.imp:0;for(const x of EV){if(x.d>d)break;r=x.bal;}return r;};
  const rows=[];let min=Infinity,minM="";
  for(let ym=start;ym<=csFineYM();ym=ymAdd(ym,1)){const E=EV.filter(x=>x.d.slice(0,7)===ym),L=E.filter(x=>x.ev==="i"),open=ym===start?(ini?+ini.imp:0):balAt(eom(ymAdd(ym,-1)));
    const e=L.filter(i=>i.tipo==="e").reduce((a,i)=>a+i.imp,0),u=L.filter(i=>i.tipo==="u").reduce((a,i)=>a+i.imp,0),fin=balAt(eom(ym)),real=has(SA[ym])?+SA[ym]:null;
    rows.push({ym,E,L,open,e,u,fin,prev:fin,real,veri:E.filter(x=>x.ev==="c"&&x.cp!=="ini").length});if(ym>=T&&fin<min){min=fin;minM=ym;}}
  const oggi=balAt(t);
  /* 8/12/2026: punto più basso sul saldo di fine giornata, da oggi in poi (non solo a fine mese); il saldo di oggi conta dal giorno in cui si è formato.
     negFrom/negTo: primo periodo sotto zero (negTo vuoto = fino alla fine) */
  let minD="",negFrom="",negTo="",negOpen=false;
  {const pts=[];if(oggi!=null){let d0=t;for(const x of EV){if(x.d>t)break;d0=x.d;}pts.push({d:d0,v:oggi});}
   for(let i=0;i<EV.length;i++){const x=EV[i];if(x.d<=t||x.d>eom(csFineYM()))continue;if(EV[i+1]&&EV[i+1].d===x.d)continue;pts.push({d:x.d,v:x.bal});}
   let m2=Infinity;pts.forEach(q=>{if(q.v<m2){m2=q.v;minD=q.d;}});if(m2<Infinity){min=m2;minM=minD.slice(0,7);}
   for(const q of pts){if(!negOpen&&q.v<0){negOpen=true;negFrom=q.d;}else if(negOpen&&q.v>=0){negTo=q.d;break;}}if(!negOpen)negFrom="";}
  return{ini,start,T,t,rows,items,min,minM,minD,negFrom,negTo,movCat,oggi,balAt,fine:rows.length?rows[rows.length-1]:null,dupSkip};}
/* 20/12/2026: il punto più basso è il saldo di oggi se la data è passata (o è oggi): non è una previsione; se è futura resta «punto più basso previsto» (dt = come scrivere la data) */
const csMinTxt=(K,dt)=>K.minD&&K.minD<=K.t?"saldo di oggi (è il più basso da qui in avanti)":"punto più basso previsto"+(K.minD&&dt?" ("+dt(K.minD)+")":"");
/* riquadro della Cassa che si apre e si chiude: titolo a sinistra, totali a destra (stato ricordato fra un disegno e l'altro) */
function csBox(k,title,right,open,body){return `<details class="card k-pens csm csb" data-k="cb-${k}"${open?" open":""}><summary><span class="csm-h"><b class="csb-t">${title}</b></span><span class="csm-v">${right||""}</span></summary>${body}</details>`;}
function pensCassa(){const p=PENS(),C=p.cassa,D=p.dati,K=cassaCalc(),{pen,penRc,man}=cassaPen(),rit=+(C.rit||0),T=K.T;
  const c=v=>`<span class="amt ${v<0?"u":""}">${eur0(v)}</span>`;
  let o="";
  const mn=ym=>new Date(ym+"-15T12:00").toLocaleDateString("it-IT",{month:"long",year:"numeric"});
  if(!K.ini||csIniEd)o+=`<div class="card k-pens"><h3>💶 Da dove parti</h3><p class="lbl" style="margin-top:0">Scrivi quanto hai sul conto (o sui conti, insieme) in una data: da lì l’app conta entrate e uscite fino a giugno 2029.</p>
    <div class="form"><label>Soldi disponibili €<input id="csIniI" inputmode="decimal" value="${K.ini?esc(String(K.ini.imp).replace(".",",")):""}" placeholder="0"></label><label>Al giorno<input id="csIniD" type="date" value="${esc(K.ini?K.ini.d:K.t)}"></label></div>
    <div class="btns"><button class="btn sm pri" data-csx="ini">Parti da qui</button>${K.ini?`<button class="btn sm" data-csx="inino">Annulla</button>`:""}</div></div>`;
  else{const r0=K.rows.find(r=>r.ym===T),last=K.fine,neg=K.min<0;
    o+=csBox("oggi","💶 La tua cassa oggi",K.oggi!=null?`<span class="lbl">oggi</span><b>${c(Math.round(K.oggi))}</b>`:"",true,`<div class="kpi" style="margin-top:10px">
      ${K.oggi!=null?`<div><b>${c(Math.round(K.oggi))}</b><span>dovresti avere oggi</span></div>`:""}${r0?`<div><b>${c(Math.round(r0.fin))}</b><span>a fine ${ymLab(T,1)}${r0.real!=null?" (saldo vero)":""}</span></div>`:""}
      <div><b>${c(Math.round(K.min))}</b><span>${csMinTxt(K,d=>fmt(d,{day:"numeric",month:"short",year:"numeric"}))}</span></div>${last?`<div><b>${c(Math.round(last.fin))}</b><span>a fine ${ymLab(last.ym,1)}</span></div>`:""}</div>
      ${neg?`<p class="lbl" style="color:var(--scad);margin:8px 0 0">⚠️ Il saldo previsto va sotto zero: la prima volta ${(()=>{const f=d=>fmt(d,{day:"numeric",month:"long",year:"numeric"}),u=K.negTo?add(K.negTo,-1):"";return !u?art("dal",K.negFrom)+f(K.negFrom):u===K.negFrom?art("il",u)+f(u):art("dal",K.negFrom)+f(K.negFrom)+" "+art("al",u)+f(u);})()}. Il punto più basso è ${eur0(K.min)} ${K.minD<=K.t?"oggi":""+art("il",K.minD)+fmt(K.minD,{day:"numeric",month:"long",year:"numeric"})}.</p>`:""}
      <div class="btns cs-add"><span class="lbl">🔎 Saldo previsto al</span><input type="date" id="csQ" class="pin" value="${esc(csQ||"")}" min="${esc(K.ini.d)}" max="${csFineYM()}-30">${csQ?`<b>${(()=>{const v=K.balAt(csQ);return v==null?"—":c(Math.round(v));})()}</b>`:""}</div>
      <div class="btns"><button class="btn sm" data-csx="iniedit">Partenza: ${eur0(K.ini.imp)} ${art("al",K.ini.d)}${fmt(K.ini.d,{day:"numeric",month:"short",year:"numeric"})} · cambia</button></div>`);}
  if(K.ini)o+=cassaChart(K);
  /* movimenti miei */
  const M=p.mov.slice().sort((a,b)=>a.tipo===b.tipo?(a.da<b.da?-1:1):a.tipo==="e"?-1:1),ed=csEd&&csEd!=="new"?p.mov.find(x=>x.id===csEd):null,f=ed||{tipo:"u",freq:"m",da:K.t,cal:1};
  const mrow=x=>`<div class="row"><span class="pill ${x.tipo==="e"?"ok":""}">${x.tipo==="e"?"➕":"➖"}</span><div class="grow"><b>${esc(x.t)}</b><small>${esc((CS_FREQ[x.freq]||CS_FREQ.una)[0])} · ${x.freq==="una"?fmt(x.da,{day:"numeric",month:"short",year:"numeric"}):""+art("dal",x.da)+fmt(x.da,{day:"numeric",month:"short",year:"numeric"})+(x.a?" "+art("al",x.a)+fmt(x.a,{day:"numeric",month:"short",year:"numeric"}):"")}${x.cal?" · 📆 nel Calendario":""}</small></div><b class="amt ${x.tipo==="u"?"u":""}">${x.tipo==="e"?"+":"−"}${eur0(x.imp)}</b><button class="btn sm" data-csm="${x.id}" aria-label="Modifica">✏️</button></div>`;
  const mT=(tp)=>M.filter(x=>x.tipo===tp).reduce((a,x)=>a+movDates(x,T+"-01",T+"-31").length*(+x.imp||0),0),mE=mT("e"),mU=mT("u"),ME=M.filter(x=>x.tipo==="e"),MU=M.filter(x=>x.tipo==="u");
  /* 8/12/2026: avvisi sulle entrate tue (nessuna modifica senza un tuo tocco) */
  const cw=[],cess=cessAt(),decD=decYM()+"-01";
  ME.forEach(x=>{const k=K.movCat(x);
    if(k==="13"&&x.freq!=="una"&&x.freq!=="a")cw.push(`<div class="warnbox cs-w"><span>⚠️ <b>${esc(x.t)}</b>: la tredicesima di solito arriva una volta l’anno, a dicembre: così viene contata ${esc((CS_FREQ[x.freq]||CS_FREQ.m)[0])}.</span><span class="btns"><button class="btn sm pri" data-csm="${x.id}">Correggi</button></span></div>`);
    else if(!k&&x.freq==="m"&&!x.a&&!x.stipNo&&cess&&x.da<=cess&&movDates(x,decD,csFineYM()+"-31").length)cw.push(`<div class="warnbox cs-w"><span>❓ <b>${esc(x.t)}</b> (ogni mese) continua anche dopo la pensione. È lo stipendio? Se sì, va fermata all’ultimo mese di servizio.</span><span class="btns"><button class="btn sm pri" data-csw="stop:${x.id}">Sì, fermala a ${esc(ymLab(cess.slice(0,7),1))}</button><button class="btn sm" data-csw="no:${x.id}">No</button></span></div>`);});
  const sub=(lab,L,tot,cl)=>L.length?`<div class="cs-sub"><b>${lab}</b><span class="amt ${cl}">${cl?"−":"+"}${eur0(tot)} in ${ymLab(T)}</span></div>`+L.map(mrow).join(""):"";
  o+=csBox("mov","🔁 Entrate e uscite tue",M.length?`<span class="lbl">${M.length} · ${ymLab(T)}</span><span class="amt">+${eur0(mE)}</span><span class="amt u">−${eur0(mU)}</span>`:"",!M.length||!!csEd||!!cw.length,`${cw.join("")}${M.length?sub("➕ Entrate",ME,mE,"")+sub("➖ Uscite",MU,mU,"u"):`<p class="empty">Aggiungi le spese di casa, le rate, le bollette, l’affitto che incassi, le entrate extra: una volta sola o ricorrenti.</p>`}
    ${csEd?`<div class="form" style="margin-top:10px"><label>Tipo<select id="mvTi"><option value="u"${f.tipo==="u"?" selected":""}>➖ Uscita</option><option value="e"${f.tipo==="e"?" selected":""}>➕ Entrata</option></select></label>
      <label>Che cos’è<input id="mvT" maxlength="60" value="${esc(f.t||"")}" placeholder="per esempio spese di casa, rata auto, bolletta"></label>
      <label>Importo €<input id="mvI" inputmode="decimal" value="${has(f.imp)?esc(String(f.imp).replace(".",",")):""}" placeholder="0"></label>
      <label>Quante volte<select id="mvF">${Object.entries(CS_FREQ).map(([k,v])=>`<option value="${k}"${f.freq===k?" selected":""}>${v[0]}</option>`).join("")}</select></label>
      <label>${f.freq==="una"?"Il giorno":"Dal giorno"}<input id="mvD" type="date" value="${esc(f.da||K.t)}"></label><label>Fino al (facoltativo)<input id="mvA" type="date" value="${esc(f.a||"")}"></label>
      <label class="chkl"><input type="checkbox" id="mvC"${f.cal?" checked":""}> Nel Calendario e nei promemoria dell’iPad</label></div>
      <div class="btns"><button class="btn sm pri" data-csm="save">${ed?"Salva":"Aggiungi"}</button><button class="btn sm" data-csm="close">Annulla</button>${ed?`<button class="btn sm" data-csm="del">Togli</button>`:""}</div>`
    :`<div class="btns"><button class="btn sm pri" data-csm="new">➕ Entrata o uscita</button></div>`}`);
  o+=csBox("pen","🎖️ Pensione nella cassa",`<span class="lbl">${rit?"ritardo "+rit+" "+(rit===1?"mese":"mesi"):"puntuale"}</span><b>${eur0(pen)}/mese</b>`,false,`<div class="form" style="margin-top:10px">
    <label>Pensione netta al mese €${man?"":penRc?" (dal Ricalcolo)":""}<input data-cs="pens" inputmode="decimal" value="${esc(String(pen).replace(".",","))}" placeholder="0"></label>
    <label>Ritardo della prima pensione<select data-cs="rit">${[0,1,2,3,4].map(k=>`<option value="${k}"${rit===k?" selected":""}>${k?k+" "+(k===1?"mese":"mesi"):"nessuno"}</option>`).join("")}</select></label>
    <label>Ritardo di premio, TFS e F.A.F.<select data-cs="ritInc">${[0,1,2,3,4,6].map(k=>`<option value="${k}"${+(C.ritInc||0)===k?" selected":""}>${k?k+" "+(k===1?"mese":"mesi"):"nessuno"}</option>`).join("")}</select></label>
    <label>Adeguamento ogni gennaio % (ipotesi)<input data-cs="perq" inputmode="decimal" value="${has(C.perq)?esc(String(C.perq).replace(".",",")):""}" placeholder="${esc(String(cassaPerq().inf).replace(".",","))}"></label></div>
    ${(()=>{const Q=cassaPerq(),pc=v=>String(v).replace(".",",");return `<p class="lbl" style="margin:8px 0 0">Perequazione: l’adeguamento di gennaio ${Y1()} usa l’inflazione media del ${Y1()-1}, che si conosce a novembre ${Y1()-1}. <b>Ipotesi: ${pc(Q.inf)}%</b>${Q.uff?" (ultimo indice ufficiale: "+pc(PEREQ.pct)+"% dal 1° gennaio "+PEREQ.anno+", decreto del 13 novembre 2026; il dato vero si conosce a novembre di ogni anno)":" (valore scritto da te)"}. Con questa ipotesi la pensione lorda (circa ${eur0(Q.lordo)} al mese) sale di circa ${eur0(Q.lordoUp)}, cioè ${eur0(Q.nettoUp)} netti al mese (stima: ${Math.round(Q.quota*100)}% dell’inflazione per gli scaglioni INPS, circa il 64% resta netto dopo IRPEF e addizionali). Il primo adeguamento è calcolato per intero: se per una pensione nuova spetta in proporzione ai mesi, sarà più basso (regola non verificata: è una stima). Gli scaglioni sono quelli della legge in vigore: la legge di bilancio 2027, ancora in discussione al 20 dicembre 2026, può cambiarli.</p>`;})()}
    <p class="lbl" style="margin:8px 0 0">${man?"Pensione scritta a mano: cancellala per usare quella del Ricalcolo. ":penRc?"La pensione segue il Ricalcolo (scheda Cifre). ":""}La scheda indica: pensione netta ${esc(D.pensForb||"—")}, possibile liquidazione provvisoria con 2–3 mesi di ritardo. Con il ritardo, gli arretrati arrivano tutti insieme con la prima pensione.</p>`);
  const TX=C.tax||{},mOpt=(sel)=>{let o2="";for(let ym=decYM();ym<=csFineYM();ym=ymAdd(ym,1))o2+=`<option value="${ym}"${sel===ym?" selected":""}>${ymLab(ym)}</option>`;return o2;};
  o+=csBox("tax","🧾 Tasse da mettere in conto",(has(TX.dich)&&+TX.dich)||(has(TX.add)&&+TX.add)?`<span class="lbl">stime tue</span>`:`<span class="lbl">da stimare</span>`,false,`<p class="lbl" style="margin:10px 0 0">Nel primo anno di pensione possono arrivare il conguaglio della dichiarazione dei redditi ${Y1()} (stipendio fino a ${ymLab(ymAdd(decYM(),-1),1)} + pensione da ${ymLab(decYM(),1)}, con due CU, le certificazioni uniche) e le addizionali regionale e comunale dell’anno prima, trattenute a rate sulla pensione. Scrivi le tue stime: correggile quando arrivano le CU o il 730.</p>
    <div class="form" style="margin-top:8px"><label>Dichiarazione ${Y1()}: rimborso (+) o da pagare (−) €<input data-cs="tax.dich" inputmode="decimal" value="${has(TX.dich)?esc(String(TX.dich).replace(".",",")):""}" placeholder="per esempio −600"></label>
      <label>Mese<select data-cs="tax.dichM">${mOpt(TX.dichM||(Y1()+"-08"))}</select></label>
      <label>Addizionali trattenute sulla pensione € al mese<input data-cs="tax.add" inputmode="decimal" value="${has(TX.add)?esc(String(TX.add).replace(".",",")):""}" placeholder="per esempio 60"></label>
      <label>Da<select data-cs="tax.addDa">${mOpt(TX.addDa||(Y1()+"-01"))}</select></label><label>A<select data-cs="tax.addA">${mOpt(TX.addA||(Y1()+"-11"))}</select></label></div>
    <p class="lbl" style="margin:6px 0 0">Con il 730 il rimborso o il debito per un pensionato arriva di solito sulla pensione di agosto o settembre. Da verificare con il CAF o il patronato.</p>`);
  if(!K.ini)return o+`<div class="card k-pens"><p class="empty">Scrivi da dove parti: qui compare la cassa mese per mese, da ${ymLab(T,1)} a ${ymLab(csFineYM(),1)}.</p></div>`;
  /* mese per mese */
  const ite=x=>{const open=csIt===x.k,auto=x.src?x.src+(x.moved?" · spostato":""):(CS_FREQ[x.freq]||CS_FREQ.una)[0];
    return `<div class="row"><button class="chk${x.ok?" done":""}" data-csk="${esc(x.k)}" aria-label="${x.tipo==="e"?"Arrivata":"Pagata"}">✓</button><span class="pill">${fmt(x.d,{day:"numeric",month:"short"})}</span><div class="grow"><b>${esc(x.t)}</b><small>${esc(auto)}${x.nd&&!x.real?" · importo da definire":""}${x.real&&x.imp!==x.exp?" · previsti "+eur0(x.exp):""}</small></div><span class="cs-am"><b class="amt ${x.tipo==="u"?"u":""}">${x.tipo==="e"?"+":"−"}${eur0(x.imp)}</b><small class="${x.bal<0?"amt u":""}">saldo ${eur0(Math.round(x.bal))}</small></span><button class="btn sm" data-csi="${esc(x.k)}" aria-label="Correggi">✏️</button></div>
    ${open?`<div class="form" style="margin:0 0 10px 40px"><label>Importo vero €<input id="ciI" inputmode="decimal" value="${x.real?esc(String(x.imp).replace(".",",")):""}" placeholder="${esc(String(x.exp))}"></label>${x.mov?"":`<label>Mese<select id="ciM">${K.rows.map(r=>`<option value="${r.ym}"${r.ym===x.ym?" selected":""}>${ymLab(r.ym)}</option>`).join("")}</select></label>`}
      <div class="btns" style="grid-column:1/-1"><button class="btn sm pri" data-csi="save">Salva</button><button class="btn sm" data-csi="close">Chiudi</button>${x.real||x.moved?`<button class="btn sm" data-csi="reset">Torna al previsto</button>`:""}</div></div>`:""}`;};
  const cpr=x=>`<div class="row cs-cp"><span class="pill ok">🏦</span><span class="pill">${fmt(x.d,{day:"numeric",month:"short"})}</span><div class="grow"><b>${x.cp==="ini"?"Partenza":"Saldo vero"}</b><small>${x.diff==null?"da qui parte il conto":x.diff===0?"uguale al previsto":"scarto con il previsto "+(x.diff>0?"+":"−")+eur0(Math.abs(Math.round(x.diff)))+" · da qui riparte il conto"}</small></div><span class="cs-am"><b>${eur0(x.imp)}</b></span>${x.cp==="ini"?`<button class="btn sm" data-csx="iniedit" aria-label="Cambia">✏️</button>`:`<button class="btn sm" data-csp="${x.cp==="m"?"m:"+x.ym:"p:"+x.id}" aria-label="Togli">×</button>`}</div>`;
  const mese=r=>{const past=r.ym<=T,todo=r.L.filter(i=>!i.ok&&i.d<=K.t).length,dd=r.ym===T?K.t:r.ym+"-"+String(ymDays(r.ym)).padStart(2,"0"),mn=r.ym===K.start&&K.ini?K.ini.d:r.ym+"-01";
    return `<details class="csm csm2" data-k="cm-${r.ym}"${r.ym===T?" open":""}><summary><span class="csm-h"><b>${cap(ymLab(r.ym,1))}</b>${todo?`<span class="n">${todo}</span>`:""}</span><span class="csm-v"><span class="amt">+${eur0(r.e)}</span><span class="amt u">−${eur0(r.u)}</span><b>${r.veri?"🏦 ":""}${c(Math.round(r.fin))}</b></span></summary>
      ${r.ym===K.start?"":`<p class="lbl" style="margin:6px 0 0">Inizio mese: ${eur0(Math.round(r.open))}</p>`}
      ${r.E.map(x=>x.ev==="c"?cpr(x):ite(x)).join("")||'<p class="empty">Nessun movimento.</p>'}
      ${past?`<div class="btns cs-add"><span class="lbl">🏦 Saldo vero al</span><input type="date" id="cpD-${r.ym}" class="pin" value="${dd}" min="${mn}" max="${dd}"><input id="cpI-${r.ym}" class="pin" inputmode="decimal" placeholder="previsti ${esc(String(Math.round(K.balAt(dd)??0)))}"><button class="btn sm" data-csp="add:${r.ym}">Aggiungi</button></div>`:""}
      <p class="lbl" style="margin:6px 0 0">A fine mese: <b>${eur0(Math.round(r.fin))}</b>${r.veri?" (con i saldi veri)":" (previsto)"}</p></details>`;};
  const yrs=[...new Set(K.rows.map(r=>r.ym.slice(0,4)))];
  o+=`<h2>📅 Mese per mese</h2>`+yrs.map(y=>{const R=K.rows.filter(r=>r.ym.slice(0,4)===y),e=R.reduce((a,r)=>a+r.e,0),u=R.reduce((a,r)=>a+r.u,0),l=R[R.length-1],todo=R.reduce((a,r)=>a+r.L.filter(i=>!i.ok&&i.d<=K.t).length,0);
    return csBox("y"+y,`📅 ${y}${todo?` <span class="n">${todo}</span>`:""}`,`<span class="lbl">${R.length} ${R.length===1?"mese":"mesi"}</span><span class="amt">+${eur0(e)}</span><span class="amt u">−${eur0(u)}</span><b>${c(Math.round(l.fin))}</b>`,y===T.slice(0,4),R.map(mese).join(""));}).join("")
    +`<p class="lbl" style="margin:8px 2px 0">Stipendi dal Cedolino (il 27, solo se non hai già uno stipendio tuo ricorrente in quel mese), pensione dal Ricalcolo (il 1°, tredicesima a dicembre in proporzione ai mesi), incassi della scheda nel loro mese; ✓ quando un movimento è arrivato o pagato, ✏️ per l’importo vero o un altro mese. Sono i tuoi numeri messi in fila, non consigli.</p>`;
  return o;
}
/* ---- 📈 andamento nel tempo: cassa prevista (lo storico dai Conti è stato tolto il 3/12/2026 con i dati dei Conti) ---- */
function cassaChart(K){const P2=[{ym:K.ini.d.slice(0,7),d:K.ini.d,v:+K.ini.imp,ini:1}].concat(K.rows.map(r=>({ym:r.ym,d:r.ym+"-"+String(ymDays(r.ym)).padStart(2,"0"),v:r.fin})));
  const d0=P2[0].d,d1=P2[P2.length-1].d,day=d=>Date.parse(d+"T12:00:00Z")/864e5,D0=day(d0),D1=day(d1);
  const nar=window.innerWidth<640,W=nar?380:720,H=nar?250:230,L=nar?40:52,R=nar?8:14,TP=22,B=26,x=d=>L+(day(d)-D0)/(D1-D0||1)*(W-L-R);
  const cps=K.rows.flatMap(r=>r.E.filter(e=>e.ev==="c"&&e.cp!=="ini")),big=K.items.filter(i=>i.src==="Scheda"&&i.imp>=5000&&(!K.ini||i.d>K.ini.d));
  const vals=P2.map(p=>p.v).concat(cps.map(c=>c.imp));let mn=Math.min(0,...vals),mx=Math.max(1,...vals);
  const st=[1e3,2e3,5e3,1e4,2e4,5e4,1e5,2e5].find(s=>(mx-mn)/s<=5)||5e5;mn=Math.floor(mn/st)*st;mx=Math.ceil(mx/st)*st;const y=v=>TP+(H-TP-B)*(1-(v-mn)/(mx-mn||1));
  const k=v=>Math.abs(v)>=1e3?(Math.round(v/100)/10).toLocaleString("it-IT")+" k":String(Math.round(v));
  let g="";for(let v=mn;v<=mx+1;v+=st)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" class="cg${v===0?" z":""}"/><text x="${L-6}" y="${y(v)+4}" class="ct" text-anchor="end">${k(v)}</text>`;
  for(let yr=+d0.slice(0,4)+1;yr<=+d1.slice(0,4);yr++){const xx=x(yr+"-01-01");g+=`<line x1="${xx}" x2="${xx}" y1="${TP}" y2="${H-B}" class="cg"/><text x="${xx}" y="${H-8}" class="ct" text-anchor="middle">${yr}</text>`;}
  const t=K.t,dec=decYM()+"-01";
  if(dec>d0&&dec<d1)g+=`<line x1="${x(dec)}" x2="${x(dec)}" y1="${TP}" y2="${H-B}" class="cv"/><text x="${x(dec)+4}" y="${TP+10}" class="ct">🎖️ pensione</text>`;
  if(t>=d0&&t<=d1)g+=`<line x1="${x(t)}" x2="${x(t)}" y1="${TP}" y2="${H-B}" class="co"/><text x="${x(t)+4}" y="${H-B-6}" class="ct oc">oggi</text>`;
  const path=a=>a.map((p,i)=>(i?"L":"M")+x(p.d).toFixed(1)+" "+y(p.v).toFixed(1)).join(" ");
  big.forEach(i=>{const a=i.d,b=dayIn(ymAdd(i.d.slice(0,7),3),i.d.slice(8,10));if(a<d1)g+=`<rect x="${x(a)}" y="${TP}" width="${Math.max(2,x(b<d1?b:d1)-x(a))}" height="${H-TP-B}" class="cu"><title>${esc(i.t)}: periodo possibile</title></rect>`;});
  g+=`<path d="${path(P2)}" class="cl p"/>`;
  big.forEach(i=>{const p=P2.find(q=>q.ym===i.ym);if(p)g+=`<circle cx="${x(p.d)}" cy="${y(p.v)}" r="4.5" class="cm p"/><text x="${x(p.d)}" y="${y(p.v)-10}" class="ct" text-anchor="middle">${esc(/TFS/.test(i.t)?"TFS":/F\.A\.F/.test(i.t)?"F.A.F.":/premio/i.test(i.t)?"premio":i.t.split(" ")[0])}</text>`;});
  cps.forEach(c=>g+=`<circle cx="${x(c.d)}" cy="${y(c.imp)}" r="5" class="cm v"/>`);
  g+=`<g id="csX" style="display:none"><line y1="${TP}" y2="${H-B}" class="cx"/><circle r="5" class="cm p"/></g><rect x="${L}" y="${TP}" width="${W-L-R}" height="${H-TP-B}" fill="transparent" id="csHit"/>`;
  window.__csCh={x0:L,x1:W-R,W,D0,D1,P2,y,x,day};
  const leg=`<div class="cs-leg"><span><i class="sw p"></i>Cassa prevista</span>${cps.length?`<span><i class="sw v"></i>saldo vero</span>`:""}${big.length?`<span><i class="sw u"></i>periodo possibile degli incassi (3 mesi)</span>`:""}</div>`;
  const note="";
  return csBox("graf","📈 Andamento nel tempo",`<span class="lbl">fino a giugno 2029</span>`,true,
    leg+`<svg class="cs-ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Andamento del saldo: storico e previsione">${g}</svg><p class="cs-tip" id="csTip">Tocca il grafico per leggere il saldo di un giorno.</p>`+note);}
function bindChart(){const S=$("csHit"),C=window.__csCh;if(!S||!C)return;const svg=S.ownerSVGElement,X=$("csX"),tip=$("csTip");
  const near=(L,dd)=>{let b=null;for(const p of L){if(!b||Math.abs(C.day(p.d)-dd)<Math.abs(C.day(b.d)-dd))b=p;}return b;};
  const show=ev=>{const r=svg.getBoundingClientRect(),px=(ev.clientX-r.left)*C.W/r.width;if(px<C.x0||px>C.x1)return;const dd=C.D0+(px-C.x0)/(C.x1-C.x0)*(C.D1-C.D0);
    const p=near(C.P2,dd),pp=p&&Math.abs(C.day(p.d)-dd)<=20?p:null;if(!pp)return;const ref=pp;
    X.style.display="";const ln=X.querySelector("line"),c0=X.querySelector("circle");ln.setAttribute("x1",C.x(ref.d));ln.setAttribute("x2",C.x(ref.d));
    c0.setAttribute("cx",C.x(pp.d));c0.setAttribute("cy",C.y(pp.v));
    tip.innerHTML=`<b>${fmt(ref.d,{day:"numeric",month:"long",year:"numeric"})}</b>· prevista <b>${eur0(Math.round(pp.v))}</b>`;};
  S.onpointerdown=show;S.onpointermove=show;}
/* giorni del Calendario e promemoria dell'iPad per i movimenti segnati «nel Calendario» */
function cassaOn(s){return P.pens?(PENS().mov||[]).filter(x=>x.cal&&movDates(x,s,s).length).map(x=>({ic:x.tipo==="e"?"➕":"➖",t:x.t,amt:(x.tipo==="e"?"+":"−")+eur0(x.imp),c:"pens",k:"pens",id:"mov-"+x.id,sub:(x.tipo==="e"?"+":"−")+eur0(x.imp)+" · "+(CS_FREQ[x.freq]||CS_FREQ.una)[0]})):[];}
function cassaIcs(t){if(!P.pens)return[];const out=[],h=add(t,62);(PENS().mov||[]).filter(x=>x.cal).forEach(x=>movDates(x,t,h).forEach(d=>out.push({uid:"pens-mov-"+x.id+"-"+d,lines:["DTSTART;VALUE=DATE:"+dval(d),"DTEND;VALUE=DATE:"+dval(add(d,1)),"SUMMARY:"+icsEsc((x.tipo==="e"?"💰 ":"💶 ")+x.t+" "+(x.tipo==="e"?"+":"−")+eur0(x.imp)),"TRANSP:TRANSPARENT",...alarm(1)]})));return out;}
/* riquadro di oggi: saldo da scrivere a inizio mese, movimenti da spuntare */
function cassaNag(){const p=P.pens;if(!p||!p.cassa||!p.cassa.ini)return null;const K=cassaCalc(),prev=ymAdd(K.T,-1),day=+K.t.slice(8,10);
  const askSaldo=day<=10&&prev>=K.start&&!has((p.cassa.saldi||{})[prev])&&!(p.cassa.punti||[]).some(x=>x.d>=prev+"-24"&&x.d<=K.t),r=K.rows.find(x=>x.ym===K.T),todo=r?r.L.filter(i=>!i.ok&&i.d<=K.t):[],next=K.items.filter(i=>i.d>K.t&&i.d<=add(K.t,7));
  return{askSaldo,prev,todo,next,oggi:K.oggi};}
function bindCassa(p,num){const R=()=>render(),C=p.cassa;bindChart();C.spunte=C.spunte||{};C.sposta=C.sposta||{};C.saldi=C.saldi||{};
  document.querySelectorAll("[data-csx]").forEach(b=>b.onclick=()=>{const a=b.dataset.csx;
    if(a==="ini"){const v=num($("csIniI").value),d=$("csIniD").value||today();if(v==null)return toast("Scrivi i soldi disponibili");C.ini={d,imp:v};csIniEd=false;save();R();toast("Cassa: si parte da "+eur0(v));}
    else if(a==="iniedit"){csIniEd=true;R();}else if(a==="inino"){csIniEd=false;R();}});
  document.querySelectorAll("[data-csm]").forEach(b=>b.onclick=()=>{const a=b.dataset.csm;
    if(a==="new"){csEd="new";R();const i=$("mvT");if(i)i.focus();return;}if(a==="close"){csEd=null;R();return;}
    if(a==="del"){if(!confirm("Togliere questo movimento?"))return;const m0=p.mov.find(x=>x.id===csEd);if(m0&&m0.est){const o=p.mov.find(x=>x.id===m0.est);if(o&&o.aOrig){o.a=o.aOrig;delete o.aOrig;}}p.mov=p.mov.filter(x=>x.id!==csEd);csEd=null;save();R();return;}
    if(a==="save"){const t=$("mvT").value.trim(),v=num($("mvI").value),d=$("mvD").value,fr=$("mvF").value,to=$("mvA").value;
      if(!t||v==null||!d)return toast("Scrivi che cos’è, l’importo e il giorno");if(to&&to<d)return toast("La fine viene prima dell’inizio");
      const x={tipo:$("mvTi").value,t,imp:Math.abs(v),freq:fr,da:d,a:fr==="una"?"":to,cal:$("mvC").checked?1:0};
      if(csEd==="new")p.mov.push(Object.assign({id:uid()},x));else Object.assign(p.mov.find(y=>y.id===csEd)||{},x);csEd=null;save();R();toast("Salvato");return;}
    csEd=a;R();});
  document.querySelectorAll("[data-csw]").forEach(b=>b.onclick=()=>{const[a,id]=b.dataset.csw.split(":"),x=p.mov.find(y=>y.id===id);if(!x)return;
    if(a==="stop"){const ce=cessAt();if(!ce)return;x.a=ce;toast("Fermata a "+ymLab(ce.slice(0,7),1));}else x.stipNo=1;save();R();});
  const find=k=>cassaCalc().items.find(i=>i.k===k);
  document.querySelectorAll("[data-csk]").forEach(b=>b.onclick=()=>{const x=find(b.dataset.csk);if(!x)return;const on=!x.ok;
    if(x.inc){const y=p.incassi.find(z=>z.id===x.inc);if(y)y.ok=on?today():"";}
    else if(x.ced&&!on){const y=p.cedolini.find(z=>z.id===x.ced);if(y)y.ric="";}
    const s=C.spunte[x.k]||{};if(on)s.ok=today();else delete s.ok;if(Object.keys(s).length)C.spunte[x.k]=s;else delete C.spunte[x.k];
    save();R();toast(on?(x.tipo==="e"?"Arrivata ✓":"Pagata ✓"):"Riaperta");});
  document.querySelectorAll("[data-csi]").forEach(b=>b.onclick=()=>{const a=b.dataset.csi;
    if(a==="close"){csIt=null;R();return;}const x=find(csIt);
    if(a==="save"&&x){const v=num($("ciI").value),m=$("ciM")?$("ciM").value:x.ym;
      if(x.ced){const y=p.cedolini.find(z=>z.id===x.ced);if(y)y.ric=v==null?"":v;}else{const s=C.spunte[x.k]||{};if(v==null)delete s.imp;else{s.imp=v;s.ok=s.ok||today();}C.spunte[x.k]=s;}
      if(x.inc&&v!=null){const y=p.incassi.find(z=>z.id===x.inc);if(y&&!y.ok)y.ok=today();}
      const orig=x.d.slice(0,7);if(!x.mov){if(m&&m!==(x.moved?null:orig))C.sposta[x.k]=m;if(m===orig&&!x.moved)delete C.sposta[x.k];}
      csIt=null;save();R();toast("Salvato");return;}
    if(a==="reset"&&x){if(x.ced){const y=p.cedolini.find(z=>z.id===x.ced);if(y)y.ric="";}const s=C.spunte[x.k];if(s)delete s.imp;delete C.sposta[x.k];csIt=null;save();R();return;}
    csIt=a;R();});
  const q=$("csQ");if(q)q.onchange=()=>{csQ=q.value;R();};
  document.querySelectorAll("[data-csp]").forEach(b=>b.onclick=()=>{const a=b.dataset.csp;C.punti=C.punti||[];
    if(a.startsWith("add:")){const ym=a.slice(4),d=$("cpD-"+ym).value,v=num($("cpI-"+ym).value);if(!d||v==null)return toast("Scrivi la data e il saldo vero");
      const eom=ym+"-"+String(ymDays(ym)).padStart(2,"0");if(d===eom)C.saldi[ym]=v;else{C.punti=C.punti.filter(x=>x.d!==d);C.punti.push({id:uid(),d,imp:v});}
      save();R();toast("🏦 Saldo vero "+art("del",d)+fmt(d,{day:"numeric",month:"short"})+": da qui riparte il conto");return;}
    if(!confirm("Togliere questo saldo vero?"))return;if(a.startsWith("m:"))delete C.saldi[a.slice(2)];else C.punti=C.punti.filter(x=>x.id!==a.slice(2));save();R();});
  document.querySelectorAll("[data-csr]").forEach(i=>i.onchange=()=>{const v=num(i.value);if(v==null)delete C.saldi[i.dataset.csr];else C.saldi[i.dataset.csr]=v;save();R();toast(v==null?"Saldo tolto":"Saldo vero salvato: i mesi dopo ripartono da qui");});
}
/* ---- documenti e scheda ---- */
function pensDoc(){const p=PENS(),files=p.files||[];
  return pensDocAttesi()+`<div class="card k-pens"><h3>📎 Documenti</h3>${files.map(f=>`<div class="row"><span class="pill">${/pdf/.test(f.type)?"PDF":/image/.test(f.type)?"🖼️":"📄"}</span><div class="grow"><b>${esc(f.n)}</b><small>${Math.max(1,Math.round(f.size/1024))} KB · ${fmt(iso(new Date(f.at)),{day:"numeric",month:"short",year:"numeric"})}</small></div><button class="btn sm" data-pfo2="${f.id}">Apri</button><button class="btn sm" data-pfx2="${f.id}" aria-label="Togli">×</button></div>`).join("")||'<p class="empty">Nessun documento: allega l’analisi previdenziale e i provvedimenti quando arrivano.</p>'}
    <div class="btns"><label class="btn sm pri" style="cursor:pointer">➕ Aggiungi PDF o foto<input type="file" id="pfIn2" accept="application/pdf,image/*" hidden></label></div>
    <p class="lbl" style="margin:8px 0 0">I documenti restano su questo iPad (massimo 15 MB l’uno) ed entrano nella copia su File/iCloud e nella copia automatica cifrata (se il totale non supera circa 8 MB), non nelle copie giornaliere del dispositivo.</p></div>`+skCard()+pensImport(false);}
function pensImport(first){return `<div class="card k-pens"><h3>📥 ${first?"Carica la scheda pensione":"Aggiorna la scheda"}</h3><p class="lbl" style="margin-top:0">${first?"Scegli il file «scheda pensione» (.json): contiene adempimenti, leve, cifre e incassi presi dall’analisi previdenziale. Resta solo su questo iPad.":"Un file nuovo sostituisce adempimenti, leve, cifre e incassi; le tue spunte, gli stati, le note, gli importi reali e i documenti restano."}</p>
  <div class="btns"><label class="btn sm${first?" pri":""}" style="cursor:pointer">📥 Scegli il file<input type="file" id="pnsIn" accept="application/json,.json" hidden></label></div></div>`;}
/* unione: i dati nuovi della scheda + quello che hai già segnato sull'iPad */
function pensMerge(nw){const old=PENS(),by=(L,id)=>(L||[]).find(x=>x.id===id);
  (nw.adem||[]).forEach(a=>{const o=by(old.adem,a.id);if(o){if(o.fatto)a.fatto=o.fatto;if(o.nota)a.nota=o.nota;if(o.d0!=null&&o.d!==o.d0)a.d=o.d;}});
  (nw.leve||[]).forEach(l=>{const o=by(old.leve,l.id);if(o){if(o.stato&&o.stato!=="da")l.stato=o.stato;if(o.nota)l.nota=o.nota;}});
  (nw.cifre||[]).forEach(c=>{const o=by(old.cifre,c.id);if(o&&o.reale!=null&&o.reale!=="")c.reale=o.reale;});
  (nw.incassi||[]).forEach(x=>{const o=by(old.incassi,x.id);if(o&&o.ok)x.ok=o.ok;});
  old.adem.filter(a=>a.mio&&!by(nw.adem,a.id)).forEach(a=>nw.adem.push(a));
  (nw.cedolini||[]).forEach(x=>{const o=by(old.cedolini,x.id);if(o&&o.ric!=null&&o.ric!=="")x.ric=o.ric;});
  (nw.ipotesi||[]).forEach(x=>{const o=by(old.ipotesi,x.id);if(o&&o.st)x.st=o.st;});
  (nw.docAttesi||[]).forEach(x=>{const o=by(old.docAttesi,x.id);if(o){if(o.ok)x.ok=o.ok;if(o.file)x.file=o.file;}});
  nw.esito=Object.assign({},nw.esito||{},old.esito||{});nw.uscite=old.uscite&&old.uscite.length?old.uscite:(nw.uscite||[]);nw.mov=old.mov&&old.mov.length?old.mov:(nw.mov||[]);
  nw.files=old.files||[];nw.cassa=Object.assign({},nw.cassa||{},old.cassa||{});nw.io=Object.assign({},nw.io||{},old.io||{});nw.ricalc=Object.assign({},old.ricalc||{});nw.newsSeen=old.newsSeen||[];
  nw.at=new Date().toISOString();P.pens=nw;}

function bindPens(){
  const R=()=>render(),p=PENS(),num=v=>{const n=parseFloat(String(v).replace(/\./g,"").replace(",","."));return isFinite(n)?n:null;};
  document.querySelectorAll("[data-pv]").forEach(b=>b.onclick=()=>{pensV=b.dataset.pv;try{sessionStorage.setItem("pn-pensv",pensV);}catch(e){}R();});
  document.querySelectorAll("[data-pa2]").forEach(b=>b.onclick=()=>{const a=p.adem.find(x=>x.id===b.dataset.pa2);if(!a)return;a.fatto=a.fatto?"":today();save();R();toast(a.fatto?"Fatto ✓":"Riaperto");});
  document.querySelectorAll("[data-pae]").forEach(b=>b.onclick=()=>{pensEd=b.dataset.pae||null;R();});
  document.querySelectorAll("[data-paf]").forEach(inp=>inp.onchange=()=>{const a=p.adem.find(x=>x.id===pensEd);if(!a)return;a[inp.dataset.paf]=inp.value.trim();save();toast("Salvato");if(inp.dataset.paf==="d")R();});
  document.querySelectorAll("[data-pax]").forEach(b=>b.onclick=()=>{if(!confirm("Togliere questo adempimento?"))return;p.adem=p.adem.filter(x=>x.id!==b.dataset.pax);pensEd=null;save();R();});
  document.querySelectorAll("[data-pa3]").forEach(b=>b.onclick=()=>{const t=$("paT").value.trim();if(!t)return toast("Scrivi l’adempimento");p.adem.push({id:"m"+uid(),t,d:$("paD").value||"",mio:1});save();R();toast("Aggiunto");});
  document.querySelectorAll("[data-lvs]").forEach(s=>s.onchange=()=>{const l=p.leve.find(x=>x.id===s.dataset.lvs);if(l){l.stato=s.value;save();R();toast("Leva: "+LV_ST[s.value][0]);}});
  document.querySelectorAll("[data-lve]").forEach(b=>b.onclick=()=>{pensEd=b.dataset.lve||null;R();const i=document.querySelector("[data-lvn]");if(i)i.focus();});
  document.querySelectorAll("[data-lvn]").forEach(i=>i.onchange=()=>{const l=p.leve.find(x=>x.id===i.dataset.lvn);if(l){l.nota=i.value.trim();save();toast("Nota salvata");}});
  document.querySelectorAll("[data-cfr]").forEach(i=>i.onchange=()=>{const c=p.cifre.find(x=>x.id===i.dataset.cfr);if(c){const v=num(i.value);c.reale=v==null?"":v;save();R();toast("Salvato");}});
  document.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{const x=p.incassi.find(y=>y.id===b.dataset.inc);if(x){x.ok=x.ok?"":today();save();R();}});
  document.querySelectorAll("[data-cs]").forEach(i=>i.onchange=()=>{const k=i.dataset.cs;if(k.startsWith("tax.")){const C2=p.cassa.tax=p.cassa.tax||{},kk=k.slice(4);C2[kk]=/M$|Da$|A$/.test(kk)?i.value:(i.value.trim()===""?"":num(i.value));save();R();return;}p.cassa[k]=k==="premioMese"?i.value:k==="rit"||k==="ritInc"?+i.value:((k==="pens"||k==="perq")&&!i.value.trim()?"":num(i.value));save();R();});
  bindPens2(p,num);bindPens3(p,num);bindSk();
  const pin=$("pnsIn");if(pin)pin.onchange=async()=>{const f=pin.files&&pin.files[0];pin.value="";if(!f)return;
    try{const o=JSON.parse(await f.text());if(o.app!=="pianificazione-pensione"||!o.pens)throw 0;
      if(pensHas()&&!confirm("Aggiornare la scheda con il file «"+f.name+"»? Le tue spunte, note e importi reali restano."))return;
      pensMerge(o.pens);P.pens.rev=+o.v||0;save();pensV="adem";R();toast("🎖️ Scheda pensione caricata");}catch(e){toast("Questo file non è una scheda pensione");}};
  const fin=$("pfIn2");if(fin)fin.onchange=async()=>{const f=fin.files&&fin.files[0];fin.value="";if(!f)return;if(f.size>15*1024*1024)return toast("File troppo grande (massimo 15 MB)");
    const id=uid();try{await kv("readwrite","pf-"+id,f);}catch(e){return toast("Non riesco a salvare il file su questo iPad");}
    p.files.push({id,n:f.name||"documento",type:f.type||"",size:f.size,at:new Date().toISOString()});save();R();toast("Documento allegato");if(window.__pfRefresh)window.__pfRefresh();};
  document.querySelectorAll("[data-pfo2]").forEach(b=>b.onclick=async()=>{try{const meta=p.files.find(f=>f.id===b.dataset.pfo2),blob=await kv("readonly","pf-"+b.dataset.pfo2);if(!blob)return toast("File non trovato su questo iPad");pratView(blob,meta||{n:"documento",type:blob.type});}catch(e){toast("Non riesco ad aprire il file");}});
  document.querySelectorAll("[data-pfx2]").forEach(b=>b.onclick=()=>{if(!confirm("Togliere questo documento?"))return;kv("readwrite","pf-"+b.dataset.pfx2,undefined).catch(()=>{});p.files=p.files.filter(f=>f.id!==b.dataset.pfx2);save();R();if(window.__pfRefresh)window.__pfRefresh();});
}
/* riquadro nel riepilogo di oggi */
function pensCard(){if(!pensHas())return "";const t=today(),op=pensOpen(),late=op.filter(a=>a.d<t),nx=op.filter(a=>a.d>=t).slice(0,3),cess=(P.pens.dati||{}).cess,nn=newsNew();
  return `<div class="card k-pens"><h3>🎖️ Pensione <button class="lnk" data-go="pens">Apri ›</button></h3>${cess?`<div class="row"><div class="grow">Giorni al congedo</div><b>${Math.max(0,diff(t,cess))}</b></div>`:""}
    ${nn?`<div class="row"><div class="grow"><b>📰 ${nn} ${nn===1?"novità che ti riguarda":"novità che ti riguardano"}</b><small>${esc((newsList().find(n=>!PENS().newsSeen.includes(n.id)&&newsTouch(n).length)||{}).titolo||"")}</small></div><button class="btn sm" data-gonews="1">Leggi</button></div>`:""}
    ${pensCassaCard()}
    ${late.length?`<div class="row"><div class="grow" style="color:var(--scad)"><b>${late.length} ${late.length===1?"scadenza passata":"scadenze passate"}</b><small>${esc(late[0].t.slice(0,70))}</small></div></div>`:""}
    ${nx.map(a=>`<div class="row"><span class="pill ${diff(t,a.d)<=14?"soon":"pens"}">${fmt(a.d,{day:"numeric",month:"short"})}</span><div class="grow">${esc(a.t.slice(0,80))}</div></div>`).join("")}</div>`;}
function pensCassaCard(){let N;try{N=cassaNag();}catch(e){N=null;}if(!N)return "";const o=[];
  if(N.askSaldo)o.push(`<div class="row"><div class="grow"><b>💶 Scrivi il saldo vero di fine ${ymLab(N.prev,1)}</b><small>così la cassa riparte dai numeri veri</small></div><button class="btn sm" data-gocassa="1">Scrivi</button></div>`);
  if(N.todo.length)o.push(`<div class="row"><div class="grow"><b>💶 ${N.todo.length} ${N.todo.length===1?"movimento da spuntare":"movimenti da spuntare"}</b><small>${esc(N.todo.slice(0,3).map(i=>i.t).join(" · "))}</small></div><button class="btn sm" data-gocassa="1">Cassa</button></div>`);
  if(N.next.length)o.push(`<div class="row"><div class="grow"><b>💶 Nei prossimi 7 giorni</b><small>${esc(N.next.slice(0,3).map(i=>fmt(i.d,{day:"numeric",month:"short"})+" "+i.t+" "+(i.tipo==="e"?"+":"−")+eur0(i.imp)).join(" · "))}</small></div></div>`);
  try{if(typeof profVecchio==="function"&&profVecchio())o.push(`<div class="row"><div class="grow"><b>🌱 Rifai il profilo di rischio</b><small>è passato più di un anno dall’ultima volta</small></div><button class="btn sm" data-go="inv">Apri</button></div>`);}catch(e){}
  return o.join("");}
/* promemoria per il Calendario dell'iPad */
function pensIcs(t){return P.pens?cassaIcs(t).concat(pensOpen().filter(a=>a.d>=t).map(a=>({uid:"pens-"+a.id,lines:["DTSTART;VALUE=DATE:"+dval(a.d),"DTEND;VALUE=DATE:"+dval(add(a.d,1)),"SUMMARY:"+icsEsc("🎖️ "+a.t),...alarm(7)]}))):[];}

/* ---------- 📰 Novità: file pubblico news-pensione.json (copia sull'iPad per quando manca internet) ---------- */
const NEWS_KEY="pn-news", TEMI={contratto:["📄","Contratto"],previdenza:["🛡️","Previdenza dedicata"],inps:["🏛️","INPS e bilancio"]}; /* 14/11/2026: tolto il tema «Fondi del Corpo» (il proprietario: non utile, è materia di circolari interne) */
let newsBusy=false, newsTema="";
const newsData=()=>lsJ(NEWS_KEY)||{voci:[],attesa:[]};
const newsList=()=>(newsData().voci||[]).slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
async function newsFetch(force){const N=newsData();if(newsBusy||navigator.onLine===false)return;if(!force&&N.checked&&Date.now()-new Date(N.checked).getTime()<30*60e3)return;
  newsBusy=true;try{const r=await fetch("news-pensione.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;const o=await r.json();if(o.app!=="pianificazione-novita"||!Array.isArray(o.voci))throw 0;
    const before=N.updated;o.checked=new Date().toISOString();try{localStorage.setItem(NEWS_KEY,JSON.stringify(o));}catch(e){}if(o.updated!==before&&(cur==="pens"||cur==="cal"))softRender();}
  catch(e){try{N.checked=new Date().toISOString();localStorage.setItem(NEWS_KEY,JSON.stringify(N));}catch(x){}}finally{newsBusy=false;}}
/* «Cosa cambia per te»: le tue leve, cifre e adempimenti con gli stessi argomenti della notizia */
function newsTouch(n){if(!P.pens)return[];const tg=new Set(n.tocca||[]),p=PENS(),out=[];if(!tg.size)return out;
  const hit=x=>(x.tag||[]).some(t=>tg.has(t));
  p.leve.filter(l=>hit(l)&&l.stato!=="no").forEach(l=>out.push({k:"leve",t:"Leva "+l.n+": "+l.t}));
  p.cifre.filter(hit).forEach(c=>out.push({k:"cifre",t:"Cifra: "+c.t}));
  p.adem.filter(a=>hit(a)&&!a.fatto).forEach(a=>out.push({k:"adem",t:"Adempimento: "+a.t}));
  return out;}
const newsNew=()=>{if(!pensHas())return 0;const seen=new Set(PENS().newsSeen);return newsList().filter(n=>!seen.has(n.id)&&newsTouch(n).length).length;};
function pensNews(){
  const N=newsData(),L=newsList().filter(n=>!newsTema||(n.temi||[]).includes(newsTema)),seen=new Set(PENS().newsSeen),A=N.attesa||[];
  let o="";
  /* 21/11/2026 («Ripensa la impaginazione»): in alto le ultime novità a tutta larghezza; sotto, a sinistra tutte le notizie con il filtro per tema,
     a destra i parametri in attesa (riquadri compatti), le fonti e gli ultimi controlli. */
  const nItem=n=>{const tc=newsTouch(n),nw=!seen.has(n.id);return `<div class="fx"><div class="row" style="border:0;padding:0;align-items:flex-start"><span class="pill ${nw?"soon":"pens"}">${fmt(n.d,{day:"numeric",month:"short",year:"2-digit"})}</span><div class="grow"><b>${nw?"🆕 ":""}${esc(n.titolo)}</b><small style="color:var(--ink);margin-top:2px">${esc(n.sintesi)}</small>
      <small>${(n.temi||[]).map(t=>TEMI[t]?TEMI[t][0]+" "+TEMI[t][1]:"").filter(Boolean).join(" · ")}${n.url?` · <a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.fonte||"fonte")} ›</a>`:""}</small>
      ${n.effetto||tc.length?`<div class="warnbox" style="margin-top:6px;background:var(--pens-bg);border-color:var(--pens)"><b>Cosa cambia per te.</b> ${esc(n.effetto||"")}${tc.length?`<br>${tc.slice(0,3).map(x=>"• "+esc(x.t)).join("<br>")}${tc.length>3?`<br><span class="lbl">e altre ${tc.length-3} voci della tua scheda</span>`:""}`:""}</div>`:""}</div></div></div>`;};
  const all=newsList(),top=all.slice(0,3),cnt=k=>all.filter(n=>(n.temi||[]).includes(k)).length;
  const att=x=>{const pc=v=>"+"+String(Math.round((v-1)*1e4)/100).replace(".",",")+"%",dIt=v=>/^\d{4}-\d{2}-\d{2}$/.test(String(v))?fmt(String(v),{day:"numeric",month:"short",year:"numeric"}):String(v).replace(".",","),val=x.valore!=null&&x.valore!==""?(x.id==="tasso2026"?pc(x.valore):dIt(x.valore)):x.stima!=null?(x.id==="tasso2026"?pc(x.stima):String(x.stima))+" (stima)":"—";
    return `<div class="pn-at ${x.stato==="uscito"?"ok":"wait"}"><span class="pill ${x.stato==="uscito"?"ok":"soon"}">${x.stato==="uscito"?"uscito":"atteso"}</span><b class="pn-atv">${esc(val)}</b><span class="pn-att">${esc(x.t)}</span><small>${esc(x.quando||"")}${x.url?` · <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.fonte||"fonte")} ›</a>`:""}</small></div>`;};
  o=`<div class="card k-pens nofold pn-top"><h3>🆕 Ultime novità <span class="lbl" style="margin-left:auto;font-weight:600">${N.updated?"controllo "+whenIt(N.updated):""}</span></h3><div class="pn-topg">${top.map(nItem).join("")||'<p class="empty">Nessuna notizia.</p>'}</div></div>
  <div class="pn-nov"><div><div class="seg pn-temi" role="tablist"><button data-nt="" class="${newsTema?"":"on"}">Tutte <span class="lbl">${all.length}</span></button>${Object.keys(TEMI).map(k=>`<button data-nt="${k}" class="${newsTema===k?"on":""}">${TEMI[k][0]} ${TEMI[k][1]} <span class="lbl">${cnt(k)}</span></button>`).join("")}</div>
    <div class="card k-pens nofold">${L.map(nItem).join("")||'<p class="empty">Nessuna notizia per questo tema.</p>'}</div></div>
    <div><div class="card k-pens nofold"><h3>⏳ Parametri in attesa <span class="lbl" style="margin-left:auto;font-weight:600">servono al ricalcolo</span></h3><div class="pn-atg">${A.map(att).join("")||'<p class="empty">Nessun parametro in attesa.</p>'}</div></div>
    <p class="lbl">Dati e fonti si aggiornano da soli ogni notte${N.updated?" · ultimo controllo "+whenIt(N.updated):""}. Sono informazioni con data e fonte, non consigli: per decidere vale il testo ufficiale.</p>`;
  const F=N.fonti||[],G={};F.forEach(f=>(G[f.tipo]=G[f.tipo]||[]).push(f));
  if(F.length)o+=`<details class="more"><summary>🔎 Fonti controllate (${F.length})</summary><div class="card k-pens">${Object.entries(G).map(([tp,L])=>`<h3 style="color:var(--ink);font-size:14.5px;margin:6px 0 4px">${esc(tp.charAt(0).toUpperCase()+tp.slice(1))}</h3>${L.map(f=>`<div class="row" style="padding:5px 0"><div class="grow"><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.n)}</a></div><small class="lbl" style="${f.esito&&f.esito!=="ok"?"color:var(--scad)":""}">${f.ultimo?(f.esito&&f.esito!=="ok"?esc(f.esito)+" · ":"")+whenIt(f.ultimo):"da controllare"}</small></div>`).join("")}`).join("")}</div></details>`;
  const K=(N.controlli||[]).slice(-6).reverse();
  if(K.length)o+=`<details class="more"><summary>🕒 Ultimi controlli</summary><div class="card k-pens">${K.map(k=>`<div class="row"><span class="pill pens">${whenIt(k.at)}</span><div class="grow">${k.notizie?`<b>${k.notizie} ${k.notizie===1?"novità":"novità"}</b> · `:""}${esc(k.note||"")}</div></div>`).join("")}</div></details>`;
  o+=`</div></div>`;
  return o;}
const whenIt=t=>{const d=new Date(t);if(isNaN(d))return "";const o=new Date();return (d.toDateString()===o.toDateString()?"oggi":fmt(iso(d),{day:"numeric",month:"short"}))+" "+d.toLocaleTimeString("it-IT",{hour:"2-digit",minute:"2-digit"});};
/* ---------- 🔁 Ricalcolo con la formula in chiaro (parametri della scheda + quelli pubblicati) ---------- */
function rcState(){const p=PENS(),C=p.calc,R=p.ricalc,A=newsData().attesa||[],get=id=>A.find(x=>x.id===id)||{};
  const cU=get("coeff2728"),tU=get("tasso2026"),cUff=cU.valore!=null&&cU.valore!==""?+cU.valore:null,tUff=tU.valore!=null&&tU.valore!==""?+tU.valore:null,tSt=tU.stima!=null?+tU.stima:null;
  const coeffs=[["A",C.coeffA,"ipotesi A, invariato"],["B",C.coeffB,"ipotesi B, riduzione stimata"]].concat(cUff?[["U",cUff,"ufficiale 2027-2028"]]:[]);
  const tassi=[["1",1,"non applicato (come nella scheda)"]].concat(tSt?[["S",tSt,"stima non ufficiale"]]:[]).concat(tUff?[["U",tUff,"ufficiale"]]:[]);
  const ck=R.coeff&&coeffs.some(x=>x[0]===R.coeff)?R.coeff:(cUff?"U":"B"),tk=R.tasso&&tassi.some(x=>x[0]===R.tasso)?R.tasso:(tUff?"U":"1"),qa=(C.quotaA||[]),qk=R.qa!=null&&qa[+R.qa]?+R.qa:Math.min(1,qa.length-1);
  const co=coeffs.find(x=>x[0]===ck),ta=tassi.find(x=>x[0]===tk);
  const mont=(+C.base25||0)*ta[1]+(+C.c26||0)+(+C.c27||0),tot=mont+(+C.molt||0),qc=tot*co[1]/100,q=qa[qk]?+qa[qk][0]:0,lordo=qc+q;
  const NT=(C.netto||[]).slice().sort((a,b)=>a[0]-b[0]);let netto=null;
  if(NT.length>=2){let i=NT.findIndex(x=>x[0]>=lordo);if(i<=0)i=i<0?NT.length-1:1;const[a,b]=[NT[i-1],NT[i]];netto=a[1]+(lordo-a[0])*(b[1]-a[1])/(b[0]-a[0]);}
  return{C,coeffs,tassi,ck,tk,qa,qk,co,ta,mont,tot,qc,q,lordo,netto,cUff,tUff};}
function pensRicalc(){const p=PENS();if(!p.calc||!p.calc.base25)return "";const S=rcState(),C=S.C,n0=x=>Math.round(x).toLocaleString("it-IT");
  return `<div class="card k-pens"><h3>🔁 Ricalcolo della pensione</h3><div class="form">
    <label>Coefficiente a 60 anni<select data-rc="coeff">${S.coeffs.map(([k,v,t])=>`<option value="${k}"${S.ck===k?" selected":""}>${String(v).replace(".",",")}% · ${t}</option>`).join("")}</select></label>
    <label>Tasso di capitalizzazione 2026<select data-rc="tasso">${S.tassi.map(([k,v,t])=>`<option value="${k}"${S.tk===k?" selected":""}>${k==="1"?"—":String(v).replace(".",",")} · ${t}</option>`).join("")}</select></label>
    <label>Quota A (retributiva)<select data-rc="qa">${S.qa.map((x,i)=>`<option value="${i}"${S.qk===i?" selected":""}>${n0(x[0])} € · ${esc(x[1])}</option>`).join("")}</select></label></div>
    <table class="ptab" style="margin-top:10px"><tbody>
      <tr><td>Montante al 31/12/2025</td><td>${n0(C.base25)} €${S.ta[1]!==1?` × ${String(S.ta[1]).replace(".",",")}`:""}</td></tr>
      <tr><td>+ contributi 2026 e 2027</td><td>${n0(C.c26)} € + ${n0(C.c27)} €</td></tr>
      <tr><td>+ moltiplicatore (art. 3 c. 7)</td><td>${n0(C.molt)} €</td></tr>
      <tr><td><b>= montante complessivo</b></td><td><b>${n0(S.tot)} €</b></td></tr>
      <tr><td>× coefficiente ${String(S.co[1]).replace(".",",")}%</td><td>${n0(S.qc)} € all’anno (quota contributiva)</td></tr>
      <tr><td>+ quota A</td><td>${n0(S.q)} €</td></tr>
      <tr><td><b>= pensione lorda all’anno</b></td><td><b>${n0(S.lordo)} €</b> · ${n0(S.lordo/13)} € lordi al mese</td></tr>
      ${S.netto?`<tr><td><b>Netta al mese (13 mensilità)</b></td><td><b>≈ ${n0(S.netto/13)} €</b></td></tr>`:""}</tbody></table>
    <p class="lbl" style="margin:8px 0 0">${S.cUff?"Coefficiente 2027-2028 pubblicato. ":"Coefficienti 2027-2028 non ancora pubblicati: ipotesi della scheda. "}${S.tUff?"Tasso 2026 pubblicato. ":"Tasso 2026 non ancora pubblicato. "}Il netto usa lo stesso rapporto lordo/netto dei quattro scenari della scheda. Stima da confrontare con il provvedimento INPS.</p></div>`;}
/* ---------- 🧾 Controllo del cedolino ---------- */
function pensCed(){const p=PENS(),L=p.cedolini,t=today().slice(0,7);if(!L.length)return `<div class="card k-pens"><p class="empty">La scheda non contiene i cedolini attesi.</p></div>`;
  const mm=ym=>parse(ym+"-01").toLocaleDateString("it-IT",{month:"short",year:"2-digit"});let tA=0,tR=0;
  const rows=L.map(x=>{const r=x.ric!=null&&x.ric!==""?+x.ric:null,d=r!=null?r-x.netto:null;if(r!=null){tA+=+x.netto;tR+=r;}const big=d!=null&&Math.abs(d)>30;
    return `<tr><td>${mm(x.ym)}${x.ym===t?" ◀":""}</td><td><b>${esc(x.t)}</b><small>${esc(x.nota||"")}</small></td><td>≈ ${eur0(x.netto)}</td><td><input data-ced="${x.id}" inputmode="decimal" placeholder="ricevuto" value="${r!=null?esc(String(r).replace(".",",")):""}" class="pin" style="min-width:0;width:100px;padding:6px 8px"></td><td>${d!=null?`<span class="amt ${big?(d<0?"u":"e"):""}">${d>0?"+":""}${eur0(d)}</span>${big?"<small>⚠️ da guardare</small>":""}`:""}</td></tr>`;}).join("");
  return `<div class="card k-pens"><h3>🧾 Il cedolino mese per mese</h3><div style="overflow-x:auto"><table class="ptab"><thead><tr><th>Mese</th><th>Voce</th><th>Atteso</th><th>Ricevuto</th><th>Differenza</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${tR?`<p class="lbl" style="margin:8px 0 0">Mesi controllati: ricevuti ${eur0(tR)} contro ${eur0(tA)} attesi (${tR-tA>=0?"+":""}${eur0(tR-tA)}).</p>`:""}
    <p class="lbl" style="margin:8px 0 0">Scrivi il netto del cedolino NoiPA quando arriva. Una differenza oltre 30 € è segnata: di solito dipende da aumenti o arretrati non ancora pagati, da rate finite o da conguagli.</p></div>`;}
/* ---------- ☎️ Contatti e testi pronti ---------- */
function pensCont(){const p=PENS(),io=p.io,fill=s=>String(s||"").replace(/\{(\w+)\}/g,(m,k)=>io[k]||(p.dati[k]!=null?p.dati[k]:"["+k+"]"));
  let o=`<div class="card k-pens"><h3>☎️ Uffici e contatti</h3>${p.contatti.map(c=>`<div class="row"><div class="grow"><b>${esc(c.n)}</b><small>${[c.ruolo?esc(c.ruolo):"",c.tel?`<a href="tel:${esc(c.tel.split("/")[0].replace(/[^\d+]/g,""))}">${esc(c.tel)}</a>`:"",c.mail?`<a href="mailto:${esc(c.mail)}">${esc(c.mail)}</a>`:"",c.pec?"PEC "+`<a href="mailto:${esc(c.pec)}">${esc(c.pec)}</a>`:"",c.note?esc(c.note):""].filter(Boolean).join(" · ")}</small></div></div>`).join("")||'<p class="empty">Nessun contatto nella scheda.</p>'}</div>`;
  o+=`<div class="card k-pens"><h3>✍️ I tuoi dati per i testi</h3><div class="form">${[["nome","Nome e cognome"],["grado","Grado"],["matricola","Matricola"],["reparto","Reparto"]].map(([k,l])=>`<label>${l}<input data-io="${k}" maxlength="80" value="${esc(io[k]||p.dati[k]||"")}"></label>`).join("")}</div><p class="lbl" style="margin:8px 0 0">Restano solo su questo iPad e compaiono nei testi qui sotto.</p></div>`;
  o+=p.testi.map(x=>`<details class="more"><summary>${esc(x.t)}</summary><div class="card k-pens"><p class="lbl" style="margin-top:0">A: <b>${esc(x.a||"")}</b>${x.quando?" · "+esc(x.quando):""}</p><div class="form"><label class="wide">Testo (lo puoi cambiare prima di copiarlo)<textarea id="tx-${x.id}" rows="10">${esc(fill(x.testo))}</textarea></label></div>
    <div class="btns"><button class="btn sm pri" data-tx="${x.id}">📋 Copia il testo</button>${x.mail?`<a class="btn sm" href="mailto:${esc(x.mail)}?subject=${encodeURIComponent(fill(x.oggetto||x.t))}&body=${encodeURIComponent(fill(x.testo))}">✉️ Apri in Mail</a>`:""}</div></div></details>`).join("");
  return o+`<p class="lbl">Bozze da controllare prima dell’invio (con il patronato o l’ufficio): non sono pareri legali.</p>`;}
/* ---------- 🗓️ Linea del tempo: da oggi a due anni dopo la decorrenza ---------- */
let pensTp=null;
/* primo giorno lavorativo di assenza dopo l'ultimo giorno in ufficio (non il sabato o il festivo che lo segue) */
function licCodaDa(lp){try{const S=licS();if(S)for(let s=add(lp,1);s<S.end;s=add(s,1)){const d=licDay(S,s);if(d.k==="LAV"&&d.c!=="P")return s;}}catch(e){}return add(lp,1);}
function pensTappe(){const p=PENS(),L=p.tappe.slice(),lp=lastPresence();
  if(lp&&licInCoda(lp)&&!L.some(x=>x.id==="lic"))L.push({id:"lic",ic:"🏖️",t:"Inizio della licenza in coda",da:licCodaDa(lp),nota:"ultimo giorno in ufficio "+fmt(lp,{weekday:"long",day:"numeric",month:"long"})+" (dalle Licenze)"});
  return L.filter(x=>x.da).sort((a,b)=>a.da<b.da?-1:1);}
function bindPens2(p,num){const R=()=>render();
  document.querySelectorAll("[data-tp]").forEach(b=>b.onclick=()=>{pensTp=pensTp===b.dataset.tp?null:b.dataset.tp;R();});
  document.querySelectorAll("[data-nt]").forEach(b=>b.onclick=()=>{newsTema=b.dataset.nt;R();});
  document.querySelectorAll("[data-rc]").forEach(s=>s.onchange=()=>{p.ricalc[s.dataset.rc]=s.value;save();R();});
  document.querySelectorAll("[data-ced]").forEach(i=>i.onchange=()=>{const x=p.cedolini.find(y=>y.id===i.dataset.ced);if(x){const v=num(i.value);x.ric=v==null?"":v;save();R();toast("Salvato");}});
  document.querySelectorAll("[data-io]").forEach(i=>i.onchange=()=>{p.io[i.dataset.io]=i.value.trim();save();R();});
  document.querySelectorAll("[data-tx]").forEach(b=>b.onclick=()=>{const ta=$("tx-"+b.dataset.tx);if(!ta)return;const v=ta.value;
    const old=()=>{try{ta.select();const ok=document.execCommand("copy");return ok;}catch(e){return false;}};
    try{navigator.clipboard.writeText(v).then(()=>toast("📋 Testo copiato"),()=>toast(old()?"📋 Testo copiato":"Tieni premuto sul testo e scegli Copia"));}catch(e){toast(old()?"📋 Testo copiato":"Tieni premuto sul testo e scegli Copia");}});
  /* le novità guardate non contano più nel numero sulla scheda */
  if(pensV==="news"){const ids=newsList().map(n=>n.id),miss=ids.filter(id=>!p.newsSeen.includes(id));if(miss.length)setTimeout(()=>{p.newsSeen=p.newsSeen.concat(miss).slice(-300);save();side();},2500);}
  if(cur==="pens")newsFetch(false);
}

/* ---------- 🧪 Ipotesi della scheda: confermate o superate dai dati ufficiali ---------- */
const IP_ST={da:["Da verificare","soon"],ok:["Confermata","ok"],no:["Superata","warn"]};
function licPlanned(){const S=licS();if(!S)return null;let n=0;const st=S.start||today(),from=today()>st?today():st;
  for(let s=from;s<=S.end;s=add(s,1)){const d=licDay(S,s);if(d.k==="LAV"&&(d.c==="LP"||d.c==="LO"))n++;}return n;}
function ipAuto(x){const A=newsData().attesa||[],a=x.attesa?A.find(y=>y.id===x.attesa):null,p=PENS();
  if(x.auto==="licenza"){const n=licPlanned();if(n==null)return null;return n>=(+x.soglia||0)?{st:"ok",why:n+(n===1?" giorno":" giorni")+" di licenza già messi in Licenze"}:{st:"no",why:"in Licenze ne risultano "+n+" su "+x.soglia+": completa il piano"};}
  if(x.auto==="arretrati"){const c=p.cedolini.find(y=>/arretrat/i.test(y.t));if(c&&c.ric!=null&&c.ric!=="")return{st:"ok",why:"arretrati arrivati nel cedolino di "+parse(c.ym+"-01").toLocaleDateString("it-IT",{month:"long",year:"numeric"})};if(cessAt()&&today()>cessAt())return{st:"no",why:"non risultano arrivati entro la cessazione"};return null;}
  if(!a||a.stato!=="uscito"||a.valore==null||a.valore==="")return a&&a.quando?{st:"da",why:a.quando}:null;
  const v=a.valore;
  if(x.attesa==="dpr2527"){const d=String(v).slice(0,10);return d<=(x.entro||"2026-12-31")?{st:"ok",why:"in Gazzetta "+art("il",d)+fmt(d,{day:"numeric",month:"long",year:"numeric"})}:{st:"no",why:"in Gazzetta solo "+art("il",d)+fmt(d,{day:"numeric",month:"long",year:"numeric"})};}
  if(x.attesa==="coeff2728"){const d=Math.abs(+v-(+x.atteso));return d<0.0051?{st:"ok",why:"ufficiale "+String(v).replace(".",",")+"%"}:{st:"no",why:"ufficiale "+String(v).replace(".",",")+"% (scheda "+String(x.atteso).replace(".",",")+"%): vedi il Ricalcolo"};}
  if(x.attesa==="tasso2026")return{st:"no",why:"tasso ufficiale +"+String(Math.round((+v-1)*1e4)/100).replace(".",",")+"%: chiedi al patronato se va applicato al montante e guarda il Ricalcolo"};
  if(x.attesa==="faf2027"){const d=(+v-(+x.atteso))/(+x.atteso);return Math.abs(d)<0.05?{st:"ok",why:"quota ufficiale "+eur0(v)}:{st:"no",why:"quota ufficiale "+eur0(v)+" (scheda "+eur0(x.atteso)+")"};}
  return null;}
function pensIpotesi(){const p=PENS();if(!p.ipotesi.length)return "";
  const rows=p.ipotesi.map(x=>{const au=ipAuto(x),st=x.st&&x.st!=="da"?x.st:(au&&au.st)||"da",S=IP_ST[st];
    return `<div class="row"><span class="pill ${S[1]}">${S[0]}</span><div class="grow"><b>${esc(x.t)}</b><small>${esc(x.det||"")}${au&&au.why?" · "+(x.st&&x.st!=="da"?"dato: ":"")+esc(au.why):""}</small></div>
      <select data-ips="${x.id}" class="pin" style="flex:0 0 auto;min-width:0" aria-label="Stato"><option value="">${au?"automatico":"—"}</option>${Object.entries(IP_ST).map(([k,v])=>`<option value="${k}"${x.st===k?" selected":""}>${v[0]}</option>`).join("")}</select></div>`;}).join("");
  const no=p.ipotesi.filter(x=>(x.st&&x.st!=="da"?x.st:(ipAuto(x)||{}).st)==="no").length;
  return `<div class="card k-pens"><h3>🧪 Le ipotesi della scheda${no?` <span class="pill warn">${no} superate</span>`:""}</h3>${rows}<p class="lbl" style="margin:8px 0 0">Lo stato cambia da solo quando escono i dati ufficiali (novità delle 13, 17 e 23), dalle Licenze e dal Cedolino; puoi anche fissarlo a mano. Un’ipotesi superata vuol dire che le cifre della scheda vanno riviste.</p></div>`;}
/* ---------- 🩺 Esito del C.M.O. e domanda di congedo ---------- */
const ESITI=[["","—"],["idoneo","Idoneo"],["limitazioni","Idoneo con limitazioni"],["non","Non idoneo al servizio"],["altro","Altro (vedi nota)"]];
function pensEsito(){const p=PENS(),E=p.esito,lv=n=>p.leve.find(l=>+l.n===n);
  const link=[[6,"Trattamento privilegiato"],[7,"Accesso all’ausiliaria"],[12,"Domanda di congedo"]].map(([n,t])=>{const l=lv(n);return l?`<span class="pill ${(LV_ST[l.stato]||LV_ST.da)[1]}">Leva ${n} · ${(LV_ST[l.stato]||LV_ST.da)[0]}</span>`:"";}).join(" ");
  const hint=E.esito==="limitazioni"||E.esito==="non"?`<div class="warnbox" style="margin-top:8px">Con questo esito la scheda indica: ausiliaria preclusa (il moltiplicatore spetta di diritto) e possibile istanza di trattamento privilegiato entro due anni dal congedo (leva 6, termine ${cessAt()?fmt((+cessAt().slice(0,4)+2)+cessAt().slice(4),{day:"numeric",month:"long",year:"numeric"}):"due anni dopo il congedo"}). Da verificare con il patronato.</div>`:E.esito==="idoneo"?`<div class="warnbox" style="margin-top:8px;background:var(--pens-bg);border-color:var(--pens)">Con l’idoneità la scelta fra riserva e ausiliaria resta aperta: la categoria indicata nella domanda decide il moltiplicatore (leva 7).</div>`:"";
  return `<div class="card k-pens"><h3>🩺 C.M.O. e domanda di congedo</h3><div class="form">
    <label>Esito del verbale C.M.O. (Commissione Medica Ospedaliera)<select data-es="esito">${ESITI.map(([k,t])=>`<option value="${k}"${(E.esito||"")===k?" selected":""}>${t}</option>`).join("")}</select></label>
    <label>Data del verbale<input type="date" data-es="dVerb" value="${esc(E.dVerb||"")}"></label>
    <label>Categoria scelta nella domanda<select data-es="cat"><option value="">—</option><option value="riserva"${E.cat==="riserva"?" selected":""}>Riserva (mod. 1/A età-ris)</option><option value="ausiliaria"${E.cat==="ausiliaria"?" selected":""}>Ausiliaria (mod. 1/A età-aus)</option></select></label>
    <label>Protocollo della domanda di congedo<input data-es="prot" maxlength="60" value="${esc(E.prot||"")}" placeholder="numero del Comando Regionale"></label>
    <label>Data di presa in carico<input type="date" data-es="dProt" value="${esc(E.dProt||"")}"></label>
    <label class="wide">Note sul verbale<input data-es="nota" maxlength="240" value="${esc(E.nota||"")}" placeholder="infermità riconosciute, limitazioni, prossimi passi…"></label></div>
    <p class="lbl" style="margin:8px 0 0">Collegate: ${link}</p>${hint}</div>`;}
function esitoApply(p){const E=p.esito,lv=n=>p.leve.find(l=>+l.n===n);
  if(E.prot){const a=p.adem.find(x=>/Domanda di congedo presentata/.test(x.t));if(a)a.nota="prot. "+E.prot+(E.dProt?" "+art("del",E.dProt)+fmt(E.dProt,{day:"numeric",month:"short",year:"numeric"}):"");const l=lv(12);if(l&&l.stato!=="fatta")l.stato="fatta";}
  if(E.cat){const l=lv(7);if(l){if(E.cat==="riserva"&&(l.stato==="da"||!l.stato))l.nota=l.nota||"categoria scelta: riserva";}}
  if(E.esito==="limitazioni"||E.esito==="non"){const l=lv(6);if(l&&l.stato==="no")l.stato="da";if(l&&!l.d&&cessAt())l.d=(+cessAt().slice(0,4)+2)+cessAt().slice(4);}}
/* ---------- 📋 Documenti attesi ---------- */
function pensDocAttesi(){const p=PENS(),L=p.docAttesi;if(!L.length)return "";const files=p.files||[],n=L.filter(d=>d.ok).length;
  return `<div class="card k-pens"><h3>📋 Documenti attesi <span class="lbl" style="margin-left:auto;font-weight:600">${n}/${L.length}</span></h3>${L.map(d=>{const f=d.file&&files.find(x=>x.id===d.file);
    return `<div class="row"><button class="chk${d.ok?" done":""}" data-dak="${d.id}" aria-label="Segna">✓</button><div class="grow${d.ok?" lbl":""}"><b>${esc(d.t)}</b><small>${esc(d.da||"")}${d.quando?" · "+esc(d.quando):""}${f?" · 📎 "+esc(f.n):""}</small></div>
      ${f?`<button class="btn sm" data-pfo2="${f.id}">Apri</button>`:`<label class="btn sm" style="cursor:pointer">📎<input type="file" data-daf="${d.id}" accept="application/pdf,image/*" hidden></label>`}</div>`;}).join("")}
    <p class="lbl" style="margin:8px 0 0">Spunta quando lo hai; con 📎 alleghi direttamente il PDF o la foto (resta su questo iPad; entrano nella copia su File/iCloud e nella copia automatica cifrata (se il totale non supera circa 8 MB), non nelle copie giornaliere del dispositivo).</p></div>`;}
/* ---------- 🗓️ linea del tempo: tappe vicine raggruppate, verticale sul telefono ---------- */
/* 🗓️ linea del tempo accanto al titolo (3/11/2026): solo la linea con le date e «oggi»; toccando una tappa compare la descrizione */
function pensTlLine(){const L=pensTappe();if(!L.length)return "";const t=today(),s=L.find(x=>x.id===pensTp);
  const d0=t.slice(0,7)+"-01",dMax=ymAdd(csFineYM(),1)+"-01",dUlt=L.reduce((m,x)=>{const e=x.a||x.da;return e>m?e:m;},add(t,150)),dFit=ymAdd(dUlt.slice(0,7),3)+"-01",d1=dFit<dMax?dFit:dMax, /* 9/12/2026: la linea finisce poco dopo l'ultima tappa (al più tardi dove finiva prima), così le tappe non si ammassano a sinistra */W=Math.round(Math.max(600,Math.min(1148,(window.innerWidth||1000)-40))),H=92,  /* 9/12/2026: larghezza vera (sotto la testata la linea va a tutta pagina): le date restano a 13 px */X=q=>24+(W-48)*Math.max(0,Math.min(1,diff(d0,q)/diff(d0,d1)));
  const sh=(d,y)=>fmt(d,{day:y?undefined:"numeric",month:"short",year:"2-digit"});
  let g=`<line x1="24" x2="${W-24}" y1="44" y2="44" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/><line x1="24" x2="${X(t)}" y1="44" y2="44" stroke="var(--pens)" stroke-width="4" stroke-linecap="round"/>`;
  const groups=[];L.forEach(x=>{const cx=x.a?(X(x.da)+X(x.a))/2:X(x.da),gr=groups.find(q=>Math.abs(q.cx-cx)<40);if(gr)gr.L.push(x);else groups.push({cx,L:[x]});});
  L.forEach(x=>{const a=X(x.da),b=x.a?X(x.a):a,on=pensTp===x.id;g+=x.a?`<rect x="${a}" y="39" width="${Math.max(6,b-a)}" height="10" rx="5" fill="var(--pens)" opacity="${on?1:.45}" data-tp="${x.id}" style="cursor:pointer"/>`:`<circle cx="${a}" cy="44" r="${on?8:6}" fill="var(--pens)" stroke="var(--card)" stroke-width="2" data-tp="${x.id}" style="cursor:pointer"/>`;});
  groups.forEach((gr,i)=>{const n=gr.L.length;gr.L.forEach((x,j)=>{const cx=gr.cx+(n>1?(j-(n-1)/2)*26:0),on=pensTp===x.id;
    g+=`<text x="${cx}" y="26" font-size="${on?22:19}" text-anchor="middle" data-tp="${x.id}" style="cursor:pointer">${x.ic||"•"}</text>`;});
    const x=gr.L[0];g+=`<text x="${gr.cx<90?Math.max(4,gr.cx-12):gr.cx>W-90?Math.min(W-4,gr.cx+12):gr.cx}" y="${i%2?84:68}" font-size="13" text-anchor="${gr.cx<90?"start":gr.cx>W-90?"end":"middle"}" fill="${gr.L.some(z=>z.id===pensTp)?"var(--pens)":"var(--muted)"}" font-weight="${gr.L.some(z=>z.id===pensTp)?800:600}" data-tp="${x.id}" style="cursor:pointer">${sh(x.da,x.a)}${x.a?"–"+fmt(x.a,{month:"short",year:"2-digit"}):""}${n>1?" +"+(n-1):""}</text>`;});
  g+=`<circle cx="${X(t)}" cy="44" r="7" fill="var(--cal)" stroke="var(--card)" stroke-width="2"/><text x="${X(t)<90?Math.max(4,X(t)-10):X(t)}" y="${groups.some((q,i)=>!(i%2)&&Math.abs(q.cx-X(t))<60)?84:68}" font-size="13" text-anchor="${X(t)<90?"start":"middle"}" fill="var(--cal)" font-weight="800">oggi</text>`;
  const det=s?`<div class="pn-tld"><b>${s.ic||""} ${esc(s.t)}</b> <span class="lbl">· ${sh(s.da,s.a)}${s.a?" – "+fmt(s.a,{month:"short",year:"numeric"}):""}${s.nota?" · "+esc(s.nota):""}</span></div>`:"";
  return `<div class="pn-tl"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Linea del tempo: tocca una tappa">${g}</svg>${det}</div>`;}
function pensTimeline2(){const L=pensTappe();if(!L.length)return "";const t=today(),narrow=window.innerWidth<640,s=L.find(x=>x.id===pensTp);
  const det=s?`<p style="margin:8px 2px 0"><b>${s.ic||""} ${esc(s.t)}</b>${s.nota?` <span class="lbl">· ${esc(s.nota)}</span>`:""}</p>`:"";
  if(narrow){const items=L.map(x=>({k:x.da,x})).concat([{k:t,oggi:1}]).sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:(a.oggi?-1:1));
    return `<div class="card k-pens"><h3>🗓️ Linea del tempo</h3><div class="vtl">${items.map(it=>it.oggi?`<div class="vt oggi"><i></i><b>Oggi</b><small>${fmt(t,{day:"numeric",month:"short",year:"numeric"})}</small></div>`:
      `<button class="vt${it.k<t?" past":""}${pensTp===it.x.id?" sel":""}" data-tp="${it.x.id}"><i></i><span class="ic">${it.x.ic||"•"}</span><span class="tx"><b>${esc(it.x.t)}</b><small>${fmt(it.x.da,{day:it.x.a?undefined:"numeric",month:"short",year:"numeric"})}${it.x.a?" – "+fmt(it.x.a,{month:"short",year:"numeric"}):""}${pensTp===it.x.id&&it.x.nota?" · "+esc(it.x.nota):""}</small></span></button>`).join("")}</div></div>`;}
  const d0=today().slice(0,7)+"-01",d1=ymAdd(csFineYM(),1)+"-01",W=1000,H=96,X=q=>20+(W-40)*Math.max(0,Math.min(1,diff(d0,q)/diff(d0,d1)));
  let svg=`<line x1="20" x2="${W-20}" y1="62" y2="62" stroke="var(--line)" stroke-width="4" stroke-linecap="round"/>`+[1,2,3].map(k=>(+d0.slice(0,4)+k)+"-01-01").filter(y=>y<d1).map(y=>`<line x1="${X(y)}" x2="${X(y)}" y1="54" y2="70" stroke="var(--muted)"/><text x="${X(y)}" y="88" font-size="13" text-anchor="middle" fill="var(--muted)">${y.slice(0,4)}</text>`).join("")
    +`<line x1="20" x2="${X(t)}" y1="62" y2="62" stroke="var(--pens)" stroke-width="4" stroke-linecap="round"/><circle cx="${X(t)}" cy="62" r="6" fill="var(--cal)"/><text x="${X(t)}" y="88" font-size="12" text-anchor="middle" fill="var(--cal)" font-weight="700">oggi</text>`;
  /* le icone di tappe a meno di 34 punti l'una dall'altra vanno in un gruppo, una sopra l'altra */
  const groups=[];L.forEach(x=>{const cx=x.a?(X(x.da)+X(x.a))/2:X(x.da),g=groups.find(g=>Math.abs(g.cx-cx)<34);if(g){g.L.push(x);}else groups.push({cx,L:[x]});});
  L.forEach(x=>{const a=X(x.da),b=x.a?X(x.a):a,sel=pensTp===x.id;svg+=x.a?`<rect x="${a}" y="56" width="${Math.max(6,b-a)}" height="12" rx="6" fill="var(--pens)" opacity="${sel?1:.5}" data-tp="${x.id}" style="cursor:pointer"/>`:`<circle cx="${a}" cy="62" r="${sel?8:6}" fill="var(--pens)" stroke="var(--card)" stroke-width="2" data-tp="${x.id}" style="cursor:pointer"/>`;});
  groups.forEach(g=>g.L.forEach((x,j)=>{svg+=`<text x="${g.cx+(g.L.length>1?(j-(g.L.length-1)/2)*24:0)}" y="${40-(j%2)*0}" font-size="${pensTp===x.id?22:19}" text-anchor="middle" data-tp="${x.id}" style="cursor:pointer">${x.ic||"•"}</text>`;}));
  return `<div class="card k-pens" style="padding-bottom:10px"><h3>🗓️ Linea del tempo</h3><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Linea del tempo dal 2026 al 2029">${svg}</svg>
    <div class="btns" style="margin-top:4px">${L.map(x=>`<button class="btn sm${pensTp===x.id?" pri":""}" data-tp="${x.id}">${x.ic||""} ${fmt(x.da,{day:x.a?undefined:"numeric",month:"short",year:"2-digit"})}${x.a?"–"+fmt(x.a,{month:"short",year:"2-digit"}):""}</button>`).join("")}</div>
    ${det||`<p class="lbl" style="margin:8px 2px 0">Tocca una tappa per i dettagli.</p>`}</div>`;}
function bindPens3(p,num){const R=()=>render();
  document.querySelectorAll("[data-ips]").forEach(s=>s.onchange=()=>{const x=p.ipotesi.find(y=>y.id===s.dataset.ips);if(x){x.st=s.value;save();R();}});
  document.querySelectorAll("[data-es]").forEach(i=>i.onchange=()=>{p.esito[i.dataset.es]=i.value.trim();esitoApply(p);save();R();toast("Salvato");});
  document.querySelectorAll("[data-dak]").forEach(b=>b.onclick=()=>{const d=p.docAttesi.find(x=>x.id===b.dataset.dak);if(d){d.ok=d.ok?"":today();save();R();}});
  document.querySelectorAll("[data-daf]").forEach(inp=>inp.onchange=async()=>{const f=inp.files&&inp.files[0],d=p.docAttesi.find(x=>x.id===inp.dataset.daf);inp.value="";if(!f||!d)return;if(f.size>15*1024*1024)return toast("File troppo grande (massimo 15 MB)");
    const id=uid();try{await kv("readwrite","pf-"+id,f);}catch(e){return toast("Non riesco a salvare il file su questo iPad");}
    p.files.push({id,n:f.name||d.t,type:f.type||"",size:f.size,at:new Date().toISOString()});d.file=id;d.ok=d.ok||today();save();R();toast("📎 "+d.t+" allegato");if(window.__pfRefresh)window.__pfRefresh();});
  bindCassa(p,num);
}

/* ---------- 🔄 Scheda che si aggiorna da sola ----------
   File pubblico «scheda-pensione.cifrata.json» (AES-256-GCM). La chiave (32 byte, base64url) sta solo su questo iPad
   in «pn-scheda-chiave», fuori dalle copie: senza chiave il file è illeggibile. Arriva con il collegamento …/licenze/#sk=<chiave>
   (la parte dopo # non lascia mai l'iPad) o incollata a mano. Lo aggiornano Claude e l'attività di ogni notte
   (strumenti/scheda_cifrata.py); qui si unisce con pensMerge: spunte, note, importi reali, esito e documenti restano. */
const SK_KEY="pn-scheda-chiave",SK_META="pn-scheda-meta",SK_AAD="pianificazione-scheda-v1";let skBusy=false;
const skKey=()=>{try{return localStorage.getItem(SK_KEY)||"";}catch(e){return "";}};
const skMeta=()=>lsJ(SK_META)||{};
const skSetMeta=m=>{try{localStorage.setItem(SK_META,JSON.stringify(Object.assign(skMeta(),m)));}catch(e){}};
function b64u(s){s=String(s).replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function skValid(k){try{return /^[A-Za-z0-9_-]{43}$/.test(k)&&b64u(k).length===32;}catch(e){return false;}}
function skFromHash(k){try{k=decodeURIComponent(k||"").trim();}catch(e){k="";}
  if(!skValid(k)){setTimeout(()=>toast("Il collegamento della scheda non è valido"),700);return;}
  try{localStorage.setItem(SK_KEY,k);localStorage.removeItem(SK_META);}catch(e){}pensV="doc";try{sessionStorage.setItem("pn-pensv","doc");}catch(e){}
  setTimeout(()=>schedaFetch(true),400);}
async function skOpen(o,k){const key=await crypto.subtle.importKey("raw",b64u(k),"AES-GCM",false,["decrypt"]);
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64u(o.iv),additionalData:new TextEncoder().encode(SK_AAD)},key,b64u(o.ct));
  return JSON.parse(new TextDecoder().decode(pt));}
async function schedaFetch(force){const k=skKey();if(!k||skBusy||navigator.onLine===false)return;const M=skMeta();
  if(!force&&M.checked&&Date.now()-new Date(M.checked).getTime()<30*60e3)return;
  skBusy=true;let err="";
  try{let o;try{const r=await fetch("scheda-pensione.cifrata.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw 0;o=await r.json();}catch(e){err="rete";throw e;}
    if(!o||o.app!=="pianificazione-scheda-cifrata"||!o.iv||!o.ct){err="file";throw 0;}
    const mine=P.pens&&+P.pens.rev||0;
    if(o.rev>mine){let s;try{s=await skOpen(o,k);}catch(e){err="chiave";throw e;}
      if(!s||s.app!=="pianificazione-pensione"||!s.pens||s.v!==o.rev){err="file";throw 0;}
      pensMerge(s.pens);P.pens.rev=o.rev;P.pens.revAt=o.updated;save();
      toast("🎖️ Scheda pensione aggiornata (rev. "+o.rev+")");}
    skSetMeta({checked:new Date().toISOString(),pub:o.rev,err:""});}
  catch(e){skSetMeta({checked:new Date().toISOString(),err:err||"rete"});if(force)toast(err==="chiave"?"La chiave non apre la scheda":err==="file"?"Il file della scheda non è valido":"Scheda non raggiungibile ora");}
  finally{skBusy=false;if(cur==="pens"||cur==="cal")softRender();}}
function skCard(){const k=skKey(),M=skMeta(),p=P.pens||{},when=s=>s?new Date(s).toLocaleString("it-IT",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):"";
  if(!k)return `<div class="card k-pens"><h3>🔄 Aggiornamento automatico della scheda</h3><p class="lbl" style="margin-top:0">Apri il collegamento della scheda oppure incolla qui la chiave: da quel momento la scheda si aggiorna da sola quando cambia, e le tue spunte, note e importi restano. La chiave resta solo su questo iPad.</p>
    <div class="form"><label>Chiave della scheda<input id="skIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="43 caratteri"></label></div><div class="btns"><button class="btn sm pri" data-sk="on">Attiva</button></div></div>`;
  const err=M.err==="chiave"?"⚠️ La chiave non apre la scheda pubblicata: disattiva e incolla la chiave nuova.":M.err==="file"?"⚠️ Il file pubblicato non è valido: riprovo al prossimo controllo.":M.err==="rete"?"Ultimo controllo senza rete: riprovo da solo.":"";
  const mods=(p.modifiche||[]).slice(-6).reverse();
  return `<div class="card k-pens"><h3>🔄 Aggiornamento automatico della scheda</h3>
    <div class="row"><span class="pill pens">rev. ${esc(String(p.rev||"—"))}</span><div class="grow"><b>Attivo</b><small>${p.revAt?"scheda del "+when(p.revAt)+" · ":""}${M.checked?"controllata il "+when(M.checked):"non ancora controllata"}</small></div><button class="btn sm" data-sk="now">Controlla ora</button></div>
    ${err?`<p class="lbl" style="color:var(--scad)">${err}</p>`:""}
    ${mods.length?`<details data-k="skmod"><summary>Ultime modifiche della scheda</summary>${mods.map(m=>`<div class="row"><span class="pill">rev. ${esc(String(m.rev))}</span><div class="grow">${esc(m.t||"")}<small>${when(m.at)}${/^https:\/\//.test(m.fonte||"")?` · <a href="${esc(m.fonte)}" target="_blank" rel="noopener">fonte</a>`:""}</small></div></div>`).join("")}</details>`:""}
    <p class="lbl" style="margin:8px 0 0">Controllo a ogni apertura (al massimo ogni mezz’ora). Le modifiche arrivano da Claude e dall’attività di ogni notte.</p>
    <div class="btns"><button class="btn sm" data-sk="off">Disattiva</button></div></div>`;}
function bindSk(){document.querySelectorAll("[data-sk]").forEach(b=>b.onclick=()=>{const a=b.dataset.sk;
  if(a==="on"){const i=$("skIn"),v=(i&&i.value||"").trim();if(!skValid(v))return toast("La chiave non è valida (43 caratteri)");try{localStorage.setItem(SK_KEY,v);localStorage.removeItem(SK_META);}catch(e){}schedaFetch(true);render();}
  else if(a==="now")schedaFetch(true);
  else if(a==="off"){if(!confirm("Disattivare l’aggiornamento automatico? La scheda resta com’è su questo iPad."))return;try{localStorage.removeItem(SK_KEY);localStorage.removeItem(SK_META);}catch(e){}render();}});}
