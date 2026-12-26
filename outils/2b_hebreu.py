#!/usr/bin/env python3
"""Place en face de chaque verset de la Septante le verset de Segond 1910, traduit de l'hébreu.
Usage : 2b_hebreu.py SOURCES DOSSIER_DATA   (après 2_construire.py)"""
import sys, os, re, json, zipfile, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import alignement
SRC, OUT = sys.argv[1], sys.argv[2]
def lire(f): t = open(f'{OUT}/{f}.js', encoding='utf-8').read(); return json.loads(t[t.index(',') + 1:-1])
CODE = {'ESG': 'EST'}
def segond(code):
    zf = zipfile.ZipFile(f'{SRC}/ebible/fraLSG.zip'); n = [x for x in zf.namelist() if re.search(rf'-{code}fraLSG\.usfm$', x)]
    if not n: return {}
    t = zf.read(n[0]).decode('utf-8-sig'); t = re.sub(r'\\(f|x)\s.*?\\\1\*', '', t, flags=re.S)
    t = re.sub(r'\\(?:s|ms|mt|r|d|sp|h|toc|id|ide|rem|cl|mr|sr)\d?\b[^\n]*', '', t); t = re.sub(r'\\\+?w\s+([^|\\]*)\|[^\\]*\\\+?w\*', r'\1', t)
    o, ch = {}, 0
    for m in re.finditer(r'\\c\s+(\d+)|\\v\s+(\d+)\S*\s+(.*?)(?=\\[cv]\s+\d|\Z)', t, flags=re.S):
        if m[1]: ch = int(m[1]); continue
        o[ch, int(m[2])] = re.sub(r'\s+', ' ', re.sub(r'\\\+?[a-z]+\d?\*?', ' ', m[3])).strip()
    return o
def blocs(bid, order):
    """chapitres LXX -> chapitres (ou plages) de l'hébreu quand l'ordre diffère"""
    P = lambda c, a=0, z=999: (c, a, z)
    if bid == 'PSA':
        for c in order:
            n = int(c)
            yield [c], [P(n)] if n <= 8 or 148 <= n <= 150 else [P(9), P(10)] if n == 9 else [P(114), P(115)] if n == 113 else [P(116, 1, 9)] if n == 114 else [P(116, 10)] if n == 115 else [P(147, 1, 11)] if n == 146 else [P(147, 12)] if n == 147 else [] if n > 150 else [P(n + 1)]
    elif bid == 'JER':
        sp = {25: [P(25, 1, 13), P(49, 34, 39)], 26: [P(46)], 27: [P(50)], 28: [P(51)], 29: [P(47), P(49, 7, 22)], 30: [P(49, 1, 6), P(49, 28, 33), P(49, 23, 27)], 31: [P(48)], 32: [P(25, 15)], 51: [P(44), P(45)]}
        for c in order: n = int(c); yield [c], sp.get(n) or [P(n if n < 25 or n == 52 else n - 7)]
    elif bid == '1KI':
        for c in order: n = int(c); yield [c], [P({20: 21, 21: 20}.get(n, n))]
    else: yield None, None
def main():
    I = lire('index'); L = {b['id']: lire('livres/' + b['id']) for b in I['livres']}; num = lambda x: int(re.match(r'\d+', x)[0]) if re.match(r'\d+', x) else 0
    pairs = [(set(e[2]), e[4][0]) for b in L.values() for _, vs in b for e in vs if e[2] and e[4][0]]
    A = alignement.Assoc(pairs); jobs = []
    for b in I['livres']:
        if b['t']: continue
        H = segond(CODE.get(b['id'], b['id']))
        if not H: continue
        ch = {c: [e for e in vs if e[2]] for c, vs in L[b['id']]}; order = [c for c in ch if ch[c] and num(c)]
        B = list(blocs(b['id'], order))
        if B[0][0] is None:
            B = []; g = []
            for c in order + [None]:
                ok = c and [num(e[0]) for e in ch[c]] == [v for cc, v in sorted(H) if cc == num(c)]
                if c and not ok: g.append(c); continue
                if g: B.append((g, [(num(x), 0, 999) for x in g])); g = []
                if c: B.append(([c], [(num(c), 0, 999)]))
        for cs, pl in B:
            F = []
            for c, a, z in pl: F += [((cc, v), t) for (cc, v), t in sorted(H.items()) if cc == c and a <= v <= z]
            jobs.append(((b['id'], tuple(cs)), [((num(c), num(e[0])), e[2]) for c in cs for e in ch[c]], F))
    res = alignement.run(jobs, A); J = {j[0]: j for j in jobs}; out = collections.defaultdict(dict); n = 0
    for key, al in res.items():
        _, G, F = J[key]; refs = [(c, e[0]) for c in key[1] for e in L[key[0]] and dict(L[key[0]])[c] if e[2]]
        for gi, fi in al:
            if not gi or not fi: continue
            txt = ' '.join(F[x][1] for x in fi); fs = {alignement.stem(w) for w in alignement.words(txt)}
            s = A.sim(A.profil(set().union(*(G[x][1] for x in gi))), fs)
            if s < .12 and G[gi[0]][0] != F[fi[0]][0]: continue
            c, v = refs[gi[0]]; r = F[fi[0]][0]; out[key[0]][f'{c}.{v}'] = ['%d.%d' % r + ('-%d' % F[fi[-1]][0][1] if len(fi) > 1 else ''), txt]; n += 1
    os.makedirs(f'{OUT}/hebreu', exist_ok=True)
    for b in I['livres']:
        if b['id'] in out: open(f'{OUT}/hebreu/{b["id"]}.js', 'w', encoding='utf-8').write('D(' + json.dumps('hebreu/' + b['id']) + ',' + json.dumps(out[b['id']], ensure_ascii=False, separators=(',', ':')) + ')')
    I['heb'] = [b['id'] for b in I['livres'] if b['id'] in out]; open(f'{OUT}/index.js', 'w', encoding='utf-8').write('D("index",' + json.dumps(I, ensure_ascii=False, separators=(',', ':')) + ')')
    print(n, 'versets hébreux placés dans', len(out), 'livres')
    # écarts : mot de Giguet sans appui dans le grec, mais présent dans l'hébreu ; et mot grec non rendu
    if '--ecarts' in sys.argv:
        LX = lire('lexique'); R = collections.defaultdict(list)
        for l, w in A.W.items():
            for f, p in w.items(): R[f].append((l, p * A.L[l]))
        for b in I['livres']:
            if b['id'] not in out: continue
            for c, vs in L[b['id']]:
                for e in vs:
                    h = out[b['id']].get(f'{c}.{e[0]}')
                    if not h or not e[4][0]: continue
                    gf = {alignement.stem(w): w for w in alignement.words(e[4][0])}; hf = {alignement.stem(w) for w in alignement.words(h[1])}; ls = set(e[2])
                    intr = [w for f, w in gf.items() if f in hf and A.fi.get(f, 0) > 3.2 and f in R and not any(f in A.W.get(l, {}) for l in ls) and max(p for _, p in R[f]) > 6]
                    man = [l for l in ls if A.idf.get(l, 0) > 2.8 and A.L[l] > 7 and A.W.get(l) and next(iter(A.W[l].values())) > .5 and not any(f in gf for f in A.W[l])]
                    if intr and man: print('%s %s.%s\t%s\t%s\t%s\t%s' % (b['id'], c, e[0], ','.join(intr), ','.join(LX[l][0] + '=' + (LX[l][2] or LX[l][3]).split(',')[0] for l in man), e[4][0], e[1]))
main()
