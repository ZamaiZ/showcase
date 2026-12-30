// Capturas da Wishlist: a entrada vem da produção; as telas logadas, do ambiente local com dados fictícios.
// Requer o Supabase local do projeto ligado. Uso: pnpm capture:wishlist
import path from "node:path"
import { chromium } from "playwright-core"

import {
  assertLocal,
  createTestUser,
  illustration,
  outputDir,
  projectDir,
  psql,
  quote,
  readEnv,
  startVite,
  viewports,
  warmUp,
} from "./lib.mjs"

const APP = projectDir("wishlist")
const PORT = 5184
const PRODUCTION = "https://wishlist-zamai.vercel.app"
const ADMIN_EMAIL = "admin@example.test"

const env = await readEnv(path.join(APP, ".env.local"))
assertLocal(env.VITE_SUPABASE_URL, "VITE_SUPABASE_URL")
assertLocal(env.SUPABASE_URL, "SUPABASE_URL")
const sql = psql("supabase_db_wishlist")

const demoId = (n) => `00000000-0000-4000-a000-${String(n).padStart(12, "0")}`

const categories = [
  { id: demoId(1), name: "Tecnologia", icon: "laptop" },
  { id: demoId(2), name: "Cozinha", icon: "kitchen" },
  { id: demoId(3), name: "Casa", icon: "house" },
  { id: demoId(4), name: "Lazer", icon: "book" },
]

const art = {
  headphones: illustration(
    "#dfe4ea",
    `<path d="M130 260v-30a110 110 0 0 1 220 0v30" fill="none"/><rect x="105" y="245" width="70" height="105" rx="28"/><rect x="305" y="245" width="70" height="105" rx="28"/>`
  ),
  keyboard: illustration(
    "#e6e0ee",
    `<rect x="80" y="190" width="320" height="150" rx="18"/><path d="M115 230h20M165 230h20M215 230h20M265 230h20M315 230h20M135 265h20M185 265h20M235 265h20M285 265h20M160 305h160" fill="none"/>`
  ),
  coffee: illustration(
    "#e9ddcb",
    `<path d="M170 130h120l-20 100h-80z"/><path d="M190 230h80l30 130H160z"/><path d="M290 145h45l-28 60"/><path d="M215 130v-22h30v22"/>`
  ),
  kettle: illustration(
    "#d9e2e6",
    `<path d="M140 240a100 100 0 0 1 200 0v100H140z"/><path d="M340 260l55-45"/><path d="M180 170c0-70 120-70 120 0" fill="none"/>`
  ),
  lamp: illustration(
    "#e3e3d3",
    `<path d="M180 120h120l40 100H140z"/><path d="M240 220v130"/><path d="M180 350h120v18H180z"/>`
  ),
  plant: illustration(
    "#dfe8dc",
    `<path d="M175 280h130l-18 90h-94z"/><path d="M240 280c-10-60-60-90-100-90 5 55 50 85 100 90z"/><path d="M240 280c10-90 55-140 100-145 0 80-45 130-100 145z"/><path d="M240 280V150" fill="none"/>`
  ),
  book: illustration(
    "#efe0da",
    `<path d="M240 160c-40-30-90-30-130-15v200c40-15 90-15 130 15z"/><path d="M240 160c40-30 90-30 130-15v200c-40-15-90-15-130 15z"/>`
  ),
  shoe: illustration(
    "#e8e3d8",
    `<path d="M110 250h80l40 45 130 25c25 5 30 40 0 40H110z"/><path d="M110 330h270" fill="none"/><path d="M200 265l-25 25M222 285l-25 25" fill="none"/>`
  ),
}

// category: posição em `categories`; daysAgo define a ordem em "Anotados há pouco".
const items = [
  { title: "Fone sem fio com cancelamento de ruído", price: 64900, category: 0, priority: 3, art: "headphones", note: "Preto, com estojo.", daysAgo: 2 },
  { title: "Teclado mecânico compacto", price: 38900, category: 0, priority: 2, art: "keyboard", note: "Layout ABNT2, switch marrom.", daysAgo: 9 },
  { title: "Cafeteira italiana", price: 12990, category: 1, priority: 3, art: "coffee", note: "Seis xícaras, inox.", daysAgo: 1 },
  { title: "Chaleira elétrica", price: 15990, category: 1, priority: 1, art: "kettle", note: "Com controle de temperatura.", daysAgo: 30, boughtDaysAgo: 4 },
  { title: "Luminária de mesa", price: 21900, category: 2, priority: 2, art: "lamp", note: "Luz quente, haste regulável.", daysAgo: 5 },
  { title: "Vaso com planta", price: 8990, category: 2, priority: 1, art: "plant", note: "Para o canto da sala.", daysAgo: 12 },
  { title: "Livro de receitas", price: 7490, category: 3, priority: 1, art: "book", note: "Capa dura.", daysAgo: 40, boughtDaysAgo: 12 },
  { title: "Tênis de corrida", price: 49900, category: 3, priority: 2, art: "shoe", note: "Número 41.", daysAgo: 7 },
]

