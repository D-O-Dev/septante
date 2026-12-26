/* La pierre comme langage : elle donne la lumière (a, b, d), la nuit (c), la taille des boîtes (r, k) et le tracé des fils (v). Elle n'est jamais dessinée. */
'use strict';
/* a : vive, b : éclat, d : seconde lumière (dispersion), c : nuit. t : famille de taille. r : angles des boîtes. n : côtés du noyau.
   v : [convergence, angles vifs, volume, ampleur, torsion, onde, inclinaison] des fils */
const PIERRES = {
  diamant: { n: 'Diamant', t: 'facette', r: [24, 6, 24, 6], n2: 8, a: '#5fc4ff', b: '#eefaff', d: '#ff9a4a', c: '#04070d', v: [1, 0, .75, .95, 1.6, .5, 0] },
  saphir: { n: 'Saphir', t: 'facette', r: [6, 26, 6, 26], n2: 6, a: '#3d7bff', b: '#cfe0ff', d: '#35e0ff', c: '#03060f', v: [1, 0, .9, .85, 2.4, .4, 0] },
  peridot: { n: 'Péridot', t: 'stele', r: [20, 20, 6, 6], n2: 4, a: '#a8e026', b: '#f2ffc4', d: '#ffd23d', c: '#060904', v: [1, .75, .1, 1, .3, .15, 0] },
  emeraude: { n: 'Émeraude', t: 'stele', r: [18, 18, 18, 18], n2: 8, a: '#1fd98a', b: '#c6ffe4', d: '#2cb6ff', c: '#030a08', v: [1, 1, 0, 1, 0, 0, 0] },
  amethyste: { n: 'Améthyste', t: 'facette', r: [6, 28, 6, 28], n2: 6, a: '#a865ff', b: '#f0dfff', d: '#ff6ac8', c: '#08040f', v: [1, 0, 1, .9, 3.4, .5, 0] },
  topaze: { n: 'Topaze impériale', t: 'stele', r: [6, 6, 22, 22], n2: 5, a: '#ff9430', b: '#ffe9c4', d: '#ff5c7a', c: '#0b0603', v: [1, .8, .15, .95, .4, .1, .25] },
  sardonyx: { n: 'Sardonyx', t: 'galet', r: [30, 24, 34, 22], n2: 0, a: '#ff7431', b: '#ffeede', d: '#4fb6ff', c: '#0b0503', v: [.7, 0, .05, 1.05, .2, 1.5, .08] },
  cornaline: { n: 'Cornaline', t: 'galet', r: [26, 34, 24, 32], n2: 0, a: '#ff5638', b: '#ffd9cb', d: '#ffb13d', c: '#0c0403', v: [.8, 0, .25, .9, .6, 1.3, -.12] },
  rubis: { n: 'Rubis', t: 'facette', r: [22, 22, 6, 22], n2: 7, a: '#ff3d6a', b: '#ffd8e1', d: '#b06bff', c: '#0c0307', v: [1, 0, .85, .85, 2.8, .4, 0] },
  jaspe: { n: 'Jaspe', t: 'galet', r: [34, 22, 28, 26], n2: 0, a: '#e29058', b: '#fff0d2', d: '#6fce9a', c: '#090604', v: [.6, .1, .1, 1, .3, 1.2, .1] },
  aigue: { n: 'Aigue-marine', t: 'stele', r: [6, 20, 20, 6], n2: 6, a: '#2fd8e6', b: '#dcfdff', d: '#4c8dff', c: '#03090b', v: [.85, .1, .5, .9, 1.2, 1.1, 0] },
  jacinthe: { n: 'Jacinthe', t: 'facette', r: [26, 6, 6, 26], n2: 8, a: '#ff8244', b: '#ffe6d2', d: '#ffd84d', c: '#0b0503', v: [1, .3, .8, .9, 2, .3, 0] },
  chrysoprase: { n: 'Chrysoprase', t: 'galet', r: [24, 30, 36, 24], n2: 0, a: '#4fe3a4', b: '#e2fff1', d: '#43c8ff', c: '#030a07', v: [.8, 0, .4, .9, .9, 1, 0] },
  calcedoine: { n: 'Calcédoine', t: 'galet', r: [28, 28, 22, 34], n2: 0, a: '#90b4f4', b: '#f3f7ff', d: '#cf9dff', c: '#05070d', v: [.7, 0, .3, 1, .6, 1.2, -.08] },
  opale: { n: 'Opale', t: 'galet', r: [36, 24, 32, 26], n2: 0, a: '#6cf0dc', b: '#fff2fb', d: '#ff8bd6', c: '#05060d', v: [.9, 0, .8, 1, 2, 1, 0] },
  perle: { n: 'Perle', t: 'perle', r: [28, 28, 28, 28], n2: 0, a: '#efcdb4', b: '#fffaf4', d: '#9fc3ff', c: '#080708', v: [.85, 0, .6, .8, 1, .7, 0] }
};
const PIERRE_GROUPE = { 'Loi': 'saphir', 'Histoire': 'jaspe', 'Poésie et sagesse': 'aigue', 'Prophètes': 'cornaline', 'Évangiles': 'rubis', 'Actes': 'jacinthe', 'Lettres de Paul': 'chrysoprase', 'Autres lettres': 'calcedoine', 'Apocalypse': 'opale' };
const BISEAU = !!globalThis.CSS?.supports?.('corner-shape', 'bevel');
/* gravure fine au fond des boîtes, propre à chaque famille de taille */
const GRAVURE = {
  facette: 'linear-gradient(118deg,transparent 71%,var(--gr) 71% calc(71% + 1px),transparent 0),linear-gradient(64deg,transparent 78%,var(--gr) 78% calc(78% + 1px),transparent 0),linear-gradient(152deg,transparent 55%,var(--gr) 55% calc(55% + 1px),transparent 0)',
  stele: 'repeating-linear-gradient(90deg,var(--gf) 0 1px,transparent 1px 11px)',
  galet: 'repeating-radial-gradient(ellipse 130% 170% at 112% -30%,transparent 0 17px,var(--gr) 18px 19px,transparent 20px 31px,var(--gf) 32px 33px,transparent 34px 52px)',
  perle: 'repeating-radial-gradient(circle at 100% 0,transparent 0 25px,var(--gf) 26px 27px,transparent 28px 40px)'
};
const styleDe = n => { const p = PIERRES[n], bis = p.t === 'facette' || p.t === 'stele'; return { a: p.a, b: p.b, c: p.c, d: p.d, r: p.r.map(x => (bis && !BISEAU ? Math.round(x * .7) : x) + 'px').join(' '), cs: bis ? 'bevel' : 'round', g: GRAVURE[p.t] }; };

