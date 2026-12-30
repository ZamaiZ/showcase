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
const IDS = ["tavvi", "quarto", "ozma", "casamento", "wishlist", "robo", "suite", "ehfi", "petshop"]
const DESKTOP = { width: 1440, height: 900 }
const PHONE = { width: 375, height: 812 }

const checks = []
const check = (name, run) => checks.push({ name, run })

/** Leva o título do passo à faixa de leitura e espera a cena assentar. */
const goTo = async (page, id, line = 0.3) => {
  await page.evaluate(
    ([target, at]) => {
      const step = document.getElementById(target)
      const mark = step.querySelector("h3") ?? step
      scrollTo(0, scrollY + mark.getBoundingClientRect().top - innerHeight * at)
    },
    [id, line]
  )
  await page.waitForTimeout(1500)
}
/** O que está visível no fundo: imagem, posição e opacidade. */
const background = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll(".fundo__grupo.vivo .fundo__quadro")]
      .filter((item) => Number(getComputedStyle(item).opacity) > 0.5 && item.querySelector("img").naturalWidth > 0)
      .map((item) => `${item.dataset.imagem} ${item.style.transform}`)
      .join("|")
  )

check("conteúdo completo sem JavaScript", async ({ open }) => {
  for (const address of ["/", "/en"]) {
    const page = await open({ javaScriptEnabled: false }, address)
    assert.equal(await page.locator("[data-projeto]").count(), 9)
    assert.equal(await page.locator(".trecho").count(), 45)
    const faint = await page.locator(".passo, .chegada__texto > *").evaluateAll(
      (list) => list.filter((item) => getComputedStyle(item).opacity !== "1" || item.offsetHeight === 0).length
    )
    assert.equal(faint, 0, "texto apagado")
  }
})

check("troca de idioma", async ({ open }) => {
  const page = await open()
  assert.match(await page.title(), /Desenvolvedor full-stack/)
  await page.locator(".topo__lingua").click()
  await page.waitForURL("**/en")
  await page.getByText("Full-stack developer", { exact: true }).waitFor()
  assert.equal(await page.locator(".pelicula").getAttribute("lang"), "en")
  assert.equal(await page.locator(".viz > .cena").count(), 9)
})

for (const [name, viewport, line] of [["computador", DESKTOP, 0.3], ["celular", PHONE, 0.55]])
  check(`${name}: o fundo muda em cada passo e a cena acompanha`, async ({ open }) => {
    const page = await open({ viewport })
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    for (const id of IDS) {
      const seen = new Set()
      for (let step = 1; step <= 5; step++) {
        await goTo(page, `${id}-${step}`, line)
        const now = await background(page)
        assert.ok(now, `${id}-${step}: fundo vazio`)
        seen.add(now)
        assert.ok(await page.locator(`#${id}-${step}`).evaluate((item) => item.classList.contains("on")), `${id}-${step} apagado`)
      }
      assert.equal(seen.size, 5, `${id}: ${[...seen].join("\n")}`)
    }
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    assert.equal(extra, 0, "rolagem horizontal")
    assert.deepEqual(errors, [])
  })

check("menu leva ao projeto já pronto e fecha com Esc", async ({ open }) => {
  const page = await open()
  const button = page.getByRole("button", { name: "Projetos" })
  await button.click()
  await page.keyboard.press("Escape")
  assert.equal(await button.getAttribute("aria-expanded"), "false")
  await button.click()
  await page.locator('.menu a[href="#petshop"]').click()
  await page.waitForTimeout(300)
  const title = page.locator("#petshop-nome")
  assert.equal(await title.evaluate((item) => getComputedStyle(item).opacity), "1")
  assert.ok(await title.evaluate((item) => item.getBoundingClientRect().top < innerHeight))
})

check("toque na figura e caminho de decisão", async ({ open }) => {
  const page = await open()
  await goTo(page, "ozma-4")
  const canvas = page.locator(".oz canvas")
  const box = await canvas.boundingBox()
  await canvas.click({ position: { x: box.width * 0.34, y: box.height * 0.52 } })
  assert.match(await page.locator(".oz .ficha").innerText(), /Quadríceps/)
  await goTo(page, "ehfi-1")
  await page.getByRole("button", { name: "Turma cheia" }).click()
  assert.match(await page.locator(".eh .fim").innerText(), /activity_full/)
})

check("janela redimensionada no meio de um passo", async ({ open }) => {
  const page = await open()
  await goTo(page, "suite-3")
  await page.setViewportSize({ width: 980, height: 1500 })
  await page.waitForTimeout(400)
  const covers = await page.locator(".fundo__grupo.vivo .fundo__quadro").evaluateAll((list) =>
    list
      .filter((item) => Number(item.style.opacity) > 0.5)
      .every((item) => {
        const box = item.getBoundingClientRect()
        return box.left <= 1 && box.top <= 1 && box.right >= innerWidth - 1 && box.bottom >= innerHeight - 1
      })
  )
  assert.ok(covers, "borda da imagem à mostra")
})

check("imagens do fundo ausentes não prejudicam a leitura", async ({ open }) => {
  const page = await open({}, "/", (current) => current.route("**/pelicula/**", (route) => route.abort()))
  await goTo(page, "tavvi-2")
  assert.ok(await page.locator("#tavvi-2 h3").isVisible())
  assert.match(await page.locator(".tv").innerText(), /Server Action/)
})

check("movimento reduzido", async ({ open }) => {
  const page = await open({ reducedMotion: "reduce" })
  await goTo(page, "robo-3")
  assert.equal(await page.locator(".fundo__barra").first().evaluate((item) => item.style.transform), "scaleY(0)")
  assert.equal(await page.locator(".leituras").evaluate((item) => getComputedStyle(item).opacity), "1")
})

check("parado não desenha", async ({ open }) => {
  const page = await open()
  await goTo(page, "quarto-2")
  await page.waitForTimeout(1500)
  const changes = await page.evaluate(
    () =>
      new Promise((done) => {
        let count = 0
        const watcher = new MutationObserver((list) => (count += list.length))
        watcher.observe(document.querySelector(".pelicula"), { subtree: true, attributes: true, childList: true })
        setTimeout(() => (watcher.disconnect(), done(count)), 800)
      })
  )
  assert.equal(changes, 0)
})

check("página 404", async ({ browser, base }) => {
  const page = await browser.newPage()
  const response = await page.goto(`${base}/nao-existe`)
  assert.equal(response.status(), 404)
  assert.ok(await page.getByRole("main").isVisible())
  await page.close()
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
