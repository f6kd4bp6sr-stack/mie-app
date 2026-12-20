"""Pianificazione: costruisce la cartella pubblicata (out/licenze/) dalle sorgenti.
- pagine/*.html: le sezioni; il segnaposto <!--@BARRA--> riceve la barra comune (comune/barra.html)
- statici/: file copiati così come sono
L'indirizzo pubblicato resta /mie-app/licenze/ (icona sulla Home e dati salvati non cambiano)."""
import os, shutil, sys, hashlib, re, glob, base64, json
D = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = D + 'out/licenze/'
os.makedirs(OUT, exist_ok=True)
for _f in os.listdir(OUT): os.remove(OUT + _f)
barra = open(D + 'comune/barra.html', encoding='utf-8').read()
blocco = open(D + 'comune/blocco.html', encoding='utf-8').read()
tema = open(D + 'comune/tema.css', encoding='utf-8').read()
oggi = open(D + 'comune/oggi.css', encoding='utf-8').read()  # regole che servono solo a Pianificazione/Oggi: inserite solo in index.html, dopo tema.css
# strisce «Come funziona»: CSS e JS in un solo punto (comune/strisce.*), inseriti solo nelle pagine che hanno i segnaposti /*@CF-CSS*/ e <!--@CF-JS-->
strisce_css = open(D + 'comune/strisce.css', encoding='utf-8').read()
strisce_js = '<script>' + open(D + 'comune/strisce.js', encoding='utf-8').read() + '</script>'
NAV = [('index.html', '🏠 Pianificazione', 'pian'), ('index.html#st', '🗞️ Stampa di oggi', 'st'), ('licenze.html', '📅 Licenze', 'lic'), ('taichi.html', '🧘 Tai Chi e Ikigai', 'tc'), ('progressi.html', '📊 Progressi', 'prog'), ('contratto.html', '🧾 Contratto', 'ctr'), ('cassaforte.html', '🔐 Cassaforte', 'cas')]
# 21/11/2026: nelle pagine Licenze, Tai Chi e Progressi compare anche la riga delle sezioni di Pianificazione (link a index.html#sezione)
import re as _re
_sect = _re.findall(r'\["(\w+)","([^"]+)","([^"]+)","(--\w+)"\]', _re.search(r'const SECT=\[(.*?)\];', open(D + 'pagine/index.html', encoding='utf-8').read()).group(1))
# 20/12/2026: stesse icone a tratto del menu di Pianificazione (ICO e SECT_ICO di sezioni/casa.js), non più emoji: il menu è uguale in tutte le pagine
_casa = open(D + 'sezioni/casa.js', encoding='utf-8').read()
_ICO = dict(_re.findall(r"^\s+(\w+):'([^']*)',?\s*$", _re.search(r'const ICO=\{(.*?)\n\};', _casa, _re.S).group(1), _re.M))
_SICO = dict(_re.findall(r'(\w+):"(\w+)"', _re.search(r'const SECT_ICO=\{(.*?)\};', _casa).group(1)))
def _ico(k, emoji):
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">%s</svg>' % _ICO[_SICO[k]] if _SICO.get(k) in _ICO else emoji
SECNAV = '<nav class="secsw" aria-label="Sezioni di Pianificazione">' + ''.join('<a href="./#%s" data-k="%s"><span class="ic">%s</span><span>%s</span></a>' % (k, k, _ico(k, i), t) for k, i, t, c in _sect) + '</nav>'
assert SECNAV.count('<svg') == len(_sect), 'icone del menu mancanti'
SECNAV_CSS = ''.join('.secsw a[data-k=%s] .ic{--c:var(%s)}' % (k, c) for k, i, t, c in _sect)
# 21/11/2026 (proposta 4): dopo l'ultimo giorno in servizio (scritto solo nei dati dell'iPad) Licenze esce dalla barra in alto e resta nell'Archivio
LIC_ARCH = '<script>try{var _l=JSON.parse(localStorage.getItem("licenze-marco-v1")||"null"),_d=new Date(),_t=_d.getFullYear()+"-"+String(_d.getMonth()+1).padStart(2,"0")+"-"+String(_d.getDate()).padStart(2,"0");if(_l&&_l.end&&_l.end<_t)document.documentElement.classList.add("lic-arch");}catch(e){}</script><style>.lic-arch .appsw a[data-a=lic]:not(.on){display:none}</style>'
pages = {}
for p in sorted(glob.glob(D + 'pagine/*.html')):
    s = open(p, encoding='utf-8').read()
    assert s.count('<!--@BARRA-->') <= 1
    name = os.path.basename(p)
    app = [a for f, t, a in NAV if f == name][0]
    # 9/12/2026: passaggio animato tra le pagine dello stesso sito (View Transitions tra documenti) da e per le tessere di Oggi;
    # solo dove il browser lo sa fare e senza «Riduci movimento». La Cassaforte resta fuori (non si tocca).
    vtx = '' if name == 'cassaforte.html' else '<style>@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}::view-transition-old(root){animation-duration:90ms;animation-timing-function:cubic-bezier(.4,0,1,1)}::view-transition-new(root){animation-duration:180ms;animation-delay:60ms;animation-timing-function:cubic-bezier(.2,.8,.2,1)}</style>'
    nav = (LIC_ARCH + '<style id="tema">' + tema + (oggi if name == 'index.html' else SECNAV_CSS) + '</style><script>document.body.setAttribute("data-app","%s")</script>' % app +
           '<nav class="appsw" aria-label="App">' + ''.join('<a data-a="%s"%s href="%s"%s>%s</a>' % (a, ' class="on"' if f == name else '', './' if f == 'index.html' else f, ' aria-current="page"' if f == name else '', '<span class="ai" aria-hidden="true">%s</span><span class="at">%s</span>' % tuple(t.split(' ', 1))) for f, t, a in NAV) + '</nav>' + ('' if name == 'index.html' else SECNAV))
    assert s.count('<!--@NAV-->') == 1, name
    pages[name] = s.replace('<!--@BARRA-->', barra).replace('<!--@NAV-->', blocco + nav)
    assert pages[name].count('/*@CF-CSS*/') == (name != 'contratto.html' and name != 'cassaforte.html'), name
    pages[name] = pages[name].replace('/*@CF-CSS*/', strisce_css).replace('<!--@CF-JS-->', strisce_js)
    # sicurezza della pagina: niente risorse o invii verso altri siti (solo GitHub per le copie e i progressi), niente indicizzazione
    _csp = ('<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; '
            'img-src \'self\' data: blob:; font-src \'self\' data:; media-src \'self\' data: blob:; connect-src \'self\' https://api.github.com https://gist.githubusercontent.com' + (' https://api.open-meteo.com' if name == 'index.html' else '') + '; '
            'worker-src \'self\'; object-src \'none\'; frame-src \'none\'; base-uri \'none\'; form-action \'none\'">'
            # 20/12/2026: api.open-meteo.com solo in index.html (meteo dell'orologio di Oggi)
            '<meta name="referrer" content="no-referrer">' + ('' if 'name="robots"' in pages[name] else '<meta name="robots" content="noindex, nofollow">'))
    assert pages[name].count('<meta charset="utf-8">') >= 1, name
    pages[name] = pages[name].replace('<meta charset="utf-8">', '<meta charset="utf-8">' + _csp + vtx, 1)  # vtx in <head>: l'adesione vale dal primo disegno
