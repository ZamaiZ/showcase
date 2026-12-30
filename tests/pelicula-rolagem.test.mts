import assert from "node:assert/strict"
import { test } from "node:test"
import { PLANOS, PROPORCAO } from "../lib/pelicula/planos.ts"
import { enquadrar, misturar, posicao, presenca } from "../lib/pelicula/rolagem.ts"

test("a posição vai do primeiro ao último passo sem voltar", () => {
  for (const estreito of [false, true]) {
    let antes = 0
    for (let rolagem = 0; rolagem <= 6000; rolagem += 20) {
      const f = posicao([0, 1, 2, 3, 4].map((n) => 900 + n * 1000 - rolagem), 900, estreito)
      assert.ok(f >= antes - 1e-9 && f - antes < 0.2, `${rolagem}: ${antes} a ${f}`)
      antes = f
    }
    assert.equal(antes, 4)
  }
})

test("a imagem cobre a tela em qualquer plano e janela", () => {
  for (const [W, H] of [[1440, 900], [375, 812], [980, 1758], [2560, 1080]])
    for (const plano of Object.values(PLANOS).flat()) {
      const razao = PROPORCAO[plano.imagem]
      const { x, y, escala } = enquadrar(plano, razao, W, H)
      const w = Math.max(W, H * razao) * escala
      assert.ok(x <= 0.01 && y <= 0.01 && x + w >= W - 0.01 && y + w / razao >= H - 0.01, `${plano.imagem} ${W}x${H}`)
    }
})

test("a câmera se desloca na mesma imagem e funde entre imagens diferentes", () => {
  const plano = (imagem: string, x: number) => ({ imagem, x, y: 0.5, z: 1, b: 0 })
  assert.deepEqual(misturar([plano("a", 0), plano("a", 1)], 0.5), [{ ...plano("a", 0.5), opacidade: 1 }])
  assert.deepEqual(misturar([plano("a", 0), plano("b", 1)], 0.5).map((camada) => camada.imagem), ["a", "b"])
  assert.deepEqual(misturar([plano("a", 0), plano("b", 1)], 9).map((camada) => camada.imagem), ["b"])
})

test("duas seções vizinhas nunca aparecem fortes ao mesmo tempo", () => {
  for (let divisa = 0; divisa <= 900; divisa += 10) {
    const antes = presenca(-2000, divisa, 900)
    const depois = presenca(divisa, 3000, 900)
    assert.ok(Math.min(antes, depois) < 0.05, `${divisa}`)
  }
})
