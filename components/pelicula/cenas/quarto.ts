import { liga, seg, todos, um, type Cena } from "./base"

/* Quarto 3D: planta com as medidas do código */
export const quarto: Cena = (el, i18n) => {
  const { T, ilustra } = i18n
  el.className = 'cena qt'
  // centro (m), área no piso (m) e giro, como em registry.ts
  const M = [
    { n: T('Guarda-roupa', 'Wardrobe'), x: .275, z: 1.9, w: 2, d: .55, r: Math.PI / 2 },
    { n: T('Cama', 'Bed'), x: 1.85, z: .98, w: 1.38, d: 1.88, r: 0 },
    { n: T('Escrivaninha', 'Desk'), x: 3.15, z: 2.55, w: 1.9, d: .7, r: Math.PI * 1.5 },
    { n: '', x: 3.2, z: 1.3, w: .42, d: .34, r: Math.PI * 1.5 },
  ]
  const cad = { x: .95, z: 3, w: .55, d: .55, r: Math.PI / 6 }
  const alvo = { ...cad, x: 1.75, z: 1.45 }
  const fim = { ...cad, x: 1.75 }
  const ret = (m: { x: number; z: number; w: number; d: number; r: number }, c: string, extra = '') => `<rect class="${c}" ${extra} x="${-m.w * 50}" y="${-m.d * 50}" width="${m.w * 100}" height="${m.d * 100}" rx="2" transform="translate(${m.x * 100} ${m.z * 100}) rotate(${-m.r * 180 / Math.PI})"/>`
  el.innerHTML = `<svg viewBox="-48 -44 440 446" aria-hidden="true">
    <g class="planta">
      <path class="par" pathLength="1" d="M139 360 H0 V0 H350 V130 M350 250 V360 H211"/>
      <g class="cotas"><path class="cota" d="M0 -22 H350 M0 -28 V-16 M350 -28 V-16 M-24 0 V360 M-30 0 H-18 M-30 360 H-18"/>
        <text x="175" y="-28" text-anchor="middle">3,5 m</text><text transform="translate(-30 180) rotate(-90)" text-anchor="middle">3,6 m</text>
        <text x="175" y="382" text-anchor="middle">${T('porta', 'door')} 0,72 m</text><text transform="translate(364 190) rotate(90)" text-anchor="middle">${T('janela', 'window')} 1,2 m</text></g>
      <g class="moveis">${M.map((m) => `<g>${ret(m, 'mov')}${m.n ? `<text text-anchor="middle" transform="translate(${m.x * 100} ${m.z * 100 + 4}) ${m.r ? 'rotate(-90)' : ''}">${m.n}</text>` : ''}</g>`).join('')}
        <g>${ret(cad, 'mov')}<text text-anchor="middle" x="95" y="304">${T('Cadeira', 'Chair')}</text></g></g>
      <g class="colide">${ret(alvo, 'mov', 'style="fill:none;stroke:var(--no);stroke-dasharray:5 4"')}
        <text x="${alvo.x * 100}" y="${alvo.z * 100 + 4}" text-anchor="middle" style="fill:var(--no)">${T('ocupado', 'taken')}</text>
        <path d="M95 300 H175" stroke="var(--ok)" stroke-width="1.5" stroke-dasharray="4 4"/>${ret(fim, 'mov', 'style="stroke:var(--ok)"')}
        <text x="175" y="304" text-anchor="middle" style="fill:var(--ok)">${T('livre', 'free')}</text></g>
    </g>
    <g class="graf"></g></svg>
    <div class="foto apaga"><div><img src="/cases/web/quarto/porta.webp" alt=""><img src="/cases/web/quarto/cinema.webp" alt=""></div>
      <p class="mu">${T('Capturas do projeto: vista da porta e cena Cinema.', 'Project captures: view from the door and Cinema scene.')}</p></div>`
  const par = um(el, '.par'), cotas = um(el, '.cotas'), mov = todos(el, '.moveis > g')
  const col = um(el, '.colide'), planta = um(el, '.planta'), foto = um(el, '.foto'), graf = um(el, '.graf')

  // tempo por quadro: exemplo do comportamento descrito em frameGate.ts
  const X0 = -20, L = 380, base = 330, ms = (v: number) => v * 5.2
  let b = ''
  const barra = (x: number, v: number, c: string) => { b += `<rect class="q" x="${x}" y="${base - ms(v)}" width="4" height="${ms(v)}" fill="${c}"/>` }
  for (let i = 0; i < 3; i++) barra(X0 + 6 + i * 32, 9, 'var(--mu)')
  const res = [100, 100, 100, 88, 88, 88, 78, 78, 78, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70]
  res.forEach((r, i) => { const v = 26 * (r / 100) ** 1.35 + (i % 3) * .5; barra(X0 + 100 + i * 8, v, v > 18 ? 'var(--no)' : 'var(--ac)') })
  for (let i = 0; i < 3; i++) barra(X0 + 290 + i * 32, 9, 'var(--mu)')
  const yr = (r: number) => 118 - (r - 70) * 1.7
  let d = `M${X0} ${yr(100)}`
  res.forEach((r, i) => { d += ` L${X0 + 100 + i * 8} ${yr(r)} h8` })
  d += ` L${X0 + 284} ${yr(100)} H${X0 + L}`
  graf.innerHTML = `<text x="${X0}" y="44">${T('Resolução', 'Resolution')}</text><path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2" pathLength="1" stroke-dasharray="1" class="res"/>
    <text x="${X0 + 190}" y="${yr(70) + 20}" text-anchor="middle">70%</text><text x="${X0}" y="${yr(100) + 22}">100%</text>
    <text x="${X0}" y="168">${T('Tempo de cada quadro', 'Time per frame')}</text>${b}
    <path d="M${X0} ${base - ms(18)} H${X0 + L}" stroke="var(--ink)" stroke-dasharray="3 4"/><text x="${X0 + L}" y="${base - ms(18) - 7}" text-anchor="end">18 ms</text>
    <text x="${X0 + 40}" y="354" text-anchor="middle">${T('parado', 'still')}</text><text x="${X0 + 190}" y="354" text-anchor="middle">${T('em movimento', 'moving')}</text><text x="${X0 + 326}" y="354" text-anchor="middle">${T('parado', 'still')}</text>
    <text x="${X0}" y="386">${ilustra}</text>`
  const qs = todos(graf, '.q'), resl = um(graf, '.res')
  let entrada = 0
  return (f, direto) => {
    // o contorno se desenha uma vez, na primeira visita
    if (!entrada) { entrada = 1; par.style.transition = direto ? '' : 'stroke-dashoffset 2.4s ease'; par.style.strokeDashoffset = String(1); par.getBoundingClientRect(); par.style.strokeDashoffset = String(0) }
    cotas.style.opacity = String(1 - seg(f, .5, 1))
    mov.forEach((g, i) => { const k = seg(f, .1 + i * .13, .5 + i * .13); g.style.opacity = String(i === 4 ? k * (1 - .55 * seg(f, 1.2, 1.7)) : k); g.style.transform = `translateY(${(1 - k) * -14}px)` })
    col.style.opacity = String(seg(f, 1.35, 1.9))
    planta.style.opacity = String(1 - seg(f, 2.1, 2.6))
    liga(foto, f > 2.45 && f < 3.4)
    graf.style.opacity = String(seg(f, 3.4, 3.8))
    qs.forEach((q, i) => (q.style.opacity = String(seg(f, 3.4 + i * .016, 3.55 + i * .016))))
    resl.style.strokeDashoffset = String(1 - seg(f, 3.4, 4))
  }
}