const ids = (rows) => rows.map((_, i) => quote(demoId(100 + i))).join(",")

function removeDemoRows() {
  sql(`
    delete from public.items where id in (${ids(items)});
    delete from public.categories where id in (${categories.map((c) => quote(c.id)).join(",")});
  `)
}

let user = null
let addedAdmin = false

async function setup() {
  removeDemoRows() // sobra de uma execução interrompida

  // itens são compartilhados entre as contas: com dados seus no banco local, eles sairiam nas fotos
  const existing = Number(sql("select (select count(*) from public.items) + (select count(*) from public.categories);"))
  if (existing > 0) throw new Error("O banco local já tem itens ou categorias; eles apareceriam nas capturas. Abortado.")

  sql(`
    insert into public.categories (id, name, icon) values
      ${categories.map((c) => `(${quote(c.id)}, ${quote(c.name)}, ${quote(c.icon)})`).join(",")};
    insert into public.items (id, category_id, title, description, price_cents, images, priority, created_at, purchased_at) values
      ${items
        .map(
          (item, i) =>
            `(${quote(demoId(100 + i))}, ${quote(categories[item.category].id)}, ${quote(item.title)}, ${quote(item.note)}, ${item.price},` +
            ` array[${quote(art[item.art])}], ${item.priority}, now() - interval '${item.daysAgo} days',` +
            ` ${item.boughtDaysAgo ? `now() - interval '${item.boughtDaysAgo} days'` : "null"})`
        )
        .join(",")};
  `)

  addedAdmin = sql(`insert into public.admins (email) values (${quote(ADMIN_EMAIL)}) on conflict do nothing returning email;`).includes(ADMIN_EMAIL)
  user = await createTestUser(env, ADMIN_EMAIL)
}

async function teardown() {
  await user?.remove()
  if (addedAdmin) sql(`delete from public.admins where email = ${quote(ADMIN_EMAIL)};`)
  removeDemoRows()
}

async function session(browser, out, device) {
  const context = await browser.newContext({ ...viewports[device], locale: "pt-BR", colorScheme: "light" })
  const page = await context.newPage()
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(2500)
    const file = `${name}-${device}.png`
    await page.screenshot({ path: path.join(out, file) })
    console.log(file)
  }
  return { context, page, shot }
}

/** Telas abertas, direto da produção. Só abre a página: nada é digitado aqui. */
async function captureProduction(browser, out) {
  for (const device of ["desktop", "mobile"]) {
    const { context, page, shot } = await session(browser, out, device)
    await page.goto(`${PRODUCTION}/login`, { waitUntil: "load" })
    await shot("01-entrada")
    await context.close()
  }
}

async function captureLogged(browser, out, baseUrl) {
  for (const device of ["desktop", "mobile"]) {
    const { context, page, shot } = await session(browser, out, device)

    await page.goto(`${baseUrl}/login`)
    await page.getByLabel("E-mail").fill(ADMIN_EMAIL)
    await page.getByLabel("Senha", { exact: true }).fill(user.password)
    await page.getByRole("button", { name: "Entrar", exact: true }).click()
    await page.waitForURL(`${baseUrl}/`)
    await page.locator(".row").first().waitFor({ timeout: 120000 }) // os dados chegam depois da tela
    await shot("02-visao-geral")

    await page.goto(`${baseUrl}/desejos`)
    await page.getByRole("button", { name: /Tecnologia/ }).and(page.locator(".group-toggle")).click()
    await page.getByRole("button", { name: /Cozinha/ }).and(page.locator(".group-toggle")).click()
    await shot("03-desejos")

    await page.locator(".row-open").first().click()
    await shot("04-item")

    await page.goto(`${baseUrl}/desejos?aba=categorias`)
    await shot("05-categorias")

    await page.goto(`${baseUrl}/desejos?novo=1`)
    await shot("06-novo-desejo")

    await context.close()
  }
}

const out = await outputDir("wishlist")
const server = await startVite(APP, PORT)
let browser
try {
  await setup()
  browser = await chromium.launch({ channel: "msedge" })
  await captureProduction(browser, out)
  await warmUp(browser, server.url, ["/login"])
  await captureLogged(browser, out, server.url)
} finally {
  await browser?.close()
  server.stop()
  await teardown()
}
