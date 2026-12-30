// Capturas do painel local do robô da Markinvest, com execuções fictícias.
// Roda a partir de uma pasta temporária: não lê config, .env, dados nem downloads reais. Uso: pnpm capture:markinvest
import { execFileSync, spawn } from "node:child_process"
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import path from "node:path"
import { chromium } from "playwright-core"

import { outputDir, projectDir, viewports } from "./lib.mjs"

const APP = projectDir("markinvest-auto")
const PYTHON = path.join(APP, ".venv/Scripts/python.exe")
const PORT = 8775 // fora da porta padrão, para não esbarrar num painel já aberto
const BASE = `http://127.0.0.1:${PORT}`
// fora da pasta do usuário: o painel mostra caminhos na tela
const ROOT = path.join(process.env.PUBLIC ?? "C:/Users/Public", "mega-rpa-demo")
const MARKER = path.join(ROOT, ".criado-pela-captura")

const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("MEGA_"))),
  PYTHONUTF8: "1",
  PYTHONPATH: path.join(APP, "src"),
  PLAYWRIGHT_BROWSERS_PATH: path.join(APP, ".local/ms-playwright"),
}

async function prepare() {
  if (existsSync(ROOT) && !existsSync(MARKER)) throw new Error(`${ROOT} já existe e não foi criada por este roteiro. Abortado.`)
  await rm(ROOT, { recursive: true, force: true })
  await mkdir(ROOT, { recursive: true })
  await writeFile(MARKER, "")
  const config = JSON.parse(await readFile(path.join(APP, "config.example.json"), "utf8"))
  config.orion = { ...config.orion, url: "https://orion.example.test/", download_dir: "downloads" }
  await writeFile(path.join(ROOT, "config.local.json"), JSON.stringify(config, null, 2))
  // valores de mentira, só para o painel não avisar que faltam credenciais; nada daqui é enviado
  const names = ["MEGA_PORTAL_USER", "MEGA_PORTAL_PASSWORD", "MEGA_APP_USER", "MEGA_APP_PASSWORD"]
  await writeFile(path.join(ROOT, ".env"), names.map((name) => `${name}=demonstracao`).join("\n"))
  await cp(path.join(APP, "examples"), path.join(ROOT, "examples"), { recursive: true })
  execFileSync(PYTHON, ["-m", "mega_rpa.ui.demo_seed"], { cwd: ROOT, env, stdio: "ignore" })
}

async function startPanel() {
  const up = () => fetch(`${BASE}/healthz`, { signal: AbortSignal.timeout(2000) }).then((r) => r.ok, () => false)
  if (await up()) throw new Error(`A porta ${PORT} já está em uso. Abortado.`)
  const child = spawn(PYTHON, ["-m", "mega_rpa", "ui", "--port", String(PORT), "--no-open"], { cwd: ROOT, env, stdio: "ignore" })
  const stop = () => execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" })
  for (let attempt = 0; attempt < 60; attempt++) {
    if (await up()) return stop
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  stop()
  throw new Error("O painel não respondeu.")
}

async function session(browser, device, colorScheme = "light") {
  const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", colorScheme })
  const page = await context.newPage()
  const settle = async (ms = 1500) => {
    await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {}) // o painel consulta o estado sem parar
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(ms)
  }
  const open = async (route) => {
    await page.goto(BASE + route, { waitUntil: "load" })
    await settle()
  }
  return { context, page, open, settle }
}

/** Uma simulação iniciada pelo próprio painel, para a tela "Ao vivo" ter o que mostrar. */
async function simulate(browser) {
  const { context, page, open, settle } = await session(browser, "desktop")
  await open("/nova")
  await page.getByText("Simulação", { exact: true }).first().click()
  await page.getByRole("button", { name: "Iniciar", exact: true }).click()
  await settle(5000)
  await context.close()
}

async function capture(browser, out, device) {
  const { context, page, open, settle } = await session(browser, device)
  const shot = async (name) => {
    const file = `${name}-${device}.png`
    await page.screenshot({ path: path.join(out, file) })
    console.log(file, "←", new URL(page.url()).pathname)
  }
  const tab = async (label, name) => {
    // no celular a barra de abas rola para o lado e o clique cai no vizinho; o foco ativa a aba do mesmo jeito
    await page.getByRole("tab", { name: new RegExp(label) }).focus()
    await settle()
    await shot(name)
  }
  for (const [name, route] of [
    ["01-painel", "/"],
    ["02-nova-execucao", "/nova"],
    ["03-ao-vivo", "/ao-vivo"],
    ["04-historico", "/historico"],
    ["05b-execucao-com-falha", "/historico/lancar/20201208-143000"],
    ["05-execucao-resumo", "/historico/lancar/20201208-100000"], // por último: as abas abaixo partem desta
  ]) {
    await open(route)
    await shot(name)
  }
  await tab("Logs", "06-execucao-logs")
  await tab("Capturas", "07-execucao-capturas")
  await tab("Resultados", "08-execucao-resultados")
  await open("/configuracoes")
  await shot("09-configuracoes")
  await open("/diagnostico")
  await settle(8000) // o diagnóstico roda um comando antes de responder
  await shot("10-diagnostico")
  await context.close()

  const dark = await session(browser, device, "dark")
  await dark.open("/")
  await dark.page.screenshot({ path: path.join(out, `11-painel-escuro-${device}.png`) })
  await dark.context.close()
}

const out = await outputDir("markinvest")
let stop
let browser
try {
  await prepare()
  stop = await startPanel()
  browser = await chromium.launch({ channel: "msedge" })
  await simulate(browser)
  for (const device of ["desktop", "mobile"]) await capture(browser, out, device)
} finally {
  await browser?.close()
  stop?.()
  if (existsSync(MARKER)) await rm(ROOT, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 })
  console.log(existsSync(ROOT) ? `ATENÇÃO: ${ROOT} não foi removida` : "pasta temporária removida")
}
