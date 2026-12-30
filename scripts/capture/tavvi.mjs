// Capturas do Tavvi: telas abertas, direto da produção, com o restaurante de teste.
// Só navega e abre menus: nada é enviado nem digitado além da busca pública. Uso: pnpm capture:tavvi
import path from "node:path"
import { chromium } from "playwright-core"

import { outputDir, viewports } from "./lib.mjs"

const PRODUCTION = "https://tavvi-app.vercel.app"
const MENU = "/restaurante-teste"

async function session(browser, out, device, colorScheme = "dark") {
  const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", colorScheme })
  const page = await context.newPage()
  const settle = async (ms = 2500) => {
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}) // realtime pode manter a rede ocupada
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(ms)
  }
  const open = async (route) => {
    await page.goto("about:blank") // mudar só o #hash não recarrega e deixaria o diálogo anterior aberto
    await page.goto(PRODUCTION + route, { waitUntil: "load" })
    await settle()
  }
  const shot = async (name) => {
    const file = `${name}-${device}.png`
    await page.screenshot({ path: path.join(out, file) })
    console.log(file)
  }
  return { context, page, open, settle, shot }
}

async function capture(browser, out, device) {
  const { context, page, open, settle, shot } = await session(browser, out, device)

  await open("/")
  await shot("01-inicio")
  await page.getByRole("combobox").fill("re")
  await page.getByText("Bistrô Rendez-Vous").first().waitFor()
  await settle(1500)
  await shot("02-busca")

  await open(MENU)
  await shot("03-perfil")
  await page.getByRole("button", { name: "Deixar feedback anônimo" }).click() // abre o formulário, sem enviar
  await settle(1500)
  await shot("04-feedback")

  await open(`${MENU}#public-menu`)
  await shot("05-cardapio")

  // no computador os detalhes já ficam ao lado do prato; no celular abrem numa gaveta
  if (device === "mobile") {
    await page.getByRole("button", { name: "Detalhes" }).first().click()
    await settle(1500)
    await shot("05b-detalhes")
    await page.getByRole("button", { name: "Fechar detalhes do prato" }).click()
    await settle(1000)
  }

  const categories = page.getByRole("navigation", { name: "Navegação do cardápio" })
  for (const [name, category] of [
    ["06-pratos", "Pratos"],
    ["07-coqueteis", "Coquetéis Clássicos"],
    ["08-vinhos", "Vinhos Tintos"],
    ["09-sobremesas", "Sobremesas"],
  ]) {
    await categories.getByRole("button", { name: category, exact: true }).click()
    await settle(3000)
    await shot(name)
  }
  await context.close()

  const light = await session(browser, out, device, "light")
  await light.open(MENU)
  await light.shot("10-perfil-claro")
  await light.open("/painel/entrar")
  await light.shot("11-entrada-painel")
  await light.open("/admin/entrar")
  await light.shot("12-entrada-admin")
  await light.context.close()
}

const out = await outputDir("tavvi")
const browser = await chromium.launch({ channel: "msedge" })
try {
  for (const device of ["desktop", "mobile"]) await capture(browser, out, device)
} finally {
  await browser.close()
}
