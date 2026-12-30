"use client"

import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { useCallback, type Dispatch, type KeyboardEvent, type SetStateAction } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { projects, type ProjectId } from "@/lib/portfolio-data"

export type ViewerState = { id: ProjectId; index: number } | null

export function ProjectViewer({
  viewer,
  setViewer,
}: {
  viewer: ViewerState
  setViewer: Dispatch<SetStateAction<ViewerState>>
}) {
  const reducedMotion = Boolean(useReducedMotion())
  const images = viewer ? projects.find((project) => project.id === viewer.id)!.gallery : []
  const activeImage = viewer ? images[viewer.index] : undefined

  const navigate = useCallback(
    (offset: number) =>
      setViewer((current) => {
        if (!current) return current
        const { length } = projects.find((project) => project.id === current.id)!.gallery
        return { ...current, index: (current.index + offset + length) % length }
      }),
    [setViewer]
  )

  // No próprio diálogo: ele não deixa as setas subirem até a janela.
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
    event.preventDefault()
    navigate(event.key === "ArrowRight" ? 1 : -1)
  }

  return (
    <Dialog
      open={viewer !== null}
      onOpenChange={(open) => {
        if (!open) setViewer(null)
      }}
    >
      <DialogContent className="viewer-dialog" showCloseButton={false} onKeyDown={onKeyDown}>
        {activeImage && viewer && (
          <>
            <DialogHeader className="sr-only">
              <DialogTitle>{activeImage.label}</DialogTitle>
              <DialogDescription>{activeImage.alt}</DialogDescription>
            </DialogHeader>
            <div className="viewer-topline">
              <div>
                <span className="viewer-eyebrow">Visualização do projeto</span>
                <p>{activeImage.label}</p>
              </div>
              <span className="viewer-count" aria-live="polite">
                {String(viewer.index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
              <DialogClose
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    className="viewer-close"
                    aria-label="Fechar visualização"
                  />
                }
              >
                <X aria-hidden="true" />
                <span className="sr-only">Fechar visualização</span>
              </DialogClose>
            </div>
            <div className="viewer-image-stage">
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="viewer-arrow viewer-arrow--previous"
                onClick={() => navigate(-1)}
                aria-label="Imagem anterior"
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeImage.src}
                  className="viewer-image-wrap"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.985, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.99, y: -5 }}
                  transition={reducedMotion ? { duration: 0.01 } : { duration: 0.24 }}
                >
                  <Image
                    src={activeImage.src}
                    alt={activeImage.alt}
                    width={activeImage.width}
                    height={activeImage.height}
                    sizes="(max-width: 900px) 94vw, 82vw"
                    className="viewer-image"
                  />
                </motion.div>
              </AnimatePresence>
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                className="viewer-arrow viewer-arrow--next"
                onClick={() => navigate(1)}
                aria-label="Próxima imagem"
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            </div>
            <div className="viewer-footer">
              <span>{activeImage.alt}</span>
              <span>Use ← e → para navegar</span>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
