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
const TALL = { width: 980, height: 1758 } // celular em pé com "site para computador"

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

/** Para verificar o meio do caminho, como com o dedo ainda arrastando: sem o encaixe. */
const dragging = (page) => page.addStyleTag({ content: "html { scroll-snap-type: none !important }" })
const shown = (page, value) => page.waitForSelector(`[data-stage][data-shown="${value}"]`)
const inMode = (page, mode) => page.waitForSelector(`#projects[data-mode="${mode}"]`)
const opacity = (page, selector) => page.locator(selector).evaluate((item) => getComputedStyle(item).opacity)
/** Brilho médio (0 a 255) do miolo da caixa de um elemento, medido na imagem da janela. */
async function brightness(page, target) {
  let clip = target
  if (typeof target === "string") {
    const box = await page.locator(target).boundingBox()
    clip = { x: box.x + box.width * 0.25, y: box.y + box.height * 0.25, width: box.width / 2, height: box.height / 2 }
  }
  const png = (await page.screenshot({ clip })).toString("base64")
  return page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")
    context.drawImage(bitmap, 0, 0)
    const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data
    let total = 0
    for (let i = 0; i < pixels.length; i += 4) total += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3
    return total / (pixels.length / 4)
  }, png)
}

check("areia acompanha a seção", async ({ open }) => {
  const page = await open()
  await shown(page, "tavvi:0:flat")
  await goTo(page, "ozma")
  await shown(page, "ozma:0:flat")
  await inMode(page, "sand")
  assert.equal(await opacity(page, "#ozma .screen__desktop"), "0")
  await page.waitForSelector('[data-stage][data-settled="true"]')
  const light = await brightness(page, "#ozma .screen")
  assert.ok(light > 60, `canvas escuro onde deveria estar a tela (${light.toFixed(0)})`)
})

check("rolagem é nativa", async ({ open }) => {
  const page = await open()
  await inMode(page, "sand")
  await page.mouse.move(900, 450)
  await page.mouse.wheel(0, 900)
  await page.waitForFunction(() => scrollY > 0)
})

check("rolagem rápida forma só o último", async ({ open }) => {
  const page = await open()
  await shown(page, "tavvi:0:flat")
  await page.evaluate(() => {
    window.__shown = []
    const stage = document.querySelector("[data-stage]")
    new MutationObserver(() => window.__shown.push(stage.dataset.shown)).observe(stage, { attributeFilter: ["data-shown"] })
  })
  for (const id of ["quarto", "ozma", "casamento", "wishlist", "robo", "suite", "ehfi", "petshop"]) {
    await goTo(page, id)
    await page.waitForTimeout(50)
  }
  await shown(page, "petshop:0:flat")
  await page.waitForSelector('[data-stage][data-settled="true"]')
  assert.deepEqual(await page.evaluate(() => window.__shown), ["petshop:0:flat"])
})

check("link direto", async ({ open }) => {
  const page = await open({}, "/#suite")
  await shown(page, "suite:0:flat")
  assert.ok(Math.abs((await page.locator("#suite").boundingBox()).y) < 2)
})

check("reservas estáticas", async ({ open }) => {
  const still = async (page, why) => {
    await inMode(page, "static")
    assert.equal(await opacity(page, "#tavvi .screen__desktop"), "1", why)
  }
  await still(await open({ reducedMotion: "reduce" }), "movimento reduzido")
  const noWebgl = (page) =>
    page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return type === "webgl2" ? null : original.call(this, type, ...rest)
      }
    })
  await still(await open({}, "/", noWebgl), "sem WebGL2")
  const page = await open()
  await shown(page, "tavvi:0:flat")
  await page.evaluate(() =>
    document.querySelector("[data-stage] canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()
  )
  await still(page, "contexto perdido")
})

check("imagem que falha", async ({ open }) => {
  const page = await open({}, "/", (item) => item.route("**/cases/web/ozma/musculos.webp", (route) => route.abort()))
  await shown(page, "tavvi:0:flat")
  await goTo(page, "ozma")
  await page.waitForSelector('#ozma[data-failed="true"]')
  assert.equal(await opacity(page, "#ozma .screen__desktop"), "1")
  await goTo(page, "casamento")
  await shown(page, "casamento:0:flat")
  assert.equal(await opacity(page, "#casamento .screen__desktop"), "0")
})

check("janela baixa", async ({ open }) => {
  const page = await open({ viewport: { width: 844, height: 390 } })
  await inMode(page, "static")
  assert.equal(await opacity(page, "#tavvi .screen__desktop"), "1")
})

