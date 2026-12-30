// Capturas do Wedding, inteiras no ambiente local. Requer o Supabase local do projeto ligado.
// Uso: pnpm capture:wedding
import { execFileSync } from "node:child_process"
import { randomBytes } from "node:crypto"
import path from "node:path"
import { chromium } from "playwright-core"

import { assertLocal, outputDir, projectDir, readEnv, startVite, viewports } from "./lib.mjs"

const APP = projectDir("wedding")
const PORT = 5183
const DB_CONTAINER = "supabase_db_wedding"
const ADMIN_EMAIL = "admin@example.test"

const env = await readEnv(path.join(APP, ".env.local"))
assertLocal(env.VITE_SUPABASE_URL, "VITE_SUPABASE_URL")
assertLocal(env.SUPABASE_URL, "SUPABASE_URL")

// psql dentro do contêiner: só alcança o banco local.
function sql(statement) {
  return execFileSync(
    "docker",
    ["exec", "-i", DB_CONTAINER, "psql", "-U", "postgres", "-d", "postgres", "-At", "-v", "ON_ERROR_STOP=1"],
    { input: statement, encoding: "utf8" }
  ).trim()
}

async function authAdmin(route, init = {}) {
  const response = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/${route}`, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
    },
  })
  if (!response.ok) throw new Error(`Auth local respondeu ${response.status} em ${route}`)
  return response.status === 204 ? null : response.json()
}

// Ilustrações próprias para os presentes de exemplo (nenhuma foto de loja).
const art = (background, shapes) =>
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><rect width="480" height="480" fill="${background}"/>` +
      `<ellipse cx="240" cy="372" rx="140" ry="16" fill="#000" opacity=".08"/>` +
      `<g fill="#fffdf8" stroke="#5d5346" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${shapes}</g></svg>`
  )

const itemArt = {
  "Jogo de panelas antiaderentes": art(
    "#e9ddcb",
    `<path d="M120 220h200v90a50 50 0 0 1-50 50H170a50 50 0 0 1-50-50z"/><path d="M320 240h80"/><path d="M110 220h220"/><path d="M200 190h40"/>`
  ),
  "Aparelho de jantar": art(
    "#dfe4da",
    `<circle cx="240" cy="240" r="130"/><circle cx="240" cy="240" r="82"/><circle cx="240" cy="240" r="30" fill="none"/>`
  ),
  "Cafeteira elétrica": art(
    "#e6d6d0",
    `<path d="M150 110h190v60h-60v40h-70v-40h-60z"/><path d="M300 170v170"/><path d="M180 230h120l-14 110h-92z"/><path d="M180 260h-30v40h36"/><path d="M140 340h220v30H140z"/>`
  ),
  "Jogo de toalhas": art(
    "#d9e2e6",
    `<rect x="120" y="280" width="240" height="80" rx="24"/><rect x="134" y="200" width="212" height="80" rx="24"/><rect x="150" y="120" width="180" height="80" rx="24"/>`
  ),
  Liquidificador: art(
    "#e8e0ea",
    `<path d="M175 110h130l-22 170h-86z"/><path d="M305 140h40v80h-52"/><path d="M180 280h120l20 90H160z"/><circle cx="240" cy="326" r="14"/>`
  ),
  "Edredom queen": art(
    "#e3e3d3",
    `<path d="M100 250h280v110H100z"/><path d="M100 250l30-80h220l30 80"/><path d="M150 205h70v35h-80zM260 205h70l10 35h-80z"/>`
  ),
}

