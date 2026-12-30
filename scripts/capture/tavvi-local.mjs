// Capturas do painel e do admin do Tavvi, no ambiente local, com um restaurante fictício.
// Requer o Supabase local do projeto ligado. Uso: pnpm capture:tavvi-painel
import { execFileSync, spawn } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { chromium } from "playwright-core"

import { assertLocal, createTestUser, outputDir, projectDir, psql, quote, readEnv, viewports } from "./lib.mjs"
import { cleanupSql, CROPS, menuItems, RESTAURANTS, seedSql, SLUG } from "./tavvi-seed.mjs"

const APP = projectDir("tavvi-app")
const PORT = 3000 // o app monta links para painel.localhost:3000
const PANEL = `http://painel.localhost:${PORT}`
const ADMIN = `http://admin.localhost:${PORT}`
const PUBLIC = `http://localhost:${PORT}`
const ADMIN_BACKUP = path.join(tmpdir(), "tavvi-platform-admin-restore.sql")
const SERVER_LOG = path.join(tmpdir(), "tavvi-capture-next.log")
const ONLY = process.env.CAPTURE_ONLY // ex.: "estoque", para refazer uma tela do painel sem rodar tudo

const env = await readEnv(path.join(APP, ".env.local"))
assertLocal(env.NEXT_PUBLIC_SUPABASE_URL, "NEXT_PUBLIC_SUPABASE_URL")
const supabase = env.NEXT_PUBLIC_SUPABASE_URL
const auth = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}` }
const sql = psql("supabase_db_tavvi-app")

const counts = () =>
  sql(`select string_agg(t || '=' || (xpath('/row/c/text()', query_to_xml(format('select count(*) c from public.%I', t), false, true, '')))[1]::text, ' ' order by t)
       from (select table_name t from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE') s;`)

async function upload(bucket, file, body, type) {
  const response = await fetch(`${supabase}/storage/v1/object/${bucket}/${file}`, {
    method: "POST",
    headers: { ...auth, "Content-Type": type },
    body,
  })
  if (!response.ok) throw new Error(`Storage local respondeu ${response.status} em ${bucket}`)
  uploaded.push([bucket, file])
  return file
}

async function crop(browser, source, clip) {
  const page = await browser.newPage({ viewport: { width: 2172, height: 724 } })
  await page.setContent(`<body style="margin:0"><img src="data:image/png;base64,${source.toString("base64")}"></body>`)
  const image = await page.screenshot({ clip, type: "jpeg", quality: 90 })
  await page.close()
  return image
}

const uploaded = []
const users = {}

function restoreAdmin() {
  if (!existsSync(ADMIN_BACKUP)) return
  sql(readFileSync(ADMIN_BACKUP, "utf8"))
  rmSync(ADMIN_BACKUP)
}

async function setup(browser) {
  restoreAdmin() // sobra de uma execução interrompida
  sql(cleanupSql())

  const others = Number(sql("select count(*) from public.restaurants;"))
  if (others > 0) throw new Error("O banco local já tem restaurantes; eles apareceriam no admin. Abortado.")

  const localAuth = { SUPABASE_URL: supabase, SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY }
  for (const [role, email] of [
    ["admin", "admin@example.test"],
    ["manager", "marina@example.test"],
    ["cashier", "bruno@example.test"],
    ["waiter", "carla@example.test"],
    ["attendant", "rafael@example.test"],
  ]) {
    const user = await createTestUser(localAuth, email)
    users[role] = { ...user, email, id: sql(`select id from auth.users where email = ${quote(email)};`) }
  }

  const source = readFileSync(path.join(APP, "public/images/test-restaurant-nori/capa-nori.png"))
  const logo = readFileSync(path.join(APP, "public/images/test-restaurant-nori/logo-nori.png"))
  const media = {
    cover: await upload("restaurant-brand", `${RESTAURANTS.nori}/cover/${randomUUID()}.png`, source, "image/png"),
    logo: await upload("restaurant-brand", `${RESTAURANTS.nori}/logo/${randomUUID()}.png`, logo, "image/png"),
  }
  const items = menuItems()
  for (const item of items.list) {
    const image = await crop(browser, source, CROPS[item.photo])
    item.path = await upload("menu-images", `${RESTAURANTS.nori}/${item.id}/${randomUUID()}.jpg`, image, "image/jpeg")
  }

  const ids = Object.fromEntries(Object.entries(users).map(([role, user]) => [role, user.id]))
  sql(`begin;\n${seedSql({ users: ids, media, items })}\ncommit;`)

  // só existe um admin da plataforma: empresta o lugar à conta de teste e devolve no fim
  const previous = sql("select user_id || '|' || created_at from public.platform_admins;")
  const [userId, createdAt] = previous.split("|")
  writeFileSync(
    ADMIN_BACKUP,
    "delete from public.platform_admins;\n" +
      (userId ? `insert into public.platform_admins (singleton, user_id, created_at) values (true, ${quote(userId)}, ${quote(createdAt)});\n` : "")
  )
  sql(`delete from public.platform_admins; insert into public.platform_admins (singleton, user_id) values (true, ${quote(ids.admin)});`)
}

async function teardown() {
  restoreAdmin()
  sql(cleanupSql(users.admin?.id))
  for (const bucket of ["restaurant-brand", "menu-images"]) {
    const prefixes = uploaded.filter(([b]) => b === bucket).map(([, file]) => file)
    if (prefixes.length) {
      await fetch(`${supabase}/storage/v1/object/${bucket}`, {
        method: "DELETE",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ prefixes }),
      })
    }
  }
  for (const user of Object.values(users)) await user.remove()
}

