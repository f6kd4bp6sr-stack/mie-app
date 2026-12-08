# 🗞️ Stampa di oggi — istruzioni per l'agente (alle 5:01 e alle 13:01)

L'app «Pianificazione», sezione 🗞️ Stampa di oggi, mostra le notizie principali della giornata: generali (Italia, mondo, economia) e di Torino. Il file è **pubblico** (`licenze/stampa-oggi.json`), quindi:
- solo fatti;
- nessun dato personale;
- nessuna opinione dell'agente.

## Edizioni
- **mattina**: il giro delle 5:01. Le notizie della notte e quelle che segneranno la giornata.
- **pomeriggio** (dal 7/11/2026, scelta del proprietario: il giro delle 22 non serve): il giro delle 13:01. Le notizie della mattinata e quelle che si stanno sviluppando nella giornata.

Ogni giro **sostituisce** le notizie dell'edizione precedente, e quindi del file intero. In `controlli` resta solo la riga dell'ultimo giro (nessuno storico).

## Dove cercare
Usa la regola «prima cerca, poi leggi»: fai una WebSearch limitata al sito (allowed_domains) e poi un WebFetch solo sugli URL che la ricerca ha restituito. Se un sito blocca la lettura, passa al successivo e annotalo nella nota del controllo.

- **Agenzie e servizio pubblico**:
  - ansa.it (comprese le pagine «Torino» e «Piemonte»)
  - rainews.it (comprese le pagine «TGR Piemonte»)
  - agi.it
