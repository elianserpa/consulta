/* CONDOR MEDICAL - service worker
   Guarda en caché SOLO los archivos de la aplicación (código e iconos).
   Los datos clínicos (supabase.co) nunca pasan por la caché. */
const V = 'hc-v21-catalogos';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
const CORE = ['./', 'index.html', 'growth-reference.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'logo-medico.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => c.addAll(CORE).then(() => c.add(new Request(LIB, { mode: 'cors' })).catch(() => {})))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('supabase.co')) return;           // datos: siempre a la red, nunca en caché
  if (r.url === LIB) {                                       // librería fija: caché primero
    e.respondWith(caches.match(r).then(m => m || fetch(r)));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(                                             // archivos de la app: red primero (así se actualizan)
    fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('index.html')))
  );
});
