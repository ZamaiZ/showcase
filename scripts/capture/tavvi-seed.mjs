// Restaurante de demonstração do Tavvi (fictício), usado pelas capturas do painel e do admin.
import { randomBytes, randomUUID } from "node:crypto"

import { quote } from "./lib.mjs"

const demoId = (n) => `00000000-0000-4000-a000-${String(n).padStart(12, "0")}`
export const RESTAURANTS = { nori: demoId(1), cantina: demoId(2), cafe: demoId(3), brasa: demoId(4) }
export const SLUG = "nori-demo"

// Fotos dos pratos: recortes da capa de teste que já existe no repositório do app (2172×724).
export const CROPS = {
  toro: { x: 1165, y: 270, width: 380, height: 285 },
  vieira: { x: 1390, y: 250, width: 320, height: 240 },
  atum: { x: 1630, y: 180, width: 320, height: 240 },
  robalo: { x: 1672, y: 262, width: 268, height: 201 },
  omakase: { x: 1070, y: 90, width: 900, height: 500 },
  dupla: { x: 1180, y: 200, width: 640, height: 390 },
  saque: { x: 1900, y: 95, width: 272, height: 240 },
}

export const MENU = [
  ["Nigiris", "Arroz temperado com vinagre de arroz e peixe cortado na hora.", [
    { name: "Nigiri de toro com caviar", price: 5800, photo: "toro", text: "Barriga de atum bluefin e caviar osetra.", highlights: ["Assinatura do chef"], allergens: ["Peixe"], maybe: ["Gergelim"], diets: ["Sem glúten"] },
    { name: "Nigiri de vieira maçaricada", price: 4600, photo: "vieira", text: "Vieira canadense, flor de sal e limão siciliano.", highlights: ["Maçaricado na mesa"], allergens: ["Crustáceos"], diets: ["Sem glúten"] },
  ]],
  ["Sashimis", "Cortes do dia, servidos com wasabi fresco.", [
    { name: "Sashimi de atum bluefin", price: 7200, photo: "atum", text: "Seis fatias de akami com shissô.", highlights: ["Fresco do dia"], allergens: ["Peixe"], diets: ["Sem glúten"] },
    { name: "Sashimi de robalo", price: 5400, photo: "robalo", text: "Seis fatias com nabo em fios.", allergens: ["Peixe"], diets: ["Sem glúten"] },
  ]],
  ["Combinados", "Seleções do chef para compartilhar.", [
    { name: "Omakase do chef", price: 18900, photo: "omakase", text: "Doze peças escolhidas pelo chef conforme a pesca do dia.", highlights: ["Para começar", "Assinatura do chef"], allergens: ["Peixe", "Crustáceos"], maybe: ["Soja"] },
    { name: "Combinado para dois", price: 14200, photo: "dupla", text: "Vinte peças entre nigiris, sashimis e uramakis.", allergens: ["Peixe"], maybe: ["Gergelim", "Soja"] },
  ]],
  ["Bebidas", "Sakês, chás e infusões da casa.", [
    { name: "Sakê Junmai", photo: "saque", text: "Seco, servido gelado.", variants: [["Dose", 2800], ["Garrafa 720 ml", 14000]], diets: ["Vegano"] },
  ]],
]

const contact = {
  phone: "(11) 3333-0100",
  whatsapp: "(11) 99999-0100",
  instagram: "nori.demo",
  address: { cep: "01000-000", street: "Rua das Cerejeiras", number: "120", complement: "", district: "Centro", city: "São Paulo", state: "SP" },
  mapsUrl: "",
  googleReviewUrl: "",
}

const json = (value) => quote(JSON.stringify(value)) + "::jsonb"
const ago = (interval) => `now() - interval '${interval}'`
const rows = (table, columns, values) =>
  values.length ? `insert into public.${table} (${columns}) values ${values.map((v) => `(${v.join(",")})`).join(",\n")};` : ""

