import { todos, celular, clamp, type Cena } from "./base"

/* Tavvi: a câmera atravessa as camadas */
export const tavvi: Cena = (el, i18n) => {
  const { T, din, linha } = i18n
  el.className = 'cena tv'
  const sim = T('sim', 'yes')
  const placas = [
    [T('Tela', 'Screen'), T('painel da equipe', 'staff panel'),
      linha(T('Mesa', 'Table'), '12') + linha('Nigiri de vieira maçaricada', '1') + linha('Combinado para dois', '1') + linha(T('Observação', 'Note'), T('sem cebolinha', 'no spring onion')) + linha(T('Identificador do envio', 'Submission identifier'), '<code>7f0c…4b5c</code>', 'de')],
    [T('Servidor', 'Server'), 'Server Action',
      linha(T('Formato dos itens', 'Item format'), T('válido', 'valid'), 'ok') + linha(T('Restaurante ativo na sessão', 'Active restaurant in session'), T('confirmado', 'confirmed'), 'ok') + linha(T('Preço recebido da tela', 'Price received from screen'), T('nenhum', 'none')) + linha(T('Chamada ao banco', 'Database call'), '<code>record_panel_order_with_context</code>', 'de')],
    [T('Regras', 'Rules'), T('função no Postgres', 'Postgres function'),
      linha(T('Pessoa pertence à equipe', 'Person belongs to staff'), sim, 'ok') + linha(T('Comanda da mesa 12', 'Tab for table 12'), T('aberta e travada', 'open and locked'), 'ok') + linha(T('Envio repetido', 'Repeated submission'), T('não', 'no')) + linha('Nigiri de vieira maçaricada', din(46)) + linha('Combinado para dois', din(142))],
    [T('Caixa', 'Register'), T('pagamento da comanda', 'tab payment'),
      linha(T('Total dos itens', 'Item total'), din(188)) + linha(T('Débito', 'Debit card'), din(100)) + linha(T('Dinheiro', 'Cash'), din(88)) + linha(T('Saldo', 'Balance'), din(0), 'ok') + linha(T('Comanda', 'Tab'), T('fechada', 'closed'), 'de')],
    [T('Fidelidade', 'Loyalty'), T('gatilho no Postgres', 'Postgres trigger'),
      linha(T('Cliente vinculado', 'Linked customer'), sim, 'ok') + linha(T('Programa ativo', 'Programme active'), sim, 'ok') + linha(T('Consumo mínimo atingido', 'Minimum spend reached'), sim, 'ok') + linha(T('Créditos desta comanda no extrato', 'Ledger credits for this tab'), '1', 'de')],
  ]
  el.innerHTML = placas.map(([n, s, c]) => `<div class="placa"><header>${n}<span>${s}</span></header>${c}</div>`).join('')
  const ps = todos(el, '.placa')
  return (f) => ps.forEach((p, i) => {
    const d = i - f
    // à frente da câmera a placa sai por baixo; atrás, espera em fila com o título à vista
    p.style.transform = d >= 0 ? `translate3d(0, ${-d * (celular() ? 2.1 : 4.6)}em, ${-d * 130}px)` : `translate3d(0, ${-d * 34}%, ${-d * 260}px)`
    p.style.opacity = String(d >= 0 ? 1 : clamp(1 + d * 1.5))
    p.style.filter = d > 0 ? `brightness(${1 - Math.min(d, 4) * .14})` : ''
    p.style.zIndex = String(10 - i)
    p.style.visibility = d <= -.7 ? 'hidden' : 'visible'
  })
}