const demo = {
  pending: "demo000001",
  going: "demo000002",
  declined: "demo000003",
  person: "demo000004",
}
const demoCodes = Object.values(demo)
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`
const list = (values) => values.map(quote).join(",")

let testUserId = null
let addedAdmin = false
let originalItems = []

function removeDemoRows() {
  sql(`
    delete from public.reservations where invite_id in (select id from public.invites where code in (${list(demoCodes)}));
    delete from public.invite_guests where invite_id in (select id from public.invites where code in (${list(demoCodes)}));
    delete from public.invites where code in (${list(demoCodes)});
  `)
}

async function setup() {
  removeDemoRows() // sobra de uma execução interrompida

  originalItems = JSON.parse(
    sql(`select coalesce(json_agg(json_build_object('id', id, 'title', title, 'images', images, 'status', status)), '[]') from public.items;`)
  )

  sql(`
    insert into public.invites (code, label, kind, rsvp, rsvp_at) values
      (${quote(demo.pending)}, 'Ana Ribeiro', 'person', 'pending', null),
      (${quote(demo.going)}, 'Família Martins', 'family', 'going', now() - interval '2 days'),
      (${quote(demo.declined)}, 'Paulo Nunes', 'person', 'declined', now() - interval '1 day'),
      (${quote(demo.person)}, 'Beatriz Costa', 'person', 'going', now() - interval '3 hours');

    insert into public.invite_guests (invite_id, name, is_rep, position)
    select i.id, g.name, g.is_rep, g.position
    from public.invites i
    join (values
      (${quote(demo.going)}, 'Renata Martins', true, 0),
      (${quote(demo.going)}, 'Diego Martins', false, 1),
      (${quote(demo.going)}, 'Lia Martins', false, 2),
      (${quote(demo.person)}, 'Beatriz Costa', true, 0)
    ) as g(code, name, is_rep, position) on g.code = i.code;
  `)

  for (const item of originalItems) {
    if (item.images.length === 0 && itemArt[item.title]) {
      sql(`update public.items set images = array[${quote(itemArt[item.title])}] where id = ${quote(item.id)};`)
    }
  }

  const gift = originalItems.find((item) => item.title === "Jogo de toalhas" && item.status === "available")
  if (gift) {
    sql(`
      insert into public.reservations (item_id, invite_id, guest_name, guest_phone, guest_email)
      select ${quote(gift.id)}, id, 'Beatriz Costa', '5511999990004', 'beatriz@example.test'
      from public.invites where code = ${quote(demo.person)};
      update public.items set status = 'reserved' where id = ${quote(gift.id)};
    `)
  }

  const password = randomBytes(18).toString("base64url")
  const { users } = await authAdmin("users?per_page=200")
  const existing = users.find((user) => user.email === ADMIN_EMAIL)
  if (existing) throw new Error(`${ADMIN_EMAIL} já existe no Auth local; o roteiro não altera contas existentes.`)
  const created = await authAdmin("users", {
    method: "POST",
    body: JSON.stringify({ email: ADMIN_EMAIL, password, email_confirm: true }),
  })
  testUserId = created.id
  addedAdmin = sql(`insert into public.admins (email) values (${quote(ADMIN_EMAIL)}) on conflict do nothing returning email;`).includes(ADMIN_EMAIL)
  return password
}

async function teardown() {
  removeDemoRows()
  for (const item of originalItems) {
    const images = item.images.length ? `array[${list(item.images)}]` : "'{}'"
    sql(`update public.items set images = ${images}, status = ${quote(item.status)} where id = ${quote(item.id)};`)
  }
  if (addedAdmin) sql(`delete from public.admins where email = ${quote(ADMIN_EMAIL)};`)
  if (testUserId) await authAdmin(`users/${testUserId}`, { method: "DELETE" })
}

const pause = (page, ms) => page.waitForTimeout(ms)

/** A primeira carga do Vite passa de um minuto; aquece o servidor antes de fotografar. */
async function warmUp(browser, baseUrl) {
  const page = await browser.newPage()
  for (const route of ["/", "/admin/login"]) {
    await page.goto(baseUrl + route, { waitUntil: "load", timeout: 180000 })
  }
  await page.close()
}

async function capture(browser, out, baseUrl) {
  async function session(device, { skipIntro = true } = {}) {
    const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", colorScheme: "light" })
    if (skipIntro) await context.addInitScript(() => sessionStorage.setItem("intro-seen", "1"))
    const page = await context.newPage()
    const open = async (route, wait = 3500) => {
      await page.goto(baseUrl + route, { waitUntil: "load" })
      await page.evaluate(() => document.fonts.ready)
      await pause(page, wait)
    }
    const shot = async (name) => {
      const file = `${name}-${device}.png`
      await page.screenshot({ path: path.join(out, file) })
      console.log(file)
    }
    return { context, page, open, shot }
  }

  for (const device of ["mobile", "desktop"]) {
    const access = await session(device)
    await access.open("/")
    await access.shot("01-acesso")
    await access.context.close()

    const envelope = await session(device, { skipIntro: false })
    await envelope.open(`/c/${demo.pending}`, 7000)
    await envelope.shot("02-envelope")
    await envelope.context.close()

    const guest = await session(device)
    await guest.open(`/c/${demo.pending}`)
    await guest.shot("03-confirmacao")
    await guest.open(`/c/${demo.going}`)
    await guest.shot("04-lista")
    await guest.page.getByRole("button", { name: /^Presentear:/ }).first().click()
    await pause(guest.page, 1500)
    await guest.shot("05-presente")
    await guest.context.close()
  }
}

async function captureAdmin(browser, out, baseUrl, password) {
  for (const device of ["desktop", "mobile"]) {
    const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", colorScheme: "light" })
    const page = await context.newPage()
    const shot = async (name) => {
      await page.evaluate(() => document.fonts.ready)
      await pause(page, 2500)
      const file = `${name}-${device}.png`
      await page.screenshot({ path: path.join(out, file) })
      console.log(file)
    }

    await page.goto(`${baseUrl}/admin/login`)
    await shot("06-login")
    await page.getByLabel("E-mail").fill(ADMIN_EMAIL)
    await page.getByLabel("Senha").fill(password)
    await page.getByRole("button", { name: "Entrar", exact: true }).click()
    await page.waitForURL(`${baseUrl}/admin`)
    await shot("07-painel")
    await page.goto(`${baseUrl}/admin/itens`)
    await shot("08-itens")
    await page.goto(`${baseUrl}/admin/convites`)
    await shot("09-convites")
    await context.close()
  }
}

const out = await outputDir("wedding")
const server = await startVite(APP, PORT)
let browser
try {
  const password = await setup()
  browser = await chromium.launch({ channel: "msedge" })
  await warmUp(browser, server.url)
  await capture(browser, out, server.url)
  await captureAdmin(browser, out, server.url, password)
} finally {
  await browser?.close()
  server.stop()
  await teardown()
}
