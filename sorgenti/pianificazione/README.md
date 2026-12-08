# Pianificazione — memoria dell'app

App per iPad del genitore: calendario di casa e di lavoro, licenze fino al congedo, 📓 Diario del passaggio, 🤖 Cultura digitale, 🗞️ Stampa di oggi, 🧘 Tai Chi con 🌸 Ikigai, 🔐 Cassaforte e progressi di «Il mio mondo».

| | |
|---|---|
| Indirizzo | https://f6kd4bp6sr-stack.github.io/mie-app/licenze/ (non cambia: icona e dati restano) |
| Cartella pubblicata | `/licenze/` del repository (la scrive solo `deploy.sh` di questa app) |
| Sorgenti | `/sorgenti/pianificazione/` (questa cartella) |
| Copia senza internet | cache `licenze-<versione>` (il service worker cancella solo le proprie cache) |

## Le pagine
- 🏠 **Pianificazione** (`pagine/index.html`): 📆 Calendario (Giorno · Settimana · Mese · Anno · Scadenze; il giorno contiene benessere e Tai Chi, oggi anche il riepilogo), 🎖️ Pensione (`sezioni/pensione.js`: adempimenti, leve, cifre e incassi, cassa, documenti; dati solo dal file privato «scheda pensione», mai nel codice; 📰 Novità dal file pubblico `news-pensione.json`, aggiornato ogni notte alle 1:01 da un'attività programmata con le regole di `strumenti/NOVITA.md`; ricalcolo, cedolino, contatti e testi, linea del tempo; 💶 Cassa da oggi a due anni dopo la decorrenza (date dai dati sull’iPad) con stipendi, pensione e incassi automatici, entrate e uscite tue anche ricorrenti (nel Calendario), spunte, saldo vero a qualsiasi data, grafico dell’andamento (previsione e periodo possibile degli incassi), punto più basso calcolato sul saldo di ogni giorno con avviso se va sotto zero, avvisi sulle entrate tue (tredicesima ricorrente, stipendio che continua dopo la pensione), perequazione della pensione ogni gennaio, tasse da mettere in conto, ritardo degli incassi, movimenti collegati agli investimenti; 🔄 la scheda si aggiorna da sola dal file pubblico **cifrato** `scheda-pensione.cifrata.json`, chiave solo sull'iPad e nell'attività programmata, strumento `strumenti/scheda_cifrata.py`), 🌱 Investimenti (`sezioni/investimenti.js`, dati in `pn-v1` → `inv`: profilo con 7 domande, riserva di sicurezza, somme in arrivo con le strategie a confronto, debiti da estinguere o no, simulatore, tassi di mercato dal blocco `mercati` e catalogo della 🔎 Ricerca dal blocco `prodotti` di `news-pensione.json`; calcoli con ipotesi, non consigli), ⚙️ Impostazioni (blocco con Face ID, Calendario dell'iPad, copie).
- 🧭 **Menu di Pianificazione** (`SECT` in `pagine/index.html`): ☀️ Oggi · 🧭 Piano · 📆 Calendario · 💶 Soldi · 🧘 Benessere · 📚 Imparare · 🧰 Altro. Le altre pagine (Licenze, Tai Chi, Progressi, Cassaforte) hanno la barra in alto con le app e la riga delle sezioni.
- 🔐 **Cassaforte** (`pagine/cassaforte.html`): documenti, numeri e scadenze cifrati sull'iPad (AES-256-GCM; Face ID o PIN), copia delle chiavi delle app, busta per la famiglia, prova di recupero. 📓 La lettera sigillata del Diario entra qui: il Diario scrive `cf-in-lettera` e apre la Cassaforte; il testo resta nel Diario finché la Cassaforte non l'ha cifrata e riletta (scrive `cf-lettera` = `{sig, apre, inCassa:true}`); solo allora il Diario svuota il testo.
- 🌸 **Ikigai nel Tai Chi** (`sezioni/ikigai_tc.js`, capitoli in `sezioni/metodo_dati.json` → `ikigai`, controllati a ogni build da `strumenti/verifica_ikigai.py`): capitoli con principi, regole, esercizio e fonti; il mio schema e il Naikan della settimana in `pn-v1` → `met.iki`; 🤲 volontariato a Torino dal file pubblico `occasioni-torino.json`, ricontrollato il lunedì dall'attività programmata (regole in `strumenti/NOVITA.md`, controllo `strumenti/verifica_occasioni.py`; copia in `pn-occ`).
- 📅 **Licenze** (`pagine/licenze.html`), 🧘 **Tai Chi** (`pagine/taichi.html`), 📊 **Progressi** di «Il mio mondo» (`pagine/progressi.html`).
- 🗂️ **Pratiche**: interfaccia tolta il 7/11/2026; nella pagina principale non c'è più (nelle Scadenze la categoria «Pratiche» non è più proposta, ma quelle già salvate restano leggibili). I dati `P.prat` con i file `pf-…` restano nel salvataggio, nelle copie e nel ripristino.
- 💶 **Conti**: cancellati del tutto il 3/12/2026, dati compresi. `P.conti` non esiste più: il salvataggio lo toglie e nessun ripristino (copia su file, copie giornaliere, copia automatica, recupero dal database) lo riporta; Pensione e Investimenti non leggono più nulla dai Conti. Le copie vecchie non sono state toccate.

