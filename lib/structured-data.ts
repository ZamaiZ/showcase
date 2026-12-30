import { GITHUB, PROJETOS, UI, type Lingua } from "./pelicula/textos.ts"
import { pagePath, siteDescription, siteTitle, siteUrl } from "./site.ts"

export function getPortfolioStructuredData(lingua: Lingua) {
  const url = new URL(pagePath[lingua], siteUrl).toString()
  const personId = `${siteUrl}#eduardo-zamai`

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: "Eduardo Zamai",
        jobTitle: UI.papel[lingua],
        url: siteUrl.toString(),
        sameAs: [GITHUB],
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#page`,
        name: siteTitle[lingua],
        description: siteDescription[lingua],
        url,
        inLanguage: lingua ? "en" : "pt-BR",
        mainEntity: { "@id": personId },
      },
      {
        "@type": "ItemList",
        "@id": `${url}#projects`,
        name: UI.nove[lingua],
        numberOfItems: PROJETOS.length,
        itemListElement: PROJETOS.map((projeto, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: projeto.nome,
            description: projeto.sobre[lingua],
            codeRepository: projeto.codigo,
            author: { "@id": personId },
            ...(projeto.site && { url: projeto.site }),
          },
        })),
      },
    ],
  }
}
