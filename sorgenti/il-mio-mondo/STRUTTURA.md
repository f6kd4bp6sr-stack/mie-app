# Il mio mondo — com'è organizzato il progetto

Il sito pubblica **un solo file** (`index.html`): `build.py` riunisce tutti i pezzi qui sotto, nell'ordine scritto in `build.py`.

```
app/
├── build.py            costruisce index.html, la versione iPad e il pacchetto installabile
├── deploy.sh           costruisce e pubblica su GitHub Pages (non tocca /licenze/)
├── body.html           lo scheletro della pagina
├── css/
│   ├── base.css        impaginazione, testata, contenuto
│   ├── components.css  piastrelle, quiz, missioni, tastierino, barra schede, finestre
│   ├── pages.css       giochi, diario, movimento, percorso, lezioni, negozio, collezioni
│   ├── themes.css      aspetto «versione 2», sfondi, video
│   └── festa.css       la festa di compleanno
├── js/
│   ├── lib/            librerie esterne (generatore QR, licenza)
│   ├── core/           base: salvataggi e avatar (core: avatar scelto con AV() e avatarSVG, stelle ⭐ in D.energy; dati ancora in mm2-dragon; il drago è stato tolto dal codice il 7/11/2026) (core, cloud), progressi, notifiche, sfondi,
│   │                   musica, microfono (mic: registra e riascolta), guscio dell'app (shell), avvio (boot),
│   │                   applicatore delle correzioni, disegni delle sezioni (sezimg: SEZ_IMG, una striscia SVG sotto il titolo di ogni sezione e delle finestre Come mi vesto, Come mi trucco, Io e il mio corpo, Negozio)
│   ├── sezioni/        routine, giochi, matematica, scienze, sport, scopri, diario, orologio, schede,
│   │                   teatro (la mia parte), festa (compleanno: vigilia, festa, 10 sorprese, capsula),
│   │                   disegno (tela libera, percorso in 5 tappe, Il mio museo)
│   │                   spiega (racconto + mappa concettuale, Le mie mappe), cartina (cartine interattive),
│   │                   classe (🗓️ La mia classe: progetti, uscite e date, solo sull'iPad)
│   │                   storie (🌙 Raccontami una storia: libreria con il libro di stasera, filtri e ricerca, linguette delle raccolte e uno scaffale alla volta, aspetto per raccolta calcolato da stLook; lettore leggo/ascolto a 1-4 scene; finale con l'avatar che russa)
│   └── percorso/       percorso e lezioni, tappe di matematica di 5ª, negozio, collezioni, video
├── tools/controlla.py  controllo automatico (parte da solo a ogni build; con errori non si pubblica)
├── tools/sorgenti_pubbliche.py  copia le sorgenti in /sorgenti/il-mio-mondo/ del repository (senza revisioni di lavoro, con controllo dei dati personali)
├── README.md           memoria dell'app: indirizzo, dati sul dispositivo, collegamenti, regole
├── data/
│   ├── domande/serie.js  🎬 la serie di Storia: ordine degli episodi (programma di 5ª) (video archiviati; codice di approvazione ancora presente, vid-ok; js/sezioni/serie.js, css/serie.css; progressi in serie-storia)
│   ├── domande/vesto2.js  👗 Come mi vesto: curiosità sui colori, taglie per altezza, numeri di scarpa, sport e prova (fonti in VESTO2.fonti; autore + revisore). Strumenti in js/sezioni/vesto2.js (ruota dei colori, Componi il look, I miei colori, La mia taglia), riquadro in evidenza accanto al saluto; chiavi misure, looks, col-fav (vanno anche in Progressi)
│   ├── domande/trucco.js  💄 Come mi trucco: schede (pelle, sicurezza, trucco per giocare, primi passi con un adulto, Bella così), prima/dopo, etichette, fonti (autore + revisore; niente quiz). Strumenti in js/sezioni/trucco.js (truccabimbi lontano dagli occhi, checklist senza gemme), riquadro accanto al saluto; chiavi trucchi, trucco-check (vanno anche in Progressi)
│   ├── domande/cartoni.js  🎨 cartoni disegnati della serie: una scena SVG animata per ogni frase del racconto (le parole restano quelle verificate in SPIEGA; se manca la scena si vede l'icona). Tutti i 12 episodi di Storia: cartoni.js (aiutanti CH + Torino), cartoni-grecia.js, cartoni-roma.js. I video YouTube sono archiviati in data/_archivio/serie-video.json (non entra nel sito)
│   (🔗 inviti WhatsApp: docs/episodi/ → /episodi/index.html e /episodi/N.html con anteprima img/N.jpg; si rigenerano con node tools/episodi.js; nell'app #serie e #serie=N aprono la serie o l'episodio N se già aperto)
│   ├── spiegazioni/    racconto + mappa concettuale per argomento (198, tutta La mia scuola; mappe raggiera, ciclo, linea, scala; «solo» = da guardare insieme), controllati da tools/controlla.py
│   ├── storie/         🌙 raccolte di racconti (raccolta-N.json, lette in ordine di numero: id fisso, «ic» facoltativo = icona della linguetta; per storia: giorno «g» 1-7 o «bonus», paragrafi «p», domanda «d», «da» = origine (fiabe), «vera» + «fonti», {N} = nome scelto), controllate da tools/controlla.py
│   ├── domande/storie-disegni.js  🌙 un disegno animato per storia (tela 400×240, da 1 a 4 momenti f1…f4 con «f» = paragrafi di inizio, le prime 24 con «f2»; formato ed esempio in testa al file; animazioni sd-… in css/storie.css)
│   ├── cartine/        cartine interattive (grecia.json: coste Natural Earth semplificate + 13 luoghi)
│   ├── domande/argomenti.json  nomi e icone degli argomenti di ogni materia (ogni domanda ha il campo «arg»)
│   ├── domande/quiz/   ★ FONTE UNICA delle domande: un file per materia, una scheda per domanda
│   │                   _codici.txt = registro dei codici (non modificare), _ritirati.txt = codici tolti apposta
│   ├── domande/        altri contenuti (curiosità, missioni, barzellette, Roblox, soldi, video, aiuti, teatro,
│   │                   disegno: 26 progetti guidati con le guide da ricalcare; motoria.js e religione.js: le due materie nuove)
│   ├── programma/      mappa del programma per anno (5a.json; poi 1m.json, 2m.json, 3m.json)
│   ├── testi/          testi lunghi delle materie (inseriti al build)
│   ├── verifiche/      revisioni indipendenti (rev2…rev6): correzioni, figurine, istruzioni ai revisori (nel repository solo fix_, factfix_, cur_)
│   └── _gen/           file generati dal build (non modificare)
├── assets/fonts/       caratteri incorporati (licenza OFL)
├── docs/LEGGIMI.html    guida per il genitore (copiata nel sito)
└── (le versioni vecchie sono state cancellate il 17 ottobre 2026)
```