async function startNext() {
  const up = () => fetch(`http://127.0.0.1:${PORT}/favicon.ico`, { signal: AbortSignal.timeout(120000) }).then(() => true, () => false)
  if (await up()) throw new Error(`A porta ${PORT} já está em uso. Abortado.`)
  const log = openSync(SERVER_LOG, "w")
  const child = spawn(process.execPath, [path.join(APP, "node_modules/next/dist/bin/next"), "dev", "-p", String(PORT)], {
    cwd: APP,
    stdio: ["ignore", log, log],
    env: { ...process.env, GOOGLE_MAPS_API_KEY: "", NEXT_TELEMETRY_DISABLED: "1" }, // sem chamadas ao Google
  })
  // o next dev abre processos filhos: encerra a árvore que este roteiro criou
  const stop = () => {
    if (process.platform === "win32") execFileSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" })
    else child.kill()
  }
  for (let attempt = 0; attempt < 120; attempt++) {
    if (await up()) return stop
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  stop()
  throw new Error("O servidor do Tavvi não respondeu.")
}

async function session(browser, out, device, colorScheme = "light") {
  const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", colorScheme })
  context.setDefaultTimeout(180000) // o next dev compila cada rota na primeira visita
  await context.addInitScript(() => {
    addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style")
      style.textContent = "nextjs-portal{display:none!important}" // selo de desenvolvimento do Next
      document.head.append(style)
    })
  })
  const page = await context.newPage()
  const settle = async (ms = 2500) => {
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {})
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(ms)
  }
  const shot = async (name) => {
    const file = `${name}-${device}.png`
    await page.screenshot({ path: path.join(out, file) })
    console.log(file, "←", new URL(page.url()).pathname)
  }
  const open = async (url) => {
    await page.goto(url, { waitUntil: "load" })
    await settle()
  }
  const login = async (base, user) => {
    await open(`${base}/entrar`)
    await page.getByLabel("Email", { exact: true }).fill(user.email)
    await page.getByLabel("Senha", { exact: true }).fill(user.password)
    await page.getByRole("button", { name: "Entrar", exact: true }).click()
    await page.waitForURL((url) => !url.pathname.endsWith("/entrar"))
    await settle()
  }
  return { context, page, open, settle, shot, login }
}

