/* Septante : lire, chercher, étudier, méditer. Aucun compte, aucun serveur : tout reste sur l'appareil. */
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const vue = $('#vue'), barre = $('#barre'), fiche = $('#fiche'), boite = $('#boite'), racineH = document.documentElement;
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { g: 'M15 5l-7 7 7 7', d: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18', son: 'M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', reg: 'M12 3l7.800 4.500v9L12 21l-7.800-4.500v-9zM12 9l2.600 1.500v3L12 15l-2.600-1.500v-3z', plus: 'M12 5v14M5 12h14', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4', stop: 'M7 7h10v10H7z', sup: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', part: 'M12 15V3M8 7l4-4 4 4M5 13v7h14v-7',
  accueil: 'M12 7l5 5-5 5-5-5zM12 2v5M12 17v5M2 12h5M17 12h5', lire: 'M12 6c-2.500-1.600-5.500-2-9-2v14c3.500 0 6.500.4 9 2 2.500-1.600 5.500-2 9-2V4c-3.500 0-6.500.4-9 2zM12 6v14', chercher: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.300 15.300L21 21', etudier: 'M3 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 12h4l3-7h3M11 12l3 7h3', mediter: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2.500 1.500-4 2.500-5.500.5 1.500 1.500 2 2 2C11 8 10.500 5.500 12 3z', carnet: 'M7 3h10v18l-5-4-5 4z', traditions: 'M3 6h5l4 6h9M3 18h5l4-6M18 9l3 3-3 3', onde: 'M2 12h3l2-5 3 10 3-13 3 13 2-5h4', soleil: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', donnees: 'M4 6c0-4 16-4 16 0s-16 4-16 0zM4 6v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v6M12 7.500v.1' };
const nb = n => n.toLocaleString('fr-FR');

/* ---------- Données ---------- */
const DON = {}, ATT = {};
function D(n, o) { DON[n] = o; }
function charge(n) {
  if (DON[n]) return Promise.resolve(DON[n]);
  return ATT[n] ??= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = `data/${n}.js`; s.onload = () => { s.remove(); ok(DON[n]); };
    s.onerror = () => { s.remove(); delete ATT[n]; ko(new Error('Texte introuvable : ' + n)); };
    document.head.append(s);
  });
}
let I, LEX, LIV = {};
const livre = id => charge('livres/' + id);
const chapitre = async (id, c) => (await livre(id)).find(x => x[0] === String(c))?.[1] ?? [];
const okRef = r => /^[0-9A-Z]{3} \d+\.[\w+]+$/.test(r) && !!LIV[r.slice(0, 3)];
const court = b => ({ PSA: 'Psaume', PSS: 'Psaume de Salomon', ODA: 'Ode' })[b.id] || b.nom.replace(/ \(.*/, '');
const nomRef = r => { const [b, x] = r.split(' '); return `${court(LIV[b])} ${x.replace('.', ', ')}`; };
const lienRef = r => { const [b, x] = r.split(' '), [c, v] = x.split('.'); return `#/lire/${b}/${c}/${encodeURIComponent(v ?? '')}`; };
async function verset(r) { const [b, x] = r.split(' '), [c, n] = x.split('.'); return (await chapitre(b, c)).find(e => e[0] === n); }
const frDe = (e, b) => LIV[b].t && S.pref.ver === 'darby' ? e[4][1] || e[4][0] : e[4][0];
const lemmeId = g => (lemmeId.t ??= new Map(LEX.map((l, i) => [l[0].normalize('NFC'), i]).reverse())).get(g.normalize('NFC'));

/* ---------- Ce qui est gardé sur l'appareil ---------- */
const PREF = { mode: 'par', theme: 'sombre', taille: 20, inter: 1.7, larg: 'normale', police: 'gentium', ver: 'segond', pierre: 'auto', mvt: 'plein', relief: true, fils: true, braises: true, eclats: true, vivant: true, son: false, vib: true, num: true, marques: true, compare: false, debit: .95, voix: '', portee: '', eveil: false };
const VIDE = { v: 4, pos: ['JHN', '1'], pref: PREF, sur: {}, notes: {}, fav: {}, medit: [], etudes: [], journal: [], plans: {}, recents: [] };
let S = structuredClone(VIDE);
try { const x = JSON.parse(localStorage.getItem('septante') || '{}'); if (!x.v && x.pref) { x.vieux = true; if (x.pref.theme === 'auto') x.pref.theme = 'sombre'; if (x.pref.taille < 20) x.pref.taille = 20; } /* le design des fils est pensé pour la nuit : on y passe une fois, le réglage reste libre ensuite */ if ((x.v || 0) < 4 && x.pref) x.pref.theme = 'sombre'; S = { ...S, ...x, v: 4, pref: { ...PREF, ...x.pref } }; } catch { }
function garde() { try { localStorage.setItem('septante', JSON.stringify(S)); return true; } catch { avis("L'appareil refuse d'enregistrer : espace plein ou navigation privée."); return false; } }
/* les anciennes méditations guidées deviennent des méditations libres, rien n'est perdu */
function reprise() { if (!S.vieux) return; const T = ['Lire', 'Observer', 'Méditer', 'Prier', 'Vivre']; for (const j of S.journal || []) if (okRef(j.ref) && !S.medit.some(m => m.id === j.d)) S.medit.push({ id: j.d, type: 'Méditation', titre: nomRef(j.ref), texte: j.t.map((t, i) => t && `${T[i]} : ${t}`).filter(Boolean).join('\n\n'), refs: [j.ref], voix: [], d: j.d, m: j.d }); delete S.vieux; delete S.brouillon; garde(); }
/* mémos vocaux : base locale du navigateur */
const VOIX = { bd: () => VOIX.p ??= new Promise((ok, ko) => { const r = indexedDB.open('septante', 1); r.onupgradeneeded = () => r.result.createObjectStore('voix'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }), fait: async (mode, f) => { const b = await VOIX.bd(); return new Promise((ok, ko) => { const t = b.transaction('voix', mode), r = f(t.objectStore('voix')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => ko(t.error); }); }, met: (k, v) => VOIX.fait('readwrite', s => s.put(v, k)), lit: k => VOIX.fait('readonly', s => s.get(k)), ote: k => VOIX.fait('readwrite', s => s.delete(k)) };

/* ---------- Habillage et mouvement ---------- */
const sombreAuto = matchMedia('(prefers-color-scheme:dark)'), calme = matchMedia('(prefers-reduced-motion:reduce)');
let pierreIci = 'diamant';
const teinte = n => { const p = styleDe(n); return Object.keys(p).map(k => `--${k}:${p[k]}`).join(';'); };
const bouge = () => S.pref.mvt !== 'aucun' && !(calme.matches && S.pref.mvt === 'plein' && !S.pref.force);
function pose(n) {
pierreIci = n; if (S.pref.pierre !== 'auto' && PIERRES[S.pref.pierre]) n = S.pref.pierre; const p = styleDe(n);
  for (const k in p) racineH.style.setProperty('--' + k, p[k]); racineH.dataset.taille = PIERRES[n].t; Flux.poseNom(n); $('meta[name=theme-color]').content = racineH.dataset.theme === 'sepia' ? '#f8efda' : 'jour' in racineH.dataset ? '#f7f8fa' : p.c;
}
function habille() {
  const P = S.pref, t = P.theme === 'auto' ? (sombreAuto.matches ? 'sombre' : 'clair') : P.theme, st = racineH.style; racineH.dataset.theme = t; t === 'sombre' ? delete racineH.dataset.jour : racineH.dataset.jour = '';
  st.setProperty('--lect', P.taille + 'px'); st.setProperty('--inter', P.inter); st.setProperty('--larg', { etroite: '620px', normale: '760px', large: '1000px' }[P.larg]); st.setProperty('--texte', P.police === 'gentium' ? 'Gentium,"Noto Serif",serif' : P.police === 'manjari' ? 'Manjari,Gentium,sans-serif' : 'system-ui,Gentium,sans-serif');
  racineH.classList.toggle('anim', bouge()); racineH.classList.toggle('vivant', P.vivant); racineH.classList.toggle('sansnum', !P.num);
  const m = bouge() ? (P.mvt === 'doux' ? .45 : 1) : 0; Object.assign(Flux.etat, { papier: t === 'sepia' ? [.973, .937, .855] : [.97, .972, .98], jour: t !== 'sombre', mvt: m, braises: P.braises ? 1 : 0 }); Relief.regle(P.relief ? m : 0); pose(pierreIci); Fils.regle(P.fils, bouge()); Flux.reveil();
}
sombreAuto.addEventListener('change', habille); calme.addEventListener('change', habille);
/* étincelles : des traits de lumière quittent le point touché et suivent les angles de la pierre */
const Eclats = (() => {
  const c = $('#eclats'), x = c.getContext('2d'); let L = [], tourne = false;
  const pas = s => { x.clearRect(0, 0, c.width, c.height); L = L.filter(p => (p.v -= s * p.k) > 0); x.lineCap = 'round'; for (const p of L) { p.px = p.x; p.py = p.y; if ((p.t -= s) < 0) { p.t = .05 + Math.random() * .16; p.a += (Math.random() < .5 ? -1 : 1) * Math.PI / 4; } const v = p.f * p.v; p.x += Math.cos(p.a) * v * s; p.y += Math.sin(p.a) * v * s; p.q.push([p.x, p.y]); if (p.q.length > 9) p.q.shift(); x.strokeStyle = p.c; x.lineWidth = p.l; x.globalAlpha = Math.min(1, p.v * 1.6); x.beginPath(); p.q.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); x.fillStyle = p.b; x.beginPath(); x.arc(p.x, p.y, p.l * 1.15, 0, 7); x.fill(); } if (!L.length) { x.clearRect(0, 0, c.width, c.height); return tourne = false; } };
  return (X, Y, n = 12, f = 1) => { if (!bouge() || !S.pref.eclats) return; if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; } const p = PIERRES[S.pref.pierre !== 'auto' ? S.pref.pierre : pierreIci], C = [p.a, p.d, p.a, p.b]; for (let i = 0; i < n && L.length < 90; i++) L.push({ x: X, y: Y, q: [[X, Y]], a: (i + Math.random() * .5) / n * 6.28, f: (170 + Math.random() * 380) * f, t: .06 + Math.random() * .12, v: 1, k: 1.5 + Math.random(), l: .9 + Math.random() * 1.3, c: C[i % 4], b: p.b }); if (!tourne) { tourne = true; Coeur(pas); } };
})();
let AC; function tinte(f = 660, force = .05) { if (!S.pref.son) return; try { AC ??= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); for (const [k, g0] of [[1, 1], [2.76, .35], [5.4, .14]]) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.frequency.value = f * k; g.gain.setValueAtTime(force * g0, t); g.gain.exponentialRampToValueAtTime(.0001, t + .9 / k + .1); o.connect(g).connect(AC.destination); o.start(); o.stop(t + 1.1); } } catch { } }
document.addEventListener('pointerdown', e => {
  Flux.onde(e.clientX, e.clientY); const b = e.target.closest('button,a,summary,.m,.btn,.noyau'); if (!b) return; Eclats(e.clientX, e.clientY, b.matches('.btn.fort,.salle,.pan,.noyau') ? 16 : 8, b.matches('.noyau') ? 1.7 : 1); if (b.matches('.noyau')) Flux.elan(1.6); if (S.pref.vib) navigator.vibrate?.(7); tinte(420 + Object.keys(PIERRES).indexOf(pierreIci) * 46);
}, { passive: true });
function curseurs(r) { r ??= document; r.querySelectorAll('.choix').forEach(c => { let k = c.querySelector('.curs'); if (!k) { k = document.createElement('span'); k.className = 'curs'; c.prepend(k); } const b = c.querySelector('[aria-pressed=true]'); k.style.width = b ? b.offsetWidth + 'px' : 0; if (b) { k.style.transform = `translateX(${b.offsetLeft}px)`; if (c.scrollWidth > c.clientWidth) c.scrollLeft = b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2; } }); }
addEventListener('resize', () => curseurs());
const jeton = (icone, t = 50, st = '') => `<span class="jeton" style="--t:${t}px;${st}" aria-hidden="true">${ic(IC[icone] || icone)}</span>`, noyau = (n, icone, t = 170) => noyauHTML(n, ic(IC[icone]), t);
const finit = (r = vue) => { curseurs(r); Fils.pose(r); Relief.observe(r); if (r === vue) Flux.foyer(vue.querySelector('.noyau')); };
const oeil = new IntersectionObserver(L => { let k = 0; for (const x of L) if (x.isIntersecting) { x.target.style.animationDelay = Math.min(k++, 9) * 60 + 'ms'; x.target.classList.add('vu'); oeil.unobserve(x.target); } }, { rootMargin: '0px 0px -4% 0px' });
let tIci = 0, tV = null, VI = []; const versetsIci = () => { const t = $('.texte'); if (t !== tV) { tV = t; VI = $$('.v'); } return VI; }; function suitLecture() { if (tIci) return; tIci = requestAnimationFrame(() => { tIci = 0; const p = $('.prog'); if (!p) return; const H = racineH.scrollHeight - innerHeight; p.style.transform = `scaleX(${H > 0 ? scrollY / H : 1})`; if (!S.pref.vivant) return; const y = innerHeight * (scrollY < 90 ? .1 : scrollY > H - 60 ? .85 : .4); const V = versetsIci(); let m, lo = 0, hi = V.length - 1; while (lo < hi) { const k = (lo + hi) >> 1; V[k].getBoundingClientRect().bottom < y ? lo = k + 1 : hi = k; } m = V[lo]; const a = $('.v.ici'); if (a !== m) { a?.classList.remove('ici'); m?.classList.add('ici'); const f = $('.fil-l'), np = $('.nappe'); if (np && m) np.style.transform = `translateY(${m.offsetTop + Math.min(m.offsetHeight, 300) / 2}px)`; if (f && m) f.style.transform = `scaleY(${Math.min(1, Math.max(0, m.offsetTop - 24) / Math.max(1, f.offsetHeight))})`; } }); }
addEventListener('scroll', suitLecture, { passive: true });

