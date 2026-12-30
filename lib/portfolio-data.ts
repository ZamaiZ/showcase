import sizes from "./case-images.json" with { type: "json" }

export type ArchiveProject = {
  title: string
  description: string
  repository: string
  category: string
}

export const archiveProjects: ArchiveProject[] = [
  {
    title: "NFC Menu",
    description: "Cardápio digital com acesso por tags NFC.",
    repository: "https://github.com/ZamaiZ/nfc-menu",
    category: "Produto",
  },
  {
    title: "Astro Boilerplate CMS",
    description: "Base Astro para criação de sites institucionais.",
    repository: "https://github.com/ZamaiZ/astro-boilerplate-cms",
    category: "Web",
  },
  {
    title: "Monolithic SEO",
    description: "Análise e geração de SEO conectadas a sites Astro.",
    repository: "https://github.com/ZamaiZ/monolithic-seo",
    category: "Ferramenta",
  },
  {
    title: "Zamai.OS",
    description: "Sistema pessoal para rotinas, treinos e acompanhamento.",
    repository: "https://github.com/ZamaiZ/zamai.os",
    category: "Produto",
  },
  {
    title: "MoviMundo",
    description: "Aplicativo móvel estruturado com Expo.",
    repository: "https://github.com/ZamaiZ/movimundo",
    category: "Mobile",
  },
  {
    title: "Madri Paisagismo",
    description: "Prévia de site institucional para paisagismo.",
    repository: "https://github.com/ZamaiZ/madri-paisagismo-previa",
    category: "Web",
  },
  {
    title: "BL Ambiental",
    description: "Prévia de site para serviços de paisagismo e manutenção.",
    repository: "https://github.com/ZamaiZ/bl-ambiental-previa",
    category: "Web",
  },
  {
    title: "YouTube Downloader",
    description: "Utilitário em Python para baixar vídeos do YouTube.",
    repository: "https://github.com/ZamaiZ/yt-downloader",
    category: "Ferramenta",
  },
]

export type ProjectId =
  | "tavvi"
  | "quarto"
  | "ozma"
  | "casamento"
  | "wishlist"
  | "robo"
  | "suite"
  | "ehfi"
  | "petshop"

export type CaseImage = {
  src: string
  width: number
  height: number
  alt: string
  label: string
}

export type Layer = { name: string; items: string[] }

export type Shot = {
  label: string
  screen: CaseImage
  phone: CaseImage | null
  repository: string | null
}

export type Project = {
  id: ProjectId
  name: string
  category: string
  line: string
  accent: string
  stack: string[]
  live: string | null
  repository: string | null
  layers: [Layer, Layer, Layer]
  /** O primeiro é o padrão. */
  shots: Shot[]
  /** O que o visor percorre. */
  gallery: CaseImage[]
}

function image(id: keyof typeof sizes, label: string, alt: string): CaseImage {
  return { ...sizes[id], label, alt }
}

const layer = (name: string, ...items: string[]): Layer => ({ name, items })

const owner = (name: string) => `https://github.com/ZamaiZ/${name}`

/** Monta um projeto: telas do seletor, celular comum a elas e imagens só do visor. */
function define(
  data: Omit<Project, "shots" | "gallery">,
  screens: [id: keyof typeof sizes, label: string, alt?: string][],
  options: {
    phone?: keyof typeof sizes
    shots?: Shot[]
    extras?: CaseImage[]
  } = {}
): Project {
  const alt = (label: string) => `Tela ${label} do projeto ${data.name}`
  const phone = options.phone ? image(options.phone, "Celular", alt("Celular")) : null
  const shots: Shot[] = [
    ...screens.map(([id, label, text]) => ({
      label,
      screen: image(id, label, text ?? alt(label)),
      phone,
      repository: null,
    })),
    ...(options.shots ?? []),
  ]
  const gallery = [
    ...shots.flatMap((shot) => [shot.screen, shot.phone]),
    ...(options.extras ?? []),
  ].filter((item): item is CaseImage => item !== null)

  return { ...data, shots, gallery: [...new Map(gallery.map((item) => [item.src, item])).values()] }
}

