import { celular, clamp, liga, mix, seg, todos, um, type Cena } from "./base"

/* Casamento: diagrama de sequência */
export const casamento: Cena = (el, i18n) => {
  const { T } = i18n
  el.className = 'cena cs'
  const X = [12.5, 37.5, 62.5, 87.5]
  // [passo, de, para, texto, tom] ou [passo, onde, null, texto]
  const R: [number, number, number | null, string, string?][] = [
    [0, 0, 2, T('reservar cafeteira', 'reserve coffee maker')], [0, 1, 2, T('reservar cafeteira', 'reserve coffee maker')],
    [1, 2, null, T('campos válidos,<br>campo escondido vazio,<br>até 5 por hora', 'valid fields,<br>hidden field empty,<br>up to 5 per hour')],
    [2, 2, 3, T('pedido de Ana', 'Ana’s request')], [2, 2, 3, T('pedido de Bruno', 'Bruno’s request')],
    [2, 3, null, T('disponível<br>passa a reservado', 'available<br>becomes reserved')],
    [2, 3, 0, T('Ana: reserva confirmada', 'Ana: booking confirmed'), 'ok'], [2, 3, 1, T('Bruno: item já escolhido', 'Bruno: item already taken'), 'no'],
    [3, 0, 3, T('reenvio de Ana, com a mesma chave', 'Ana’s resend, same key')], [3, 3, 0, T('mesmo resultado, sem nova reserva', 'same result, no new booking'), 'ok'],
    [4, 3, 0, T('todos recebem: presente e nova situação', 'everyone gets: gift and new status'), 'ac'],
  ]
  const alt = celular() ? 3.7 : 4.1
  let y = 2.6
  const linhas = R.map(([p, a, b, txt, tom]) => {
        const top = y
    y += b === null ? 6.6 : alt
    if (b === null) return { p, top: top + 1.6, html: `<div class="caixa apaga" style="left:clamp(6.2em, ${X[a]}%, 100% - 6.2em);top:${top - 1.4}em">${txt}</div>` }
    const e = Math.min(X[a], X[b]), ida = a < b
    return { p, top, html: `<div class="msg ${ida ? 'ida' : 'volta'}" style="left:${e}%;width:${Math.abs(X[a] - X[b])}%;top:${top}em;--o:${ida ? 'left' : 'right'};--c:var(--${tom || 'ink'})"><b>${txt}</b><i></i></div>` }
  })
  el.innerHTML = `<div class="cab"><span>Ana</span><span>Bruno</span><span>API</span><span>${T('Banco', 'Database')}</span></div>
    <div class="janela"><div class="corpo" style="height:${y + 1}em">${X.map((v) => `<div class="fio" style="left:${v}%"></div>`).join('')}${linhas.map((l) => l.html).join('')}</div></div>`
  const corpo = um(el, '.corpo'), jan = um(el, '.janela'), its = todos(corpo, '.msg,.caixa')
  const conta: Record<number, number> = {}
  const ordem = R.map(([p]) => (conta[p] = (conta[p] ?? -1) + 1))
  return (f) => {
    const em = parseFloat(getComputedStyle(el).fontSize)
    its.forEach((it, i) => {
      const p = R[i][0], n = ordem[i], tot = conta[p] + 1
      const ini = p ? p - .55 + (n / tot) * .4 : -1
      const k = seg(f, ini, ini + .5 / tot + .02)
      const vivo = Math.round(f) === p ? 1 : .45
      if (it.classList.contains('caixa')) { liga(it, k > .5); it.style.opacity = String(k * vivo) } else { um(it, 'i').style.transform = `scaleX(${k})`; um(it, 'b').style.opacity = String(k); it.style.opacity = String(vivo) }
    })
    // o quadro acompanha o trecho em discussão
    const centro = (p: number) => { const v = linhas.filter((l) => l.p === p).map((l) => l.top); return (v[0] + v.at(-1)!) / 2 }
    const a = Math.floor(f), alvo = mix(centro(a), centro(Math.min(4, a + 1)), f - a) * em
    const sobra = Math.max(0, corpo.offsetHeight - jan.clientHeight)
    corpo.style.transform = `translateY(${-clamp(alvo - jan.clientHeight / 2, 0, sobra)}px)`
  }
}