- **Quotidiani nazionali**, a rotazione e di orientamento diverso: corriere.it, repubblica.it, ilsole24ore.com, lastampa.it, ilpost.it, avvenire.it, ilgiornale.it, ilfattoquotidiano.it.
- **Se una testata blocca la ricerca o la lettura**, il 31/10/2026 è successo con lastampa.it, repubblica.it, corriere.it e rainews.it. In quel caso usa anche skytg24.it, tgcom24.mediaset.it, adnkronos.com, avvenire.it, ilgiornale.it e ilfattoquotidiano.it, così le fonti restano varie. Le notizie di Torino si possono cercare anche su ansa.it/piemonte, torinoggi.it e lagendanews.com.
- **Stampa estera** (dal 31/10/2026). Si cerca come per le altre fonti: prima la ricerca sul sito, poi la lettura.
  - Agenzie: reuters.com e apnews.com.
  - Regno Unito e Stati Uniti: bbc.com, theguardian.com, nytimes.com, washingtonpost.com, ft.com.
  - Francia, Spagna e Germania: lemonde.fr, lefigaro.fr, elpais.com, spiegel.de, faz.net, dw.com.
  - Altri: aljazeera.com, politico.eu, euronews.com.
  - **Siti spesso non raggiungibili**. Il 31/10/2026 lo strumento di ricerca ha rifiutato reuters, apnews, bbc, theguardian, nytimes, ft, lemonde, lefigaro, elpais, elmundo, spiegel, faz, dw, politico.eu, sueddeutsche, welt, zeit, tagesschau, lavanguardia e rfi. france24, npr e washingtonpost si trovano ma non si leggono.
  - **Prova sempre prima le grandi testate**: possono tornare raggiungibili. Quando sono bloccate, usa queste, che funzionano:
    - euronews.com, in tutte le sue lingue (en, fr, de, es);
    - aljazeera.com, cbsnews.com e swissinfo.ch (anche con l'agenzia EFE);
    - le altre testate estere che la ricerca restituisce e che si possono leggere.
  - Annota in «controlli» quali grandi testate erano bloccate.
  - Servono sia per la sezione **mondo** (meglio due fonti, una italiana e una estera) sia per la sezione **estero**.
- **Torino**:
  - lastampa.it/torino
  - torino.corriere.it
  - torino.repubblica.it
  - torinotoday.it
  - comune.torino.it (Torinoclick e le notizie del Comune)
  - regione.piemonte.it
- **Piemonte** (dal 3/11/2026): ansa.it/piemonte, regione.piemonte.it (notizie e comunicati), cittametropolitana.torino.it, torinotoday.it e le pagine Piemonte dei quotidiani (lastampa.it, torino.corriere.it, torino.repubblica.it).
- **Cose da fare a Torino e in Piemonte** (dal 3/11/2026): fonti ufficiali e affidabili degli eventi: turismotorino.org, comune.torino.it (eventi), torinomusei.it, museitorino/musei civici, visitpiemonte.com, cittametropolitana.torino.it, regione.piemonte.it, siti ufficiali di teatri, musei e festival, torinotoday.it (eventi). Prima WebSearch sul sito, poi WebFetch per verificare date, orari, luogo e prezzo.

## Che cosa scegliere
- **italia**: da 5 a 8 notizie (dal 21/11/2026). Politica, cronaca di rilievo nazionale, scuola, sanità, giustizia, lavoro.
- **mondo**: da 5 a 8 notizie (dal 21/11/2026).
- **estero**, cioè «🌐 Stampa estera»: da 4 a 6 notizie (dal 21/11/2026). Contiene i temi su cui aprono i giornali stranieri e, quando c'è, come la stampa estera racconta l'Italia. Ogni notizia ha almeno una fonte estera. Scegli testate di Paesi e orientamenti diversi.
- **economia**: da 3 a 6 notizie (dal 21/11/2026). Prezzi, mercati, pensioni e fisco solo quando la notizia riguarda tutti.
- **torino**: da 5 a 8 notizie (dal 21/11/2026). Le prime 4 finiscono in «Prima pagina» e nella striscia «Oggi a Torino»: metti per prime quelle che servono oggi (trasporti, scioperi, eventi del giorno). Città e area metropolitana: trasporti, lavori, servizi, eventi, cronaca di rilievo.
- **piemonte**: da 3 a 5 notizie dal resto del Piemonte (fuori dall'area di Torino): Regione, province, trasporti, sanità, lavoro, ambiente, montagna, cronaca di rilievo. Non ripetere le notizie di «torino».
- **eventi**, cioè «🎟️ Cose da fare a Torino e in Piemonte»: da 6 a 12 proposte per i prossimi 7 giorni (ricerca allargata dal 7/11/2026; mostre, musei, concerti, teatro, feste, mercatini, sagre, camminate, iniziative gratuite), varie per genere e prezzo, con almeno 2 gratuite o a basso costo quando ci sono. Solo eventi confermati dalla pagina ufficiale. Per ogni proposta servono anche `quando` (es. «sab 8 nov, 10-18» oppure «fino al 30 nov») e `dove` (luogo e comune); `costo` è facoltativo (es. «gratis», «12 €»). Niente pubblicità né consigli di acquisto.
- **spettacoli**, cioè «🎬 Cinema e teatro a Torino» (dal 3/11/2026): da 6 a 12 proposte in programmazione nei prossimi 7 giorni (allargato dal 7/11/2026), **più cinema che teatro**: da 4 a 8 film e da 2 a 4 spettacoli di teatro (prosa, musica, danza, opera).
  - **Cinema** (dal 3/11/2026, scelta del proprietario): SOLO i film in programmazione in due sale di Torino, **The Space Cinema** e **Cinema Ideal** (Ideal Cityplex); nessun'altra sala, né in `dove` né nel testo. Cerca direttamente la programmazione delle due sale (WebSearch con allowed_domains ["thespacecinema.it"] e sul sito ufficiale dell'Ideal, poi mymovies.it o comingsoon.it filtrando su queste due sale) e prendi da 4 a 8 film, vari per genere (novità, commedia, animazione per famiglie, d'autore). Per ogni film: id `spe-cin-…`, titolo nella forma italiana, in `s` di che cosa parla in 1-2 frasi tue e il regista, in `dove` solo «The Space Cinema Torino», «Cinema Ideal» o tutte e due, in `quando` i giorni e gli orari indicativi letti sulla pagina della sala. Segnala con «per tutti» i film adatti anche ai ragazzi. Gli spettacoli di teatro hanno id `spe-tea-…`.
  - **Teatro**: titolo, compagnia o interpreti principali, in `dove` il teatro (Teatro Stabile: Carignano, Gobetti, Fonderie Limone; Teatro Regio; Alfieri; Colosseo; Juvarra; Astra; Erba; Concordia di Venaria…), in `quando` le date e l'orario, in `costo` il prezzo se indicato. Fonti: i siti ufficiali dei teatri e di Torino Spettacoli.
  - Solo programmazione confermata sulla pagina ufficiale o sulla programmazione delle sale; niente recensioni né giudizi, niente pubblicità.
- **concerti**, cioè «🎵 Concerti nei prossimi mesi» (dal 3/11/2026): da 12 a 30 concerti a Torino e in Piemonte **dai prossimi giorni fino a 6 mesi** (allargato dal 7/11/2026), per pianificare i biglietti: musica leggera e rock (Inalpi Arena/Pala Alpitour, Teatro Colosseo, Hiroshima Mon Amour, Officine Grandi Riparazioni, Teatro Concordia di Venaria…), classica e opera (Teatro Regio, Auditorium RAI-OSN, Lingotto Musica, Unione Musicale, Conservatorio), jazz e altro. In ordine di data. Per ognuno: `t` artista o titolo, `s` 1-2 frasi (genere, tour, programma), `quando` data e ora (es. «sab 14 feb 2027, 21:00»), `dove` luogo e comune, `costo` (es. «da 45 €» oppure «esaurito») e tra le `fonti` la pagina ufficiale del concerto o della vendita dei biglietti (sito del teatro, dell'organizzatore o del venditore ufficiale). Solo concerti confermati, niente rivendite non ufficiali.
  - **Per risparmiare**: aggiorna la lista per intero solo all'edizione del **lunedì mattina** (o se la lista è vuota); nelle altre edizioni copia la lista dell'edizione precedente togliendo i concerti già passati.
- **cultura**: da 1 a 3 notizie (libri, mostre, anniversari, premi).
- **scienza**, cioè «🔬 Scienza e salute» (dal 21/11/2026): da 2 a 4 notizie da fonti affidabili (istituti di ricerca, riviste scientifiche, agenzie sanitarie, sezioni scienza di ANSA e quotidiani); niente annunci di cure miracolose, sempre la fonte primaria quando c'è.
- **tecnologia**, cioè «💻 Tecnologia» (dal 21/11/2026): da 2 a 4 notizie (IA, app, sicurezza informatica, regole europee sul digitale), tono neutro, niente pubblicità di prodotti.
- **sport**: TOLTO il 21/11/2026 su richiesta del proprietario. Non cercare notizie sportive; scrivi `"sport": []` oppure ometti la chiave.
- **Prima pagina** (dal 21/11/2026): l'app mette in grande la prima notizia di «italia» e in medio la prima di «mondo», «estero», «economia» e «torino»: l'ordine di ogni sezione conta, la più importante va prima.

Per decidere l'ordine, conta quanto spazio danno alla notizia più testate. Le notizie più importanti vanno per prime.

Lascia fuori:
- pettegolezzi;
- notizie solo «acchiappa-clic»;
- dettagli macabri;
- nomi di vittime minorenni.

## Come scrivere ogni notizia
```json
{"id": "it-manovra", "t": "titolo scritto da te, massimo 16 parole", "s": "sintesi con parole tue, 2-3 frasi, massimo 60 parole",
 "d": "AAAA-MM-GG", "fonti": [{"n": "ANSA", "url": "https://…"}, {"n": "Corriere della Sera", "url": "https://…"}],
 "link": [{"n": "approfondimento facoltativo: scheda, spiegone, documento ufficiale", "url": "https://…"}]}
```

**Regole per il testo**
- Il **titolo** e la **sintesi** li scrivi tu, con parole tue. Non copiare i titoli dei giornali, non copiare frasi degli articoli, niente citazioni lunghe (massimo una breve tra «»).
- Usa un **tono neutro**: fatti, numeri, chi ha fatto che cosa. Quando su una questione politica ci sono posizioni diverse, scrivi le principali in modo equilibrato («il Governo sostiene…, l'opposizione…»).

**Fonti e verifica**
- Le **fonti** sono almeno una e, quando esiste, meglio due di testate diverse. I numeri e le date devono coincidere tra le fonti. Se una notizia non è confermata («secondo indiscrezioni»), dillo nella sintesi oppure lasciala fuori.
- Indica la fonte **anche quando l'articolo è a pagamento**: il link resta utile.
- I **link di approfondimento** sono facoltativi, al massimo 3. Usali quando aiutano a capire: un documento ufficiale, una pagina del Comune, una scheda che spiega.
- Gli URL vanno copiati **esatti**, mai inventati.

**Traduzione automatica**
- Gli articoli stranieri li leggi nella lingua originale. Titolo e sintesi li scrivi **in italiano**, con parole tue: è una traduzione con riassunto, non una traduzione parola per parola.
- Nomi di persone, enti e luoghi vanno nella forma italiana corrente, per esempio «Casa Bianca», «Bundestag», «Parigi».
- Su ogni fonte straniera metti la lingua: `{"n": "BBC News", "url": "https://…", "l": "en"}`. Per le fonti italiane `l` si può omettere.
- L'app aggiunge da sola il link «🔤 leggi tradotto», che apre l'articolo tradotto in italiano.

**Date**
- `d` è la data della notizia. Solo notizie delle ultime 24 ore, oppure fatti che sono ancora al centro della giornata.

## Il file
```json
{"app": "stampa-oggi", "edizione": "mattina", "updated": "AAAA-MM-GGTHH:MM+01:00", "nota": "facoltativa",
 "sezioni": {"italia": […], "mondo": […], "estero": […], "economia": […], "torino": […], "piemonte": […], "eventi": […], "spettacoli": […], "concerti": […], "cultura": […], "scienza": […], "tecnologia": […]},
 "controlli": [{"at": "…", "edizione": "mattina", "notizie": 18, "note": "fonti lette, siti non raggiungibili"}]}
```
In `controlli` tieni **solo l'ultima riga**, quella di questo giro: sostituisci la riga precedente, non aggiungerla in fondo. Gli `id` sono brevi, unici e preceduti dalla sezione (`it-…`, `mo-…`, `es-…`, `ec-…`, `to-…`, `pi-…`, `ev-…`, `spe-…`, `co-…`, `cu-…`, `sp-…`). Le proposte di «eventi», «spettacoli» e «concerti» hanno in più `quando`, `dove` e, se vuoi, `costo`; `d` è la data di pubblicazione della pagina (o di oggi)..

## Pubblicazione
1. `git pull`.
2. Scrivi lo stesso file in `licenze/stampa-oggi.json` e in `sorgenti/pianificazione/statici/stampa-oggi.json`.
3. `python3 sorgenti/pianificazione/strumenti/verifica_stampa.py licenze/stampa-oggi.json sorgenti/pianificazione/statici/stampa-oggi.json` deve dire ✅.
4. Commit dei soli due file, con il messaggio «Pianificazione: stampa di oggi AAAA-MM-GG mattina|pomeriggio». Push su main; se viene rifiutato, `git pull --rebase` e riprova.
5. Non toccare nessun altro file.


## Ora di «updated» (10/11/2026)
In «updated» va l'ora italiana VERA del momento in cui scrivi il file, presa con `TZ=Europe/Rome date +%Y-%m-%dT%H:%M%:z`: mai un'ora stimata e mai nel futuro.
