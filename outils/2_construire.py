#!/usr/bin/env python3
"""Assemble les textes sources en données compactes. Usage : 2_construire.py SOURCES DOSSIER_DATA"""
import sys, os, re, json, time, pickle, functools, zipfile, unicodedata, difflib, collections, glob
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from giguet import parse
import alignement
SRC, OUT = sys.argv[1], sys.argv[2]
nfc = lambda s: unicodedata.normalize('NFC', s)
@functools.lru_cache(None)
def strip(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c)[0] == 'L').replace('ς', 'σ')
@functools.lru_cache(None)
def ton(s):  # grave -> aigu, minuscule
    return nfc(unicodedata.normalize('NFD', s).replace('\u0300', '\u0301')).strip(".,;:·!?()[]«»\"—’'᾽ʼ·").lower()
# id, code Swete, fichier morph, fichiers lemmes, page Giguet, nom, abréviation, groupe
OT = [l.split('|') for l in """GEN|Gen|1|Gen|Genèse|Genèse|Gn|Loi
EXO|Exo|2|Exod|Exode|Exode|Ex|Loi
LEV|Lev|3|Lev|Lévitique|Lévitique|Lv|Loi
NUM|Num|4|Num|Nombres|Nombres|Nb|Loi
DEU|Deu|5|Deut|Deutéronome|Deutéronome|Dt|Loi
JOS|Jos|6|JoshB,JoshA|Josué|Josué|Jos|Histoire
JDG|Jdg|7|JudgB,JudgA|Juges|Juges|Jg|Histoire
RUT|Rut|8|Ruth|Ruth|Ruth|Rt|Histoire
1SA|1Sa|9|1Sam|I Rois|1 Rois (1 Samuel)|1S|Histoire
2SA|2Sa|10|2Sam|II Rois|2 Rois (2 Samuel)|2S|Histoire
1KI|1Ki|11|1Kgs|III Rois|3 Rois (1 Rois)|1R|Histoire
2KI|2Ki|12|2Kgs|IV Rois|4 Rois (2 Rois)|2R|Histoire
1CH|1Ch|13|1Chr|I Chroniques|1 Paralipomènes (1 Chroniques)|1Ch|Histoire
2CH|2Ch|14|2Chr|II Chroniques|2 Paralipomènes (2 Chroniques)|2Ch|Histoire
1ES|1Es|15|1Esd||1 Esdras (grec)|1Esd|Histoire
EZR|Ezr|16|2Esd|Esdras|Esdras|Esd|Histoire
NEH|Neh|16|2Esd|Néhémie|Néhémie|Ne|Histoire
TOB|Tob|19|TobBA|Tobit|Tobie|Tb|Histoire
JDT|Jdt|18|Jdt|Judith|Judith|Jdt|Histoire
ESG|Est|17|Esth|Esther|Esther|Est|Histoire
1MA|1Ma|20|1Macc|I Machabées|1 Maccabées|1M|Histoire
2MA|2Ma|21|2Macc|II Machabées|2 Maccabées|2M|Histoire
3MA|3Ma|22|3Macc||3 Maccabées|3M|Histoire
4MA|4Ma|23|4Macc||4 Maccabées|4M|Histoire
PSA|Psa|24|Ps|Psaumes|Psaumes|Ps|Poésie et sagesse
ODA|Ode|25|Odes||Odes|Od|Poésie et sagesse
PRO|Pro|26|Prov|Proverbes|Proverbes|Pr|Poésie et sagesse
ECC|Ecc|0|Eccl|Ecclésiaste|Ecclésiaste|Ec|Poésie et sagesse
SNG|Sol|27|Song|Cantique|Cantique des cantiques|Ct|Poésie et sagesse
JOB|Job|28|Job|Job|Job|Jb|Poésie et sagesse
WIS|Wis|29|Wis|Sagesse|Sagesse de Salomon|Sg|Poésie et sagesse
SIR|Sir|30|Sir|Ecclésiastique|Siracide (Ecclésiastique)|Si|Poésie et sagesse
PSS|Pss|31|PsSol||Psaumes de Salomon|PsS|Poésie et sagesse
HOS|Hos|32|Hos|Osée|Osée|Os|Prophètes
AMO|Amo|33|Amos|Amos|Amos|Am|Prophètes
MIC|Mic|34|Mic|Michée|Michée|Mi|Prophètes
JOL|Joe|35|Joel|Joel|Joël|Jl|Prophètes
OBA|Oba|36|Obad|Abdias|Abdias|Ab|Prophètes
JON|Jon|37|Jonah|Jonas|Jonas|Jon|Prophètes
NAM|Nah|38|Nah|Nahum|Nahum|Na|Prophètes
HAB|Hab|39|Hab|Habacuc|Habacuc|Ha|Prophètes
ZEP|Zep|40|Zeph|Sophonie|Sophonie|So|Prophètes
HAG|Hag|41|Hag|Aggée|Aggée|Ag|Prophètes
ZEC|Zec|42|Zech|Zacharie|Zacharie|Za|Prophètes
MAL|Mal|43|Mal|Malachie|Malachie|Ml|Prophètes
ISA|Isa|44|Isa|Isaïe|Isaïe|Is|Prophètes
JER|Jer|45|Jer|Jérémie|Jérémie|Jr|Prophètes
BAR|Bar|46|Bar|Baruch|Baruch|Ba|Prophètes
LAM|Lam|47|Lam|Lamentations|Lamentations|Lm|Prophètes
LJE|Epj|48|EpJer|Lettre de Jérémie|Lettre de Jérémie|LJr|Prophètes
EZK|Eze|49|Ezek|Ezéchiel|Ézéchiel|Ez|Prophètes
SUS|Sut|51|SusTh|Suzanne|Suzanne|Sus|Prophètes
DAN|Dat|53|DanTh|Daniel|Daniel|Dn|Prophètes
BEL|Bet|55|BelTh|Bel et le dragon|Bel et le dragon|Bel|Prophètes""".split('\n')]
NT = [l.split('|') for l in """MAT|Mat|Matthieu|Mt|Évangiles
MRK|Mrk|Marc|Mc|Évangiles
LUK|Luk|Luc|Lc|Évangiles
JHN|Jhn|Jean|Jn|Évangiles
ACT|Act|Actes des Apôtres|Ac|Actes
ROM|Rom|Romains|Rm|Lettres de Paul
1CO|1Co|1 Corinthiens|1Co|Lettres de Paul
2CO|2Co|2 Corinthiens|2Co|Lettres de Paul
GAL|Gal|Galates|Ga|Lettres de Paul
EPH|Eph|Éphésiens|Ep|Lettres de Paul
PHP|Php|Philippiens|Ph|Lettres de Paul
COL|Col|Colossiens|Col|Lettres de Paul
1TH|1Th|1 Thessaloniciens|1Th|Lettres de Paul
2TH|2Th|2 Thessaloniciens|2Th|Lettres de Paul
1TI|1Ti|1 Timothée|1Tm|Lettres de Paul
2TI|2Ti|2 Timothée|2Tm|Lettres de Paul
TIT|Tit|Tite|Tt|Lettres de Paul
PHM|Phm|Philémon|Phm|Lettres de Paul
HEB|Heb|Hébreux|He|Autres lettres
JAS|Jas|Jacques|Jc|Autres lettres
1PE|1Pe|1 Pierre|1P|Autres lettres
2PE|2Pe|2 Pierre|2P|Autres lettres
1JN|1Jn|1 Jean|1Jn|Autres lettres
2JN|2Jn|2 Jean|2Jn|Autres lettres
3JN|3Jn|3 Jean|3Jn|Autres lettres
JUD|Jud|Jude|Jude|Autres lettres
REV|Rev|Apocalypse|Ap|Apocalypse""".split('\n')]
# formes de citation différentes d'une source à l'autre -> une seule fiche
ALIAS = {}
for a, bs in {'ἐγώ': 'μου μέ μοι μοί μοῦ ἐμοῦ ἐμοί ἐμέ με ἡμεῖς ἡμῶν ἡμῖν ἡμᾶς', 'σύ': 'σοῦ σου σέ σε σοί σοι ὑμεῖς ὑμῶν ὑμῖν ὑμᾶς',
              'λέγω': 'ἔπω εἶπον ἐρῶ ἐρέω εἴπον', 'ὡς': 'ὥς', 'Δαυείδ': 'Δαβίδ Δαυίδ Δαυιδ Δαυὶδ', 'οὐ': 'οὐκ οὐχ οὐχί', 'ὁράω': 'ὄπτομαι εἶδον εἴδω ὀπτάνομαι',
              'ἔρχομαι': 'ἐλεύθω', 'ἐσθίω': 'φάγω ἔφαγον', 'φέρω': 'οἴω ἐνέγκω', 'Μωϋσῆς': 'Μωυσῆς Μωσῆς Μωσεύς Μωϋσεύς', 'Ἱερουσαλήμ': 'Ἰερουσαλήμ',
              'αὐτός': 'αὑτός', 'ἀποθνῄσκω': 'ἀποθνήσκω', 'σῴζω': 'σώζω', 'ζάω': 'ζῶ', 'τις': '', 'γίνομαι': 'γίγνομαι', 'γινώσκω': 'γιγνώσκω', 'Ἠλίας': 'Ἠλιού Ἡλίας Ἠλείας',
              'ἕνεκα': 'ἕνεκεν', 'εἷς': 'μία ἕν', 'θάλασσα': 'θάλαττα', 'φυλάσσω': 'φυλάττω', 'πράσσω': 'πράττω', 'ἀπολλύω': 'ἀπόλλυμι', 'ἐμπίμπλημι': 'ἐμπίπλημι', 'δεικνύω': 'δείκνυμι', 'ἀνοίγω': 'ἀνοίγνυμι', 'ἐξομολογέω': 'ἐξομολογέομαι',
              'χείμαρρος': 'χειμάρρους χείμαρρους', 'κάθημαι': 'κατά-κάθημαι', 'ἀφίστημι': 'ἀφεστήξω', 'ἐπιλανθάνω': 'ἐπιλανθάνομαι', 'ᾄδω': 'ἀείδω', 'τάσσω': 'τάττω'}.items():
    for b in bs.split(): ALIAS[nfc(b)] = nfc(a)

