import { liga, todos, type Cena } from "./base"

/* Pet Shop: a nota e os registros que ela cria */
export const petshop: Cena = (el, i18n) => {
  const { T, din, linha, ilustra, lang } = i18n
  el.className = 'cena ps'
  const kg = (v: string) => (lang ? v : v.replace('.', ',')) + ' kg'
  const reg = (n: string, c: string) => `<div class="pain reg"><strong>${n}</strong>${c}</div>`
  el.innerHTML = `<div class="nota"><p style="font-weight:600;font-size:1.1em;margin-bottom:.4em">${T('Venda', 'Sale')}</p>
      ${linha(`${T('Ração a granel', 'Loose pet food')}<br>${kg('3.0')} × ${din(18)}`, din(54))}${linha(T('Banho agendado', 'Scheduled bath'), din(70))}
      <div class="lin tot"><span>Total</span><span>${din(124)}</span></div>${linha('Pix', din(60))}${linha(T('Dinheiro', 'Cash'), din(40))}${linha(T('A receber', 'Receivable'), din(24))}</div>
    <div class="livro">
      ${reg(T('Venda e itens', 'Sale and items'), linha(T('2 itens, mesma transação', '2 items, same transaction'), din(124)))}
      ${reg(T('Estoque', 'Stock'), linha(T('Lote que vence em 15/01', 'Batch expiring 15 Jan'), '− ' + kg('1.2')) + linha(T('Lote que vence em 20/03', 'Batch expiring 20 Mar'), '− ' + kg('1.8')))}
      ${reg(T('Agenda', 'Schedule'), linha(T('Banho', 'Bath'), T('pronto → entregue', 'ready → delivered')))}
      ${reg(T('Pagamentos e caixa', 'Payments and register'), linha('Pix', din(60)) + linha(T('Dinheiro: recebido 50, troco 10', 'Cash: received 50, change 10'), din(40)) + linha(T('Conta a receber', 'Receivable'), din(24)))}
      ${reg(T('Chave da venda', 'Sale key'), linha(T('Mesmo conteúdo', 'Same content'), T('devolve a venda', 'returns the sale'), 'ok') + linha(T('Conteúdo diferente', 'Different content'), T('recusa', 'refuses'), 'no'))}
      <p class="mu">${ilustra}</p></div>`
  const regs = todos(el, '.reg'), ls = todos(el, '.nota .lin')
  const foco = [[], [0], [1], [3, 4, 5], [2]]
  return (f) => {
    const n = Math.round(f)
    regs.forEach((r, i) => { liga(r, i <= n); r.classList.toggle('foco', i === n) })
    ls.forEach((l, i) => l.classList.toggle('foco', foco[n].includes(i)))
  }
}