let tAvis; function avis(t) { const a = $('#avis'); a.textContent = t; a.classList.add('oui'); clearTimeout(tAvis); tAvis = setTimeout(() => a.classList.remove('oui'), 2600); }
const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
function ouvre(html) { boite.innerHTML = html; if (!boite.open) boite.showModal(); boite.scrollTop = 0; finit(boite); }
boite.addEventListener('click', e => { if (e.target === boite) boite.close(); });
const fermer = `<button class="rond" data-a="ferme" aria-label="Fermer">${ic(IC.x)}</button>`, enTete = t => `<div class="fiche-t"><h2 style="margin:8px 0 6px">${t}</h2>${fermer}</div>`;
const tete = (t = '', sup = '', retour = '') => { barre.innerHTML = `${retour ? `<a class="rond" href="${retour}" aria-label="Retour" style="color:inherit">${ic(IC.g)}</a>` : ''}<div class="lieu">${t}</div>${sup}<a class="rond" href="#/reglages" aria-label="Réglages" style="color:inherit">${ic(IC.reg)}</a>`; };
const heros = (n, icone, t, p = '') => `<div class="heros">${noyau(n, icone)}<div><h1>${t}</h1>${p ? `<p class="doux">${p}</p>` : ''}</div></div>`;
/* « 12 secondes après la dernière lettre » : enregistrement continu */
const tarde = (f, ms) => { let t; const g = (...a) => { clearTimeout(t); t = setTimeout(() => { t = 0; f(...a); }, ms); }; g.vite = () => { if (t) { clearTimeout(t); t = 0; f(); } }; return g; };

/* ---------- Références tapées : « Jn 3.16 », « Psaume 22 » ---------- */
let NOMS;
function lisRef(q) {
  const m = sansAccent(q.trim()).match(/^([1-4]?\s*[a-z][a-z .]*?)\.?\s*(\d+)?(?:\s*[.,:v]\s*(\d+))?$/); if (!m) return null;
  if (!NOMS) {
    NOMS = [];
    for (const b of I.livres) for (const x of [b.ab, b.id, ...b.nom.replace(')', '').split(' (')]) NOMS.push([sansAccent(x).replace(/\s/g, ''), b.id]);
    const plus = { ESAIE: 'ISA', ISAIE: 'ISA', PS: 'PSA', JN: 'JHN', LC: 'LUK', MT: 'MAT', MC: 'MRK', HEBREUX: 'HEB', ROMAINS: 'ROM', APOCALYPSE: 'REV', ESA: 'ISA', ESAIE: 'ISA', QOHELET: 'ECC', GENESE: 'GEN', APOC: 'REV', PSAUME: 'PSA', PROVERBE: 'PRO', SIRACIDE: 'SIR', ECCLESIASTIQUE: 'SIR', '1SAMUEL': '1SA', '2SAMUEL': '2SA', '1ROIS': '1KI', '2ROIS': '2KI', '1CHRONIQUES': '1CH', '2CHRONIQUES': '2CH', TOBIT: 'TOB', MATT: 'MAT', ACTES: 'ACT', SAGESSE: 'WIS', JOSUE: 'JOS' };
    for (const k in plus) NOMS.unshift([k.toLowerCase(), plus[k]]);
  }
  const n = m[1].replace(/[\s.]/g, ''), f = NOMS.find(x => x[0] === n) || (n.length > 2 && NOMS.find(x => x[0].startsWith(n)));
  if (!f) return null; const b = LIV[f[1]], c = m[2] || b.ch[0];
  return b.ch.includes(c) ? `${b.id} ${c}${m[3] ? '.' + m[3] : ''}` : null;
}

/* ---------- Accueil ---------- */
const SALLES = [['lire', 'saphir', 'Lire', 'Grec et français'], ['chercher', 'peridot', 'Chercher', 'Mot, phrase, référence'], ['etudier', 'emeraude', 'Étudier', 'Vos propres études'], ['mediter', 'amethyste', 'Méditer', 'Écrire, dire, prier'], ['traditions', 'sardonyx', 'Deux traditions', 'Septante et hébreu'], ['carnet', 'topaze', 'Carnet', 'Notes et versets gardés']];
function vAccueil() {
  pose('diamant'); barre.innerHTML = `<div class="lieu"></div><a class="rond" href="#/reglages" aria-label="Réglages" style="color:inherit">${ic(IC.reg)}</a>`;
  const [b, c] = S.pos, m = [...S.medit].sort((x, y) => y.m - x.m)[0], gr = PIERRE_GROUPE[LIV[b].gr];
  const sl = ([v, p, t, x]) => `<a class="salle pi" style="${teinte(p)}" href="#/${v}">${jeton(v, 52)}<b>${t}</b><span class="doux">${x}</span></a>`; vue.className = 'ample';
  vue.innerHTML = `<div class="reseau" data-fils="etoile"><section class="accueil">${noyau('diamant', 'accueil', 300)}<h1>Septante</h1><p class="doux">La Bible grecque et le Nouveau Testament</p><form id="fa"><input type="search" id="qa" autocomplete="off" enterkeyhint="search" placeholder="Chercher dans toute la Bible" aria-label="Chercher dans toute la Bible"></form>
  <a class="pan pi" style="${teinte(gr)}" href="#/lire/${b}/${c}"><div class="ligne">${jeton('lire', 56)}<div><span class="doux">Reprendre la lecture</span><div style="font-size:1.6rem;line-height:1.15">${h(court(LIV[b]))} ${c}</div></div></div></a></section>
  <div class="salles"><div class="cote g">${SALLES.slice(0, 3).map(sl).join('')}</div><div class="cote d">${SALLES.slice(3).map(sl).join('')}</div></div></div>
  ${m ? `<a class="pan pi" style="${teinte('amethyste')}" href="#/meditation/${m.id}"><span class="doux">Votre dernière méditation, ${dateFr(m.m)}</span><div style="font-size:1.35rem">${h(m.titre || 'Sans titre')}</div><span class="txt">${h(m.texte.slice(0, 150))}${m.texte.length > 150 ? '…' : ''}</span></a>` : ''}`;
  const va = () => { const q = $('#qa').value; if (q.trim()) location.hash = '#/chercher/' + encodeURIComponent(q); }; $('#fa').onsubmit = e => { e.preventDefault(); va(); }; $('#qa').oninput = va;
}

