import type { ProjetoId } from "./textos.ts"

/** Fundo, superfície, linha e destaque de cada projeto. O bordô escuro é a base de todos. */
export const TONS: Record<ProjetoId | "base", [string, string, string, string]> = {
  base: ["#1a0f12", "#2b191d", "#553239", "#dba7ab"],
  tavvi: ["#1c0f10", "#2e191a", "#5a3233", "#e2b092"],
  quarto: ["#1b1010", "#2d1c1a", "#583832", "#e2ba84"],
  ozma: ["#190f12", "#2a1a1d", "#51343a", "#a9cdb6"],
  casamento: ["#1b1012", "#2d1c1e", "#563a3a", "#dfc9a2"],
  wishlist: ["#1a1012", "#2c1c1e", "#553839", "#cbcf9c"],
  robo: ["#1a1015", "#2a1b22", "#503843", "#b1c3de"],
  suite: ["#1a1016", "#2a1b25", "#4f3646", "#c8b2dc"],
  ehfi: ["#1c0e15", "#2e1a24", "#573247", "#e5a5b9"],
  petshop: ["#1a1011", "#2c1c1d", "#553938", "#d3cf9e"],
}

/** O tom como propriedades CSS, para aplicar em `style`. */
export const tomCss = (id: ProjetoId | "base") =>
  Object.fromEntries(["--bg", "--sf", "--ln", "--ac"].map((nome, i) => [nome, TONS[id][i]]))
