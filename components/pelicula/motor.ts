import { ABERTURA, FECHO, PLANOS, PROPORCAO, type Plano } from "@/lib/pelicula/planos"
import { enquadrar, limitar, misturar, misturaNumero as mix, posicao, presenca, suave } from "@/lib/pelicula/rolagem"
import { PROJETOS, type Lingua, type ProjetoId } from "@/lib/pelicula/textos"
import { tomCss } from "@/lib/pelicula/tons"

import { CENAS } from "./cenas"
import { idioma, todos, um } from "./cenas/base"

/** De onde a câmera vem na chegada: x e y em %, giro em graus, escala inicial. */
const CAMERA: Record<ProjetoId, [number, number, number, number]> = {
  tavvi: [26, 0, -10, 0.94],
  quarto: [0, 0, 0, 0.7],
  ozma: [22, 10, -6, 0.9],
  casamento: [0, 34, 0, 0.92],
  wishlist: [30, 0, -14, 0.96],
  robo: [-26, 0, 10, 0.94],
  suite: [0, -22, 0, 1.12],
  ehfi: [-22, 12, 8, 0.9],
  petshop: [24, -8, -8, 0.92],
}
const FUNDOS: Record<string, Plano[]> = {
  ...PLANOS,
  inicio: ABERTURA,
  lista: PROJETOS.map((projeto) => PLANOS[projeto.id][0]),
  areas: [FECHO[0]],
  contato: [FECHO[1]],
}

type Quadro = { el: HTMLElement; imagem: string; desfoque: HTMLElement }
type Projeto = ReturnType<typeof prepararProjeto>

function prepararProjeto(artigo: HTMLElement, indice: number, lingua: Lingua) {
  const id = artigo.dataset.projeto as ProjetoId
  const cena = document.createElement("div")
  um(artigo, ".viz").replaceChildren(cena)
  return {
    id,
    indice,
    chegada: um(artigo, ".chegada"),
    tela: um(artigo, ".chegada__tela"),
    fotos: todos(artigo, ".chegada__tela img"),
    textos: todos(artigo, ".chegada__texto > *"),
    explica: um(artigo, ".explica"),
    passos: todos(artigo, ".passo"),
    titulos: todos(artigo, ".passo h3"),
    desenha: CENAS[id](cena, idioma(lingua)),
    // posições suavizadas; -1 indica cena fora da tela, que reaparece já pronta
    p: -1,
    f: -1,
    q: -1,
  }
}

