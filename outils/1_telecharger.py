#!/usr/bin/env python3
"""Télécharge les textes sources (libres). Usage : python3 1_telecharger.py DOSSIER_SOURCES"""
import sys, os, json, time, urllib.request, urllib.parse
D = sys.argv[1]
RAW = "https://raw.githubusercontent.com/"
UA = {"User-Agent": "bible-study-app/1.0"}
def get(url):
    for i in range(6):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
        except Exception as e: err = e; time.sleep(5 * (i + 1))
    raise SystemExit(f"échec {url}: {err}")
def save(url, path):
    path = os.path.join(D, path)
    if os.path.exists(path) and os.path.getsize(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    b = get(url); open(path, "wb").write(b); print(len(b), path, flush=True)
def ls(repo, p): return [f["name"] for f in json.loads(get(f"https://api.github.com/repos/{repo}/contents/{p}"))]
for f in ["00-Swete_versification.csv", "01-Swete_word_with_punctuations.csv"]:
    save(RAW + "eliranwong/LXX-Swete-1930/master/" + f, "swete/" + f)
save(RAW + "QuantForgeSoftware/lxx/main/data/books.tsv", "morph/books.tsv")
for f in ls("QuantForgeSoftware/lxx", "data/morph-morpheus"):
    save(RAW + "QuantForgeSoftware/lxx/main/data/morph-morpheus/" + f, "morph/" + f)
for f in ls("openscriptures/GreekResources", "LxxLemmas"):
    save(RAW + "openscriptures/GreekResources/master/LxxLemmas/" + f, "lemmas/" + f)
S = RAW + "STEPBible/STEPBible-Data/master/"
q = urllib.parse.quote
for n in ["Mat-Jhn", "Act-Rev"]:
    save(S + q(f"Translators Amalgamated OT+NT/TAGNT {n} - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt"), f"step/TAGNT-{n}.txt")
save(S + q("Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt"), "step/TBESG.txt")
for z in ["fraLSG", "frajnd"]: save(f"https://ebible.org/Scriptures/{z}_usfm.zip", f"ebible/{z}.zip")
api = "https://fr.wikisource.org/w/api.php?format=json&formatversion=2&"
base = "Traduction de la Septante et du Nouveau Testament/"
pages = json.loads(get(api + "action=query&list=allpages&aplimit=200&apprefix=" + q(base)))["query"]["allpages"]
for p in pages:
    n = p["title"][len(base):]
    if n.startswith("Te"): continue
    save(api + "action=parse&prop=text&redirects=1&page=" + q(p["title"]), f"giguet/{n}.json"); time.sleep(1)
for sub in ["greek", "greek-ext", "latin", "latin-ext"]:
    for st in ["normal", "italic"]:
        save(f"https://cdn.jsdelivr.net/npm/@fontsource/gentium-plus/files/gentium-plus-{sub}-400-{st}.woff2", f"fonts/gentium-{sub}-{st}.woff2")
print("TERMINÉ")
