import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import Navbar from "@/components/Navbar"
import WhatsappButton from "@/components/WhatsappButton"
import { RevealBlock } from "@/components/Reveal"
import { SITE_URL } from "@/lib/newsletter-shared-url"
import { SHARE_IMAGES, jsonLdScript, pageMetadata, webPageJsonLd } from "@/lib/seo"

/* =========================================================
   APPS DA POLYMATA: escolha do app.
   Cada app tem um botão que leva à sua página, com a cor do
   próprio app (laranja do nicodemus, verde do Volans).
========================================================= */

const PAGE = {
  title: "Apps da Polymata | nicodemus baseball e Volans",
  description:
    "Os aplicativos da Polymata: nicodemus, para equipes de baseball registrarem treinos, jogos e a evolução de cada atleta, e Volans, assistente de estudos com inteligência artificial no seu próprio computador.",
  path: "/apps",
  image: SHARE_IMAGES.apps,
}

export const metadata: Metadata = pageMetadata({ ...PAGE, absoluteTitle: true })

const APPS = [
  {
    nome: "nicodemus",
    area: "Polymata Esportes · baseball",
    href: "/esportes",
    icone: "/esportes/cap.png",
    largura: 191,
    altura: 256,
    texto: "Treinos, jogos e a evolução de cada atleta, para equipes amadoras, universitárias e profissionais.",
    acao: "Entrar em Esportes",
    cor: "#F97316",
    classes:
      "hover:border-[#F97316]/60 hover:shadow-[0_30px_80px_-25px_rgba(249,115,22,0.55)] focus-visible:outline-[#F97316]",
    sombra: "drop-shadow-[0_10px_25px_rgba(249,115,22,0.45)]",
    imagem: "h-24 w-auto",
  },
  {
    nome: "Volans",
    area: "Estudos",
    href: "/volans",
    icone: "/volans/icone.png",
    largura: 256,
    altura: 256,
    texto: "Assistente de estudos com IA no seu computador: leituras, flashcards e simulados, também no celular.",
    acao: "Conhecer o Volans",
    cor: "#5EC48E",
    classes:
      "hover:border-[#5EC48E]/60 hover:shadow-[0_30px_80px_-25px_rgba(94,196,142,0.55)] focus-visible:outline-[#5EC48E]",
    sombra: "drop-shadow-[0_10px_25px_rgba(94,196,142,0.45)]",
    imagem: "h-24 w-24 rounded-2xl",
  },
]

export default function Apps() {
  const jsonLd = webPageJsonLd({
    path: PAGE.path,
    name: "Apps da Polymata",
    description: PAGE.description,
    image: PAGE.image,
    breadcrumb: "Apps",
    type: "CollectionPage",
  })
  ;(jsonLd["@graph"][0] as Record<string, unknown>).hasPart = APPS.map((a) => ({
    "@type": "WebPage",
    name: a.nome,
    url: `${SITE_URL}${a.href}`,
  }))

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <Navbar />

      <main className="relative min-h-screen overflow-hidden bg-neutral-950 px-6 pb-28 pt-36 text-white md:pt-44">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-32 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-white/[0.04] blur-[120px]"
        />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Logo provisória da seção Apps; a oficial substitui public/apps/logo-provisoria.svg. */}
          <Image src="/apps/logo-provisoria.svg" alt="" width={56} height={56} className="mx-auto mb-6 h-14 w-14 opacity-80" priority />
          <p className="mb-5 text-xs uppercase tracking-[0.35em] text-white/60">Polymata</p>
          <h1 className="text-4xl font-light leading-tight md:text-6xl">Nossos apps</h1>
          <RevealBlock delay={0.1}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
              Tecnologia feita no Brasil, em português, para o esporte e para os estudos.
            </p>
          </RevealBlock>
        </div>

        <ul className="relative mx-auto mt-16 flex max-w-4xl flex-wrap justify-center gap-6">
          {APPS.map((a, i) => (
            <li key={a.href}>
              <RevealBlock delay={0.1 + 0.05 * i}>
                <Link
                  href={a.href}
                  className={`group flex h-full w-72 flex-col items-center rounded-[28px] border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent px-8 pb-8 pt-10 text-center transition-all duration-500 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${a.classes}`}
                >
                  <span className="flex h-32 w-32 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] transition-transform duration-500 group-hover:rotate-[-6deg] group-hover:scale-105">
                    <Image src={a.icone} alt="" width={a.largura} height={a.altura} className={`${a.imagem} ${a.sombra}`} priority />
                  </span>
                  <span className="mt-6 text-2xl font-semibold tracking-tight">{a.nome}</span>
                  <span className="mt-1 text-xs uppercase tracking-[0.25em] text-white/45">{a.area}</span>
                  <span className="mt-4 text-sm leading-relaxed text-white/60">{a.texto}</span>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm" style={{ color: a.cor }}>
                    {a.acao}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </RevealBlock>
            </li>
          ))}
        </ul>
      </main>

      <WhatsappButton />
    </>
  )
}
