// Service worker do Pé na Estrada (gerado por tools/build.mjs — não edite dist/sw.js).
// Estratégia: rede primeiro, cache como reserva; o app abre mesmo sem internet.
const VERSAO = '__VERSAO__';
const ARQUIVOS = __ARQUIVOS__;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSAO)
      .then((c) => c.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x !== VERSAO).map((x) => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const copia = res.clone();
          caches.open(VERSAO).then((c) => c.put(r, copia));
        }
        return res;
      })
      .catch(() =>
        caches
          .match(r, { ignoreSearch: r.mode === 'navigate' })
          .then((m) => m || (r.mode === 'navigate' ? caches.match('app.html') : undefined))
      )
  );
});
