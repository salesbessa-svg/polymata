import Image from "next/image"
import Link from "next/link"
import Navbar from "@/components/Navbar"
import WhatsappButton from "@/components/WhatsappButton"
import { RevealBlock, RevealText } from "@/components/Reveal"
import { RECURSOS, VOLANS_FAQ } from "./conteudo"

/* =========================================================
   VOLANS
   Assistente de estudos da Polymata com IA local. As cores de
   destaque são as do app (verde do quadro e amarelo-giz), sobre
   o fundo escuro do site. As telas do celular usam dados de
   exemplo, nunca dados reais.
========================================================= */

const VERDE = "#5EC48E"
const GIZ = "#F2C94C"

function Celular({ titulo, ativo, children }: { titulo: string; ativo: string; children: React.ReactNode }) {
  return (
    <div className="flex h-[520px] w-[260px] flex-col overflow-hidden rounded-[34px] border-[10px] border-neutral-800 bg-[#0f1512] text-left shadow-[0_30px_80px_-30px_rgba(94,196,142,0.45)]">
      <div className="flex flex-1 flex-col gap-3 px-4 py-5">
        <p className="text-2xl font-semibold tracking-tight text-white">{titulo}</p>
        {children}
      </div>
      <div className="flex justify-around bg-[#112419] px-1 pb-4 pt-3 text-[10.5px] text-[#8fac9b]">
        {["Hoje", "Revisar", "Ler", "Simulados", "Enviar"].map((n) => (
          <span key={n} style={n === ativo ? { color: GIZ, fontWeight: 600 } : undefined}>
            {n}
          </span>
        ))}
      </div>
    </div>
  )
}

