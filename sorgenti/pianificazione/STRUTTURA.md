# Pianificazione — com'è organizzato il progetto

Pubblicato in `https://f6kd4bp6sr-stack.github.io/mie-app/licenze/` (indirizzo invariato: icona e dati restano).

```
pian/
├── build.py        costruisce out/licenze/ (barra comune, menu in alto, dati Licenze condivisi, versione)
├── deploy.sh       pubblica solo la cartella /licenze/ del sito
├── pagine/
│   ├── index.html     🏠 Pianificazione: menu ☀️ Oggi · 🧭 Piano · 📆 Calendario · 💶 Soldi · 🧘 Benessere · 📚 Imparare · 🧰 Altro
│   │                  (Calendario: Giorno/Settimana/Mese/Anno/Scadenze, con famiglia e benessere; Impostazioni: blocco, Calendario dell'iPad, copie)
│   ├── licenze.html   📅 Licenze (prima era index.html)
│   ├── taichi.html    🧘 Tai Chi, con 🌸 Ikigai (dati e codice da sezioni/ikigai_tc.js e metodo_dati.json)
│   ├── cassaforte.html 🔐 Cassaforte (documenti cifrati; lettera sigillata del Diario)
│   └── progressi.html 📊 Progressi di «Il mio mondo»
├── comune/blocco.html blocco con Face ID (passkey WebAuthn) inserito in testa a ogni pagina
├── comune/tema.css   tema comune: colore di ogni app nel menu in alto, riquadri morbidi di Licenze e Progressi
├── sezioni/calendario.js 📆 Calendario: viste Giorno/Settimana/Mese/Anno; un giorno si modifica da qui e la modifica
│                     va nella sezione di origine (Licenze `licenze-…-v1` + database `stato`, Scadenze,
│                     Famiglia, Benessere, Tai Chi `tc_sessions`); istruzioni del Calendario iPad dietro un pulsante;
│                     attività fisse della famiglia (ogni 1 o 2 settimane, fino a, pause)
├── sezioni/pensione.js 🎖️ Pensione (`pn-v1` → `pens`): adempimenti (nel Calendario e nel file .ics), leve, cifre stimate/reali,
│                     incassi, 💶 cassa da oggi a due anni dopo la decorrenza (`pens.mov` entrate e uscite una tantum o ricorrenti, anche nel Calendario e nel file .ics; `pens.cassa`: `ini` partenza, `saldi` saldo vero di fine mese, `punti` saldi veri a una data, `spunte`, `sposta`), documenti (`pf-…`); si carica dal file privato «scheda pensione»
├── strumenti/         NOVITA.md (istruzioni dell'agente della notte (1:01), anche volontariato del lunedì), STAMPA.md (istruzioni della Stampa di oggi, giri delle 5:01 e 13:01), CORSI.md (ricerca dei corsi),
│                     verifica_novita.py (novità), verifica_ikigai.py (capitoli dell'Ikigai, a ogni build), verifica_occasioni.py, verifica_corsi.py e verifica_cultura.py (a ogni build), verifica_stampa.py (Stampa di oggi),
│                     scheda_cifrata.py (apre, chiude e verifica la scheda cifrata; chiave solo in SCHEDA_CHIAVE)
├── statici/occasioni-torino.json  volontariato a Torino per l'Ikigai nel Tai Chi (pubblico; lo ricontrolla l'attività il lunedì; strumenti/verifica_occasioni.py)
├── statici/news-pensione.json  novità pubbliche su contratto e pensione GdF (aggiornate ogni notte alle 1:01 con fonti e un breve registro degli ultimi 6 controlli; non cambiano la versione)
├── statici/scheda-pensione.cifrata.json  scheda pensione CIFRATA (AES-256-GCM, chiave casuale mai nel repository): l'iPad la scarica,
│                     la apre con la chiave `pn-scheda-chiave` e la unisce da sola (spunte, note, importi reali restano); non cambia la versione
├── sezioni/diario.js 📓 Diario del passaggio (`pn-diario-v1`, fuori da `pn-v1`: dal 7/11/2026 parti 📝 Giorno, ⏳ Tappe e lettera, 🔁 Rileggi; note dei giorni in `giorni["AAAA-MM-GG"]`; restano nei dati, senza interfaccia, `sett` (risposte settimanali, si rileggono), `idee`, `prove`, `insieme`); domande in `sezioni/diario_domande.json` (autore + revisore); solo nella copia automatica cifrata, mai nella copia su file
├── sezioni/cultura.js 🤖 Cultura digitale (`pn-v1` → `cd`: fatte, lette, srs, novVisto, lib = letture da leggere o lette; livello 1 tolto il 27/10/2026, livelli dal file); schede in `sezioni/cultura_dati.json`, novità in `statici/cultura-novita.json` (attività programmata, primo giro del mese); controllo `strumenti/verifica_cultura.py` (parte nel build)
├── sezioni/cultura_img.js 🖼️ disegni di Cultura digitale (uno per scheda + introduzione, 8/11/2026): build.py li aggiunge a `cultura-dati.js` (caricato al bisogno); schede, letture e novità sono riquadri a 2 colonne, chiusi all'inizio, stato in `pn-fold` (chiavi `cd|s:…`, `cd|l:…`, `cd|n:…`)
├── sezioni/stampa.js 🗞️ Stampa di oggi: legge `statici/stampa-oggi.json` (copia in `pn-stampa`, aperte in `pn-stampa-lette`); il file lo scrive l'attività programmata alle 5:01 («mattina») e alle 13:01 («pomeriggio») seguendo `strumenti/STAMPA.md`; controllo `strumenti/verifica_stampa.py`
├── ⚡ apertura più veloce (7/11/2026): build.py mette i dati di Cultura (`cultura-dati.js`) e il codice di Investimenti (`investimenti.js`) in file a parte, caricati da `lazyJS` solo quando servono (in cache per l'uso senza rete)
├── sezioni/tempo.js 🎟️ Tempo libero (7/11/2026; `pn-v1` → `tl.voci`): liste libri, film e serie, teatro e concerti, musica e podcast, cose da fare (voglio → in corso → fatto, stelle, «che cosa mi resta»); data → Scadenze (id `tl-…`), costo → prova nella Cassa (uscita `tl-…`); «In programma a Torino» e ➕ Voglio andarci dalle sezioni spettacoli/concerti/eventi della Stampa; spunti nelle Prove del Diario; catalogo BCT https://bct.comperio.it/
├── sezioni/investimenti.js 🌱 Investimenti (`pn-v1` → `inv`: prof, ris, som, deb, sim, ipo): legge Cassa e scheda della Pensione,
│                     tassi da `news-pensione.json` → `mercati` (aggiornati dall’attività) o scritti a mano
├── sezioni/metodo_dati.json  contiene solo la chiave `ikigai` (capitoli della scheda 🌸 Ikigai); inserito nel Tai Chi dal build
├── sezioni/ikigai_tc.js  🌸 Ikigai nel Tai Chi: codice, illustrazioni (IKI_IMG), volontariato a Torino
├── sezioni/pratiche.js solo il visore dei file usato dalla Pensione (l'interfaccia di 🗂️ Pratiche è stata tolta il 7/11/2026; i dati `pn-v1` → `prat` e i file `pf-…` restano nelle copie)
│                     file allegati nel database `licenze-…`, chiavi `pf-…` (non vanno nella copia su iCloud)
├── sezioni/piano.js 🧭 Piano (`pn-v1` → `piano`): revisione della settimana, lista unica «Da fare» (le cose aggiunte qui si modificano ✏️ e si tolgono 🗑️), la strada fino al 2029, soldi dal congedo (riassunto della Cassa), primo anno
├── sezioni/casa.js 🏠 casa a disegni in cima a Oggi (9/12/2026): icone a tratto `ICO` (menu SECT e linguette dei gruppi), disegni delle tessere `HZ_ART`,
│                     dati vivi `hzDati()` (solo letture di funzioni esistenti: piItems, cassaCalc, licCalc/absBlocks, tcSessions, diaHasNota, stData, `cf-avvisi-v1` → n),
│                     tessere `HZ_T` (grandi) e `HZ_MIN` (piccole), scorciatoie ⚡ Adesso `HZ_REGOLE`, passaggio animato `hzApri` (View Transitions o dissolvenza),
│                     `go(k,true)` = pushState (Indietro torna a Oggi); il build lo aggiunge dopo riordino.js (poi testate.js e mappa.js) e mette in <head> di index, licenze, taichi e progressi
│                     fase 2: `HZ_D` = un dato per chiave (tessera e testata leggono lo stesso valore), `hzSaldoVis()` (interruttore del saldo), classi `hz-aa1/2` (grandezza del testo),
│                     il passaggio atterra su `#main .tt-art` (Investimenti e Cultura si caricano prima, al massimo 450 ms)
│                     `@view-transition{navigation:auto}` (solo senza «Riduci movimento»; la Cassaforte no)
├── sezioni/testate.js 🖼️ testate illustrate delle sezioni (9/12/2026, fase 2): `ttSpec(k)` (disegno, colore, cifre: solo letture di HZ_D e di funzioni esistenti),
│                     `ttHead(k)` (HTML), `ttMetti(main, html)` (prende il posto dell'<h1>, porta dentro la riga `p.sub`, sta subito sotto le linguette del gruppo),
│                     `ttMostra`/`ttHa(id)` (le sezioni tolgono i doppioni: cess, ris, som, liq, cdK, auBig, cnBig, stEd, stN). render() in index la chiama in try/catch
│                     PRIMA della vista; se fallisce, la sezione si ridisegna senza testata e con tutti i suoi riquadri
├── sezioni/mappa.js 🗺️ mappa del percorso nel Piano (9/12/2026): `mpTappe()` (tappe già calcolate, con tipo `MP_TIPI` e destinazione `MP_GO`), `mpMappa()` (SVG della strada
│                     senza scritte + colonne HTML), `mpDet()` (riquadro del dettaglio o del mese), `mpBind()`, `piStradaV()` (Mappa/Elenco; se la mappa dà errore, l'Elenco)
├── sezioni/riordino.js 🧭 menu a 7 voci: Soldi, Benessere, Imparare e Altro raccolgono le sezioni di prima come linguette (stessi dati e indirizzi); Archivio di Auto e Licenze scadute
├── sezioni/auto.js 🚗 Auto (`P.auto`): riconsegna del noleggio, checklist, confronto dei costi
├── sezioni/condominio.js 🏢 Condominio (`P.condo`): spese, rendiconto e storico da un file «pianificazione-condominio» caricato a mano (nel codice nessun dato)
├── sezioni/corsi.js 🎓 Corsi online (`P.corsi`): lista da `sezioni/corsi_dati.json`, controllata a ogni build da `strumenti/verifica_corsi.py`; istruzioni di ricerca in `strumenti/CORSI.md`
├── sezioni/cultura_dati.json, sezioni/diario_domande.json, sezioni/metodo_dati.json  dati inseriti nelle pagine dal build
├── comune/barra.html  riga in fondo a ogni pagina (si apre al tocco): aggiornamenti, copie giornaliere, copia su File/iCloud, copia automatica
├── tools/sorgenti_pubbliche.py  copia queste sorgenti in /sorgenti/pianificazione/ del repository (con controllo dei dati personali)
└── statici/           icone, manifest, service worker (cache anche di `metodo.html`), jsQR, qrcode.js, mondo-sync.js (usato da «Il mio mondo»), `metodo.html` (rimando al Tai Chi), `stampa-oggi.json`, `cultura-novita.json`, `news-pensione.json`, `occasioni-torino.json`, `scheda-pensione.cifrata.json`, `version.json` (riscritta dal build)
```
Disegni delle sezioni: le strisce esplicative `SEC_IMG` (index, blocco `/*@IMG-NUOVE*/`) e `CN_IMG` (condominio.js) dal 9/12/2026 stanno sotto la testata nel riquadro richiudibile «🖼️ Come funziona» (`secCome()` chiamata da render() in try/catch; chiuso tranne Investimenti; stato in `pn-fold` con chiave `<sezione>|come-<sezione>`). Nuovo campo facoltativo in `pn-v1`: `oggiSaldo` (false = saldo nascosto nella pagina Oggi).

Segnaposto nelle pagine: `<!--@NAV-->` (menu), `<!--@BARRA-->` (barra comune), `/*@LICENZE_DATI*/` (festivi e valori iniziali presi dalla pagina Licenze), `/*@CONTI*/` (nome rimasto: sezioni/calendario.js + pratiche.js + pensione.js + diario, cultura, stampa, auto, condominio, corsi, tempo, piano, riordino; i Conti non esistono più), `/*@VCENA*/` in progressi (domande per la cena, prese da index.html).

Dati sul dispositivo: Licenze `licenze-…-v1`, Tai Chi `tc_*`, Progressi `prog-*` (con il diario di «Il mio mondo»), Pianificazione `pn-v1` (note dei giorni in `dn`), vista del calendario `pn-calv`, copie `pn-lastSnap`, `pn-lastBackup`, `pn-copia-cloud`, blocco `pn-lock`; copia nel database `licenze-…` (kv). Tutte le sezioni entrano nelle copie giornaliere e nel file su iCloud.
Regola: nessun dato personale nel codice (il sito è pubblico).

Collegamento della scheda: `#sk=<chiave>` salva la chiave della scheda cifrata su questo iPad, la toglie subito dall'indirizzo e apre Pensione → Documenti.

Ripristini: da una copia si scarta sempre `conti` dall'oggetto `pn-v1` prima di scriverlo (Conti cancellati il 3/12/2026). La Cassaforte si ferma da sola se la pagina è incorniciata in un altro sito (`top!==self`).

Vecchi indirizzi: `#oggi` e `#ben` aprono il Calendario sul giorno di oggi, `#fam` la vista Settimana, `#scad` la vista Scadenze, `#sic` le Impostazioni, `#conti` e `#prat` (tolte) Oggi.

Colori delle sezioni (variabili in `pagine/index.html`): `--cal` blu, `--scad` rosso, `--prat` arancio, `--fam` viola, `--ben` verde acqua, `--lic` terracotta, `--mondo` rosa, `--ipad` ardesia, `--set` grigio. Un riquadro prende il colore con la classe `k-<sezione>`.

Sito condiviso: `statici/fisica.html` e `statici/semestre.html` sono i rimandi alla app separata Semestre filtro (`/semestre/`): vanno lasciati. La copia senza internet usa solo cache `licenze-…`.