/* ---------- Cœur : une seule boucle pour tout ce qui bouge ---------- */
const Coeur = (() => { const F = new Set(); let on = false, d = 0; const pas = t => { const s = Math.min(.05, (t - d) / 1000); d = t; for (const f of F) if (f(s, t) === false) F.delete(f); if (F.size) requestAnimationFrame(pas); else on = false; }; return f => { F.add(f); if (!on) { on = true; d = performance.now(); requestAnimationFrame(pas); } }; })();

/* ---------- Le champ de fils, en arrière-plan ---------- */
const Flux = (() => {
  const rvb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255), NF = 72, NS = 120, NP = 420, GX = 96, GZ = 22;
  const etat = { nom: 'diamant', mvt: 1, jour: false, braises: 1, gain: 1, sol: 0, souffle: 0, foyer: null, papier: [.97, .972, .98] };
  const COMMUN = `precision highp float;uniform vec4 V,W;uniform vec3 F;uniform vec2 L;uniform float T,X,I;uniform vec3 O[4];
  vec3 pos(float s,float id,float r){float H=length(vec2(X,1.))*1.75,x=(s*2.-1.)*H,e=abs(x),k=.42*X+.3;
    float t=clamp((e-.13-r*.5*V.y*k)/(k*(1.25-.55*V.y)),0.,1.),env=mix(t*t*(3.-2.*t),t,V.y);env=mix(1.,max(env,.035),V.x);
    float g=id*2.-1.,a=id*6.2832+W.x*x+T*.16;vec2 q=mix(vec2(g*V.w*1.15,(r-.5)*.5),vec2(cos(a),sin(a))*V.w*(.3+.75*r),V.z)*env;
    q.x+=W.y*(sin(x*2.3+g*2.6+T*.55)*.085+sin(x*5.1-T*.8+r*6.)*.022)*(.25+env);
    float c=cos(I),n=sin(I);vec2 p=vec2(c*x-n*q.x,n*x+c*q.x);float z=1./(1.-q.y*.42);p=F.xy+p*mix(1.,z,.8);
    vec2 d=p-L;p+=d*exp(-dot(d,d)*7.)*.34*F.z;
    for(int i=0;i<4;i++){vec2 u=p-O[i].xy;float l=length(u),b=O[i].z;if(b<1.5)p+=u/(l+.02)*sin((l-b*1.7)*15.)*exp(-abs(l-b*1.7)*7.)*(1.-b/1.5)*.075;}
    return vec3(p,q.y);}`;
  const FIL_V = `${COMMUN}attribute vec4 q;uniform vec2 R;uniform float E;varying vec4 v;varying float z,m;
  void main(){float s=q.x,id=q.y,r=q.z;vec3 p=pos(s,id,r),n=pos(s+.004,id,r);vec2 a=vec2(p.x/X,p.y),b=vec2(n.x/X,n.y),d=normalize((b-a)*R+1e-6);
    float w=(r>.86?5.5:3.6)*E;gl_Position=vec4(a+vec2(-d.y,d.x)*q.w*w/R*2.,0.,1.);v=vec4(s,q.w,id,r);z=p.z;float k=.42*X+.3;m=.1+.9*smoothstep(.1*k,1.*k,length(p.xy-F.xy));}`;
  const FIL_F = `precision highp float;varying vec4 v;varying float z,m;uniform vec3 A,B,D;uniform float T,G,J;
  void main(){float r=v.w,f=fract(v.x*(1.5+r*1.4)-T*(.085+.11*fract(r*7.3))+r*13.),u=(f-.991)*110.,t=pow(f,16.)*smoothstep(1.,.99,f),l=exp(-u*u-v.y*v.y*5.),c=exp(-v.y*v.y*9.),h=exp(-v.y*v.y*2.4)-.09;
    float p=.45+.75*(z+.6);vec3 col=mix(A,D,smoothstep(.38,.66,v.x+.05*sin(v.z*40.)));
    float i=c*(.13+.3*r*r)*p+c*t*1.25+h*t*.3+l*1.1;i*=m;col=mix(col,B,clamp(t*.4+l,0.,1.)*(1.-J));
    if(J>.5){col*=.72;i=min(1.,i*1.15);}gl_FragColor=vec4(col,clamp(i,0.,1.)*G*smoothstep(0.,.06,v.x)*smoothstep(1.,.94,v.x));}`;
  const PT_V = `${COMMUN}attribute vec3 q;uniform float E;varying float o,h;
  void main(){float s=fract(q.x+T*(.018+.03*q.z));vec3 p=pos(s,q.y,q.z);float a=q.x*50.;p.xy+=vec2(cos(a+T*.4),sin(a*1.7+T*.3))*.045*q.z;gl_Position=vec4(p.x/X,p.y,0.,1.);gl_PointSize=(1.6+4.2*pow(fract(q.x*37.),6.)+p.z*1.4)*E*1.6;o=(.35+.65*sin(T*1.8+a)*.5+.5)*(.5+p.z*.5);h=s;}`;
  const PT_F = `precision highp float;varying float o,h;uniform vec3 A,B,D;uniform float G,J;void main(){vec2 d=gl_PointCoord-.5;float c=exp(-dot(d,d)*18.)-.02;gl_FragColor=vec4(mix(mix(A,D,smoothstep(.4,.6,h)),B,.45*(1.-J)),max(0.,c)*o*G);}`;
  const SOL_V = `precision highp float;attribute vec2 q;uniform float T,X,E;uniform vec2 L;uniform vec3 O[4];varying float o,h;
  void main(){float z=q.y,x=(q.x*2.-1.)*(1.25+1.1*z)*max(X,.8);float y=sin(x*1.7+T*.5)*.13+sin(x*3.1-T*.62+z*4.)*.07+sin(z*7.+T*.8+x)*.05;float k=1./(1.+z*1.5);vec2 p=vec2(x*k*1.1,-1.02+z*k*1.15+y*k*(.6+z));
    vec2 d=p-L;p.y+=exp(-dot(d,d)*9.)*.12;for(int i=0;i<4;i++){float l=length(p-O[i].xy),b=O[i].z;if(b<1.5)p.y+=sin((l-b*1.7)*13.)*exp(-abs(l-b*1.7)*6.)*(1.-b/1.5)*.09;}
    gl_Position=vec4(p.x/X,p.y,0.,1.);gl_PointSize=E*(1.2+2.4*k*k);o=(.25+2.6*max(0.,y+.08))*(1.-z*.75);h=q.x;}`;
  const FOND_V = 'attribute vec2 q;varying vec2 u;void main(){u=q;gl_Position=vec4(q,0.,1.);}';
  const FOND_F = `precision highp float;varying vec2 u;uniform vec3 A,D,C,F;uniform float X,J,G,T;void main(){vec2 p=u*vec2(X,1.),d=p-F.xy;float l=dot(d,d);vec3 c=C+A*(exp(-l*2.2)*.17+exp(-l*18.)*.10)*(.5+.5*G)+D*exp(-dot(p-vec2(X,-.9),p-vec2(X,-.9))*1.1)*.07;
    float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);if(J>.5)c=mix(C,mix(C,A,.35),exp(-l*1.4)*.55);gl_FragColor=vec4(c+(n-.5)*.012,1.);}`;
  let cv, gl, P = {}, tm = 20, q = 1, brins = 1, moy = 16, nd = 0, saute = 0, ry = .3, cible = [9, 9], lum = [9, 9], ici = [0, .2], elan = 0, k = 0, C, attr = 0, mesure = 0, but = [0, .2], sale = true, marche = false, logiciel = false, reprises = 0;
  const O = [[0, 0, 9], [0, 0, 9], [0, 0, 9], [0, 0, 9]];
  const couleurs = n => { const p = PIERRES[n]; return { A: rvb(p.a), B: rvb(p.b), C: rvb(p.c), D: rvb(p.d), v: [...p.v] }; }, vers = (x, y, k) => x.forEach((v, i) => x[i] = v + (y[i] - v) * k);
  function prog(vs, fs, donnees, taille) {
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(donnees), gl.STATIC_DRAW); const c = {}; return { p, b, taille, n: donnees.length / taille, u: n => c[n] ??= gl.getUniformLocation(p, n) };
  }
  function init(canvas) {
    cv = canvas; C = couleurs(etat.nom);
    try {
      gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw 0;
      const d = gl.getExtension('WEBGL_debug_renderer_info'); logiciel = /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (logiciel) { q = .5; brins = .4; }
      const f = [], pt = [], so = [], al = x => { const s = Math.sin(x * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
      for (let i = 0; i < NF; i++) { const id = (i * .61803) % 1, r = al(i); for (let j = 0; j < NS; j++) { const a = j / NS, b = (j + 1) / NS; for (const [s, c] of [[a, -1], [a, 1], [b, -1], [b, -1], [a, 1], [b, 1]]) f.push(s, id, r, c); } }
      for (let i = 0; i < NP; i++) pt.push(al(i + 500), (i * .61803) % 1, al(i + 900)); for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) so.push(x / (GX - 1), z / (GZ - 1));
      P = { fond: prog(FOND_V, FOND_F, [-1, -1, 3, -1, -1, 3], 2), fil: prog(FIL_V, FIL_F, f, 4), pt: prog(PT_V, PT_F, pt, 3), sol: prog(SOL_V, PT_F, so, 2) }; gl.enableVertexAttribArray(0); gl.enable(gl.BLEND);
    } catch (e) { if (e) console.warn(e); gl = null; cv.hidden = true; return; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; cv.hidden = true; });
    taille(); addEventListener('resize', () => { taille(); mesure = 0; reveil(); });
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') cible = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; }, { passive: true }); addEventListener('scroll', () => { if (!etat.mvt) reveil(); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reveil(); }); reveil();
  }
  function taille() { if (!cv) return; const d = Math.min(1.5, devicePixelRatio || 1) * q; cv.width = Math.max(2, innerWidth * d | 0); cv.height = Math.max(2, innerHeight * d | 0); }
  function reveil() { sale = true; if (marche || !gl) return; marche = true; Coeur(pas); }
  function passe(x, mode, n) {
    const { p, u } = x; gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, x.b); gl.vertexAttribPointer(0, x.taille, gl.FLOAT, false, 0, 0); const X = innerWidth / innerHeight, v = C.v, souf = etat.souffle ? .78 + .3 * Math.sin(tm * .7) : 1;
    gl.uniform1f(u('X'), X); gl.uniform1f(u('T'), tm); gl.uniform3f(u('F'), ici[0] * X, ici[1], etat.mvt ? 1 : 0); gl.uniform1f(u('G'), x === P.fond ? etat.gain : x === P.sol ? etat.sol * (etat.jour ? .55 : .8) : x === P.pt ? etat.gain * etat.braises : etat.gain * (etat.jour ? .8 : 1) * (1 + elan * .5)); gl.uniform1f(u('J'), etat.jour ? 1 : 0);
    gl.uniform4f(u('V'), v[0], v[1], v[2], v[3] * souf * (1 + elan * .22)); gl.uniform4f(u('W'), v[4], v[5], 0, 0); gl.uniform1f(u('I'), v[6]); gl.uniform2f(u('L'), lum[0] * X, lum[1]); gl.uniform2f(u('R'), cv.width, cv.height); gl.uniform1f(u('E'), cv.height / innerHeight); gl.uniform3fv(u('O[0]'), O.flatMap(o => [o[0] * X, o[1], o[2]]));
    gl.uniform3f(u('A'), ...C.A); gl.uniform3f(u('B'), ...C.B); gl.uniform3f(u('D'), ...C.D); const jo = etat.jour ? etat.papier : C.C; gl.uniform3f(u('C'), ...jo); gl.drawArrays(mode, 0, n);
  }
  function pas(s, t) {
    if (!gl || document.hidden) return marche = false; const dt = s * 1000; if (logiciel && (saute = !saute)) return;
    /* le foyer des fils est le noyau de la page : on mesure sa place, puis on suit le défilement sans délai */
    if (t - mesure > 350 || !mesure) { mesure = t; const e = etat.foyer; if (e?.isConnected) { let x = e.offsetWidth / 2, y = e.offsetHeight / 2, n = e; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } but = [x / innerWidth * 2 - 1, y / innerHeight * 2]; } else but = [0, .8]; }
    const z = couleurs(etat.nom), m = etat.mvt > 0, a = m ? Math.min(1, s * 3) : 1; for (const n of ['A', 'B', 'C', 'D', 'v']) vers(C[n], z[n], a); vers(ici0, but, m ? Math.min(1, s * 4) : 1); ici = [ici0[0], etat.souffle ? .12 : Math.min(1.02, 1 - ici0[1] + scrollY / innerHeight * 2)];
    elan *= Math.exp(-s * 2.6); tm += s * etat.mvt * (1 + elan * 9); vers(lum, cible, Math.min(1, s * 7)); for (const o of O) o[2] += s * 1.15;
    gl.viewport(0, 0, cv.width, cv.height); gl.blendFunc(gl.ONE, gl.ZERO); passe(P.fond, gl.TRIANGLES, 3); etat.jour ? gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA) : gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    if (etat.sol > .02) passe(P.sol, gl.POINTS, P.sol.n); passe(P.fil, gl.TRIANGLES, Math.round(NF * brins) * NS * 6); if (etat.braises) passe(P.pt, gl.POINTS, Math.round(NP * brins));
    if (!m) { if (sale) { sale = false; mesure = 0; return; } return marche = false; }
    /* cadence : on allège l'image avant de laisser tomber une seule image par seconde */
    moy += (dt - moy) * .05; if (++nd > 90) { nd = 0; if (moy > 19.5 && (q > .5 || brins > .4)) { if (q > .5) q = Math.max(.5, q * .8); else brins = Math.max(.4, brins * .75); taille(); } else if (moy < 17.2 && q < 1 && !logiciel && reprises < 4) { reprises++; q = Math.min(1, q * 1.25); taille(); } }
  }
  const ici0 = [0, .8];
  return { init, etat, reveil, poseNom(n) { etat.nom = n; reveil(); }, onde(x, y) { if (etat.mvt) O[k++ % 4] = [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, 0]; }, elan(v = 1) { if (etat.mvt) elan = Math.max(elan, v); }, foyer(e) { etat.foyer = e; mesure = 0; reveil(); }, get mesures() { return { q, brins, moy, gl: !!gl, logiciel }; } };
})();

