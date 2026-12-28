// Volans no celular · service worker gerado no build (vite.movel.config.ts). Não editar à mão.
const VERSAO = "1f0c73e3ec81"
const CACHE = 'volans-casca-' + VERSAO
const ARQUIVOS = ["./","assets/bricolage-grotesque-latin-ext-wght-normal-CcLUaPy7.woff2","assets/bricolage-grotesque-latin-wght-normal-DLoelf7F.woff2","assets/bricolage-grotesque-vietnamese-wght-normal-BUzh504Q.woff2","assets/esm-CY6PFHOJ.js","assets/esm-D5z7fOiP.js","assets/esm-px8UgsI4.js","assets/icon-CZgUpCzv.png","assets/klee-one-kana-C9SmublT.woff2","assets/marck-script-cyrillic-400-normal-PRKk77OY.woff2","assets/movel-Bve4ibAU.css","assets/movel-D0jgdGM8.js","assets/paraquedista-homem-BVhNJkZe.png","assets/paraquedista-velame-C38xhZzE.png","assets/playwrite-de-la-latin-400-normal-BarV1tIW.woff2","assets/playwrite-fr-trad-latin-400-normal-gg0DhG4Z.woff2","assets/playwrite-it-trad-latin-400-normal-_if2wVoT.woff2","assets/playwrite-us-trad-latin-400-normal-b_J_BaGX.woff2","assets/web-Bb8I3rrW.js","assets/web-BcaaWp1T.js","assets/web-CQfx_eF6.js","assets/wllama-Di37VEQD.js","assets/wllama-PiaDxA9P.wasm","icones/icone-192.png","icones/icone-512.png","icones/icone-mascara-512.png","index.html","manifest.webmanifest"]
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