# ---------- Lexique TBESG ----------
LEX, BYFORM, BYSTRIP = {}, {}, collections.defaultdict(list)
for l in open(f'{SRC}/step/TBESG.txt', encoding='utf-8'):
    if not re.match(r'G\d', l): continue
    c = l.rstrip('\n').split('\t')
    s = int(c[0][1:]); g = nfc(c[3].split(',')[0].strip())
    if s in LEX:
        LEX[s]['en'].append(c[6].strip()); continue
    LEX[s] = dict(g=g, t=c[4].strip(), m=c[5].strip(), en=[c[6].strip()], d=c[7].strip() if len(c) > 7 else '', all=nfc(c[3]))
for s in sorted(LEX):
    for f in re.split(r'[,/]', LEX[s]['all']):
        f = f.strip()
        if f and ' ' not in f: BYFORM.setdefault(ton(f), s); BYSTRIP[strip(f)].append(s)
@functools.lru_cache(None)
def resolve(lem):
    """lemme brut -> (n° Strong ou None, lemme affiché)"""
    lem = nfc(lem); lem = ALIAS.get(lem, lem); k = ton(lem)
    s = BYFORM.get(k); z = strip(lem)
    if s is None:
        c = BYSTRIP.get(z, [])
        if len(set(c)) == 1 or (c and all('N:' in LEX[x]['m'] or 'PRI' in LEX[x]['m'] or LEX[x]['g'][:1].isupper() for x in c)): s = c[0]
    if s is None and z.endswith('ομαι') and BYSTRIP.get(z[:-4] + 'ω'): s = BYSTRIP[z[:-4] + 'ω'][0]
    if s is None and z.endswith('ω') and BYSTRIP.get(z[:-1] + 'ομαι'): s = BYSTRIP[z[:-1] + 'ομαι'][0]
    if s is None: lem = re.sub(r"[^\w\u0300-\u036f\u1f00-\u1fff-]", '', lem)
    return (s, LEX[s]['g']) if s else (None, lem)

