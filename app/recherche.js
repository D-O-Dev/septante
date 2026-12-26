/* Recherche instantanée : un index de tous les mots (français, grec, hébreu traduit) bâti une fois, puis interrogé à chaque frappe. */
'use strict';
const Cherche = (() => {
  const VIDES = new Set("le la les un une des de du d l et a à au aux en est que qui quoi qu ce cet cette ces se s sur dans par pour ne pas il elle ils elles on je tu nous vous me te m t n y ou où son sa ses mon ma mes ton ta tes leur leurs avec sont ai as avez avons ont comme mais plus parle parler verset versets passage passages bible dit dire quel quelle quels quelles quand comment pourquoi".split(' ').map(sansAccent));
  const DEC = /[a-z0-9]+|[α-ω]+/g, prop = s => sansAccent(s).replace(/ʼ|’/g, "'");
  let V = [], POST = new Map(), MOTS = null, pret = null, avance = 0; const N = () => V.length;
  const racine = m => m.length > 5 ? m.replace(/(issements?|issantes?|issants?|ations?|ements?|eraient|erions|eront|erait|erais|erai|eras|erez|aient|antes?|ants?|ions|iez|ait|ais|ees?|es|er|ez|ir|ent|s|x|e)$/, '') : m.replace(/[sx]$/, '');
  /* bâtit l'index par petits morceaux, pour que l'écran reste fluide */
  for (const n of ['scroll', 'pointermove', 'pointerdown', 'hashchange']) addEventListener(n, () => { prepare.bouge = performance.now(); }, { passive: true, capture: true });
  function prepare(progres = () => { }) {
    return pret ??= (async () => {
      const L = I.livres; let t = performance.now(); let fin = t + 6; const souffle = async () => {
        /* la recherche attend le résultat : on va vite. Sinon, on ne prend que le temps que l'affichage laisse libre, et rien pendant un défilement. */
        const presse = /chercher|etude|meditation/.test(location.hash); if (performance.now() < (presse ? t + 45 : fin)) return;
        if (presse || !window.requestIdleCallback) await new Promise(r => setTimeout(r)); else { while (performance.now() - prepare.bouge < 260) await new Promise(r => setTimeout(r, 120)); const d = await new Promise(r => requestIdleCallback(r, { timeout: 400 })); fin = performance.now() + Math.max(1.5, Math.min(7, d.timeRemaining() - 2)); }
        t = performance.now(); };
      for (let i = 0; i < L.length; i++) {
        const b = L[i], [liv, heb] = await Promise.all([livre(b.id), b.t || !I.heb?.includes(b.id) ? {} : charge('hebreu/' + b.id).catch(() => ({}))]);
        for (const [c, vs] of liv) { for (const e of vs) {
          const id = V.length, hb = heb[`${c}.${e[0]}`]?.[1] || '', vu = new Set(); V.push([b, c, e, hb]);
          for (const [k, tx] of [[0, e[4].join(' ')], [0, e[1]], [1, hb]]) for (const m of prop(tx).match(DEC) || []) { if (m.length < 2 || vu.has(m)) continue; vu.add(m); let p = POST.get(m); if (!p) POST.set(m, p = []); p.push(id * 2 + k); }
        } await souffle(); }
        avance = (i + 1) / L.length; progres(avance); await souffle();
      }
      MOTS = [...POST.keys()].sort(); return true;
    })().catch(e => { pret = null; V = []; POST = new Map(); throw e; });
  }
  function prefixe(p) { let a = 0, z = MOTS.length; while (a < z) { const k = (a + z) >> 1; MOTS[k] < p ? a = k + 1 : z = k; } const o = []; while (a < MOTS.length && MOTS[a].startsWith(p) && o.length < 400) o.push(MOTS[a++]); return o; }
  function ecart(a, b, max) { if (Math.abs(a.length - b.length) > max) return 9; let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; let m = i; for (let j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); m = Math.min(m, q[j]); } if (m > max) return 9; p = q; } return p[b.length]; }
  const proches = m => { const max = m.length > 7 ? 2 : 1, o = []; for (const x of MOTS) if (x[0] === m[0] && POST.get(x).length > 1) { const d = ecart(m, x, max); if (d <= max) o.push([d, -POST.get(x).length, x]); } return o.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 5).map(x => x[2]); };
  /* mots grecs : par le grec, la prononciation, le sens français, l'usage dans la traduction ou le numéro Strong */
  let LX;
  function motsGrecs(q, max = 8) {
    const cle = prop(q).trim(); if (cle.length < 2) return []; const grec = /[α-ω]/.test(cle), st = cle.match(/^g ?(\d+)$/), su = /[aeiouy]/;
    LX ??= LEX.map((l, i) => [prop(l[0]), sansAccent(translit(l[0])), prop(l[2] || '').split(/[^a-z']+/).filter(Boolean), (TRAD[i] || []).map(x => prop(x[0])), l[4] + l[5], i]);
    const o = [], r = racine(cle), sons = cle.replace(/ph/g, 'f').replace(/[ck]h?/g, 'k').replace(/th/g, 't').replace(/y/g, 'u');
    for (const x of LX) { let p = 0;
      if (st) p = LEX[x[5]][1] == st[1] ? 9 : 0; else if (grec) p = x[0] === cle ? 10 : x[0].startsWith(cle) ? 5 : 0;
      else if (cle.length > 2) p = x[1] === cle ? 10 : x[2][0] === cle ? 9 : x[2].includes(cle) ? 7 : x[3][0] === cle ? 6 : x[1].startsWith(cle) ? 5 : x[3].includes(cle) ? 4 : x[2].some(m => m.startsWith(r) && m.length < cle.length + 5) ? 3 : x[1].replace(/ph/g, 'f').replace(/[ck]h?/g, 'k').replace(/th/g, 't').replace(/y/g, 'u').startsWith(sons) ? 2 : 0;
      if (p && x[4]) o.push([p + Math.min(2.5, Math.log10(x[4] + 1) * .7), x[5]]); }
    return o.sort((a, b) => b[0] - a[0]).slice(0, max).map(x => x[1]);
  }
  /* « Jn 3.16 », « Ésaïe 61 1-3 », « psaume 22 » */
  function passage(q) { const m = q.trim().match(/^(.*?\d+)\s*[-–]\s*(\d+)$/), t = m ? m[1] : q.trim(); if (!/\d/.test(q) && q.trim().length < 4) return null; const r = lisRef(t) || lisRef(t.replace(/\s+(\d+)\s+(\d+)$/, ' $1.$2')); return r ? { r, fin: m && r.includes('.') ? m[2] : null } : null; }
  function versets(q, { t = '', groupe = '', livreId = '' } = {}) {
    const net = prop(q), phrase = [...net.matchAll(/["«]\s*([^"»]+?)\s*["»]/g)].map(m => m[1]), sans = [...net.matchAll(/(?:^|\s)-([a-zα-ω]{2,})/g)].map(m => m[1]);
    let M = net.replace(/(?:^|\s)-[a-zα-ω]{2,}/g, ' ').match(DEC) || []; const plein = M.filter(m => !VIDES.has(m) && (m.length > 1 || /[α-ω]/.test(m))); if (plein.length) M = plein; M = [...new Set(M)]; if (!M.length || (M.length === 1 && M[0].length < 2)) return { total: 0, L: [], termes: [] };
    const total = N(), score = new Float32Array(total), nb = new Uint8Array(total), hebr = new Uint8Array(total), termes = [];
    M.forEach((m, k) => {
      const f = new Map(); if (POST.has(m)) f.set(m, 1); const r = racine(m), exact = k < M.length - 1 || q.endsWith(' ');
      for (const x of prefixe(m)) if (!f.has(x)) f.set(x, x.length - m.length < 3 ? .8 : exact ? .45 : .6);
      if (r.length > 2 && r !== m) for (const x of prefixe(r)) if (!f.has(x) && x.length - r.length < 6 && racine(x) === r) f.set(x, .7);
      if (!f.size) for (const x of proches(m)) f.set(x, .4);
      const pts = new Map(); for (const [x, p] of f) { termes.push(x); for (const z of POST.get(x)) { const id = z >> 1, v = z & 1 ? p * .55 : p; if (!(pts.get(id) >= v)) pts.set(id, v); if (z & 1) hebr[id] |= 1; else hebr[id] |= 2; } }
      const idf = Math.log(1 + total / (pts.size + 1)); for (const [id, v] of pts) { score[id] += v * idf; nb[id]++; }
    });
    const R = [], P = []; const brut = (net.match(DEC) || []).length > 1, serre = s => (prop(s).match(DEC) || []).join(' ');
    for (let i = 0; i < total; i++) { if (!nb[i]) continue; const [b, c, e, hb] = V[i]; if (t !== '' && b.t !== +t || groupe && b.gr !== groupe || livreId && b.id !== livreId) continue;
      if (nb[i] < M.length && M.length > 1 && nb[i] < Math.max(1, Math.ceil(M.length * .5))) continue;
      if (phrase.length || sans.length) { const s = ' ' + serre(e[4].join(' ') + ' | ' + e[1] + ' | ' + hb) + ' '; if (!phrase.every(p => s.includes(serre(p))) || sans.some(x => s.includes(' ' + x))) continue; }
      (nb[i] === M.length ? R : P).push(i); }
    const cl = X => { if (brut) for (const i of X.length < 4000 ? X : []) { const e = V[i][2]; const s = serre(e[4].join(' ') + ' ' + e[1]); if (s.includes(serre(q))) score[i] += 60; } return X.sort((a, b) => score[b] - score[a] || a - b); };
    const proche = !R.length; const L = cl(proche ? P : R).slice(0, 3000);
    return { total: L.length, L: L.map(i => ({ v: V[i], h: hebr[i] === 1 })), termes: [...new Set(termes)], proche: proche && M.length > 1 };
  }
  /* met en lumière les mots trouvés, sans jamais toucher au texte affiché */
  function allume(tx, termes) { if (!termes?.length) return h(tx); const S = new Set(termes); return tx.split(/([^\p{L}\p{M}\d]+)/u).map(m => m && (prop(m).match(DEC) || []).some(x => S.has(x)) ? `<mark class="lum">${h(m)}</mark>` : h(m)).join(''); }
  prepare.bouge = 0;
  return { prepare, versets, motsGrecs, passage, allume, get pret() { return !!MOTS; }, get avance() { return avance; }, voc: () => MOTS || [], prop };
})();