async function capturePanel(browser, out, device) {
  const { context, page, open, shot, login, settle } = await session(browser, out, device)
  await login(PANEL, users.manager)
  if (new URL(page.url()).pathname.endsWith("/restaurantes")) {
    await shot("20-painel-restaurantes")
    await page.getByRole("button", { name: /Nori/ }).or(page.getByRole("link", { name: /Nori/ })).first().click()
    await page.waitForURL((url) => !url.pathname.endsWith("/restaurantes"))
    await settle()
  }
  const detail = async (name, action) => {
    try {
      await action()
      await settle(2000)
      await shot(name)
    } catch {
      console.log("pulado:", name, device)
    }
  }
  for (const [name, route] of [
    ["21-financeiro", "/financeiro"],
    ["22-cardapio", "/cardapio"],
    ["23-identidade", "/identidade"],
    ["24-identificadores", "/identificadores"],
    ["25-chamados", "/chamados"],
    ["26-estoque", "/estoque"],
    ["27-caixa", "/caixa"],
    ["28-equipe", "/equipe"],
    ["29-fidelidade", "/fidelidade"],
    ["30-feedback", "/feedback"],
    ["31-perfil", "/perfil"],
    ["32-configuracoes", "/configuracoes"],
  ].filter(([name]) => !ONLY || name.includes(ONLY))) {
    await open(PANEL + route)
    if (route === "/financeiro") {
      await page.getByRole("button", { name: "30 dias", exact: true }).or(page.getByRole("tab", { name: "30 dias", exact: true })).first().click()
      await settle(3000)
    }
    // não grava tela de erro como evidência (ex.: banco local sem uma migração)
    if (await page.getByText(/Não foi possível carregar/).count()) console.log("pulado (erro na tela):", name, device)
    else await shot(name)

    // telas de detalhe a partir da que está aberta
    if (route === "/cardapio") {
      await detail("22b-cardapio-galeria", () => page.getByText("Galeria", { exact: true }).filter({ visible: true }).first().click({ timeout: 8000 }))
      await open(PANEL + route)
      await detail("22c-editar-prato", () => page.getByText("Sakê Junmai", { exact: true }).first().click({ timeout: 8000 }))
    }
    if (route === "/identidade") await detail("23b-identidade-imagens", () => page.mouse.wheel(0, 750))
    if (route === "/fidelidade") await detail("29b-premios", () => page.getByText("Prêmios", { exact: true }).first().click({ timeout: 8000 }))
  }
  await context.close()
}

async function captureAdmin(browser, out, device) {
  const { context, open, shot, login } = await session(browser, out, device)
  await login(ADMIN, users.admin)
  await shot("40-admin-convites")
  await open(`${ADMIN}/restaurantes`)
  await shot("41-admin-restaurantes")
  await open(`${ADMIN}/configuracoes`)
  await shot("42-admin-configuracoes")
  await context.close()
}

/** O cardápio do restaurante fictício, para mostrar a personalização ao lado do tema verde da produção. */
async function capturePublic(browser, out, device) {
  const { context, open, shot } = await session(browser, out, device)
  await open(`${PUBLIC}/${SLUG}`)
  await shot("50-nori-perfil")
  await context.close()
  const menu = await session(browser, out, device)
  await menu.open(`${PUBLIC}/${SLUG}#public-menu`)
  await menu.shot("51-nori-cardapio")
  await menu.context.close()
}

const out = await outputDir("tavvi")
const before = counts()
const browser = await chromium.launch({ channel: "msedge" })
let stop
try {
  await setup(browser)
  stop = await startNext()
  for (const device of ["desktop", "mobile"]) {
    await capturePanel(browser, out, device)
    if (ONLY) continue
    await captureAdmin(browser, out, device)
    await capturePublic(browser, out, device)
  }
} finally {
  await browser.close()
  stop?.()
  await teardown()
  console.log(counts() === before ? "banco local restaurado" : `ATENÇÃO, contagens mudaram:\nantes  ${before}\ndepois ${counts()}`)
}