check("sem erros no console", async ({ open }) => {
  const errors = []
  const page = await open({}, "/", (item) => {
    item.on("pageerror", (error) => errors.push(error.message))
    item.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  })
  for (const id of ["tavvi", "quarto", "ozma", "casamento", "wishlist", "robo", "suite", "ehfi", "petshop"]) {
    await goTo(page, id)
    await shown(page, `${id}:0:flat`)
    await page.mouse.move(700, 300)
    await page.mouse.move(1000, 420, { steps: 4 })
  }
  assert.deepEqual(errors, [])
})

check("celular: a tela continua à vista enquanto o texto rola", async ({ open }) => {
  const page = await open({ viewport: PHONE })
  await dragging(page)
  await shown(page, "tavvi:0:flat")
  await page.waitForSelector('[data-stage][data-settled="true"]')
  await page.locator("#tavvi").getByRole("button", { name: "Ampliar imagem: Cardápio" }).click()
  await page.getByRole("dialog").waitFor()
  await page.keyboard.press("Escape")
  await page.getByRole("dialog").waitFor({ state: "hidden" })
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.45, behavior: "instant" }))
  await page.waitForTimeout(400)
  const light = await brightness(page, { x: 60, y: 150, width: 260, height: 140 })
  assert.ok(light > 80, `a tela sumiu (${light.toFixed(0)})`)
})

const intro = (page, state, timeout = 15_000) =>
  page.waitForSelector(`[data-stage][data-intro="${state}"]`, { timeout })

check("abertura roda uma vez por sessão", async ({ open }) => {
  const page = await open()
  await intro(page, "playing")
  assert.ok(await page.locator("#tavvi h2").isVisible(), "o texto espera a abertura")
  await page.waitForTimeout(1800)
  const box = await page.locator("#tavvi .screen").boundingBox()
  const word = await brightness(page, { x: box.x, y: box.y + box.height * 0.35, width: box.width, height: box.height * 0.3 })
  assert.ok(word > 30, `a palavra não se formou (${word.toFixed(0)})`)
  await intro(page, "done")
  await shown(page, "tavvi:0:flat")
  await page.reload({ waitUntil: "networkidle" })
  await shown(page, "tavvi:0:flat")
  assert.equal(await page.locator("[data-stage]").getAttribute("data-intro"), "done")
})

check("qualquer tecla pula a abertura", async ({ open }) => {
  const page = await open()
  await intro(page, "playing")
  await page.keyboard.press("Shift")
  await intro(page, "done", 900)
  await shown(page, "tavvi:0:flat")
})

check("link direto pula a abertura", async ({ open }) => {
  const page = await open({}, "/#suite")
  await shown(page, "suite:0:flat")
  assert.equal(await page.locator("[data-stage]").getAttribute("data-intro"), "done")
})

const callouts = (page) => page.locator(".callouts li").filter({ visible: true })
const settled = (page) => page.waitForSelector('[data-stage][data-settled="true"]')
/** Entra na página já sem a abertura no caminho. */
const ready = async (page) => {
  await page.keyboard.press("Shift")
  await intro(page, "done")
  await shown(page, "tavvi:0:flat")
}

check("camadas em areia", async ({ open }) => {
  const page = await open()
  await ready(page)
  await button(page, "tavvi", "Ver por dentro").click()
  await shown(page, "tavvi:0:inside")
  await settled(page)
  assert.equal(await callouts(page).count(), 4)
  const texts = await callouts(page).allInnerTexts()
  assert.match(texts[0], /Interface/i)
  assert.match(texts[3], /Entrega/i)
  assert.equal(await page.locator(".callouts").getAttribute("aria-hidden"), "true")
  // no computador a lista fica só para o leitor de tela
  assert.equal(await page.locator("#tavvi .layers").evaluate((list) => list.getBoundingClientRect().width), 1)
  await page.keyboard.press("Escape")
  await shown(page, "tavvi:0:flat")
  assert.equal(await callouts(page).count(), 0)
})

check("modo segue entre projetos", async ({ open }) => {
  const page = await open()
  await ready(page)
  await button(page, "tavvi", "Ver por dentro").click()
  await shown(page, "tavvi:0:inside")
  await goTo(page, "quarto")
  await shown(page, "quarto:0:inside")
  await settled(page)
  assert.match((await callouts(page).allInnerTexts())[1], /Cena/i)
})

check("camadas no celular", async ({ open }) => {
  const page = await open({ viewport: PHONE })
  await ready(page)
  await button(page, "tavvi", "Ver por dentro").click()
  await shown(page, "tavvi:0:inside")
  assert.equal(await callouts(page).count(), 0)
  assert.equal(await page.locator("#tavvi .layers li").filter({ visible: true }).count(), 4)
  assert.ok(await page.locator("#tavvi .layers").evaluate((list) => list.getBoundingClientRect().width > 200))
})

