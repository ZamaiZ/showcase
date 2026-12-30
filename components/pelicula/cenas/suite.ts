import { liga, seg, todos, um, type Cena } from "./base"

/* Suite: malha de pontos sobre o mapa */
export const suite: Cena = (el, i18n) => {
  const { T, linha, ilustra } = i18n
  el.className = 'cena st'
  // posições de exemplo: melhores perto do endereço; '-' ausente, '!' falha que depois vira 14
  const P = [12, 9, 8, 11, '-', 7, 4, 3, 6, 10, 5, 2, 1, 3, 9, 8, 3, 2, 5, '!', '-', 9, 6, 8, 13]
  const cor = (v: string | number) => (+v <= 3 ? '#a9c79a' : +v <= 7 ? '#d6c78c' : '#d9a585')
  el.innerHTML = `<div class="mapa"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><circle cx="50" cy="41" r="38" fill="none" stroke="var(--ac)" stroke-width=".35" stroke-dasharray="1.4 1.4" class="raio"/></svg>
      ${P.map(() => '<div class="pt"></div>').join('')}</div>
    <div class="aviso apaga"></div>
    <div class="cinco apaga">${[T('Perfil no Google', 'Google profile'), 'Site', T('Presença digital', 'Digital presence'), T('Visibilidade na busca', 'Search visibility'), T('Presença em IA', 'AI presence')].map((v) => linha(v === 'Site' ? T('Site', 'Website') : v, T('concluída', 'complete'), 'ok')).join('')}${linha(T('Diagnóstico', 'Diagnosis'), T('liberado', 'available'), 'de')}</div>`
  const mapa = um(el, '.mapa'), pts = todos(el, '.pt'), aviso = um(el, '.aviso'), cinco = um(el, '.cinco'), raio = um(el, '.raio')
  const ordem = P.map((_, i) => i).sort((a, b) => ((a * 7) % 25) - ((b * 7) % 25))
  let antes = ''
  return (f) => {
    const n = Math.round(f)
    const lidos = Math.round(seg(f, .3, 1) * 25)
    pts.forEach((p, i) => {
      const l = Math.floor(i / 5), c = i % 5, v = P[i], visto = ordem.indexOf(i) < lidos
      p.style.left = 50 + (c - 2) * 18 + '%'; p.style.top = 41 + (l - 2) * 16.5 + '%'
      const cura = v === '!' && f > 2.5
      const x = cura ? 14 : v
      p.className = 'pt' + (!visto ? '' : x === '!' ? ' falha' : x === '-' ? ' aus' : ' lido')
      p.style.setProperty('--c', cor(x))
      p.textContent = visto ? (x === '-' ? '–' : String(x)) : ''
      p.style.opacity = String(n === 2 && v !== '-' && v !== '!' ? .3 : 1)
    })
    raio.style.opacity = String(1 - seg(f, .4, .9))
    const k = seg(f, 3.5, 4)
    mapa.style.transform = `translate(-50%, -50%) translate(${-28 * k}%, 0) scale(${1 - .5 * k})`
    const txt = n === 0 ? `5 × 5 ${T('pontos, raio de 5 km', 'points, 5 km radius')}` : n === 1 ? `${lidos} ${T('de 25 pontos consultados', 'of 25 points queried')}` : n === 2 ? `<span class="mu">–</span> ${T('consulta feita, empresa ausente', 'query done, business absent')}<br><span class="no">!</span> ${T('sem resposta, será tentado mais uma vez', 'no response, will be tried once more')}` : `${T('25 pontos salvos no banco', '25 points saved in the database')}`
    const html = txt + (n < 2 || n === 3 ? `<div class="barra"><i style="transform:scaleX(${n === 0 ? 0 : lidos / 25})"></i></div>` : '') + (n === 0 ? '' : `<p class="mu" style="margin-top:.35em">${ilustra}</p>`)
    if (html !== antes) aviso.innerHTML = antes = html
    liga(aviso, n < 4); liga(cinco, f > 3.6)
  }
}
