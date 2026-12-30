"use client"

// Palco fixo atrás das seções. O React só diz o que mostrar; o desenho corre fora dele.
import { useEffect, useRef, useState } from "react"

import { useStage, type StageMode } from "@/components/portfolio/stage-context"
import { layersOf, projects, type Layer, type ProjectId } from "@/lib/portfolio-data"
import { flatFrame, isSmall, layerFrame, stageBox, type Frame } from "@/lib/stage/geometry"
import { INTRO_KEY, shouldPlayIntro } from "@/lib/stage/intro"
import { chooseMode } from "@/lib/stage/mode"
import { brandWord } from "@/lib/site"

import { Callouts } from "./callouts"
import { createSandEngine, type Piece, type SandEngine, type Texture } from "./sand-engine"
import { composeScreen, drawLayer, drawWord, loadImage } from "./textures"

const SETTLE = 140 // espera a rolagem parar antes de formar o próximo projeto
const CATCH_UP = 240 // o que falta de uma transição interrompida

type Held = Piece & { key: string } // a chave diz que textura não pode ser solta
type Legend = { name: string; layers: Layer[] }
const projectOf = (id: ProjectId) => projects.find((project) => project.id === id)!

function createPlayer(
  root: HTMLDivElement,
  canvas: HTMLCanvasElement,
  setMode: (mode: StageMode) => void,
  report: (legend: (Legend & { frames: Frame[] }) | null) => void
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const textures = new Map<string, Promise<Texture>>()
  let engine: SandEngine | null = null
  let lost = false
  let from: Held[] = []
  let to: Held[] = []
  let legend: Legend | null = null
  let currentInside = false
  let fonts: Promise<{ mono: string; sans: string }> | null = null
  let start = 0
  let duration = 1
  let frame = 0
  let onScreen = true
  let ticket = 0
  let timer = 0
  let current: ProjectId | null = null
  let scrolled = -Infinity // a última vez que a página andou
  let queued: { pieces: Held[]; milliseconds: number } | null = null
  let pile = false // os grãos saem de uma duna no rodapé
  let grains = false // a chegada fica em grãos (a palavra), sem imagem nítida
  let opening: "word" | "screen" | null = null // fase da abertura
  let openingTarget: { id: ProjectId; index: number } | null = null
  let swipe = 0

  function loop(now: number) {
    frame = 0
    if (!engine || lost || document.hidden || !onScreen) return
    let progress = Math.min(1, (now - start) / duration)
    if (progress >= 1 && queued) {
      go(queued.pieces, queued.milliseconds)
      progress = 0
    }
    if (progress >= 1) from = to // chegou: as camadas de saída não se desenham mais
    const moving = engine.draw(now, { from, to, progress, pile, grains })
    if (progress >= 1) {
      root.dataset.settled = "true"
      if (opening === "screen") finishOpening(!skipped)
    }
    // parado: nada a desenhar até alguém acordar o laço
    if (moving) wake()
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(loop)
  }

  function go(next: Held[], milliseconds: number, look: { pile?: boolean; grains?: boolean } = {}) {
    queued = null
    from = to.length ? to : next
    to = next
    pile = look.pile ?? false
    grains = look.grains ?? false
    start = performance.now()
    duration = milliseconds
    root.dataset.settled = "false"
    wake()
  }

  /** Muda de cena sem salto: a transição em curso termina depressa e só a última pedida vem depois. */
  function change(next: Held[], milliseconds: number) {
    const now = performance.now()
    const progress = (now - start) / duration
    if (!to.length || progress >= 1) return go(next, milliseconds)
    queued = { pieces: next, milliseconds }
    if (duration * (1 - progress) > CATCH_UP) {
      duration = CATCH_UP / (1 - progress)
      start = now - progress * duration
    }
    root.dataset.settled = "false"
    wake()
  }

  function decide() {
    // altura em svh: a barra do navegador do celular não muda o modo
    const input = { reducedMotion: reduced.matches, webgl2: !lost, height: root.clientHeight }
    if (chooseMode(input) === "sand") {
      engine ??= createSandEngine(canvas, () => {
        lost = true
        setMode("static")
      })
      input.webgl2 = engine !== null
    }
    setMode(chooseMode(input))
  }

  const stacked = () => isSmall(window.innerWidth, window.innerHeight)

  const flat = (texture: Texture) => () =>
    flatFrame(texture.aspect, stageBox(canvas.clientWidth, canvas.clientHeight, stacked()))

  const layered = (aspect: number, position: 0 | 1 | 2 | 3) => () => {
    const small = stacked()
    return layerFrame(aspect, stageBox(canvas.clientWidth, canvas.clientHeight, small), position, small)
  }

  /** Legendas nas posições atuais das camadas. */
  function announce() {
    const pieces = queued?.pieces ?? to
    report(legend && pieces.length === 4 ? { ...legend, frames: pieces.map((piece) => piece.frame()) } : null)
  }

  function layerFonts() {
    fonts ??= (async () => {
      const style = getComputedStyle(document.documentElement)
      const family = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
      const found = { mono: family("--font-mono", "monospace"), sans: family("--font-sans", "sans-serif") }
      await Promise.all([
        document.fonts.load(`500 56px ${found.mono}`),
        document.fonts.load(`600 52px ${found.sans}`),
      ]).catch(() => {})
      return found
    })()
    return fonts
  }

  /** As peças de uma cena: a tela de frente, ou desmontada em quatro camadas. */
  async function build(id: ProjectId, index: number, inside: boolean): Promise<Held[]> {
    const key = `${id}:${index}`
    const texture = await load(id, index)
    if (!inside) return [{ key, texture, frame: flat(texture) }]
    const project = projectOf(id)
    const type = await layerFonts()
    const [, ...below] = layersOf(project) // a camada de cima é a própria tela
    const layers = below.map((layer, at) => {
      const number = (at + 2) as 2 | 3 | 4
      const name = `${key}:${number}`
      const source = drawLayer({ aspect: texture.aspect, number, layer, accent: project.accent, fonts: type })
      return { key: name, texture: engine!.texture(name, source) }
    })
    return [{ key, texture }, ...layers].map((piece, at) => ({
      ...piece,
      solid: true,
      frame: layered(texture.aspect, at as 0 | 1 | 2 | 3),
    }))
  }

  function load(id: ProjectId, index: number) {
    const key = `${id}:${index}`
    let texture = textures.get(key)
    if (!texture) {
      const { screen, phone } = projectOf(id).shots[index]
      texture = Promise.all([loadImage(screen.src), phone ? loadImage(phone.src) : null]).then(
        ([image, device]) => engine!.texture(key, composeScreen(image, device))
      )
      texture.catch(() => textures.delete(key))
      textures.set(key, texture)
    }
    return texture
  }

  /** Adianta os vizinhos e solta o que ficou longe. */
  function surround(id: ProjectId) {
    const at = projects.findIndex((project) => project.id === id)
    const near = [projects[at - 1], projects[at + 1]].filter(Boolean)
    for (const project of near) load(project.id, 0).catch(() => {})
    const held = [...from, ...to, ...(queued?.pieces ?? [])].map((piece) => piece.key)
    const keep = new Set([...held, ...near.map((project) => `${project.id}:0`)])
    engine?.release((key) => keep.has(key))
    for (const key of textures.keys()) if (!keep.has(key)) textures.delete(key)
  }

  /* ---------- abertura: duna, palavra, primeira tela ---------- */

  let skipped = false

  function mark(value: string) {
    if (root.dataset.shown !== value) root.dataset.shown = value
  }

  function wantsIntro() {
    let seen = false
    try {
      seen = sessionStorage.getItem(INTRO_KEY) !== null
      sessionStorage.setItem(INTRO_KEY, "1")
    } catch {}
    // rolagem restaurada pelo navegador também conta como já ter visto
    return shouldPlayIntro({ mode: "sand", hash: location.hash, seen: seen || window.scrollY > 10 })
  }

  function openWithWord(id: ProjectId, index: number) {
    const mine = ++ticket
    opening = "word"
    openingTarget = { id, index }
    skipped = false
    root.dataset.intro = "playing"
    // o next/font dá nomes próprios às fontes; o canvas precisa do nome real já carregado
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-brand").trim()
    load(id, index).catch(() => {})
    document.fonts
      .load(`600 236px ${family}`)
      .catch(() => [])
      .then(() => {
        if (mine !== ticket || opening !== "word") return
        const word = engine!.texture("word", drawWord(brandWord, family))
        go([{ key: "word", texture: word, frame: flat(word) }], 2100, { pile: true, grains: true })
        timer = window.setTimeout(() => reveal(2100), 2900)
      })
  }

  /** Da palavra para a primeira tela. */
  async function reveal(milliseconds: number) {
    const mine = ticket
    const { id, index } = openingTarget!
    try {
      const texture = await load(id, index)
      if (mine !== ticket) return
      opening = "screen"
      go([{ key: `${id}:${index}`, texture, frame: flat(texture) }], milliseconds)
      mark(`${id}:${index}:flat`)
    } catch {
      if (mine !== ticket) return
      document.getElementById(id)!.dataset.failed = "true"
      go([], 1)
      mark(`${id}:${index}:failed`)
      finishOpening(false)
    }
  }

  function finishOpening(demo: boolean) {
    const { id } = openingTarget!
    opening = null
    root.dataset.intro = "done"
    current = id
    surround(id)
    if (demo) timer = window.setTimeout(demonstrate, 2500)
  }

  /** Roda, tecla, toque, clique ou rolagem levam direto à tela. */
  function skip() {
    if (!opening || skipped) return
    skipped = true
    window.clearTimeout(timer)
    if (opening === "word") return void reveal(600)
    // já a caminho da tela: só encurta o que falta
    const now = performance.now()
    const progress = Math.min(1, (now - start) / duration)
    duration = 600
    start = now - progress * duration
    wake()
  }

  /** Uma varrida automática, só para mostrar que a tela é areia. */
  function demonstrate() {
    let step = 0
    swipe = window.setInterval(() => {
      if (step > 34 || !to.length) return window.clearInterval(swipe)
      const { origin, axisX, axisY } = to[0].frame()
      engine!.touch(origin[0] + axisX[0] * (0.15 + step / 48), origin[1] + axisY[1] * (0.55 + Math.sin(step / 5) * 0.18), 0.9)
      wake()
      step++
    }, 24)
  }

  function show(id: ProjectId, index: number, inside: boolean) {
    window.clearInterval(swipe)
    if (!current && !opening && wantsIntro()) return openWithWord(id, index)
    if (opening) {
      // quem escolheu outra coisa não espera a abertura
      opening = null
      current = openingTarget!.id
    }
    root.dataset.intro = "done"
    const mine = ++ticket
    const same = current === id
    const first = current === null
    const turning = currentInside !== inside
    const name = `${id}:${index}:${inside ? "inside" : "flat"}`
    window.clearTimeout(timer)
    // foi e voltou antes de algo mudar: o que está em cena já serve
    if (root.dataset.shown === name) {
      legend = inside ? { name, layers: layersOf(projectOf(id)) } : null
      announce()
      return
    }
    // legendas antigas não ficam boiando sobre o que vem
    if (!same || !inside) {
      legend = null
      announce()
    }
    async function form() {
      const section = document.getElementById(id)!
      const key = `${id}:${index}`
      try {
        const pieces = await build(id, index, inside)
        if (mine !== ticket) return
        section.removeAttribute("data-failed")
        change(pieces, first ? 1 : !same ? 1700 : turning ? 1800 : 1200)
        legend = inside ? { name, layers: layersOf(projectOf(id)) } : null
        mark(name)
      } catch {
        if (mine !== ticket) return
        // sem textura: o palco fica vazio e a seção mostra a imagem comum
        section.dataset.failed = "true"
        go([], 1)
        legend = null
        mark(`${key}:failed`)
      }
      current = id
      currentInside = inside
      announce()
      surround(id)
    }

    // outro projeto só se forma depois que a rolagem para
    const later = (delay: number) => {
      timer = window.setTimeout(() => {
        const still = SETTLE - (performance.now() - scrolled)
        if (!same && still > 0) return later(still)
        void form()
      }, delay)
    }
    later(first || same ? 0 : SETTLE)
  }

  function reset() {
    ticket++
    window.clearTimeout(timer)
    window.clearInterval(swipe)
    opening = null
    root.dataset.intro = "done"
    queued = null
    from = []
    to = []
    legend = null
    current = null
    currentInside = false
    announce()
    delete root.dataset.shown
  }

  function moved() {
    scrolled = performance.now()
  }

  /** No celular a tela cobre a metade de cima: quem recebe o foco não pode ficar atrás dela. */
  function uncover(event: FocusEvent) {
    const target = event.target as HTMLElement
    if (!stacked() || region.dataset.mode !== "sand") return
    if (!target.closest(".project") || target.closest(".screen")) return
    requestAnimationFrame(() => {
      const hidden = root.clientHeight / 2 - 30 - target.getBoundingClientRect().top
      if (hidden > 0) window.scrollBy({ top: -hidden - 8, behavior: "instant" })
    })
  }

  let last: { x: number; y: number } | null = null
  function brush(event: PointerEvent) {
    if (!engine || !to.length) return
    const speed = last ? Math.hypot(event.clientX - last.x, event.clientY - last.y) : 0
    if (last && speed < 12) return
    last = { x: event.clientX, y: event.clientY }
    const box = canvas.getBoundingClientRect()
    engine.touch(event.clientX - box.left, event.clientY - box.top, Math.min(1.15, Math.max(0.3, speed / 34)))
    wake()
  }

  const region = root.parentElement!
  region.addEventListener("focusin", uncover)
  window.addEventListener("scroll", moved, { passive: true })
  const resize = new ResizeObserver(() => {
    engine?.resize()
    announce()
    wake()
  })
  resize.observe(canvas)
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (onScreen) wake()
  })
  visibility.observe(root)
  window.addEventListener("pointermove", brush, { passive: true })
  const skippers = ["wheel", "keydown", "pointerdown", "touchstart", "scroll"] as const
  for (const type of skippers) window.addEventListener(type, skip, { passive: true })
  window.addEventListener("resize", decide)
  document.addEventListener("visibilitychange", wake)
  reduced.addEventListener("change", decide)
  decide()

  return {
    show,
    reset,
    dispose() {
      reset()
      cancelAnimationFrame(frame)
      resize.disconnect()
      visibility.disconnect()
      window.removeEventListener("pointermove", brush)
      window.removeEventListener("scroll", moved)
      region.removeEventListener("focusin", uncover)
      for (const type of skippers) window.removeEventListener(type, skip)
      window.removeEventListener("resize", decide)
      document.removeEventListener("visibilitychange", wake)
      reduced.removeEventListener("change", decide)
      engine?.dispose()
    },
  }
}

export function SandStage() {
  const { active, shot, mode, setMode, inside } = useStage()
  const index = shot(active)
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ReturnType<typeof createPlayer>>(null)
  const [legend, setLegend] = useState<(Legend & { frames: Frame[] }) | null>(null)

  useEffect(() => {
    player.current = createPlayer(root.current!, canvas.current!, setMode, setLegend)
    return () => {
      player.current?.dispose()
      player.current = null
    }
  }, [setMode])

  useEffect(() => {
    if (mode === "sand") player.current?.show(active, index, inside)
    else player.current?.reset()
  }, [mode, active, index, inside])

  return (
    <div
      ref={root}
      className="stage"
      data-stage=""
      style={{ "--accent": projects.find((project) => project.id === active)!.accent } as React.CSSProperties}
    >
      <canvas ref={canvas} aria-hidden="true" />
      {legend && <Callouts key={legend.name} layers={legend.layers} frames={legend.frames} />}
    </div>
  )
}
