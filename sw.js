// Offline support. Bump CACHE whenever you publish a new version so learners get fresh files.
const CACHE = 'aiml-v8';
const FILES = ['./', 'index.html', 'css/styles.css', 'js/app.js', 'js/store.js', 'js/ai.js', 'js/i18n.js', 'js/quiz.js', 'js/pyrunner.js',
  'data/curriculum.json', 'data/curriculum.fr.json', 'data/resources.json', 'data/resources.fr.json', 'data/quizzes.json', 'data/quizzes.fr.json',
  'data/projects.json', 'data/projects.fr.json', 'data/glossary.json', 'data/glossary.fr.json', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;   // never touch AI, Pyodide or font requests
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }          // instant from cache, refreshed in the background
    return (await net) || (r.mode === 'navigate' ? c.match('index.html') : Response.error());
  })());
});