# ---------- Analyse grammaticale : code unique de 10 caractères ----------
def morph_tagnt(m):
    """Robinson -> 'POS|personne temps voix mode cas nombre genre degré' (même format que l'AT)"""
    p = m.split('-'); a = p[0]; r = ['-'] * 8
    def cng(x):
        for ch in x:
            if ch in 'NGDAV' and r[4] == '-': r[4] = ch
            elif ch in 'SP' and r[5] == '-': r[5] = ch
            elif ch in 'MFN': r[6] = ch
    if a == 'V' and len(p) > 1:
        t = p[1].lstrip('2'); T = dict(P='P', I='I', F='F', A='A', R='X', L='Y')
        r[1] = T.get(t[0], '-'); v = t[1] if len(t) > 1 else '-'
        r[2] = dict(A='A', M='M', P='P', E='E', D='D', O='O', N='N').get(v, '-'); md = t[2] if len(t) > 2 else '-'
        r[3] = dict(I='I', S='S', O='O', M='D', N='N', P='P', R='P').get(md, '-')
        if len(p) > 2:
            if p[2][0] in '123': r[0] = p[2][0]; r[5] = p[2][1]
            else: cng(p[2])
        return 'V-' + ''.join(r)
    pos = dict(N='N-', A='A-', T='RA', P='RP', R='RR', D='RD', I='RI', X='RX', F='RF', C='RC', K='RK', Q='RQ', S='RS', CONJ='C-', PREP='P-', ADV='D-', PRT='X-', COND='CC', INJ='I-', HEB='FH', ARAM='FA').get(a, 'X-')
    if len(p) > 1:
        x = p[1]
        if x in ('N', 'I') and a in ('PRT', 'CONJ', 'ADV', 'COND'): return ('XN' if x == 'N' else 'XI') + '-' * 8
        if x in ('LI', 'PRI', 'NUI', 'OI'): return pos + '-' * 8
        if x[0] in '123' and a in 'PFSC': r[0] = x[0]; x = x[1:]; 
        if a == 'S' and x and x[0] in 'SP': x = x[1:]
        cng(x)
        if len(p) > 2 and p[-1] in 'CS' and a in ('A', 'ADV'): r[7] = p[-1]
        if a == 'N' and len(p) > 2 and p[2] in ('P', 'L', 'PG', 'LG'): pos = 'NP'
    return pos + ''.join(r)

