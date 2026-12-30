"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"

import { projects, type ProjectId } from "@/lib/portfolio-data"

import { ProjectViewer, type ViewerState } from "./project-viewer"

export type StageMode = "pending" | "static" | "sand"

type Stage = {
  /** A seção que ocupa a maior parte da janela. */
  active: ProjectId
  mode: StageMode
  setMode(mode: StageMode): void
  shot(id: ProjectId): number
  setShot(id: ProjectId, index: number): void
  inside: boolean
  setInside(open: boolean): void
  viewing: boolean
  openViewer(id: ProjectId, src: string): void
}

const StageContext = createContext<Stage | null>(null)

export function useStage() {
  const stage = useContext(StageContext)
  if (!stage) throw new Error("useStage precisa estar dentro de StageProvider")
  return stage
}

export function StageProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<ProjectId>(projects[0].id)
  const [mode, setMode] = useState<StageMode>("pending")
  const [shots, setShots] = useState<Partial<Record<ProjectId, number>>>({})
  const [inside, setInside] = useState(false)
  const [viewer, setViewer] = useState<ViewerState>(null)
  const viewing = viewer !== null

  useEffect(() => {
    const visible = new Map<Element, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target, entry.intersectionRect.height)
        const [top] = [...visible].sort((a, b) => b[1] - a[1])
        if (top && top[1] > 0) setActive(top[0].id as ProjectId)
      },
      { threshold: Array.from({ length: 21 }, (_, step) => step / 20) }
    )
    for (const section of document.querySelectorAll("[data-project]")) observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!inside || viewing) return
    const onKey = (event: KeyboardEvent) => {
      // O Esc que fecha o visor nasce dentro do diálogo: esse não é para nós.
      if (event.key !== "Escape" || (event.target as Element).closest?.('[role="dialog"]')) return
      setInside(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [inside, viewing])

  const shot = useCallback((id: ProjectId) => shots[id] ?? 0, [shots])
  const setShot = useCallback(
    (id: ProjectId, index: number) => setShots((current) => ({ ...current, [id]: index })),
    []
  )
  const openViewer = useCallback((id: ProjectId, src: string) => {
    const gallery = projects.find((project) => project.id === id)!.gallery
    setViewer({ id, index: Math.max(0, gallery.findIndex((image) => image.src === src)) })
  }, [])

  return (
    <StageContext value={{ active, mode, setMode, shot, setShot, inside, setInside, viewing, openViewer }}>
      {children}
      <ProjectViewer viewer={viewer} setViewer={setViewer} />
    </StageContext>
  )
}
