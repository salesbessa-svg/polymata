// Copia um site pronto (pasta public/ do projeto) para o mostruário, em public/mostruario/<projeto>/<versão>/.
// Uso: node scripts/mostruario.mjs <pasta public do site> <projeto> <versão> <endereço original do site>
// Os endereços internos passam a começar no novo lugar, as páginas ficam fora do Google e ganham o aviso de demonstração.
import fs from "node:fs"
import path from "node:path"

const [origem, projeto, versao, enderecoOriginal] = process.argv.slice(2)
if (!enderecoOriginal || !/^[a-z0-9-]+$/.test(projeto) || !/^[a-z0-9-]+$/.test(versao)) throw new Error("Uso: node scripts/mostruario.mjs <origem> <projeto> <versão> <endereço original>")
const base = `/mostruario/${projeto}/${versao}`
const destino = path.join("public", base)
if (!fs.existsSync(path.join(origem, "index.html"))) throw new Error(`Não achei index.html em ${origem}`)
fs.rmSync(destino, { recursive: true, force: true })
fs.cpSync(origem, destino, { recursive: true })
for (const f of ["sitemap.xml", "robots.txt", "rss.xml", "feed.xml", "404.html"]) fs.rmSync(path.join(destino, f), { force: true })

const nomes = fs.readdirSync(origem).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")
const interno = new RegExp(`(["'\`(=,\\s])/(?=(?:${nomes})(?:["'\`)/?#\\s]|$))`, "g")
const aviso = `<a href="/mostruario/${projeto}" style="position:fixed;left:12px;bottom:12px;z-index:30;padding:6px 12px;border-radius:99px;background:rgba(6,20,32,.72);color:#fff;font:400 12px/1.4 Geist,system-ui,sans-serif;text-decoration:none">Demonstração · Polymata</a>`

for (const rel of fs.readdirSync(destino, { recursive: true })) {
  const f = path.join(destino, rel)
  if (!/\.(html|css|js|xml|webmanifest)$/.test(f)) continue
  let t = fs.readFileSync(f, "utf8").replace(interno, `$1${base}/`)
  t = t.replaceAll(enderecoOriginal, `https://www.polymata.com.br${base}`)
  if (f.endsWith(".html")) {
    t = t
      .replace(/href="\/(#[^"]*)?"/g, (_, h = "") => `href="${base}${h}"`)
      .replace(/href="(\/mostruario\/[^"#?]*?)\/([#?][^"]*)?"/g, (_, u, h = "") => `href="${u}${h}"`)
      .replace(/<link rel="(?:canonical|alternate)"[^>]*>/g, "")
      .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")
      .replace(/<meta name="robots"[^>]*>/g, "")
      .replace("</title>", '</title><meta name="robots" content="noindex">')
      .replace("</body>", `${aviso}</body>`)
  }
  fs.writeFileSync(f, t)
}
console.log(`${base} pronto`)