# ---------- NT ----------
def load_nt():
    bk = collections.defaultdict(lambda: collections.OrderedDict())
    for f in ('Mat-Jhn', 'Act-Rev'):
        for l in open(f'{SRC}/step/TAGNT-{f}.txt', encoding='utf-8'):
            m = re.match(r'(\w{3})\.(\d+)\.(\d+)[^#\t]*#(\d+)[^=]*=(\S+)', l)
            if not m: continue
            c = l.split('\t'); typ = m[5]
            g = nfc(re.sub(r'\s*\([^)]*\)\s*$', '', c[1]).replace('¶', '').strip().replace(' ', '\u00a0'))
            sg = c[3].split('=', 1); st = int(re.search(r'G(\d+)', sg[0].split('«')[-1])[1]) if re.search(r'G(\d+)', sg[0]) else None
            tok = (g, st, nfc(c[4].split('=')[0].split(',')[0].strip()), morph_tagnt(sg[1].split(' ')[0].split('+')[0]) if len(sg) > 1 else 'X-' + '-' * 8)
            bk[m[1]].setdefault((int(m[2]), int(m[3])), []).append((typ, tok))
    res = {}
    for b, vs in bk.items():
        o = {}
        for r, ws in vs.items():
            crit = [t for ty, t in ws if re.search(r'N', ty) or ty in ('no', 'n', 'n(o)')]
            # mots propres au texte traditionnel (byzantin), gardés et signalés : Luc 4.18 « guérir les cœurs brisés »
            def tenu(i, ty): return bool(re.search(r'N', ty)) or ty in ('no', 'n', 'n(o)')
            K = lambda ty: ty in ('K', 'KO', 'K(o)', 'K(O)'); sel = []; ajout = []
            for i, (ty, t) in enumerate(ws):
                if tenu(i, ty): sel.append(t)
                elif crit and K(ty) and not any(ws[j][0].startswith('NO') or ws[j][0] in ('no', 'n(o)', 'N(O)') for j in (i - 1, i + 1) if 0 <= j < len(ws)): ajout.append(len(sel)); sel.append(t)
            o[r] = (sel, ajout) if crit else ([t for ty, t in ws if 'K' in ty], 1)
        res[b] = {k: v for k, v in o.items() if v[0]}
    return res

def usfm(z, code):
    zf = zipfile.ZipFile(f'{SRC}/ebible/{z}.zip')
    n = [x for x in zf.namelist() if re.search(rf'-{code}{z}\.usfm$', x)][0]
    t = zf.read(n).decode('utf-8-sig')
    t = re.sub(r'\\(f|x)\s.*?\\\1\*', '', t, flags=re.S); t = re.sub(r'\\(?:s|ms|mt|r|d|sp|h|toc|id|ide|rem|cl|mr|sr)\d?\b[^\n]*', '', t)
    t = re.sub(r'\\\+?w\s+([^|\\]*)\|[^\\]*\\\+?w\*', r'\1', t)
    o, ch = {}, 0
    for m in re.finditer(r'\\c\s+(\d+)|\\v\s+(\d+)\S*\s+(.*?)(?=\\[cv]\s+\d|\Z)', t, flags=re.S):
        if m[1]: ch = int(m[1]); continue
        x = re.sub(r'\\\+?[a-z]+\d?\*?', ' ', m[3]); o[(ch, int(m[2]))] = re.sub(r'\s+', ' ', x).strip()
    return o

# ---------- AT ----------
def load_ot():
    vf = [l.rstrip('\n').split('\t') for l in open(f'{SRC}/swete/00-Swete_versification.csv', encoding='utf-8')]
    w = [nfc(l.rstrip('\n').split('\t')[1].strip()) for l in open(f'{SRC}/swete/01-Swete_word_with_punctuations.csv', encoding='utf-8')]
    bk = collections.defaultdict(list)
    for i, (a, r) in enumerate(vf):
        e = int(vf[i + 1][0]) - 1 if i + 1 < len(vf) else len(w)
        b, cv = r.strip().split('.', 1); c, v = cv.split(':')
        bk[b].append((c, v, [x for x in w[int(a) - 1:e] if strip(x)]))
    return bk
def load_morph():
    o = {}
    for f in sorted(glob.glob(f'{SRC}/morph/0*.txt')):
        d = collections.defaultdict(list)
        for l in open(f, encoding='utf-8'):
            p = l.split()
            if len(p) < 9: continue
            r = p[0]; d[(int(r[3:6]), int(r[6:9]))].append((nfc(p[4]), p[1] + p[2], nfc(p[6]), p[8]))
        o[int(os.path.basename(f)[:3])] = d
    return o

def ecrire(n, o):
    # fichiers .js et non .json : l'application s'ouvre aussi par double-clic, sans serveur
    open(f'{OUT}/{n}.js', 'w', encoding='utf-8').write('D(' + json.dumps(n) + ',' + json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('\u2028', ' ') + ')')
def genus(s):
    m = LEX[s]['m'] if s in LEX else ''
    if m.startswith('N:') or 'PRI' in m: return 'NP'
    return {'G:V': 'V-', 'G:N': 'N-', 'G:A': 'A-'}.get(m[:3], '')
