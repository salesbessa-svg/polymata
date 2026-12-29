import type { Metadata } from "next"
import { SHARE_IMAGES, jsonLdScript, pageMetadata, webPageJsonLd } from "@/lib/seo"

const PAGE = {
  title: "Volans no celular | Instalar o app | Polymata",
  description:
    "Instale o Volans no celular em poucos toques: o app abre pelo site, fica na tela inicial e se liga ao Volans do seu PC lendo um QR. Estude no celular o que você preparou no computador, com ele conectado.",
  path: "/apps/volans/mobile",
  image: SHARE_IMAGES.volans,
}

export const metadata: Metadata = pageMetadata({ ...PAGE, absoluteTitle: true })

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          webPageJsonLd({
            path: PAGE.path,
            name: "Volans no celular: instalar o app",
            description: PAGE.description,
            image: PAGE.image,
          }),
        )}
      />
      {children}
    </>
  )
}
