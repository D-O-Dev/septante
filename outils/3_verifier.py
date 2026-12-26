#!/usr/bin/env python3
"""Contrôle les données et chaque référence des deux traditions, corrections et citations."""
import json, re, os, subprocess, functools, random
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/app/data/'
def lire(f): t = open(D + f + '.js', encoding='utf-8').read(); return json.loads(t[t.index(',') + 1:t.rindex(')')])
I, L = lire('index'), lire('lexique')
@functools.lru_cache(None)
def livre(b): return dict(lire('livres/' + b))
def v(ref):
    b, cv = ref.split(' '); c, n = cv.split('.'); return next((e for e in livre(b).get(c, []) if e[0] == n), None)
js = open(R + '/app/contenu.js', encoding='utf-8').read() + ';console.log(JSON.stringify([ECARTS,CITATIONS]))'
E, C = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
err = 0
def ko(*a):
    global err; err += 1; print('  !', *a)
lem = lambda e: {L[i][0] for i in e[2]}
print('Deux traditions :', len(E))
for a, n, t, x in E:
    if not v(a) or not v(a)[4][0] and v(a)[5:6] != ['^']: ko(a, 'introuvable ou sans français')
    if a.split(' ')[1] not in lire('hebreu/' + a.split(' ')[0]): ko(a, "sans vis-à-vis hébreu")
    if n and not v(n): ko(n, 'introuvable')
for l in open(R + '/outils/corrections.tsv', encoding='utf-8'):
    a, t = l.rstrip('\n').split('\t')
    if not v(a) or v(a)[4][0] != t: ko(a, 'correction non appliquée')
print('Citations :', len(C)); vide = set('ὁ καί αὐτός σύ ἐν ἐγώ εἰμί εἰς λέγω οὐ ἐπί πᾶς δέ οὗτος ὅτι ὅς πρός ἀπό ἐκ μή'.split())
for n, a, _ in C:
    x, y = v(n), v(a)
    if not x or not y: ko(n, a, 'introuvable'); continue
    k = (lem(x) & lem(y)) - vide
    if len(k) < 2: ko(n, a, 'peu de mots communs', k, '|', y[1][:90])
n = sum(1 for b in I['livres'] for c in livre(b['id']).values() for e in c for a in [1] if not (len(e[2]) == len(e[3]) == len(e[1].split(' ')) if e[1] else not e[2]))
if n: ko(n, 'versets où mots et analyses ne correspondent pas')
tot = sum(l[4] + l[5] for l in L)
print('Livres %d, versets %d, mots %d' % (len(I['livres']), I['versets'], tot)); print('Mots avec sens français : %.1f %%' % (100 * sum(l[4] + l[5] for l in L if l[2]) / tot))
print('ERREURS :', err); raise SystemExit(bool(err))