PRON = {'αὐτός': 'RP', 'ἐγώ': 'RP', 'σύ': 'RP', 'ὅς': 'RR', 'οὗτος': 'RD', 'ἐκεῖνος': 'RD', 'ὅδε': 'RD', 'ὁ': 'RA', 'ὅσος': 'RK', 'ἑαυτοῦ': 'RF', 'καί': 'C-', 'εἰμί': 'V-'}
FIX, NTF = {}, collections.defaultdict(collections.Counter)
def fix(mo, form, s, g, alts):
    k = (mo, form, g)
    if k not in FIX: FIX[k] = relu(_fix(mo, form, s, g, alts()), NTF.get((ton(form), s)))
    return FIX[k]
def relu(m, nt):
    """Si la même forme du même mot a été analysée par des spécialistes dans le NT, leur analyse l'emporte en cas de conflit."""
    if not nt: return m
    best = nt.most_common(1)[0][0]
    if not m: return best
    if m[0] != 'V' and m[:2] != best[:2] and m[:2] != 'NP': m = best[:2] + m[2:]
    joker = lambda p, q, x: p == q or p in x or q == '-'
    ok = lambda t: t[:2] == m[:2] and joker(m[2], t[2], 'Z-') and m[3] == t[3] and m[5] == t[5] and joker(m[6], t[6], 'X-') and joker(m[7], t[7], '-') and joker(m[8], t[8], 'B-')
    return m if m[:2] == 'NP' or any(ok(t) for t in nt) else best
def _fix(mo, form, s, g, alts):
    """Corrige les choix automatiques incompatibles avec le lemme et l'usage de la koinè (AT seulement)."""
    want = PRON.get(g) or genus(s); z = strip(form); L = strip(g)
    good = lambda m: m and m[7] != 'D' and (not want or m[:2] == want or (want == 'NP' and m[0] == 'N') or (want in ('N-', 'A-') and m[:2] in ('N-', 'A-')) or (want[0] == 'R' and m[0] in 'RA'))
    if want == 'NP' and (not mo or mo[6] == '-' or mo[0] == 'V'): return 'NP' + '-' * 8
    if not good(mo):
        c = [m for m, _ in alts if good(m)]; mo = c[0] if c else 'V-3FAI-S--' if want == 'V-' and re.search('[σξψ]ει$', z) else None
    if not mo: return None
    m = list(mo)
    if want and want[0] == 'R': m[0:2] = want
    if want == 'NP': m[0:2] = 'NP'
    if m[0] == 'V' and m[5] == 'P' and z.endswith('ει'): m = list('V-3' + ('F' if z[-3] in 'σξψ' else 'P') + 'AI-S--')  # un participe ne finit pas ainsi
    if m[0] == 'V' and m[5] in 'IS':
        end = lambda *e: z.endswith(e)
        if m[5] == 'S' and m[3] == 'A' and end('σεισ', 'σει', 'σομεν', 'σετε', 'σεται', 'σονται', 'σομαι') : m[3], m[5] = 'F', 'I'
        if m[5] == 'I' and m[3] in 'IA' and m[2] in '23' and z[:3] == L[:3] and L[0] in 'αεο' and not L.startswith(('ευ', 'εισ', 'εκ', 'εξ', 'εν', 'εμ', 'επ', 'απ', 'αφ', 'αν')):
            c = [x for x, _ in alts if x[0] == 'V' and x[5] == 'D']
            if c: m = list(c[0])
            elif m[3] == 'I' and z[-1] == 'ε' and m[7] == 'S': m[2], m[3], m[5] = '2', 'P', 'D'
        if m[2] == '2' and m[7] == 'S' and m[5] == 'I' and m[4] in 'MPE' and z.endswith('ει') and not L.endswith('μαι') and L not in ('ειμι', 'οραω', 'λαμβανω'): m[2], m[4] = '3', 'A'  # -ει : actif, et non moyen attique
        if m[5] == 'I' and m[3] in 'IA' and m[4] == 'A' and z.endswith('ον') and m[2] + m[7] in ('1S', '3P'): m[2], m[7] = 'Z', '-'
        if m[3] == 'A' and m[4] == 'M' and re.search(r'θη(ν|σ|μεν|τε|σαν)?$', z): m[4] = 'P'
    if m[0] in 'NAR' or (m[0] == 'V' and m[5] == 'P'):
        if m[8] == 'N' and m[6] in 'NAV' and m[7] in 'SP': m[6] = 'X'          # neutre : nominatif = accusatif
        if m[0] != 'N' and m[6] == 'G' and m[7] == 'P' and (m[0] == 'R' or L.endswith('οσ')): m[8] = '-'
        elif m[0] != 'N' and m[6] in 'GD' and m[8] in 'MN': m[8] = 'B'          # masculin ou neutre
    return ''.join(m)

