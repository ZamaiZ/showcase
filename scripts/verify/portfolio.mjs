// Verificação do portfólio no Edge. Precisa de `pnpm build` antes.
// VERIFY_ONLY=<trecho> roda só as verificações cujo nome contém o trecho.
import assert from "node:assert/strict"
import { execFileSync, spawn } from "node:child_process"
import net from "node:net"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright-core"

const PORT = 3100
const base = `http://localhost:${PORT}`
const root = fileURLToPath(new URL("../..", import.meta.url))
const NAMES = ["Tavvi", "Quarto 3D", "Ozma", "Casamento", "Wishlist", "Robô de AP", "Suite Rankup", "EHFI", "Pet Shop"]
const DESKTOP = { width: 1440, height: 900 }
const PHONE = { width: 390, height: 844 }

const checks = []
const check = (name, run) => checks.push({ name, run })

check("conteúdo sem JavaScript", async ({ open }) => {
  const page = await open({ javaScriptEnabled: false })
  assert.deepEqual(await page.locator("[data-project] h2").allInnerTexts(), NAMES)
  assert.equal(await page.locator("#archive a").count(), 8)
  const alts = await page.locator("[data-project] img").evaluateAll((list) => list.map((img) => img.alt))
  assert.ok(alts.length >= 9, `${alts.length} imagens`)
  assert.ok(alts.every((alt) => alt.length > 0), "imagem sem texto alternativo")
})

check("escuro e sem rolagem horizontal", async ({ open }) => {
  const isDark = (page) =>
    page.evaluate(() => ({
      dark: document.documentElement.classList.contains("dark"),
      background: getComputedStyle(document.documentElement).getPropertyValue("--background").trim(),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }))
  for (const viewport of [DESKTOP, PHONE]) {
    const page = await open({ viewport, colorScheme: "light" })
    assert.deepEqual(await isDark(page), { dark: true, background: "#0b0908", overflow: 0 })
    await page.keyboard.press("d")
    await page.waitForTimeout(200)
    assert.equal((await isDark(page)).dark, true, "a tecla d trocou o tema")
  }
  const missing = await open({ colorScheme: "light" }, "/nao-existe")
  assert.equal((await isDark(missing)).dark, true)
  assert.equal((await isDark(missing)).background, "#0b0908")
})

check("celular: tela em cima, texto embaixo", async ({ open }) => {
  const page = await open({ viewport: PHONE })
  const boxes = await page.locator("[data-project]").evaluateAll((list) =>
    list.map((section) => ({
      id: section.id,
      screen: section.querySelector(".screen").getBoundingClientRect().top,
      copy: section.querySelector(".project__copy").getBoundingClientRect().top,
    }))
  )
  assert.deepEqual(boxes.filter((box) => box.screen >= box.copy).map((box) => box.id), [])
})

check("arquivo em colunas alinhadas", async ({ open }) => {
  const page = await open()
  const lefts = await page.locator(".archive__description").evaluateAll((list) =>
    list.map((item) => Math.round(item.getBoundingClientRect().left))
  )
  assert.equal(new Set(lefts).size, 1, `${lefts}`)
})

const listening = (host) =>
  new Promise((done) => {
    const socket = net.connect({ host, port: PORT })
    socket.once("connect", () => (socket.destroy(), done(true)))
    socket.once("error", () => done(false))
  })

async function startServer() {
  if ((await listening("127.0.0.1")) || (await listening("::1")))
    throw new Error(`porta ${PORT} ocupada; feche o que estiver nela`)
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", `${PORT}`], {
    cwd: root,
    stdio: "ignore",
  })
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null) throw new Error("next start saiu; rodou pnpm build?")
    if (await fetch(base).then((response) => response.ok, () => false)) return server
    await new Promise((done) => setTimeout(done, 250))
  }
  stopServer(server)
  throw new Error("servidor não respondeu")
}

/** Encerra só o processo que este roteiro iniciou (e os filhos dele). */
function stopServer(server) {
  if (process.platform === "win32") {
    try {
      execFileSync("taskkill", ["/PID", `${server.pid}`, "/T", "/F"], { stdio: "ignore" })
    } catch {}
  } else server.kill()
}

const server = await startServer()
let failed = 0
let browser
try {
  browser = await chromium.launch({
    channel: "msedge",
    args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"],
  })
  const only = process.env.VERIFY_ONLY
  for (const { name, run } of checks.filter((item) => !only || item.name.includes(only))) {
    const contexts = []
    /** Abre a página num contexto novo, fechado no fim da verificação. */
    const open = async (options = {}, address = "/", prepare) => {
      const context = await browser.newContext({ viewport: DESKTOP, ...options })
      contexts.push(context)
      const page = await context.newPage()
      page.setDefaultTimeout(10_000)
      await prepare?.(page, context)
      await page.goto(base + address, { waitUntil: "load" })
      return page
    }
    try {
      await run({ browser, base, open })
      console.log(`ok    ${name}`)
    } catch (error) {
      failed++
      console.log(`FALHA ${name}\n      ${String(error.message).split("\n").slice(0, 8).join("\n      ")}`)
    } finally {
      for (const context of contexts) await context.close()
    }
  }
} finally {
  await browser?.close()
  stopServer(server)
}
console.log(failed ? `${failed} falha(s)` : "tudo certo")
process.exit(failed ? 1 : 0)
