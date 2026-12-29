import type { Metadata } from "next"
import { SITE_URL } from "@/lib/newsletter-shared-url"
import { SHARE_IMAGES, jsonLdScript, pageMetadata, webPageJsonLd } from "@/lib/seo"
import { VOLANS_FAQ } from "./conteudo"

const PAGE = {
  title: "Volans | Assistente de estudos com IA local | Polymata",
  description:
    "Volans é o assistente de estudos da Polymata com inteligência artificial no seu próprio computador: biblioteca, leituras, flashcards com revisão espaçada, simulados e plano da semana, também no celular ligado ao seu computador.",
  path: "/volans",
  image: SHARE_IMAGES.volans,
}

const base = pageMetadata({ ...PAGE, absoluteTitle: true })

export const metadata: Metadata = {
  ...base,
  keywords: [
    "Volans",
    "assistente de estudos",
    "IA local",
    "inteligência artificial local",
    "flashcards",
    "revisão espaçada",
    "simulados",
    "plano de estudos",
    "Obsidian",
    "Polymata",
  ],
}

const volansJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/volans/#app`,
      name: "Volans",
      url: `${SITE_URL}/volans`,
      image: `${SITE_URL}/volans/icone.png`,
      description:
        "Assistente de estudos com IA local: biblioteca, leituras com conceitos e fontes, flashcards com revisão espaçada, simulados, pergunte à biblioteca com referências em ABNT e plano da semana. No celular, o mesmo estudo, com o computador conectado.",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Windows; Android e navegador (PWA) como companheiro",
      inLanguage: "pt-BR",
      publisher: { "@id": `${SITE_URL}/#organization` },
      creator: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Apps", item: `${SITE_URL}/apps` },
        { "@type": "ListItem", position: 3, name: "Volans", item: `${SITE_URL}/volans` },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/volans/#faq`,
      mainEntity: VOLANS_FAQ.map((f) => ({
        "@type": "Question",
        name: f.pergunta,
        acceptedAnswer: { "@type": "Answer", text: f.resposta },
      })),
    },
  ],
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          webPageJsonLd({
            path: PAGE.path,
            name: "Volans: assistente de estudos com IA local, da Polymata",
            description: PAGE.description,
            image: PAGE.image,
          }),
        )}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(volansJsonLd)} />
      {children}
    </>
  )
}