T0 = time.time()
def log(x): print('[%.0fs] %s' % (time.time() - T0, x), flush=True)
def analyse():
    nt, ot, qf = load_nt(), load_ot(), load_morph(); log('sources lues')
    # formes -> analyses (NT vérifié à la main + AT automatique)
    fm, fms, fl = collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter), collections.defaultdict(collections.Counter)
    ntm = collections.defaultdict(collections.Counter); ntl = collections.defaultdict(collections.Counter)
    for b in nt.values():
        for ws, _ in b.values():
            for g, s, le, m in ws:
                k = ton(g); ntm[k][m] += 1; fm[k][m] += 3; fms[strip(g)][m] += 3
                if s in LEX: ntl[k][s] += 1
    for d in qf.values():
        for ws in d.values():
            for g, m, le, src in ws:
                if src == 'morpheus': fm[ton(g)][m] += 1; fms[strip(g)][m] += 1; fl[ton(g)][resolve(le)] += 1
    votes = collections.defaultdict(collections.Counter); work = {}
    def align(a, b):
        r = {}
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if tag == 'equal' or (tag == 'replace' and i2 - i1 == j2 - j1):
                for k in range(i2 - i1): r[i1 + k] = (j1 + k, tag)
        return r
    global livre
    def livre(row):
        votes = collections.defaultdict(collections.Counter)
        bid, sw, mi, lf = row[:4]; lem = []
        for f in lf.split(','):
            d = {}
            for k, v in json.load(open(f'{SRC}/lemmas/{f}.js', encoding='utf-8')).items():
                p = k.split('.'); d[(p[-2], p[-1])] = [resolve(x['lemma']) for x in v if x.get('lemma')]
            lem.append(d)
        q = qf.get(int(mi), {}); vs = []
        for c, v, ws in ot[sw]:
            ci, vi = (int(c) if c.isdigit() else 0), int(re.match(r'\d+', v)[0]) if re.match(r'\d+', v) else 0
            off = 10 if bid == 'NEH' else 0
            qm = q.get((ci + off, vi), []); al = align([strip(x) for x in ws], [strip(x[0]) for x in qm])
            toks = []
            for i, x in enumerate(ws):
                j = al.get(i); a = qm[j[0]] if j and (j[1] == 'equal') and qm[j[0]][3] == 'morpheus' else None
                k = ton(x); mo = a[1] if a else None; le = resolve(a[2]) if a else None
                n = ntm.get(k)
                if n and sum(n.values()) >= 4 and n.most_common(1)[0][1] / sum(n.values()) > .97: mo = n.most_common(1)[0][0]
                if not mo and fm.get(k): mo = fm[k].most_common(1)[0][0]
                if not mo and fms.get(strip(x)): mo = fms[strip(x)].most_common(1)[0][0]
                if not le and fl.get(k): le = fl[k].most_common(1)[0][0]
                toks.append([x, le, mo])
            # lemmes relus d'Open Scriptures : ancrage sur les mots déjà identifiés
            for d in lem:
                L = d.get((str(ci + off), v)) or d.get((str(ci + off), str(vi)))
                if not L: continue
                A = [strip(t[1][1]) if t[1] else '?' + strip(t[0]) for t in toks]; B = [strip(y[1]) for y in L]
                for i, (j, tag) in align(A, B).items():
                    if len(toks[i]) == 3: toks[i].append(L[j])
                    if tag == 'equal' or strip(toks[i][0])[:2] == B[j][:2]: votes[ton(toks[i][0])][L[j]] += 1
                break
            vs.append((c, v, toks))
        return bid, vs, dict(votes)
    from multiprocessing import get_context
    with get_context('fork').Pool(6) as p:
        for bid, vs, vo in p.imap_unordered(_livre, OT, chunksize=1):
            work[bid] = vs
            for k, c in vo.items(): votes[k].update(c)
    log('mots analysés')
    return nt, work, dict(votes), dict(fm), dict(fms), dict(ntl)
def _livre(r): return livre(r)

