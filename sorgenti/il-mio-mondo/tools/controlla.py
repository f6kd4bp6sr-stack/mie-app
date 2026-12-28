"""Controllo automatico dei contenuti di «Il mio mondo».
Si esegue da solo a ogni build (build.py). Se trova ERRORI il build si ferma: niente viene pubblicato.
- ogni domanda: codice (id) unico, 3 risposte diverse e non vuote, riga chiave fino a 12 parole, spiegazione presente
- i codici non spariscono mai (registro data/domande/quiz/_codici.txt): una domanda tolta va scritta in _ritirati.txt
- storie (data/storie): codici, lunghezza, domanda finale, fonti delle storie vere
- spiegazioni: mappa (raggiera, ciclo, linea, scala), racconto breve, argomenti «da guardare insieme» senza domande
- nessun termine da non pubblicare (elenco a impronte con chiave segreta, tools/guardia.py)
- rapporto: data/_gen/rapporto.md con il conteggio per materia e la copertura del programma (data/programma/*.json)
"""
import glob, json, os, re, sys

D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
QDIR = D + 'data/domande/quiz/'
import json as _j
_A = _j.load(open(D + 'data/domande/argomenti.json', encoding='utf-8')) if os.path.exists(D + 'data/domande/argomenti.json') else {}
ARG_IDS = {u: {t[0] for t in L} for u, L in _A.items()}
# termini che non devono comparire nei contenuti: solo impronte, le parole non sono nel codice pubblico
import os as _os, sys as _sys
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
from guardia import guarda  # impronte con chiave segreta: tools/guardia.py
REGOLE = [[1, 8, 1, "17d316fb6aaea33f", "3:7023d4088b10f675"], [2, 4, 1, "d4eb37f3cce424a7", "5:bdb91dfc0ed25b91"], [1, 3, 1, "00dce94d056fe6f8", ""], [1, 24, 1, "1739f0243d3f2c13", "3:887ba3cab007b13d"], [2, 10, 1, "f1a8dda78463004c", ""], [2, 8, 0, "96c49a4255e63b65", ""], [3, 16, 1, "cb73f87f58d68ba1", ""], [1, 8, 1, "71329b55344e6cbe", "5:cc41954e778612ef"], [2, 10, 1, "263b981f6db9673f", ""], [2, 14, 0, "e28b442a9db9aa96", "6:ac977d350ebd9564"], [1, 15, 0, "49e9276fa4f28371", "3:3a8b748e89ecd63c"], [3, 16, 0, "c7f876c4c0fb50ff", "6:8f43a20a16030014"], [1, 26, 1, "f085758f13a94e72", ""], [1, 6, 1, "34f6e758db748466", ""], [1, 23, 1, "e925b6a5e2599cfc", ""], [1, 16, 1, "65ccfd26a6d02e17", ""], [3, 22, 1, "032e72623e0fc6d3", "3:df256fb32f1c8011"], [1, 14, 1, "0a89a3329073622a", "4:22484374032354d6"], [1, 4, 1, "cee06d995a56a537", ""], [2, 13, 0, "03267d6e86ec0cbb", ""], [1, 22, 1, "602824a9ab4266a6", "3:0f916d4894bc562b"], [2, 19, 1, "05649204bb97fb04", ""], [1, 9, 0, "114db3c7cd1b4074", ""], [2, 6, 1, "a20956b008da2b3c", ""], [1, 12, 0, "454066fe658202db", ""], [1, 17, 1, "886a53b73e42139a", ""], [1, 9, 0, "88a23aad31aec233", "6:71f3533a00f68eb2"], [3, 26, 1, "efd16299610d9ac2", ""], [3, 8, 0, "f34ea7798ad64919", "5:20ef8a726813536d"], [1, 7, 0, "ad6138077f1f8a4e", ""], [3, 25, 0, "57f79438518d2fc2", ""], [1, 8, 0, "92e6b0fb3e18cf29", ""], [2, 13, 0, "4317506eb099605b", ""], [1, 23, 0, "47e6a8ae6decbf00", "5:b67fbb849d5ec775"], [1, 18, 1, "7790327a52d59355", ""], [2, 12, 1, "45538852ff5dfc2c", ""], [2, 14, 0, "540d79984e97811b", ""], [3, 17, 1, "bf7187794fefbade", ""], [3, 21, 0, "1d2c1ad5207a93ee", ""], [1, 3, 1, "4a09cc2c8b726798", ""], [1, 13, 0, "95d6081731a75a76", ""], [1, 25, 0, "b41d6d22570de03b", "6:4438e8712069adaf"], [2, 26, 1, "82ec80f6bf1a3f9b", "4:b7a0d29c954ed470"], [1, 8, 1, "0a36874017e6c1ce", ""], [1, 16, 0, "be7d4fce0820e1b6", "3:adf34b2bebda3784"], [2, 19, 0, "d541b4e74d6fe990", ""]]  # impronte con chiave segreta, mescolate a impronte casuali (tools/guardia.py)
words = lambda s: len(str(s).split())


