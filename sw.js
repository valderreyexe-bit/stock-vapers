// Subí este número cada vez que cambies archivos, así el celular baja la versión nueva.
const CACHE_NAME = 'santa-vape-panel-v11';
const ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
// Librería de la nube y fotos de la web: se guardan para que abra rápido y sin señal.
const CDN_HOSTS = ['cdn.jsdelivr.net', 'www.santavape.store', 'santavape.store'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Librería y fotos: lo guardado al instante y se actualiza por detrás.
  if (CDN_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(CACHE_NAME).then((cache) => cache.match(req).then((cached) => {
      const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; }).catch(() => cached);
      return cached || net;
    })));
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Archivos del panel: primero la red (siempre lo último) y, sin señal, lo guardado.
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
