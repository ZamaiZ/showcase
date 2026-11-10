import {
  archiveProjects,
  featuredProjects,
  tavviVersions,
} from "@/lib/portfolio-data"
import { siteDescription, siteName, siteUrl } from "@/lib/site"

const projects = [
  {
    "@type": "SoftwareSourceCode",
    name: "TAVVI",
    description:
      "Cardápio digital e ferramentas de operação para restaurantes, apresentados em duas versões.",
    hasPart: tavviVersions.map((version) => ({
      "@type": "SoftwareSourceCode",
      name: version.label,
      description: version.description,
      codeRepository: version.repository,
    })),
  },
  ...featuredProjects.map((project) => ({
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.description,
    codeRepository: project.repository,
  })),
  ...archiveProjects.map((project) => ({
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.description,
    codeRepository: project.repository,
  })),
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
        numberOfItems: projects.length,
        itemListElement: projects.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: project,
        })),
      },
    ],
  }
}

