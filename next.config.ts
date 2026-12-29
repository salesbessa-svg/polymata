import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.15.18"],
  // app do Volans no celular (PWA), gerado no repositório do Volans com npm run build:site
  async headers() {
    return [
      {
        source: "/apps/volans/mobile/app/:caminho*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://*.ts.net https://www.polymata.com.br; frame-src https://www.youtube-nocookie.com https://open.spotify.com https://widget.deezer.com https://embed.music.apple.com https://embed.tidal.com https://w.soundcloud.com; base-uri 'self'; form-action 'none'; frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
      { source: "/apps/volans/mobile/app/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/apps/volans/mobile/app/index.html", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      { source: "/apps/volans/mobile/app/versao.json", headers: [{ key: "Cache-Control", value: "no-cache" }] },
      // conteúdo de Línguas: público, e o APK do Volans (outra origem) baixa daqui
      { source: "/apps/volans/mobile/app/linguas/:arquivo*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] },
      { source: "/apps/volans/mobile/app/linguas/indice.json", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ]
  },
  // mostruário: sites prontos em public/mostruario, com uma pasta por página (scripts/mostruario.mjs)
  async rewrites() {
    return [
      { source: "/mostruario/cano-bom/:versao(realista|leve|limpa)/:pagina*", destination: "/mostruario/cano-bom/:versao/:pagina*/index.html" },
    ]
  },
  // o app nicodemus e buscas antigas apontam para estes endereços
  async redirects() {
    return [
      { source: "/mostruario", destination: "/mostruario/cano-bom", permanent: false },
      { source: "/esporte", destination: "/esportes", permanent: true },
      { source: "/baseball", destination: "/esportes/baseball", permanent: true },
      { source: "/beisebol", destination: "/esportes/baseball", permanent: true },
      // quem procura o app vai direto para ele
      { source: "/nicodemus", destination: "https://www.nicodemus.com.br/", permanent: true },
      { source: "/esportes/beisebol", destination: "/esportes/baseball", permanent: true },
      // o app do celular não tem página de índice na pasta: abre direto o index.html
      { source: "/apps/volans/mobile/app", destination: "/apps/volans/mobile/app/index.html", permanent: false },
    ]
  },
};

export default nextConfig;