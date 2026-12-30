import type { ProjetoId } from "./textos.ts"

/** Um enquadramento do fundo: ponto de foco (0 a 1), aproximação e desfoque (0 nítido, 1 desfocado). */
export type Plano = { imagem: string; x: number; y: number; z: number; b: number }

const p = (imagem: string, x: number, y: number, z: number, b = 0): Plano => ({ imagem, x, y, z, b })

/** O primeiro plano é a chegada; os outros cinco acompanham os passos. */
export const PLANOS: Record<ProjetoId, Plano[]> = {
  // a comanda na mesa, o computador, o prato, os talheres e a mesa inteira
  tavvi: [p("prato", 0.5, 0.5, 1, 0.35), p("prato", 0.2, 0.75, 2), p("prato", 0.16, 0.16, 1.9), p("prato", 0.55, 0.42, 1.9), p("prato", 0.42, 0.8, 2.1), p("prato", 0.5, 0.45, 1.15)],
  quarto: [p("q-porta", 0.5, 0.5, 1.05, 0.4), p("q-cima", 0.5, 0.5, 1.05, 0.55), p("q-cima", 0.85, 0.62, 1.9, 0.15), p("q-edicao", 0.45, 0.42, 1.5, 0.2), p("q-porta", 0.62, 0.42, 1.7), p("q-cinema", 0.52, 0.45, 1.7)],
  ozma: [p("o-front-sup", 0.5, 0.2, 1, 0.3), p("o-front-sup", 0.38, 0.19, 1.5), p("o-front-deep", 0.5, 0.2, 1.35), p("o-front-sup", 0.55, 0.24, 1.7, 0.1), p("o-front-sup", 0.42, 0.53, 1.6), p("o-back-sup", 0.5, 0.2, 1.2)],
  casamento: [p("c-trigo", 0.5, 0.4, 1.05, 0.3), p("c-trigo", 0.3, 0.35, 1.9), p("c-trigo", 0.62, 0.62, 1.8), p("c-euca", 0.4, 0.55, 1.6), p("c-euca", 0.6, 0.3, 1.9), p("c-euca", 0.42, 0.42, 1.05)],
  wishlist: [p("w-lista", 0.5, 0.5, 1.1, 0.6), p("w-lista", 0.35, 0.15, 2.2, 0.4), p("w-lista", 0.4, 0.55, 1.9, 0.4), p("w-item", 0.84, 0.35, 2.4, 0.4), p("w-item", 0.84, 0.62, 2.8, 0.4), p("w-item", 0.75, 0.45, 1.5, 0.4)],
  robo: [p("r-exec", 0.5, 0.5, 1.1, 0.6), p("r-exec", 0.6, 0.55, 1.8, 0.45), p("r-vivo", 0.5, 0.6, 1.8, 0.45), p("r-vivo", 0.35, 0.7, 2.5, 0.45), p("r-exec", 0.55, 0.78, 2, 0.45), p("r-logs", 0.4, 0.75, 2, 0.45)],
  suite: [p("mapa", 0.5, 0.5, 1, 0.25), p("mapa", 0.42, 0.5, 1.3), p("mapa", 0.6, 0.35, 1.6), p("mapa", 0.3, 0.7, 2.2), p("mapa", 0.55, 0.55, 1.15), p("s-seo", 0.55, 0.4, 1.4, 0.5)],
  ehfi: [p("aluna", 0.5, 0.4, 1, 0.3), p("aluna", 0.55, 0.3, 1.9), p("aluna", 0.5, 0.62, 1.7), p("e-agenda", 0.55, 0.5, 1.7, 0.35), p("aluna", 0.55, 0.85, 1.9), p("aluna", 0.46, 0.18, 2)],
  petshop: [p("p-vendas", 0.5, 0.5, 1.05, 0.6), p("p-vendas", 0.4, 0.3, 1.8, 0.6), p("p-estoque", 0.5, 0.6, 1.7, 0.6), p("p-agenda", 0.55, 0.45, 1.6, 0.6), p("p-vendas", 0.65, 0.3, 2.1, 0.6), p("p-vendas", 0.45, 0.75, 1.7, 0.6)],
}

/** Planos alternados na abertura, na ordem. */
export const ABERTURA: Plano[] = [p("q-porta", 0.5, 0.45, 1.05), p("prato", 0.5, 0.42, 1.05), p("o-front-sup", 0.5, 0.18, 1), p("c-trigo", 0.45, 0.35, 1.3), p("mapa", 0.5, 0.5, 1.1)]
export const FECHO: Plano[] = [p("c-euca", 0.4, 0.45, 1.2), p("q-cinema", 0.52, 0.45, 1.25)]

/** Largura dividida pela altura de cada arquivo em public/pelicula. */
export const PROPORCAO: Record<string, number> = {
  prato: 1, "q-porta": 1.6, "q-cima": 1.6, "q-edicao": 1.6, "q-cinema": 1.6,
  "o-front-sup": 1100 / 2130, "o-front-deep": 1100 / 2130, "o-back-sup": 1100 / 2130,
  "c-trigo": 1500 / 1100, "c-euca": 1500 / 1100, "w-lista": 1.6, "w-item": 1.6,
  "r-exec": 1.6, "r-vivo": 1.6, "r-logs": 1.6, mapa: 2000 / 1300, "s-seo": 1280 / 722,
  aluna: 1.2, "e-agenda": 1280 / 722, "p-vendas": 1280 / 611, "p-estoque": 1280 / 610, "p-agenda": 1280 / 608,
}
