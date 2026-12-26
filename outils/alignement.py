"""Aligne les versets français de Giguet sur les versets grecs d'après le vocabulaire.
Les associations lemme/mot français sont apprises sur les chapitres dont la numérotation concorde."""
import re, math, collections, unicodedata
from multiprocessing import get_context
def words(t):
    t = unicodedata.normalize('NFD', t.lower().replace('œ', 'oe'))
    t = ''.join(c for c in t if not unicodedata.combining(c))
    return re.findall(r'[a-z]{2,}', t)
stem = lambda w: w[:6]
class Assoc:
    def __init__(s, pairs):
        n = 0; L, F, LF = collections.Counter(), collections.Counter(), collections.defaultdict(collections.Counter)
        for ls, fr in pairs:
            ls, fs = set(ls), {stem(w) for w in words(fr)}; n += 1
            L.update(ls); F.update(fs)
            for l in ls: LF[l].update(fs)
        s.n, s.L, s.W = n, L, {}
        for l, c in LF.items():
            d = {}
            for f, k in c.items():
                pmi = math.log(k * n / (L[l] * F[f]))
                if pmi > .7 and (k > 1 or L[l] == 1): d[f] = (k / L[l]) * min(1, pmi / 3)
            s.W[l] = dict(sorted(d.items(), key=lambda x: -x[1])[:12])
        s.idf = {l: math.log(1 + n / c) for l, c in L.items()}
        s.fi = {f: math.log(1 + n / c) for f, c in F.items() if math.log(1 + n / c) >= 1.8}
        s.P = {l: (s.idf[l] * min(1, next(iter(w.values())) * 2), [(f, s.idf[l] * min(1, v * 2)) for f, v in w.items()]) for l, w in s.W.items() if w and s.idf[l] >= 1.2}
    def profil(s, ls):
        """index mot français -> [(lemme, poids)] et poids maximal du verset grec"""
        ix, den = {}, 0
        for l in ls:
            p = s.P.get(l)
            if p:
                den += p[0]
                for f, v in p[1]: ix.setdefault(f, []).append((l, v))
        return ix, den
    def sim(s, p, fs):
        """moyenne de la part du grec retrouvée en français et de la part du français retrouvée en grec"""
        ix, den = p; b = {}; fn = 0; fd = sum(s.fi.get(f, 0) for f in fs)
        if not den or not fd: return .2
        for f in fs & ix.keys():
            for l, v in ix[f]:
                if v > b.get(l, 0): b[l] = v
            fn += s.fi.get(f, 0)
        return (sum(b.values()) / den + fn / fd) / 2
A = None
def dp(job):
    """job = (clé, grec [(ref, lemmes)], français [(ref, texte)]) -> [(indices grecs, indices français)]"""
    key, G, F = job; n, m = len(G), len(F)
    ls = [set(g[1]) for g in G]; prof = {}; fs = [{stem(w) for w in words(f[1])} for f in F]; memo = {}
    def s(i1, i2, j1, j2):
        k = (i1, i2, j1, j2)
        if k not in memo:
            if (i1, i2) not in prof: prof[i1, i2] = A.profil(ls[i1] if i2 == i1 + 1 else ls[i1] | ls[i1 + 1])
            a = prof[i1, i2]; b = fs[j1] if j2 == j1 + 1 else fs[j1] | fs[j1 + 1]
            memo[k] = A.sim(a, b)
        return memo[k]
    band = 3 if [g[0] for g in G] == [f[0] for f in F] else max(14, abs(n - m) + 10); best = [[-1e9] * (m + 1) for _ in range(n + 1)]; back = {}; best[0][0] = 0
    for i in range(n + 1):
        c = i * m / max(n, 1)
        for j in range(max(0, int(c - band)), min(m, int(c + band) + 1) + 1):
            if j > m: break
            for a, b, pen in ((1, 1, 0), (1, 0, .05), (0, 1, .05), (2, 1, .25), (1, 2, .25)):
                if i < a or j < b or best[i - a][j - b] < -1e8: continue
                v = best[i - a][j - b] - pen
                if a and b:
                    v += s(i - a, i, j - b, j) * (a + b) / 2
                if v > best[i][j]: best[i][j] = v; back[i, j] = (a, b)
    if [g[0] for g in G] == [f[0] for f in F]:  # même numérotation : on la garde, sauf décalage net
        ident = sum(s(k, k + 1, k, k + 1) for k in range(n))
        if best[n][m] < ident * 1.12 + .8: return key, [([k], [k]) for k in range(n)]
        print('  décalage détecté malgré une numérotation identique :', key, round(ident, 1), '->', round(best[n][m], 1), flush=True)
    i, j, out = n, m, []
    while i or j:
        a, b = back[i, j]; out.append((list(range(i - a, i)), list(range(j - b, j)))); i -= a; j -= b
    return key, out[::-1]
def run(jobs, assoc):
    global A; A = assoc
    with get_context('fork').Pool(6) as p: return dict(p.map(dp, sorted(jobs, key=lambda j: -len(j[1])), chunksize=1))
def traductions(pairs, k=5):
    """mots français statistiquement associés à chaque lemme (forme entière la plus fréquente)"""
    n = 0; L, F, LF, full = collections.Counter(), collections.Counter(), collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    for ls, fr in pairs:
        ws = re.findall(r"[A-Za-zÀ-ÿœŒ]{3,}", fr); d = {}
        for w in ws:
            q = words(w); 
            if q: d.setdefault(stem(q[-1]), w if w[0].islower() else w); full[stem(q[-1])][w if not w.isupper() else w.capitalize()] += 1
        n += 1; ls = set(ls); L.update(ls); F.update(d.keys())
        for l in ls: LF[l].update(d.keys())
    out = {}
    for l, c in LF.items():
        if L[l] < 3: continue
        r = []
        for f, x in c.items():
            if x < 3 and x < L[l]: continue
            dice = 2 * x / (L[l] + F[f]); pmi = math.log(x * n / (L[l] * F[f]))
            if pmi > 1.6 and x / L[l] > .06: r.append((dice, x, f))
        r.sort(reverse=True)
        if r:
            t = r[0][0]; out[l] = [[full[f].most_common(1)[0][0], x] for dice, x, f in r[:k] if dice > t * .3 and dice > .08]
    return {l: v for l, v in out.items() if v}
