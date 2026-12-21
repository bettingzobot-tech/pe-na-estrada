// Service worker do Pé na Estrada (gerado por tools/build.mjs — não edite dist/sw.js).
// Estratégia: rede primeiro, cache como reserva; o app abre mesmo sem internet.
const VERSAO = 'pne-1.18.0-5aeef64e1d';
const ARQUIVOS = ["591.supabase.js","admin.html","app.html","apple-touch-icon.png","assets/admin.210b7b8aa7.css","assets/admin.bf73a424b2.js","assets/app.d5335bc8da.css","assets/app.ebe616c856.js","assets/cadastro.874692d4cb.js","assets/cadastro.e686c259f8.css","assets/conta.81e727e580.js","assets/entrar.1f19737d74.css","assets/entrar.255c521fbe.js","assets/ficha-app.e171565436.js","assets/ficha-core.d91727e0cd.js","assets/ficha.1d21aefe04.js","assets/ficha.a95cd0f12d.css","assets/index-2.411d4dc3f0.js","assets/index.48008dc385.css","assets/index.8297c222e8.js","cadastro.html","entrar.html","exemplo.jpg","ficha.html","fonts/1Ptgg87LROyAm3K9-C8QSw.woff2","fonts/1Ptgg87LROyAm3Kz-C8.woff2","fonts/1cXxaUPXBpj2rGoU7C9WhnGFucE.woff2","fonts/1cXxaUPXBpj2rGoU7C9WiHGF.woff2","fonts/3y9K6as8bTXq_nANBjzKo3IeZx8z6up5BeSl9D4dj_x9PpZBMlGGInHEVA.woff2","fonts/3y9K6as8bTXq_nANBjzKo3IeZx8z6up5BeSl9D4dj_x9PpZBMlGIInE.woff2","fonts/Fh4uPib9Iyv2ucM6pGQMWimMp004La2Cfw.woff2","fonts/FwZY7-Qmy14u9lezJ-6H6Mk.woff2","fonts/FwZY7-Qmy14u9lezJ-6J6MmTpA.woff2","fonts/JTUSjIg69CK48gW7PXoo9Wdhyzbi.woff2","fonts/JTUSjIg69CK48gW7PXoo9Wlhyw.woff2","fonts/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko20yw.woff2","fonts/LDIoaomQNQcsA88c7O9yZ4KMCoOg4Ko40yyygA.woff2","fonts/TK3_WkUHHAIjg75cFRf3bXL8LICs1y9osUZiZQ.woff2","fonts/TK3_WkUHHAIjg75cFRf3bXL8LICs1y9osUhiZTaR.woff2","fonts/app.css","fonts/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKfFunDXbtM.woff2","fonts/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKfFunDZbtPY_Q.woff2","fonts/site.css","fonts/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nymymBoWgz.woff2","icon-192.png","icon-512.png","index.html","manifest.webmanifest","supabase.min.js","vendor/qrcode.js"];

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
