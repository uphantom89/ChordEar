/* Bump CACHE on every release so iPhone picks up a new repertoire.js */
const CACHE = 'conservatoire-v4.2';
const SHELL = ['./', './index.html', './app.js', './audio.js', './engine.js', './repertoire.js', './manifest.webmanifest', './icon.png'];
const RUNTIME = 'conservatoire-runtime-v1'; // Tone.js, fonts, instrument samples (cached after first use)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== RUNTIME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {            // app files: network first, so updates arrive; cache when offline
    e.respondWith(fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); } return r; }).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else if (/gleitz\.github\.io|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.open(RUNTIME).then(c => c.match(req).then(hit => hit || fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }))));
  }
});