export const projects: Project[] = [
  define(
    {
      id: "tavvi",
      name: "Tavvi",
      category: "Plataforma para restaurantes",
      accent: "#ff7a45",
      line: "Cardápio público, operação do salão e administração: do prato à fidelidade.",
      stack: ["Next.js", "Supabase", "Vercel"],
      live: "https://tavvi-app.vercel.app/",
      repository: owner("tavvi-app"),
      layers: [
        layer("Interface", "Cardápio", "Painel", "Admin"),
        layer("Regras", "Fidelidade", "Estoque", "Caixa", "Chamados"),
        layer("Dados", "Postgres", "RLS", "Storage"),
      ],
    },
    [
      ["tavvi/cardapio", "Cardápio"],
      ["tavvi/gestao", "Gestão"],
      ["tavvi/estoque", "Estoque"],
      ["tavvi/fidelidade", "Fidelidade"],
    ],
    {
      phone: "tavvi/celular",
      shots: [
        {
          label: "Versão original",
          screen: image(
            "tavvi/original-painel",
            "Versão original",
            "Painel do cardápio do restaurante Véro Parmé no TAVVI Legacy"
          ),
          phone: image(
            "tavvi/original-cardapio",
            "Cardápio público",
            "Visualização móvel do cardápio público do restaurante Véro Parmé"
          ),
          repository: owner("tavvi-legacy"),
        },
      ],
      extras: [
        image(
          "tavvi/original-identificadores",
          "Identificadores",
          "Lista de identificadores por mesa no painel do TAVVI"
        ),
      ],
    }
  ),
  define(
    {
      id: "quarto",
      name: "Quarto 3D",
      category: "Ambiente 3D no navegador",
      accent: "#ffb547",
      line: "Um quarto navegável, com cenas de luz, acabamentos e móveis que se movem.",
      stack: ["Three.js", "TypeScript", "Vite"],
      live: "https://3d-sand-ten.vercel.app/",
      repository: owner("3d"),
      layers: [
        layer("Interface", "Painéis", "Vistas", "Edição"),
        layer("Cena", "Móveis", "Luzes", "Acabamentos"),
        layer("Motor", "Three.js", "WebGL"),
      ],
    },
    [
      ["quarto/porta", "Da porta"],
      ["quarto/cinema", "Cena cinema"],
      ["quarto/cima", "De cima"],
      ["quarto/edicao", "Edição"],
    ],
    { phone: "quarto/celular" }
  ),
  define(
    {
      id: "ozma",
      name: "Ozma",
      category: "Rotina e treino",
      accent: "#45d6a0",
      line: "O dia num lugar só: essenciais, água, sono, refeições e um corpo 3D que responde ao treino.",
      stack: ["React", "Supabase", "Vercel"],
      live: "https://ozma-app-mocha.vercel.app",
      repository: owner("ozma"),
      layers: [
        layer("Interface", "Hoje", "Refeições", "Treino"),
        layer("Regras", "Essenciais", "Água e sono", "Músculos"),
        layer("Dados", "Postgres", "Passkeys", "Tempo real"),
      ],
    },
    [
      ["ozma/musculos", "Músculos"],
      ["ozma/hoje", "Hoje"],
      ["ozma/refeicoes", "Refeições"],
      ["ozma/escuro", "Escuro"],
    ],
    { phone: "ozma/celular" }
  ),
  define(
    {
      id: "casamento",
      name: "Casamento",
      category: "Convite e lista de presentes",
      accent: "#c9a96a",
      line: "Envelope animado, confirmação por família e presentes reservados sem expor quem deu.",
      stack: ["React", "Motion", "Supabase"],
      live: "https://wedding-zamai-ez.vercel.app/",
      repository: owner("wedding"),
      layers: [
        layer("Interface", "Convite", "Lista", "Painel"),
        layer("Regras", "Confirmação", "Reserva"),
        layer("Dados", "Postgres", "Realtime", "Storage"),
      ],
    },
    [
      ["casamento/envelope", "Envelope"],
      ["casamento/confirmacao", "Confirmação"],
      ["casamento/lista", "Lista"],
      ["casamento/painel", "Painel"],
    ],
    { phone: "casamento/celular" }
  ),
  define(
    {
      id: "wishlist",
      name: "Wishlist",
      category: "Caderno de desejos",
      accent: "#e86f8f",
      line: "Desejos com foto, preço e prioridade, totais em tempo real e instalação como app.",
      stack: ["React", "Supabase", "PWA"],
      live: "https://wishlist-zamai.vercel.app/",
      repository: owner("wishlist"),
      layers: [
        layer("Interface", "Visão geral", "Desejos", "Categorias"),
        layer("Regras", "Totais", "Prioridade", "Fotos"),
        layer("Dados", "Postgres", "Realtime", "Storage"),
      ],
    },
    [
      ["wishlist/visao", "Visão geral"],
      ["wishlist/desejos", "Desejos"],
      ["wishlist/item", "Item"],
    ],
    { phone: "wishlist/celular" }
  ),
  define(
    {
      id: "robo",
      name: "Robô de AP",
      category: "Automação de ERP",
      accent: "#5b8cff",
      line: "Um robô lê a tela do ERP e lança autorizações de pagamento, com painel ao vivo.",
      stack: ["Python", "Playwright", "OpenCV"],
      live: null,
      repository: owner("rpa"),
      layers: [
        layer("Interface", "Painel", "Ao vivo", "Histórico"),
        layer("Visão", "OCR", "Mouse", "Teclado"),
        layer("Motor", "Python", "OpenCV"),
      ],
    },
    [
      ["robo/painel", "Painel"],
      ["robo/ao-vivo", "Ao vivo"],
      ["robo/execucao", "Execução"],
      ["robo/logs", "Logs"],
    ],
    { phone: "robo/celular" }
  ),
  define(
    {
      id: "suite",
      name: "Suite Rankup",
      category: "CRM, prospecção e SEO",
      accent: "#9b7bff",
      line: "Prospecção, relacionamento e análise de SEO numa só plataforma de trabalho.",
      stack: ["Next.js", "Supabase", "MapLibre"],
      live: null,
      repository: owner("suite"),
      layers: [
        layer("Interface", "CRM", "Prospecção", "SEO"),
        layer("Regras", "Leads", "Briefing", "IA"),
        layer("Dados", "Postgres", "Auth"),
      ],
    },
    [
      ["suite/crm", "CRM", "Pipeline de relacionamento com leads no CRM da Suite"],
      ["suite/seo", "SEO", "Análise técnica e visual de SEO no Suite Rankup"],
      ["suite/prospeccao", "Prospecção", "Ferramenta de prospecção de empresas na Suite"],
      ["suite/sondagem", "Sondagem de IA", "Sondagem de visibilidade em ferramentas de inteligência artificial"],
    ],
    {
      extras: [
        image("suite/briefing", "Briefing", "Briefing de projeto preenchido no Suite Rankup"),
        image("suite/seo-backlink", "Análise de SEO · Backlink", "Relatório de análise de SEO para o projeto"),
      ],
    }
  ),
  define(
    {
      id: "ehfi",
      name: "EHFI",
      category: "Atividades e agenda",
      accent: "#38c6e0",
      line: "Descoberta de atividades e agenda para alunos, profissionais e empresas.",
      stack: ["Next.js", "Supabase"],
      live: null,
      repository: "https://github.com/ehfitech/ehfi",
      layers: [
        layer("Interface", "Descoberta", "Agenda", "Perfis"),
        layer("Regras", "Alunos", "Profissionais", "Empresas"),
        layer("Dados", "Postgres", "Auth"),
      ],
    },
    [
      ["ehfi/descoberta", "Descoberta", "Página inicial da plataforma EHFI com a experiência de descoberta de atividades"],
      ["ehfi/agenda", "Agenda", "Agenda semanal do profissional na plataforma EHFI"],
      ["ehfi/cadastro", "Cadastro", "Cadastro de alunos na plataforma EHFI"],
    ]
  ),
  define(
    {
      id: "petshop",
      name: "Pet Shop",
      category: "Gestão de operação",
      accent: "#b9d94a",
      line: "Agenda, estoque, vendas e atendimento de um pet shop.",
      stack: ["Next.js", "Supabase"],
      live: null,
      repository: owner("petshop-management"),
      layers: [
        layer("Interface", "Agenda", "Estoque", "Vendas"),
        layer("Regras", "Atendimento", "Caixa"),
        layer("Dados", "Postgres", "Auth"),
      ],
    },
    [
      ["petshop/vendas", "Vendas", "Tela de vendas e atendimento no sistema de gestão do pet shop"],
      ["petshop/estoque", "Estoque", "Controle de estoque de produtos no sistema do pet shop"],
      ["petshop/agenda", "Agenda", "Agenda de atendimentos no sistema do pet shop"],
    ]
  ),
]

/** As três camadas do projeto mais a entrega, na ordem em que aparecem. */
export const layersOf = (project: Project): Layer[] => [
  ...project.layers,
  { name: "Entrega", items: project.stack },
]
