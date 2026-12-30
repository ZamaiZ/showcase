// Capturas do "Quarto 3D" em produção (público, sem login). Só muda o estado no navegador da captura.
// Uso: pnpm capture:3d
import path from "node:path"
import { chromium } from "playwright-core"

import { outputDir, viewports } from "./lib.mjs"

const URL = "https://3d-sand-ten.vercel.app/"
const ONLY = process.env.CAPTURE_ONLY?.split(",") // ex.: "07,15", para refazer só algumas telas
// ângulos que o app não tem como atalho (equivalem a andar até lá)
const ANGLES = {
  setup: { pos: [1.55, 1.42, 2.55], target: [3.25, 0.92, 2.55] },
  cabeceira: { pos: [2.75, 1.4, 1.85], target: [1.35, 0.75, 0.25] },
  edicao: { pos: [1.75, 2.45, 3.35], target: [1.8, 0.3, 1.6] },
}

async function session(browser, out, device) {
  const context = await browser.newContext({ ...viewports[device], locale: "pt-BR" })
  context.setDefaultTimeout(60000)
  const page = await context.newPage()
  await page.goto(URL, { waitUntil: "load" })
  await page.waitForFunction(() => window.__quarto, null, { timeout: 90000 })
  await page.waitForTimeout(5000)

  const panel = page.locator("#panel")
  const open = async (tab) => {
    if (!(await panel.evaluate((el) => el.classList.contains("open")))) await panel.locator(".fab").click()
    await panel.locator(".tab", { hasText: tab }).click()
    await page.waitForTimeout(500)
  }
  const close = async () => {
    if (await panel.evaluate((el) => el.classList.contains("open"))) await panel.locator(".fab").click()
    await page.waitForTimeout(500)
  }
  const press = async (tab, name) => {
    await open(tab)
    await panel.locator(".page.on button", { hasText: name }).first().click()
  }
  const view = async (name) => {
    await press("Vista", name)
    await close()
  }
  const angle = async (id) => {
    await view("Da porta") // entra em órbita
    await page.evaluate(({ pos, target }) => {
      const { camera, rig } = window.__quarto
      camera.position.set(...pos)
      rig.orbit.target.set(...target)
      rig.orbit.update()
    }, ANGLES[id])
  }
  const scene = async (name) => {
    await press("Luz", name)
    await close()
  }
  const finish = async (name) => {
    await press("Ambiente", name)
    await close()
  }
  const shot = async (name) => {
    if (ONLY && !ONLY.some((prefix) => name.startsWith(prefix))) return
    await page.waitForTimeout(3500) // sombras e transições de luz
    const file = `${name}-${device}.png`
    await page.screenshot({ path: path.join(out, file) })
    console.log(file)
  }
  return { context, page, panel, open, close, press, view, angle, scene, finish, shot }
}

async function capture(browser, out, device) {
  const s = await session(browser, out, device)
  await s.press("Vista", "Alta")
  await s.press("Vista", "Órbita")
  await s.close()

  await s.view("Da porta")
  await s.shot("01-da-porta")
  await s.view("Da mesa")
  await s.shot("02-da-mesa")
  await s.view("De cima")
  await s.shot("03-de-cima")

  await s.angle("setup")
  await s.shot("04-setup")
  await s.scene("Trabalho")
  await s.shot("05-cena-trabalho")
  await s.scene("Cinema")
  await s.shot("06-cena-cinema")
  await s.angle("cabeceira")
  await s.scene("Noite ambiente")
  await s.shot("07-cabeceira-noite")
  await s.view("Da porta")
  await s.scene("Dia")
  await s.shot("08-cena-dia")

  await s.finish("Areia + carvalho")
  await s.shot("09-acabamento-areia")
  await s.finish("Sálvia + cimento")
  await s.shot("10-acabamento-salvia")

  await s.open("Ambiente")
  await s.shot("11-painel-ambiente")
  await s.open("Móveis")
  await s.shot("12-painel-moveis")
  await s.open("Luz")
  await s.shot("13-painel-luz")
  await s.open("Vista")
  await s.shot("14-painel-vista")

  await s.close()
  await s.finish("Original")
  await s.scene("Noite ambiente")
  await s.angle("edicao") // de cima e de trás, para o gizmo e as medidas ficarem visíveis
  await s.open("Móveis")
  await s.panel.locator(".row .name").filter({ hasText: /^Cama$/ }).dblclick()
  await s.close()
  await s.shot("15-modo-edicao")
  await s.context.close()
}

const out = await outputDir("3d")
const browser = await chromium.launch({ channel: "msedge", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] })
try {
  for (const device of ["desktop", "mobile"]) await capture(browser, out, device)
} finally {
  await browser.close()
}
