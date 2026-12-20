// Volans no celular · service worker gerado no build (vite.movel.config.ts). Não editar à mão.
const VERSAO = "3f2d56ff29fb"
const CACHE = 'volans-casca-' + VERSAO
const ARQUIVOS = ["./","assets/bricolage-grotesque-latin-ext-wght-normal-CcLUaPy7.woff2","assets/bricolage-grotesque-latin-wght-normal-DLoelf7F.woff2","assets/bricolage-grotesque-vietnamese-wght-normal-BUzh504Q.woff2","assets/esm-4LAO94Fc.js","assets/esm-Cuj3QCuF.js","assets/esm-FT3BKq5M.js","assets/icon-CZgUpCzv.png","assets/movel-BVi1vB6t.js","assets/movel-BxW_S5tc.css","assets/paraquedista-homem-BVhNJkZe.png","assets/paraquedista-velame-C38xhZzE.png","assets/web-CbZ3T9WR.js","assets/web-DgCgflPA.js","assets/wllama-BLRXS_3v.js","assets/wllama-PiaDxA9P.wasm","icones/icone-192.png","icones/icone-512.png","icones/icone-mascara-512.png","index.html","manifest.webmanifest"]
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS))) })
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('volans-casca-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('message', (e) => { if (e.data === 'pular') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const r = e.request
  if (r.method !== 'GET') return
  const u = new URL(r.url)
  if (u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('./', { ignoreSearch: true }).then((x) => x || caches.match('index.html')))); return }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then((x) => x || fetch(r)))
})
