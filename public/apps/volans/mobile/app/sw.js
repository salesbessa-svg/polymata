// Volans no celular · service worker gerado no build (vite.movel.config.ts). Não editar à mão.
const VERSAO = "fd7752602a5e"
const CACHE = 'volans-casca-' + VERSAO
const ARQUIVOS = ["./","assets/bricolage-grotesque-latin-ext-wght-normal-CcLUaPy7.woff2","assets/bricolage-grotesque-latin-wght-normal-DLoelf7F.woff2","assets/bricolage-grotesque-vietnamese-wght-normal-BUzh504Q.woff2","assets/esm-B-6agNAO.js","assets/esm-Dp2BxVsT.js","assets/esm-HMhE5Kcm.js","assets/icon-CZgUpCzv.png","assets/klee-one-kana-C9SmublT.woff2","assets/marck-script-cyrillic-400-normal-PRKk77OY.woff2","assets/movel-Ccqx-NNO.js","assets/movel-DJK_SELp.css","assets/paraquedista-homem-BVhNJkZe.png","assets/paraquedista-velame-C38xhZzE.png","assets/playwrite-de-la-latin-400-normal-BarV1tIW.woff2","assets/playwrite-fr-trad-latin-400-normal-gg0DhG4Z.woff2","assets/playwrite-it-trad-latin-400-normal-_if2wVoT.woff2","assets/playwrite-us-trad-latin-400-normal-b_J_BaGX.woff2","assets/web-BehszIZ7.js","assets/web-D4YJxEeh.js","assets/web-DKlM9LAH.js","assets/wllama-CflCGXXa.js","assets/wllama-PiaDxA9P.wasm","icones/icone-192.png","icones/icone-512.png","icones/icone-mascara-512.png","index.html","manifest.webmanifest"]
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