/* ---------- Fils entre les éléments de la page ---------- */
const Fils = (() => {
  const NS = 'http://www.w3.org/2000/svg'; let actif = true, bouge = true; const RO = new ResizeObserver(L => { for (const x of L) demande(x.target); }), file = new Set(); let prevu = 0;
  const demande = e => { file.add(e); prevu ||= requestAnimationFrame(() => { prevu = 0; for (const x of file) if (x.isConnected) dessine(x); file.clear(); }); };
  /* la place d'un élément se lit hors transformation : les fils restent justes pendant les animations */
  const place = (e, r) => { let x = 0, y = 0, n = e; while (n && n !== r) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight }; };
  /* angles cassés à 45° pour les pierres à facettes, courbes pour les galets */
  const adoucis = (P, r, rond) => { const o = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, d1 / 2, d2 / 2); if (k < 1) { o.push(b); continue; } const u = [b[0] + (a[0] - b[0]) * k / d1, b[1] + (a[1] - b[1]) * k / d1], v = [b[0] + (c[0] - b[0]) * k / d2, b[1] + (c[1] - b[1]) * k / d2]; if (rond) for (let j = 0; j <= 5; j++) { const t = j / 5, m = 1 - t; o.push([m * m * u[0] + 2 * m * t * b[0] + t * t * v[0], m * m * u[1] + 2 * m * t * b[1] + t * t * v[1]]); } else o.push(u, v); } o.push(P.at(-1)); return o; };
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; }, chemin = P => 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
  /* une comète : seule sa transformation change, la carte graphique s'en charge */
  function comete(hote, P, o = {}) {
    if (!bouge) return null; const c = document.createElement('i'); c.className = 'com' + (o.cl ? ' ' + o.cl : ''); if (o.t) c.style.cssText = o.t; const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = D.at(-1); if (L < 8) return null; const part = o.part ?? .72, K = []; let av = 0;
    for (let i = 0; i < P.length - 1; i++) { let g = Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]) * 180 / Math.PI; if (i) { while (g - av > 180) g -= 360; while (g - av < -180) g += 360; } av = g; const f = (p, t, op) => ({ transform: `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) rotate(${g.toFixed(1)}deg)`, offset: Math.min(1, t * part), opacity: op }); K.push(f(P[i], D[i] / L, !i && !o.boucle ? 0 : 1)); if (!i && !o.boucle && D[1] > 24) K.push(f([P[0][0] + (P[1][0] - P[0][0]) * 12 / D[1], P[0][1] + (P[1][1] - P[0][1]) * 12 / D[1]], 12 / L, 1)); K.push(f(P[i + 1], D[i + 1] / L, i === P.length - 2 && !o.boucle ? 0 : 1)); }
    if (part < 1) K.push({ ...K.at(-1), offset: 1 }); hote.append(c); const A = c.animate(K, { duration: L / (o.v || 260) * 1000 / part, delay: o.delai || 0, iterations: o.fois || Infinity, fill: 'backwards' }); if (o.fois) A.onfinish = () => c.remove(); return c;
  }
  function dessine(R) {
    R.querySelectorAll(':scope>svg.fils,:scope>.com').forEach(x => x.remove()); if (!actif) return; const W = R.clientWidth, H = R.clientHeight; if (!W || !H) return; const S = el('svg', { class: 'fils', width: W, height: H, viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }), rond = getComputedStyle(R).getPropertyValue('--cs').trim() === 'round', com = [];
    const fil = (P, t, o = {}) => { P = adoucis(P, o.r ?? 14, rond); const g = el('g', t ? { style: t } : {}); g.append(el('path', { d: chemin(P), class: 'halo' }), el('path', { d: chemin(P) })); const z = P.at(-1), a = P[0]; if (o.a !== 0) g.append(el('circle', { cx: a[0], cy: a[1], r: 3 })); if (o.z !== 0) g.append(el('circle', { cx: z[0], cy: z[1], r: 4 })); S.append(g); if (o.com !== 0) com.push([P, { t, delai: o.delai, v: o.v, part: o.part }]); };
    const t = e => { const p = e.closest('.pi'); return p && R.contains(p) ? p.getAttribute('style') : ''; };
    if (R.dataset.fils === 'arbre') { const N = [...R.querySelectorAll('.noeud')].filter(e => e.offsetParent); let y0 = 4; const x = R.clientWidth < 600 ? 7 : 13; N.forEach((n, i) => { const p = place(n, R), y = p.y + Math.min(40, p.h / 2); fil([[x, y0], [x, y], [p.x, y]], t(n), { a: i ? 0 : 1, delai: i * 420, com: i < 14 ? 1 : 0, part: .5 }); y0 = y - 14; }); }
    else if (R.dataset.fils === 'etoile') { const c = place(R.querySelector('.noyau'), R), cx = c.x + c.w / 2, cy = c.y + c.h / 2, N = [...R.querySelectorAll('.salle')], P = N.map(n => place(n, R)), large = P.some(p => p.x + p.w < c.x - 20) && P.some(p => p.x > c.x + c.w); let g = 0, d = 0;
      P.forEach((p, i) => { const s = t(N[i]), y = p.y + p.h / 2, gau = p.x + p.w / 2 < cx; if (large) { const j = gau ? g++ : d++, rc = c.w * .46, ye = cy + (j - 1) * rc * .62, dx = Math.sqrt(Math.max(0, rc * rc - (ye - cy) ** 2)), bord = gau ? p.x + p.w : p.x, but = gau ? cx - dx : cx + dx, voie = bord + (gau ? 1 : -1) * (24 + j * 20); fil(gau ? [[bord, y], [voie, y], [voie, ye], [but, ye]] : [[but, ye], [voie, ye], [voie, y], [bord, y]], s, { delai: i * 380, r: 22 }); }
        else { const xs = cx + (gau ? -4 : 4); const ac = place(R.querySelector('.accueil .pan'), R); fil([[xs, ac.y + ac.h], [xs, y], [gau ? p.x + p.w : p.x, y]], s, { delai: i * 380, r: 10, a: 0 }); } }); }
    else if (R.dataset.fils === 'croise') { const B = [...R.querySelectorAll(':scope>.bloc')], P0 = B.map(b => place(b, R)), P = P0.length === 3 && P0[1].y < P0[0].y - 9 ? [P0[1], P0[0], P0[2]] : P0, n = P[2] && B[2].classList.contains('but') ? P[2] : P[1] && B[1].classList.contains('but') ? P[1] : null; if (n) P.filter(p => p !== n).forEach((p, i, T) => { const cote = T.length > 1 && Math.abs(P[0].x - P[1].x) > 40, x = p.x + p.w / 2, m = n.x + n.w / 2 + (cote ? (i ? 5 : -5) : 0), y = p.y + p.h, ym = n.y - 24; if (cote || i === T.length - 1) fil([[x, y], [x, ym], [m, ym], [m, n.y]], '', { delai: i * 500, r: 12 }); else { const q = P[i + 1]; fil([[x, y], [x, q.y]], '', { delai: 0 }); } }); }
    R.prepend(S); for (const [P, o] of com) comete(R, P, o);
  }
  /* tour d'une boîte : la lumière parcourt son arête */
  function contour(e) { const w = e.offsetWidth - 1, h = e.offsetHeight - 1, st = getComputedStyle(e), R = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(k => Math.min(parseFloat(st['border' + k + 'Radius']) || 0, h / 2, w / 2)), rond = !BISEAU || st.getPropertyValue('--cs').trim() === 'round', [a, b, c, d] = R; const C = [[[w - b, 0], [w, 0], [w, b]], [[w, h - c], [w, h], [w - c, h]], [[d, h], [0, h], [0, h - d]], [[0, a], [0, 0], [a, 0]]], P = [[a, 0]]; for (const [u, m, v] of C) { if (rond) for (let j = 0; j <= 5; j++) { const t = j / 5, n = 1 - t; P.push([n * n * u[0] + 2 * n * t * m[0] + t * t * v[0], n * n * u[1] + 2 * n * t * m[1] + t * t * v[1]]); } else P.push(u, v); } return P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > .5); }
  function tour(e, n = 2) { if (!bouge || e._tour) return; const P = contour(e), o = { boucle: 1, part: 1, v: Math.max(260, (e.offsetWidth + e.offsetHeight) * .9), cl: 'arete' }, L = []; for (let i = 0; i < n; i++) { const c = comete(e, P, o); if (c) { const A = c.getAnimations()[0]; A.currentTime = A.effect.getTiming().duration * i / n; L.push(c); } } e._tour = L; }
  const finTour = e => { const L = e._tour; if (!L) return; delete e._tour; for (const c of L) { c.style.transition = 'opacity .3s'; c.classList.add('fin'); setTimeout(() => c.remove(), 320); } };
  /* conducteur entre le mot touché et sa fiche */
  let lienE = null; const sv = () => document.getElementById('lien');
  function lien(a, b) { lienE = a && b && actif ? [a, b] : null; const s = sv(); s.toggleAttribute('hidden', !lienE); if (!lienE) return; s.innerHTML = '<path class="halo"/><path/><circle r="4"/><circle r="4"/>'; let f = 0; const suit = () => { if (!lienE || lienE[0] !== a) return false; if (++f % 45 === 0 || f < 60 || suit.y !== scrollY) { suit.y = scrollY; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(), rond = getComputedStyle(document.documentElement).getPropertyValue('--cs').trim() === 'round', y = Math.max(20, Math.min(innerHeight - 20, p.bottom + 4)), x = p.left + p.width / 2, m = Math.max(x + 14, q.left - 26), P = adoucis([[x, y - 2], [x, y + 9], [m, y + 9], [m, 58], [q.left + 2, 58]], 12, rond), d = chemin(P); s.style.opacity = p.bottom < 60 || p.top > innerHeight ? 0 : 1; s.querySelectorAll('path').forEach(e => e.setAttribute('d', d)); const [u, v] = s.querySelectorAll('circle'); u.setAttribute('cx', x); u.setAttribute('cy', y - 2); v.setAttribute('cx', q.left + 2); v.setAttribute('cy', 58); suit.P = P; if (f === 50) { s.parentNode.querySelectorAll(':scope>.com').forEach(c => c.remove()); } } }; Coeur(suit); if (bouge) setTimeout(() => { if (lienE?.[0] === a && suit.P) comete(document.body, suit.P, { fois: 1, part: 1, v: 1100, cl: 'fixe' }); }, 620); }
  /* saut d'un nœud à l'autre dans la barre de navigation */
  function saut(a, b) { if (!a || !b || a === b) return; const n = b.parentNode, c = e => { const j = e.querySelector('.jeton'), p = place(j, n); return [p.x + p.w / 2, p.y + p.h / 2]; }; comete(n, [c(a), c(b)], { fois: 1, part: 1, v: 900, cl: 'vive' }); }
  return { regle(a, b) { const m = a !== actif || b !== bouge; actif = a; bouge = b; if (m) document.querySelectorAll('[data-fils]').forEach(demande); }, pose(r) { r.querySelectorAll('[data-fils]').forEach(e => { if (!e._ro) { e._ro = 1; RO.observe(e); } else demande(e); }); }, refais: demande, tour, finTour, lien, saut };
})();

