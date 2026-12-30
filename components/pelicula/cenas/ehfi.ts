import { liga, todos, um, type Cena } from "./base"

/* EHFI: caminho de decisão com três casos */
export const ehfi: Cena = (el, i18n) => {
  const { T, ilustra } = i18n
  el.className = 'cena eh'
  const Q = [T('A conta é de aluno?', 'Is this a student account?'), T('A atividade está aberta?', 'Is the activity open?'), T('Foi publicada por outra pessoa?', 'Was it published by someone else?'), T('O perfil do profissional é público?', 'Is the professional’s profile public?'), T('É a primeira reserva nesta atividade?', 'Is it the first booking for this activity?'), T('O horário está livre?', 'Is the time slot free?'), T('Ainda há vaga?', 'Is there a place left?')]
  const casos: { n: string; para: number; d: Record<number, string>; fim: string; c: string }[] = [
    { n: T('Com vaga', 'Place available'), para: 7, d: { 5: '18:00–19:00', 6: '11 / 12' }, fim: T('Reserva gravada', 'Booking saved'), c: 'ok' },
    { n: T('Horário em conflito', 'Time conflict'), para: 5, d: { 5: T('18:00–19:00 e 18:30–19:30', '18:00–19:00 and 18:30–19:30') }, fim: T('Recusada: já existe uma reserva nesse horário', 'Refused: there is already a booking at that time'), c: 'no' },
    { n: T('Turma cheia', 'Class full'), para: 6, d: { 5: '18:00–19:00', 6: '12 / 12' }, fim: `<code>activity_full</code> · ${T('as vagas desta atividade acabaram', 'no places left in this activity')}`, c: 'no' },
  ]
  el.innerHTML = `<div class="casos">${casos.map((c, i) => `<button data-c="${i}">${c.n}</button>`).join('')}</div>
    <div class="fluxo"><div class="cheio"></div>${Q.map((q, i) => `<div class="per" style="--n:${i}"><span>${q}</span><em></em></div>`).join('')}</div><div class="pain fim"></div>
    <div class="tela2 apaga"><div class="pain"><strong>${T('Navegador', 'Browser')}</strong><p class="mu">${T('Código aleatório, em cookie', 'Random code, in a cookie')}</p><p><code>q3V9…</code></p></div><div class="pain"><strong>${T('Banco', 'Database')}</strong><p class="mu">${T('Hash SHA-256 do código', 'SHA-256 hash of the code')}</p><p><code>8e41…</code></p></div>
      <p class="mu" style="grid-column:1/-1">${T('Do código é possível calcular o hash. Do hash não é possível voltar ao código.', 'The hash can be calculated from the code. The code cannot be recovered from the hash.')} ${ilustra}.</p></div>`
  const per = todos(el, '.per'), cheio = um(el, '.cheio'), fim = um(el, '.fim'), bts = todos<HTMLButtonElement>(el, 'button'), t2 = um(el, '.tela2')
  let passo = -1
  function mostrar(i: number) {
    const c = casos[i]
    bts.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)))
    per.forEach((p, j) => {
      p.className = 'per ' + (j < c.para ? 's' : j === c.para ? 'x' : 'f')
      um(p, 'em').textContent = j > c.para ? '' : c.d[j] || (j < c.para ? T('sim', 'yes') : T('não', 'no'))
    })
    cheio.style.transform = `scaleY(${c.para >= 6 ? 1 : (c.para + .1) / 6})`
    fim.innerHTML = `<span class="${c.c}">${c.fim}</span>`
  }
  bts.forEach((b, i) => (b.onclick = () => mostrar(i)))
  return (f) => {
    const n = Math.round(f)
    if (n === passo) return
    passo = n
    if (n < 4) mostrar([0, 0, 1, 2][n])
    liga(t2, n === 4); el.classList.toggle('cadastro', n === 4); t2.style.pointerEvents = n === 4 ? '' : 'none'; bts.forEach((b) => (b.disabled = n === 4))
  }
}
