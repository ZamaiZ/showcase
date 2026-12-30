"use client"

// Palco fixo atrás das seções. O React só diz o que mostrar; o desenho corre fora dele.
import { useEffect, useRef } from "react"

import { useStage, type StageMode } from "@/components/portfolio/stage-context"
import { projects, type ProjectId } from "@/lib/portfolio-data"
import { flatFrame, isSmall, stageBox } from "@/lib/stage/geometry"
import { INTRO_KEY, shouldPlayIntro } from "@/lib/stage/intro"
import { chooseMode } from "@/lib/stage/mode"
import { brandWord } from "@/lib/site"

import { createSandEngine, type Piece, type SandEngine, type Texture } from "./sand-engine"
import { composeScreen, drawWord, loadImage } from "./textures"

const SETTLE = 140 // espera a rolagem parar antes de formar o próximo projeto

function createPlayer(root: HTMLDivElement, canvas: HTMLCanvasElement, setMode: (mode: StageMode) => void) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
  const textures = new Map<string, Promise<Texture>>()
  let engine: SandEngine | null = null
  let lost = false
  let from: Piece[] = []
  let to: Piece[] = []
  let keys: string[] = [] // texturas em cena: a de saída e a de chegada
  let start = 0
  let duration = 1
  let frame = 0
  let onScreen = true
  let ticket = 0
  let timer = 0
  let current: ProjectId | null = null
  let pile = false // os grãos saem de uma duna no rodapé
  let grains = false // a chegada fica em grãos (a palavra), sem imagem nítida
  let opening: "word" | "screen" | null = null // fase da abertura
  let openingTarget: { id: ProjectId; index: number } | null = null
  let swipe = 0

  function loop(now: number) {
    frame = 0
    if (!engine || lost || document.hidden || !onScreen) return
    const progress = Math.min(1, (now - start) / duration)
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

  function go(next: Piece[], milliseconds: number, look: { pile?: boolean; grains?: boolean } = {}) {
    from = to.length ? to : next
    to = next
    pile = look.pile ?? false
    grains = look.grains ?? false
    start = performance.now()
    duration = milliseconds
    root.dataset.settled = "false"
    wake()
  }

  function decide() {
    const input = { reducedMotion: reduced.matches, webgl2: !lost, height: window.innerHeight }
    if (chooseMode(input) === "sand") {
      engine ??= createSandEngine(canvas, () => {
        lost = true
        setMode("static")
      })
      input.webgl2 = engine !== null
    }
    setMode(chooseMode(input))
  }

  const flat = (texture: Texture) => () =>
    flatFrame(texture.aspect, stageBox(canvas.clientWidth, canvas.clientHeight, isSmall(window.innerWidth)))

  function load(id: ProjectId, index: number) {
    const key = `${id}:${index}`
    let texture = textures.get(key)
    if (!texture) {
      const { screen, phone } = projects.find((project) => project.id === id)!.shots[index]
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
    const keep = new Set([...keys, ...near.map((project) => `${project.id}:0`)])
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
        go([{ texture: word, frame: flat(word) }], 2100, { pile: true, grains: true })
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
      keys = [`${id}:${index}`]
      go([{ texture, frame: flat(texture) }], milliseconds)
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

  function show(id: ProjectId, index: number) {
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
    window.clearTimeout(timer)
    timer = window.setTimeout(
      async () => {
        const section = document.getElementById(id)!
        const key = `${id}:${index}`
        try {
          const texture = await load(id, index)
          if (mine !== ticket) return
          section.removeAttribute("data-failed")
          keys = [keys.at(-1) ?? key, key]
          go([{ texture, frame: flat(texture) }], first ? 1 : same ? 1200 : 1700)
          mark(`${key}:flat`)
        } catch {
          if (mine !== ticket) return
          // sem textura: o palco fica vazio e a seção mostra a imagem comum
          section.dataset.failed = "true"
          keys = []
          go([], 1)
          mark(`${key}:failed`)
        }
        current = id
        surround(id)
      },
      first || same ? 0 : SETTLE
    )
  }

  function reset() {
    ticket++
    window.clearTimeout(timer)
    window.clearInterval(swipe)
    opening = null
    root.dataset.intro = "done"
    from = []
    to = []
    keys = []
    current = null
    delete root.dataset.shown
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

  const resize = new ResizeObserver(() => {
    engine?.resize()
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
      for (const type of skippers) window.removeEventListener(type, skip)
      window.removeEventListener("resize", decide)
      document.removeEventListener("visibilitychange", wake)
      reduced.removeEventListener("change", decide)
      engine?.dispose()
    },
  }
}

export function SandStage() {
  const { active, shot, mode, setMode } = useStage()
  const index = shot(active)
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const player = useRef<ReturnType<typeof createPlayer>>(null)

  useEffect(() => {
    player.current = createPlayer(root.current!, canvas.current!, setMode)
    return () => {
      player.current?.dispose()
      player.current = null
    }
  }, [setMode])

  useEffect(() => {
    if (mode === "sand") player.current?.show(active, index)
    else player.current?.reset()
  }, [mode, active, index])

  return (
    <div
      ref={root}
      className="stage"
      data-stage=""
      style={{ "--accent": projects.find((project) => project.id === active)!.accent } as React.CSSProperties}
    >
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  )
}
