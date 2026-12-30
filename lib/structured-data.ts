import { archiveProjects, projects } from "./portfolio-data.ts"
import { siteDescription, siteName, siteUrl } from "./site.ts"

const source = (name: string, description: string, repository: string | null) => ({
  "@type": "SoftwareSourceCode",
  name,
  description,
  ...(repository && { codeRepository: repository }),
})

const items = [
  ...projects.map((project) => {
    const versions = project.shots.filter((shot) => shot.repository)
    return {
      ...source(project.name, project.line, project.repository),
      ...(project.live && { url: project.live }),
      ...(versions.length > 0 && {
        hasPart: versions.map((shot) => source(shot.label, project.line, shot.repository)),
      }),
    }
  }),
  ...archiveProjects.map((project) => source(project.title, project.description, project.repository)),
]

export function getPortfolioStructuredData() {
  const websiteId = `${siteUrl.toString()}#website`
  const pageId = `${siteUrl.toString()}#page`
  const projectsId = `${siteUrl.toString()}#projects`

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: siteName,
        url: siteUrl.toString(),
        inLanguage: "pt-BR",
      },
      {
        "@type": "CollectionPage",
        "@id": pageId,
        name: siteName,
        description: siteDescription,
        url: siteUrl.toString(),
        inLanguage: "pt-BR",
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": projectsId },
      },
      {
        "@type": "ItemList",
        "@id": projectsId,
        name: "Projetos apresentados",
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: items.length,
        itemListElement: items.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: project,
        })),
      },
    ],
  }
}
