"""Controllo di sezioni/contratto_dati.json (simulatore «Contratto 2025-2027»), chiamato dal build.
Ogni numero ha il suo livello («ufficiale» o «da_verificare») e le fonti esistono; gli id dei gradi sono unici;
il punto parametrale ha i quattro livelli; gli incrementi dell'indennità pensionabile tornano con gli importi.
Uso: python3 strumenti/verifica_contratto.py [percorso]"""
import json, re, sys
LIV = ('ufficiale', 'da_verificare')
def controlla(path):
    E = []
    try:
        d = json.load(open(path, encoding='utf-8'))
    except Exception as e:
        return ['file non leggibile: %s' % e]
    fonti = {f.get('id') for f in d.get('fonti', [])}
    for f in d.get('fonti', []):
        if not re.match(r'^https://', f.get('url', '')): E.append('fonte %s senza indirizzo https' % f.get('id'))
    def val(x, dove, num=True):
        if not isinstance(x, dict): E.append('%s: manca' % dove); return
        if x.get('liv') not in LIV: E.append('%s: livello mancante o sbagliato' % dove)
        for f in x.get('fonte', []):
            if f not in fonti: E.append('%s: fonte %s sconosciuta' % (dove, f))
        if num and x.get('v') is not None and not isinstance(x.get('v'), (int, float)): E.append('%s: valore non numerico' % dove)
        if x.get('liv') == 'ufficiale' and not x.get('fonte'): E.append('%s: «ufficiale» senza fonte' % dove)
    P = d.get('punto', {})
    for a in ('2024', '2025', '2026', '2027'):
        val(P.get(a), 'punto %s' % a)
        if not isinstance((P.get(a) or {}).get('v'), (int, float)): E.append('punto %s mancante' % a)
    for k, x in d.get('aliquote', {}).items(): val(x, 'aliquota %s' % k)
    val(d.get('provvedimento'), 'provvedimento', False)
    ids = set()
    for g in d.get('gradi', []):
        gid = g.get('id', '')
        if not re.match(r'^[a-z0-9-]+$', gid) or gid in ids: E.append('grado: id non valido o doppio: %r' % gid)
        ids.add(gid)
        if not g.get('nome') or not g.get('ruolo'): E.append('%s: nome o ruolo mancante' % gid)
        val(g.get('parametro'), gid + ' parametro')
        ip = g.get('indennita_pensionabile')
        if ip:
            for k in ('2026', '2027', 'incremento_2026', 'incremento_2027'): val(ip.get(k), '%s IP %s' % (gid, k))
            try:
                b26 = ip['2026']['v'] - ip['incremento_2026']['v']; b27 = ip['2027']['v'] - ip['incremento_2027']['v']
                if abs(b26 - b27) > 0.011: E.append('%s: IP prima non coerente (%.2f / %.2f)' % (gid, b26, b27))
            except Exception: E.append('%s: IP incompleta' % gid)
        st = g.get('straordinario')
        if st:
            for a in ('2025', '2026', '2027'):
                t = st.get(a)
                if not isinstance(t, dict): E.append('%s: straordinario %s mancante' % (gid, a)); continue
                val(t, '%s straordinario %s' % (gid, a), False)
                for k in ('feriale', 'notturno_o_festivo', 'notturno_festivo'):
                    if not isinstance(t.get(k), (int, float)) or t[k] <= 0: E.append('%s: tariffa %s %s' % (gid, a, k))
    if len(ids) < 20: E.append('troppo pochi gradi')
    for r in d.get('calendario', []):
        if not re.match(r'^\d{4}-\d{2}(-\d{2})?$', r.get('d', '')) or r.get('stato') not in ('ufficiale', 'attesa') or not r.get('testo'): E.append('calendario: riga non valida %r' % r)
        for f in r.get('fonte', []):
            if f not in fonti: E.append('calendario: fonte %s sconosciuta' % f)
    return E
if __name__ == '__main__':
    import os
    p = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sezioni', 'contratto_dati.json')
    e = controlla(p); print('\n'.join(e) if e else 'ok'); sys.exit(1 if e else 0)