def punti(g):
    """punti del disegno di una primitiva (le curve si campionano: i punti di controllo possono stare fuori dal foglio)"""
    k = g[0]
    if k == 'l': return [(g[1], g[2]), (g[3], g[4])]
    if k == 'c': return [(g[1] - g[3], g[2] - g[3]), (g[1] + g[3], g[2] + g[3])]
    if k == 'e': return [(g[1] - g[3], g[2] - g[4]), (g[1] + g[3], g[2] + g[4])]
    if k == 'r': return [(g[1], g[2]), (g[1] + g[3], g[2] + g[4])]
    if k in ('dot', 'txt', 'sun'): return [(g[1], g[2])]
    out, cur, start, ctrl = [], (0.0, 0.0), (0.0, 0.0), None
    for cmd, args in re.findall(r'([A-Za-z])([^A-Za-z]*)', g[1]):
        if cmd not in 'MLQCTSAZ': raise ValueError('nei tracciati si usano solo comandi assoluti (M L Q C T S A Z), trovato «%s»' % cmd)
        v = [float(x) for x in re.findall(r'-?\d*\.?\d+', args)]
        step = {'M': 2, 'L': 2, 'Q': 4, 'C': 6, 'T': 2, 'S': 4, 'A': 7, 'Z': 0}[cmd]
        if cmd == 'Z': cur, ctrl = start, None; continue
        if not v or len(v) % step: raise ValueError('numero di coordinate sbagliato dopo «%s»' % cmd)
        for n in range(0, len(v), step):
            a = v[n:n + step]
            if cmd in 'ML': pts, end, c = [], (a[0], a[1]), None
            elif cmd == 'A': pts, end, c = [], (a[5], a[6]), None
            else:
                P = [(a[i], a[i + 1]) for i in range(0, len(a), 2)]
                end = P[-1]
                if cmd in 'TS': P = [(2 * cur[0] - ctrl[0], 2 * cur[1] - ctrl[1]) if ctrl else cur] + P
                B = [cur] + P
                pts, c = [], P[-2] if len(P) > 1 else None
                for t in [i / 24 for i in range(1, 24)]:
                    q = B
                    while len(q) > 1: q = [((1 - t) * x0 + t * x1, (1 - t) * y0 + t * y1) for (x0, y0), (x1, y1) in zip(q, q[1:])]
                    pts.append(q[0])
            out += pts + [end]
            if cmd == 'M' and n == 0: start = end
            cur, ctrl = end, c
    return out


