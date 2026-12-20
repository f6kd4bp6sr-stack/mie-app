# Pianificazione — com'è organizzato il progetto

Pubblicato in `https://f6kd4bp6sr-stack.github.io/mie-app/licenze/` (indirizzo invariato: icona e dati restano).

```
pian/
├── build.py        costruisce out/licenze/ (barra comune, menu in alto, dati Licenze condivisi, versione)
├── deploy.sh       pubblica solo la cartella /licenze/ del sito
├── pagine/
│   ├── index.html     🏠 Pianificazione: menu ☀️ Oggi · 🧭 Piano · 📆 Calendario · 💶 Soldi · 😊 Benessere · 📚 Imparare · 🧰 Altro
│   │                  (Calendario: Giorno/Settimana/Mese/Anno/Scadenze, con famiglia e benessere; Impostazioni: blocco, Calendario dell'iPad, copie)
│   ├── licenze.html   📅 Licenze (prima era index.html)
│   ├── taichi.html    🧘 Tai Chi, con 🌸 Ikigai (dati e codice da sezioni/ikigai_tc.js e metodo_dati.json)
│   ├── cassaforte.html 🔐 Cassaforte (documenti cifrati; lettera sigillata del Diario)
│   ├── progressi.html 📊 Progressi di «Il mio mondo»
│   └── contratto.html 🧾 Contratto 2025-2027 · il mio cedolino (simulatore; dati in sezioni/contratto_dati.json, segnaposto `/*@CONTRATTO_DATI*/null`)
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
├── sezioni/cultura.js 🤖 Cultura digitale (`pn-v1` → `cd`: fatte, lette, srs, novVisto, lib = letture da leggere o lette; il livello 1 «Base» generale è stato tolto il 27/10/2026; oggi il livello 1 «Base» resta solo per 💻 Programmare app, 6 schede dall'8/11/2026; livelli dal file); schede in `sezioni/cultura_dati.json`, novità in `statici/cultura-novita.json` (attività programmata, primo giro del mese); controllo `strumenti/verifica_cultura.py` (parte nel build)
├── sezioni/cultura_img.js 🖼️ disegni di Cultura digitale (uno per scheda + introduzione, 8/11/2026): build.py li aggiunge a `cultura-dati.js` (caricato al bisogno); schede, letture e novità sono riquadri a 2 colonne, chiusi all'inizio, stato in `pn-fold` (chiavi `cd|s:…`, `cd|l:…`, `cd|n:…`)
├── sezioni/stampa.js 🗞️ Stampa di oggi: legge `statici/stampa-oggi.json` (copia in `pn-stampa`, aperte in `pn-stampa-lette`); il file lo scrive l'attività programmata alle 5:01 («mattina») e alle 13:01 («pomeriggio») seguendo `strumenti/STAMPA.md`; controllo `strumenti/verifica_stampa.py`
├── ⚡ apertura più veloce (7/11/2026): build.py mette i dati di Cultura (`cultura-dati.js`) e il codice di Investimenti (`investimenti.js`) in file a parte, caricati da `lazyJS` solo quando servono (in cache per l'uso senza rete)
├── sezioni/tempo.js 🎟️ Tempo libero (7/11/2026; `pn-v1` → `tl.voci`): liste libri, film e serie, teatro e concerti, musica e podcast, cose da fare (voglio → in corso → fatto, stelle, «che cosa mi resta»); data → Scadenze (id `tl-…`), costo → prova nella Cassa (uscita `tl-…`); «In programma a Torino» e ➕ Voglio andarci dalle sezioni spettacoli/concerti/eventi della Stampa; spunti nelle Prove del Diario; catalogo BCT https://bct.comperio.it/
├── sezioni/investimenti.js 🌱 Investimenti (`pn-v1` → `inv`: prof, ris, som, deb, sim, ipo): legge Cassa e scheda della Pensione,
│                     tassi da `news-pensione.json` → `mercati` (aggiornati dall’attività, ogni valore con la sua data: oltre 14 giorni è segnato ⏳ «dato del …») o scritti a mano. Nessun conto è «dell'utente» nel codice: un conto remunerato compare tra i propri investimenti solo se è già nei dati salvati sul dispositivo o se lo si aggiunge dalla Ricerca. Inflazione: «ultimi 12 mesi» è un fatto ISTAT; per gli anni futuri il simulatore usa un'ipotesi dichiarata (di partenza il 3,2% dell'ultimo indice ufficiale di perequazione)
├── sezioni/metodo_dati.json  contiene solo la chiave `ikigai` (capitoli della scheda 🌸 Ikigai); inserito nel Tai Chi dal build
├── sezioni/ikigai_tc.js  🌸 Ikigai nel Tai Chi: codice, illustrazioni (IKI_IMG), volontariato a Torino
├── sezioni/pratiche.js solo il visore dei file usato dalla Pensione (l'interfaccia di 🗂️ Pratiche è stata tolta il 7/11/2026; i dati `pn-v1` → `prat` restano nelle copie; per i file `pf-…` vedi sotto)
│                     file allegati nel database `licenze-…`, chiavi `pf-…`: entrano nella copia su File/iCloud e nella copia automatica cifrata (fino a circa 8,5 MB in tutto, oltre restano solo nella copia su File), NON nelle copie giornaliere `snap-…`; i `cf-…` del Condominio non entrano in nessuna copia
├── sezioni/piano.js 🧭 Piano (`pn-v1` → `piano`): revisione della settimana, lista unica «Da fare» (le cose aggiunte qui si modificano ✏️ e si tolgono 🗑️), la strada fino al 2029, soldi dal congedo (riassunto della Cassa), primo anno
├── sezioni/casa.js 🏠 casa a disegni in cima a Oggi (9/12/2026): icone a tratto `ICO` (menu SECT e linguette dei gruppi), disegni delle tessere `HZ_ART`,
├── sezioni/orologio.js ⌚ orologio a lancette in Oggi (20/12/2026): `orologioMonta(el,{meteo})`, `orologioSmonta(el)`, `orologioMonta.attivi()`; file separato (`LAZY_FILES` in build.py, caricato da `lazyJS` da casa.js `hzClockMonta`, nella cache di sw.js); legge il meteo di Torino da api.open-meteo.com (cache `pn-orologio-meteo`); si spegne in Impostazioni (`pn-v1` → `oggiOrologio`, `oggiMeteo`)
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

## 🧾 Contratto 2025-2027 (10/12/2026)
- `pagine/contratto.html`: pagina autonoma (voce «🧾 Contratto» in NAV, colore `--app-ctr` in comune/tema.css, in cache in statici/sw.js). Blocco Face ID e barra come le altre pagine.
- `sezioni/contratto_dati.json`: TUTTI i numeri. Ogni valore è `{"v": numero, "liv": "ufficiale" | "da_verificare", "fonte": ["F…"], "nota": …}`: `punto` (2024-2027), `gradi[]` (`id`, `nome`, `ruolo`, `parametro`, `indennita_pensionabile` 2026/2027/incrementi, `straordinario` 2025-2027 con le tre tariffe; 2024 assente), `aliquote` (pensione, sei_scatti, credito, fondo_previdenza, buonuscita, buonuscita_base, str_pensione, str_credito, irpef_1/2/3, irpef_lim1/2), `calendario` (`d` AAAA-MM o AAAA-MM-GG, `stato` ufficiale/attesa), `fonti`. Per aggiornare dopo la lettura delle tabelle ufficiali: cambia `v`, metti `liv: "ufficiale"` e la fonte; il segno ⚑ sparisce da solo (un totale lo porta se lo porta una delle sue voci). Controllo: `strumenti/verifica_contratto.py` (nel build). In Oggi il build mette `CTR_MINI` (parametro e incremento 2027 dell'indennità per grado) prima di casa.js.
- Dati personali: solo `localStorage["pn-contratto-v1"]` (+ IndexedDB `licenze-marco` → `kv` → `contratto`, da cui la pagina si ricarica se localStorage è vuoto). Copie: `contratto` in `dumpAll`/`cbRestoreAll` (comune/barra.html) e `ctDump`/`ctRestore` in pagine/licenze.html (copia del giorno, copia su File, ripristino da file e da copia del giorno). Stato aperto/chiuso dei riquadri: `pn-contratto-ui` (non nelle copie).
- Ingresso unico: `ctApplica(oggetto, {modo: "sostituisci" | "unisci"})` → `{ok, errori[]}`. Lo usa «📋 Incolla i miei dati» (sostituisci: i campi assenti restano vuoti); il futuro lettore del PDF passerà i valori letti con `modo: "unisci"`. `ctEsporta()` dà la riga di «📤 Copia i miei dati» (chiavi sempre nello stesso ordine: andata e ritorno identici).

### Formato di «Incolla / Copia i miei dati» (JSON su una riga, nessun eval)
| chiave | valore |
|---|---|
| `formato` | `"contratto-v1"` (facoltativo; se c'è deve essere questo) |
| `grado`, `grado2` | id del grado (`"maresciallo-capo"`) o nome esatto (`"Maresciallo capo"`); `""` = nessuno |
| `grado2_dal`, `prestito_fine` | `"AAAA-MM"` o `""` |
| `livello` | `"2024"`, `"2025"`, `"2026"`, `"2027"` · `mese`: 1-12 |
| importi € (numero o testo all'italiana, 0-99.999,99, oppure `null`) | `assegno_funzionale`, `assegno_personale`, `ip_prima`, `ivc_2025`, `ivc_2026`, `detrazione`, `riscatto`, `prestito`, `sindacato`, `add_regionale`, `add_comunale` |
| interruttori (`true`/`false`) | `riscatto_on`, `riscatto_deducibile`, `prestito_on`, `sindacato_on`, `add_regionale_on`, `add_comunale_on`, `str_on`, `arr_ip_tredicesima`, `arr_ivc_tredicesima` |
| ore del mese (0-300) | `ore_feriali`, `ore_notturne_o_festive`, `ore_notturne_festive` |
| `tariffe_2024` | `{"feriale": €, "notturno_o_festivo": €, "notturno_festivo": €}` (facoltative) |
| `arr_aliquota_media` | % 0-50 o `null` |
| `aliquote` | solo quelle corrette: `{"pensione": 8.8, "irpef_lim1": 28000, …}` (chiavi di `aliquote` nel file dei dati) |
| `righe` | `[{"mese": "AAAA-MM", "testo": "…"}]` (al massimo 60, testo 1-120 caratteri) |
| `altre_trattenute` (10/12/2026, facoltativo) | `[{"testo": "…", "importo": €, "fine": "AAAA-MM" o "", "attiva": true}]` (al massimo 20; testo 1-60): tra le «Altre trattenute», valide fino al mese di fine |
| `altre_competenze` (facoltativo) | `[{"testo": "…", "importo": €, "attiva": true}]` (al massimo 20): voci fisse in più, entrano nel lordo; contributi `aliquote.altre_pensione` (8,8%) e `altre_credito` (0,35%) e IRPEF come lo straordinario (ipotesi) |
| `add_fine` (facoltativo) | `"AAAA-MM"` o `""`: dopo questo mese le addizionali non si applicano |
| `ultimo_cedolino` (facoltativo) | `null` o `{"rata": "AAAA-MM", "lordo": €, "prev": €, "irpef": €, "netto": €}`: totali dell'ultimo cedolino letto, per «🔍 Confronta con il cedolino letto» |

I campi nuovi sono facoltativi: un testo copiato prima del 10/12/2026 si incolla ancora (i campi che mancano restano vuoti).

Campi sconosciuti, tipi sbagliati, importi negativi o fuori misura, gradi senza parametro, `grado2` senza mese: il testo è rifiutato con l'elenco degli errori e i dati restano come prima.

Esempio a valori finti: `{"formato":"contratto-v1","grado":"maresciallo-ordinario","grado2":"","grado2_dal":"","livello":"2027","mese":3,"assegno_funzionale":111.11,"assegno_personale":null,"ip_prima":null,"ivc_2025":12.34,"ivc_2026":12.34,"detrazione":50,"riscatto":22.22,"riscatto_on":true,"riscatto_deducibile":true,"prestito":null,"prestito_on":true,"prestito_fine":"","sindacato":5.55,"sindacato_on":true,"add_regionale":null,"add_regionale_on":true,"add_comunale":null,"add_comunale_on":true,"str_on":false,"ore_feriali":null,"ore_notturne_o_festive":null,"ore_notturne_festive":null,"tariffe_2024":{"feriale":null,"notturno_o_festivo":null,"notturno_festivo":null},"arr_aliquota_media":25,"arr_ip_tredicesima":true,"arr_ivc_tredicesima":true,"aliquote":{},"righe":[{"mese":"2027-04","testo":"esempio"}],"altre_trattenute":[{"testo":"Recupero somme","importo":9.99,"fine":"2027-06","attiva":true}],"altre_competenze":[],"add_fine":"2027-11","ultimo_cedolino":null}`

### 📄 Carica il cedolino in PDF (10/12/2026)
- `sezioni/cedolino_pdf.js`: lettore del cedolino NoiPA in JavaScript puro (copia invariata del lettore provato a parte; funzioni `cedPdfLeggiFile`, `cedPdfTesto`, `cedPdfLeggi`, `cedPdfControlli`, `cedPdfPerSimulatore`). Il build lo mette in `out/licenze/cedolino_pdf.js` (tra i file caricati al bisogno, con il controllo dei dati personali) e statici/sw.js lo tiene in cache: la pagina Contratto lo carica solo al primo tocco su «📄 Carica il cedolino in PDF», così l'apertura resta leggera (circa 70 KB in meno), e senza rete funziona perché è già in cache.
- Flusso: scelta del file (`accept="application/pdf"`, su iPad dall'app File) → lettura in memoria (il PDF non viene conservato né inviato) → `ctDaPdf(d)` = `cedPdfPerSimulatore` + voci che il lettore non passa ancora (`altre_trattenute` da «recupero»/«altro», `altre_competenze` da indennità/altro, `add_fine` = scadenza più lontana delle addizionali, `tariffe_2024` = importo ÷ ore dello straordinario se la rata è fino a dicembre 2026, `ultimo_cedolino`) → riquadro di CONTROLLO (rata, grado riconosciuto o «scegli tu», voce → letto → ora nella pagina con una spunta per voce, avvisi dei controlli di coerenza) → «Usa questi valori» = `ctApplica(voci spuntate, {modo: "unisci"})`. Errori del lettore mostrati come sono.
- «🔍 Confronta con il cedolino letto»: `cedolino(livello della rata, rata)` (fino a dicembre 2026 livello 2024) accanto a lordo, ritenute previdenziali, IRPEF netta e netto letti, con lo scarto.


## File comuni di stile (20/12/2026)

- `comune/tema.css`: variabili, tasti, linguette e stati, inserito dal build in tutte le pagine. I colori «ink/strong» hanno un valore di riserva e il calcolo `oklch(from …)` dentro `@supports`.
- `comune/oggi.css`: colori delle sezioni di Oggi, inserito solo in `index.html`.
- `comune/strisce.css` e `comune/strisce.js`: strisce «Come funziona» (classi `cf-`), inseriti solo nelle pagine che le usano.