/* ---------- Lecture ---------- */
let TRAD = {}, HEB = {}; const trad = i => TRAD[i]?.[0]?.[0];
const mots = (e, cl) => { const g = e[1] ? e[1].split(' ') : [], M = Array.isArray(e[6]) ? new Set(e[6]) : null; return g.map((w, i) => `<span class="m${cl ? ' ' + cl(e[2][i]) : ''}${M?.has(i) && S.pref.marques ? ' maj' : ''}" tabindex="0" role="button" data-l="${e[2][i]}" data-m="${e[3][i]}">${h(w)}</span>`).join(' '); };
/* passages où les deux traditions divergent, et citations, par verset */
const LIENS = {}; const lie = (r, x) => (LIENS[r] ??= []).push(x);
ECARTS.forEach((e, i) => { lie(e[0], { e: i }); if (e[1]) lie(e[1], { e: i, nt: 1 }); }); CITATIONS.forEach(c => { if (!ECARTS.some(e => e[0] === c[1] && e[1] === c[0])) { lie(c[1], { c }); lie(c[0], { c, nt: 1 }); } });
function signes(r, e, b) {
  const L = LIENS[r] || [], o = [], s = t => o.push(`<button class="sig" data-a="traditions" data-r="${h(r)}">${t}</button>`);
  if (L.some(x => 'e' in x)) s('Deux traditions'); else if (L.length) s(L[0].nt ? `Cite ${h(nomRef(L[0].c[1]))}` : `Cité en ${h(nomRef(L[0].c[0]))}`);
  if (!b.t && e[4].length > 1) s(e[4][1] ? "Rendu d'après le grec" : 'Traduit du grec pour cette application'); return S.pref.marques && o.length ? `<div>${o.join('')}</div>` : '';
}
function htmlVerset(e, b, c, mode) {
  const r = `${b.id} ${c}.${e[0]}`, nt = b.t === 1, code = e[5] || '', o = [];
  const gr = e[1] && mode !== 'fr' && mode !== 'cmp' ? (mode === 'mot'
    ? `<div class="inter" lang="grc">${e[1].split(' ').map((w, i) => { const l = LEX[e[2][i]]; return `<span class="m" tabindex="0" role="button" data-l="${e[2][i]}" data-m="${e[3][i]}">${h(w)}<small>${h(translit(w))}</small><b lang="fr">${h((l[2] || trad(e[2][i]) || (l[0][0] !== l[0][0].toLowerCase() ? l[0] : '·')).split(/ ?[;:(,]/)[0])}</b></span>`; }).join('')}</div>`
    : `<p class="gr" lang="grc">${mots(e)}</p>`) : '';
  if (mode !== 'gr') {
    const tx = nt ? { segond: [[0, '']], darby: [[1, '']], deux: [[0, 'Segond'], [1, 'Darby']] }[S.pref.ver] : [[0, mode === 'cmp' ? 'Septante' : '']];
    for (const [k, n] of tx) if (e[4][k]) { const s = S.sur[r]; o.push(`<p class="fr">${n ? `<span class="ver">${n}</span>` : ''}${s ? `<mark data-c="${s}">${h(e[4][k])}</mark>` : h(e[4][k])}</p>`); }
    if (!o.length && b.fr.length) o.push(`<p class="abs">${code === '^' ? 'Traduit avec le verset précédent.' : code === 't' ? 'Titre du psaume.' : 'Verset absent de la traduction de Giguet.'}</p>`);
  }
  const hb = HEB[`${c}.${e[0]}`], cmp = mode === 'cmp' || S.pref.compare && !nt ? hb ? `<p class="heb"><span class="ver">Hébreu${hb[0] !== c + '.' + e[0] ? ' ' + h(hb[0].replace('.', ', ')) : ''}</span>${h(hb[1])}</p>` : mode === 'cmp' ? '<p class="abs">Pas de verset correspondant dans l’hébreu.</p>' : '' : '';
  const fl = e[6] === 1 && S.pref.marques ? '<p class="abs">Verset absent des plus anciens manuscrits, conservé par la tradition postérieure.</p>' : Array.isArray(e[6]) && S.pref.marques && gr ? '<p class="abs">Mots soulignés en pointillé : texte traditionnel, absents des plus anciens manuscrits.</p>' : '';
  const no = S.notes[r] ? `<div class="note-v">${h(S.notes[r].t)}</div>` : '', fr = o.join(''), sg = signes(r, e, b);
  return `<div class="v${gr && fr ? '' : ' seul'}" id="v${h(e[0])}" data-r="${h(r)}"><button class="n" data-a="verset" aria-label="Verset ${h(e[0])}, actions">${h(e[0])}${S.fav[r] ? '★' : ''}</button>${mode === 'cmp' ? `<div class="duo"><div>${fr}</div><div>${cmp}</div></div><div>${sg}${no}</div>` : `<div>${gr}</div><div>${fr}${cmp}${fl}${sg}${no}</div>`}</div>`;
}
let sens = '';
async function vLire(id, c, v) {
  if (!LIV[id]) [id, c] = S.pos;
  const b = LIV[id]; if (!b.ch.includes(String(c))) c = b.ch[0]; c = String(c);
  let mode = S.pref.mode; const aHeb = I.heb?.includes(id); if (!b.fr.length && mode !== 'mot' || mode === 'cmp' && !aHeb) mode = b.fr.length ? 'par' : 'gr';
  S.pos = [id, c]; garde(); const pn = PIERRE_GROUPE[b.gr]; pose(pn);
  const i = I.livres.indexOf(b), k = b.ch.indexOf(c);
  const av = k ? [id, b.ch[k - 1]] : i ? [I.livres[i - 1].id, I.livres[i - 1].ch.at(-1)] : null, ap = k < b.ch.length - 1 ? [id, b.ch[k + 1]] : I.livres[i + 1] ? [I.livres[i + 1].id, I.livres[i + 1].ch[0]] : null;
  barre.innerHTML = `<button class="lieu" data-a="livres" aria-label="Choisir un livre et un chapitre">${h(court(b))} ${c} ▾</button>
    ${'speechSynthesis' in window && b.fr.length ? `<button class="rond" data-a="ecouter" aria-label="Écouter le chapitre">${ic(IC.son)}</button>` : ''}
    <a class="rond" href="#/reglages" aria-label="Réglages" style="color:inherit">${ic(IC.reg)}</a>`;
  const [vs] = await Promise.all([chapitre(id, c), mode === 'mot' ? charge('traductions').then(t => TRAD = t) : 0, aHeb && (mode === 'cmp' || S.pref.compare) ? charge('hebreu/' + id).then(x => HEB = x) : HEB = {}]);
  const heb = id === 'PSA' ? psaumeHebreu(c) : '', sous = heb && heb !== c ? `Psaume ${heb} dans les Bibles traduites de l'hébreu` : b.nom.includes('(') ? h(b.nom.match(/\((.*)\)/)[1]) : b.t ? 'Nouveau Testament' : 'Ancien Testament, Septante';
  const aide = !b.fr.length ? `<p class="pan">Giguet n'a pas traduit ce livre : seul le grec est disponible. Touchez un mot pour l'expliquer.</p>` : id === 'JER' && +c > 25 ? `<p class="doux petit">À partir du chapitre 25, la Septante range les chapitres de Jérémie autrement que l'hébreu.</p>` : mode === 'cmp' ? '<p class="doux petit">Septante : Giguet, d’après le grec. Hébreu : Louis Segond 1910.</p>' : '';
  vue.className = 'large mode-' + mode;
  vue.innerHTML = `<div class="titre">${noyau(pn, 'lire')}<div><h1>${h(court(b))} ${c}</h1><p class="doux">${sous}</p></div></div>
    <div class="choix" role="group" aria-label="Affichage">${[['fr', 'Français', b.fr.length], ['par', 'Parallèle', b.fr.length], ['mot', 'Mot à mot', 1], ['gr', 'Grec', 1], ...(b.t ? [] : [['cmp', 'Face à l’hébreu', aHeb]])].map(([m, t, ok]) => `<button data-a="mode" data-x="${m}" aria-pressed="${m === mode}" ${ok ? '' : 'disabled'}>${t}</button>`).join('')}</div>${aide}
    <div class="texte" style="margin-top:14px"><i class="nappe"></i><i class="fil-v"></i><i class="fil-l"></i>${vs.map(e => htmlVerset(e, b, c, mode)).join('')}</div>
    <div class="pied">${av ? `<a class="btn" data-sens="gauche" href="#/lire/${av.join('/')}">${ic(IC.g)} ${LIV[av[0]].ab} ${av[1]}</a>` : '<span></span>'}${ap ? `<a class="btn" data-sens="droite" href="#/lire/${ap.join('/')}">${LIV[ap[0]].ab} ${ap[1]} ${ic(IC.d)}</a>` : ''}</div><div class="prog"></div>`;
  if (v) { const el = document.getElementById('v' + v); if (el) { $$('.v').forEach(x => x.classList.add('vu')); el.classList.add('cible'); el.scrollIntoView({ block: 'center' }); setTimeout(() => { const r = el.getBoundingClientRect(); Eclats(r.left + 24, r.top + 24, 34, 1.4); Flux.onde(r.left + r.width / 2, r.top); }, 350); suitLecture(); return; } }
  $$('.v').forEach(x => oeil.observe(x)); if (!relit) scrollTo(0, 0); suitLecture(); veille();
}
let verrou; async function veille() { try { if (S.pref.eveil && vue.classList.contains('large')) verrou ??= await navigator.wakeLock?.request('screen'); else { await verrou?.release(); verrou = null; } if (verrou) verrou.onrelease = () => verrou = null; } catch { } }
function choixLivre(id) {
  if (id) { const b = LIV[id]; return ouvre(`<div class="pi" style="${teinte(PIERRE_GROUPE[b.gr])}">${enTete(h(b.nom))}<p><button class="lien" data-a="livres" style="min-height:44px">Tous les livres</button></p><div class="chap">${b.ch.map(c => `<a class="btn" href="#/lire/${id}/${c}">${c}</a>`).join('')}</div></div>`); }
  let g = '', o = ''; for (const b of I.livres) { if (b.gr !== g) { o += (g ? '</div></section>' : '') + `<section class="pi" style="${teinte(PIERRE_GROUPE[b.gr])}"><h3 style="display:flex;align-items:center;gap:10px;font-size:1.3rem;font-weight:400">${jeton('lire', 40)}${b.gr}</h3><div class="grille">`; g = b.gr; } o += `<button class="btn" data-a="livre" data-x="${b.id}">${h(b.nom)}</button>`; }
  ouvre(enTete('Choisir un livre') + o + '</div></section>');
}

/* ---------- Un verset : actions et traditions ---------- */
async function menuVerset(r) {
  const e = await verset(r), b = LIV[r.split(' ')[0]], n = S.notes[r]?.t ?? '';
  ouvre(`${enTete(h(nomRef(r)))}${b.t ? `<p class="txt"><span class="ver">Segond</span>${h(e[4][0])}</p><p class="txt"><span class="ver">Darby</span>${h(e[4][1])}</p>` : `<p class="txt">${h(e[4][0])}</p>`}
  <div class="rang">${[['sj', 'or'], ['sv', 'émeraude'], ['sb', 'saphir'], ['sr', 'rubis']].map(([c, t]) => `<button class="coul" style="background:var(--${c})" data-a="surligne" data-r="${h(r)}" data-x="${c}" aria-label="Surligner, ${t}"></button>`).join('')}${S.sur[r] ? `<button class="puce" data-a="surligne" data-r="${h(r)}" data-x="">Effacer la couleur</button>` : ''}</div>
  <label for="note"><b>Ma note</b></label><textarea id="note" placeholder="Écrivez ici">${h(n)}</textarea>
  <div class="rang"><button class="btn fort" data-a="note" data-r="${h(r)}">Garder la note</button><button class="btn" data-a="nouvelle-medit" data-r="${h(r)}">Méditer</button><button class="btn" data-a="vers-etude" data-r="${h(r)}">Mettre dans une étude</button><button class="btn" data-a="favori" data-r="${h(r)}">${S.fav[r] ? 'Retirer des favoris' : 'Favori'}</button><button class="btn" data-a="copier" data-r="${h(r)}">Copier</button>${b.t && !LIENS[r] ? '' : `<button class="btn" data-a="traditions" data-r="${h(r)}">Comparer avec l'hébreu</button>`}</div>`);
}
async function blocTradition(lxx, nt, titre, note) {
  const id = lxx.split(' ')[0], x = await verset(lxx), hb = I.heb.includes(id) ? (await charge('hebreu/' + id))[lxx.split(' ')[1]] : null, n = nt && await verset(nt);
  /* Giguet joint parfois deux versets : on montre alors le texte du verset précédent */
  let avant = ''; if (!x[4][0]) { const [c, k] = lxx.split(' ')[1].split('.'), C = await chapitre(id, c); avant = C[C.findIndex(e => e[0] === k) - 1]?.[4][0] || ''; }
  const A = n ? new Set(n[2]) : new Set(), com = i => A.has(i) && LEX[i][4] + LEX[i][5] < 9000 ? 'trouve' : '', B = new Set(x[2]);
  return `${titre ? `<h3 style="font-size:1.5rem;font-weight:400">« ${h(titre)} »</h3>` : ''}${note ? `<p>${h(note)}</p>` : ''}
  <div class="croise${hb ? ' deux' : ''}" data-fils="croise"><div class="bloc"><p><span class="etq">Septante</span> <a class="ref" href="${lienRef(lxx)}">${h(nomRef(lxx))}</a></p><p class="txt" lang="grc">${mots(x, com)}</p><p class="txt">${h(x[4][0] || avant)}</p>${x[4][1] ? `<p class="petit doux">Giguet avait écrit : « ${h(x[4][1])} » Le verset est rendu ici d'après le grec.</p>` : x[4].length > 1 ? '<p class="petit doux">Absent chez Giguet : traduit du grec pour cette application.</p>' : ''}</div>
  ${hb ? `<div class="bloc"><p><span class="etq">Hébreu</span> <b>${h(court(LIV[id]))} ${h(hb[0].replace('.', ', '))}</b> <span class="doux petit">Segond 1910</span></p><p class="txt">${h(hb[1])}</p></div>` : ''}
  ${n ? `<div class="bloc but"><p><span class="etq">Nouveau Testament</span> <a class="ref" href="${lienRef(nt)}">${h(nomRef(nt))}</a></p><p class="txt" lang="grc">${mots(n, i => B.has(i) && LEX[i][4] + LEX[i][5] < 9000 ? 'trouve' : '')}</p><p class="txt">${h(frDe(n, nt.split(' ')[0]))}</p></div>` : ''}</div>`;
}
async function boiteTradition(r) {
  const L = LIENS[r] || [], o = []; for (const x of L) { const [l, n, t, no] = 'e' in x ? ECARTS[x.e] : [x.c[1], x.c[0], '', x.c[2]]; o.push(await blocTradition(l, n, t, no)); }
  if (!L.length) o.push(await blocTradition(r)); ouvre(`<div class="pi" style="${teinte('sardonyx')}">${enTete('Les deux traditions')}${o.join('<hr style="border:0;border-top:1px solid var(--trait);margin:22px 0">')}</div>`);
}
async function vTraditions() {
  pose('sardonyx'); tete('Deux traditions', '', '#/accueil');
  vue.innerHTML = `${heros('sardonyx', 'traditions', 'Deux traditions', `${ECARTS.length} passages où le grec et l'hébreu parlent autrement`)}<p>Le Nouveau Testament cite souvent l'Ancien d'après la Septante. Quand une Bible est traduite de l'hébreu, la citation ne correspond plus. Voici les textes face à face.</p>
  <input type="search" id="ft" placeholder="Filtrer : corps, vierge, Isaïe, Hébreux" aria-label="Filtrer les passages" autocomplete="off"><div id="lt" class="arbre" data-fils="arbre"></div>`;
  const F = ECARTS.map((e, i) => [i, sansAccent([e[2], e[3], nomRef(e[0]), e[1] && nomRef(e[1])].join(' '))]), dess = () => { const q = sansAccent($('#ft').value).split(/\s+/).filter(Boolean), X = F.filter(x => q.every(m => x[1].includes(m))); $('#lt').innerHTML = X.map(([i]) => { const e = ECARTS[i]; return `<button class="pan noeud" data-a="traditions" data-r="${e[0]}"><b style="font-size:1.35rem;font-weight:400">« ${h(e[2])} »</b><br><span class="ref">${h(nomRef(e[0]))}${e[1] ? ` · ${h(nomRef(e[1]))}` : ''}</span><p>${h(e[3])}</p></button>`; }).join('') || '<p>Aucun passage ne correspond.</p>'; }; $('#ft').oninput = dess; dess();
}

/* ---------- Fiche du mot ---------- */
function article(d) {
  // seules les balises connues du lexique sont rétablies ; tout le reste est échappé
  let t = h(d).replace(/&lt;ref=&#39;([^&]*)&#39;&gt;(.*?)&lt;\/ref&gt;/g, (_, r, x) => {
    const m = r.match(/^(\w{3})\.(\d+)\.(\d+)/); if (!m) return x;
    const id = { SNG: 'SNG', PSA: 'PSA', JOL: 'JOL' }[m[1].toUpperCase()] || m[1].toUpperCase();
    return LIV[id] && LIV[id].t ? `<a href="#/lire/${id}/${m[2]}/${m[3]}">${x}</a>` : x;
  });
  return t.replace(/&lt;(\/?)(b|i)&gt;/gi, '<$1$2>').replace(/&lt;br ?\/?&gt;/gi, '<br>').replace(/&lt;[^&]*&gt;/g, '').replace(/__/g, '&emsp;');
}
let motActif;
const sensDe = l => { const L = LEX[l], tr = TRAD[l] || [], nom = L[0].normalize('NFD')[0] !== L[0].normalize('NFD')[0].toLowerCase(); return L[2] || (tr.length ? tr.map(x => x[0]).slice(0, 3).join(', ') : nom ? 'Nom propre : ' + translit(L[0]).replace(/^./, c => c.toUpperCase()) : L[3] ? '« ' + L[3] + ' » (anglais)' : 'Sens non répertorié'); };
async function ficheMot(l, m, forme, el) {
  motActif?.classList.remove('actif'); motActif = el; el?.classList.add('actif'); TRAD = await charge('traductions');
  const [g, strong, , , at, nt] = LEX[l], gm = m >= 0 ? grammaire(I.morph[m]) : null, ot = el?.closest('.v')?.dataset.r, auto = ot && !LIV[ot.slice(0, 3)].t, tr = TRAD[l] || [], d = strong ? (await charge('definitions/' + l % 24).catch(() => ({})))[l] : null;
  const f = nettoieGrec(forme || g).replace(/\u2e02|\u2e03/g, ''); fiche.className = ''; if (el && innerWidth >= 900) Fils.lien(el, fiche); else Fils.lien();
  fiche.innerHTML = `<div class="fiche-t"><div><div class="mot-gd" lang="grc">${h(f)}</div><div class="doux">${h(translit(forme || g))}</div></div><div style="display:flex">${'speechSynthesis' in window ? `<button class="rond" data-a="dire" data-x="${h(f)}" aria-label="Écouter (prononciation grecque moderne)">${ic(IC.son)}</button>` : ''}<button class="rond" data-a="ferme-fiche" aria-label="Fermer la fiche">${ic(IC.x)}</button></div></div>
  <p class="sens">${h(sensDe(l))}</p><p>Forme de base : <b lang="grc" style="font:1.2rem var(--texte)">${h(g)}</b> <span class="doux">${h(translit(g))}${strong ? `, Strong G${strong}` : ''}</span></p>
  <div class="rang"><button class="btn fort" data-a="etude-mot" data-x="${l}">Étudier ce mot</button><a class="btn" href="#/mot/${l}">${nb(at + nt)} emplois</a></div>
  ${gm ? `<h3>Grammaire</h3><ul class="gram">${gm.txt.map(x => `<li>${x}</li>`).join('')}</ul>${gm.expl.map(x => `<p class="petit">${x}</p>`).join('')}${auto ? '<p class="petit doux">Analyse automatique : à vérifier pour un point délicat.</p>' : ''}` : m === undefined ? '' : '<p class="petit doux">Forme non analysée dans les sources.</p>'}
  ${tr.length ? `<h3>Dans la traduction française</h3><p>${tr.map(([w, n]) => `${h(w)} <span class="doux petit">(${n})</span>`).join(', ')}</p><p class="petit doux">Mots français qui l'accompagnent le plus souvent, par repérage statistique.</p>` : ''}
  <p class="petit">${nb(at)} fois dans la Septante, ${nb(nt)} fois dans le Nouveau Testament.</p>
  ${d ? `<details><summary>Article du lexique (en anglais)</summary><div class="art" lang="en">${article(d)}</div></details>` : ''}`;
  setTimeout(() => { curseurs(); suitLecture(); }, 640); fiche.hidden = false; $('#voile').hidden = !el || innerWidth >= 900; document.body.classList.add('f'); fiche.scrollTop = 0;
  if (el) { const b = el.getBoundingClientRect(); Eclats(b.left + b.width / 2, b.top + b.height / 2, 20, 1.2); if (innerWidth < 900) { const lim = innerHeight - fiche.offsetHeight - 30; if (b.bottom > lim) scrollBy({ top: b.bottom - lim + 20, behavior: bouge() ? 'smooth' : 'auto' }); } }
}
function fermeFiche() { Fils.lien(); if (fiche.hidden) return; fiche.hidden = true; $('#voile').hidden = true; document.body.classList.remove('f'); setTimeout(() => { curseurs(); suitLecture(); }, 640); motActif?.classList.remove('actif'); motActif?.focus({ preventScroll: true }); motActif = null; }

/* ---------- Tout savoir d'un mot ---------- */
function refDe(n) { // numéro de verset global -> livre, chapitre, rang
  let a = 0, z = I.livres.length - 1; while (a < z) { const k = (a + z + 1) >> 1; I.livres[k].v0 <= n ? a = k : z = k - 1; }
  const b = I.livres[a]; let r = n - b.v0, i = 0; while (r >= b.nv[i]) r -= b.nv[i++]; return [b, i, r];
}
const ligneV = (r, e, o = {}) => `<li><a href="${lienRef(r)}"><span class="ref">${h(nomRef(r))}</span>${o.gr ?? ''}<span class="txt">${o.fr ?? (h(frDe(e, r.slice(0, 3))) || '<span class="abs">Traduit avec le verset voisin.</span>')}</span></a></li>`;
async function analyse(l, ou) {
  const [occ, tr] = await Promise.all([charge('occurrences'), charge('traductions')]); TRAD = tr; let s = 0; const T = (occ[l] || []).map(x => s += x), par = new Map(); for (const n of T) { const b = refDe(n)[0]; par.set(b, (par.get(b) || 0) + 1); }
  const max = Math.max(1, ...par.values()); let filtre = null, k = 0; if (!ou.isConnected) return;
  ou.innerHTML = `<p>${nb(T.length)} versets. Touchez un livre pour ne voir que lui.</p><details ${par.size < 14 ? 'open' : ''}><summary>Où il se trouve</summary><div class="barres">${[...par].map(([b, n]) => `<button data-b="${b.id}" aria-pressed="false"><span>${h(b.nom.replace(/ \(.*/, ''))}</span><i style="width:${100 * n / max}%"></i><span>${n}</span></button>`).join('')}</div></details>
  <details class="vois"><summary>Mots qui l'accompagnent</summary><div class="rang"><span class="doux">Calcul en cours…</span></div></details><details class="form"><summary>Ses formes dans le texte</summary><div class="rang" lang="grc"><span class="doux">Calcul en cours…</span></div></details><ul class="liste vif occ"></ul><button class="btn plus">Afficher la suite</button>`;
  const suite = async () => { const X = filtre ? T.filter(n => refDe(n)[0] === filtre) : T, lot = X.slice(k, k + 25), o = []; k += lot.length; for (const n of lot) { const [b, i, j] = refDe(n), e = (await livre(b.id))[i][1][j]; o.push(ligneV(`${b.id} ${b.ch[i]}.${e[0]}`, e, { gr: `<span class="txt g" lang="grc">${e[1].split(' ').map((w, j) => e[2][j] === l ? `<span class="m trouve">${h(w)}</span>` : h(w)).join(' ')}</span>` })); } ou.querySelector('.occ')?.insertAdjacentHTML('beforeend', o.join('')); const p = ou.querySelector('.plus'); if (p) p.hidden = k >= X.length; };
  ou.querySelector('.plus').onclick = suite;
  ou.querySelector('.barres').onclick = e => { const x = e.target.closest('[data-b]'); if (!x) return; const b = LIV[x.dataset.b]; filtre = filtre === b ? null : b; ou.querySelectorAll('.barres button').forEach(y => y.setAttribute('aria-pressed', filtre?.id === y.dataset.b)); k = 0; ou.querySelector('.occ').innerHTML = ''; suite(); };
  let fait; const calcule = async () => { if (fait) return; fait = 1; const N = new Map(), F = new Map(), pas = Math.max(1, Math.floor(T.length / 3000)); let vus = 0; for (let i = 0; i < T.length; i += pas) { const [b, c, j] = refDe(T[i]), e = (await livre(b.id))[c][1][j]; vus++; const w = e[1].split(' '); new Set(e[2]).forEach(x => x !== l && x >= 0 && N.set(x, (N.get(x) || 0) + 1)); e[2].forEach((x, q) => { if (x === l) { const f = nettoieGrec(w[q]).toLowerCase().replace(/[᾽]/g, '’'); F.set(f, (F.get(f) || 0) + 1); } }); }
    const R = [...N].map(([x, n]) => { const f = LEX[x][4] + LEX[x][5]; return [n * Math.log(n * I.versets / (f * vus)), x, n]; }).filter(x => x[2] > 1 && LEX[x[1]][4] + LEX[x[1]][5] < 9000).sort((a, b) => b[0] - a[0]).slice(0, 16);
    const v = ou.querySelector('.vois .rang'), g = ou.querySelector('.form .rang'); if (v) v.innerHTML = R.map(([, x, n]) => `<a class="puce" href="#/mot/${x}"><span lang="grc" style="font:1.15rem var(--texte)">${h(LEX[x][0])}</span> ${h(sensDe(x).split(/[,;:(]/)[0])} (${n})</a>`).join('') || 'Trop peu d’emplois pour le dire.'; if (g) g.innerHTML = [...F].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([f, n]) => `<span style="font:1.25rem var(--texte);margin-right:12px">${h(f)} <small class="doux">${n}</small></span>`).join(''); };
  ou.querySelectorAll('.vois,.form').forEach(d => d.ontoggle = calcule); await suite();
}
async function vMot(l) {
  l = +l; const L = LEX[l]; if (!L) return location.replace('#/etudier'); pose('emeraude'); tete('Le mot dans toute la Bible', '', 'javascript:history.back()'); TRAD = await charge('traductions');
  vue.innerHTML = `<div class="heros">${noyau('emeraude', 'etudier')}<div><div class="mot-gd" lang="grc">${h(L[0])}</div><p class="doux">${h(translit(L[0]))}${L[1] ? `, Strong G${L[1]}` : ''}</p></div></div><p class="sens">${h(sensDe(l))}</p>
  <div class="rang"><button class="btn fort" data-a="etude-mot" data-x="${l}">En faire une étude</button><button class="btn" data-a="fiche-seule" data-x="${l}">Fiche complète</button></div><div id="an"><p class="doux">Lecture des versets…</p></div>`; await analyse(l, $('#an'));
}

/* ---------- Recherche instantanée ---------- */
let etatQ = { q: '', t: S.pref.portee, g: '' }, tourQ = 0;
const ecrits = q => { const m = sansAccent(q).split(/\s+/).filter(x => x.length > 1), ok = t => m.length && m.every(x => sansAccent(t).includes(x)); return [...S.medit.filter(x => ok(x.titre + ' ' + x.texte + ' ' + x.type)).map(x => ['#/meditation/' + x.id, x.type, x.titre || 'Sans titre', x.texte]), ...S.etudes.filter(x => ok(x.titre + ' ' + x.texte + ' ' + x.versets.map(v => v.n).join(' '))).map(x => ['#/etude/' + x.id, 'Étude', x.titre || 'Sans titre', x.texte]), ...Object.entries(S.notes).filter(([r, n]) => ok(n.t + ' ' + nomRef(r))).map(([r, n]) => [lienRef(r), 'Note', nomRef(r), n.t])]; };
async function vChercher(q) {
  pose('peridot'); tete('Chercher'); etatQ.q = q ? decodeURIComponent(q) : etatQ.q;
  vue.innerHTML = `${heros('peridot', 'chercher', 'Chercher')}<input type="search" id="q" value="${h(etatQ.q)}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="Tapez : les résultats arrivent" aria-label="Chercher dans toute la Bible" style="font-size:1.35rem;min-height:64px">
  <div class="choix" style="margin:12px 0">${[['', 'Toute la Bible'], ['0', 'Ancien'], ['1', 'Nouveau']].map(([k, t]) => `<button data-t="${k}" aria-pressed="${etatQ.t === k}">${t}</button>`).join('')}</div>
  <select id="gq" aria-label="Limiter à une partie de la Bible"><option value="">Tous les livres</option>${[...new Set(I.livres.map(b => b.gr))].map(g => `<option ${etatQ.g === g ? 'selected' : ''}>${g}</option>`).join('')}${I.livres.map(b => `<option value="#${b.id}" ${etatQ.g === '#' + b.id ? 'selected' : ''}>${h(b.nom)}</option>`).join('')}</select><div id="res" aria-live="polite"></div>`;
  const inp = $('#q'); let t; inp.oninput = () => { clearTimeout(t); t = setTimeout(() => { etatQ.q = inp.value; history.replaceState(null, '', '#/chercher' + (inp.value.trim() ? '/' + encodeURIComponent(inp.value) : '')); lance(); }, Cherche.pret ? 45 : 160); }; inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
  $('#vue .choix').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; etatQ.t = b.dataset.t; $$('#vue .choix [data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); curseurs(vue); lance(); };
  $('#gq').onchange = e => { etatQ.g = e.target.value; lance(); };
  if (!relit) { inp.focus({ preventScroll: true }); inp.setSelectionRange(inp.value.length, inp.value.length); } await lance();
}
let retient; async function lance() {
  const q = etatQ.q.trim(), moi = ++tourQ, res = $('#res'); if (!res) return; clearTimeout(retient);
  if (!q) { res.innerHTML = `${S.recents.length ? `<h3>Vos dernières recherches</h3><div class="rang">${S.recents.map(x => `<button class="puce" data-a="requete" data-x="${h(x)}">${h(x)}</button>`).join('')}<button class="lien" data-a="oublie" style="min-height:44px">Effacer</button></div>` : ''}<div class="pan"><p>Écrivez ce qui vous vient : un mot, plusieurs mots dans le désordre, une phrase, une référence, un mot grec ou sa prononciation. Les accents et les petites fautes ne gênent pas.</p><p class="petit doux">« entre guillemets » cherche la phrase exacte. Un mot précédé de - est exclu. G26 cherche un numéro Strong.</p></div>`; Cherche.prepare().catch(() => { }); return; }
  if (!Object.keys(TRAD).length) TRAD = await charge('traductions'); if (moi !== tourQ) return;
  const P = Cherche.passage(q), G = Cherche.motsGrecs(q), W = ecrits(q); let o = '';
  if (P) { const [b, x] = P.r.split(' '), [c, v] = x.split('.'), vs = (await chapitre(b, c)).filter(e => !v || (+e[0] >= +v && +e[0] <= +(P.fin || v))).slice(0, v ? 30 : 4); o += `<div class="pan"><a class="ref" style="font-size:1.5rem;font-weight:400" href="${lienRef(v ? P.r : P.r)}">${h(court(LIV[b]))} ${c}${v ? ', ' + v + (P.fin ? '-' + P.fin : '') : ''}</a>${vs.map(e => `<p class="txt"><b class="ref">${h(e[0])}</b> ${h(frDe(e, b) || e[1])}</p>`).join('')}<div class="rang"><a class="btn fort" href="${lienRef(P.r)}">Ouvrir</a></div></div>`; }
  if (G.length) o += `<h3>Mots grecs</h3><div class="defile">${G.map(i => `<a class="pan" href="#/mot/${i}"><span class="g" lang="grc">${h(LEX[i][0])}</span><br><span class="doux">${h(translit(LEX[i][0]))}</span><br>${h(sensDe(i).slice(0, 60))}<br><span class="petit doux">${nb(LEX[i][4] + LEX[i][5])} emplois</span></a>`).join('')}</div>`;
  if (W.length) o += `<h3>Dans vos écrits</h3><ul class="liste">${W.slice(0, 6).map(([l, t, n, x]) => `<li><a href="${l}"><span class="etq">${h(t)}</span> <b>${h(n)}</b><span class="txt g">${h(x.slice(0, 140))}</span></a></li>`).join('')}</ul>`;
  if (moi !== tourQ || !$('#res')) return;
  if (!Cherche.pret) { res.innerHTML = o + `<h3>Versets</h3><p class="doux">Première ouverture : je prépare tous les mots de la Bible.</p><div class="jauge"><i id="jq" style="width:${100 * Cherche.avance}%"></i></div>`; try { await Cherche.prepare(p => { const j = $('#jq'); if (j) j.style.width = 100 * p + '%'; }); } catch { if ($('#res')) res.innerHTML = o + '<p>Les textes ne sont pas encore tous sur cet appareil. Reconnectez-vous une fois à Internet.</p>'; return; } if (moi !== tourQ || !$('#res')) return; }
  const g = etatQ.g, R = Cherche.versets(q, { t: etatQ.t, groupe: g.startsWith('#') ? '' : g, livreId: g.startsWith('#') ? g.slice(1) : '' }), grec = /[\u0370-\u03ff\u1f00-\u1fff]/.test(q); let k = 0;
  const seul = P && (!R.total || P.r.includes('.')) || /^g ?\d+$/i.test(q); if (seul) R.L = []; res.innerHTML = o + (seul ? '' : `<h3>${R.total ? `${nb(R.total)}${R.total === 3000 ? ' premiers' : ''} verset${R.total > 1 ? 's' : ''}${R.proche ? ' proches de votre recherche' : ''}` : 'Aucun verset trouvé'}</h3>${R.total ? '' : '<p class="doux">Essayez moins de mots, ou un autre mot du même sens.</p>'}`) + '<ul class="liste vif" id="lr"></ul><div id="fin" style="height:1px"></div>';
  const suite = () => { const lot = R.L.slice(k, k + 24); k += lot.length; $('#lr')?.insertAdjacentHTML('beforeend', lot.map(({ v: [b, c, e, hb], h: hx }, i) => ligneV(`${b.id} ${c}.${e[0]}`, e, { fr: Cherche.allume(frDe(e, b.id) || '', R.termes), gr: (grec ? `<span class="txt g" lang="grc">${Cherche.allume(e[1], R.termes)}</span>` : '') + (hx && hb ? `<span class="txt g"><span class="ver">Dans l'hébreu</span>${Cherche.allume(hb, R.termes)}</span>` : '') }).replace('<li>', `<li style="--i:${i}">`)).join('')); return k < R.L.length; };
  if (suite()) { const f = new IntersectionObserver(x => { if (x[0].isIntersecting && !suite()) f.disconnect(); }, { rootMargin: '900px' }); f.observe($('#fin')); }
  retient = setTimeout(() => { if (q.length > 2 && (R.total || P || G.length)) { S.recents = [q, ...S.recents.filter(x => x !== q && !q.startsWith(x))].slice(0, 10); garde(); } }, 1800);
}

/* ---------- Études : les vôtres ---------- */
const trouveE = id => S.etudes.find(x => x.id === +id);
function creeEtude(o = {}) { const t = Date.now(), e = { id: t, titre: '', mots: [], versets: [], texte: '', d: t, m: t, ...o }; S.etudes.unshift(e); garde(); return e; }
async function vEtudier() {
  pose('emeraude'); tete('Étudier'); TRAD = await charge('traductions');
  vue.innerHTML = `${heros('emeraude', 'etudier', 'Étudier', 'Votre question, votre étude')}<input type="search" id="qe" autocomplete="off" placeholder="Tapez le mot ou le sujet de votre étude" aria-label="Mot ou sujet à étudier" style="font-size:1.25rem;min-height:64px"><div id="re"></div><div id="le" class="arbre" data-fils="arbre"></div>`;
  const liste = q => { const m = sansAccent(q), L = [...S.etudes].sort((a, b) => b.m - a.m).filter(e => !m || sansAccent(e.titre + ' ' + e.texte + ' ' + e.mots.join(' ')).includes(m)); $('#le').innerHTML = L.length ? `<h2>Vos études</h2>${L.map(e => `<a class="pan noeud" href="#/etude/${e.id}"><div style="font-size:1.5rem;line-height:1.15">${h(e.titre || 'Étude sans titre')}</div><span class="doux">${[e.mots.join(', '), `${e.versets.length} verset${e.versets.length > 1 ? 's' : ''}`, dateFr(e.m)].filter(Boolean).map(h).join(' · ')}</span></a>`).join('')}` : q ? '' : '<p class="doux" style="margin-top:22px">Vos études apparaîtront ici. Une étude réunit des mots grecs, des versets et vos réflexions.</p>'; };
  $('#qe').oninput = e => { const q = e.target.value.trim(), G = Cherche.motsGrecs(q, 12); $('#re').innerHTML = q ? `<div class="rang"><button class="btn fort" data-a="etude-libre" data-x="${h(q)}">Commencer l'étude « ${h(q)} »</button></div>${G.length ? `<h3>Ou partir d'un mot grec</h3><ul class="liste vif">${G.map((i, k) => `<li style="--i:${k}"><button data-a="etude-mot" data-x="${i}" data-t="${h(q)}"><span class="g" lang="grc" style="font:1.6rem var(--texte)">${h(LEX[i][0])}</span> <span class="doux">${h(translit(LEX[i][0]))}, ${nb(LEX[i][4] + LEX[i][5])} emplois</span><br>${h(sensDe(i))}</button></li>`).join('')}</ul>` : ''}` : ''; liste(q); };
  liste('');
}
/* champ réutilisable : chercher un verset et l'ajouter */
function ajouteur(champ, res, ajoute) {
  Cherche.prepare(); let t; champ.oninput = () => { clearTimeout(t); t = setTimeout(async () => {
    const q = champ.value.trim(); if (!q) return res.innerHTML = ''; const P = Cherche.passage(q), X = []; if (P?.r.includes('.')) { const [b, x] = P.r.split(' '), [c, v] = x.split('.'); for (const e of await chapitre(b, c)) if (+e[0] >= +v && +e[0] <= +(P.fin || v)) X.push([`${b} ${c}.${e[0]}`, e]); }
    if (!Cherche.pret) { if (!X.length) res.innerHTML = '<p class="doux">Préparation des textes…</p>'; await Cherche.prepare(); if (champ.value.trim() !== q) return; }
    const R = Cherche.versets(q), T = R.termes; for (const { v: [b, c, e] } of R.L.slice(0, 40)) X.push([`${b.id} ${c}.${e[0]}`, e]);
    res.innerHTML = X.length ? `<ul class="liste vif" style="max-height:420px;overflow:auto">${X.map(([r, e], i) => `<li style="--i:${Math.min(i, 12)}"><button data-ref="${h(r)}"><span class="ref">+ ${h(nomRef(r))}</span><span class="txt">${Cherche.allume(frDe(e, r.slice(0, 3)) || e[1], T)}</span></button></li>`).join('')}</ul>` : '<p class="doux">Aucun verset trouvé.</p>'; }, 60); };
  res.onclick = e => { const b = e.target.closest('[data-ref]'); if (b) { ajoute(b.dataset.ref); b.closest('li').remove(); } };
}
const marqueGarde = () => { const g = $('.garde'); if (g) { g.textContent = 'Gardé'; g.classList.remove('neuf'); void g.offsetWidth; g.classList.add('neuf'); } };
let purge = () => { };
async function vEtude(id) {
  const E = trouveE(id); if (!E) return location.replace('#/etudier'); pose('emeraude'); TRAD = await charge('traductions');
  tete('<span class="garde">Gardé</span>', `<button class="rond" data-a="copie-etude" data-x="${E.id}" aria-label="Copier ou partager">${ic(IC.part)}</button><button class="rond" data-a="efface-etude" data-x="${E.id}" aria-label="Supprimer l'étude">${ic(IC.sup)}</button>`, '#/etudier');
  vue.innerHTML = `<input type="text" id="et" class="grandtitre" value="${h(E.titre)}" placeholder="Titre de l'étude" aria-label="Titre de l'étude">
  <div class="arbre" data-fils="arbre"><section class="noeud"><h2>Mots grecs</h2><div class="rang" id="em"></div><input type="search" id="qm" autocomplete="off" placeholder="Ajouter un mot : français, grec ou prononciation" aria-label="Ajouter un mot grec"><div id="rm"></div><div id="an"></div></section>
  <section class="noeud"><h2>Mes réflexions</h2><textarea id="ex" class="ecrit" placeholder="Écrivez librement" aria-label="Mes réflexions">${h(E.texte)}</textarea></section>
  <section class="noeud"><h2>Versets réunis</h2><div id="ev"></div><input type="search" id="qv" autocomplete="off" placeholder="Ajouter un verset : référence ou mots" aria-label="Ajouter un verset"><div id="rv"></div></section></div>`;
  const sauve = tarde(() => { E.m = Date.now(); if (garde()) marqueGarde(); }, 350); purge = () => sauve.vite();
  let ouvert = null; const dMots = () => { $('#em').innerHTML = E.mots.map((g, i) => `<button class="puce" data-m="${i}" aria-pressed="${ouvert === g}"><span lang="grc" style="font:1.25rem var(--texte)">${h(g)}</span> ${h(sensDe(lemmeId(g) ?? 0).split(/[,;:(]/)[0])}</button>`).join('') + (ouvert ? `<button class="lien" data-ote="1" style="min-height:44px">Retirer ce mot</button>` : ''); };
  $('#em').onclick = e => { const b = e.target.closest('[data-m]'); if (e.target.closest('[data-ote]')) { E.mots = E.mots.filter(x => x !== ouvert); ouvert = null; $('#an').innerHTML = ''; sauve(); } else if (b) { const g = E.mots[b.dataset.m]; ouvert = ouvert === g ? null : g; $('#an').innerHTML = ''; if (ouvert && lemmeId(g) !== undefined) { $('#an').innerHTML = '<div class="pan"><p class="doux">Lecture des versets…</p></div>'; const z = document.createElement('div'), p = $('#an .pan'); p.replaceChildren(z); const l = lemmeId(g); analyse(l, z).then(() => z.insertAdjacentHTML('afterbegin', `<p class="sens">${h(sensDe(l))}</p><button class="btn" data-a="fiche-seule" data-x="${l}">Fiche complète</button>`)); } } dMots(); };
  $('#qm').oninput = e => { const G = Cherche.motsGrecs(e.target.value.trim(), 8); $('#rm').innerHTML = `<ul class="liste vif">${G.map((i, k) => `<li style="--i:${k}"><button data-i="${i}"><span lang="grc" style="font:1.4rem var(--texte)">${h(LEX[i][0])}</span> <span class="doux">${h(translit(LEX[i][0]))}</span> ${h(sensDe(i))}</button></li>`).join('')}</ul>`; };
  $('#rm').onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const g = LEX[b.dataset.i][0]; if (!E.mots.includes(g)) E.mots.push(g); $('#qm').value = ''; $('#rm').innerHTML = ''; dMots(); sauve(); };
  const dVers = async () => { const o = await Promise.all(E.versets.map(async (v, i) => { const e = await verset(v.r); return e ? `<div class="vjoint"><div><a class="ref" href="${lienRef(v.r)}">${h(nomRef(v.r))}</a><span class="txt g" lang="grc">${e[1].split(' ').map((w, j) => E.mots.includes(LEX[e[2][j]]?.[0]) ? `<span class="m trouve">${h(w)}</span>` : h(w)).join(' ')}</span><span class="txt">${h(frDe(e, v.r.slice(0, 3)))}</span></div><button class="rond" data-o="${i}" aria-label="Retirer ${h(nomRef(v.r))}">${ic(IC.x)}</button><textarea data-n="${i}" placeholder="Ce que je vois dans ce verset" aria-label="Note sur ${h(nomRef(v.r))}">${h(v.n)}</textarea></div>` : ''; })); if ($('#ev')) $('#ev').innerHTML = o.join('') || '<p class="doux">Aucun verset pour le moment.</p>'; };
  $('#ev').onclick = e => { const b = e.target.closest('[data-o]'); if (b) { E.versets.splice(+b.dataset.o, 1); sauve(); dVers(); } }; $('#ev').oninput = e => { E.versets[e.target.dataset.n].n = e.target.value; sauve(); };
  $('#et').oninput = e => { E.titre = e.target.value; sauve(); }; $('#ex').oninput = e => { E.texte = e.target.value; sauve(); };
  ajouteur($('#qv'), $('#rv'), r => { if (!E.versets.some(v => v.r === r)) { E.versets.push({ r, n: '' }); sauve(); dVers(); } }); dMots(); await dVers(); if (E.mots.length === 1 && !E.versets.length && !E.texte) $('#em [data-m]').click();
}

/* ---------- Méditations : les vôtres ---------- */
const TYPES = ['Méditation', 'Révélation', 'Prière', 'Note', 'Songe', 'Témoignage'];
function creeMedit(o = {}) { const t = Date.now(), m = { id: t, type: 'Méditation', titre: '', texte: '', refs: [], voix: [], d: t, m: t, ...o }; S.medit.unshift(m); garde(); return m; }
const videM = m => !m.titre.trim() && !m.texte.trim() && !m.refs.length && !m.voix.length;
function vMediter() {
  pose('amethyste'); tete('Méditer');
  vue.innerHTML = `${heros('amethyste', 'mediter', 'Méditer', 'Écrivez ce que vous recevez')}<div class="rang">${TYPES.map((t, i) => `<button class="btn ${i ? '' : 'fort'}" data-a="nouvelle-medit" data-t="${t}">${t}</button>`).join('')}</div>
  <button class="pan" data-a="choix-silence"><div class="ligne">${jeton('onde', 58)}<div><div style="font-size:1.35rem">Temps de silence</div><span class="doux">Une lumière qui respire, et rien d'autre</span></div></div></button>
  ${S.medit.length ? `<input type="search" id="fm" autocomplete="off" placeholder="Retrouver dans mes écrits" aria-label="Retrouver dans mes écrits"><div class="choix" style="margin:12px 0">${['', ...TYPES.filter(t => S.medit.some(m => m.type === t))].map(t => `<button data-f="${t}" aria-pressed="${!t}">${t || 'Tout'}</button>`).join('')}</div>` : '<p class="doux">Vos écrits apparaîtront ici, du plus récent au plus ancien.</p>'}<div id="lm" class="arbre" data-fils="arbre"></div>`;
  let f = ''; const dess = () => { const q = sansAccent($('#fm')?.value || '').split(/\s+/).filter(Boolean), L = [...S.medit].sort((a, b) => b.d - a.d).filter(m => (!f || m.type === f) && q.every(x => sansAccent(m.titre + ' ' + m.texte + ' ' + m.refs.map(nomRef).join(' ')).includes(x))); $('#lm').innerHTML = L.map(m => `<a class="pan noeud" href="#/meditation/${m.id}"><span class="etq">${h(m.type)}</span> <span class="doux">${dateFr(m.d)}${m.voix.length ? ', avec voix' : ''}</span><div style="font-size:1.4rem;margin-top:8px">${h(m.titre || m.refs.map(nomRef)[0] || 'Sans titre')}</div><span class="txt">${h(m.texte.slice(0, 220))}${m.texte.length > 220 ? '…' : ''}</span></a>`).join('') || (S.medit.length ? '<p class="doux">Rien ne correspond.</p>' : ''); };
  if ($('#fm')) { $('#fm').oninput = dess; $('#vue .choix').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; f = b.dataset.f; $$('#vue .choix [data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); curseurs(vue); dess(); }; } dess();
}
let enreg = null;
async function vMeditation(id) {
  const M = S.medit.find(x => x.id === +id); if (!M) return location.replace('#/mediter'); pose('amethyste');
  tete('<span class="garde">Gardé</span>', `<button class="rond" data-a="copie-medit" data-x="${M.id}" aria-label="Copier ou partager">${ic(IC.part)}</button><button class="rond" data-a="efface-medit" data-x="${M.id}" aria-label="Supprimer">${ic(IC.sup)}</button>`, '#/mediter');
  vue.innerHTML = `<p class="doux">${dateFr(M.d)}</p><div class="choix" id="ty">${TYPES.map(t => `<button data-t="${t}" aria-pressed="${t === M.type}">${t}</button>`).join('')}</div>
  <input type="text" id="mt" class="grandtitre" value="${h(M.titre)}" placeholder="Titre" aria-label="Titre"><div id="mr"></div><textarea id="mx" class="ecrit" placeholder="Écrivez…" aria-label="Texte">${h(M.texte)}</textarea>
  <div id="mv"></div><div class="rang">${navigator.mediaDevices && window.MediaRecorder ? `<button class="btn" id="mic">${ic(IC.mic)} Enregistrer ma voix</button>` : ''}</div>
  <h3><label for="qv">Joindre un verset</label></h3><input type="search" id="qv" autocomplete="off" placeholder="Référence ou mots du verset"><div id="rv"></div>`;
  const sauve = tarde(() => { M.m = Date.now(); if (garde()) marqueGarde(); }, 350); purge = () => { sauve.vite(); arreteVoix(); if (!enreg && videM(M)) { S.medit = S.medit.filter(x => x !== M); garde(); } };
  const dRefs = async () => { const o = await Promise.all(M.refs.map(async (r, i) => { const e = await verset(r); return e ? `<div class="vjoint"><div><a class="ref" href="${lienRef(r)}">${h(nomRef(r))}</a><span class="txt">${h(frDe(e, r.slice(0, 3)) || e[1])}</span></div><button class="rond" data-o="${i}" aria-label="Retirer ${h(nomRef(r))}">${ic(IC.x)}</button></div>` : ''; })); if ($('#mr')) $('#mr').innerHTML = o.join(''); };
  const dVoix = async () => { const o = []; for (const v of M.voix) { const b = await VOIX.lit(v.k).catch(() => null); o.push(`<div class="vjoint"><div><span class="doux">${dateFr(v.d)}, ${Math.floor(v.s / 60)} min ${v.s % 60} s</span>${b ? `<audio controls src="${URL.createObjectURL(b)}"></audio>` : '<p class="abs">Enregistrement absent de cet appareil.</p>'}</div><button class="rond" data-k="${h(v.k)}" aria-label="Supprimer l'enregistrement">${ic(IC.sup)}</button></div>`); } if ($('#mv')) $('#mv').innerHTML = o.join(''); };
  $('#mr').onclick = e => { const b = e.target.closest('[data-o]'); if (b) { M.refs.splice(+b.dataset.o, 1); sauve(); dRefs(); } }; $('#mv').onclick = async e => { const b = e.target.closest('[data-k]'); if (b && confirm('Supprimer cet enregistrement ?')) { await VOIX.ote(b.dataset.k); M.voix = M.voix.filter(v => v.k !== b.dataset.k); sauve(); dVoix(); } };
  $('#ty').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; M.type = b.dataset.t; $$('#ty [data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); curseurs(vue); sauve(); };
  $('#mt').oninput = e => { M.titre = e.target.value; sauve(); }; $('#mx').oninput = e => { M.texte = e.target.value; sauve(); };
  if ($('#mic')) $('#mic').onclick = async () => { if (enreg) return arreteVoix(); try { const f = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(f), T = [], t0 = Date.now(), b = $('#mic'); enreg = r; const chr = setInterval(() => { if (b.isConnected) b.lastChild.textContent = ` Arrêter (${Math.floor((Date.now() - t0) / 1000)} s)`; }, 500); r.ondataavailable = e => T.push(e.data);
    r.onstop = async () => { clearInterval(chr); f.getTracks().forEach(t => t.stop()); enreg = null; const k = 'v' + t0; try { await VOIX.met(k, new Blob(T, { type: r.mimeType })); M.voix.push({ k, d: t0, s: Math.max(1, Math.round((Date.now() - t0) / 1000)) }); if (!S.medit.includes(M)) S.medit.unshift(M); M.m = Date.now(); garde(); avis('Voix enregistrée.'); } catch { avis("L'enregistrement n'a pas pu être gardé."); } if (b.isConnected) { b.classList.remove('fort'); b.innerHTML = `${ic(IC.mic)} Enregistrer ma voix`; dVoix(); } }; b.innerHTML = `${ic(IC.stop)} Arrêter`; b.classList.add('fort'); r.start(); } catch { avis("Le micro n'est pas autorisé sur cet appareil."); } };
  ajouteur($('#qv'), $('#rv'), r => { if (!M.refs.includes(r)) { M.refs.push(r); sauve(); dRefs(); } }); await dRefs(); dVoix(); if (!M.texte && !relit) $('#mx').focus({ preventScroll: true });
}
const arreteVoix = () => { if (enreg?.state === 'recording') enreg.stop(); };
/* silence */
let minu, finSilence = null; function arretSilence() { clearInterval(minu); minu = null; finSilence?.(); finSilence = null; $('#silence').hidden = true; $('#silence').innerHTML = ''; }
function silence(n) {
  arretSilence(); boite.close(); const Z = $('#silence'), A = window.AudioContext || window.webkitAudioContext, ac = A && new A(), fin = Date.now() + n * 6e4; document.body.classList.add('calme'); const avant = pierreIci; finSilence = () => { document.body.classList.remove('calme'); Object.assign(Flux.etat, { souffle: 0, gain: 1 }); pose(avant); Flux.foyer(vue.querySelector('.noyau')); }; pose('amethyste'); Object.assign(Flux.etat, { souffle: 1, foyer: null }); Z.innerHTML = `${noyau('amethyste', 'onde', 360)}<div class="temps" id="mn"></div><button class="btn" data-a="arret" style="margin-top:24px">Terminer</button>`; Z.hidden = false; Z.querySelector('button').focus();
  const t = () => { const s = Math.max(0, Math.round((fin - Date.now()) / 1000)); $('#mn').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) { arretSilence(); avis('Fin du temps de silence.'); if (ac) for (const [f, d] of [[396, 0], [594, .05]]) { const o = ac.createOscillator(), g = ac.createGain(), q = ac.currentTime + d; o.frequency.value = f; g.gain.setValueAtTime(.001, q); g.gain.exponentialRampToValueAtTime(.18, q + .04); g.gain.exponentialRampToValueAtTime(.001, q + 4); o.connect(g).connect(ac.destination); o.start(q); o.stop(q + 4.2); } } }; minu = setInterval(t, 500); t();
}

/* ---------- Carnet ---------- */
let ongletC = 'tout';
async function vCarnet() {
  pose('topaze'); tete('Carnet'); const N = Object.entries(S.notes).sort((a, b) => b[1].d - a[1].d), F = Object.entries(S.fav).sort((a, b) => b[1] - a[1]), H = Object.entries(S.sur), n = N.length + F.length + H.length;
  vue.innerHTML = `${heros('topaze', 'carnet', 'Carnet', n ? `${n} verset${n > 1 ? 's' : ''} gardé${n > 1 ? 's' : ''}` : '')}${n ? `<input type="search" id="fc" autocomplete="off" placeholder="Filtrer mon carnet" aria-label="Filtrer mon carnet"><div class="choix" style="margin:12px 0">${[['tout', 'Tout'], ['notes', 'Notes'], ['fav', 'Favoris'], ['sur', 'Surlignés']].map(([k, t]) => `<button data-o="${k}" aria-pressed="${ongletC === k}">${t}</button>`).join('')}</div><div id="lc"></div>` : '<div class="pan"><p>Votre carnet est vide.</p><p>Dans la lecture, touchez le numéro d’un verset pour le noter, le surligner ou le garder.</p><a class="btn fort" href="#/lire">Ouvrir la lecture</a></div>'}<div class="rang" style="margin-top:26px"><a class="btn" href="#/mediter">Mes méditations (${S.medit.length})</a><a class="btn" href="#/etudier">Mes études (${S.etudes.length})</a><a class="btn" href="#/reglages/donnees">Sauvegarder</a></div>`; if (!n) return;
  const X = await Promise.all([...N.map(([r, x]) => ['notes', r, x.t]), ...F.map(([r]) => ['fav', r]), ...H.map(([r, c]) => ['sur', r, c])].map(async ([k, r, x]) => { const e = await verset(r); return [k, r, x, e ? frDe(e, r.slice(0, 3)) || e[1] : '']; }));
  const dess = () => { const q = sansAccent($('#fc')?.value || '').split(/\s+/).filter(Boolean), L = X.filter(([k, r, x, t]) => (ongletC === 'tout' || k === ongletC) && q.every(m => sansAccent(nomRef(r) + ' ' + t + ' ' + (k === 'notes' ? x : '')).includes(m))); if ($('#lc')) $('#lc').innerHTML = L.length ? `<ul class="liste vif">${L.map(([k, r, x, t], i) => `<li style="--i:${Math.min(i, 14)}"><a href="${lienRef(r)}"><span class="etq">${{ notes: 'Note', fav: 'Favori', sur: 'Surligné' }[k]}</span> <span class="ref">${h(nomRef(r))}</span>${k === 'notes' ? `<div class="note-v">${h(x)}</div>` : ''}<span class="txt${k === 'notes' ? ' g' : ''}">${k === 'sur' ? `<mark data-c="${x}">${h(t)}</mark>` : h(t)}</span></a></li>`).join('')}</ul>` : '<p class="doux">Rien ne correspond.</p>'; };
  $('#fc').oninput = dess; $('#vue .choix').onclick = e => { const b = e.target.closest('[data-o]'); if (!b) return; ongletC = b.dataset.o; $$('#vue .choix [data-o]').forEach(x => x.setAttribute('aria-pressed', x === b)); curseurs(vue); dess(); }; dess();
}

/* ---------- Réglages ---------- */
function vReglages(ancre) {
  pose('perle'); tete('Réglages', '', '#/accueil'); const P = S.pref, rg = (n, L) => `<div class="choix" role="group">${L.map(([k, t]) => `<button data-a="pref" data-n="${n}" data-x="${k}" aria-pressed="${String(P[n]) === k}">${t}</button>`).join('')}</div>`, bs = (n, t, s = '') => `<button class="bascule" role="switch" data-a="bascule" data-n="${n}" aria-checked="${!!P[n]}"><span>${t}${s ? `<small>${s}</small>` : ''}</span><i></i></button>`;
  const sec = (p, icone, t, x, id = '') => `<section class="pan pi noeud" ${id && `id="${id}"`} style="${teinte(p)}"><div class="ligne" style="margin-bottom:8px">${jeton(icone, 54)}<h2 style="margin:6px 0 0">${t}</h2></div>${x}</section>`, V = 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)) : [];
  vue.innerHTML = `${heros('perle', 'reg', 'Réglages')}
  <div class="arbre" data-fils="arbre">${sec('diamant', 'soleil', 'Apparence', `<h3>Lumière</h3>${rg('theme', [['sombre', 'Nuit'], ['clair', 'Jour'], ['sepia', 'Parchemin'], ['auto', 'Comme l’appareil']])}<h3>Pierre qui donne le style</h3><div class="gemmes"><button class="eclat pi" style="${teinte('opale')}" data-a="pref" data-n="pierre" data-x="auto" aria-pressed="${P.pierre === 'auto'}">Une par rubrique</button>${Object.entries(PIERRES).map(([k, p]) => `<button class="eclat pi" style="${teinte(k)}" data-a="pref" data-n="pierre" data-x="${k}" aria-pressed="${P.pierre === k}">${p.n}</button>`).join('')}</div>`)}
  ${sec('cornaline', 'onde', 'Mouvement', `${rg('mvt', [['plein', 'Intense'], ['doux', 'Doux'], ['aucun', 'Aucun']])}${calme.matches ? bs('force', 'Animer malgré le réglage de l’appareil', 'Votre appareil demande de réduire les animations.') : ''}${bs('relief', 'Relief 3D', 'Les boîtes et les boutons s’inclinent sous le doigt')}${bs('fils', 'Fils conducteurs', 'Les liaisons lumineuses entre les blocs')}${bs('braises', 'Particules', 'Les points de lumière qui suivent les fils')}${bs('eclats', 'Étincelles au toucher')}${bs('vivant', 'Verset vivant', 'Le verset sous vos yeux s’illumine')}${bs('vib', 'Vibration', 'Sur les téléphones qui le permettent')}${bs('son', 'Son de cristal')}`)}
  ${sec('saphir', 'lire', 'Lecture', `<p class="txt" style="font-size:var(--lect);line-height:var(--inter)">Ἐν ἀρχῇ ἦν ὁ λόγος.<br>Au commencement était la Parole.</p><h3><label for="tl">Taille du texte : <span id="vtl">${P.taille}</span></label></h3><input type="range" id="tl" min="15" max="36" value="${P.taille}"><h3><label for="il">Espace entre les lignes</label></h3><input type="range" id="il" min="1.3" max="2.3" step="0.05" value="${P.inter}"><h3>Écriture</h3>${rg('police', [['gentium', 'Livre'], ['manjari', 'Moderne'], ['systeme', 'Appareil']])}<h3>Largeur de la page</h3>${rg('larg', [['etroite', 'Étroite'], ['normale', 'Normale'], ['large', 'Large']])}<h3>Affichage à l'ouverture</h3>${rg('mode', [['fr', 'Français'], ['par', 'Parallèle'], ['mot', 'Mot à mot'], ['gr', 'Grec']])}${bs('num', 'Numéros des versets')}${bs('eveil', 'Garder l’écran allumé', 'Pendant la lecture, si l’appareil le permet')}`)}
  ${sec('sardonyx', 'traditions', 'Textes', `<h3>Nouveau Testament français</h3>${rg('ver', [['segond', 'Segond 1910'], ['darby', 'Darby'], ['deux', 'Les deux']])}${bs('compare', 'Toujours montrer l’hébreu', 'Sous chaque verset de l’Ancien Testament')}${bs('marques', 'Signaler les différences', 'Deux traditions, citations, mots absents des anciens manuscrits')}<div class="rang"><a class="btn" href="#/traditions">Ouvrir les deux traditions</a></div>`)}
  ${sec('peridot', 'chercher', 'Recherche', `<h3>Chercher d'abord dans</h3>${rg('portee', [['', 'Toute la Bible'], ['0', 'Ancien'], ['1', 'Nouveau']])}<div class="rang"><button class="btn" data-a="oublie">Effacer les dernières recherches (${S.recents.length})</button></div>`)}
  ${sec('aigue', 'mic', 'Voix', `${V.length ? `<h3><label for="vx">Voix française</label></h3><select id="vx"><option value="">Voix de l'appareil</option>${V.map(v => `<option value="${h(v.voiceURI)}" ${P.voix === v.voiceURI ? 'selected' : ''}>${h(v.name)}</option>`).join('')}</select>` : '<p class="doux">Aucune voix française trouvée pour le moment sur cet appareil.</p>'}<h3><label for="dv">Vitesse</label></h3><input type="range" id="dv" min="0.5" max="1.6" step="0.05" value="${P.debit}"><div class="rang"><button class="btn" data-a="essai-voix">Essayer</button></div>`)}
  ${sec('topaze', 'donnees', 'Mes données', `<p>${[[Object.keys(S.notes).length, 'note'], [Object.keys(S.fav).length, 'favori'], [Object.keys(S.sur).length, 'surlignage'], [S.medit.length, 'méditation'], [S.etudes.length, 'étude']].map(([n, t]) => `${n} ${t}${n > 1 ? 's' : ''}`).join(', ')}. Tout reste sur cet appareil.</p><div class="rang"><button class="btn fort" data-a="exporter">Enregistrer une sauvegarde</button><label class="btn" tabindex="0">Restaurer<input type="file" id="imp" accept=".json,application/json" hidden></label></div><p class="petit doux">La sauvegarde contient aussi vos enregistrements de voix. Servez-vous-en pour passer d'un appareil à l'autre.</p><details><summary>Effacer</summary><div class="rang">${[['notes', 'Les notes'], ['fav', 'Les favoris'], ['sur', 'Les surlignages'], ['medit', 'Les méditations'], ['etudes', 'Les études']].map(([k, t]) => `<button class="btn" data-a="efface" data-x="${k}">${t}</button>`).join('')}</div></details>`, 'donnees')}
  ${sec('emeraude', 'info', 'Application', `<p id="hl">${etatHL}</p>${installe ? '<div class="rang"><button class="btn fort" data-a="installer">Installer sur cet appareil</button></div>' : ''}<p class="doux">Version ${VERSION_APP}</p><div class="rang"><a class="btn" href="#/apropos">Textes, sources et limites</a><button class="btn" data-a="defaut">Remettre les réglages d'origine</button></div>`)}</div>`;
  const gl = (id, n, f = habille) => $(id).oninput = e => { P[n] = +e.target.value; if (n === 'taille') $('#vtl').textContent = P[n]; f(); garde(); }; gl('#tl', 'taille'); gl('#il', 'inter'); gl('#dv', 'debit', () => { }); if ($('#vx')) $('#vx').onchange = e => { P.voix = e.target.value; garde(); }; $('#imp').onchange = importe;
  if (ancre) document.getElementById(ancre)?.scrollIntoView();
}
async function exporte() {
  const { notes, sur, fav, medit, etudes, journal, plans, pref } = S, voix = {}; for (const m of medit) for (const v of m.voix) { const b = await VOIX.lit(v.k).catch(() => null); if (b) voix[v.k] = await new Promise(ok => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(b); }); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'septante', v: 4, date: new Date().toISOString(), donnees: { notes, sur, fav, medit, etudes, journal, plans, pref }, voix })], { type: 'application/json' })); a.download = `septante-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4); avis('Sauvegarde enregistrée.');
}
async function importe(ev) {
  try {
    const x = JSON.parse(await ev.target.files[0].text()); if (x.app !== 'septante') throw 0; const d = x.donnees, tx = t => typeof t === 'string' ? t : '', rf = L => (Array.isArray(L) ? L : []).filter(r => typeof r === 'string' && okRef(r));
    /* fusion : rien de ce qui est déjà sur l'appareil n'est effacé, la version la plus récente l'emporte */
    for (const [r, n] of Object.entries(d.notes || {})) if (okRef(r) && typeof n?.t === 'string' && !(S.notes[r]?.d >= n.d)) S.notes[r] = { t: n.t, d: +n.d || 0 };
    for (const [r, c] of Object.entries(d.sur || {})) if (okRef(r) && /^s[jvbr]$/.test(c)) S.sur[r] ??= c;
    for (const [r, c] of Object.entries(d.fav || {})) if (okRef(r)) S.fav[r] ??= +c || 0;
    const fond = (L, n) => { const i = L.findIndex(y => y.id === n.id); i < 0 ? L.push(n) : L[i].m < n.m && (L[i] = n); };
    for (const [k, u] of Object.entries(x.voix || {})) if (/^v\d+$/.test(k) && /^data:audio\/[\w.+-]+[;,]/.test(u) && !await VOIX.lit(k)) await VOIX.met(k, await (await fetch(u)).blob());
    for (const m of d.medit || []) if (+m?.id) fond(S.medit, { id: +m.id, type: TYPES.includes(m.type) ? m.type : 'Note', titre: tx(m.titre), texte: tx(m.texte), refs: rf(m.refs), voix: (Array.isArray(m.voix) ? m.voix : []).filter(v => /^v\d+$/.test(v?.k)).map(v => ({ k: v.k, d: +v.d || 0, s: +v.s || 0 })), d: +m.d || +m.id, m: +m.m || +m.id });
    for (const e of d.etudes || []) if (+e?.id) fond(S.etudes, { id: +e.id, titre: tx(e.titre), texte: tx(e.texte), mots: (Array.isArray(e.mots) ? e.mots : []).filter(g => typeof g === 'string' && lemmeId(g) !== undefined), versets: (Array.isArray(e.versets) ? e.versets : []).filter(v => typeof v?.r === 'string' && okRef(v.r)).map(v => ({ r: v.r, n: tx(v.n) })), d: +e.d || +e.id, m: +e.m || +e.id });
    if (!d.medit && Array.isArray(d.journal)) { S.journal = d.journal.filter(j => typeof j?.ref === 'string' && okRef(j.ref) && Array.isArray(j.t) && +j.d).map(j => ({ d: +j.d, ref: j.ref, t: j.t.map(String) })); S.vieux = true; reprise(); }
    if (garde()) avis('Sauvegarde restaurée.'); relire();
  } catch (e) { console.warn(e); avis("Ce fichier n'est pas une sauvegarde de l'application."); }
}

/* ---------- À propos ---------- */
function vApropos() {
  pose('calcedoine'); tete('Textes et sources', '', '#/reglages');
  vue.innerHTML = `${heros('calcedoine', 'info', 'Textes et sources')}<div class="pan"><p>La Septante, notée LXX, est la plus ancienne traduction de l'Ancien Testament : des savants juifs l'ont faite de l'hébreu vers le grec entre le IIIe et le Ier siècle avant Jésus-Christ, en commençant par la Loi, à Alexandrie.</p><p>Le Nouveau Testament a été écrit directement en grec au Ier siècle. Ses auteurs citent le plus souvent l'Ancien Testament d'après la Septante. Les grands manuscrits du IVe siècle, comme le Codex Vaticanus, réunissent les deux.</p></div>
  <h2>Les textes</h2><ul>
  <li><b>Ancien Testament grec</b> : édition de Henry Barclay Swete (Cambridge), fondée sur le Codex Vaticanus. Texte numérique de P. Amicarelli et E. Wong (GPL 3).</li>
  <li><b>Ancien Testament français</b> : Pierre Giguet, 1872, traduit de la Septante. Transcription de Wikisource (CC BY-SA 4.0). Là où Giguet s'écartait du grec ou avait omis un verset, le verset est rendu d'après le grec et signalé.</li>
  <li><b>Face à l'hébreu</b> : Louis Segond 1910, traduit de l'hébreu (domaine public). Les versets sont rapprochés automatiquement ; un décalage reste possible.</li>
  <li><b>Nouveau Testament grec</b> : STEPBible, Tyndale House, Cambridge (CC BY 4.0). Les mots propres au texte traditionnel sont gardés et signalés.</li>
  <li><b>Nouveau Testament français</b> : Louis Segond 1910 et J. N. Darby (domaine public).</li>
  <li><b>Analyse des mots de la Septante</b> : QuantForge LXX, avec Morpheus (CC BY-SA 4.0), et Open Scriptures Septuagint Project (CC BY 4.0).</li>
  <li><b>Lexique détaillé</b> : STEPBible TBESG, d'après Abbott-Smith et Liddell-Scott (CC BY 4.0).</li>
  <li><b>Écritures</b> : Gentium Plus, SIL International (OFL) ; Manjari, Swathanthra Malayalam Computing (OFL).</li></ul>
  <h2>Les pierres</h2><p>Chaque rubrique tire d'une pierre précieuse ses deux lumières, la taille de ses boîtes et le tracé de ses fils. Douze d'entre elles rappellent les fondations de la nouvelle Jérusalem, en <a href="#/lire/REV/21/19">Apocalypse 21, 19-20</a>, et la perle rappelle ses portes. Le péridot y tient la place de la chrysolithe, et la cornaline celle de la sardoine. L'identité exacte des pierres anciennes reste discutée.</p>
  <h2>À savoir</h2><ul>
  <li>L'analyse grammaticale de l'Ancien Testament est automatique et peut se tromper. Celle du Nouveau Testament a été relue par des spécialistes.</li>
  <li>Les sens français, les explications et les notes sur les deux traditions ont été rédigés pour cette application avec l'aide d'une intelligence artificielle. Vérifiez un point important dans un dictionnaire comme le Bailly et dans une édition critique.</li>
  <li>Daniel, Suzanne et Bel suivent la version de Théodotion, celle que l'Église a lue et que Giguet traduit.</li>
  <li>Giguet n'a pas traduit 1 Esdras, 3 et 4 Maccabées, les Odes et les Psaumes de Salomon : ils sont en grec seulement.</li></ul>`;
}

/* ---------- Écoute ---------- */
let lecture = 0;
function dire(t, lang, fin) { const u = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices(); u.lang = lang; u.voice = (lang === 'fr-FR' && S.pref.voix && v.find(x => x.voiceURI === S.pref.voix)) || v.find(x => x.lang.replace('_', '-').startsWith(lang.slice(0, 2))) || null; u.rate = lang === 'el-GR' ? .8 : S.pref.debit; u.onend = fin; u.onerror = fin; if (v.length && !u.voice) { avis(lang === 'el-GR' ? "Aucune voix grecque n'est installée sur cet appareil." : "Aucune voix française n'est installée sur cet appareil."); return false; } speechSynthesis.speak(u); return true; }
function tait() { lecture++; if ('speechSynthesis' in window) speechSynthesis.cancel(); $$('.v.lu').forEach(x => x.classList.remove('lu')); }
async function ecouter() {
  if (speechSynthesis.speaking) return tait(); tait(); const [id, c] = S.pos, vs = (await chapitre(id, c)).filter(e => frDe(e, id)), moi = lecture; let i = 0;
  const suite = () => { $$('.v.lu').forEach(x => x.classList.remove('lu')); if (moi !== lecture || i >= vs.length) return; const e = vs[i++], el = document.getElementById('v' + e[0]); el?.classList.add('lu'); el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (!dire(frDe(e, id), 'fr-FR', suite)) tait(); }; suite();
}

/* ---------- Commandes ---------- */
let relit = false; const relire = async () => { const y = scrollY; relit = true; try { await route(); } finally { relit = false; } $$('.v').forEach(x => x.classList.add('vu')); scrollTo(0, y); };
const partage = async t => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); } catch (e) { if (e?.name === 'AbortError') return; const a = document.createElement('textarea'); a.value = t; (boite.open ? boite : document.body).append(a); a.select(); document.execCommand('copy'); a.remove(); } avis('Texte copié.'); };
const citeV = async r => { const e = await verset(r); return `« ${frDe(e, r.slice(0, 3)) || e[1]} » (${nomRef(r)})`; };
const ACT = {
  livres: () => choixLivre(), livre: d => choixLivre(d.x), ferme: () => boite.close(), 'ferme-fiche': fermeFiche, ecouter,
  mode: d => { S.pref.mode = d.x; garde(); fermeFiche(); $$('.choix [data-a=mode]').forEach(x => x.setAttribute('aria-pressed', x.dataset.x === d.x)); curseurs(vue); const y = $('.v.ici')?.id.slice(1); setTimeout(async () => { await vLire(...S.pos); finit(); if (y && y !== '1') document.getElementById('v' + y)?.scrollIntoView({ block: 'center' }); }, bouge() ? 260 : 0); },
  verset: (d, el) => menuVerset(el.closest('.v').dataset.r), traditions: d => boiteTradition(d.r),
  surligne: d => { d.x ? S.sur[d.r] = d.x : delete S.sur[d.r]; garde(); boite.close(); relire(); },
  note: d => { const t = $('#note').value.trim(); t ? S.notes[d.r] = { t, d: Date.now() } : delete S.notes[d.r]; if (garde()) avis(t ? 'Note gardée.' : 'Note effacée.'); boite.close(); relire(); },
  favori: d => { S.fav[d.r] ? delete S.fav[d.r] : S.fav[d.r] = Date.now(); garde(); boite.close(); relire(); },
  copier: async d => partage(await citeV(d.r)),
  pref: d => { S.pref[d.n] = d.x; if (d.n === 'portee') etatQ.t = d.x; garde(); $$(`[data-a=pref][data-n=${d.n}]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.x === d.x)); habille(); curseurs(); },
  bascule: (d, el) => { S.pref[d.n] = !S.pref[d.n]; el.setAttribute('aria-checked', S.pref[d.n]); garde(); habille(); if (d.n === 'son') tinte(700, .08); },
  defaut: () => { if (confirm("Remettre les réglages d'origine ? Vos notes, études et méditations ne changent pas.")) { S.pref = { ...PREF }; garde(); habille(); relire(); } },
  dire: d => { tait(); dire(d.x, 'el-GR'); }, 'essai-voix': () => { tait(); dire('Au commencement était la Parole, et la Parole était avec Dieu.', 'fr-FR'); }, 'fiche-seule': d => ficheMot(+d.x),
  'choix-silence': () => ouvre(`${enTete('Temps de silence')}<div class="rang">${[1, 3, 5, 10, 20, 30, 60].map(n => `<button class="btn" data-a="silence" data-x="${n}">${n} min</button>`).join('')}</div>`), silence: d => silence(+d.x), arret: arretSilence,
  requete: d => { etatQ.q = d.x; $('#q').value = d.x; history.replaceState(null, '', '#/chercher/' + encodeURIComponent(d.x)); lance(); }, oublie: () => { S.recents = []; garde(); relire(); },
  'nouvelle-medit': d => { const m = creeMedit({ type: d.t || 'Méditation', refs: d.r ? [d.r] : [] }); location.hash = '#/meditation/' + m.id; },
  'efface-medit': async d => { if (!confirm('Supprimer cet écrit et ses enregistrements ?')) return; const m = S.medit.find(x => x.id === +d.x); purge = () => { }; arreteVoix(); for (const v of m.voix) await VOIX.ote(v.k).catch(() => { }); S.medit = S.medit.filter(x => x !== m); garde(); location.hash = '#/mediter'; },
  'copie-medit': async d => { const m = S.medit.find(x => x.id === +d.x); partage([m.titre || m.type, dateFr(m.d), ...await Promise.all(m.refs.map(citeV)), m.texte].filter(Boolean).join('\n\n')); },
  'etude-libre': d => { location.hash = '#/etude/' + creeEtude({ titre: d.x }).id; },
  'etude-mot': d => { const g = LEX[d.x][0], e = !d.t && S.etudes.find(x => x.mots.length === 1 && x.mots[0] === g) || creeEtude({ titre: d.t || sensDe(+d.x).split(/[,;:(]/)[0].trim(), mots: [g] }); location.hash = '#/etude/' + e.id; },
  'vers-etude': d => ouvre(`${enTete('Mettre dans une étude')}<button class="btn fort" data-a="range" data-r="${h(d.r)}">Nouvelle étude</button><ul class="liste">${S.etudes.map(e => `<li><button data-a="range" data-r="${h(d.r)}" data-x="${e.id}">${h(e.titre || 'Étude sans titre')}</button></li>`).join('')}</ul>`),
  range: d => { const e = d.x ? trouveE(d.x) : creeEtude(); if (!e.versets.some(v => v.r === d.r)) e.versets.push({ r: d.r, n: '' }); e.m = Date.now(); garde(); if (d.x) { boite.close(); avis('Verset ajouté.'); } else location.hash = '#/etude/' + e.id; },
  'efface-etude': d => { if (confirm('Supprimer cette étude ?')) { purge = () => { }; S.etudes = S.etudes.filter(x => x.id !== +d.x); garde(); location.hash = '#/etudier'; } },
  'copie-etude': async d => { const e = trouveE(d.x); partage([e.titre, e.mots.map(g => `${g} : ${sensDe(lemmeId(g))}`).join('\n'), e.texte, ...await Promise.all(e.versets.map(async v => await citeV(v.r) + (v.n ? '\n' + v.n : '')))].filter(Boolean).join('\n\n')); },
  exporter: exporte, efface: async d => { if (!confirm('Effacer définitivement ? Faites une sauvegarde avant si vous hésitez.')) return; if (d.x === 'medit') for (const m of S.medit) for (const v of m.voix) await VOIX.ote(v.k).catch(() => { }); S[d.x] = Array.isArray(S[d.x]) ? [] : {}; garde(); relire(); },
  installer: async () => { const x = installe; installe = null; x?.prompt(); }
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'); if (a) return ACT[a.dataset.a](a.dataset, a);
  const m = e.target.closest('.m[data-l]'); if (m) { if (m.closest('dialog')) { const [l, k, f] = [+m.dataset.l, +m.dataset.m, m.firstChild.textContent]; boite.close(); return ficheMot(l, k, f); } return m === motActif ? fermeFiche() : ficheMot(+m.dataset.l, +m.dataset.m, m.firstChild.textContent, m); }
  if (e.target.id === 'voile') return fermeFiche();
  const l = e.target.closest('a[href^="#/"]'); if (l) { sens = l.dataset.sens || ''; if (boite.open) boite.close(); if (l.hash === location.hash) route(); }
});
document.addEventListener('keydown', e => {
  if (e.target.matches('.m[data-l],label.btn') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); }
  else if (e.key === 'Escape') { if (!$('#silence').hidden) arretSilence(); else fermeFiche(); }
  else if (e.key === '/' && !e.target.closest('input,textarea,select,dialog')) { e.preventDefault(); location.hash = '#/chercher'; }
  else if (!e.target.closest('input,textarea,select,dialog') && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) $(`.pied [data-sens=${e.key === 'ArrowRight' ? 'droite' : 'gauche'}]`)?.click();
});
/* glisser du doigt : chapitre suivant ou précédent */
let glisse; vue.addEventListener('touchstart', e => { glisse = e.touches.length === 1 && !e.target.closest('.choix,.defile,input,textarea') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
vue.addEventListener('touchend', e => { if (!glisse || !$('.pied') || String(getSelection())) return; const t = e.changedTouches[0], x = t.clientX - glisse[0], y = t.clientY - glisse[1]; if (Math.abs(x) > 90 && Math.abs(y) < 50) $(`.pied [data-sens=${x < 0 ? 'droite' : 'gauche'}]`)?.click(); }, { passive: true });

/* ---------- Navigation ---------- */
let tour = 0;
async function route() {
  const [, v = 'accueil', ...p] = location.hash.split('/'), moi = ++tour; purge(); purge = () => { };
  if (boite.open) boite.close(); fermeFiche(); tait(); if (minu) arretSilence();
  if (bouge() && !relit && vue.children.length) { vue.className = vue.className.replace(/entre|droite|gauche/g, '') + ' sort'; await new Promise(r => setTimeout(r, 120)); if (moi !== tour) return; }
  vue.className = ''; const on = { mot: 'etudier', etude: 'etudier', meditation: 'mediter', traditions: 'accueil', reglages: '', apropos: '' }[v] ?? v;
  const av = $('#nav a[aria-current]'), ap = $(`#nav a[data-v="${on}"]`); av?.removeAttribute('aria-current'); ap?.setAttribute('aria-current', 'page'); if (!relit) { if (bouge()) Fils.saut(av, ap); Flux.elan(1); }
  Flux.etat.gain = { lire: .75, chercher: .8, etude: .7, meditation: .7, reglages: .7, apropos: .6 }[v] ?? 1; Flux.etat.sol = { accueil: 1, mediter: .9, etudier: .8, carnet: .8, chercher: .5, meditation: .5 }[v] ?? 0;
  try {
    if (v !== 'lire') scrollTo(0, 0); const F = { accueil: vAccueil, lire: () => p[0] ? vLire(p[0], p[1], p[2] && decodeURIComponent(p[2])) : vLire(...S.pos), chercher: () => vChercher(p.join('/')), etudier: vEtudier, etude: () => vEtude(p[0]), mot: () => vMot(p[0]), traditions: vTraditions, mediter: vMediter, meditation: () => vMeditation(p[0]), carnet: vCarnet, reglages: () => vReglages(p[0]), apropos: vApropos };
    const fini = (F[v] || vAccueil)(); /* l'entrée en scène n'attend pas les calculs longs */
    const scene = () => { if (moi !== tour) return; finit(); if (!relit && bouge()) { [...vue.children].forEach((x, i) => x.style.setProperty('--i', Math.min(i, 12))); vue.querySelectorAll(':scope>*,.arbre>*').forEach(x => x.classList.toggle('grand', x.offsetHeight > 420)); vue.classList.add('entre'); if (sens) vue.classList.add(sens); sens = ''; } };
    if (v === 'lire') { await fini; scene(); } else { await Promise.race([fini, new Promise(r => setTimeout(r, 90))]); scene(); await fini; if (moi === tour) finit(); }
  } catch (err) { console.error(err); if (moi === tour) vue.innerHTML = `<div class="pan"><p>Ce contenu n'a pas pu être chargé.</p><p>Si vous êtes hors ligne, reconnectez-vous une fois pour finir le téléchargement des textes. Sinon, vérifiez que le dossier « data » accompagne bien l'application.</p><button class="btn" onclick="location.reload()">Réessayer</button></div>`; }
}

/* ---------- Hors ligne et installation ---------- */
let installe = null, etatHL = location.protocol === 'file:' ? "L'application est ouverte depuis ce dossier : tout est déjà disponible hors ligne." : 'Préparation…';
const noteHL = t => { etatHL = t; const e = $('#hl'); if (e) e.textContent = t; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installe = e; });
async function horsLigne() {
  if (location.protocol === 'file:') return;
  if (!('serviceWorker' in navigator)) return noteHL("Le mode hors ligne demande une adresse sécurisée (https).");
  try {
    await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; navigator.storage?.persist?.();
    const c = await caches.open('septante-' + VERSION_APP), F = ['lexique', 'traductions', 'occurrences', ...I.livres.map(b => 'livres/' + b.id), ...I.heb.map(b => 'hebreu/' + b), ...Array.from({ length: 24 }, (_, i) => 'definitions/' + i)].map(x => `data/${x}.js`); let n = 0;
    const file = [...F]; await Promise.all([1, 2, 3].map(async () => { for (let f; f = file.shift();) { if (!await c.match(f)) { const r = await fetch(f); if (!r.ok) throw new Error(f); await c.put(f, r); } noteHL(`Téléchargement des textes : ${Math.round(100 * ++n / F.length)} %`); } }));
    noteHL("Toute la Bible est sur cet appareil. L'application fonctionne sans Internet.");
  } catch (e) { noteHL('Téléchargement incomplet. Il reprendra à la prochaine ouverture avec Internet.'); }
}
addEventListener('pagehide', () => purge());
/* un autre onglet a écrit : on reprend sa version au lieu de l'écraser */
addEventListener('storage', e => { if (e.key !== 'septante' || !e.newValue) return; try { const x = JSON.parse(e.newValue); S = { ...structuredClone(VIDE), ...x, pref: { ...PREF, ...x.pref } }; habille(); purge = () => { }; if (I && !enreg) relire(); } catch { } });

(async () => {
  $$('#nav [data-ic]').forEach(e => e.innerHTML = ic(IC[e.dataset.ic])); Flux.init($('#fond')); habille();
  try { [I, LEX] = await Promise.all([charge('index'), charge('lexique')]); } catch { vue.innerHTML = '<div class="pan"><p>Les textes sont introuvables.</p><p>Le dossier « data » doit rester à côté du fichier index.html.</p></div>'; return; }
  I.livres.forEach(b => LIV[b.id] = b); if (!LIV[S.pos[0]]) S.pos = VIDE.pos; reprise();
  addEventListener('hashchange', route); await route(); horsLigne(); setTimeout(() => Cherche.prepare().catch(() => { }), 2500);
})();