/* ---------- Relief : boîtes et boutons s'inclinent en 3D sous le doigt ---------- */
const Relief = (() => {
  const L = new Map(), SEL = '.pan,.salle,.btn,.puce,.rond,.noyau,.bloc,.eclat,.coul,#nav a'; let force = 1, dessus = [], marche = false, vus = new Set(), sy = scrollY, vit = 0;
  const g = e => { let x = L.get(e); if (!x) { x = { rx: 0, ry: 0, z: 0, vx: 0, vy: 0, vz: 0, tx: 0, ty: 0, tz: 0 }; L.set(e, x); } if (!marche) { marche = true; Coeur(pas); } return x; };
  /* ressort amorti : départ vif, léger dépassement, retour doux */
  const res = (x, p, v, c, s) => { x[v] += ((c - x[p]) * 190 - x[v] * 17) * s; x[p] += x[v] * s; };
  function pas(s) {
    s = Math.min(s, .032); vit *= Math.exp(-s * 9); for (const [e, x] of L) {
      if (!e.isConnected) { L.delete(e); continue; } const rx = x.tx + (x.defile ? vit : 0); for (let i = 0; i < 2; i++) { res(x, 'rx', 'vx', rx, s / 2); res(x, 'ry', 'vy', x.ty, s / 2); res(x, 'z', 'vz', x.tz, s / 2); }
      if (!x.sur && !x.presse && Math.abs(vit) < .05 && Math.abs(x.rx) + Math.abs(x.ry) < .04 && Math.abs(x.z) < .2 && Math.abs(x.vx) + Math.abs(x.vy) + Math.abs(x.vz) < .5) { e.style.transform = ''; e.classList.remove('releve'); L.delete(e); continue; }
      e.style.transform = `perspective(${x.p || 900}px) rotateX(${x.rx.toFixed(2)}deg) rotateY(${x.ry.toFixed(2)}deg) translateZ(${x.z.toFixed(1)}px)`;
    } if (!L.size) return marche = false;
  }
  const incline = (e, X, Y) => { if (e.offsetHeight > 620 || e.contains(document.activeElement) && document.activeElement.matches('input,textarea,select')) return; const r = e.getBoundingClientRect(), x = g(e), a = Math.max(3.5, Math.min(20, 2600 / Math.max(r.width, r.height))) * force, u = Math.max(-1, Math.min(1, (X - r.left) / r.width * 2 - 1)), v = Math.max(-1, Math.min(1, (Y - r.top) / r.height * 2 - 1)); if (!x.sur) { x.sur = true; e.classList.add('releve'); } x.p = Math.max(500, r.width * 2.2); x.ty = u * a; x.tx = -v * a; x.tz = x.presse ? -26 : Math.min(26, 8 + r.width * .05) * force; e.style.setProperty('--mx', (u + 1) * 50 + '%'); e.style.setProperty('--my', (v + 1) * 50 + '%'); };
  const lache = e => { const x = L.get(e); if (x) { x.sur = false; x.presse = false; e.classList.remove('releve'); x.tx = x.ty = x.tz = 0; } Fils.finTour(e); };
  const chaine = t => { const o = []; for (let e = t?.closest?.(SEL); e; e = e.parentElement?.closest(SEL)) o.push(e); return o; };
  let der = null, prevu = false; addEventListener('pointermove', e => { if (!force || e.pointerType === 'touch') return; der = e; if (prevu) return; prevu = true; requestAnimationFrame(() => { prevu = false; const C = chaine(der.target); for (const x of dessus) if (!C.includes(x)) lache(x); for (const x of C) { incline(x, der.clientX, der.clientY); if (!dessus.includes(x) && !x.matches('.noyau,.rond,#nav a,.coul') && x.offsetHeight < 620) Fils.tour(x, x.matches('.btn,.puce,.eclat') ? 1 : 2); } dessus = C; }); }, { passive: true });
  document.addEventListener('pointerleave', () => { dessus.forEach(lache); dessus = []; });
  addEventListener('pointerdown', e => { if (!force) return; const C = chaine(e.target); C.forEach((x, i) => { incline(x, e.clientX, e.clientY); const y = L.get(x); if (y && !i) { y.presse = true; y.tz = -26; y.vz -= 260; if (e.pointerType === 'touch') Fils.tour(x, 1); } }); dessus = [...new Set([...dessus, ...C])]; }, { passive: true });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { for (const x of dessus) { const y = L.get(x); if (y) { y.presse = false; if (e.pointerType !== 'touch') { y.tz = 14; y.vz += 220; } } } if (e.pointerType === 'touch') { const T = dessus; dessus = []; setTimeout(() => T.forEach(lache), 160); } }, { passive: true });
  /* au défilement, les boîtes visibles basculent puis se redressent */
  const IO = new IntersectionObserver(X => { for (const x of X) x.isIntersecting ? vus.add(x.target) : vus.delete(x.target); });
  addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (!force || Math.abs(d) > 400) return; vit = Math.max(-9, Math.min(9, vit + d * .05)) * force; if (Math.abs(vit) > .4) for (const e of vus) if (e.isConnected && e.offsetHeight < 620) { const x = g(e); x.defile = true; x.p ||= 1100; } else if (!e.isConnected) vus.delete(e); }, { passive: true });
  return { regle(f) { force = f; if (!f) { for (const [e] of L) { e.style.transform = ''; e.classList.remove('releve'); } L.clear(); } }, observe(r) { r.querySelectorAll('.pan,.salle').forEach(e => IO.observe(e)); } };
})();