function Cartao({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-white/10 bg-[#161e19] p-3 text-[13px] text-white/70">
      <strong className="text-white">{titulo}</strong>
      {children}
    </div>
  )
}

export default function Volans() {
  return (
    <>
      <Navbar />

      <main className="min-h-screen overflow-hidden bg-neutral-950 text-white">
        {/* ============ ABERTURA ============ */}
        <section className="relative px-6 pb-16 pt-36 md:pt-44">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#5EC48E]/10 blur-[120px]"
          />
          <div className="relative mx-auto max-w-4xl text-center">
            <nav aria-label="Trilha" className="mb-5 text-xs uppercase tracking-[0.35em]">
              <Link href="/apps" className="text-white/50 transition-colors hover:text-white">
                Apps
              </Link>
              <span aria-hidden="true" className="mx-3 text-white/30">/</span>
              <span style={{ color: VERDE }}>Volans</span>
            </nav>
            <h1 className="text-4xl font-light leading-tight md:text-6xl">Seu assistente de estudos com IA local</h1>
            <RevealBlock delay={0.15}>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/70">
                O Volans organiza a sua vida acadêmica num só lugar e roda a inteligência artificial no seu próprio
                computador, sem mandar seus estudos para a nuvem.
              </p>
            </RevealBlock>
          </div>
        </section>

        {/* ============ CARD VOLANS ============ */}
        <section className="px-6 pb-24" aria-labelledby="volans-titulo">
          <RevealBlock>
            <div className="relative mx-auto max-w-3xl rounded-[28px] bg-gradient-to-br from-[#5EC48E] via-[#5EC48E]/40 to-white/10 p-px">
              <div className="relative flex flex-col items-center gap-8 overflow-hidden rounded-[27px] bg-gradient-to-br from-[#0b1510] via-neutral-950 to-[#112419] px-8 py-10 text-center sm:flex-row sm:px-12 sm:text-left">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#5EC48E]/20 blur-3xl sm:opacity-60"
                />
                <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                  <Image
                    src="/volans/icone.png"
                    alt="Ícone do Volans: paraquedas desenhado a giz sobre quadro verde"
                    width={256}
                    height={256}
                    className="h-24 w-24 rounded-2xl drop-shadow-[0_10px_25px_rgba(94,196,142,0.45)]"
                    priority
                  />
                </div>
                <div className="relative flex-1">
                  <p className="text-xs uppercase tracking-[0.3em] text-white/50">Assistente de estudos</p>
                  <h2 id="volans-titulo" className="mt-2 text-4xl font-semibold tracking-tight md:text-5xl">
                    Vol<span style={{ color: VERDE }}>ans</span>
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-white/65">
                    Biblioteca, leituras, flashcards, simulados e plano da semana, com a IA rodando no seu computador. No
                    celular, para estudar offline.
                  </p>
                  <span
                    className="mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-black"
                    style={{ backgroundColor: GIZ }}
                  >
                    Em desenvolvimento, uso pessoal
                  </span>
                </div>
              </div>
            </div>
          </RevealBlock>
        </section>

        {/* ============ O QUE O VOLANS FAZ ============ */}
        <section className="border-t border-white/10 px-6 py-24">
          <div className="mx-auto max-w-6xl">
            <RevealText text="O que o Volans faz" as="h2" className="text-3xl font-light leading-tight md:text-4xl" />
            <RevealBlock delay={0.1}>
              <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/70">
                Ele reúne as disciplinas, tarefas e materiais do Google Classroom, Drive e Calendar, monta a sua
                biblioteca e prepara leituras com resumos, conceitos e fontes científicas. Para estudar, cria flashcards
                com revisão espaçada, simulados com correção, um plano da semana e responde perguntas com base na sua
                própria biblioteca, com referências em ABNT. Tudo se integra ao Obsidian.
              </p>
            </RevealBlock>

            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {RECURSOS.map((r, i) => (
                <RevealBlock key={r.nome} delay={0.05 * i}>
                  <article className="h-full rounded-2xl border border-white/10 bg-white/[0.02] p-7">
                    <h3 className="text-lg font-medium" style={{ color: VERDE }}>
                      {r.nome}
                    </h3>
                    <p className="mt-3 leading-relaxed text-white/70">{r.texto}</p>
                  </article>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* ============ NO CELULAR ============ */}
        <section className="border-t border-white/10 px-6 py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2">
            <div>
              <RevealText text="No celular, até sem internet" as="h2" className="text-3xl font-light leading-tight md:text-4xl" />
              <RevealBlock delay={0.1}>
                <div className="mt-6 space-y-5 leading-relaxed text-white/70">
                  <p>
                    O Volans leva para o celular o que você preparou no computador: cartões, leituras prontas e simulados.
                    Sem conexão, você estuda o pacote; quando conecta, ele troca só o que mudou, sem gastar dados à toa.
                  </p>
                  <p>
                    Fotos do quadro e do caderno, PDFs e arquivos vão do celular para a biblioteca da disciplina certa,
                    de onde você estiver.
                  </p>
                  <p>
                    O celular conversa com o computador pela sua rede privada do Tailscale, sem abrir portas na
                    internet. Este site guarda só o aplicativo, nunca o seu estudo.
                  </p>
                </div>
              </RevealBlock>
            </div>
            <RevealBlock delay={0.1}>
              <div className="flex flex-wrap justify-center gap-6">
                <Celular titulo="Hoje" ativo="Hoje">
                  <Cartao titulo="Pacote de estudo">Pacote de hoje às 07:12, 214 itens.</Cartao>
                  <Cartao titulo="Revisão">18 cartões para revisar.</Cartao>
                  <Cartao titulo="Leituras prontas">Fisiologia renal · filtração glomerular</Cartao>
                </Celular>
                <Celular titulo="Revisar" ativo="Revisar">
                  <div className="flex min-h-[180px] flex-col justify-center gap-2 rounded-xl border border-white/10 bg-[#161e19] p-4">
                    <span className="text-xs text-white/50">Fisiologia</span>
                    <strong className="text-base text-white">O que regula a taxa de filtração glomerular?</strong>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
                    <span className="rounded-lg border border-white/10 py-2 text-[#ff7a7a]">Errei</span>
                    <span className="rounded-lg border border-white/10 py-2 text-white/70">Difícil</span>
                    <span className="rounded-lg py-2 font-semibold text-black" style={{ backgroundColor: VERDE }}>Bom</span>
                    <span className="rounded-lg border border-white/10 py-2 text-white/70">Fácil</span>
                  </div>
                </Celular>
              </div>
              <p className="mt-4 text-center text-sm text-white/45">Telas com dados de exemplo.</p>
            </RevealBlock>
          </div>
        </section>

        {/* ============ PERGUNTAS ============ */}
        <section className="border-t border-white/10 px-6 py-24">
          <div className="mx-auto max-w-3xl">
            <RevealText text="Perguntas frequentes" as="h2" className="text-3xl font-light leading-tight md:text-4xl" />
            <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {VOLANS_FAQ.map((f) => (
                <details key={f.pergunta} className="group py-6">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg text-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#5EC48E]">
                    {f.pergunta}
                    <span aria-hidden="true" className="transition-transform group-open:rotate-45" style={{ color: VERDE }}>
                      +
                    </span>
                  </summary>
                  <p className="mt-4 leading-relaxed text-white/65">{f.resposta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ============ CHAMADA ============ */}
        <section className="border-t border-white/10 px-6 py-24 text-center">
          <RevealText
            text="O Volans está em desenvolvimento"
            as="h2"
            className="mx-auto max-w-3xl text-3xl font-light leading-tight md:text-4xl"
          />
          <RevealBlock delay={0.15}>
            <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-white/60">
              O aplicativo do celular vai ser publicado aqui quando estiver pronto. Enquanto isso, conheça os outros apps da
              Polymata ou fale com a gente.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link
                href="/apps"
                className="rounded-full bg-[#5EC48E] px-7 py-3 text-sm font-medium text-black transition-colors hover:bg-white"
              >
                Ver os apps da Polymata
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
