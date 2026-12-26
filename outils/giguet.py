"""Extraction du texte de Giguet (Wikisource) : {chapitre: {verset: texte}}, notes."""
import re, json, html
ROM = dict(I=1, V=5, X=10, L=50, C=100, D=500)
def roman(s):
    n = 0
    for a, b in zip(s, s[1:] + "\0"):
        v = ROM[a]; n += -v if ROM.get(b, 0) > v else v
    return n
def clean(h):
    h = re.sub(r'<sup[^>]*class="[^"]*reference.*?</sup>', '', h, flags=re.S)
    h = re.sub(r'<br\s*/?>', ' ', h)
    h = html.unescape(re.sub(r'<[^>]+>', '', h))
    return re.sub(r'\s+', ' ', h.replace('\xa0', ' ')).strip()
def parse(path):
    t = json.load(open(path))['parse']['text']
    t = re.sub(r'<style.*?</style>', '', t, flags=re.S)
    t = re.split(r'<div[^>]*class="[^"]*(?:mw-references|reflist)|<ol class="references"', t)[0]
    ch, v, out, extra = 0, 0, {}, []
    heads = {roman(r) for r in re.findall(r'(?:CHAPITRE|PSAUME)\s+([IVXLCD]+)\b', re.sub(r'<[^>]+>', '', t).upper())}
    for m in re.finditer(r'<h(\d)[^>]*>(.*?)</h\1>|<(p|dd|div class="poem"[^>]*)>(.*?)(?=</p>|</dd>|<p>|<dd>|<h\d)', t, flags=re.S):
        if m[1]:
            h = clean(m[2]).upper()
            r = re.search(r'(?:CHAPITRE|PSAUME)\s+([IVXLCD]+)\b', h)
            if 'UNIQUE' in h or 'PREMIER' in h: ch, v = 1, 0
            elif r: ch, v = roman(r[1]), 0
            else: extra.append(h); 
            if r or 'UNIQUE' in h or 'PREMIER' in h: out.setdefault(ch, {})
            continue
        x = clean(m[4])
        if not x: continue
        n = re.match(r'(\d+)\s*[.,]?\s+(?=\D)', x) or re.match(r'(\d+)\s*\.\s*', x)
        if ch == 0: extra.append(x[:80]); continue
        if n: v = int(n[1]); x = x[n.end():]
        if n and v == 1 and 1 in out.get(ch, {}) and max(out[ch]) > 3 and ch + 1 not in heads:
            ch += 1  # titre de chapitre manquant dans la transcription
        c = out.setdefault(ch, {})
        c[v] = (c[v] + ' ' + x) if v in c else x
    return out, extra