/* ---------- Le noyau : le point où les fils se rejoignent ---------- */
const poly = (n, r, d = 0) => Array.from({ length: n }, (_, i) => { const a = (i + d) * 2 * Math.PI / n - Math.PI / 2; return (100 + r * Math.cos(a)).toFixed(1) + ',' + (100 + r * Math.sin(a)).toFixed(1); }).join(' ');
function noyauHTML(n, icone, t) {
  const p = PIERRES[n], k = p.n2, sv = (c, x) => `<svg class="${c}" viewBox="0 0 200 200">${x}</svg>`, tours = k ? `<polygon points="${poly(k, 70)}"/><polygon points="${poly(k, 70, .5)}" opacity=".5"/>${Array.from({ length: k }, (_, i) => { const [x, y] = poly(k, 70, i).split(' ')[0].split(','); return `<circle cx="${x}" cy="${y}" r="2.6" class="pt"/>`; }).join('')}` : `<circle cx="100" cy="100" r="70" stroke-dasharray="150 18 60 12"/><circle cx="104" cy="98" r="63" opacity=".55"/><circle cx="97" cy="103" r="56" opacity=".35" stroke-dasharray="90 14"/><circle cx="170" cy="100" r="3" class="pt"/>`;
  return `<span class="noyau" style="--t:${t}px" aria-hidden="true"><i class="lueur"></i>${sv('n1', '<circle cx="100" cy="100" r="95" stroke-dasharray="1 6.1" stroke-width="5" opacity=".55"/><circle cx="100" cy="100" r="86" stroke-dasharray="96 40 14 30" stroke-width="2"/>')}${sv('n2', tours)}${sv('n3', '<circle cx="100" cy="100" r="92" opacity=".7"/><circle cx="192" cy="100" r="4.500" class="pt"/>')}${sv('n4', '<circle cx="100" cy="100" r="82" opacity=".5" stroke-dasharray="4 5"/><circle cx="100" cy="18" r="4" class="pt"/>')}<span class="ctr">${icone}</span></span>`;
}
