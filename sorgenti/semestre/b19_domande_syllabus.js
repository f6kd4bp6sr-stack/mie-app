/* ================= DOMANDE SULLE VOCI DEL SYLLABUS POCO COPERTE (9 dicembre 2026) =================
   Dal confronto con i syllabus MUR 2026/27: 23 voci (6 di Chimica, 17 di Biologia) avevano meno di 3 domande.
   Qui 3 domande nuove per voce, scritte da un autore e controllate una per una da un revisore indipendente. */
CHI_QB.push(...[
{
"t": "c4a",
"k": "m",
"q": "Un indicatore HIn ha pKa = 5. Che colore assume una soluzione a pH 7 che lo contiene?",
"o": [
"un colore intermedio, perché le due forme sono in quantità uguali",
"quello della forma basica In⁻, che prevale nettamente",
"un colore che dipende solo dalla concentrazione dell'indicatore",
"quello della forma acida HIn",
"nessun colore, in ogni caso"
],
"a": 1,
"s": "Dalla relazione pH = pKa + log([In⁻]/[HIn]) a pH 7 il rapporto [In⁻]/[HIn] vale 10² = 100: prevale la forma basica. Il colore intermedio si vede solo quando il pH è vicino al pKa, dove le due forme sono in quantità simili."
},
{
"t": "c4a",
"k": "m",
"q": "Che aspetto ha una soluzione a pH 3 che contiene fenolftaleina (zona di viraggio tra pH 8 e 10 circa)?",
"o": [
"blu",
"rosa-fucsia",
"incolore",
"gialla",
"rossa"
],
"a": 2,
"s": "Sotto la zona di viraggio la fenolftaleina è nella forma acida, incolore; diventa rosa-fucsia solo in ambiente basico, sopra pH 8 circa. La soluzione rossa a pH 3 descrive un altro indicatore, il metilarancio, che vira tra pH 3,1 e 4,4."
},
{
"t": "c4a",
"k": "c",
"q": "Un indicatore acido-base cambia colore in un intervallo di circa pKa ± ____ unità di pH.",
"a": [
"1",
"UNO",
"UNA"
],
"s": "L'occhio percepisce il colore di una forma quando questa è circa dieci volte più abbondante dell'altra. Per l'equazione di Henderson-Hasselbalch questo avviene a pH = pKa − 1 per la forma acida e a pH = pKa + 1 per quella basica: la zona di viraggio è larga circa due unità."
},
{
"t": "c4a",
"k": "m",
"q": "L'acido fosforico ha pKa₁ ≈ 2,1, pKa₂ ≈ 7,2 e pKa₃ ≈ 12,4. Quali specie sono presenti in concentrazioni uguali a pH 7,2?",
"o": [
"H₂PO₄⁻ e HPO₄²⁻",
"H₃PO₄ e PO₄³⁻",
"HPO₄²⁻ e PO₄³⁻",
"solo H₂PO₄⁻",
"H₃PO₄ e H₂PO₄⁻"
],
"a": 0,
"s": "Quando il pH è uguale a un pKa, l'acido e la base coniugata di quella dissociazione sono in concentrazioni uguali: a pH = pKa₂ sono H₂PO₄⁻ e HPO₄²⁻. È la coppia del tampone fosfato, efficace proprio intorno al pH fisiologico. H₃PO₄ e H₂PO₄⁻ si eguagliano invece a pH = pKa₁, circa 2."
},
{
"t": "c4a",
"k": "m",
"q": "Per l'acido solforico H₂SO₄ è corretto dire che:",
"o": [
"la seconda dissociazione è più forte della prima",
"la prima dissociazione è completa, la seconda (HSO₄⁻ → SO₄²⁻) è solo parziale",
"entrambe le dissociazioni sono deboli",
"in acqua non cede protoni",
"può cedere tre protoni"
],
"a": 1,
"s": "H₂SO₄ è un acido forte per il primo protone, mentre HSO₄⁻ è un acido di media forza (Ka₂ circa 10⁻²) e si dissocia solo in parte. In ogni acido poliprotico le dissociazioni successive sono più deboli, perché il protone deve staccarsi da una specie già carica negativamente."
},
{
"t": "c4a",
"k": "c",
"q": "In un acido poliprotico le costanti diminuiscono (Ka₁ > Ka₂ > Ka₃) perché ogni H⁺ deve staccarsi da una specie con carica sempre più ____.",
"a": [
"NEGATIVA"
],
"s": "Dopo la prima dissociazione l'anione negativo attrae il protone successivo più fortemente, quindi cederlo è più difficile; per l'acido fosforico i pKa passano da circa 2 a circa 7 e a circa 12. Per questo ogni dissociazione si può trattare separatamente nei calcoli del pH."
},
{
"t": "c5b",
"k": "m",
"q": "Un alogenuro alchilico terziario trattato a caldo con una base forte e ingombrante dà soprattutto:",
"o": [
"un etere",
"un alchene, per eliminazione",
"un alcano, per riduzione",
"un alcol, per sostituzione SN2",
"un acido carbossilico"
],
"a": 1,
"s": "Base forte, ingombro e temperatura elevata favoriscono l'eliminazione di H e alogeno da carboni adiacenti, con formazione di un doppio legame C=C. La SN2 è impedita sui carboni terziari dall'ingombro dei sostituenti, che non permette l'attacco del nucleofilo dal lato opposto all'alogeno."
},
{
"t": "c5b",
"k": "m",
"q": "Nella glicolisi l'enolasi trasforma il 2-fosfoglicerato in fosfoenolpiruvato togliendo una molecola d'acqua. Dal punto di vista chimico è:",
"o": [
"una sostituzione nucleofila acilica",
"un'addizione elettrofila",
"una condensazione aldolica",
"l'ossidazione di un alcol a chetone",
"un'eliminazione (disidratazione) che forma un doppio legame C=C"
],
"a": 4,
"s": "L'enolasi rimuove un –OH e un H da due carboni adiacenti: è una disidratazione, cioè un'eliminazione, e si forma l'enolo fosforilato. Non è un'ossidazione, perché lo stato di ossidazione complessivo della molecola non cambia e non intervengono NAD⁺ o FAD."
},
{
"t": "c5b",
"k": "c",
"q": "Le reazioni di eliminazione trasformano un composto saturo in uno ____, perché si forma un doppio legame.",
"a": [
"INSATURO"
],
"s": "Togliendo due atomi o gruppi da carboni adiacenti (H e alogeno, oppure H e OH) si forma un legame π tra quei carboni. È il processo opposto all'addizione elettrofila degli alcheni, che rompe il doppio legame e satura i carboni."
},
{
"t": "c6a",
"k": "m",
"q": "Quale reagente distingue un fenolo da un acido carbossilico?",
"o": [
"l'idrossido di sodio, che reagisce solo con il fenolo",
"il sodio metallico, che reagisce solo con l'acido carbossilico",
"il bicarbonato di sodio, che reagisce con l'acido carbossilico liberando CO₂ ma non con il fenolo",
"nessuno, perché hanno la stessa acidità",
"l'acqua, in cui il fenolo è più acido"
],
"a": 2,
"s": "Un acido carbossilico (pKa circa 4–5) è più acido dell'acido carbonico (pKa circa 6,4) e quindi protona il bicarbonato, che si decompone in CO₂ e acqua. Il fenolo (pKa circa 10) non ci riesce. L'idrossido di sodio invece reagisce con entrambi, quindi non li distingue."
},
{
"t": "c6a",
"k": "m",
"q": "Quale di questi fenoli è il più acido?",
"o": [
"4-nitrofenolo",
"4-metilfenolo",
"fenolo",
"4-amminofenolo",
"4-metossifenolo"
],
"a": 0,
"s": "Il gruppo nitro in para attira elettroni e delocalizza ulteriormente la carica dello ione fenato, quindi lo stabilizza: il pKa scende da circa 10 a circa 7. I gruppi elettron-donatori (metile, ammino, metossi) destabilizzano l'anione e rendono il fenolo meno acido."
},
{
"t": "c6a",
"k": "c",
"q": "La Ka del fenolo (pKa ≈ 10) è circa 10ⁿ volte quella dell'etanolo (pKa ≈ 16). Quanto vale n? ____",
"a": [
"6",
"SEI"
],
"s": "Ogni unità di pKa corrisponde a un fattore 10 nella Ka: 16 − 10 = 6, quindi il fenolo è circa un milione di volte più acido. La ragione è la risonanza: nello ione fenato la carica negativa si distribuisce sulle posizioni orto e para dell'anello, mentre nell'etossido resta concentrata sull'ossigeno."
},
{
"t": "c6b",
"k": "m",
"q": "Che cosa si ottiene dalla condensazione aldolica di due molecole di acetaldeide, prima della disidratazione?",
"o": [
"un chetone simmetrico",
"un estere",
"un'aldeide con un gruppo –OH sul carbonio β (3-idrossibutanale)",
"un acetale",
"un acido carbossilico"
],
"a": 2,
"s": "L'enolato di una molecola attacca il carbonile dell'altra e si forma un nuovo legame C–C: il prodotto, l'aldolo, porta il gruppo –OH sul carbonio β rispetto al carbonile. L'acetale nasce invece dall'addizione di due molecole di alcol al carbonile, senza formazione di legami C–C."
},
{
"t": "c6b",
"k": "m",
"q": "Quale di questi composti carbonilici NON può formare un enolato e quindi non può fare da nucleofilo in una condensazione aldolica?",
"o": [
"cicloesanone",
"propanale",
"benzaldeide (C₆H₅–CHO)",
"acetaldeide",
"acetone"
],
"a": 2,
"s": "Per formare l'enolato serve un idrogeno sul carbonio α al carbonile; nella benzaldeide il carbonile è legato direttamente all'anello aromatico, il cui carbonio non porta idrogeni. Può però fare da accettore, cioè ricevere l'attacco dell'enolato di un'altra molecola."
},
{
"t": "c6b",
"k": "c",
"q": "Dalla condensazione aldolica di due molecole di acetone (CH₃COCH₃) si forma un aldolo con ____ atomi di carbonio.",
"a": [
"6",
"SEI"
],
"s": "La condensazione aldolica unisce le due molecole con un nuovo legame C–C senza perdere atomi di carbonio: 3 + 3 = 6. Il prodotto è il 4-idrossi-4-metilpentan-2-one, con il gruppo –OH sul carbonio β rispetto al carbonile; anche l'eventuale disidratazione successiva toglie solo una molecola d'acqua e non cambia il numero di carboni."
},
{
"t": "c7d",
"k": "m",
"q": "La deaminazione spontanea della 5-metilcitosina nel DNA produce:",
"o": [
"una rottura del filamento",
"timina, che resta appaiata a una guanina ed è difficile da riconoscere come errore",
"uracile, rimosso facilmente dall'uracile-DNA glicosilasi",
"guanina",
"ipoxantina"
],
"a": 1,
"s": "La 5-metilcitosina, perdendo il gruppo amminico, diventa timina: il risultato è un appaiamento T–G con due basi normali del DNA, meno facile da correggere. Per questo i dinucleotidi CpG metilati sono punti caldi di mutazione C→T. L'uracile si forma invece dalla deaminazione della citosina non metilata."
},
{
"t": "c7d",
"k": "m",
"q": "Perché il DNA contiene timina e non uracile?",
"o": [
"perché l'uracile non si appaia con l'adenina",
"perché la timina forma tre legami a idrogeno con l'adenina",
"perché l'uracile non contiene azoto",
"perché l'uracile è una purina",
"così un uracile comparso nel DNA per deaminazione della citosina viene riconosciuto come danno e rimosso"
],
"a": 4,
"s": "Se il DNA usasse normalmente l'uracile, la riparazione non saprebbe distinguere un U «giusto» da uno nato dalla deaminazione di una C. Con la timina, ogni U nel DNA è un errore e l'uracile-DNA glicosilasi lo rimuove. Uracile e timina si appaiano entrambi con l'adenina con due legami a idrogeno."
},
{
"t": "c7d",
"k": "c",
"q": "La deaminazione dell'adenina produce ____, una base che si appaia con la citosina.",
"a": [
"IPOXANTINA"
],
"s": "Perdendo il gruppo amminico l'adenina diventa ipoxantina, la base dell'inosina, che si appaia con la citosina: dopo la replicazione la coppia A–T può diventare G–C. Allo stesso modo la citosina deaminata diventa uracile e si appaia con l'adenina."
}
]);
BIO_QB.push(...[
{
"t": "b1b",
"k": "m",
"q": "Quale caratteristica accomuna Archei e Batteri distinguendoli dagli Eucarioti?",
"o": [
"lipidi di membrana con legami etere",
"presenza di mitocondri",
"inizio della traduzione con formilmetionina",
"parete di peptidoglicano",
"assenza di un nucleo delimitato da membrana"
],
"a": 4,
"s": "Archei e Batteri sono entrambi procarioti: il DNA sta nel citoplasma, nel nucleoide, senza involucro nucleare. I lipidi con legami etere sono invece esclusivi degli Archei, mentre peptidoglicano e formilmetionina iniziale, tra i procarioti, sono tipici dei soli Batteri: sono differenze tra i due domini, non tratti comuni."
},
{
"t": "b1b",
"k": "m",
"q": "La penicillina blocca la costruzione della parete batterica. Perché è inefficace contro gli Archei?",
"o": [
"la loro parete non contiene peptidoglicano",
"hanno pareti di cellulosa",
"non hanno ribosomi",
"il loro DNA è racchiuso in un nucleo",
"producono tutti β-lattamasi"
],
"a": 0,
"s": "La penicillina inibisce gli enzimi che legano tra loro le catene del peptidoglicano, un polimero che negli Archei manca: alcuni hanno pseudomureina, altri pareti di proteine o glicoproteine. Le β-lattamasi sono un meccanismo di resistenza acquisito da alcuni batteri e non spiegano l'insensibilità di un intero dominio. Gli Archei hanno ribosomi e non hanno nucleo."
},
{
"t": "b1b",
"k": "c",
"q": "Molti Archei vivono in sorgenti calde, saline o acide: sono organismi ____.",
"a": [
"ESTREMOFILI",
"ESTREMOFILO"
],
"s": "Gli estremofili tollerano condizioni estreme: i termofili temperature elevate, gli alofili alte concentrazioni di sale, gli acidofili pH molto bassi. Non tutti gli Archei però sono estremofili: se ne trovano anche nel suolo, negli oceani e nell'intestino umano, dove vivono Archei metanogeni."
},
{
"t": "b1d",
"k": "m",
"q": "L'RNA XIST, che ricopre uno dei due cromosomi X nelle cellule femminili e lo rende inattivo, è un esempio di:",
"o": [
"mRNA tradotto in una proteina della cromatina",
"RNA ribosomale",
"RNA non codificante lungo con funzione regolativa",
"microRNA di circa 22 nucleotidi",
"RNA virale integrato nel genoma"
],
"a": 2,
"s": "XIST è un RNA lungo che non viene tradotto: rimane sul cromosoma X da cui è trascritto e recluta complessi che lo rendono eterocromatico (corpo di Barr). Anche i microRNA sono non codificanti, ma sono lunghi circa 22 nucleotidi e agiscono appaiandosi a mRNA bersaglio, non ricoprendo un cromosoma."
},
{
"t": "b1d",
"k": "m",
"q": "Quale coppia associa correttamente un RNA non codificante alla sua funzione?",
"o": [
"rRNA — riconoscimento dei codoni di stop",
"tRNA — esportazione dell'mRNA dal nucleo",
"miRNA — catalisi del legame peptidico",
"snRNA — riconoscimento dei siti di splicing nello spliceosoma",
"snoRNA — sintesi del primer di replicazione"
],
"a": 3,
"s": "Gli snRNA (U1, U2, U4, U5, U6) formano con proteine le snRNP dello spliceosoma, che riconoscono i confini tra esoni e introni. Il legame peptidico è catalizzato dall'rRNA della subunità maggiore, non da un miRNA, che regola invece stabilità e traduzione degli mRNA; i codoni di stop sono riconosciuti da fattori di rilascio proteici."
},
{
"t": "b1d",
"k": "c",
"q": "Gli RNA che non vengono tradotti in proteine ma hanno funzioni strutturali, catalitiche o regolative si dicono RNA non ____.",
"a": [
"CODIFICANTI",
"CODIFICANTE"
],
"s": "rRNA, tRNA, snRNA, snoRNA, miRNA e lncRNA sono RNA non codificanti: la loro funzione dipende dalla sequenza e dalla struttura dell'RNA stesso. Solo l'mRNA porta l'informazione per una proteina, e anche in esso le regioni 5'UTR e 3'UTR non vengono tradotte."
},
{
"t": "b2b",
"k": "m",
"q": "Un attivatore si lega a un enhancer, ma il promotore è coperto da un nucleosoma. Quale intervento lo rende accessibile senza modificare covalentemente gli istoni?",
"o": [
"la metilazione delle citosine del promotore",
"l'acetilazione delle lisine istoniche da parte di un'acetiltransferasi",
"la formazione della fibra da 30 nm",
"il legame dell'istone H1 al DNA linker",
"un complesso di rimodellamento ATP-dipendente che fa scorrere o espelle il nucleosoma"
],
"a": 4,
"s": "I complessi di rimodellamento, come SWI/SNF, usano l'idrolisi dell'ATP per spostare o rimuovere i nucleosomi e liberare il tratto di DNA, senza toccare chimicamente gli istoni. Anche l'acetilazione apre la cromatina, ma è proprio una modificazione covalente e la domanda la esclude; metilazione del DNA e istone H1 favoriscono invece la compattazione."
},
{
"t": "b2b",
"k": "m",
"q": "Una mutazione inattiva la subunità ATPasica di un complesso di rimodellamento della cromatina. L'effetto più probabile è:",
"o": [
"i geni il cui promotore deve essere liberato dai nucleosomi restano poco espressi",
"i telomeri si accorciano a ogni divisione",
"vengono tradotti mRNA non maturi",
"la replicazione si arresta per mancanza di primasi",
"la cellula perde tutti gli istoni"
],
"a": 0,
"s": "Senza ATPasi il complesso non riesce a riposizionare i nucleosomi, quindi i promotori che devono essere liberati restano inaccessibili ai fattori di trascrizione. Il rimodellamento sposta gli istoni ma non li elimina dalla cellula. Mutazioni di subunità di SWI/SNF si trovano in diversi tumori."
},
{
"t": "b2b",
"k": "c",
"q": "Un complesso di rimodellamento sposta il nucleosoma che copriva un promotore: ora quel tratto di DNA è accessibile ai fattori generali di ____ e alla RNA polimerasi II.",
"a": [
"TRASCRIZIONE"
],
"s": "Un nucleosoma sul promotore impedisce il legame dei fattori generali di trascrizione e della RNA polimerasi II. I complessi di rimodellamento, come SWI/SNF, usano l'ATP per farlo scorrere o espellerlo senza modificare chimicamente gli istoni, e per questo sono tra i coattivatori reclutati dagli attivatori legati agli enhancer."
},
{
"t": "b2b",
"k": "m",
"q": "Condensine e coesine sono complessi ad anello della stessa famiglia (SMC). Quale affermazione è corretta?",
"o": [
"entrambe fanno parte dell'ottamero istonico",
"le condensine compattano ciascun cromatidio, le coesine tengono uniti i cromatidi fratelli",
"le condensine tengono uniti i cromatidi fratelli fino all'anafase",
"le condensine tagliano le coesine all'anafase",
"le coesine compattano i cromosomi in profase"
],
"a": 1,
"s": "Le condensine, attivate all'ingresso in mitosi, ripiegano la cromatina in anse e la compattano nel cromosoma mitotico. La coesione tra cromatidi fratelli è opera delle coesine, che stabiliscono la coesione durante la replicazione e vengono tagliate dalla separasi all'anafase: scambiare le due funzioni è l'errore più comune."
},
{
"t": "b2b",
"k": "m",
"q": "All'inizio della mitosi la CDK1 associata alla ciclina B fosforila le condensine. Qual è la conseguenza?",
"o": [
"la cromatina si decondensa",
"le condensine vengono degradate nel proteasoma",
"l'involucro nucleare si riforma",
"le condensine si attivano e compattano i cromosomi",
"i cromatidi fratelli si separano"
],
"a": 3,
"s": "La fosforilazione da parte di CDK1-ciclina B attiva le condensine, che usano ATP per organizzare la cromatina in anse e compattarla: per questo la condensazione coincide con l'ingresso in mitosi. La separazione dei cromatidi avviene solo all'anafase, dopo la degradazione della securina e il taglio delle coesine."
},
{
"t": "b2b",
"k": "c",
"q": "Nel cromosoma metafasico le anse di cromatina sono organizzate attorno a un asse proteico ricco di topoisomerasi II e di ____.",
"a": [
"CONDENSINE",
"CONDENSINA"
],
"s": "L'impalcatura del cromosoma mitotico contiene condensine e topoisomerasi II: le prime organizzano e compattano le anse, la seconda scioglie gli intrecci tra le molecole di DNA. Le coesine, invece, uniscono i due cromatidi fratelli e non formano l'asse di ciascun cromatidio."
},
{
"t": "b3b",
"k": "m",
"q": "Un gene eucariotico tipico che codifica una proteina comprende:",
"o": [
"il cappuccio e la coda di poli-A già scritti nel DNA",
"solo la sequenza dal codone d'inizio al codone di stop",
"promotore, esoni e introni, regioni non tradotte al 5' e al 3'",
"soltanto esoni, perché gli introni non fanno parte del gene",
"più sequenze codificanti trascritte in un unico mRNA policistronico"
],
"a": 2,
"s": "Il gene comprende le sequenze regolative come il promotore e tutta la regione trascritta, con esoni, introni e le regioni 5'UTR e 3'UTR. Il cappuccio e la coda di poli-A non sono scritti nel DNA: vengono aggiunti durante la maturazione dell'RNA. L'mRNA policistronico è tipico degli operoni dei procarioti."
},
{
"t": "b3b",
"k": "m",
"q": "Perché nei batteri un unico mRNA può essere tradotto in più proteine distinte, mentre negli eucarioti di regola no?",
"o": [
"i ribosomi eucariotici sono più piccoli",
"nei batteri non esistono codoni d'inizio",
"nei batteri il codice genetico è diverso",
"gli mRNA eucariotici non hanno codoni di stop",
"nei batteri ogni sequenza codificante ha un proprio sito di attacco del ribosoma; negli eucarioti il ribosoma parte dal cappuccio e usa di solito il primo AUG"
],
"a": 4,
"s": "Nell'mRNA policistronico batterico ogni cistrone ha davanti una sequenza (Shine-Dalgarno) dove la subunità minore si lega, quindi ciascuna proteina inizia in modo indipendente. Negli eucarioti la subunità minore si lega al cappuccio e scorre fino al primo AUG adatto, quindi l'mRNA è monocistronico. Il codice genetico è invece quasi universale."
},
{
"t": "b3b",
"k": "c",
"q": "Un mRNA che contiene l'informazione per una sola catena polipeptidica, come la maggior parte degli mRNA eucariotici, si dice ____.",
"a": [
"MONOCISTRONICO"
],
"s": "Monocistronico significa «con un solo cistrone», cioè una sola sequenza codificante. I procarioti trascrivono spesso più geni contigui in un unico mRNA policistronico, come nell'operone lac; negli eucarioti la traduzione parte dal cappuccio e di regola produce una sola proteina per mRNA."
},
{
"t": "b3b",
"k": "m",
"q": "Quale esempio corrisponde a un controllo POST-TRASCRIZIONALE dell'espressione genica?",
"o": [
"la metilazione delle citosine del promotore",
"il legame di un attivatore a un enhancer",
"la fosforilazione di un enzima che lo attiva",
"lo splicing alternativo che produce due isoforme dallo stesso pre-mRNA",
"l'ubiquitinazione di una proteina che la avvia al proteasoma"
],
"a": 3,
"s": "Il controllo post-trascrizionale agisce sull'RNA già sintetizzato: maturazione e splicing alternativo, esportazione, stabilità. Fosforilazione e ubiquitinazione agiscono sulla proteina già prodotta, quindi sono controlli post-traduzionali; enhancer e metilazione del promotore regolano la trascrizione."
},
{
"t": "b3b",
"k": "m",
"q": "In condizioni di stress la fosforilazione del fattore di inizio eIF2 riduce rapidamente la sintesi di quasi tutte le proteine. Si tratta di un controllo:",
"o": [
"epigenetico",
"trascrizionale",
"post-trascrizionale, per splicing alternativo",
"post-traduzionale delle proteine bersaglio",
"traduzionale"
],
"a": 4,
"s": "eIF2 porta il tRNA iniziatore alla subunità minore; quando è fosforilato non viene ricaricato con GTP e l'inizio della traduzione rallenta per quasi tutti gli mRNA, che restano intatti. Anche eIF2 subisce una modificazione post-traduzionale, ma ciò che viene regolato è la traduzione degli mRNA, non l'attività delle proteine già sintetizzate."
},
{
"t": "b3b",
"k": "c",
"q": "Il livello di controllo dell'espressione genica più frequente e più economico, perché evita di produrre RNA inutile, è quello ____.",
"a": [
"TRASCRIZIONALE"
],
"s": "Decidere se un gene viene trascritto evita di spendere energia per RNA e proteine non necessari: è il livello su cui agiscono fattori di trascrizione, enhancer, silencer e stato della cromatina. I livelli successivi (post-trascrizionale, traduzionale, post-traduzionale) permettono risposte più rapide o più fini."
},
{
"t": "b3c",
"k": "m",
"q": "L'enzima ADAR deamina adenosine dell'mRNA trasformandole in inosine. Che effetto può avere in un codone?",
"o": [
"l'inosina viene letta come guanosina, quindi il codone può specificare un altro amminoacido",
"l'inosina rende l'mRNA policistronico",
"l'inosina viene letta come uracile e crea sempre un codone di stop",
"l'inosina blocca in ogni caso la traduzione",
"l'inosina viene rimossa dallo spliceosoma"
],
"a": 0,
"s": "Durante la traduzione l'inosina si appaia come una G, quindi l'editing A→I equivale a un cambio A→G nel codone: nel recettore del glutammato GluA2 una glutammina diventa arginina e il canale diventa poco permeabile al Ca²⁺. La creazione di un codone di stop per editing è invece il caso dell'ApoB, dove la modifica è C→U."
},
{
"t": "b3c",
"k": "m",
"q": "Che cosa distingue l'editing dell'RNA dallo splicing?",
"o": [
"l'editing avviene sul DNA, lo splicing sull'RNA",
"l'editing avviene solo nei procarioti",
"l'editing aggiunge il cappuccio al 5'",
"l'editing cambia singoli nucleotidi della sequenza dell'RNA, lo splicing rimuove gli introni e unisce gli esoni",
"l'editing elimina esoni interi"
],
"a": 3,
"s": "Con l'editing la sequenza dell'mRNA maturo differisce da quella del gene in singole basi, modificate da enzimi di deaminazione (C→U nell'ApoB, A→I con ADAR). Lo splicing invece taglia e ricuce tratti lunghi. L'editing dell'RNA non va confuso con l'editing del genoma, che modifica il DNA."
},
{
"t": "b3c",
"k": "c",
"q": "Nel fegato l'mRNA dell'apolipoproteina B non subisce editing e viene tradotto per intero: la proteina prodotta è l'ApoB-____.",
"a": [
"100"
],
"s": "Negli enterociti invece un enzima deamina una citosina dell'mRNA e trasforma il codone CAA in UAA, un codone di stop: la proteina si ferma a circa il 48% della lunghezza ed è l'ApoB-48. Dallo stesso gene si ottengono così due proteine diverse in due tessuti, senza splicing alternativo."
},
{
"t": "b3d",
"k": "m",
"q": "I microRNA riconoscono di solito sequenze complementari situate:",
"o": [
"negli anticodoni dei tRNA",
"sul codone d'inizio",
"negli introni del pre-mRNA",
"nella 3'UTR dell'mRNA bersaglio",
"nel promotore del gene bersaglio"
],
"a": 3,
"s": "Il complesso RISC guidato dal microRNA si appaia a brevi sequenze soprattutto nella 3'UTR, poi reprime la traduzione o fa degradare l'mRNA. Il promotore è DNA e non viene raggiunto dai microRNA, che agiscono nel citoplasma sugli mRNA maturi."
},
{
"t": "b3d",
"k": "m",
"q": "Con poco ferro, le proteine IRP si legano agli elementi IRE nella 3'UTR dell'mRNA del recettore della transferrina. Che effetto hanno?",
"o": [
"bloccano l'inizio della traduzione come avviene per la ferritina",
"stabilizzano l'mRNA e la cellula produce più recettori per captare ferro",
"fanno degradare l'mRNA e i recettori diminuiscono",
"fanno secernere il recettore",
"cambiano lo splicing del recettore"
],
"a": 1,
"s": "Le IRP legate alla 3'UTR proteggono l'mRNA dal taglio delle nucleasi, quindi aumenta la sintesi dei recettori e la cellula capta più ferro. Lo stesso legame nella 5'UTR della ferritina blocca invece l'inizio della traduzione: la posizione dell'elemento nell'UTR decide l'effetto."
},
{
"t": "b3d",
"k": "c",
"q": "Il segnale di poliadenilazione AAUAAA si trova nella regione non tradotta all'estremità ____ dell'mRNA (scrivi 5' o 3').",
"a": [
"3'",
"3",
"3’"
],
"s": "La sequenza AAUAAA, a valle del codone di stop, indica dove tagliare il pre-mRNA e aggiungere la coda di poli-A. La 5'UTR, all'altra estremità, contiene invece elementi che regolano l'inizio della traduzione."
},
{
"t": "b4b",
"k": "m",
"q": "Nella sindrome di Marfan la mutazione di un solo gene, quello della fibrillina-1, provoca alterazioni scheletriche, lussazione del cristallino e dilatazione dell'aorta. È un esempio di:",
"o": [
"eredità poligenica",
"penetranza incompleta",
"pleiotropia",
"epistasi",
"codominanza"
],
"a": 2,
"s": "Pleiotropia significa che un gene ha effetti su più caratteri: la fibrillina-1 è un componente delle microfibrille del connettivo presenti in ossa, occhio e parete dei vasi. L'epistasi richiede invece due geni diversi, uno dei quali maschera l'effetto dell'altro, e l'eredità poligenica è il contrario della pleiotropia: molti geni per un solo carattere."
},
{
"t": "b4b",
"k": "m",
"q": "Quale situazione descrive la pleiotropia?",
"o": [
"mutazioni del gene CFTR causano malattia polmonare, insufficienza pancreatica e infertilità maschile",
"mutazioni in geni diversi causano la stessa forma di sordità",
"un gene maschera l'effetto di un altro gene",
"due alleli diversi dello stesso gene danno gravità diverse della malattia",
"un carattere dipende da molti geni con effetti additivi"
],
"a": 0,
"s": "Nella fibrosi cistica un solo gene alterato colpisce polmoni, pancreas e dotti deferenti: è pleiotropia. Il caso di geni diversi che danno lo stesso fenotipo si chiama invece eterogeneità genetica, ed è il distrattore più facile da confondere perché anche lì un fenotipo e più geni sono collegati, ma nel verso opposto."
},
{
"t": "b4b",
"k": "c",
"q": "La fenilchetonuria non trattata causa sia disabilità intellettiva sia pelle e capelli chiari: un unico difetto enzimatico ha effetti multipli, fenomeno detto ____.",
"a": [
"PLEIOTROPIA"
],
"s": "Il difetto della fenilalanina idrossilasi fa accumulare fenilalanina, tossica per il cervello in sviluppo, e riduce la tirosina disponibile per sintetizzare melanina. Un gene, più effetti: è pleiotropia. La dieta povera di fenilalanina previene i danni, ed è anche un esempio di espressione genica modulata dall'ambiente."
},
{
"t": "b4b",
"k": "m",
"q": "Un carattere dipende da tre geni indipendenti (A, B, C); ogni allele maiuscolo aggiunge un'unità di pigmento in modo additivo. Quante classi fenotipiche si ottengono dall'incrocio AaBbCc × AaBbCc?",
"o": [
"7",
"3",
"8",
"64",
"27"
],
"a": 0,
"s": "Il fenotipo dipende solo dal numero di alleli maiuscoli, che va da 0 a 6: sette classi, cioè 2n + 1 con n = 3 geni. 27 è il numero dei genotipi diversi e 64 il numero delle combinazioni di gameti nel quadrato di Punnett, ma molti genotipi diversi danno lo stesso fenotipo."
},
{
"t": "b4b",
"k": "m",
"q": "Nello stesso incrocio poligenico additivo AaBbCc × AaBbCc, qual è la probabilità di un figlio aabbcc, con il fenotipo più chiaro?",
"o": [
"1/16",
"1/64",
"1/7",
"1/8",
"1/27"
],
"a": 1,
"s": "Per ogni gene la probabilità di un figlio omozigote recessivo è 1/4; con tre geni indipendenti si moltiplica: (1/4)³ = 1/64. Il valore 1/7 nasce dall'errore di considerare equiprobabili le sette classi fenotipiche, che invece seguono una distribuzione a campana con gli estremi rari."
},
{
"t": "b4b",
"k": "c",
"q": "Nei caratteri poligenici additivi, quando aumenta il numero dei geni coinvolti la distribuzione dei fenotipi nella popolazione si avvicina a una curva ____ (a campana).",
"a": [
"GAUSSIANA",
"NORMALE",
"DI GAUSS"
],
"s": "Con molti geni a piccolo effetto le classi fenotipiche diventano numerose e vicine, e l'ambiente le rende continue: il risultato è una distribuzione normale (gaussiana), come per altezza o pressione arteriosa. Per questo si parla di eredità quantitativa."
},
{
"t": "b4b",
"k": "m",
"q": "Il gene IGF2 è soggetto a imprinting: si esprime solo l'allele ereditato dal padre. Un bambino riceve dal padre un allele IGF2 non funzionante e dalla madre un allele normale. Che cosa ci si aspetta?",
"o": [
"l'allele paterno viene riparato prima della nascita",
"il bambino è un eterozigote composto",
"IGF2 viene espresso in quantità doppia",
"IGF2 viene espresso normalmente dall'allele materno",
"IGF2 non viene espresso, perché l'allele materno è silenziato"
],
"a": 4,
"s": "Per i geni con imprinting conta l'origine dell'allele: l'allele materno di IGF2 è silenziato dall'imprinting, quindi l'unico che potrebbe esprimersi è quello paterno, che qui non funziona. L'idea che l'allele sano compensi vale per i geni senza imprinting, ed è proprio la trappola della domanda."
},
{
"t": "b4b",
"k": "m",
"q": "Un bambino con disomia uniparentale materna del cromosoma 15 (due copie materne e nessuna paterna) ha la sindrome di Prader-Willi. Perché?",
"o": [
"entrambe le copie materne sono mutate",
"mancano le copie attive dei geni che si esprimono solo dall'allele paterno",
"il bambino ha una trisomia 15",
"l'imprinting si cancella nelle cellule somatiche",
"manca la copia materna del gene UBE3A"
],
"a": 1,
"s": "Nella regione 15q11-q13 alcuni geni si esprimono solo dal cromosoma paterno: con due cromosomi 15 materni questi geni sono spenti su entrambi, come se la copia paterna mancasse. La mancanza della copia materna attiva di UBE3A causa invece la sindrome di Angelman, che qui non può verificarsi perché le copie materne sono due."
},
{
"t": "b4b",
"k": "c",
"q": "Il marchio dell'imprinting genomico è soprattutto la ____ del DNA, cancellata e ristabilita nella linea germinale secondo il sesso del genitore.",
"a": [
"METILAZIONE"
],
"s": "Nelle regioni di controllo dei geni con imprinting le citosine sono metilate in modo diverso sull'allele materno e su quello paterno. Nella gametogenesi i vecchi marchi vengono cancellati e se ne stabiliscono di nuovi secondo il sesso dell'individuo: per questo il marchio dipende dal genitore che trasmette l'allele e non dalla sequenza."
},
{
"t": "b4d",
"k": "m",
"q": "Un uomo con una delezione della regione AZF del cromosoma Y, che causa azoospermia, ha figli con la procreazione assistita. A chi trasmetterà la delezione?",
"o": [
"a tutti i figli maschi e a nessuna figlia",
"a nessuno, perché le delezioni del cromosoma Y non si ereditano",
"a metà dei figli maschi",
"a tutti i figli, maschi e femmine",
"a tutte le figlie"
],
"a": 0,
"s": "Il cromosoma Y passa dal padre a tutti i figli maschi e mai alle figlie, che ricevono dal padre il cromosoma X. Per questo i figli maschi concepiti con queste tecniche erediteranno la delezione e con essa il rischio di infertilità. La trasmissione a metà dei figli vale invece per un allele autosomico in eterozigosi."
},
{
"t": "b4d",
"k": "m",
"q": "In un albero genealogico, quale osservazione esclude l'eredità legata all'Y?",
"o": [
"un nonno paterno affetto",
"l'assenza di femmine affette",
"un padre affetto con tutti i figli maschi affetti",
"una femmina affetta",
"la presenza del carattere in tutte le generazioni"
],
"a": 3,
"s": "Le femmine non hanno cromosoma Y, quindi non possono manifestare un carattere legato all'Y: basta una femmina affetta per escluderlo. Un padre affetto con tutti i figli maschi affetti è invece proprio il quadro atteso per questo tipo di eredità."
},
{
"t": "b4d",
"k": "c",
"q": "Il gene ____ sul cromosoma Y avvia nell'embrione lo sviluppo dei testicoli.",
"a": [
"SRY"
],
"s": "SRY codifica un fattore di trascrizione che avvia il differenziamento della gonade in testicolo; il testosterone prodotto poi guida lo sviluppo maschile. Se SRY passa sull'X per un crossing over anomalo si può avere un individuo XX con sviluppo maschile, e se SRY è mutato un individuo XY con sviluppo femminile."
},
{
"t": "b5b",
"k": "m",
"q": "I precursori dei microRNA (pre-miRNA) escono dal nucleo grazie a:",
"o": [
"vescicole che gemmano dall'involucro nucleare",
"la diffusione libera attraverso la membrana nucleare",
"il recettore NXF1, senza Ran",
"l'esportina 5, in un processo che richiede Ran-GTP",
"l'importina α"
],
"a": 3,
"s": "Il pre-miRNA a forcina viene riconosciuto dall'esportina 5 legata a Ran-GTP, attraversa il poro e nel citosol viene tagliato da Dicer. NXF1 esporta invece la maggior parte degli mRNA, senza bisogno del ciclo di Ran: è il distrattore più insidioso perché anche lui trasporta RNA."
},
{
"t": "b5b",
"k": "m",
"q": "Un pre-mRNA che contiene ancora introni di regola non viene esportato nel citosol. Perché?",
"o": [
"finché è legato ai fattori di splicing non riceve i fattori che lo caricano sul recettore di esportazione",
"gli introni contengono un segnale di localizzazione nucleare",
"il pre-mRNA non ha il cappuccio al 5'",
"i pori nucleari lasciano passare solo molecole più piccole di 5 kDa",
"nel citosol verrebbe subito degradato dai lisosomi"
],
"a": 0,
"s": "L'esportazione è legata alla maturazione: i fattori che portano l'mRNA al recettore NXF1 vengono caricati con il completamento dello splicing, mentre lo spliceosoma trattiene i trascritti incompleti. È un controllo di qualità che evita di tradurre proteine sbagliate. I pori lasciano passare complessi molto grandi in modo attivo, quindi la dimensione non è il motivo."
},
{
"t": "b5b",
"k": "c",
"q": "I tRNA maturi escono dal nucleo legati all'esportina-____ (una lettera), in un processo che richiede Ran-GTP.",
"a": [
"T"
],
"s": "L'esportina-t riconosce i tRNA maturi e li porta nel citosol insieme a Ran-GTP; nel citosol RanGAP fa idrolizzare il GTP e il complesso si scioglie. Le vie di uscita sono diverse per i diversi RNA: NXF1 per gli mRNA, esportina 5 per i pre-miRNA, esportina 1 (CRM1) per le subunità ribosomiali."
},
{
"t": "b6c",
"k": "m",
"q": "Il recettore Notch di una cellula viene attivato dal ligando Delta ancorato alla membrana della cellula adiacente. Questa segnalazione è:",
"o": [
"sinaptica",
"paracrina, per diffusione del ligando",
"endocrina",
"autocrina",
"dipendente dal contatto (iuxtacrina)"
],
"a": 4,
"s": "Delta è una proteina di membrana e non viene liberata: il segnale passa solo tra cellule che si toccano. Nella segnalazione paracrina il ligando invece si stacca e diffonde nel liquido extracellulare verso cellule vicine."
},
{
"t": "b6c",
"k": "m",
"q": "Che cosa distingue la segnalazione endocrina da quella paracrina?",
"o": [
"l'ormone endocrino agisce solo sulla cellula che lo produce",
"il segnale paracrino è sempre un neurotrasmettitore",
"la segnalazione endocrina richiede il contatto diretto tra cellule",
"solo la segnalazione paracrina usa recettori",
"l'ormone endocrino viaggia nel sangue e raggiunge cellule lontane, il segnale paracrino agisce su cellule vicine"
],
"a": 4,
"s": "Gli ormoni endocrini, come l'insulina, entrano in circolo e agiscono su qualsiasi cellula del corpo che abbia il recettore. I segnali paracrini, come molti fattori di crescita, agiscono localmente perché vengono captati o degradati in fretta. Agire sulla cellula che produce il segnale è invece la definizione di segnalazione autocrina."
},
{
"t": "b6c",
"k": "c",
"q": "Nella segnalazione ____ il neurotrasmettitore liberato dal terminale di un neurone agisce su una cellula bersaglio distante poche decine di nanometri.",
"a": [
"SINAPTICA",
"SINAPTICO",
"NEURONALE"
],
"s": "Nella sinapsi chimica il neurotrasmettitore attraversa una fessura di circa 20 nm e agisce solo sulla cellula collegata, con grande velocità e precisione. Un ormone endocrino raggiunge invece tutto il corpo attraverso il sangue, ma impiega più tempo."
},
{
"t": "b6c",
"k": "m",
"q": "La nitroglicerina dà sollievo nell'angina pectoris perché:",
"o": [
"entra nel nucleo e attiva geni vasodilatatori",
"attiva un recettore tirosin-chinasico dell'endotelio",
"libera ossido nitrico, che attiva la guanilato ciclasi solubile e fa rilassare la muscolatura liscia dei vasi",
"inibisce la fosfodiesterasi che degrada il cGMP",
"blocca i recettori β-adrenergici del cuore"
],
"a": 2,
"s": "L'NO attraversa le membrane e lega l'eme della guanilato ciclasi solubile nel citosol: il cGMP aumenta, attiva la PKG e la muscolatura liscia si rilassa, dilatando i vasi. Anche l'inibizione della fosfodiesterasi (come fa il sildenafil) aumenta il cGMP, ma è un altro farmaco con un altro meccanismo."
},
{
"t": "b6c",
"k": "m",
"q": "Quale di queste molecole segnale agisce tramite un recettore nucleare pur non essendo uno steroide?",
"o": [
"l'adrenalina",
"il glucagone",
"l'insulina",
"l'acetilcolina",
"l'ormone tiroideo T₃"
],
"a": 4,
"s": "Il T₃ entra nella cellula con trasportatori di membrana e si lega a un recettore nucleare della stessa superfamiglia dei recettori degli steroidi, che regola la trascrizione. Adrenalina, insulina, acetilcolina e glucagone sono idrofili e agiscono tramite recettori di membrana."
},
{
"t": "b6c",
"k": "c",
"q": "L'ossido nitrico vive pochi secondi e agisce solo sulle cellule vicine a quella che lo produce: è un segnale di tipo ____.",
"a": [
"PARACRINO",
"PARACRINA"
],
"s": "Le cellule endoteliali producono NO, che diffonde nella muscolatura liscia sottostante e la fa rilassare; la sua vita brevissima impedisce che agisca a distanza. Pur agendo su un bersaglio intracellulare, la guanilato ciclasi solubile, per la distanza percorsa è un segnale paracrino."
},
{
"t": "b6c",
"k": "m",
"q": "Il recettore GABA-A è un canale ionico attivato dal ligando. Che cosa succede quando il GABA si lega?",
"o": [
"il recettore dimerizza e si autofosforila",
"si attiva una proteina G che produce cAMP",
"si apre un canale per il Cl⁻ e il neurone tende a iperpolarizzarsi",
"si apre un canale per il Na⁺ e il neurone si depolarizza",
"il GABA entra nel nucleo e regola la trascrizione"
],
"a": 2,
"s": "L'ingresso di Cl⁻ rende l'interno più negativo e allontana il neurone dalla soglia: è il principale meccanismo di inibizione nel cervello, potenziato da farmaci come le benzodiazepine. L'apertura di un canale per il Na⁺ descrive invece i recettori eccitatori, come quello nicotinico."
},
{
"t": "b6c",
"k": "m",
"q": "Nella miastenia gravis gli autoanticorpi bloccano i recettori nicotinici dell'acetilcolina della placca motoria. Di che tipo di recettore si tratta?",
"o": [
"un recettore intracellulare",
"un recettore accoppiato a proteine G",
"un recettore tirosin-chinasico",
"un recettore-canale cationico che depolarizza la fibra muscolare",
"un recettore di morte"
],
"a": 3,
"s": "Il recettore nicotinico è un pentamero che, legate due molecole di acetilcolina, apre un canale per cationi (soprattutto Na⁺) e depolarizza la membrana in millisecondi. I recettori muscarinici per l'acetilcolina sono invece accoppiati a proteine G: stesso neurotrasmettitore, recettore diverso."
},
{
"t": "b6c",
"k": "c",
"q": "I recettori accoppiati a canali ionici si chiamano anche recettori ____, a differenza di quelli «metabotropici» accoppiati a proteine G.",
"a": [
"IONOTROPICI",
"IONOTROPICO"
],
"s": "Nei recettori ionotropici il sito di legame e il canale fanno parte della stessa proteina, quindi la risposta arriva in millisecondi. I metabotropici agiscono tramite proteine G e secondi messaggeri: la risposta è più lenta ma amplificata."
},
{
"t": "b6c",
"k": "m",
"q": "Dopo una stimolazione prolungata un recettore β-adrenergico risponde sempre meno. Qual è il principale meccanismo di questa desensitizzazione rapida?",
"o": [
"la proteina Gs resta sempre attiva",
"la cellula sintetizza più recettori",
"una chinasi specifica (GRK) fosforila il recettore attivo e la β-arrestina, legandosi, impedisce l'accoppiamento con la proteina G",
"l'adrenalina viene degradata nel nucleo",
"il gene del recettore va incontro a mutazione"
],
"a": 2,
"s": "Le GRK riconoscono solo il recettore occupato dal ligando e lo fosforilano; la β-arrestina si lega ai residui fosforilati e copre il sito di contatto con la proteina G. La sintesi di nuovi recettori farebbe semmai aumentare la risposta, mentre la desensitizzazione la riduce in pochi minuti."
},
{
"t": "b6c",
"k": "m",
"q": "Oltre a staccare il recettore dalla proteina G, la β-arrestina favorisce:",
"o": [
"il trasporto del recettore nel nucleo",
"l'endocitosi del recettore in vescicole rivestite di clatrina",
"la sintesi di cAMP",
"l'idrolisi del GTP sulla subunità α",
"l'apertura di canali per il Cl⁻"
],
"a": 1,
"s": "La β-arrestina lega la clatrina e l'adattatore AP2, quindi porta il recettore nelle fossette rivestite e lo fa internalizzare; dall'endosoma il recettore viene riciclato in membrana oppure degradato nei lisosomi. L'idrolisi del GTP è opera della subunità α stessa, aiutata da proteine GAP, e non dipende dall'arrestina."
},
{
"t": "b6c",
"k": "c",
"q": "Nei bastoncelli un fotone trasforma l'11-cis-retinale legato all'opsina nella forma tutto-____, e la rodopsina si attiva.",
"a": [
"TRANS"
],
"s": "L'isomerizzazione cis→trans cambia la forma della rodopsina, che attiva la transducina, una proteina G; questa attiva una fosfodiesterasi che abbassa il cGMP, i canali cationici si chiudono e la cellula si iperpolarizza. Il retinale tutto-trans deve poi essere riconvertito nella forma 11-cis per una nuova risposta."
}
]);
