import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { test } from "node:test"
import { NO_REPO, TRECHOS } from "../lib/pelicula/codigo.ts"
import { PLANOS, PROPORCAO } from "../lib/pelicula/planos.ts"
import { AREAS, PROJETOS, UI } from "../lib/pelicula/textos.ts"

test("nove projetos na ordem, com cinco passos, cinco trechos e seis planos", () => {
  assert.deepEqual(
    PROJETOS.map((projeto) => projeto.id),
    ["tavvi", "quarto", "ozma", "casamento", "wishlist", "robo", "suite", "ehfi", "petshop"]
  )
  for (const { id, passos } of PROJETOS) {
    assert.equal(passos.length, 5, id)
    assert.equal(TRECHOS[id].length, 5, id)
    assert.equal(PLANOS[id].length, 6, id)
  }
})

test("todo texto existe em português e em inglês", () => {
  const pares = [
    ...Object.values(UI),
    ...Object.values(NO_REPO),
    ...AREAS.map(([nome]) => nome),
    ...PROJETOS.flatMap((p) => [p.tipo, p.sobre, p.forma, ...(p.nota ? [p.nota] : []), ...p.passos.flatMap((s) => [s.titulo, s.texto])]),
    ...Object.values(TRECHOS).flatMap((lista) => lista.map((trecho) => trecho.motivo)),
  ]
  for (const par of pares) {
    assert.equal(par.length, 2)
    assert.ok(par.every((texto) => texto.trim().length > 0), par[0])
  }
})

test("linhas em destaque existem e cabem na coluna", () => {
  for (const [id, lista] of Object.entries(TRECHOS))
    for (const { codigo, destaque, arquivo } of lista) {
      const linhas = codigo.split("\n")
      for (const n of destaque) assert.ok(linhas[n - 1]?.trim(), `${id}: ${arquivo}, linha ${n}`)
      assert.ok(Math.max(...linhas.map((linha) => linha.length)) <= 68, `${id}: ${arquivo}`)
    }
})

test("o fundo muda a cada passo e todo arquivo existe", () => {
  for (const [id, planos] of Object.entries(PLANOS))
    planos.forEach((plano, i) => {
      assert.ok(PROPORCAO[plano.imagem], plano.imagem)
      for (const sufixo of ["", "-b"]) assert.ok(existsSync(`public/pelicula/${plano.imagem}${sufixo}.webp`), plano.imagem)
      if (i) assert.notDeepEqual(plano, planos[i - 1], `${id}, plano ${i}`)
    })
})
