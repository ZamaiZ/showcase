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

const goTo = (page, id) =>
  page.evaluate((target) => document.getElementById(target).scrollIntoView({ behavior: "instant" }), id)
const button = (page, id, name) => page.locator(`#${id}`).getByRole("button", { name, exact: true })
const imageFile = (page, selector) =>
  page.locator(selector).evaluate((img) => new URL(img.src).searchParams.get("url") ?? img.src)

check("seletor troca a tela", async ({ open }) => {
  const page = await open()
  await button(page, "tavvi", "Estoque").click()
  await page.waitForFunction(() => document.querySelector("#tavvi .screen__desktop").src.includes("estoque"))
  assert.ok((await imageFile(page, "#tavvi .screen__desktop")).endsWith("tavvi/estoque.webp"))
  assert.equal(await button(page, "tavvi", "Estoque").getAttribute("aria-pressed"), "true")
})

check("ver por dentro", async ({ open }) => {
  const page = await open()
  await button(page, "tavvi", "Ver por dentro").click()
  await page.waitForSelector('#tavvi[data-inside="true"]')
  assert.equal(await page.locator("#tavvi .layers li").filter({ visible: true }).count(), 4)
  assert.equal(await button(page, "tavvi", "Voltar à tela").getAttribute("aria-pressed"), "true")
  await page.keyboard.press("Escape")
  await page.waitForSelector('#tavvi:not([data-inside="true"])')
})

check("Esc com o visor aberto fecha só o visor", async ({ open }) => {
  const page = await open()
  await button(page, "tavvi", "Ver por dentro").click()
  await button(page, "tavvi", "Ampliar imagem: Cardápio").click()
  await page.getByRole("dialog").waitFor()
  await page.keyboard.press("Escape")
  await page.getByRole("dialog").waitFor({ state: "hidden" })
  await page.waitForTimeout(200)
  assert.equal(await page.locator("#tavvi").getAttribute("data-inside"), "true")
  await page.keyboard.press("Escape")
  await page.waitForSelector('#tavvi:not([data-inside="true"])')
})

check("visor percorre a galeria", async ({ open }) => {
  const page = await open()
  await goTo(page, "suite")
  await button(page, "suite", "Ampliar imagem: CRM").click()
  await page.getByRole("dialog").waitFor()
  assert.equal((await page.locator(".viewer-count").innerText()).trim(), "01 / 06")
  await page.keyboard.press("ArrowRight")
  await page.waitForFunction(() => document.querySelector(".viewer-count").textContent.trim() === "02 / 06")
})

check("versão original troca o código", async ({ open }) => {
  const page = await open()
  const code = page.locator("#tavvi").getByRole("link", { name: "Código ↗" })
  assert.ok((await code.getAttribute("href")).endsWith("/tavvi-app"))
  await button(page, "tavvi", "Versão original").click()
  await page.waitForFunction(() => document.querySelector("#tavvi a[href$='/tavvi-legacy']"))
  assert.ok((await code.getAttribute("href")).endsWith("/tavvi-legacy"))
})

check("trilho acompanha a rolagem", async ({ open }) => {
  const page = await open()
  await goTo(page, "ozma")
  await page.waitForSelector('nav[aria-label="Projetos"] a[href="#ozma"][aria-current="true"]')
  assert.equal(await page.locator('nav[aria-label="Projetos"] a[aria-current="true"]').count(), 1)
  await page.evaluate(() => document.getElementById("archive").scrollIntoView({ behavior: "instant" }))
  const rail = await page.locator('nav[aria-label="Projetos"]').boundingBox()
  const archive = await page.locator("#archive").boundingBox()
  assert.ok(rail.y + rail.height <= archive.y + 1, "o trilho cobre o arquivo")
})

check("alvos do trilho no celular", async ({ open }) => {
  const page = await open({ viewport: PHONE })
  const boxes = await page.locator('nav[aria-label="Projetos"] a').evaluateAll((list) =>
    list.map((link) => link.getBoundingClientRect()).map((box) => [box.width, box.height])
  )
  assert.equal(boxes.length, 9)
  assert.ok(boxes.every(([width, height]) => width >= 24 && height >= 44), JSON.stringify(boxes))
})

check("teclado alcança os controles", async ({ open }) => {
  const page = await open()
  const seen = new Map()
  for (let step = 0; step < 150 && seen.size < 4; step++) {
    await page.keyboard.press("Tab")
    const focus = await page.evaluate(() => {
      const item = document.activeElement
      const kind = item.closest('nav[aria-label="Projetos"]')
        ? "trilho"
        : item.closest('[role="group"]')
          ? "seletor"
          : item.getAttribute("aria-label")?.startsWith("Ampliar imagem")
            ? "ampliar"
            : item.textContent === "Ver por dentro"
              ? "por dentro"
              : null
      return kind && { kind, outline: getComputedStyle(item).outlineStyle }
    })
    if (focus) seen.set(focus.kind, focus.outline)
  }
  assert.deepEqual([...seen.keys()].sort(), ["ampliar", "por dentro", "seletor", "trilho"])
  assert.ok([...seen.values()].every((outline) => outline !== "none"), JSON.stringify([...seen]))
})

check("janela baixa sem sobreposição", async ({ open }) => {
  const page = await open({ viewport: { width: 844, height: 390 } })
  const covered = await page.evaluate(() => {
    const rail = document.querySelector('nav[aria-label="Projetos"]').getBoundingClientRect()
    return [...document.querySelectorAll("#tavvi .actions > *, #tavvi .shots button")]
      .filter((control) => {
        const box = control.getBoundingClientRect()
        return rail.height > 0 && box.bottom > rail.top && box.top < rail.bottom
      })
      .map((control) => control.textContent)
  })
  assert.deepEqual(covered, [])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0)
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
      await page.goto(base + address, { waitUntil: "networkidle" })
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