def controlla_quaderni(f, err, warn):
    import subprocess
    js = "const vm=require('vm'),fs=require('fs');process.stdout.write(JSON.stringify(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';({DIS_QUAD,DQ_KAWAII,DQ_ANIMALI,DQ_NEON,DQ_PIXEL,DQ_MARE,DQ_NATURA,DQ_ANIMALIM,DQ_FIORI,DQ_PAESAGGI})')))"
    try: r = subprocess.run(['node', '-e', js, f], capture_output=True, text=True, timeout=30)
    except FileNotFoundError: warn.append('quaderni: node non disponibile, controllo saltato'); return
    if r.returncode: err.append('quaderni: il file non si legge (%s)' % (r.stderr.strip().splitlines() or ['?'])[-1]); return
    Q = json.loads(r.stdout)
    liste = {'kawaii': ('DQ_KAWAII', 'qk', 'passi'), 'animali': ('DQ_ANIMALI', 'qa', 'passi'), 'neon': ('DQ_NEON', 'qn', 'neon'), 'pixel': ('DQ_PIXEL', 'qp', 'pixel'), 'mare': ('DQ_MARE', 'qm', 'matita'), 'natura': ('DQ_NATURA', 'qt', 'matita'), 'animalim': ('DQ_ANIMALIM', 'qb', 'matita'), 'fiori': ('DQ_FIORI', 'qf', 'matita'), 'paesaggi': ('DQ_PAESAGGI', 'qg', 'matita')}
    for q in Q['DIS_QUAD']:
        for k in ('id', 'ic', 'nome', 'sotto', 'tipo', 'colore'):
            if not q.get(k): err.append(f'quaderni [{q.get("id")}]: manca «{k}»')
        if q.get('id') not in liste or liste[q['id']][2] != q.get('tipo'): err.append(f'quaderni [{q.get("id")}]: quaderno o tipo sconosciuto')
    visti, arita = set(), {'l': 5, 'c': 4, 'e': 5, 'r': 5, 'p': 2, 'dot': 5, 'txt': 4, 'omb': 4, 'sun': 3}
    for qid, (nome, pre, tipo) in liste.items():
        for d in Q[nome]:
            w = f'quaderni [{d.get("id", "?")}]'
            if not re.fullmatch(pre + r'\d\d', str(d.get('id'))): err.append(f'{w}: l\'id deve essere {pre}NN')
            if d.get('id') in visti: err.append(f'{w}: id ripetuto')
            visti.add(d.get('id'))
            manca = [k for k in (('id', 'n', 'w', 'h', 'pal', 'righe') if tipo == 'pixel' else ('id', 'ic', 'n', 'tool', 'col', 'w', 'impara', 'passi')) if not d.get(k)]
            if manca: err.append(f'{w}: mancano {manca}'); continue
            if guarda(json.dumps(d, ensure_ascii=False).lower(), REGOLE): err.append(f'{w}: termine vietato')
            if tipo == 'pixel':
                W, H, R, pal = d['w'], d['h'], d['righe'], d['pal']
                if not (8 <= W <= 16 and 8 <= H <= 16): err.append(f'{w}: griglia da 8×8 a 16×16')
                if len(R) != H or any(len(x) != W for x in R): err.append(f'{w}: servono {H} righe lunghe {W}'); continue
                if any(c != '.' and c not in pal for x in R for c in x): err.append(f'{w}: lettera non presente in «pal»')
                if len(pal) > 6: err.append(f'{w}: al massimo 6 colori')
                if any(not re.fullmatch(r'#[0-9a-fA-F]{6}', c) for c in pal.values()): err.append(f'{w}: colori nel formato #rrggbb')
                if set(R[0] + R[-1]) != {'.'} or any(x[0] != '.' or x[-1] != '.' for x in R): err.append(f'{w}: serve almeno 1 casella vuota di margine')
                continue
            P = d['passi']
            if not 3 <= len(P) <= 7: err.append(f'{w}: servono da 3 a 7 passi')
            if tipo == 'neon' and not d.get('neon'): err.append(f'{w}: manca «neon»')
            ndot = 0
            for i, p in enumerate(P):
                if not str(p.get('t', '')).strip() or len(p.get('t', '')) > 220: err.append(f'{w}: passo {i + 1}: testo vuoto o oltre 220 caratteri')
                if not p.get('g'): err.append(f'{w}: passo {i + 1}: manca la guida')
                for g in p.get('g', []):
                    if not g or arita.get(g[0]) != len(g): err.append(f'{w}: passo {i + 1}: primitiva non valida {g[:2]}'); continue
                    if g[0] == 'dot': ndot += 1
                    try:
                        if any(not (20 <= x <= 1180 and 20 <= y <= 880) for x, y in punti(g)): err.append(f'{w}: passo {i + 1}: «{g[0]}» esce dal foglio (margine 20)')
                    except (ValueError, TypeError) as e: err.append(f'{w}: passo {i + 1}: {e}')
            if ndot > 8: err.append(f'{w}: al massimo 8 pallini di colore')
            ha = any(g and g[0] == 'dot' for g in P[-1].get('g', []))
            if tipo == 'passi' and not ha: err.append(f'{w}: l\'ultimo passo deve avere i «dot»')
            ombre = [(i, g) for i, p in enumerate(P) for g in p.get('g', []) if g and g[0] == 'omb']
            if tipo == 'matita':
                if d.get('tipo') != 'matita' or d.get('q') != qid: err.append(f'{w}: servono «tipo: matita» e «q: {qid}»')
                if ndot: err.append(f'{w}: a matita niente pallini di colore')
                if not 1 <= len(ombre) <= 6 or ombre[-1][0] != len(P) - 1: err.append(f'{w}: da 1 a 6 ombre, e l\'ultimo passo deve averne una')
                if sum(g[0] == 'sun' for p in P for g in p['g']) != 1: err.append(f'{w}: serve una sola luce («sun»)')
                for i, g in ombre:
                    if g[2] not in (1, 2, 3) or g[1].count('M') != g[1].count('Z') or not g[1].strip().endswith('Z'): err.append(f'{w}: passo {i + 1}: ombra con tono sbagliato o tracciato aperto')
            elif ombre: err.append(f'{w}: «omb» è solo per i quaderni a matita')
            if tipo == 'neon' and ndot: err.append(f'{w}: il neon non ha passi di colore')


