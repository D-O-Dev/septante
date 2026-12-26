/* Outils pour le grec : translittération, grammaire en toutes lettres, normalisation. */
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ς/g, 'σ').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
const nettoieGrec = s => s.replace(/[.,;:·;!?()[\]«»"—]/g, '');
const TR = { α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'ê', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'u', φ: 'ph', χ: 'kh', ψ: 'ps', ω: 'ô' };
function translit(mot) {
  const d = nettoieGrec(mot).normalize('NFD'), rude = /^[^\u0314]{0,3}\u0314/.test(d.slice(0, 5));
  let b = sansAccent(mot).replace(/[^α-ω᾽’']/g, '');
  b = b.replace(/γ(?=[γκξχ])/g, 'n').replace(/([αεοη])υ/g, '$1w').split('').map(c => c === 'w' ? 'u' : TR[c] ?? c).join('').replace(/ou/g, 'ou').replace(/(^|[^aeoê])u/g, '$1y');
  if (rude) b = b[0] === 'r' ? 'rh' + b.slice(1) : 'h' + b;
  return b.replace(/[᾽’]/g, "'");
}
const G = {
  pos: { 'N-': 'nom', NP: 'nom propre', 'A-': 'adjectif', 'V-': 'verbe', 'C-': 'conjonction', CC: 'conjonction de condition', 'D-': 'adverbe', 'P-': 'préposition', 'I-': 'interjection', 'X-': 'particule', XN: 'particule négative', XI: 'particule interrogative', RA: 'article défini', RP: 'pronom personnel', RD: 'pronom démonstratif', RR: 'pronom relatif', RI: 'pronom interrogatif ou indéfini', RX: 'pronom indéfini', RF: 'pronom réfléchi', RC: 'pronom réciproque', RK: 'pronom corrélatif', RQ: 'pronom corrélatif', RS: 'pronom possessif', FH: 'mot hébreu', FA: 'mot araméen' },
  pers: { 1: '1re personne', 2: '2e personne', 3: '3e personne', Z: '1re personne du singulier ou 3e du pluriel (même forme)' },
  temps: { P: 'présent', I: 'imparfait', F: 'futur', A: 'aoriste', X: 'parfait', Y: 'plus-que-parfait' },
  voix: { A: 'actif', M: 'moyen', P: 'passif', E: 'moyen ou passif', D: 'moyen (déponent)', O: 'passif (déponent)', N: 'moyen ou passif (déponent)' },
  mode: { I: 'indicatif', D: 'impératif', S: 'subjonctif', O: 'optatif', N: 'infinitif', P: 'participe' },
  cas: { N: 'nominatif', G: 'génitif', D: 'datif', A: 'accusatif', V: 'vocatif', X: 'nominatif ou accusatif' },
  nb: { S: 'singulier', P: 'pluriel' },
  genre: { M: 'masculin', F: 'féminin', N: 'neutre', B: 'masculin ou neutre' },
  deg: { C: 'comparatif', S: 'superlatif' }
};
const EXPL = {
  temps: { P: "Présent : l'action est vue en cours, habituelle ou répétée.", I: "Imparfait : action passée vue dans sa durée, ou répétée.", F: "Futur : action à venir, parfois un ordre solennel, surtout dans la Loi.", A: "Aoriste : action vue d'un seul bloc, sans insister sur sa durée ; souvent un fait passé à l'indicatif.", X: "Parfait : action accomplie dont le résultat demeure.", Y: "Plus-que-parfait : action déjà accomplie dans le passé, avec un résultat durable alors." },
  voix: { M: "Moyen : le sujet agit en étant lui-même concerné par l'action.", P: "Passif : le sujet subit ou reçoit l'action ; quand l'auteur n'est pas nommé, il s'agit souvent de Dieu." , E: "Moyen ou passif : la forme est la même, le contexte décide." },
  mode: { D: "Impératif : ordre, demande ou prière.", S: "Subjonctif : but, éventualité ou exhortation.", O: "Optatif : souhait.", N: "Infinitif : l'action elle-même, souvent un but ou un complément.", P: "Participe : verbe employé comme adjectif, « celui qui… » ou « en faisant… »." },
  cas: { N: "Nominatif : c'est le sujet, ou l'attribut du sujet.", G: "Génitif : appartenance, origine ou complément, souvent « de ».", D: "Datif : destinataire, moyen ou lieu, souvent « à », « par », « dans ».", A: "Accusatif : complément d'objet direct, ou but après certaines prépositions.", V: "Vocatif : on s'adresse à quelqu'un.", X: "Au neutre, sujet et complément d'objet ont la même forme ; le contexte décide." }
};
function grammaire(m) {
  if (!m) return null;
  const [p, a, t, v, o, c, n, g, d] = [m.slice(0, 2), ...m.slice(2)], e = [], x = [];
  const add = (k, val) => { if (G[k][val]) e.push(G[k][val]); };
  add('pos', p);
  if (p === 'V-') { add('mode', o); add('temps', t); add('voix', v); add('pers', a); } else add('pers', a);
  add('cas', c); add('genre', g); add('nb', n); add('deg', d);
  if (p === 'V-') for (const [k, val] of [['temps', t], ['voix', v], ['mode', o]]) if (EXPL[k][val]) x.push(EXPL[k][val]);
  if (EXPL.cas[c] && p !== 'P-') x.push(EXPL.cas[c]);
  return { txt: e, expl: x };
}
/* Numéro du psaume dans les Bibles traduites de l'hébreu */
function psaumeHebreu(n) {
  n = +n;
  if (n <= 8 || n >= 148 && n <= 150) return String(n);
  if (n === 9) return '9 et 10'; if (n === 113) return '114 et 115'; if (n === 114) return '116.1-9'; if (n === 115) return '116.10-19';
  if (n === 146) return '147.1-11'; if (n === 147) return '147.12-20'; if (n === 151) return '';
  return String(n + 1);
}
