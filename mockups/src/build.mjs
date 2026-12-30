// Junta os mockups num único HTML, com as capturas embutidas em WebP.
// Uso: node mockups/src/build.mjs
import { readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"
import { projects } from "./projects.mjs"

const src = path.dirname(fileURLToPath(import.meta.url))
const cases = path.join(src, "..", "..", "public", "cases")

const browser = await chromium.launch({ channel: "msedge" })
const page = await browser.newPage()

async function webp(file, maxWidth) {
  const data = `data:image/png;base64,${readFileSync(path.join(cases, file)).toString("base64")}`
  return page.evaluate(
    async ([url, max]) => {
      const bitmap = await createImageBitmap(await (await fetch(url)).blob())
      const width = Math.min(max, bitmap.width)
      const height = Math.round((bitmap.height * width) / bitmap.width)
      const canvas = new OffscreenCanvas(width, height)
      canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height)
      const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.82 })
      return new Promise((done) => {
        const reader = new FileReader()
        reader.onload = () => done(reader.result)
        reader.readAsDataURL(blob)
      })
    },
    [data, maxWidth],
  )
}

const data = []
for (const project of projects) {
  const shots = []
  for (const [file, label] of project.shots) shots.push({ label, src: await webp(file, 1280) })
  const phone = project.phone ? await webp(project.phone, 420) : null
  data.push({ ...project, shots, phone })
}
await browser.close()

const read = (name) => readFileSync(path.join(src, name), "utf8")
const targets = [
  { out: "portfolio-mockups.html", shell: "shell.html", css: ["style.css"], js: ["common.js", "areia.js", "montagem.js", "orbita.js", "main.js"] },
  { out: "portfolio-areia.html", shell: "hibrido.html", css: ["style.css", "hibrido.css"], js: ["common.js", "hibrido.js"] },
]
for (const target of targets) {
  const html = read(target.shell)
    .replace("/*STYLE*/", () => target.css.map(read).join("\n"))
    .replace("/*SCRIPT*/", () => [`const PROJECTS = ${JSON.stringify(data)}`, ...target.js.map(read)].join("\n"))
  const out = path.join(src, "..", target.out)
  writeFileSync(out, html)
  console.log(`${out} ${(html.length / 1024 / 1024).toFixed(1)} MB`)
}