- ☀️ **Oggi** (`vToday` in pagine/index.html, 3/11/2026): pagina di partenza con saluto, giorni al congedo, riconsegna dell'auto, stato dell'app, il giorno di oggi (impegni, benessere, Tai Chi) e il riepilogo (licenze, scadenze, auto, Stampa, Diario, Cultura, Il mio mondo). Il vecchio `#oggi` apre questa pagina.
- ☁️ **Copia automatica senza richieste** (comune/barra.html, 3/11/2026): se non è attiva e c'è la chiave GitHub di Progressi si attiva da sola con una «parola della copia» casuale (salvata in `pn-copia-cloud.pw`, mostrata in 🩺 Stato dell'app per ripristinare su un altro iPad); se lo spazio sparisce ne crea uno nuovo; se la disattivi resta spenta (`{off:1}`).
- 🔁 **Prova di ripristino** (comune/barra.html, 3/11/2026): una volta al mese apre davvero l'ultima copia giornaliera e la copia automatica cifrata e controlla che si leggano (`pn-restore-test`); esito e pulsante «Prova il ripristino adesso» in 🩺 Stato dell'app.
- 🚗 **Auto** (`sezioni/auto.js`, 3/11/2026): data e luogo della riconsegna del noleggio con conto alla rovescia e scadenza nel Calendario (id `auto-riconsegna`, avviso 7 giorni prima), checklist della riconsegna, confronto dei costi delle offerte (solo conti, nessun consiglio). Dati in `P.auto` (nelle copie), mai nel codice.
- 🩺 **Stato dell'app** (comune/barra.html, 3/11/2026): copie, Stampa, Novità, collegamento con «Il mio mondo» e chiave GitHub in un solo pannello (riga in fondo → «🩺 Stato dell'app»). Se c'è qualcosa da controllare, il pulsante «🩺 cose da controllare» compare in alto in Oggi.

## Dati sul dispositivo (solo di questa app)
| Dove | Chiavi |
|---|---|
| localStorage | `pn-v1` (Calendario, Scadenze, Pensione, Pratiche, Famiglia, Benessere, Ikigai `met`), `pn-calv`, `pn-occ` (copia del volontariato), `pn-icsnag`, `pn-lock`, `pn-lastSnap`, `pn-lastBackup`, `pn-copia-cloud`, `pn-news`, `pn-scheda-chiave` (chiave della scheda cifrata, fuori dalle copie), `pn-scheda-meta`; Licenze `licenze-…-v1`; Tai Chi `tc_*`; Progressi `prog-*` |
| IndexedDB | `licenze-…` → `kv`: `stato`, `pianifica`, `taichi`, `progressi`, `progressi-link`, `snap-<data>` (copie giornaliere, 30 giorni), `pf-<id>` (file di Pratiche e Pensione) |
| OPFS | `licenze-stato.json` |

