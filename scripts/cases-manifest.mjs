// Telas que o site mostra: [id, origem no repositório, largura máxima].
// Cada id vira public/cases/web/<id>.webp. Rode `pnpm cases:optimize` depois de mexer aqui.
const desktop = (id, source) => [id, source, 1280]
const phone = (id, source) => [id, source, 420]

const shot = (id, file) => desktop(id, `captures/${file}-desktop.png`)
const shotPhone = (id, file) => phone(id, `captures/${file}-mobile.png`)
const legacy = (file) => `public/cases/${file}.png`

/** @type {[id: string, source: string, maxWidth: 1280 | 420][]} */
export const cases = [
  shot("tavvi/cardapio", "tavvi/51-nori-cardapio"),
  shot("tavvi/gestao", "tavvi/22-cardapio"),
  shot("tavvi/estoque", "tavvi/26-estoque"),
  shot("tavvi/fidelidade", "tavvi/29-fidelidade"),
  shotPhone("tavvi/celular", "tavvi/51-nori-cardapio"),
  desktop("tavvi/original-painel", legacy("Tavvi Original - Demo Vero Parme")),
  phone("tavvi/original-cardapio", legacy("Tavvi Original - Cardápio")),
  desktop("tavvi/original-identificadores", legacy("Tavvi Original - Identificadores")),

  shot("quarto/porta", "3d/01-da-porta"),
  shot("quarto/cinema", "3d/06-cena-cinema"),
  shot("quarto/cima", "3d/03-de-cima"),
  shot("quarto/edicao", "3d/15-modo-edicao"),
  shotPhone("quarto/celular", "3d/01-da-porta"),

  shot("ozma/musculos", "ozma/09-treino-corpo"),
  shot("ozma/hoje", "ozma/02-hoje"),
  shot("ozma/refeicoes", "ozma/06-refeicoes"),
  shot("ozma/escuro", "ozma/17-treino-escuro"),
  shotPhone("ozma/celular", "ozma/06-refeicoes"),

  shot("casamento/envelope", "wedding/02-envelope"),
  shot("casamento/confirmacao", "wedding/03-confirmacao"),
  shot("casamento/lista", "wedding/04-lista"),
  shot("casamento/painel", "wedding/07-painel"),
  shotPhone("casamento/celular", "wedding/02-envelope"),

  shot("wishlist/visao", "wishlist/02-visao-geral"),
  shot("wishlist/desejos", "wishlist/03-desejos"),
  shot("wishlist/item", "wishlist/04-item"),
  shotPhone("wishlist/celular", "wishlist/03-desejos"),

  shot("robo/painel", "markinvest/01-painel"),
  shot("robo/ao-vivo", "markinvest/03-ao-vivo"),
  shot("robo/execucao", "markinvest/05-execucao-resumo"),
  shot("robo/logs", "markinvest/06-execucao-logs"),
  shotPhone("robo/celular", "markinvest/03-ao-vivo"),

  desktop("suite/crm", legacy("Suite Rankup - CRM")),
  desktop("suite/seo", legacy("Suite Rankup - Análise de SEO")),
  desktop("suite/prospeccao", legacy("Suite Rankup - Prospecção")),
  desktop("suite/sondagem", legacy("Suite Rankup - Sondagem de IA")),
  desktop("suite/briefing", legacy("Suite Rankup - Briefing")),
  desktop("suite/seo-backlink", legacy("Suite Rankup - Análise de SEO BL")),

  desktop("ehfi/descoberta", legacy("EHFI - Welcome")),
  desktop("ehfi/agenda", legacy("EHFI - Agenda Profissional")),
  desktop("ehfi/cadastro", legacy("EHFI - Cadastro Alunos")),

  desktop("petshop/vendas", legacy("Petshop - Vendas")),
  desktop("petshop/estoque", legacy("Petshop - Estoque")),
  desktop("petshop/agenda", legacy("Petshop - Agenda")),
]