def main():
    # --refaire : à utiliser si l'on modifie analyse() ou les fonctions load_*()
    cache = f'{SRC}/analyse.pickle'
    if os.path.exists(cache) and '--refaire' not in sys.argv: data = pickle.load(open(cache, 'rb')); log('analyse relue du cache')
    else: data = analyse(); pickle.dump(data, open(cache, 'wb'))
    nt, work, votes, fm, fms, ntl = data; stats = collections.Counter()
    for b in nt.values():
        for ws, _ in b.values():
            for g, st, le, m in ws: NTF[ton(g), st][m] += 1
    LID, LEMS = {}, []
    def lid(s, g):
        k = s if s else g
        if k not in LID: LID[k] = len(LEMS); LEMS.append(dict(s=s, g=g, n=[0, 0]))
        return LID[k]
    MID, MOR = {}, []
    def mid(m):
        if m not in MID: MID[m] = len(MOR); MOR.append(m)
        return MID[m]
    occ, books, vno = collections.defaultdict(list), [], 0
    os.makedirs(f'{OUT}/livres', exist_ok=True); report = []
    def emit(bid, name, abbr, grp, test, chapters, fr):
        nonlocal vno
        start = vno; js = []; miss = 0; cnt = []; idx = []
        for c, vs in chapters:
            jc = []
            for lab, toks, frs, fl_, num_ in vs:
                e = [lab, ' '.join(t[0] for t in toks), [t[1] for t in toks], [t[2] for t in toks], frs, num_, fl_]
                while not e[-1]: e.pop()
                for l in dict.fromkeys(t[1] for t in toks if t[1] is not None and t[1] >= 0): occ[l].append(vno)
                for t in toks:
                    if t[1] >= 0: LEMS[t[1]]['n'][test] += 1
                vno += 1; jc.append(e)
                if not frs[0] and num_ not in ('^', 't'): miss += 1
            js.append([c, jc]); cnt.append(len(jc))
        ecrire(f'livres/{bid}', js)
        books.append(dict(id=bid, nom=name, ab=abbr, gr=grp, t=test, ch=[c for c, _ in chapters], nv=cnt, v0=start, fr=fr))
        report.append((name, vno - start, miss))
    livres, paires = [], []; CORR = {}
    for l in open(f'{HERE}/corrections.tsv', encoding='utf-8') if os.path.exists(f'{HERE}/corrections.tsv') else []:
        x = l.rstrip('\n').split('\t'); CORR[x[0]] = x[1]
    for row in OT:
        bid, sw, mi, lf, gp, name, ab, grp = row
        G, fr = parse(f'{SRC}/giguet/{gp}.json')[0] if gp else {}, bool(gp)
        chs = collections.OrderedDict()
        for c, v, toks in work[bid]:
            o = []; pa = None
            for t in toks:
                k = ton(t[0]); cand = t[1]; hv = votes.get(k); al = t[3] if len(t) > 3 else None
                stats['mots'] += 1
                if al and (al == cand or strip(al[1])[:2] == strip(t[0])[:2] or (hv and hv[al] >= 3)): r = al
                elif al and not cand: r = al
                elif hv and hv.most_common(1)[0][1] >= 2 and (not cand or hv[cand] * 4 < hv.most_common(1)[0][1]): r = hv.most_common(1)[0][0]
                elif cand: r = cand
                elif ntl.get(k): s = ntl[k].most_common(1)[0][0]; r = (s, LEX[s]['g'])
                else: r = resolve(t[0])
                if r[0] is None and k in BYFORM: r = (BYFORM[k], LEX[BYFORM[k]]['g'])
                if r[0]: stats['lexique'] += 1
                if t[2]: stats['analyse'] += 1
                mo = fix(t[2], t[0], r[0], r[1], lambda: fm.get(k, collections.Counter()).most_common() + fms.get(strip(t[0]), collections.Counter()).most_common())
                if mo and mo[0] in 'NA' and pa and mo[6:8] != pa[6:8] and pa[6] != 'X' and pa[7] != '-':
                    acc = [m for m, _ in fm.get(k, collections.Counter()).most_common() if m[0] in 'NA' and m[6:8] == pa[6:8]]
                    if acc: mo = mo[:2] + acc[0][2:]; stats['accords corrigés'] += 1
                pa = mo if mo and mo[:2] == 'RA' and not re.search('[.,;·:]$', t[0]) else None
                o.append((t[0], lid(*r), mid(mo) if mo else -1))
            if bid == 'PRO':  # chapitres 30 et 31 : replacés sous leur numérotation courante
                n = int(v)
                if c == '24' and n > 22: c, v = ('24', '22b') if n == 23 else ('30', str(n - 23)) if n < 38 else ('24', str(n - 15)) if n < 50 else ('30', str(n - 35)) if n < 69 else ('31', str(n - 68))
                elif c == '29' and n > 27: c, v = '31', str(n - 18)
            chs.setdefault(c, []).append((v, o))
        if bid == 'SUS' and 13 in G: G = {1: G[13]}
        num = lambda x: int(re.match(r'\d+', x)[0]) if re.match(r'\d+', x) else 0
        for c in chs: chs[c].sort(key=lambda e: num(e[0]))
        order = sorted(chs, key=num); FR = {(c, v): x for c, d in G.items() for v, x in d.items() if v > 0}
        same = {c for c in order if [num(e[0]) for e in chs[c]] == sorted(v for (cc, v) in FR if cc == num(c))}
        livres.append((row, chs, order, FR, same))
        for c in same: paires.extend(([w[1] for w in e[1]], FR[num(c), num(e[0])]) for e in chs[c])
    log('lemmes choisis'); assoc = alignement.Assoc(paires); log('associations apprises'); jobs, dec = [], {}
    for row, chs, order, FR, same in livres:
        if not FR: continue
        grp = []
        for c in order + [None]:
            if c is not None and c not in same: grp.append(c); continue
            for g in ([grp] if grp else []) + ([[c]] if c else []):
                cs = {num(x) for x in g}
                if g[-1] == order[-1]: cs |= {cc for cc, _ in FR if cc > num(g[-1])}
                jobs.append(((row[0], tuple(g)), [((num(x), num(e[0])), [w[1] for w in e[1]]) for x in g for e in chs[x]], sorted(((k, t) for k, t in FR.items() if k[0] in cs), key=lambda e: e[0])))
            grp = []
    res = alignement.run(jobs, assoc); log('versets alignés'); J = {j[0]: j for j in jobs}; paires = []
    for row, chs, order, FR, same in livres:
        bid, sw, mi, lf, gp, name, ab, grp = row; fin = {c: [[v, o, [''], 0, ''] for v, o in chs[c]] for c in order}
        for key, al in res.items():
            if key[0] != bid: continue
            _, Gk, Fk = J[key]; flat = [e for c in key[1] for e in fin[c]]; pend = []
            for gi, fi in al:
                if not gi: pend += [Fk[x] for x in fi]; continue
                if len(gi) == 2 and fi and bid == 'PSA' and Gk[gi[0]][0][1] == 1 and re.search('ψαλμοσ|τελοσ|δαυειδ|ωδη|αλληλουια|ασαφ|κορε', strip(' '.join(w[0] for w in flat[gi[0]][1]))):
                    flat[gi[0]][4] = 't'; gi = gi[1:]  # titre du psaume, que Giguet ne numérote pas
                e = flat[gi[0]]
                if fi:
                    e[2] = [' '.join(Fk[x][1] for x in fi)]; refs = [Fk[x][0] for x in fi]
                    if refs[0] != Gk[gi[0]][0] or len(refs) > 1: e[4] = ('%d.%d' % refs[0] if refs[0][0] != Gk[gi[0]][0][0] else '%d' % refs[0][1]) + ('-%d' % refs[-1][1] if len(refs) > 1 else '')
                    paires.append((set(w[1] for x in gi for w in flat[x][1]), e[2][0])); stats['versets alignés'] += 1; stats['dont numéro différent'] += bool(e[4])
                    if len(gi) > 1: flat[gi[1]][4] = '^'
            for (c, v), t in pend:  # français sans équivalent dans l'édition grecque
                stats['français seul'] += 1; ref = '%d.%d' % (c, v)
                tgt = str(c) if str(c) in fin else key[1][-1]; L = fin[tgt]
                k = max([i for i, e in enumerate(L) if num(e[0]) <= v] or [-1]) + 1; L.insert(k, ['+', [], [t], 0, ref])
        for c in order:  # là où Giguet s'écarte du grec, on rend le grec et on garde sa phrase à côté
            for e in fin[c]:
                k = f'{bid} {c}.{e[0]}'
                if k in CORR: e[2] = [CORR.pop(k), e[2][0] if e[2] else '']
        emit(bid, name, ab, grp, 0, [(c, fin[c]) for c in order], ['Giguet'] if gp else [])
    for bid, tg, name, ab, grp in NT:
        A, B = usfm('fraLSG', bid), usfm('frajnd', bid); chs = {}
        for (c, v) in sorted(set(nt[tg]) | set(A)):
            ws, fl_ = nt[tg].get((c, v), ([], 0)); o = []
            for g, s, le, m in ws:
                s2, g2 = resolve(le) if s not in LEX else (s, LEX[s]['g'])
                if g2 in ALIAS: s2, g2 = resolve(g2)
                stats['mots NT'] += 1; o.append((g, lid(s2, g2), mid(m)))
            chs.setdefault(str(c), []).append((str(v), o, [A.get((c, v), ''), B.get((c, v), '')], fl_, ''))
            paires.append((set(w[1] for w in o), A.get((c, v), '')))
        emit(bid, name, ab, grp, 1, list(chs.items()), ['Segond', 'Darby'])
    log('livres écrits')
    if CORR: raise SystemExit('corrections sans verset : ' + ', '.join(CORR))
    # lexique
    fr = {}
    p = f'{HERE}/glossaire_fr.tsv'
    if os.path.exists(p):
        for l in open(p, encoding='utf-8'):
            if '\t' in l: a, b = l.rstrip('\n').split('\t', 1); fr[nfc(a)] = b
    lx, defs, ok, tot = [], {}, 0, 0
    for i, e in enumerate(LEMS):
        L = LEX.get(e['s']); n = sum(e['n']); tot += n; g = fr.get(e['g'], ''); ok += n if g else 0
        lx.append([e['g'], e['s'] or 0, g, ' / '.join(dict.fromkeys(L['en']))[:90] if L else '', *e['n'], L['m'] if L else ''])
        if L and L['d']: defs[i] = L['d']
    w = ecrire
    def delta(a): return [a[0]] + [y - x for x, y in zip(a, a[1:])] if a else []
    w('index', dict(livres=books, morph=MOR, versets=vno)); w('lexique', lx); os.makedirs(f'{OUT}/definitions', exist_ok=True)
    for k in range(24): w(f'definitions/{k}', {i: d for i, d in defs.items() if i % 24 == k})
    w('traductions', alignement.traductions(paires)); w('occurrences', [delta(occ[i]) for i in range(len(LEMS))])
    print(dict(stats), 'lemmes', len(LEMS), 'sens FR %.1f%%' % (100 * ok / tot))
    for r in report: print('%-34s %5d versets, %3d sans français' % r)
main()
