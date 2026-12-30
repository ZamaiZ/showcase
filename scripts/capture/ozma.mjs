// Capturas do Ozma: a entrada vem da produção; o resto, do ambiente local com uma conta fictícia.
// Requer o Supabase local do projeto ligado. Uso: pnpm capture:ozma
import { execFileSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { chromium } from "playwright-core"

import { assertLocal, createTestUser, outputDir, projectDir, psql, quote, readEnv, startVite, viewports, warmUp } from "./lib.mjs"

const APP = projectDir("ozma-v2")
const PRODUCTION = "https://ozma-app-mocha.vercel.app"
const EMAIL = "clara@example.test"
const ONLY = process.env.CAPTURE_ONLY?.split(",") // ex.: "05,09", para refazer só algumas telas
const ADMIN_BACKUP = path.join(tmpdir(), "ozma-admin-restore.sql")

const env = await readEnv(path.join(APP, ".env.local"))
assertLocal(env.VITE_SUPABASE_URL, "VITE_SUPABASE_URL")
const sql = psql("supabase_db_ozma-v2")
const serviceKey = execFileSync("docker", ["inspect", "supabase_storage_ozma-v2", "--format", "{{range .Config.Env}}{{println .}}{{end}}"], { encoding: "utf8" })
  .match(/^SERVICE_KEY=(.+)$/m)?.[1]
  .trim()
if (!serviceKey) throw new Error("Chave do Supabase local não encontrada.")

const counts = () =>
  sql(`select string_agg(t || '=' || (xpath('/row/c/text()', query_to_xml(format('select count(*) c from public.%I', t), false, true, '')))[1]::text, ' ' order by t)
       from (select table_name t from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE') s;
       select 'auth.users=' || count(*) from auth.users;`)

// "hoje" do app é ontem às 14h30: assim o token da sessão nunca parece vencido para o relógio do navegador
const ZONE = "America/Sao_Paulo"
const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date(Date.now() - 86_400_000))
const NOW = new Date(`${TODAY}T14:30:00-03:00`)
const dayBefore = (n) => new Date(Date.parse(`${TODAY}T12:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10)

const HABITS = [
  ["Arrumar a cama", "morning", "07:00"],
  ["Alongar 10 minutos", "morning", "07:15", true],
  ["Ler 10 páginas", "morning", "07:40", true],
  ["Caminhar 20 minutos", "afternoon", "13:00", true],
  ["Estudar inglês", "afternoon", "15:00"],
  ["Organizar a mesa", "afternoon", "17:30"],
  ["Treino de força", "night", "19:00"],
  ["Deixar o café pronto", "night", "21:30"],
  ["Sem telas antes de dormir", "night", "22:30"],
]
const DONE_TODAY = 4 // os três da manhã e a caminhada

async function seedSql(owner) {
  const { BASE_MENU } = await import(pathToFileURL(path.join(APP, "src/features/nutrition/domain/baseMenu.ts")))
  const me = quote(owner)
  const out = [
    `insert into public.settings (owner_id, name, birth_date, height_cm, water_goal_ml, water_bottle_ml, sleep_time, wake_time)
     values (${me}, 'Clara', '1995-04-12', 168, 3000, 750, '23:00', '07:00');`,
  ]

  HABITS.forEach(([title, block, time, essential], position) => {
    const id = quote(randomUUID())
    out.push(`insert into public.items (id, owner_id, title, block, time_of_day, position, created_at)
      values (${id}, ${me}, ${quote(title)}, ${quote(block)}, ${quote(time)}, ${position}, ${quote(dayBefore(45))});`)
    if (essential) {
      out.push(`insert into public.essential_periods (owner_id, item_id, valid_from) values (${me}, ${id}, ${quote(dayBefore(45))});`)
    }
    for (let n = 0; n < 35; n++) {
      const done = n === 0 ? position < DONE_TODAY : essential ? (n + position) % 11 !== 0 : (n * 3 + position * 5) % 7 !== 0
      if (done) out.push(`insert into public.checkins (owner_id, item_id, local_date) values (${me}, ${id}, ${quote(dayBefore(n))});`)
    }
  })

  const water = (day, amount, hour) =>
    out.push(`insert into public.water_logs (owner_id, local_date, amount_ml, goal_ml, created_at)
      values (${me}, ${quote(day)}, ${amount}, 3000, ${quote(`${day}T${hour}:00-03:00`)});`)
  for (const [amount, hour] of [[750, "08:10"], [750, "10:45"], [500, "13:20"]]) water(TODAY, amount, hour)
  for (let n = 1; n < 30; n++) {
    ;[750, 750, 750, n % 4 === 0 ? 250 : 750].forEach((amount, i) => water(dayBefore(n), amount, `${9 + i * 3}:00`.padStart(5, "0")))
  }

  for (let n = 0; n < 30; n++) {
    const slept = new Date(Date.parse(`${dayBefore(n + 1)}T23:00:00-03:00`) + ((n * 17) % 50 - 20) * 60_000)
    const woke = new Date(Date.parse(`${dayBefore(n)}T06:50:00-03:00`) + ((n * 13) % 40) * 60_000)
    out.push(`insert into public.sleep_logs (owner_id, slept_at, woke_at) values (${me}, ${quote(slept.toISOString())}, ${quote(woke.toISOString())});`)
  }

  for (let n = 0; n < 14; n++) {
    const date = dayBefore(n)
    const plan = BASE_MENU.week[new Date(`${date}T12:00:00Z`).getUTCDay()]
    const slots = n === 0 ? ["breakfast", "lunch"] : ["breakfast", "lunch", "snack", "dinner"]
    for (const slot of slots) {
      const choice = plan[slot]
      let meal
      if (choice.kind === "plate") {
        const protein = BASE_MENU.proteins.find((p) => p.id === choice.protein)
        const carb = BASE_MENU.carbs.find((c) => c.id === choice.carb)
        const sum = (key) => protein[key] + carb[key] + BASE_MENU.fixed[key]
        meal = { name: `${protein.name} com ${carb.name.toLowerCase()}`, kcal: sum("kcal"), protein: sum("protein"), carb: sum("carb"), fat: sum("fat") }
      } else {
        meal = BASE_MENU[slot].find((o) => o.id === choice.option)
      }
      const hour = BASE_MENU.times[slot]
      out.push(`insert into public.meal_logs (owner_id, local_date, slot, source, choice, name, kcal, protein_g, carb_g, fat_g, eaten_at)
        values (${me}, ${quote(date)}, ${quote(slot)}, 'menu', ${quote(JSON.stringify(choice))}::jsonb, ${quote(meal.name)},
        ${Math.round(meal.kcal)}, ${meal.protein}, ${meal.carb}, ${meal.fat}, ${quote(`${date}T${hour}:00-03:00`)});`)
    }
  }
  return out.join("\n")
}

let user

function restoreAdmin() {
  if (!existsSync(ADMIN_BACKUP)) return
  sql(readFileSync(ADMIN_BACKUP, "utf8"))
  rmSync(ADMIN_BACKUP)
}

async function setup() {
  restoreAdmin() // sobra de uma execução interrompida
  sql(`insert into public.allowed_emails (email) values (${quote(EMAIL)}) on conflict do nothing;`)
  user = await createTestUser({ SUPABASE_URL: env.VITE_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY: serviceKey }, EMAIL)
  const id = sql(`select id from auth.users where email = ${quote(EMAIL)};`)
  sql(`begin;\n${await seedSql(id)}\ncommit;`)

  // a tela do catálogo é só do administrador: empresta o lugar à conta de teste e devolve no fim
  const [adminId, createdAt] = sql("select user_id || '|' || created_at from public.admins;").split("|")
  writeFileSync(
    ADMIN_BACKUP,
    "begin; delete from public.admins;\n" +
      (adminId ? `insert into public.admins (user_id, created_at) values (${quote(adminId)}, ${quote(createdAt)});\n` : "") +
      "commit;"
  )
  sql(`begin; delete from public.admins; insert into public.admins (user_id) values (${quote(id)}); commit;`)
}

async function teardown() {
  restoreAdmin()
  await user?.remove() // apaga em cascata tudo o que a conta criou
  sql(`delete from public.allowed_emails where email = ${quote(EMAIL)};`)
}

async function session(browser, out, device, { theme = "light", signedIn = true, base } = {}) {
  const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", timezoneId: ZONE, colorScheme: theme })
  context.setDefaultTimeout(60000)
  const page = await context.newPage()
  // desloca só o Date: o relógio falso do Playwright congelava as animações das folhas
  await context.addInitScript((offset) => {
    const Real = Date
    window.Date = new Proxy(Real, {
      construct: (target, args, newTarget) => Reflect.construct(target, args.length ? args : [Real.now() + offset], newTarget),
      apply: () => new Real(Real.now() + offset).toString(),
      get: (target, key, receiver) => (key === "now" ? () => Real.now() + offset : Reflect.get(target, key, receiver)),
    })
  }, NOW.getTime() - Date.now())
  const settle = async (ms = 2000) => {
    await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}) // o tempo real mantém conexão aberta
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(ms)
  }
  const open = async (route) => {
    await page.goto(base + route, { waitUntil: "load" })
    await settle()
  }
  const shot = async (name) => {
    if (ONLY && !ONLY.some((prefix) => name.startsWith(prefix))) return
    const file = `${name}-${device}.png`
    await page.screenshot({ path: path.join(out, file) })
    console.log(file, "←", new URL(page.url()).pathname)
  }
  if (signedIn) {
    await open("/login")
    await page.locator('input[type="email"]').fill(EMAIL)
    await page.locator('input[type="password"]').fill(user.password)
    await page.locator('button[type="submit"]').click()
    await page.waitForURL((url) => url.pathname === "/")
    await settle()
  }
  /** Um passo opcional: se o controle não existir, avisa e segue sem gravar a tela. */
  const step = async (name, action) => {
    if (ONLY && !ONLY.some((prefix) => name.startsWith(prefix))) return
    try {
      await action()
      await settle(1500)
      await shot(name)
    } catch (error) {
      console.log("pulado:", name, device, String(error.message).split("\n")[0])
    }
  }
  return { context, page, open, settle, shot, step }
}

async function capture(browser, out, device, base) {
  const entry = await session(browser, out, device, { signedIn: false, base: PRODUCTION }) // nada é digitado na produção
  await entry.open("/login")
  await entry.shot("01-entrada")
  await entry.context.close()

  const s = await session(browser, out, device, { base })
  const { page } = s
  const scroll = (y) => page.mouse.wheel(0, y)
  const click = (locator) => locator.filter({ visible: true }).first().click({ timeout: 8000 })

  await s.shot("02-hoje")
  await s.step("03-hoje-agua-sono", () => scroll(device === "desktop" ? 700 : 900))
  if (device === "mobile") {
    // o botão "+" só existe na barra do celular
    await s.step("04-registro-rapido", async () => {
      await s.open("/")
      await click(page.getByRole("button", { name: "Registro rápido" }))
    })
  }
  await s.open("/rotina")
  await s.shot("05-rotina")
  await s.open("/refeicoes")
  await s.shot("06-refeicoes")
  await s.step("07-refeicoes-dia", () => scroll(700))
  await s.open("/refeicoes/cozinha")
  await s.shot("08-cozinha")
  await s.open("/treino/musculos")
  await s.settle(6000) // o modelo 3D do corpo demora a chegar
  await s.shot("09-treino-corpo")
  await s.step("10-treino-grupo", () => click(page.getByRole("group", { name: "Grupos musculares" }).locator("button").nth(1)))
  await s.step("11-treino-musculo", () => click(page.locator(".muscle-list button")))
  await s.open("/admin/catalogo")
  await s.shot("12-catalogo")
  await s.step("13-catalogo-exercicio", () => click(page.locator("main").getByRole("button", { name: /supino|agachamento|remada|rosca/i })))
  await s.open("/conta")
  await s.shot("14-conta")
  await s.context.close()

  const dark = await session(browser, out, device, { theme: "dark", base })
  await dark.shot("15-hoje-escuro")
  await dark.open("/refeicoes")
  await dark.shot("16-refeicoes-escuro")
  await dark.open("/treino/musculos")
  await dark.settle(6000)
  await dark.shot("17-treino-escuro")
  await dark.context.close()
}

const out = await outputDir("ozma")
const before = counts()
let server
let browser
try {
  await setup()
  server = await startVite(APP, 5185)
  browser = await chromium.launch({ channel: "msedge", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] })
  await warmUp(browser, server.url, ["/login"])
  for (const device of ["desktop", "mobile"]) await capture(browser, out, device, server.url)
} finally {
  await browser?.close()
  server?.stop()
  await teardown()
  console.log(counts() === before ? "banco local restaurado" : `ATENÇÃO, contagens mudaram:\nantes  ${before}\ndepois ${counts()}`)
}
