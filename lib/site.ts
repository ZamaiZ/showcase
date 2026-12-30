import type { Metadata } from "next"

import type { Lingua, Par } from "./pelicula/textos.ts"

export const siteUrl = new URL("https://showcase-five-red.vercel.app")

export const siteName = "Eduardo Zamai"

export const siteTitle: Par = ["Eduardo Zamai · Desenvolvedor full-stack", "Eduardo Zamai · Full-stack developer"]

export const siteDescription: Par = [
  "Nove projetos explicados passo a passo, com trechos do código: Tavvi, Quarto 3D, Ozma, Casamento, Wishlist, Robô de AP, Suite Rankup, EHFI e Pet Shop.",
  "Nine projects explained step by step, with code excerpts: Tavvi, Quarto 3D, Ozma, Casamento, Wishlist, Robô de AP, Suite Rankup, EHFI and Pet Shop.",
]

export const pagePath: Par = ["/", "/en"]

export function pageMetadata(lingua: Lingua): Metadata {
  const title = siteTitle[lingua]
  const description = siteDescription[lingua]
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: pagePath[lingua],
      languages: { "pt-BR": "/", en: "/en", "x-default": "/en" },
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: lingua ? "en_US" : "pt_BR",
      siteName,
      url: pagePath[lingua],
    },
    twitter: { card: "summary", title, description },
  }
}
