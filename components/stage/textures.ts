// Imagens que viram textura: carregadas sob demanda e compostas num canvas.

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
