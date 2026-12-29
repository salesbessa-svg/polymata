import type { Metadata } from "next"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import Navbar from "@/components/Navbar"
import WhatsappButton from "@/components/WhatsappButton"
import { RevealBlock } from "@/components/Reveal"
import { SHARE_IMAGES, pageMetadata } from "@/lib/seo"

/* =========================================================
   MOSTRUÁRIO: três versões do site da Cano Bom Desentupidora.
   Cada versão é um site pronto em public/mostruario/cano-bom,
   trazido por scripts/mostruario.mjs. Fica fora do Google.
========================================================= */

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Mostruário: site da Cano Bom Desentupidora em três versões",
    description: "Três versões navegáveis do site da Cano Bom Desentupidora, feitas pela Polymata: cenários realistas, cenários leves e versão limpa.",
    path: "/mostruario/cano-bom",
    image: SHARE_IMAGES.servicos,
  }),
  robots: { index: false, follow: true },
}

const VERSOES = [
  {
    id: "realista",
    nome: "Cenários realistas",
    texto: "Seis ambientes com água que sobe, contorna os móveis e escoa. As mensagens chegam boiando em objetos da casa, e a parede descasca até o jato limpar.",
    ideal: "Para impressionar e ser lembrado",
    acao: "Abrir a versão realista",
  },
  {
    id: "leve",
    nome: "Cenários leves",
    texto: "Seis ambientes desenhados, vistos de cima e cobertos de água. O cenário muda conforme a página e o ponto da casa escolhido.",
    ideal: "Para abrir rápido em qualquer aparelho",
    acao: "Abrir a versão leve",
  },
  {
    id: "limpa",
    nome: "Versão limpa",
    texto: "Só a água e o ralo, com o texto em destaque. A água suja fica limpa quando a pessoa chega ao botão de chamado.",
    ideal: "Para ir direto ao contato",
    acao: "Abrir a versão limpa",
  },
]

export default function MostruarioCanoBom() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-neutral-950 px-6 pb-28 pt-32 text-white md:pt-40">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-3xl text-4xl font-light leading-tight md:text-6xl">Um site, três versões</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
            Demonstração do site da Cano Bom Desentupidora, para navegar por inteiro. Passe o mouse ou toque em “Entupiu?” e “Tá vazando?” para ver a água reagir.
          </p>

          <ul className="mt-14 grid gap-8 lg:grid-cols-3">
            {VERSOES.map((v, i) => (
              <li key={v.id}>
                <RevealBlock delay={0.05 * i} className="h-full">
                  {/* site à parte, fora do Next: precisa carregar a página inteira */}
                  <a
                    href={`/mostruario/cano-bom/${v.id}`}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-[#60A5FA]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
                  >
                    <Image src={`/mostruario/capas/cano-bom-${v.id}.webp`} alt={`Página inicial: ${v.nome.toLowerCase()}`} width={1200} height={750} className="aspect-[8/5] w-full object-cover" priority={i === 0} />
                    <span className="flex flex-1 flex-col p-6">
                      <span className="text-2xl font-light">{v.nome}</span>
                      <span className="mt-3 text-base leading-relaxed text-white/70">{v.texto}</span>
                      <span className="mt-4 text-sm text-white/60">{v.ideal}</span>
                      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[#60A5FA]">
                        {v.acao}
                        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </span>
                  </a>
                </RevealBlock>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <WhatsappButton />
    </>
  )
}