check("redimensionar por dentro", async ({ open }) => {
  const page = await open()
  await ready(page)
  await button(page, "tavvi", "Ver por dentro").click()
  await shown(page, "tavvi:0:inside")
  await page.setViewportSize(PHONE)
  await page.waitForTimeout(600)
  assert.equal(await page.locator("#tavvi").getAttribute("data-inside"), "true")
  assert.equal(await page.locator("[data-stage]").getAttribute("data-shown"), "tavvi:0:inside")
  assert.equal(await callouts(page).count(), 0)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0)
})

check("celular: toque na tela presa não alcança o que passa por baixo", async ({ open }) => {
  const page = await open({ viewport: PHONE })
  await dragging(page)
  await ready(page)
  const reached = await page.evaluate(async () => {
    const found = new Set()
    for (let top = 120; top <= 1680; top += 120) {
      scrollTo({ top, behavior: "instant" })
      await new Promise((resolve) => setTimeout(resolve, 80))
      for (let y = 80; y <= innerHeight / 2 - 40; y += 20) {
        for (let x = 30; x < innerWidth; x += 30) {
          const target = document.elementFromPoint(x, y)?.closest(".project a, .project button")
          if (!target || (target.matches(".screen__zoom") && target.closest("[data-active]"))) continue
          found.add(`${top}: ${target.closest(".project").id} "${target.textContent || target.ariaLabel}"`)
        }
      }
    }
    return [...found]
  })
  assert.deepEqual(reached, [])
})

check("celular: foco pelo teclado fica à vista", async ({ open }) => {
  const page = await open({ viewport: PHONE })
  await dragging(page)
  await ready(page)
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.45, behavior: "instant" }))
  await page.waitForTimeout(300)
  const target = button(page, "tavvi", "Gestão")
  await target.evaluate((element) => element.focus({ preventScroll: true }))
  await page.waitForTimeout(300)
  const top = await target.evaluate((element) => element.getBoundingClientRect().top)
  assert.ok(top >= PHONE.height / 2 - 30, `ficou atrás da tela, em ${top.toFixed(0)} px`)
})

check("celular pequeno: botões à vista", async ({ open }) => {
  const ids = ["tavvi", "quarto", "ozma", "casamento", "wishlist", "robo", "suite", "ehfi", "petshop"]
  for (const viewport of [{ width: 360, height: 640 }, { width: 320, height: 568 }]) {
    const page = await open({ viewport })
    await ready(page)
    const covered = []
    for (const id of ids) {
      await goTo(page, id)
      await page.waitForTimeout(150)
      covered.push(
        ...(await page.locator(`#${id} .actions > *`).evaluateAll(
          (list, section) =>
            list
              .filter((element) => {
                const box = element.getBoundingClientRect()
                return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) !== element
              })
              .map((element) => `${section}: ${element.textContent}`),
          id
        ))
      )
    }
    assert.deepEqual(covered, [], `${viewport.width}×${viewport.height}`)
  }
})

/** Guarda tudo o que o palco chegou a formar. */
const record = (page) =>
  page.addInitScript(() => {
    window.__shown = []
    new MutationObserver((list) => {
      for (const { target } of list) if (target.dataset.shown) window.__shown.push(target.dataset.shown)
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-shown"] })
  })
const formed = (page) => page.evaluate(() => window.__shown)
const forget = (page) => page.evaluate(() => (window.__shown = []))

check("link direto não forma os do caminho", async ({ open }) => {
  const page = await open({}, "/#suite", record)
  await shown(page, "suite:0:flat")
  await page.waitForTimeout(600)
  assert.deepEqual(await formed(page), ["suite:0:flat"])
})

check("clique no trilho forma só o destino", async ({ open }) => {
  const page = await open({}, "/", record)
  await ready(page)
  await forget(page)
  await page.locator('nav[aria-label="Projetos"] a[href="#petshop"]').click()
  await shown(page, "petshop:0:flat")
  await page.waitForTimeout(600)
  assert.deepEqual(await formed(page), ["petshop:0:flat"])
})

check("roda contínua forma só onde para", async ({ open }) => {
  const page = await open({}, "/", record)
  await ready(page)
  await forget(page)
  await page.mouse.move(200, 400)
  for (let step = 0; step < 24; step++) {
    await page.mouse.wheel(0, 150)
    await page.waitForTimeout(40)
  }
  await page.waitForTimeout(1500)
  const current = await page.locator('nav[aria-label="Projetos"] a[aria-current="true"]').getAttribute("href")
  assert.notEqual(current, "#tavvi")
  assert.deepEqual(await formed(page), [`${current.slice(1)}:0:flat`])
})

/** Diferença média (0 a 255) entre duas fotos, reduzidas: grão que andou um pouco não conta, forma que mudou conta. */
const difference = (page, before, after) =>
  page.evaluate(
    async (files) => {
      const [a, b] = await Promise.all(
        files.map(async (data) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())
          const context = new OffscreenCanvas(24, 16).getContext("2d")
          context.imageSmoothingQuality = "high"
          context.drawImage(bitmap, 0, 0, 24, 16)
          return context.getImageData(0, 0, 24, 16).data
        })
      )
      let total = 0
      for (let i = 0; i < a.length; i += 4)
        total += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])
      return total / (a.length / 4) / 3
    },
    [before.toString("base64"), after.toString("base64")]
  )

