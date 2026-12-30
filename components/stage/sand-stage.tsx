"use client"

// Palco fixo atrás das seções. O React só diz o que mostrar; o desenho corre fora dele.
import { useEffect, useRef } from "react"

import { useStage, type StageMode } from "@/components/portfolio/stage-context"
import { projects, type ProjectId } from "@/lib/portfolio-data"
import { flatFrame, isSmall, stageBox } from "@/lib/stage/geometry"
import { chooseMode } from "@/lib/stage/mode"

import { createSandEngine, type Piece, type SandEngine, type Texture } from "./sand-engine"
import { composeScreen, loadImage } from "./textures"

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

  function loop(now: number) {
    frame = 0
    if (!engine || lost || document.hidden || !onScreen) return
    const progress = Math.min(1, (now - start) / duration)
    const moving = engine.draw(now, { from, to, progress })
    if (progress >= 1) root.dataset.settled = "true"
    // parado: nada a desenhar até alguém acordar o laço
    if (moving) wake()
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(loop)
  }

  function go(next: Piece[], milliseconds: number) {
    from = to.length ? to : next
    to = next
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

  function show(id: ProjectId, index: number) {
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
          root.dataset.shown = `${key}:flat`
        } catch {
          if (mine !== ticket) return
          // sem textura: o palco fica vazio e a seção mostra a imagem comum
          section.dataset.failed = "true"
          keys = []
          go([], 1)
          root.dataset.shown = `${key}:failed`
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
