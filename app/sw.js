/* Fonctionnement hors ligne : interface rafraîchie en arrière-plan, textes servis depuis l'appareil. */
importScripts('version.js');
const NOM = 'septante-' + VERSION_APP;
const BASE = ['./', 'index.html', 'style.css', 'version.js', 'contenu.js', 'grec.js', 'flux.js', 'recherche.js', 'app.js', 'manifest.webmanifest', 'icones/icone-192.png', 'icones/icone-512.png', 'data/index.js',
  ...['greek', 'greek-ext', 'latin', 'latin-ext'].map(x => `fonts/gentium-${x}-normal.woff2`), 'fonts/gentium-latin-italic.woff2', 'fonts/manjari-thin.otf', 'fonts/manjari-regular.otf', 'fonts/manjari-bold.otf'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOM).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('septante-') && n !== NOM).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(NOM).then(async c => {
    const r = await c.match(e.request, { ignoreSearch: true });
    const net = () => fetch(e.request).then(x => { if (x.ok) c.put(e.request, x.clone()); return x; });
    if (r && /\/(data|fonts|icones)\//.test(u.pathname)) return r;
    if (r) { e.waitUntil(net().catch(() => {})); return r; }
    return net().catch(async () => (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error());
  }));
});
