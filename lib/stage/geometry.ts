// Onde cada peça de areia fica na janela. Sem imports: o node --test lê este arquivo direto.

export type Box = { x: number; y: number; width: number; height: number }
/** Paralelogramo: canto de origem e os dois lados. */
export type Frame = { origin: [number, number]; axisX: [number, number]; axisY: [number, number] }

/** Tela empilhada: janela estreita ou em pé. O CSS usa o mesmo corte. */
export const isSmall = (width: number, height: number) => width <= 820 || height >= width

/** A área do palco; o CSS de `.screen` repete estes números. `small` vem da janela, que inclui a barra de rolagem. */
export function stageBox(width: number, height: number, small = isSmall(width, height)): Box {
  return small
    ? { x: 12, y: 66, width: width - 24, height: height * 0.5 - 80 }
    : { x: width * 0.34, y: 76, width: width * 0.63, height: height - 236 }
}

/** A tela de frente: cabe na caixa, centrada, sem deformar. */
export function flatFrame(aspect: number, box: Box): Frame {
  const width = Math.min(box.width, box.height * aspect)
  const height = width / aspect
  return {
    origin: [box.x + (box.width - width) / 2, box.y + (box.height - height) / 2],
    axisX: [width, 0],
    axisY: [0, height],
  }
}

/** Camada isométrica `index` (0 é a de cima) de uma pilha de quatro. */
export function layerFrame(aspect: number, box: Box, index: 0 | 1 | 2 | 3, small: boolean): Frame {
  const gap = 0.21
  const wide = 0.9135 + 0.4067 / aspect
  const tall = 0.2236 + 0.5025 / aspect
  // No computador sobra um terço da largura para as legendas.
  const size = Math.min((small ? box.width : box.width * 0.68) / wide, box.height / (tall + 3 * gap))
  const axisX: [number, number] = [0.9135 * size, 0.2236 * size]
  const axisY: [number, number] = [(-0.4067 * size) / aspect, (0.5025 * size) / aspect]
  const left = small ? box.x + (box.width - size * wide) / 2 : box.x
  const top = box.y + (box.height - size * (tall + 3 * gap)) / 2
  return { origin: [left - axisY[0], top + index * size * gap], axisX, axisY }
}

export function corners({ origin: [x, y], axisX, axisY }: Frame): [number, number][] {
  return [
    [x, y],
    [x + axisX[0], y + axisX[1]],
    [x + axisX[0] + axisY[0], y + axisX[1] + axisY[1]],
    [x + axisY[0], y + axisY[1]],
  ]
}