/** Transforma a rolagem em posição de cena, câmera e fundo. Só desenha enquanto algo se move. */
export function iniciar(raiz: HTMLElement, lingua: Lingua) {
  const parado = matchMedia("(prefers-reduced-motion: reduce)")
  const estreito = matchMedia("(max-width: 860px)")
  const fim = new AbortController()
  const ouvir = { signal: fim.signal, passive: true }

  const secoes = todos(raiz, "[data-secao]").map((el, i) => {
    const nome = el.dataset.secao!
    const grupo = um(raiz, `[data-fundo="${nome}"]`)
    const quadros: Quadro[] = todos(grupo, ".fundo__quadro").map((quadro) => ({
      el: quadro,
      imagem: quadro.dataset.imagem!,
      desfoque: um(quadro, ".fundo__desfoque"),
    }))
    const projeto = el.dataset.projeto ? prepararProjeto(el, i, lingua) : null
    return { nome, el, grupo, quadros, projeto, pronta: false }
  })
  const trilha = todos(raiz, ".trilha i")
  const linhas = todos(raiz, ".lista a")
  const sombras = todos(raiz, ".fundo__sombra")
  const luz = um(raiz, ".fundo__luz")
  const barras = todos(raiz, ".fundo__barra")
  const fixos = [um(raiz, ".fundo"), um(raiz, ".topo")]
  const botao = um(raiz, "[data-menu]")
  const menu = um(raiz, ".menu")

  let pedido = 0
  let tom = ""
  let lado = -1
  let apontada = -1

  function posicionar(quadro: Quadro, plano: Omit<Plano, "imagem">, opacidade: number | null, W: number, H: number) {
    const { x, y, escala } = enquadrar(plano, PROPORCAO[quadro.imagem], W, H)
    quadro.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${escala.toFixed(4)})`
    quadro.desfoque.style.opacity = plano.b.toFixed(3)
    if (opacidade !== null) quadro.el.style.opacity = opacidade.toFixed(3)
  }

  function medir() {
    const [W, H] = [innerWidth, innerHeight]
    for (const { nome, quadros } of secoes)
      quadros.forEach((quadro, i) => {
        const razao = PROPORCAO[quadro.imagem]
        const largura = Math.max(W, H * razao)
        quadro.el.style.width = `${largura}px`
        quadro.el.style.height = `${largura / razao}px`
        if (!(nome in PLANOS)) posicionar(quadro, FUNDOS[nome][i], null, W, H)
      })
  }

  function quadro(direto: boolean) {
    pedido = 0
    const [W, H] = [innerWidth, innerHeight]
    const movel = estreito.matches
    const salta = direto || parado.matches
    let andando = false
    let atual: ProjetoId | "base" = "base"
    let alvoLado = 0
    let barra = 0
    let avanco = 0
    const segue = (de: number, para: number) => {
      if (de < 0 || salta || Math.abs(para - de) < 0.0008) return para
      andando = true
      return de + (para - de) * 0.13
    }

    for (const secao of secoes) {
      const r = secao.el.getBoundingClientRect()
      const peso = presenca(r.top, r.bottom, H)
      const c = secao.projeto
      const noMeio = r.top < H * 0.5 && r.bottom >= H * 0.5
      if (c) trilha[c.indice - 2].style.setProperty("--p", limitar((H * 0.5 - r.top) / r.height).toFixed(4))
      if (!secao.pronta && r.top < H * 2.5 && r.bottom > -H * 1.5) {
        secao.pronta = true
        todos<HTMLImageElement>(secao.grupo, "img").forEach((img) => (img.src = img.dataset.src!))
      }
      secao.grupo.style.opacity = peso.toFixed(3)
      secao.grupo.classList.toggle("vivo", peso > 0)
      if (noMeio) {
        avanco = limitar((H * 0.5 - r.top) / r.height)
        if (c) atual = c.id
      }

      if (!c) {
        if (secao.nome === "lista" && peso > 0) {
          const centro = linhas.map((el) => el.getBoundingClientRect()).map((l) => Math.abs(l.top + l.height / 2 - H * 0.55))
          const vivo = apontada >= 0 ? apontada : centro.indexOf(Math.min(...centro))
          secao.quadros.forEach((item, i) => item.el.classList.toggle("on", i === vivo))
        }
        continue
      }
      if (r.bottom < 0 || r.top > H) {
        c.p = c.f = c.q = -1
        continue
      }

      const rc = c.chegada.getBoundingClientRect()
      const re = c.explica.getBoundingClientRect()
      const entrou = 1 - suave(re.top, H * 0.2, H * 0.95)
      const alvoP = movel ? limitar((H - rc.top) / (H * 0.9)) : limitar((H * 0.55 - rc.top) / (rc.height - H * 0.45))
      const alvoF = posicao(c.titulos.map((el) => el.getBoundingClientRect().top), H, movel)
      const p = segue(c.p, alvoP)
      const f = segue(c.f, parado.matches ? Math.round(alvoF) : alvoF)
      const q = segue(c.q, parado.matches ? Math.round(entrou + alvoF) : entrou + alvoF)
      if (p !== c.p || direto) chegar(c, p, movel)
      if (f !== c.f || direto) c.desenha(f, salta)
      c.p = p
      c.f = f
      c.q = q

      // a câmera nunca fica imóvel: avança um pouco ao longo de todo o projeto
      const deriva = parado.matches ? 1 : 1 + 0.16 * limitar((H - r.top) / (r.height + H))
      const camadas = misturar(FUNDOS[c.id], q)
      for (const item of secao.quadros) {
        const camada = camadas.find((parte) => parte.imagem === item.imagem)
        if (camada) {
          const foco = q < 1 && !parado.matches ? Math.max(camada.b, 1 - suave(p, 0, 0.4)) : camada.b
          posicionar(item, { ...camada, z: camada.z * deriva, b: foco }, camada.opacidade, W, H)
        } else item.el.style.opacity = "0"
      }

      const vivo = Math.round(alvoF)
      c.passos.forEach((el, n) => el.classList.toggle("on", n === vivo))
      if (noMeio) {
        alvoLado = c.indice % 2
        if (!movel && !parado.matches) barra = suave(p, 0, 0.12) * (1 - suave(p, 0.2, 0.44))
      }
    }

    if (atual !== tom) {
      tom = atual
      // aplicado só ao fundo e ao topo: na página inteira, recalcularia o estilo de tudo
      for (const [nome, cor] of Object.entries(tomCss(atual))) for (const el of fixos) el.style.setProperty(nome, cor)
    }
    lado = segue(lado, alvoLado)
    sombras[0].style.opacity = (1 - lado).toFixed(3)
    sombras[1].style.opacity = lado.toFixed(3)
    luz.style.transform = `translate3d(${mix(38, -38, lado).toFixed(2)}vw, ${mix(-18, 18, avanco).toFixed(2)}vh, 0)`
    barras.forEach((el) => (el.style.transform = `scaleY(${barra.toFixed(3)})`))
    if (andando) pedir()
  }
  const pedir = () => {
    pedido ||= requestAnimationFrame(() => quadro(false))
  }

  function chegar(c: Projeto, p: number, movel: boolean) {
    const [x, y, giro, escala] = CAMERA[c.id]
    const e = parado.matches ? 1 : suave(p, 0, movel ? 1 : 0.42)
    const k = (movel ? 0.3 : 1) * (1 - e)
    c.tela.style.transform = `translate3d(${x * k}%, ${y * k}%, 0) rotateY(${giro * k}deg) scale(${mix(movel ? 1 : escala, 1, e)})`
    c.tela.style.opacity = String(parado.matches ? 1 : suave(p, 0, 0.22))
    c.fotos[1].style.opacity = String(movel ? 0 : suave(p, 0.5, 0.62))
    c.fotos[2].style.opacity = String(movel ? 0 : suave(p, 0.74, 0.86))
    c.textos.forEach((el, n) => {
      const v = movel || parado.matches ? 1 : suave(p, 0.1 + n * 0.035, 0.3 + n * 0.035)
      el.style.opacity = String(v)
      el.style.transform = `translateY(${(1 - v) * 18}px)`
    })
  }

  const abrirMenu = (sim: boolean) => {
    menu.classList.toggle("on", sim)
    botao.setAttribute("aria-expanded", String(sim))
  }
  botao.addEventListener("click", () => abrirMenu(!menu.classList.contains("on")), ouvir)
  menu.addEventListener("click", () => abrirMenu(false), ouvir)
  addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || !menu.classList.contains("on")) return
      abrirMenu(false)
      botao.focus()
    },
    ouvir
  )
  linhas.forEach((el, i) => {
    const apontar = (n: number) => () => {
      apontada = n
      pedir()
    }
    el.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && apontar(i)(), ouvir)
    el.addEventListener("focus", apontar(i), ouvir)
    el.addEventListener("pointerleave", apontar(-1), ouvir)
    el.addEventListener("blur", apontar(-1), ouvir)
  })

  const refazer = () => {
    medir()
    quadro(true)
  }
  addEventListener("scroll", pedir, ouvir)
  addEventListener("resize", refazer, ouvir)
  parado.addEventListener("change", refazer, ouvir)
  document.fonts.ready.then(() => !fim.signal.aborted && refazer())
  refazer()
  raiz.classList.add("pronta")

  return () => {
    fim.abort()
    cancelAnimationFrame(pedido)
  }
}
