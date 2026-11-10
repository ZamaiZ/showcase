export type PortfolioImage = {
  src: string
  alt: string
  label: string
  width: number
  height: number
}

export type TavviVersion = {
  id: "legacy" | "app"
  label: string
  status: string
  description: string
  repository: string
  images: PortfolioImage[]
}

export type FeaturedProject = {
  id: "suite" | "ehfi" | "petshop"
  number: string
  title: string
  category: string
  description: string
  tags: string[]
  repository: string
  icon: "suite" | "ehfi" | "petshop"
  images: PortfolioImage[]
}

export type ArchiveProject = {
  number: string
  title: string
  description: string
  repository: string
  category: string
  icon: "nfc" | "astro" | "seo" | "zamai" | "movi" | "madri" | "bl" | "youtube"
}

export const tavviVersions: TavviVersion[] = [
  {
    id: "legacy",
    label: "TAVVI Legacy",
    status: "Versão original",
    description:
      "Cardápio digital e ferramentas de operação para restaurantes, com acesso por identificadores NFC.",
    repository: "https://github.com/ZamaiZ/tavvi-legacy",
    images: [
      {
        src: "/cases/Tavvi Original - Demo Vero Parme.png",
        alt: "Painel do cardápio do restaurante Véro Parmé no TAVVI Legacy",
        label: "Cardápio no painel",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/Tavvi Original - Cardápio.png",
        alt: "Visualização móvel do cardápio público do restaurante Véro Parmé",
        label: "Cardápio público",
        width: 262,
        height: 565,
      },
      {
        src: "/cases/Tavvi Original - Identificadores.png",
        alt: "Lista de identificadores por mesa no painel do TAVVI",
        label: "Identificadores",
        width: 1359,
        height: 767,
      },
    ],
  },
  {
    id: "app",
    label: "TAVVI App",
    status: "Nova versão",
    description:
      "Nova aplicação com descoberta de restaurantes, painel de gestão e onboarding.",
    repository: "https://github.com/ZamaiZ/tavvi-app",
    images: [],
  },
]

export const featuredProjects: FeaturedProject[] = [
  {
    id: "suite",
    number: "02",
    title: "Suite Rankup",
    category: "CRM · Prospecção · SEO",
    description:
      "Prospecção, gestão de relacionamento e análise de SEO reunidas em uma plataforma de trabalho.",
    tags: ["CRM", "Análise de SEO", "Visibilidade em IA"],
    repository: "https://github.com/ZamaiZ/suite",
    icon: "suite",
    images: [
      {
        src: "/cases/Suite Rankup - Análise de SEO.png",
        alt: "Análise técnica e visual de SEO no Suite Rankup",
        label: "Análise de SEO",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/Suite Rankup - CRM.png",
        alt: "Pipeline de relacionamento com leads no CRM da Suite",
        label: "CRM",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/Suite Rankup - Prospecção.png",
        alt: "Ferramenta de prospecção de empresas na Suite",
        label: "Prospecção",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/Suite Rankup - Briefing.png",
        alt: "Briefing de projeto preenchido no Suite Rankup",
        label: "Briefing",
        width: 1360,
        height: 2311,
      },
      {
        src: "/cases/Suite Rankup - Sondagem de IA.png",
        alt: "Sondagem de visibilidade em ferramentas de inteligência artificial",
        label: "Sondagem de IA",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/Suite Rankup - Análise de SEO BL.png",
        alt: "Relatório de análise de SEO para o projeto BL Ambiental",
        label: "Análise de SEO · BL Ambiental",
        width: 1359,
        height: 767,
      },
    ],
  },
  {
    id: "ehfi",
    number: "03",
    title: "EHFI",
    category: "Plataforma · Web e mobile",
    description:
      "Descoberta de atividades e agenda para alunos, profissionais e empresas.",
    tags: ["Atividades", "Agenda", "Perfis"],
    repository: "https://github.com/ehfitech/ehfi",
    icon: "ehfi",
    images: [
      {
        src: "/cases/EHFI - Welcome.png",
        alt: "Página inicial da plataforma EHFI com a experiência de descoberta de atividades",
        label: "Descoberta de atividades",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/EHFI - Cadastro Alunos.png",
        alt: "Cadastro de alunos na plataforma EHFI",
        label: "Cadastro de alunos",
        width: 1359,
        height: 767,
      },
      {
        src: "/cases/EHFI - Agenda Profissional.png",
        alt: "Agenda semanal do profissional na plataforma EHFI",
        label: "Agenda profissional",
        width: 1359,
        height: 767,
      },
    ],
  },
  {
    id: "petshop",
    number: "04",
    title: "Petshop Management",
    category: "Gestão · Operação",
    description:
      "Ferramentas para organizar agenda, estoque, vendas e atendimento de um pet shop.",
    tags: ["Agenda", "Estoque", "Vendas"],
    repository: "https://github.com/ZamaiZ/petshop-management",
    icon: "petshop",
    images: [
      {
        src: "/cases/Petshop - Vendas.png",
        alt: "Tela de vendas e atendimento no sistema de gestão do pet shop",
        label: "Vendas",
        width: 1359,
        height: 649,
      },
      {
        src: "/cases/Petshop - Estoque.png",
        alt: "Controle de estoque de produtos no sistema do pet shop",
        label: "Estoque",
        width: 1359,
        height: 648,
      },
      {
        src: "/cases/Petshop - Agenda.png",
        alt: "Agenda de atendimentos no sistema do pet shop",
        label: "Agenda",
        width: 1359,
        height: 646,
      },
    ],
  },
]

export const archiveProjects: ArchiveProject[] = [
  {
    number: "05",
    title: "NFC Menu",
    description: "Cardápio digital com acesso por tags NFC.",
    repository: "https://github.com/ZamaiZ/nfc-menu",
    category: "Produto",
    icon: "nfc",
  },
  {
    number: "06",
    title: "Astro Boilerplate CMS",
    description: "Base Astro para criação de sites institucionais.",
    repository: "https://github.com/ZamaiZ/astro-boilerplate-cms",
    category: "Web",
    icon: "astro",
  },
  {
    number: "07",
    title: "Monolithic SEO",
    description: "Análise e geração de SEO conectadas a sites Astro.",
    repository: "https://github.com/ZamaiZ/monolithic-seo",
    category: "Ferramenta",
    icon: "seo",
  },
  {
    number: "08",
    title: "Zamai.OS",
    description: "Sistema pessoal para rotinas, treinos e acompanhamento.",
    repository: "https://github.com/ZamaiZ/zamai.os",
    category: "Produto",
    icon: "zamai",
  },
  {
    number: "09",
    title: "MoviMundo",
    description: "Aplicativo móvel estruturado com Expo.",
    repository: "https://github.com/ZamaiZ/movimundo",
    category: "Mobile",
    icon: "movi",
  },
  {
    number: "10",
    title: "Madri Paisagismo",
    description: "Prévia de site institucional para paisagismo.",
    repository: "https://github.com/ZamaiZ/madri-paisagismo-previa",
    category: "Web",
    icon: "madri",
  },
  {
    number: "11",
    title: "BL Ambiental",
    description: "Prévia de site para serviços de paisagismo e manutenção.",
    repository: "https://github.com/ZamaiZ/bl-ambiental-previa",
    category: "Web",
    icon: "bl",
  },
  {
    number: "12",
    title: "YouTube Downloader",
    description: "Utilitário em Python para baixar vídeos do YouTube.",
    repository: "https://github.com/ZamaiZ/yt-downloader",
    category: "Ferramenta",
    icon: "youtube",
  },
]