# dati delle Licenze (festivi, valori iniziali, rientro provvisorio): un'unica fonte, la pagina Licenze
_lic = pages['licenze.html']
_dati = '\n'.join(re.search(r'const %s=.*?;(?=\s*(?:const|let|function|/\*|\n))' % n, _lic, re.S).group(0) for n in ('HOL', 'DEF'))
_cena = re.search(r'const VCENA=\{.*?\]\]\};', pages['index.html'], re.S).group(0)
pages['progressi.html'] = pages['progressi.html'].replace('/*@VCENA*/', _cena)
# «Il mio mondo» in Oggi: stesso decompressore della sezione Progressi (invii v3 compressi)
_infl = re.search(r'const tinyInflate=\(function\(\)\{.*?\n\}\)\(\);', pages['progressi.html'], re.S).group(0)
assert pages['index.html'].count('/*@INFLATE*/') == 1
pages['index.html'] = pages['index.html'].replace('/*@INFLATE*/', _infl)
sys.path.insert(0, D + 'strumenti')
import verifica_cultura
_ec = verifica_cultura.controlla(D + 'sezioni/cultura_dati.json') + (verifica_cultura.controlla_novita(D + 'statici/cultura-novita.json') if os.path.exists(D + 'statici/cultura-novita.json') else ['manca statici/cultura-novita.json'])
if _ec: sys.exit('Cultura digitale, contenuti da sistemare:\n- ' + '\n- '.join(_ec))
import verifica_corsi
_eco = verifica_corsi.controlla(D + 'sezioni/corsi_dati.json')
if _eco: sys.exit('Corsi online, contenuti da sistemare:\n- ' + '\n- '.join(_eco))
import verifica_ikigai
_ei = verifica_ikigai.controlla(D + 'sezioni/metodo_dati.json', D + 'sezioni/ikigai_tc.js')
if _ei: sys.exit('Ikigai, contenuti da sistemare:\n- ' + '\n- '.join(_ei))
# 21/11/2026: la pagina Metodo è tolta (solo rimando al Tai Chi); dei suoi dati si usa solo «ikigai»
# 🌸 Ikigai nel Tai Chi (21/11/2026): capitoli da metodo_dati.json e codice da sezioni/ikigai_tc.js
assert pages['taichi.html'].count('/*@IKIGAI*/') == 1
pages['taichi.html'] = pages['taichi.html'].replace('/*@IKIGAI*/', 'const IKI_MD=' + json.dumps(json.load(open(D + 'sezioni/metodo_dati.json', encoding='utf-8')).get('ikigai', {}), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n' + open(D + 'sezioni/ikigai_tc.js', encoding='utf-8').read())
# 🧾 Contratto 2025-2027 (10/12/2026): tutti i numeri in sezioni/contratto_dati.json (controllato da strumenti/verifica_contratto.py), inseriti nella pagina;
# in Oggi la tessera legge solo parametro e incremento 2027 dell'indennità pensionabile per grado (CTR_MINI)
import verifica_contratto
_ect = verifica_contratto.controlla(D + 'sezioni/contratto_dati.json')
if _ect: sys.exit('Contratto, dati da sistemare:\n- ' + '\n- '.join(_ect))
_ctd = json.load(open(D + 'sezioni/contratto_dati.json', encoding='utf-8'))
assert pages['contratto.html'].count('/*@CONTRATTO_DATI*/null') == 1
pages['contratto.html'] = pages['contratto.html'].replace('/*@CONTRATTO_DATI*/null', json.dumps(_ctd, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
CTR_MINI = '/* 🧾 Contratto: per la tessera di Oggi (da sezioni/contratto_dati.json) */\nconst CTR_MINI=' + json.dumps({'p0': _ctd['punto']['2024']['v'], 'p27': _ctd['punto']['2027']['v'], 'g': {g['id']: [g['parametro']['v'], ((g.get('indennita_pensionabile') or {}).get('incremento_2027') or {}).get('v') or 0] for g in _ctd['gradi'] if g['parametro']['v'] is not None}}, separators=(',', ':')) + ';\n'
# ⚡ apertura più veloce (4/11/2026): i dati di Cultura digitale e il codice di Investimenti stanno in file a parte, caricati solo quando servono
LAZY_JS = ('/* ⚡ caricati solo quando servono: cultura-dati.js (schede di Cultura digitale) e investimenti.js */\n'
    'let CD_D=null;const LAZY={};\n'
    'function lazyJS(f,cb){const L=LAZY[f]||(LAZY[f]={st:"",cb:[]});if(L.st==="ok"){cb&&cb();return;}if(cb)L.cb.push(cb);if(L.st==="…")return;L.st="…";'
    'const s=document.createElement("script");s.src=f;s.onload=()=>{L.st="ok";const c=L.cb;L.cb=[];c.forEach(x=>{try{x();}catch(e){}});};s.onerror=()=>{L.st="";s.remove();};document.head.appendChild(s);}\n'
    'const lazyAtt=()=>`<div class="card"><p class="lbl" style="margin:0">⏳ Un attimo, sto aprendo la sezione…</p></div>`;\n'
    'function vInv(){lazyJS("investimenti.js",softRender);return lazyAtt();}\nfunction bindInv(){}\n')
LAZY_FILES = {
    'cultura-dati.js': '/* schede di Cultura digitale (sezioni/cultura_dati.json) */\nCD_D=' + json.dumps(json.load(open(D + 'sezioni/cultura_dati.json', encoding='utf-8')), ensure_ascii=False, separators=(',', ':')) + ';\n' + open(D + 'sezioni/cultura_img.js', encoding='utf-8').read(),  # 8/11/2026: con i dati arrivano anche i disegni delle schede
    'investimenti.js': open(D + 'sezioni/investimenti.js', encoding='utf-8').read(),
    'cedolino_pdf.js': open(D + 'sezioni/cedolino_pdf.js', encoding='utf-8').read(),  # 10/12/2026: lettore del cedolino in PDF, caricato dalla pagina Contratto solo al primo uso
    'orologio.js': open(D + 'sezioni/orologio.js', encoding='utf-8').read(),  # 20/12/2026: orologio a lancette di ☀️ Oggi, caricato solo quando si apre Oggi (legge il meteo di Torino da api.open-meteo.com)
}
_iki = json.load(open(D + 'sezioni/metodo_dati.json', encoding='utf-8')).get('ikigai', {})
_iki_idx = [{'t': c['tit'], 'x': ' '.join([c.get('sotto', '')] + c.get('princ', []) + c.get('regole', []) + [c.get('spiega', '')])} for c in _iki.get('capitoli', []) if c.get('pronto')]
_dati = _dati + '\nconst IKI_IDX=' + json.dumps(_iki_idx, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';  // 🔎 Cerca: capitoli dell\'Ikigai (10/11/2026)\n'
pages['index.html'] = pages['index.html'].replace('/*@LICENZE_DATI*/', _dati).replace('/*@CONTI*/', open(D + 'sezioni/calendario.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/pratiche.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/pensione.js', encoding='utf-8').read() + '\n' + LAZY_JS + '\n/* domande del Diario del passaggio (sezioni/diario_domande.json) */\nconst DIA_D = ' + json.dumps(json.load(open(D + 'sezioni/diario_domande.json', encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n' + open(D + 'sezioni/diario.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/cultura.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/stampa.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/auto.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/condominio.js', encoding='utf-8').read() + '\n/* corsi online (sezioni/corsi_dati.json) */\nconst CO_D = ' + json.dumps(json.load(open(D + 'sezioni/corsi_dati.json', encoding='utf-8')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n' + open(D + 'sezioni/corsi.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/tempo.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/piano.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/riordino.js', encoding='utf-8').read() + '\n' + CTR_MINI + open(D + 'sezioni/casa.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/testate.js', encoding='utf-8').read() + '\n' + open(D + 'sezioni/mappa.js', encoding='utf-8').read())  # 9/12/2026: casa a disegni in Oggi; fase 2: testate illustrate e mappa del percorso
for f in os.listdir(D + 'statici'):
    shutil.copy(D + 'statici/' + f, OUT + f)
for f, s in LAZY_FILES.items():
    open(OUT + f, 'w', encoding='utf-8').write(s)
# versione: impronta di tutte le pagine (stessa in tutte, letta da version.json)
h = hashlib.md5()
for k in sorted(pages): h.update(re.sub(r'window\.APP_VERSION="[^"]*";window\.APP_BUILD="[^"]*";', '', pages[k]).encode())
for f in sorted(os.listdir(D + 'statici')):
    if f not in ('version.json', 'sw.js', 'news-pensione.json', 'scheda-pensione.cifrata.json', 'occasioni-torino.json', 'cultura-novita.json', 'stampa-oggi.json'): h.update(open(D + 'statici/' + f, 'rb').read())  # le novità cambiano ogni giorno senza cambiare versione
for f in sorted(LAZY_FILES): h.update(LAZY_FILES[f].encode())
ver = h.hexdigest()[:10]
import datetime
built = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=2))).strftime('%Y-%m-%dT%H:%M+02:00')
for k in pages: pages[k] = re.sub(r'window\.APP_VERSION="[^"]*";window\.APP_BUILD="[^"]*";', 'window.APP_VERSION="%s";window.APP_BUILD="%s";' % (ver, built), pages[k])
open(OUT + 'version.json', 'w').write('{"v": "%s"}' % ver)
sw = open(D + 'statici/sw.js').read()
sw = re.sub(r'Versione [0-9a-f]+', 'Versione ' + ver, sw); sw = re.sub(r"const CACHE = 'licenze-[0-9a-f]+'", "const CACHE = 'licenze-%s'" % ver, sw)
open(OUT + 'sw.js', 'w').write(sw)
import os as _os, sys as _sys
_sys.path.insert(0, _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'tools'))
from guardia import guarda  # impronte con chiave segreta: tools/guardia.py
REGOLE = [[1, 25, 0, "7a440b19774761cc", ""], [3, 18, 0, "0e9c77fc3ab2ff88", ""], [1, 20, 0, "50444ce7bde345f7", ""], [3, 8, 1, "ad4c034b05700f98", ""], [2, 16, 0, "f41f8aae3959f187", ""], [2, 11, 0, "36031939b7981b22", "5:0aac0c9185d356b4"], [1, 18, 1, "018b41f4b494f097", ""], [1, 17, 0, "a5718b2011b7a8e3", ""], [1, 9, 0, "25fb7f27c75d4966", ""], [1, 15, 0, "e4e60b703ba82745", "5:9bc587d2e6c9db47"], [1, 6, 1, "6bcfdddafdab492e", ""], [1, 26, 1, "46fca2cf0a7f9d6e", ""], [2, 23, 0, "2166ecc780095ce4", "5:9848fe10b0e4be6e"], [1, 8, 1, "8614ea5183e6f0ab", ""], [1, 13, 1, "eb79b0f71fe0332a", "3:eb68cfbfd0d40637"], [1, 24, 0, "57930224975c06e5", ""], [2, 10, 1, "9897127b60a9bf21", ""], [3, 21, 0, "1d2c1ad5207a93ee", ""], [2, 26, 0, "e12a21bfdf913ac2", ""], [1, 26, 0, "9c5a70ff67b10e4d", "4:4aafab3c4cc19941"], [2, 21, 1, "a60833659455f78b", ""], [3, 5, 0, "67affbf67e06a15f", ""], [2, 12, 0, "74beb0f0af1af84c", ""], [1, 4, 1, "6dbfc62546322ac6", ""], [2, 17, 0, "706b96c77388a905", "5:b4005abedb18cc31"], [1, 7, 0, "ef3adc62ab67e728", ""], [1, 20, 1, "8f4a33f5ce71240e", "5:a3491cde38157915"], [1, 16, 1, "4aebe1d9057fad1d", ""], [3, 15, 0, "f7722b3c6fdc9dec", ""], [2, 9, 1, "76a42889909c2c60", ""], [3, 12, 1, "310729a512a6e4e2", ""], [1, 26, 1, "0488d22334ba4ae3", ""], [1, 4, 1, "74a4a041e256319d", ""], [1, 4, 1, "f85c7d0bba1d9015", ""], [2, 13, 1, "1da03b654cdf8115", ""], [1, 4, 1, "cee06d995a56a537", ""], [1, 9, 0, "114db3c7cd1b4074", ""], [3, 20, 0, "97614423c4788744", ""], [1, 18, 1, "71b5a5191293b1b6", ""]]  # impronte con chiave segreta, mescolate a impronte casuali (tools/guardia.py)
for k, s in LAZY_FILES.items():
    if guarda(s, REGOLE): sys.exit('termine vietato in ' + k)
def _csp_cassaforte(s):
    # Cassaforte: CSP stretta. Ogni script inline della pagina costruita (compresi quelli della barra) entra con la sua impronta SHA-256: niente 'unsafe-inline' per gli script.
    hs = sorted({base64.b64encode(hashlib.sha256(m.encode('utf-8')).digest()).decode() for m in re.findall(r'<script>(.*?)</script>', s, re.S)})
    return re.sub(r'(id="csp-cas" content="[^"]*?)script-src [^;]*;', lambda m: m.group(1) + "script-src " + ' '.join("'sha256-%s'" % h for h in hs) + ";", s, count=1)
for k, s in pages.items():
    if guarda(s, REGOLE): sys.exit('termine vietato in ' + k)
    if k == 'cassaforte.html': s = _csp_cassaforte(s)
    open(OUT + k, 'w', encoding='utf-8').write(s)
# la scheda pensione entra nel sito solo cifrata: nessun file in chiaro fra gli statici
for f in os.listdir(OUT):
    if f.endswith('.json') and '"pianificazione-pensione"' in open(OUT + f, encoding='utf-8', errors='ignore').read(): sys.exit('scheda pensione in chiaro: ' + f)
print('ok', ver, sorted(pages))
