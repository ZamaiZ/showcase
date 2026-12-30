import { liga, seg, um, type Cena } from "./base"

/* Ozma: relevo, mapa e pintura, com os arquivos reais */
const MUSCULOS = [
  ['Latíssimo do dorso', 'Latissimus dorsi'], ['Redondo maior', 'Teres major'], ['Trapézio superior', 'Upper trapezius'], ['Trapézio médio', 'Middle trapezius'], ['Trapézio inferior', 'Lower trapezius'],
  ['Romboide maior', 'Rhomboid major'], ['Romboide menor', 'Rhomboid minor'], ['Eretores da espinha', 'Spinal erectors'], ['Deltoide anterior', 'Anterior deltoid'], ['Deltoide lateral', 'Lateral deltoid'], ['Deltoide posterior', 'Posterior deltoid'],
  ['Manguito rotador', 'Rotator cuff'], ['Peitoral clavicular', 'Clavicular pectoral'], ['Peitoral esternal', 'Sternal pectoral'], ['Peitoral abdominal', 'Abdominal pectoral'], ['Peitoral menor', 'Pectoralis minor'], ['Serrátil anterior', 'Serratus anterior'],
  ['Bíceps, cabeça longa', 'Biceps, long head'], ['Bíceps, cabeça curta', 'Biceps, short head'], ['Braquial', 'Brachialis'], ['Tríceps, cabeça longa', 'Triceps, long head'], ['Tríceps, cabeça lateral', 'Triceps, lateral head'], ['Tríceps, cabeça medial', 'Triceps, medial head'],
  ['Ancôneo', 'Anconeus'], ['Braquiorradial', 'Brachioradialis'], ['Flexores do punho e dedos', 'Wrist and finger flexors'], ['Extensores do punho e dedos', 'Wrist and finger extensors'], ['Pronadores e supinadores', 'Pronators and supinators'],
  ['Reto abdominal', 'Rectus abdominis'], ['Oblíquos', 'Obliques'], ['Transverso do abdômen', 'Transversus abdominis'], ['Quadríceps', 'Quadriceps'], ['Posteriores da coxa', 'Hamstrings'], ['Glúteo máximo', 'Gluteus maximus'], ['Glúteo médio', 'Gluteus medius'], ['Glúteo mínimo', 'Gluteus minimus'],
  ['Adutores', 'Adductors'], ['Panturrilhas', 'Calves'], ['Tibial anterior', 'Tibialis anterior'], ['Flexores do quadril', 'Hip flexors'], ['Quadrado lombar', 'Quadratus lumborum'], ['Cervical', 'Neck muscles'],
]
const NIVEL: Record<number, number> = { 9: 2, 10: 1, 13: 3, 14: 3, 15: 2, 18: 2, 19: 2, 20: 1, 32: 2, 29: 1 }
const CORPO = { w: 450, h: 1065 }
type RGB = number[]
type Corpo = { M: Uint8ClampedArray; relevo: HTMLCanvasElement; mapa: HTMLCanvasElement; cor: HTMLCanvasElement; um: (n: number) => HTMLCanvasElement }
let corpoPronto: Promise<Corpo> | undefined
function carregarCorpo() {
  corpoPronto ||= Promise.all(['front-sup-look.webp', 'front-sup-map.png'].map((n) => new Promise<HTMLImageElement>((ok, ruim) => {
    const i = new Image(); i.onload = () => ok(i); i.onerror = ruim; i.src = '/pelicula/' + n
  }))).then(([look, map]) => {
    const { w, h } = CORPO
    const tela = () => Object.assign(document.createElement('canvas'), { width: w, height: h })
    const ler = (im: HTMLImageElement, liso: boolean) => { const c = tela().getContext('2d', { willReadFrequently: true })!; c.imageSmoothingEnabled = liso; c.drawImage(im, 0, 0, w, h); return c.getImageData(0, 0, w, h).data }
    const L = ler(look, true), M = ler(map, false)
    const matiz = (n: number) => { const a = (n * 137.5) % 360 * Math.PI / 180; return [150 + 62 * Math.cos(a), 150 + 52 * Math.cos(a - 2.1), 150 + 62 * Math.cos(a + 2.1)] }
    const niveis = [[168, 146, 136], [198, 158, 128], [209, 137, 101], [204, 108, 82]]
    const pintar = (cor: (m: number, g: number) => RGB, relevo: boolean) => {
      const c = tela(), x = c.getContext('2d')!, d = x.createImageData(w, h)
      for (let o = 0; o < d.data.length; o += 4) {
        if (!L[o + 3]) continue
        const m = M[o + 1] ? 0 : M[o], k = relevo ? .3 + .82 * L[o] / 255 : 1
        const rgb = cor(m, M[o + 1])
        for (let i = 0; i < 3; i++) d.data[o + i] = rgb[i] * k
        d.data[o + 3] = L[o + 3]
      }
      x.putImageData(d, 0, 0)
      return c
    }
    return {
      M,
      relevo: pintar(() => [226, 224, 220], true),
      mapa: pintar((m, g) => (g ? (g > 200 ? [84, 92, 88] : [60, 67, 64]) : m ? matiz(m) : [60, 67, 64]), false),
      cor: pintar((m, g) => (g ? [222, 212, 194] : niveis[NIVEL[m] || 0]), true),
      um: (n: number) => pintar((m, g) => (g ? [190, 184, 172] : m === n ? [156, 199, 174] : [140, 128, 122]), true),
    }
  })
  return corpoPronto
}
export const ozma: Cena = (el, i18n) => {
  const { T, lang } = i18n
  el.className = 'cena oz'
  const { w, h } = CORPO
  el.innerHTML = `<canvas width="${w}" height="${h}" role="img" aria-label="${T('Figura do corpo; toque em um músculo', 'Body figure; tap a muscle')}"></canvas>
    <div class="ficha"></div>
    <div class="pesos apaga"><i style="width:100%;height:100%"></i><i style="width:${Math.sqrt(2.5 / 82) * 100}%;height:${Math.sqrt(2.5 / 82) * 100}%"></i>
      <p style="left:6%;top:6%">${T('Atlas original', 'Original atlas')}<br><b style="font-size:1.7em;font-weight:500">82 MB</b></p>
      <p style="left:22%;bottom:2%"><b class="de" style="font-weight:500">${T('2,5', '2.5')} MB</b> ${T('no aplicativo', 'in the app')}</p></div>`
  const tela = um<HTMLCanvasElement>(el, 'canvas'), x = tela.getContext('2d')!, ficha = um(el, '.ficha'), pesos = um(el, '.pesos')
  let C: Corpo | null = null, f = 0, escolhido = 14, unico: HTMLCanvasElement | null = null, ultima = ''
  const textos = [
    `<p class="mu">${T('Arquivo 1', 'File 1')}</p><p class="grande">${T('Relevo', 'Shading')}</p><p class="mu">${T('Cada ponto vai do escuro ao claro.', 'Each point ranges from dark to light.')}</p>`,
    `<p class="mu">${T('Arquivo 2', 'File 2')}</p><p class="grande">${T('Mapa de músculos', 'Muscle map')}</p><p class="mu">${T('Uma cor aqui equivale a um número no arquivo.', 'One colour here stands for one number in the file.')}</p>`,
    `<p class="mu">${T('Resultado', 'Result')}</p><p class="grande">${T('Relevo × cor', 'Shading × colour')}</p><p class="mu">${T('Tons mais fortes: mais séries concluídas.', 'Stronger tones: more completed sets.')}</p>`,
  ]
  function pintar() {
    if (!C) return
    x.clearRect(0, 0, w, h)
    const passar = (de: HTMLCanvasElement, para: HTMLCanvasElement, k: number) => {
      const y = Math.round(k * h)
      if (y < h) x.drawImage(de, 0, y, w, h - y, 0, y, w, h - y)
      if (y > 0) x.drawImage(para, 0, 0, w, y, 0, 0, w, y)
      if (y > 0 && y < h) { x.fillStyle = '#9cc7ae'; x.fillRect(0, y - 1, w, 2) }
    }
    if (f <= 1) passar(C.relevo, C.mapa, f)
    else if (f <= 2) passar(C.mapa, C.cor, f - 1)
    else if (f <= 3) { x.drawImage(C.cor, 0, 0); x.globalAlpha = f - 2; x.drawImage((unico ||= C.um(escolhido)), 0, 0); x.globalAlpha = 1 }
    else x.drawImage((unico ||= C.um(escolhido)), 0, 0)
    const passo = Math.round(f)
    const novo = passo < 3 ? textos[passo] : passo === 3
      ? `<p class="mu">${T('Número no mapa', 'Number in the map')}: <b class="de">${escolhido}</b></p><p class="grande">${MUSCULOS[escolhido - 1][lang]}</p><p class="mu">${T('Toque em outro músculo.', 'Tap another muscle.')}</p>` : ''
    if (novo !== ultima) ficha.innerHTML = ultima = novo
    liga(pesos, f > 3.5)
  }
  tela.onclick = (e) => {
    if (!C) return
    const r = tela.getBoundingClientRect(), cx = Math.round((e.clientX - r.left) / r.width * w), cy = Math.round((e.clientY - r.top) / r.height * h)
    let perto = 1e9, achou = 0
    for (let y = -14; y <= 14; y++) for (let k = -14; k <= 14; k++) {
      const px = cx + k, py = cy + y, d = k * k + y * y
      if (px < 0 || py < 0 || px >= w || py >= h || d >= perto) continue
      const o = (py * w + px) * 4
      if (C.M[o] && !C.M[o + 1]) { achou = C.M[o]; perto = d }
    }
    if (achou && MUSCULOS[achou - 1]) { escolhido = achou; unico = null; if (f > 2.5) pintar() }
  }
  carregarCorpo().then((c) => { C = c; pintar() }).catch(() => { ficha.textContent = T('A figura não carregou.', 'The figure did not load.') })
  return (v) => { f = v; tela.style.transform = `translateX(${8 * (1 - seg(f, 3, 4))}%)`; pintar() }
}
