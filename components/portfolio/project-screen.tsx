"use client"

import Image from "next/image"

import { projects, type ProjectId } from "@/lib/portfolio-data"

import { useStage } from "./stage-context"

export function ProjectScreen({ id, first }: { id: ProjectId; first: boolean }) {
  const { shot, openViewer } = useStage()
  const { screen, phone } = projects.find((project) => project.id === id)!.shots[shot(id)]
  // Mesma composição do palco: o celular avança 90 para a direita e 70 para baixo num quadro de 1280.
  const scale = screen.width / 1280
  const width = screen.width + (phone ? 90 * scale : 0)
  const height = screen.height + (phone ? 70 * scale : 0)

  return (
    <figure className="screen">
      {/* a chave troca o quadro e o esmaecimento recomeça */}
      <div
        key={screen.src}
        className="screen__frame"
        style={{ "--ratio": width / height, "--screen": `${(screen.width / width) * 100}%` } as React.CSSProperties}
      >
        <Image
          className="screen__desktop"
          src={screen.src}
          alt={screen.alt}
          width={screen.width}
          height={screen.height}
          sizes="(max-width: 820px) 100vw, (orientation: portrait) 100vw, 60vw"
          loading={first ? "eager" : "lazy"}
          fetchPriority={first ? "high" : "auto"}
        />
        {phone && (
          <Image
            className="screen__phone"
            src={phone.src}
            alt={phone.alt}
            width={phone.width}
            height={phone.height}
            sizes="(max-width: 820px) 20vw, (orientation: portrait) 20vw, 12vw"
          />
        )}
        <button
          type="button"
          className="screen__zoom"
          aria-label={`Ampliar imagem: ${screen.label}`}
          onClick={() => openViewer(id, screen.src)}
        />
      </div>
    </figure>
  )
}
