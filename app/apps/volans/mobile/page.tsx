import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, Download } from "lucide-react"
import Navbar from "@/components/Navbar"
import WhatsappButton from "@/components/WhatsappButton"
import { RevealBlock, RevealText } from "@/components/Reveal"

/* =========================================================
   VOLANS NO CELULAR: instalar e ligar ao PC.
   O app (PWA) mora em /apps/volans/mobile/app/ e é gerado no
   repositório do Volans (npm run build:site). O QR mostrado
   pelo Volans do PC abre esse app já ligado ao computador.
========================================================= */

const APP = "/apps/volans/mobile/app/index.html"
/** APK para Android, gerado pelo GitHub Actions do Volans. Deixe null enquanto não houver arquivo publicado. */
const APK: string | null = null

const PASSOS = [
  {
    nome: "1. Instale o app",
    texto:
      "Abra o Volans pelo botão abaixo e toque em Instalar. No iPhone, use o Safari: Compartilhar e depois Adicionar à Tela de Início. Ele fica na tela inicial como um app e abre sem internet.",
  },
  {
    nome: "2. Ligue o Tailscale",
    texto:
      "O celular conversa com o seu PC por uma rede privada do Tailscale. Instale o Tailscale no celular e entre na mesma conta usada no computador.",
  },
  {
    nome: "3. Leia o QR do PC",
    texto:
      "No PC, abra o Volans em Configurações, Acesso pela rede, e toque em Parear celular. Aponte a câmera do celular para o QR: o Volans abre já ligado ao seu computador e baixa o pacote de estudo.",
  },
]

export default function VolansMobile() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-neutral-950 text-white">
        {/* ============ ABERTURA ============ */}
        <section className="relative px-6 pb-14 pt-36 md:pt-44">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#5EC48E]/10 blur-[120px]"
          />
          <div className="relative mx-auto max-w-3xl text-center">
            <nav aria-label="Trilha" className="mb-5 text-xs uppercase tracking-[0.35em]">
              <Link href="/apps" className="text-white/50 transition-colors hover:text-white">
                Apps
              </Link>
              <span aria-hidden="true" className="mx-3 text-white/30">/</span>
              <Link href="/volans" className="text-white/50 transition-colors hover:text-white">
                Volans
              </Link>
              <span aria-hidden="true" className="mx-3 text-white/30">/</span>
              <span className="text-[#5EC48E]">Celular</span>
            </nav>
            <span className="mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
              <Image src="/volans/icone.png" alt="Ícone do Volans" width={256} height={256} className="h-20 w-20 rounded-2xl" priority />
            </span>
            <h1 className="text-4xl font-light leading-tight md:text-6xl">Volans no celular</h1>
            <RevealBlock delay={0.15}>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
                Estude no celular o que você preparou no PC, com ou sem internet. Instale em poucos toques e ligue ao seu
                computador lendo um QR.
              </p>
            </RevealBlock>
            <RevealBlock delay={0.2}>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <a
                  href={APP}
                  className="inline-flex items-center gap-2 rounded-full bg-[#5EC48E] px-7 py-3 text-sm font-medium text-black transition-colors hover:bg-white"
                >
                  Abrir e instalar
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                {APK && (
                  <a
                    href={APK}
                    download="volans.apk"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-7 py-3 text-sm text-white/85 transition-colors hover:border-white hover:text-white"
                  >
                    Baixar o APK para Android
                    <Download className="h-4 w-4" />
                  </a>
                )}
              </div>
            </RevealBlock>
          </div>
        </section>

        {/* ============ PASSOS ============ */}
        <section className="border-t border-white/10 px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <RevealText text="Três passos para começar" as="h2" className="text-3xl font-light leading-tight md:text-4xl" />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {PASSOS.map((p, i) => (
                <RevealBlock key={p.nome} delay={0.05 * i}>
                  <article className="h-full rounded-2xl border border-white/10 bg-white/[0.02] p-7">
                    <h3 className="text-lg font-medium text-[#5EC48E]">{p.nome}</h3>
                    <p className="mt-3 leading-relaxed text-white/70">{p.texto}</p>
                  </article>
                </RevealBlock>
              ))}
            </div>
            <RevealBlock delay={0.1}>
              <p className="mt-10 max-w-3xl leading-relaxed text-white/60">
                Seus estudos ficam no seu PC e no seu celular: o site só entrega o app. Depois de instalado, ele abre sem
                internet e se atualiza sozinho quando houver versão nova.
              </p>
            </RevealBlock>
          </div>
        </section>

        {/* ============ CHAMADA ============ */}
        <section className="border-t border-white/10 px-6 py-20 text-center">
          <RevealText
            text="Ainda não tem o Volans no PC?"
            as="h2"
            className="mx-auto max-w-3xl text-3xl font-light leading-tight md:text-4xl"
          />
          <RevealBlock delay={0.15}>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link
                href="/volans"
                className="rounded-full bg-[#5EC48E] px-7 py-3 text-sm font-medium text-black transition-colors hover:bg-white"
              >
                Conhecer o Volans
              </Link>
              <Link
                href="/contato"
                className="rounded-full border border-white/20 px-7 py-3 text-sm text-white/85 transition-colors hover:border-white hover:text-white"
              >
                Falar com a Polymata
              </Link>
            </div>
          </RevealBlock>
        </section>
      </main>

      <WhatsappButton />
    </>
  )
}