Regole: niente dati personali della bambina nel codice (nome, compleanno, copione del teatro e dati della classe restano solo sull'iPad); ogni contenuto nuovo passa da autore → revisore indipendente → controllo automatico.

## 📒 I miei quaderni (dentro Disegno, 28/12/2026)
- `data/domande/disegno-quaderni.js`: elenco `DIS_QUAD` e disegni `DQ_KAWAII`, `DQ_ANIMALI`, `DQ_NEON`, `DQ_PIXEL`, `DQ_MARE`, `DQ_NATURA`, `DQ_ANIMALIM`, `DQ_FIORI`, `DQ_PAESAGGI` (questi cinque `tipo: 'matita'`, con le zone d'ombra `omb`; formato in testa al file; controllo in `tools/controlla.py`, che per leggerlo usa node).
- `js/sezioni/disegno-quaderni.js`: bacheca, schede, anteprime, pixel art, giochi «Disegno a tempo» e «Trova l’intruso».
- `js/sezioni/disegno.js`: tela semplice e completa (stesso foglio), neon, Apple Pencil (`dsInput`, `dsWidth`, `dsTilt`). Stile in `css/disegno.css`.

## Una domanda (data/domande/quiz/<materia>.json)
```
{"id":"7h1fp","q":"Qual è il plurale di «uovo»?","ok":"uova","wrong":["uovi","uove"],"k":"riga chiave (max 12 parole)","e":"spiegazione per «Perché?»"}
```
- `id` è il codice fisso: **non si cambia mai**, nemmeno se si corregge il testo (i ricordi della bambina sono legati a lui).
- Una domanda nuova riceve un codice nuovo, mai usato prima. Le risposte vengono mescolate dall'app.
- Per togliere una domanda: si toglie la scheda e si scrive `materia:codice` in `_ritirati.txt`.

## Salvataggi
`js/core/migra.js`: numero di versione dei salvataggi (`DATA_VER`). Se cambia il formato si aggiunge lì la conversione; prima di convertire l'app copia tutti i dati in `mondo-pre-migra`.

## Rapporto
Dopo ogni build: `data/_gen/rapporto.md` (domande per materia, copertura del programma, temi con meno di 5 domande).

## Dati che vanno ai genitori
Il collegamento automatico (cifrato) usa `licenze/mondo-sync.js`, pubblicato da Pianificazione: invia contatori dello studio, percorso e diario (emozioni, presenze, testi). Il QR porta solo numeri, emozioni e presenze (non è cifrato). Nome, aspetto, copione e capsula del tempo non vanno ai genitori (restano sull'iPad e nelle sue copie di sicurezza).

## Anteprime per il genitore
`?festa=prova` in fondo all'indirizzo: mostra la festa di compleanno senza salvare niente.

## Sito condiviso
Nello stesso sito ci sono anche Pianificazione (`/licenze/`) e Semestre filtro (`/semestre/`, sorgenti in `/sorgenti/`). La copia senza internet di Il mio mondo usa solo cache `mondo-…` e non intercetta le sottocartelle: non toccare le copie delle altre app. `deploy.sh` copia solo i file di Il mio mondo nella cartella principale.