check("troca no meio da transição não salta", async ({ open }) => {
  // relógio controlado: a transição para exatamente onde a foto é tirada
  const page = await open({}, "/", (tab) => tab.clock.install())
  await ready(page)
  for (const [name, index] of [["Estoque", 2], ["Cardápio", 0]]) {
    await button(page, "tavvi", name).click() // deixa as imagens em cache
    await shown(page, `tavvi:${index}:flat`)
    await settled(page)
  }
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000)
  const clip = await page.locator("#tavvi .screen").boundingBox()
  await button(page, "tavvi", "Estoque").click()
  await page.clock.runFor(32)
  await shown(page, "tavvi:2:flat")
  await page.clock.runFor(500)
  const before = await page.screenshot({ clip })
  await button(page, "tavvi", "Cardápio").click()
  await page.clock.runFor(32)
  const after = await page.screenshot({ clip })
  const changed = await difference(page, before, after)
  assert.ok(changed < 45, `a imagem saltou (${changed.toFixed(1)})`)
  // e mesmo assim chega aonde foi pedido
  await page.clock.runFor(3000)
  await shown(page, "tavvi:0:flat")
  await settled(page)
})

check("barra do navegador não troca o modo", async ({ open }) => {
  const page = await open({ viewport: { width: 375, height: 600 } })
  await inMode(page, "sand")
  // a barra do celular muda innerHeight sem mudar a altura em svh
  await page.evaluate(() => {
    Object.defineProperty(window, "innerHeight", { configurable: true, get: () => 553 })
    dispatchEvent(new Event("resize"))
  })
  await page.waitForTimeout(300)
  assert.equal(await page.locator("#projects").getAttribute("data-mode"), "sand")
})

check("sem vão: parado no celular há sempre um projeto escrito", async ({ open }) => {
  const page = await open({ viewport: PHONE, hasTouch: true })
  await ready(page)
  const empty = []
  for (let step = 1; step < 20; step++) {
    const top = Math.round((PHONE.height * step) / 10)
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top)
    await page.waitForTimeout(200)
    const titles = await page.locator(".project__title").evaluateAll(
      (list) =>
        list.filter((title) => {
          const box = title.getBoundingClientRect()
          return box.top >= innerHeight / 2 - 4 && box.bottom <= innerHeight - 62
        }).length
    )
    if (!titles) empty.push(top)
  }
  assert.deepEqual(empty, [])
})

check("sem vão: o encaixe não prende o arquivo nem o rodapé", async ({ open }) => {
  const page = await open({ viewport: PHONE, hasTouch: true })
  await ready(page)
  const rest = async (top) => {
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top)
    await page.waitForTimeout(300)
    return page.evaluate(() => Math.round(scrollY))
  }
  const [inside, end] = await page.evaluate(() => [
    Math.round(document.getElementById("archive").getBoundingClientRect().top + scrollY) + 150,
    document.documentElement.scrollHeight - innerHeight,
  ])
  assert.equal(await rest(inside), inside, "não dá para parar no meio do arquivo")
  assert.ok(Math.abs((await rest(end)) - end) < 2, "o rodapé não é alcançado")
})

check("sem vão: janela larga em pé empilha tela e texto", async ({ open }) => {
  const page = await open({ viewport: TALL })
  await ready(page)
  const screen = await page.locator("#tavvi .screen").boundingBox()
  const title = await page.locator("#tavvi .project__title").boundingBox()
  assert.ok(screen.width > TALL.width * 0.9, `tela estreita: ${screen.width.toFixed(0)} px`)
  assert.ok(title.y >= screen.y + screen.height, "o texto não está abaixo da tela")
  const size = await page.locator("#tavvi .project__line").evaluate((item) => parseFloat(getComputedStyle(item).fontSize))
  assert.ok(size >= TALL.width * 0.028, `texto miúdo para a largura: ${size.toFixed(0)} px`)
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