def run(write=True):
    err, warn, units = [], [], {}
    for f in sorted(glob.glob(QDIR + '*.json')):
        u = os.path.basename(f)[:-5]
        try:
            L = json.load(open(f, encoding='utf-8'))
        except Exception as e:
            err.append(f'{u}: JSON non valido ({e})'); continue
        units[u] = L
        ids = set()
        for i, x in enumerate(L):
            where = f'{u} #{i} [{x.get("id", "?")}]'
            for k in ('id', 'q', 'ok', 'wrong', 'e'):
                if k not in x: err.append(f'{where}: manca «{k}»')
            if not isinstance(x.get('wrong'), list) or len(x.get('wrong', [])) != 2: err.append(f'{where}: servono esattamente 2 risposte sbagliate'); continue
            if x['id'] in ids: err.append(f'{where}: codice ripetuto')
            ids.add(x['id'])
            opts = [str(x['ok']).strip()] + [str(w).strip() for w in x['wrong']]
            if any(not o for o in opts): err.append(f'{where}: una risposta è vuota')
            if len(set(o.lower() for o in opts)) != 3: err.append(f'{where}: risposte uguali tra loro')
            if any(re.search(r'\b(tutte|nessuna) le (precedenti|risposte)\b', o.lower()) for o in opts): err.append(f'{where}: risposta «tutte/nessuna»')
            if x.get('k') and words(x['k']) > 12: err.append(f'{where}: riga chiave oltre 12 parole')
            if not x.get('k'): warn.append(f'{where}: manca la riga chiave (si usa la prima frase della spiegazione)')
            if not str(x.get('e', '')).strip(): warn.append(f'{where}: manca la spiegazione')
            if words(x.get('e', '')) > 60: warn.append(f'{where}: spiegazione lunga ({words(x["e"])} parole)')
            # parti inglesi lette con la voce britannica: ogni stringa deve stare davvero nel testo
            if 'en' in x:
                src = ' '.join([str(x.get('q', '')), *opts, str(x.get('k', '')), str(x.get('e', '')), str(x.get('say', ''))])
                if not isinstance(x['en'], list) or not all(isinstance(w, str) and w for w in x['en']): err.append(f'{where}: «en» deve essere un elenco di frasi')
                else:
                    for w in x['en']:
                        if w not in src: err.append(f'{where}: «{w}» (en) non compare nel testo')
            elif u in ('eng', 'parlo'): (err if u == 'parlo' else warn).append(f'{where}: manca «en» (parti inglesi per la voce britannica)')
            if u == 'parlo':
                if x.get('kind') not in ('ascolta', 'dillo'): err.append(f'{where}: «kind» deve essere ascolta o dillo')
                for k in ('say', 'it', 't'):
                    if not str(x.get(k, '')).strip(): err.append(f'{where}: manca «{k}»')
                if x.get('kind') == 'dillo' and x.get('ok') != x.get('say'): err.append(f'{where}: in «dillo» la risposta giusta deve essere la frase da dire (say)')
                if x.get('kind') == 'ascolta' and any(re.search(r'[A-Za-zÀ-ÿ0-9]', o) for o in opts): err.append(f'{where}: in «ascolta» le risposte sono solo immagini (emoji)')
                if words(x.get('e', '')) > 35: err.append(f'{where}: spiegazione oltre 35 parole')
            # argomento: ogni domanda ne ha uno, scritto in data/domande/argomenti.json
            if x.get('arg') not in ARG_IDS.get(u, set()): err.append(f'{where}: argomento «{x.get("arg", "")}» mancante o sconosciuto (data/domande/argomenti.json)')
            txt = ' '.join([x.get('q', ''), *opts, x.get('k', ''), x.get('e', '')]).lower()
            if guarda(txt, REGOLE): err.append(f'{where}: termine vietato')
    # spiegazioni con racconto e mappa (data/domande/../spiegazioni/<materia>.json)
    SPD = D + 'data/spiegazioni/'
    _DIS = open(D + 'data/domande/disegno.js', encoding='utf-8').read() if os.path.exists(D + 'data/domande/disegno.js') else ''
    qids = {u: {x['id'] for x in L if 'id' in x} for u, L in units.items()}
    qarg = {u: {x['id']: x.get('arg') for x in L if 'id' in x} for u, L in units.items()}
    for f in sorted(glob.glob(SPD + '*.json')):
        u = f.split('/')[-1][:-5]
        try: S = json.load(open(f, encoding='utf-8'))
        except Exception as e: err.append(f'spiegazioni/{u}: JSON non valido ({e})'); continue
        for t, d in S.items():
            w = f'spiegazioni {u}:{t}'
            if u == 'mate':
                if not t.isdigit(): err.append(f'{w}: per la matematica la chiave è il numero della tappa')
            elif t not in ARG_IDS.get(u, set()): err.append(f'{w}: argomento inesistente')
            if guarda(json.dumps(d, ensure_ascii=False), REGOLE): err.append(f'{w}: termine vietato (racconto, mappa, «insieme» o «chiedi»)')
            nodi = d.get('nodi', []); ids = [n.get('id') for n in nodi]
            if not (4 <= len(nodi) <= 6): err.append(f'{w}: servono da 4 a 6 nodi')
            if len(set(ids)) != len(ids): err.append(f'{w}: nodi con lo stesso id')
            for n in nodi:
                if not n.get('n') or not n.get('da'): err.append(f'{w}: nodo «{n.get("id")}» senza nome o senza parola sulla freccia')
            if not d.get('centro', {}).get('n'): err.append(f'{w}: manca il centro')
            if d.get('disegno') and ("id: '" + d['disegno'] + "'") not in _DIS: err.append(f'{w}: progetto di disegno «{d["disegno"]}» inesistente')
            tipo = d.get('tipo', 'raggiera')
            if tipo not in ('raggiera', 'ciclo', 'linea', 'scala'): err.append(f'{w}: tipo di mappa sconosciuto «{tipo}»')
            if tipo == 'scala':
                for n in nodi:
                    if not n.get('tacca'): err.append(f'{w}: nella scala ogni nodo vuole la sua misura («tacca»)')
            # 👀 da guardare insieme: niente domande, solo racconto e mappa
            nq = sum(1 for x in units.get(u, []) if x.get('arg') == t)
            if d.get('solo'):
                if nq or d.get('domande'): err.append(f'{w}: un argomento «da guardare insieme» non ha domande')
                if words(d.get('insieme', '')) > 40: err.append(f'{w}: il testo «insieme» supera 40 parole')
                if len(d.get('chiedi', [])) > 3: err.append(f'{w}: al massimo 3 domande per parlarne')
            elif not nq and u != 'mate': warn.append(f'{w}: nessuna domanda: segnalo come «solo» se è da guardare insieme')
            rac = d.get('racconto', [])
            if not (4 <= len(rac) <= 7): err.append(f'{w}: il racconto deve avere da 4 a 7 schermate')
            nel = set()
            for k, sl in enumerate(rac):
                if words(sl.get('t', '')) > 30: err.append(f'{w}: schermata {k + 1} oltre 30 parole')
                for n in sl.get('nodi', []):
                    if n not in ids: err.append(f'{w}: schermata {k + 1} cita il nodo inesistente «{n}»')
                    nel.add(n)
                if guarda(sl.get('t', '').lower(), REGOLE): err.append(f'{w}: termine vietato')
            for n in ids:
                if n not in nel: err.append(f'{w}: il nodo «{n}» non compare nel racconto')
            cov = set()
            for r in d.get('ritrova', []):
                if r.get('nodo') not in ids: err.append(f'{w}: ritrova su un nodo inesistente')
                sc = [str(x).strip().lower() for x in r.get('scelte', [])]
                if len(sc) != 3 or len(set(sc)) != 3: err.append(f'{w}: ritrova vuole 3 scelte diverse')
                cov.add(r.get('nodo'))
            for q, n in (d.get('domande') or {}).items():
                if q not in qids.get(u, set()): err.append(f'{w}: domanda «{q}» inesistente')
                elif qarg[u][q] != t: err.append(f'{w}: la domanda «{q}» è di un altro argomento')
                if n not in ids: err.append(f'{w}: la domanda «{q}» punta al nodo inesistente «{n}»')
                cov.add(n)
            if d.get('tutte'):
                if d['tutte'] not in ids: err.append(f'{w}: «tutte» punta a un nodo inesistente')
                cov.add(d['tutte'])
            for n in ([] if d.get('solo') else ids):
                if n not in cov: warn.append(f'{w}: il nodo «{n}» non ha né domande né ritrova')
            for c in d.get('collegamenti', []):
                cu, _, ct = str(c).partition(':')
                if cu == 'mate': ok = ct.isdigit()
                else: ok = ct in ARG_IDS.get(cu, set())
                if not ok: err.append(f'{w}: collegamento «{c}» inesistente')
                if cu == u and ct == t: err.append(f'{w}: collegamento a se stesso')
    # 🌙 Raccontami una storia (data/storie/raccolta-N.json): codici fissi, testo breve, domanda finale, niente termini vietati
    st_ids, st_np = set(), {}
    for f in sorted(glob.glob(D + 'data/storie/*.json'), key=lambda f: (int((re.findall(r'\d+', os.path.basename(f)) or [0])[0]), f)):
        b = os.path.basename(f)
        try: R = json.load(open(f, encoding='utf-8'))
        except Exception as e: err.append(f'storie/{b}: JSON non valido ({e})'); continue
        if not R.get('id') or not isinstance(R.get('storie'), list): err.append(f'storie/{b}: servono «id» e «storie»'); continue
        for x in R['storie']:
            w = f'storie/{b} [{x.get("id", "?")}]'
            for k in ('id', 'ic', 't', 'tema', 'p', 'd'):
                if not x.get(k): err.append(f'{w}: manca «{k}»')
            if x.get('id') in st_ids: err.append(f'{w}: codice ripetuto')
            st_ids.add(x.get('id')); st_np[x.get('id')] = len(x.get('p') or [])
            if not x.get('bonus') and x.get('g') not in (1, 2, 3, 4, 5, 6, 7): err.append(f'{w}: «g» deve essere il giorno (1-7), oppure «bonus»')
            P = x.get('p') or []
            if not isinstance(P, list) or not all(isinstance(t, str) and t.strip() for t in P): err.append(f'{w}: «p» deve essere un elenco di paragrafi'); continue
            n = words(' '.join(P))
            if n < 250 or n > 520: err.append(f'{w}: {n} parole (una storia sta tra 250 e 520: 2-4 minuti)')
            if len(P) < 4 or len(P) > 9: err.append(f'{w}: {len(P)} paragrafi (da 4 a 9)')
            for i, t in enumerate(P):
                if words(t) > 110: warn.append(f'{w}: paragrafo {i + 1} lungo ({words(t)} parole)')
            txt = ' '.join([str(x.get('t', '')), str(x.get('d', '')), *P])
            if re.search(r'\{(?!N\})', txt) or '}' in txt.replace('{N}', ''): err.append(f'{w}: nel testo si usa solo il segnaposto {{N}}')
            if x.get('vera') and not x.get('fonti'): err.append(f'{w}: una storia vera deve avere le «fonti»')
            if guarda(txt.lower(), REGOLE): err.append(f'{w}: termine vietato')
    # 🌙 disegni delle storie (data/domande/storie-disegni.js): «f» = paragrafo da cui comincia ogni momento (f1…f4)
    sd_f = D + 'data/domande/storie-disegni.js'
    if os.path.exists(sd_f):
        sd = re.sub(r'/\*.*?\*/', '', open(sd_f, encoding='utf-8').read(), flags=re.S)   # senza commenti (l'esempio in testa non conta)
        sd_ids = set(re.findall(r'^\s*(s\d+)\s*:\s*\{', sd, re.M)) | set(re.findall(r'ST_DISEGNI\.(s\d+)\s*=', sd))
        for sid in sorted(st_ids - sd_ids): warn.append(f'storie: «{sid}» non ha ancora il disegno (si vede l\'icona)')
        for sid, fl in re.findall(r'(?:^\s*|ST_DISEGNI\.)(s\d+)\s*[:=]\s*\{\s*f\s*:\s*\[([^\]]*)\]', sd, re.M):
            try: F = [int(v) for v in fl.split(',') if v.strip()]
            except ValueError: err.append(f'storie-disegni [{sid}]: «f» deve contenere solo numeri'); continue
            np_ = st_np.get(sid)
            if not F or F[0] != 0 or any(b <= a for a, b in zip(F, F[1:])): err.append(f'storie-disegni [{sid}]: «f» deve cominciare da 0 e crescere ({F})')
            elif len(F) > 4: err.append(f'storie-disegni [{sid}]: al massimo 4 momenti')
            elif np_ is not None and F[-1] >= np_: err.append(f'storie-disegni [{sid}]: «f» arriva al paragrafo {F[-1]}, la storia ne ha {np_} (da 0 a {np_ - 1})')
    # curiosità, missioni e testi delle materie (data/domande/*.js)
    for f in sorted(glob.glob(D + 'data/domande/*.js')):
        if guarda(open(f, encoding='utf-8').read(), REGOLE): err.append(f'{os.path.basename(f)}: termine vietato')
    # 📒 quaderni di Disegno (data/domande/disegno-quaderni.js, letto con node)
    qf = D + 'data/domande/disegno-quaderni.js'
    if os.path.exists(qf): controlla_quaderni(qf, err, warn)
    # registro dei codici: un codice registrato non può sparire
    reg_f, rit_f = QDIR + '_codici.txt', QDIR + '_ritirati.txt'
    reg = set(open(reg_f).read().split()) if os.path.exists(reg_f) else set()
    rit = set(open(rit_f).read().split()) if os.path.exists(rit_f) else set()
    now = {u + ':' + x['id'] for u, L in units.items() for x in L if 'id' in x}
    lost = sorted(reg - now - rit)
    for k in lost: err.append(f'codice sparito: {k} (se la domanda è stata tolta apposta, scrivilo in _ritirati.txt)')
    if write and not err:
        open(reg_f, 'w').write('\n'.join(sorted(reg | now)) + '\n')
    # copertura del programma
    rep = ['# Rapporto contenuti', '', '| Materia | Domande | Con riga chiave |', '|---|---|---|']
    for u, L in units.items(): rep.append(f'| {u} | {len(L)} | {sum(1 for x in L if x.get("k"))} |')
    gaps = []
    for pf in sorted(glob.glob(D + 'data/programma/*.json')):
        P = json.load(open(pf, encoding='utf-8')); cls = os.path.basename(pf)[:-5]
        rep += ['', f'## Programma {cls}', P.get('_info', ''), '']
        for u, temi in P.items():
            if u.startswith('_'): continue
            L = units.get(u, []); T = [' '.join([x.get('q', ''), x.get('ok', ''), x.get('e', '')]).lower() for x in L]
            rep.append(f'**{u}**')
            for tema, kw in temi.items():
                n = sum(1 for t in T if any(k in t for k in kw))
                rep.append(f'- {tema}: {n}' + (' ⚠️ poco' if n < 5 else ''))
                if n < 5: gaps.append(f'{cls} {u}: {tema} ({n})')
    if write:
        os.makedirs(D + 'data/_gen', exist_ok=True)
        open(D + 'data/_gen/rapporto.md', 'w', encoding='utf-8').write('\n'.join(rep + ['', '## Avvisi', *warn[:300]]) + '\n')
    return err, warn, gaps, sum(len(L) for L in units.values())


if __name__ == '__main__':
    e, w, g, n = run()
    print(f'domande {n} · errori {len(e)} · avvisi {len(w)} · temi scoperti {len(g)}')
    for x in e[:40]: print('ERRORE', x)
    for x in g: print('POCO', x)
    sys.exit(1 if e else 0)
