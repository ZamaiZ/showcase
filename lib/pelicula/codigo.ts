import type { Par, ProjetoId } from "./textos.ts"

/**
 * Um trecho real por passo. `…` marca linhas omitidas; as quebras de linha foram ajustadas à coluna.
 * `destaque` conta as linhas a partir de 1. `motivo` explica a decisão.
 */
export type Trecho = { arquivo: string; codigo: string; destaque: number[]; motivo: Par }

export const TRECHOS: Record<ProjetoId, Trecho[]> = {
  tavvi: [
    { arquivo: 'features/panel/orders/presentation/components/order-entry-sheet.tsx', destaque: [1, 2], codigo: `if (!requestId.current)
  requestId.current = globalThis.crypto.randomUUID()
const thisRequestId = requestId.current
…
if (result.ok) {
  requestId.current = null`,
      motivo: ['O identificador nasce no primeiro envio e só é apagado quando o servidor confirma. Se a rede cair, a nova tentativa usa o mesmo.', 'The identifier is created on the first submission and cleared only when the server confirms. If the network drops, the retry uses the same one.'] },
    { arquivo: 'features/panel/orders/infrastructure/server/order-commands.ts', destaque: [5, 7], codigo: `const { data, error } = await supabase.rpc(
  "record_panel_order_with_context", {
    p_restaurant_id: restaurantId,
    p_call_id: input.callId,
    p_request_id: input.requestId,
    …
    p_items: input.items,`,
      motivo: ['O restaurante vem da sessão conferida no servidor, não do formulário. Os itens levam identificador e quantidade, sem preço.', 'The restaurant comes from the session checked on the server, not from the form. Items carry an identifier and a quantity, with no price.'] },
    { arquivo: 'supabase/migrations/20261116130000_panel_walkup_orders.sql', destaque: [6], codigo: `select comanda.id into v_comanda_id
from public.comandas as comanda
where comanda.restaurant_id = p_restaurant_id
  and comanda.table_number = v_effective_table_number
  and comanda.status = 'open'
for update;`,
      motivo: ['O “for update” trava a comanda até o fim da transação. Dois garçons podem lançar na mesma mesa sem criar comandas duplicadas.', '“for update” locks the tab until the transaction ends. Two waiters can add orders to the same table without creating duplicate tabs.'] },
    { arquivo: 'supabase/migrations/20261117110000_panel_finance_cash_tip_refinement.sql', destaque: [2, 5], codigo: `balance_cents := order_total + tip_total - paid_total;
if requested_amount > balance_cents then
  return pg_catalog.jsonb_build_object(
    'ok', false,
    'code', 'payment_exceeds_balance');
end if;`,
      motivo: ['Os valores são inteiros em centavos, o que evita erro de arredondamento. A recusa volta como código, e a tela traduz para a pessoa.', 'Amounts are integers in cents, which avoids rounding errors. A refusal returns as a code, and the screen translates it for the user.'] },
    { arquivo: 'supabase/migrations/20261219120000_loyalty_members_claims_earn.sql', destaque: [5, 6, 7], codigo: `insert into public.loyalty_ledger
  (restaurant_id, member_id, kind, points, …)
values (p_restaurant_id, v_member.id, 'earn',
  v_program.points_per_visit, …)
on conflict (restaurant_id, comanda_id)
  where kind = 'earn' and comanda_id is not null
  do nothing`,
      motivo: ['A regra de um crédito por comanda é um índice único. Mesmo que o gatilho rode duas vezes, o segundo registro é ignorado.', 'The one-credit-per-tab rule is a unique index. Even if the trigger runs twice, the second record is ignored.'] },
  ],
  quarto: [
    { arquivo: 'src/room/buildRoom.ts', destaque: [5, 8], codigo: `const p = new THREE.Path()
p.moveTo(hole.u - hole.w / 2, hole.v)
p.lineTo(hole.u + hole.w / 2, hole.v)
…
s.holes.push(p)
…
const m = new THREE.Mesh(
  new THREE.ExtrudeGeometry(s, { depth: T, … }), mat)`,
      motivo: ['O vão é recortado no desenho antes da extrusão. A luz atravessa a janela porque há de fato uma abertura na geometria.', 'The opening is cut from the drawing before extrusion. Light passes through the window because the geometry really has a hole.'] },
    { arquivo: 'src/furniture/desk.ts', destaque: [5, 6], codigo: `export const desk: … = {
  id: 'desk',
  surfaceY: TOP,
  attachSlots: SETUP_SLOTS,
  footprint: { w: W, d: D },
  solid: true,
  materialSlots: [{ slot: 'body', … }],
  build,
}`,
      motivo: ['O editor não conhece a escrivaninha: ele lê este registro. Para incluir um móvel novo, basta escrever outro registro.', 'The editor knows nothing about the desk itself: it reads this record. Adding a new piece means writing another record.'] },
    { arquivo: 'src/editor/placement.ts', destaque: [2, 4, 6], codigo: `const target = clampToRoom(desired, fp)
if (ok(target)) return target
const slideX = clampToRoom({ x: target.x, z: cur.z, … }, fp)
if (ok(slideX)) return slideX
const slideZ = clampToRoom({ x: cur.x, z: target.z, … }, fp)
if (ok(slideZ)) return slideZ`,
      motivo: ['A ordem importa: destino, depois eixo X, depois eixo Z. Por isso o móvel desliza na parede em vez de travar.', 'Order matters: target, then the X axis, then the Z axis. That is why furniture slides along a wall instead of getting stuck.'] },
    { arquivo: 'src/lighting/state.ts', destaque: [2, 5], codigo: `case 'cinema':
  s.ceiling.on = false
  s.lamp.level = 0.3
  s.strip.level = 0.2
  s.barBack = { on: true, level: 0.55, hue: 270, … }
  s.mirror.on = false
  s.monitor.level = 0.9`,
      motivo: ['Uma cena é um conjunto de valores, sem código de desenho. Isso permite salvar a escolha e reabrir o quarto com a mesma luz.', 'A scene is a set of values, with no drawing code. This lets the choice be saved and the room reopened with the same light.'] },
    { arquivo: 'src/frameGate.ts', destaque: [1, 6], codigo: `const STEPS = [1, 0.88, 0.78, 0.7]
const BUDGET_MOVING = 18
const HEARTBEAT_MS = 250
…
if (c.ema > c.budget * 1.15 && c.step < STEPS.length - 1) {
  c.step++`,
      motivo: ['A decisão usa a média móvel dos quadros, não um quadro isolado. Assim, uma demora pontual não reduz a resolução.', 'The decision uses a moving average of frames, not a single one. An isolated slow frame does not lower the resolution.'] },
  ],
  ozma: [
    { arquivo: 'src/shared/lib/body/pixels.ts', destaque: [1], codigo: `const shade = k0 + (k1 * look[o]) / 255
out[o] = tone[0] * shade
out[o + 1] = tone[1] * shade
out[o + 2] = tone[2] * shade
out[o + 3] = alpha`,
      motivo: ['O valor de 0 a 255 do arquivo vira um multiplicador de luz. Os limites k0 e k1 mudam conforme o tema.', 'The 0 to 255 value in the file becomes a light multiplier. The limits k0 and k1 change with the theme.'] },
    { arquivo: 'src/shared/lib/body/pixels.ts', destaque: [4, 5], codigo: `const TENDON = 255
const BONE = 128
…
const flag = map[o + 1]
const own = flag ? 0 : map[o]`,
      motivo: ['O canal vermelho guarda o número do músculo e o verde marca o que não é músculo. Um PNG comum funciona como tabela.', 'The red channel holds the muscle number and the green one marks what is not muscle. An ordinary PNG works as a table.'] },
    { arquivo: 'src/shared/lib/body/pixels.ts', destaque: [4, 5], codigo: `const tones: Rgb[] = [
  palette.muscle,
  ...MUSCLE_IDS.map((id, i) => {
    const level = levels[id]
    if (level) return palette.levels[level - 1]
    return selected[i + 1]
      ? palette.highlight : palette.muscle
  }),
]`,
      motivo: ['A cor de cada músculo é calculada uma vez, antes de percorrer a imagem. Dentro do laço resta apenas uma consulta por ponto.', 'Each muscle’s colour is worked out once, before going through the image. Inside the loop only one lookup per point remains.'] },
    { arquivo: 'src/shared/lib/body/pixels.ts', destaque: [1, 5], codigo: `const limit = flag && !owner ? radius / 3 : radius
…
const distance = (px - cx) ** 2 + (py - cy) ** 2
…
found = MUSCLE_IDS[map[o] - 1]
nearest = distance`,
      motivo: ['Sobre um osso, a folga cai para um terço. Sem isso, um toque no joelho escolheria a coxa.', 'Over bone, the tolerance drops to a third. Without this, a tap on the knee would select the thigh.'] },
    { arquivo: 'src/shared/ui/body3d/source.ts', destaque: [2, 3], codigo: `const key = \`\${index.hash}-\${SHAPE}\`
const kept = await store.get(key).catch(() => undefined)
if (whole(kept)) return kept
const model = await build(index.file)
store.put(key, model).catch(() => {})
return model`,
      motivo: ['A chave inclui o hash do arquivo. Quando o modelo muda, a cópia antiga deixa de ser usada sem precisar de limpeza manual.', 'The key includes the file hash. When the model changes, the old copy is no longer used, with no manual cleanup.'] },
  ],
  casamento: [
    { arquivo: 'src/features/guest/ReserveForm.tsx', destaque: [1, 5], codigo: `const [attemptKey] = useState(newKey)
…
if (inFlight.current || !guestId) return
const result = await reserveItem({ itemId: item.id,
  code, guestId, website: '', idempotencyKey: attemptKey })`,
      motivo: ['Há uma chave por formulário aberto. O “inFlight” bloqueia o toque duplo no aparelho; a chave cobre o que passar pela rede.', 'There is one key per open form. “inFlight” blocks a double tap on the device; the key covers whatever gets through the network.'] },
    { arquivo: 'api/reserve.ts', destaque: [1, 5], codigo: `const parsed = reservationSchema.safeParse(input)
if (!parsed.success) return fail(400, 'invalid')
const { itemId, code, guestId, … } = parsed.data

if (!(await deps.rateLimit(\`reserve:\${ip}\`, 5, 3600)))
  return fail(429, 'rate_limited')`,
      motivo: ['Validar o formato vem antes do limite, então um pedido malformado não gasta tentativa nem chega ao banco.', 'Shape validation comes before the limit, so a malformed request uses no attempt and never reaches the database.'] },
    { arquivo: 'supabase/migrations/0016_rsvp_gate.sql', destaque: [2], codigo: `update public.items set status = 'reserved'
where id = p_item_id and status = 'available';
get diagnostics v_rows = row_count;

if v_rows = 0 then
  …
  return 'conflict';`,
      motivo: ['A conferência e a gravação são o mesmo comando. Consultar primeiro e gravar depois deixaria um intervalo para os dois passarem.', 'The check and the write are one command. Reading first and writing later would leave a gap for both guests to get through.'] },
    { arquivo: 'supabase/migrations/0016_rsvp_gate.sql', destaque: [3, 4, 6], codigo: `if p_key is not null and exists (
  select 1 from public.reservations r
  where r.idempotency_key = p_key
    and r.item_id = p_item_id and r.released_at is null
) then
  return 'ok';
end if;`,
      motivo: ['Sem este trecho, Ana receberia “já foi escolhido” por causa da própria reserva.', 'Without this block, Ana would be told “already taken” because of her own booking.'] },
    { arquivo: 'supabase/migrations/0004_broadcast.sql', destaque: [2, 3], codigo: `perform realtime.send(
  jsonb_build_object(
    'item_id', new.id, 'status', new.status),
  'item_changed', 'items', false);`,
      motivo: ['O canal é público, por isso a mensagem é montada campo a campo. Enviar a linha inteira do banco exporia dados sem necessidade.', 'The channel is public, so the message is built field by field. Sending the whole database row would expose data unnecessarily.'] },
  ],
  wishlist: [
    { arquivo: 'api/_lib/ssrf.ts', destaque: [1, 4], codigo: `if (url.protocol !== 'http:' && url.protocol !== 'https:')
  throw new UnsafeUrlError('Protocolo não permitido')
…
if (url.port && url.port !== '80' && url.port !== '443')
  throw new UnsafeUrlError('Porta não permitida')`,
      motivo: ['A lista diz o que é aceito, e todo o resto é recusado. Esse tipo de proteção trata um ataque conhecido como SSRF.', 'The list states what is accepted, and everything else is refused. This kind of protection addresses an attack known as SSRF.'] },
    { arquivo: 'api/_lib/ssrf.ts', destaque: [2, 4], codigo: `for (let hop = 0; ; hop++) {
  const { url, address } = await assertPublicUrl(current, deps)
  const res = await request(url, {
    address, timeoutMs, signal: controller.signal, accept })
  if (REDIRECTS.has(res.status) && res.headers.location) {
    if (hop >= maxRedirects) throw new FetchError(…)`,
      motivo: ['O endereço conferido é passado para a conexão. Sem isso, o nome poderia apontar para outro IP entre a conferência e o acesso.', 'The checked address is passed to the connection. Otherwise the name could point to another IP between the check and the request.'] },
    { arquivo: 'api/_lib/preview.ts', destaque: [4, 7], codigo: `const product = jsonLd(html)
const meta = metaTags(html)
…
const priceCents = fromOffer ?? fromMeta
const imageUrl = absolute(product?.image
  ?? meta.get('og:image') ?? …, base)
let title = clean(product?.name) ?? clean(meta.get('og:title'))`,
      motivo: ['O operador ?? expressa a ordem de confiança: usa a primeira fonte e só passa à seguinte quando ela não tem valor.', 'The ?? operator expresses the order of trust: it uses the first source and moves on only when that source has no value.'] },
    { arquivo: 'api/_lib/preview.ts', destaque: [4], codigo: `const cut = Math.max(
  s.lastIndexOf(','), s.lastIndexOf('.'))
// 1 ou 2 casas depois do último sinal são centavos
const decimal = cut >= 0 && s.length - cut - 1 <= 2
…
const cents = Math.round(value * 100)`,
      motivo: ['A regra não depende do idioma da página: a posição do último sinal basta para separar “1.299” de “12,99”.', 'The rule does not depend on the page language: the position of the last separator is enough to tell “1.299” from “12,99”.'] },
    { arquivo: 'src/features/items/sheet/useLinkPreview.ts', destaque: [2, 4], codigo: `// link trocado no meio do caminho: a resposta já não vale
if (asked.current !== link) return
…
if (found.title && !now.value.title.trim()) {
  patch.title = found.title
  got.push('title')
}`,
      motivo: ['O código compara com o estado atual da ficha, não com o de quando a leitura começou. A pessoa pode digitar enquanto espera.', 'The code compares against the form’s current state, not the state when reading began. The person can type while waiting.'] },
  ],
  robo: [
    { arquivo: 'src/mega_rpa/documents/review.py', destaque: [1, 4], codigo: `if amount is None or amount != invoice.amount:
    problems.append(f"valor da nota {invoice.amount} diferente
        do valor da medição {review.valor}")
if not _same_provider(invoice, review.fornecedor):
    problems.append(f"prestador da nota
        ({invoice.provider_name}) não confere com o fornecedor")`,
      motivo: ['Os problemas são acumulados em uma lista. A pessoa vê todos de uma vez, em vez de corrigir um e descobrir o próximo.', 'Problems are collected in a list. The person sees them all at once, instead of fixing one and then finding the next.'] },
    { arquivo: 'src/mega_rpa/adapters/mega/vision.py', destaque: [3], codigo: `def find_text(boxes: Sequence[Box], label: str) -> Box:
    matches = match_text(boxes, label)
    if len(matches) != 1:
        raise ScreenError(f"Esperava um único texto '{label}'
            na tela; encontrei {len(matches)}.")
    return matches[0]`,
      motivo: ['Escolher o mais parecido entre dois resultados poderia levar a um clique no campo errado. Aqui, ambiguidade é tratada como erro.', 'Picking the closest of two matches could lead to a click on the wrong field. Here, ambiguity is treated as an error.'] },
    { arquivo: 'src/mega_rpa/adapters/mega/vision.py', destaque: [1, 5, 6], codigo: `result = check()
if result or not _fast():
    return result
…
with accurate():
    second = check()
return second`,
      motivo: ['A mesma conferência roda nos dois motores. O segundo, mais lento, só é usado quando o primeiro não confirma.', 'The same check runs on both engines. The second, slower one is used only when the first does not confirm.'] },
    { arquivo: 'src/mega_rpa/app/launch.py', destaque: [1, 3, 5], codigo: `except Divergence as exc:
    _decide(state, exc)
    attempt -= 1
except ScreenError as exc:
    final = attempt == ATTEMPTS or step.name in state.intended
    …
    if final:
        raise`,
      motivo: ['Cada tipo de problema tem sua exceção. Divergência de dados pede uma pessoa; erro de tela pode ser tentado de novo.', 'Each kind of problem has its own exception. A data mismatch needs a person; a screen error can be retried.'] },
    { arquivo: 'src/mega_rpa/app/launch.py', destaque: [1, 4], codigo: `if step.name not in state.intended:
    step.run(screen, state.entry,
        lambda: _intend(ledger, state, step.name))
step.check(screen, state.entry)
ledger.record_stage(
    state.run_id, f"confirmado_{step.name}")`,
      motivo: ['A intenção é gravada antes do clique. Se o programa cair no meio, o registro mostra que pode ter havido gravação.', 'The intention is saved before the click. If the program crashes midway, the record shows that a write may have happened.'] },
  ],
  suite: [
    { arquivo: 'lib/leads/gbp-grid.ts', destaque: [2, 3], codigo: `const spacing = size > 1 ? (2 * radiusKm) / (size - 1) : 0
const kmPerDegLng =
  KM_PER_DEG_LAT * Math.cos((centerLat * Math.PI) / 180)
…
const northKm = (half - row) * spacing
const eastKm = (col - half) * spacing`,
      motivo: ['Um grau de longitude encurta conforme a latitude. O cosseno corrige isso e mantém a mesma distância entre os pontos.', 'A degree of longitude gets shorter with latitude. The cosine corrects this and keeps the points evenly spaced.'] },
    { arquivo: 'lib/leads/gbp-grid.ts', destaque: [4], codigo: `export const GBP_GRID_POST_BATCH = 100
…
export function gbpGridExecutionMode(size: number): GbpGridMode {
  return size <= 5 ? "live" : "queued"
}`,
      motivo: ['Malhas pequenas respondem em segundos. Nas grandes, cada passada envia um lote e grava o resultado antes do próximo.', 'Small grids answer in seconds. For large ones, each pass sends one batch and saves the result before the next.'] },
    { arquivo: 'lib/leads/gbp-grid.ts', destaque: [2, 6], codigo: `export type GbpGridPointStatus =
  "pending" | "queued" | "done" | "failed"

export const GBP_GRID_MAX_ATTEMPTS = 2
…
if (point.attempts >= GBP_GRID_MAX_ATTEMPTS) continue`,
      motivo: ['No estado “done”, posição nula é uma informação válida. A falha tem estado próprio, por isso o mapa pode separar as duas.', 'In the “done” state, an empty position is valid information. Failure has its own state, so the map can tell them apart.'] },
    { arquivo: 'supabase/migrations/20260921000000_lead_gbp_grid_scans.sql', destaque: [1, 5], codigo: `create unique index if not exists
  lead_gbp_grid_scans_active_uidx
on public.lead_gbp_grid_scans
  (profile_id, keyword)
where status in ('queued', 'running');`,
      motivo: ['Dois cliques simultâneos passariam pela validação da tela, mas não por este índice. A regra fica no banco.', 'Two simultaneous clicks would get past the screen’s validation, but not past this index. The rule lives in the database.'] },
    { arquivo: 'app/actions/leads/compile-lead-diagnosis.ts', destaque: [1, 7], codigo: `if (
  !gbpProfile?.enrichment_at ||
  !websiteAudit ||
  !isDigitalPresenceComplete(presenceReview, channels) ||
  !visibilityAudit ||
  !geoAudit
) {
  return { status: "error", message: INCOMPLETE }`,
      motivo: ['Cada linha corresponde a uma das cinco análises. Backlinks entram no texto quando existem, mas não bloqueiam o diagnóstico.', 'Each line matches one of the five analyses. Backlinks are included when available, but do not block the diagnosis.'] },
  ],
  ehfi: [
    { arquivo: 'app/actions/bookings.ts', destaque: [4, 5], codigo: `if (!(await getAuthorizedProfile("student")))
  return { ok: false, code: "student_role_required", … }
const supabase = await createServerSupabaseClient()
const { data, error } = await supabase.rpc(
  "reserve_activity", { p_activity_id: activityId })
if (error || !data) return bookingError(error?.message)`,
      motivo: ['O servidor envia apenas o código da atividade. A função descobre quem é o aluno pela sessão, então ninguém reserva por outra pessoa.', 'The server sends only the activity code. The function identifies the student from the session, so nobody can book for someone else.'] },
    { arquivo: 'supabase/migrations/202611030002_ehfi_activity_platform.sql', destaque: [3], codigo: `select * into v_activity
from public.activities a
where a.id = p_activity_id for update;
…
select count(*)::integer into v_reserved_count
from public.activity_bookings b
where b.activity_id = p_activity_id
  and b.status = 'reserved';`,
      motivo: ['A contagem é feita na hora, a partir das reservas ativas. Não existe um contador separado que possa ficar desatualizado.', 'The count is made at that moment from active bookings. There is no separate counter that could become outdated.'] },
    { arquivo: 'supabase/migrations/202611030002_ehfi_activity_platform.sql', destaque: [4, 5], codigo: `where b.student_id = v_student_id
  and b.status = 'reserved'
  and other.status = 'published'
  and other.starts_at < v_activity.ends_at
  and other.ends_at > v_activity.starts_at`,
      motivo: ['Duas comparações cobrem todos os casos de sobreposição. Uma aula que termina às 19h não conflita com outra que começa às 19h.', 'Two comparisons cover every overlap case. A class ending at 7 pm does not conflict with one starting at 7 pm.'] },
    { arquivo: 'app/actions/bookings.ts', destaque: [1, 2], codigo: `if (message.includes("activity_full"))
  return { ok: false, code: "activity_full",
    message: "As vagas desta atividade acabaram.
      Atualize a lista para consultar outras sessões." }`,
      motivo: ['O banco responde com códigos curtos e estáveis. O texto mostrado ao aluno fica no servidor e pode mudar sem mexer no banco.', 'The database answers with short, stable codes. The text shown to the student lives on the server and can change without touching the database.'] },
    { arquivo: 'lib/registration-drafts/token.ts', destaque: [2, 6], codigo: `export function createDraftToken() {
  return randomBytes(32).toString("base64url")
}

export function hashDraftToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}`,
      motivo: ['O código tem 32 bytes aleatórios, por isso não dá para adivinhar. Quem lesse a tabela do banco não conseguiria abrir um rascunho.', 'The code has 32 random bytes, so it cannot be guessed. Someone reading the database table could not open a draft.'] },
  ],
  petshop: [
    { arquivo: 'supabase/migrations/20261021001500_fix_complete_sale_quantity_ambiguity.sql', destaque: [1, 5], codigo: `price = product_row.sale_price_cents;
line_total = round(sale_quantity * price);
insert into public.sale_items(…, quantity,
  unit_price_cents, unit_cost_cents, line_total_cents)
values (…, price, product_row.average_cost_cents, line_total)`,
      motivo: ['O item guarda o preço e o custo do momento da venda. Um reajuste futuro não altera a margem das vendas antigas.', 'The item stores the price and cost at the time of sale. A later price change does not alter the margin on past sales.'] },
    { arquivo: 'supabase/migrations/20261021001500_fix_complete_sale_quantity_ambiguity.sql', destaque: [2, 5], codigo: `where lot.store_id = p_store and …
  and (lot.expires_on is null or lot.expires_on >= local_today)
order by lot.expires_on nulls last, lot.created_at, lot.id
for update loop
  allocated_quantity = least(lot_row.quantity, remaining_quantity);`,
      motivo: ['O lote que vence antes sai primeiro, e lotes vencidos ficam de fora. A data usa o fuso horário da loja, não o do servidor.', 'The batch that expires first goes out first, and expired ones are left out. The date uses the shop’s time zone, not the server’s.'] },
    { arquivo: 'supabase/migrations/20261021001500_fix_complete_sale_quantity_ambiguity.sql', destaque: [2, 4], codigo: `update public.appointments
set sale_id = result, status = 'delivered',
    version = version + 1
where … and id = appointment_id and sale_id is null;
if not found then
  raise exception 'appointment_already_billed';
end if;`,
      motivo: ['A condição “sale_id is null” impede cobrar o mesmo banho em duas vendas. Se falhar, toda a venda é desfeita.', 'The “sale_id is null” condition prevents charging the same bath in two sales. If it fails, the whole sale is rolled back.'] },
    { arquivo: 'supabase/migrations/20261021001500_fix_complete_sale_quantity_ambiguity.sql', destaque: [1, 3], codigo: `pending = total - paid;
if pending > 0 then
  if p_customer is null then
    raise exception 'customer_required_for_credit';
  end if;
  insert into public.receivables(…, original_cents,
    remaining_cents, due_on)`,
      motivo: ['A conta a receber nasce da diferença calculada, não de um valor digitado. Pagamentos e dívida sempre somam o total.', 'The receivable comes from the calculated difference, not from a typed amount. Payments and debt always add up to the total.'] },
    { arquivo: 'supabase/migrations/20261021001500_fix_complete_sale_quantity_ambiguity.sql', destaque: [1, 4], codigo: `idem = private.begin_operation(
  p_store, 'complete_sale', p_key, fingerprint);
if idem is not null then
  return (idem->>'result_id')::uuid;
end if;`,
      motivo: ['A impressão digital é um SHA-256 de todo o conteúdo da venda. Ela permite distinguir um reenvio de uma venda alterada.', 'The fingerprint is a SHA-256 of the whole sale content. It makes it possible to tell a resend from an altered sale.'] },
  ],
}

/* Contagens feitas com `git ls-files` em 30/12/2026. */
export const NO_REPO: Record<ProjetoId, Par> = {
  tavvi: ['53 migrações SQL no repositório', '53 SQL migrations in the repository'],
  quarto: ['Uma única dependência em execução: Three.js', 'A single runtime dependency: Three.js'],
  ozma: ['7 migrações SQL e 65 arquivos de teste no repositório', '7 SQL migrations and 65 test files in the repository'],
  casamento: ['17 migrações SQL e 10 arquivos de teste no repositório', '17 SQL migrations and 10 test files in the repository'],
  wishlist: ['5 migrações SQL e 2 arquivos de teste no repositório', '5 SQL migrations and 2 test files in the repository'],
  robo: ['11 etapas de lançamento e 11 arquivos de teste no repositório', '11 entry steps and 11 test files in the repository'],
  suite: ['62 migrações SQL e 28 arquivos de teste no repositório', '62 SQL migrations and 28 test files in the repository'],
  ehfi: ['2 migrações SQL no repositório', '2 SQL migrations in the repository'],
  petshop: ['17 migrações SQL no repositório', '17 SQL migrations in the repository'],
}
