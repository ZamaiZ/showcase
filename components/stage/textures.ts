// Imagens que viram textura: carregadas sob demanda e compostas num canvas.
import type { Layer } from "@/lib/portfolio-data"

const images = new Map<string, Promise<HTMLImageElement>>()

export function loadImage(src: string) {
  let image = images.get(src)
  if (!image) {
    image = new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => {
        images.delete(src)
        reject(new Error(`imagem não carregou: ${src}`))
      }
      element.src = src
    })
    images.set(src, image)
  }
  return image
}

/** Tela e celular numa só imagem de fundo transparente; a mesma composição do CSS de `.screen__frame`. */
export function composeScreen(screen: HTMLImageElement, phone: HTMLImageElement | null) {
  const width = 1280
  const height = Math.round((width * screen.naturalHeight) / screen.naturalWidth)
  const canvas = document.createElement("canvas")
  canvas.width = width + (phone ? 90 : 0)
  canvas.height = height + (phone ? 70 : 0)
  const context = canvas.getContext("2d")!
  const rounded = (x: number, y: number, w: number, h: number, radius: number) => {
    context.beginPath()
    context.roundRect(x, y, w, h, radius)
  }

  context.save()
  rounded(0, 0, width, height, 22)
  context.clip()
  context.drawImage(screen, 0, 0, width, height)
  context.restore()

  if (phone) {
    const w = 250
    const h = Math.min(Math.round((w * phone.naturalHeight) / phone.naturalWidth), canvas.height - 40)
    const x = canvas.width - w - 9
    const y = canvas.height - h - 9
    context.fillStyle = "#0d0d10"
    rounded(x - 9, y - 9, w + 18, h + 18, 44)
    context.fill()
    context.save()
    rounded(x, y, w, h, 36)
    context.clip()
    context.drawImage(phone, x, y, w, h)
    context.restore()
  }
  return canvas
}

/** A palavra da abertura, para os grãos formarem. `family` é o nome real da fonte, já carregada. */
export function drawWord(text: string, family: string) {
  const canvas = document.createElement("canvas")
  canvas.width = 1280
  canvas.height = 520
  const context = canvas.getContext("2d")!
  context.fillStyle = "#eadbbf"
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.font = `600 236px ${family}`
  context.fillText(text, 640, 260, 1240)
  return canvas
}

/** Uma camada do "ver por dentro", do tamanho da tela: nome em cima, um bloco por item embaixo. */
export function drawLayer({
  aspect,
  number,
  layer,
  accent,
  fonts,
}: {
  aspect: number
  number: 2 | 3 | 4
  layer: Layer
  accent: string
  fonts: { mono: string; sans: string }
}) {
  const canvas = document.createElement("canvas")
  canvas.width = 1280
  canvas.height = Math.round(1280 / aspect)
  const { width, height } = canvas
  const context = canvas.getContext("2d")!
  const box = (x: number, y: number, w: number, h: number, radius: number, fill: string, line: string, thickness: number) => {
    context.beginPath()
    context.roundRect(x, y, w, h, radius)
    context.fillStyle = fill
    context.fill()
    context.strokeStyle = line
    context.lineWidth = thickness
    context.stroke()
  }

  box(4, 4, width - 8, height - 8, 26, "rgba(27, 22, 18, .95)", accent, 7)
  context.fillStyle = "rgba(234, 219, 191, .16)"
  for (let x = 48; x < width - 20; x += 40) for (let y = 48; y < height - 20; y += 40) context.fillRect(x, y, 4, 4)

  context.fillStyle = accent
  context.font = `500 56px ${fonts.mono}`
  context.fillText(`0${number}  ${layer.name.toUpperCase()}`, 56, height * 0.61)

  const space = 24
  const block = (width - 112 - space * (layer.items.length - 1)) / layer.items.length
  layer.items.forEach((item, index) => {
    const x = 56 + index * (block + space)
    // a segunda camada leva os blocos na cor do projeto
    box(x, height * 0.66, block, height * 0.27, 14, number === 2 ? accent : "#3a3029", "rgba(234, 219, 191, .5)", 3)
    context.fillStyle = number === 2 ? "#16110d" : "#f1e9dd"
    context.font = `600 52px ${fonts.sans}`
    context.textAlign = "center"
    context.textBaseline = "middle"
    context.fillText(item, x + block / 2, height * 0.795, block - 28)
    context.textAlign = "left"
    context.textBaseline = "alphabetic"
  })
  return canvas
}