Da «Il mio mondo» Pianificazione **legge soltanto**: l'invio cifrato dell'iPad della bimba (gist **segreto** `mie-app-mondo2 <etichetta casuale>`, chiave AES casuale di 256 bit passata solo nel QR `MMQR1.{t,g,k,v:2}` o nel codice `MM2-<gist>-<chiave>`; i collegamenti vecchi `mie-app-mondo <tag>`, pubblici e con chiave ricavata da un codice corto, vengono cancellati da soli e vanno rifatti con un QR nuovo) e, sullo stesso iPad, le chiavi `mm2-…`. Dal 3/11/2026 (versione 3) il collegamento si fa **una volta sola**: chiave GitHub consigliata senza scadenza; l'iPad della bimba invia ogni minuto se c'è una novità, con i dati compressi; se lo spazio non c'è più ne crea uno nuovo con la stessa chiave, e Progressi lo ritrova da solo tra gli spazi `mie-app-mondo2` del genitore e quelli dei collegamenti precedenti (`prev`, che non vengono più cancellati quando si prepara un QR nuovo); il collegamento è salvato anche in IndexedDB. Il file `statici/mondo-sync.js` (pubblicato in `/licenze/`) è caricato da «Il mio mondo» per l'invio: non va spostato.

## Copie
- Copia giornaliera completa nel database del dispositivo, copia su File / iCloud (`pianificazione-copia-<data>.json`).
- ☁️ Copia automatica cifrata (AES-GCM, chiave dalla «parola della copia» con PBKDF2 310000 × SHA-256) in un gist privato `Pianificazione · copia cifrata (non modificare)`, in parti da 900 000 caratteri. La chiave GitHub resta solo sull'iPad (`prog-gh-v1`).

## Costruire e pubblicare
`python3 build.py` → `out/licenze/`; `sh deploy.sh "messaggio"` pubblica `/licenze/` e copia queste sorgenti in `/sorgenti/pianificazione/`. Non tocca «Il mio mondo» (cartella principale) né «Semestre filtro» (`/semestre/`, `/sorgenti/semestre/`, i rimandi `licenze/fisica.html` e `licenze/semestre.html`).

Dettagli dei file e dei segnaposto: `STRUTTURA.md`.

## Regole
- Controllo dei dati da non pubblicare: `tools/guardia.py` confronta impronte fatte con una **chiave segreta** che non è nel repository (variabile `GUARDIA_CHIAVE` o file `~/.mie-guardia-chiave`; la chiave è nel documento privato del progetto). Senza chiave la pubblicazione a mano si ferma; il controllo delle novità dell'attività programmata la salta con un avviso.
- Nessun dato personale nel codice: il sito è pubblico. La scheda pensione entra nel repository solo cifrata; la chiave e la scheda in chiaro mai.
- Prima di variazioni all'app si propongono sezioni nuove o varianti strutturali.
- I contenuti sui soldi sono fatti e strategie, non consigli.
- Registri `controlli` dei file pubblici: `news-pensione.json` tiene gli ultimi 6, `stampa-oggi.json`, `occasioni-torino.json` e `cultura-novita.json` solo l'ultimo (servono a sapere quando è stato fatto l'ultimo giro); i `verifica_*.py` lo controllano.

- **🗞️ Stampa come un giornale (21/11/2026):** 📰 Prima pagina (notizia principale grande, 4 medie, «Oggi a Torino») e linguette 🗞️ Notizie (con le nuove sezioni 🔬 Scienza e salute e 💻 Tecnologia), 🏙️ Torino e Piemonte, ⭐ Per me (contratto e pensione, mercati, IA e app: le novità già presenti in Pensione e Cultura digitale, con il rimando), 🎟️ Tempo libero. Sport tolto. Due colonne larghe, filtro «Solo da leggere». Più notizie per sezione (STAMPA.md, verifica_stampa.py).