/** `users` = { admin, manager, cashier, waiter, attendant } (ids do Auth); `media` = caminhos já enviados ao Storage. */
export function seedSql({ users, media, items }) {
  const r = quote(RESTAURANTS.nori)
  const manager = quote(users.manager)
  const out = []

  const restaurant = (id, name, slug, segment, preset, extra = {}) => [
    quote(id), quote(name), quote(slug), quote(extra.status ?? "active"), extra.before ? quote(extra.before) : "null",
    quote(extra.description ?? ""), quote(segment), json({ preset, base: null, accent: null, density: "confortavel" }),
    quote("immersive"), extra.logo ? quote(extra.logo) : "null", extra.cover ? quote(extra.cover) : "null", json(contact),
    quote("payments"), quote(extra.menu ?? "published"), "array['cash','debit','credit','pix','meal_voucher']",
    quote("percentage"), "1000", ago(extra.age ?? "90 days"),
  ]
  out.push(rows(
    "restaurants",
    "id,name,slug,status,status_before_suspension,description,segment,theme,menu_presentation,logo_path,cover_path,contact,onboarding_step,menu_status,enabled_payment_methods,tip_mode,tip_percentage_bps,created_at",
    [
      restaurant(RESTAURANTS.nori, "Nori", SLUG, "Japonês", "nori", {
        logo: media.logo, cover: media.cover,
        description: "Balcão japonês de poucos lugares: peixes do dia, arroz temperado na hora e sakês escolhidos pela casa.",
      }),
      restaurant(RESTAURANTS.cantina, "Cantina Bella Massa", "bella-massa-demo", "Cantina italiana", "forno", { status: "draft", menu: "draft", age: "3 days" }),
      restaurant(RESTAURANTS.cafe, "Café Aurora", "cafe-aurora-demo", "Cafeteria", "grao", { status: "suspended", before: "active", age: "200 days" }),
      restaurant(RESTAURANTS.brasa, "Brasa & Lenha", "brasa-lenha-demo", "Churrascaria", "brasa", { age: "45 days" }),
    ]
  ))

  out.push(rows("memberships", "restaurant_id,user_id,position,role,status,created_at", [
    [r, manager, quote("Proprietária"), quote("admin"), quote("active"), ago("90 days")],
    [r, quote(users.cashier), quote("Operador de caixa"), quote("cashier"), quote("active"), ago("60 days")],
    [r, quote(users.waiter), quote("Garçonete"), quote("waiter"), quote("active"), ago("40 days")],
    [r, quote(users.attendant), quote("Atendente"), quote("attendant"), quote("active"), ago("12 days")],
  ]))
  for (const [id, name] of [
    [users.manager, "Marina Tanaka"], [users.cashier, "Bruno Alves"], [users.waiter, "Carla Dias"], [users.attendant, "Rafael Lima"],
  ]) out.push(`update public.profiles set display_name = ${quote(name)} where user_id = ${quote(id)};`)
  out.push(rows("team_invites", "restaurant_id,email,role,token_hash,created_by,expires_at", [
    [r, quote("novo.garcom@example.test"), quote("waiter"), `'\\x${randomBytes(32).toString("hex")}'`, manager, "now() + interval '5 days'"],
  ]))

  // cardápio
  MENU.forEach(([category, description], c) => {
    out.push(rows("menu_categories", "id,restaurant_id,name,description,position", [
      [quote(items.categoryIds[c]), r, quote(category), quote(description), c],
    ]))
  })
  for (const item of items.list) {
    const id = quote(item.id)
    out.push(rows("menu_items", "id,restaurant_id,category_id,name,description,price_mode,base_price_cents,position,highlights", [[
      id, r, quote(item.categoryId), quote(item.name), quote(item.text), quote(item.variants ? "variants" : "single"),
      item.variants ? "null" : item.price, item.position,
      item.highlights ? `array[${item.highlights.map(quote).join(",")}]` : "'{}'",
    ]]))
    out.push(rows("menu_item_variants", "restaurant_id,item_id,name,price_cents,position",
      (item.variants ?? []).map(([name, price], i) => [r, id, quote(name), price, i])))
    out.push(rows("menu_item_media", "restaurant_id,item_id,kind,storage_path,alt_text,width,height,position", [
      [r, id, quote("image"), quote(item.path), quote(item.name), CROPS[item.photo].width, CROPS[item.photo].height, 0],
    ]))
    for (const [kind, labels, qualifier] of [
      ["allergen", item.allergens, "contains"], ["allergen", item.maybe, "may_contain"], ["diet", item.diets, null],
    ]) {
      for (const label of labels ?? []) {
        out.push(`insert into public.menu_item_attributes (restaurant_id, item_id, attribute_id, kind, qualifier)
          select ${r}, ${id}, id, ${quote(kind)}, ${qualifier ? quote(qualifier) : "null"} from public.restaurant_menu_attributes
          where restaurant_id = ${r} and kind = ${quote(kind)} and label = ${quote(label)};`)
      }
    }
  }

  // mesas e chamados
  const tags = Array.from({ length: 12 }, (_, i) => ({ id: randomUUID(), table: i + 1 }))
  out.push(rows("menu_tags", "id,restaurant_id,public_token,table_number,is_active,nfc_serial,nfc_protected_at,nfc_protected_by",
    tags.map(({ id, table }) => [
      quote(id), r, quote(randomBytes(16).toString("hex").toUpperCase()), table, table !== 11,
      ...(table <= 7 ? [quote(randomBytes(7).toString("hex").toUpperCase()), ago("20 days"), manager] : ["null", "null", "null"]),
    ])))
  const call = (table, status, age) => [
    r, quote(tags[table - 1].id), table, quote(status), ago(age),
    status === "pending" ? "null" : ago("1 minute"), status === "pending" ? "null" : quote(users.waiter),
    status === "resolved" ? "now()" : "null", status === "resolved" ? quote(users.waiter) : "null",
  ]
  out.push(rows("service_calls", "restaurant_id,tag_id,table_number,status,created_at,claimed_at,claimed_by,resolved_at,resolved_by", [
    call(3, "pending", "2 minutes"), call(7, "pending", "4 minutes"), call(5, "in_progress", "6 minutes"), call(2, "resolved", "25 minutes"),
  ]))

  out.push(rows("restaurant_feedback", "restaurant_id,body,status,created_at,published_at,read_at", [
    ["O omakase superou a expectativa. O chef explicou cada peça.", "3 hours", false],
    ["Sakê muito bem indicado pela equipe. Voltaremos.", "1 day", false],
    ["Ambiente calmo e peixe fresquíssimo. A vieira é imperdível.", "2 days", true],
    ["Demorou um pouco para a conta chegar, mas a comida compensou.", "5 days", true],
  ].map(([body, age, read]) => [r, quote(body), quote("published"), ago(age), ago(age), read ? ago("1 hour") : "null"])))

  // estoque
  const stock = [
    ["Peixes e frutos do mar", [["Atum bluefin", "kg", 5, 3.2, 2], ["Salmão", "kg", 8, 12.5, 4], ["Vieira", "un", 24, 60, 3], ["Robalo", "kg", 4, 6.4, 1]]],
    ["Secos e temperos", [["Arroz koshihikari", "kg", 20, 46, 180], ["Folhas de nori", "un", 100, 400, 240], ["Shoyu artesanal", "l", 5, 3.5, 90]]],
    ["Bebidas", [["Sakê Junmai 720 ml", "un", 6, 14, 365], ["Chá verde sencha", "g", 500, 1200, 300]]],
  ]
  stock.forEach(([category, list], c) => {
    const categoryId = quote(randomUUID())
    out.push(rows("stock_categories", "id,restaurant_id,name,description,position", [[categoryId, r, quote(category), quote(""), c]])) // a tela recusa descrição nula
    for (const [name, unit, minimum, quantity, expiresIn] of list) {
      const itemId = quote(randomUUID())
      out.push(rows("stock_items", "id,restaurant_id,category_id,name,description,unit,minimum_quantity", [[itemId, r, categoryId, quote(name), quote(""), quote(unit), minimum]]))
      out.push(rows("stock_lots", "restaurant_id,item_id,received_on,expires_on,quantity_remaining,created_by", [
        [r, itemId, "current_date - 3", `current_date + ${expiresIn}`, quantity, manager],
      ]))
    }
  })

  // caixa, comandas e financeiro
  const session = quote(randomUUID())
  out.push(rows("cash_sessions", "id,restaurant_id,business_date,status,opening_amount_cents,opened_by,opened_by_name,opened_at,open_request_id", [
    [session, r, "current_date", quote("open"), 30000, quote(users.cashier), quote("Bruno Alves"), ago("5 hours"), quote(randomUUID())],
  ]))
  const expense = (cents, category, description, age) => [
    r, "null", quote(randomUUID()), quote("expense"), cents, quote(category), quote("pix"), quote("Pix"), quote("electronic"),
    quote(description), manager, quote("Marina Tanaka"), ago(age),
  ]
  const drawer = (kind, cents, description, age) => [
    r, session, quote(randomUUID()), quote(kind), cents, "null", "null", "null", "null",
    quote(description), quote(users.cashier), quote("Bruno Alves"), ago(age),
  ]
  out.push(rows(
    "financial_movements",
    "restaurant_id,cash_session_id,request_id,kind,amount_cents,expense_category,payment_method,payment_method_label_snapshot,payment_method_kind_snapshot,description,created_by,created_by_name,created_at",
    [
      expense(184000, "supplies", "Peixes da semana", "2 days"), expense(42500, "utilities", "Conta de energia", "5 days"),
      expense(18000, "maintenance", "Manutenção da câmara fria", "8 days"), expense(9600, "transport", "Entrega do fornecedor", "1 day"),
      drawer("cash_in", 10000, "Reforço de troco", "3 hours"), drawer("cash_out", 4500, "Compra de gelo", "2 hours"),
    ]
  ))

  const sellable = items.list.map((item) => ({ ...item, unitPrice: item.variants ? item.variants[0][1] : item.price }))
  const methods = [["pix", "Pix"], ["credit", "Crédito"], ["debit", "Débito"], ["cash", "Dinheiro"]]
  const addComanda = ({ table, age, open, n }) => {
    const comanda = quote(randomUUID())
    const order = quote(randomUUID())
    out.push(rows("comandas", "id,restaurant_id,table_number,status,opened_at,opened_by,closed_at,closed_by", [[
      comanda, r, table, quote(open ? "open" : "closed"), ago(age), quote(users.waiter),
      open ? "null" : ago(age), open ? "null" : quote(users.cashier),
    ]]))
    out.push(rows("orders", "id,restaurant_id,comanda_id,request_id,created_by,created_at,fulfillment_type", [
      [order, r, comanda, quote(randomUUID()), quote(users.waiter), ago(age), quote("dine_in")],
    ]))
    let total = 0
    const lines = Array.from({ length: 2 + (n % 3) }, (_, i) => {
      const item = sellable[(n * 3 + i * 2) % sellable.length]
      const quantity = 1 + ((n + i) % 2)
      total += item.unitPrice * quantity
      const category = MENU[items.categoryIds.indexOf(item.categoryId)][0]
      return [r, order, quote(item.id), quote(category), quote(item.name), quantity, item.unitPrice, i]
    })
    out.push(rows("order_items", "restaurant_id,order_id,menu_item_id,category_name,item_name,quantity,unit_price_cents,position", lines))
    if (open) return
    const tip = Math.round(total * 0.1)
    const amount = total + tip
    const [method, label] = methods[n % methods.length]
    const payment = quote(randomUUID())
    const cash = method === "cash"
    out.push(rows("comanda_payments", "id,restaurant_id,comanda_id,request_id,amount_cents,close_if_paid,created_by,created_by_name,created_at,tip_decision_snapshot,tip_amount_cents", [[
      payment, r, comanda, quote(randomUUID()), amount, true, quote(users.cashier), quote("Bruno Alves"), ago(age), quote("accepted"), tip,
    ]]))
    out.push(rows("comanda_payment_splits", "restaurant_id,payment_id,method,amount_cents,position,method_label_snapshot,method_kind_snapshot,cash_received_cents,change_cents", [[
      r, payment, quote(method), amount, 0, quote(label), quote(cash ? "cash" : "electronic"), cash ? amount : "null", cash ? 0 : "null",
    ]]))
  }
  // duas semanas de movimento, com mais mesas nos fins de semana
  let n = 0
  for (let day = 0; day < 14; day++) {
    const tables = 3 + ((day * 5) % 4) + (day % 7 < 2 ? 3 : 0)
    for (let i = 0; i < tables; i++, n++) addComanda({ table: 1 + (n % 10), age: `${day} days ${20 + i * 17} minutes`, n })
  }
  for (const [i, table] of [3, 5, 7].entries()) addComanda({ table, age: `${15 + i * 12} minutes`, open: true, n: i + 1 })

  // fidelidade
  out.push(rows("loyalty_programs", "restaurant_id,is_enabled,mode,points_per_visit,min_spend_cents,expiry_months,terms_text", [
    [r, true, quote("spend"), 1, 8000, 12, quote("Cada visita acima de R$ 80 vale um ponto.")],
  ]))
  out.push(rows("loyalty_rewards", "restaurant_id,name,description,points_cost,position,kind", [
    ["Chá verde da casa", "Uma infusão sencha por conta da casa.", 3, 0],
    ["Dupla de nigiris", "Escolha do chef.", 6, 1],
    ["Jantar omakase", "Doze peças para uma pessoa.", 12, 2],
  ].map(([name, text, cost, position]) => [r, quote(name), quote(text), cost, position, quote("custom")])))
  ;["Ana Ribeiro", "Paulo Nunes", "Beatriz Costa", "Diego Martins", "Lia Souza", "Renato Prado"].forEach((name, i) => {
    const member = quote(randomUUID())
    out.push(rows("loyalty_members", "id,restaurant_id,member_number,full_name,phone,email,birth_date,terms_accepted_at,terms_version,created_at", [[
      member, r, i + 1, quote(name), quote(`119999900${10 + i}`), quote(`cliente${i + 1}@example.test`), quote("1990-05-10"), ago("30 days"), 1, ago(`${30 - i * 4} days`),
    ]]))
    out.push(rows("loyalty_ledger", "restaurant_id,member_id,kind,points", [[r, member, quote("earn"), 11 - i]]))
  })

  // convites da plataforma (tela do admin)
  const invite = (email, created, extra = {}) => [
    quote(email), `'\\x${randomBytes(32).toString("hex")}'`, quote(users.admin), ago(created), `${ago(created)} + interval '7 days'`,
    extra.redeemed ? ago(extra.redeemed) : "null", extra.redeemed ? manager : "null", extra.restaurant ? quote(extra.restaurant) : "null",
    extra.revoked ? ago(extra.revoked) : "null", quote(randomUUID()),
  ]
  out.push(rows("platform_invites", "email,token_hash,created_by,created_at,expires_at,redeemed_at,redeemed_by,restaurant_id,revoked_at,idempotency_key", [
    invite("contato@bellamassa.example.test", "1 day"),
    invite("marina@nori.example.test", "90 days", { redeemed: "89 days", restaurant: RESTAURANTS.nori }),
    invite("dono@brasalenha.example.test", "45 days", { redeemed: "44 days", restaurant: RESTAURANTS.brasa }),
    invite("teste@doceria.example.test", "20 days"),
    invite("antigo@bar.example.test", "10 days", { revoked: "9 days" }),
  ]))

  return out.filter(Boolean).join("\n")
}

export function menuItems() {
  const categoryIds = MENU.map(() => randomUUID())
  const list = MENU.flatMap(([, , items], c) =>
    items.map((item, position) => ({ ...item, id: randomUUID(), categoryId: categoryIds[c], position }))
  )
  return { categoryIds, list }
}

/** Apaga tudo o que pertence aos restaurantes de demonstração. Gatilhos ficam desligados só nesta sessão. */
export function cleanupSql(adminId) {
  const ids = Object.values(RESTAURANTS).map(quote).join(",")
  return `
    set session_replication_role = replica;
    do $$
    declare t record;
    begin
      for t in select distinct table_name from information_schema.columns
               where table_schema = 'public' and column_name = 'restaurant_id' loop
        execute format('delete from public.%I where restaurant_id::text = any ($1)', t.table_name)
          using array[${ids}];
      end loop;
    end $$;
    ${adminId ? `delete from public.platform_invites where created_by = ${quote(adminId)};` : ""}
    delete from public.restaurants where id in (${ids});
  `
}
