import type { Plano } from "./planos.ts"

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const misturaNumero = (a: number, b: number, k: number) => a + (b - a) * k

/** Curva suave de 0 a 1 enquanto `v` vai de `a` a `b`. */
export function suave(v: number, a: number, b: number) {
  const k = limitar((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}

/**
 * Posição contínua entre os passos. Recebe o topo de cada passo na janela.
 * Um passo entra enquanto seu topo sobe pela faixa de leitura; fora dela, a cena fica parada.
 */
export function posicao(topos: number[], altura: number, estreito: boolean) {
  const [entra, chega] = estreito ? [0.98, 0.66] : [0.86, 0.44]
  return topos.slice(1).reduce((soma, topo) => soma + 1 - suave(topo, altura * chega, altura * entra), 0)
}

/** Presença de uma seção: surge do bordô ao entrar e volta a ele antes de a próxima surgir. */
export const presenca = (topo: number, base: number, altura: number) =>
  Math.min(1 - suave(topo, altura * 0.12, altura * 0.58), suave(base, altura * 0.58, altura))

/** Leva o foco do plano ao centro da tela sem deixar borda à mostra. */
export function enquadrar(plano: Pick<Plano, "x" | "y" | "z">, proporcao: number, largura: number, altura: number) {
  const w = Math.max(largura, altura * proporcao) * Math.max(1, plano.z)
  const h = w / proporcao
  return {
    x: limitar(largura / 2 - plano.x * w, largura - w, 0),
    y: limitar(altura / 2 - plano.y * h, altura - h, 0),
    escala: w / Math.max(largura, altura * proporcao),
  }
}

export type Camada = { imagem: string; x: number; y: number; z: number; b: number; opacidade: number }

/** Plano na posição `q`. Na mesma imagem a câmera se desloca; entre imagens diferentes há fusão. */
export function misturar(planos: Plano[], q: number): Camada[] {
  const v = limitar(q, 0, planos.length - 1)
  const n = Math.min(Math.floor(v), planos.length - 2)
  const [a, b] = [planos[n], planos[n + 1]]
  const k = v - n
  if (a.imagem === b.imagem)
    return [
      {
        imagem: a.imagem,
        x: misturaNumero(a.x, b.x, k),
        y: misturaNumero(a.y, b.y, k),
        z: a.z * (b.z / a.z) ** k,
        b: misturaNumero(a.b, b.b, k),
        opacidade: 1,
      },
    ]
  return [
    { ...a, z: a.z * (1 + 0.12 * k), opacidade: 1 - suave(k, 0.3, 1) },
    { ...b, z: b.z * (1.12 - 0.12 * k), opacidade: suave(k, 0, 0.7) },
  ].filter((camada) => camada.opacidade > 0)
}
