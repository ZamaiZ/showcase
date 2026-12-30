// Converte as telas do manifesto para WebP, no canvas do Edge (sem dependência de imagem).
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"
import { cases } from "./cases-manifest.mjs"

const root = fileURLToPath(new URL("..", import.meta.url))
const out = path.join(root, "public", "cases", "web")

await rm(out, { recursive: true, force: true })
const browser = await chromium.launch({ channel: "msedge" })
const sizes = {}

try {
  const page = await browser.newPage()
  for (const [id, source, maxWidth] of cases) {
    const png = (await readFile(path.join(root, source))).toString("base64")
    const webp = await page.evaluate(
      async ({ url, max }) => {
        const bitmap = await createImageBitmap(await (await fetch(url)).blob())
        const width = Math.min(bitmap.width, max)
        const height = Math.round((bitmap.height * width) / bitmap.width)
        const canvas = new OffscreenCanvas(width, height)
        const context = canvas.getContext("2d")
        context.imageSmoothingQuality = "high"
        context.drawImage(bitmap, 0, 0, width, height)
        const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.82 })
        const data = await new Promise((done) => {
          const reader = new FileReader()
          reader.onload = () => done(reader.result)
          reader.readAsDataURL(blob)
        })
        return { width, height, data: data.split(",")[1] }
      },
      { url: `data:image/png;base64,${png}`, max: maxWidth }
    )
    const file = path.join(out, `${id}.webp`)
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, Buffer.from(webp.data, "base64"))
    sizes[id] = { src: `/cases/web/${id}.webp`, width: webp.width, height: webp.height }
  }
} finally {
  await browser.close()
}

await writeFile(path.join(root, "lib", "case-images.json"), `${JSON.stringify(sizes, null, 2)}\n`)
console.log(`${cases.length} imagens em public/cases/web`)
