"use client"

import { projects, type ProjectId } from "@/lib/portfolio-data"

import { useStage } from "./stage-context"

const byId = (id: ProjectId) => projects.find((project) => project.id === id)!

/** Área dos projetos; o modo decide se as telas vêm do palco ou das imagens. */
export function ProjectsRegion({ children }: { children: React.ReactNode }) {
  const { mode } = useStage()
  return (
    <div id="projects" data-mode={mode}>
      {children}
    </div>
  )
}

export function ProjectFrame({ id, children }: { id: ProjectId; children: React.ReactNode }) {
  const { active, inside } = useStage()
  return (
    <section
      id={id}
      className="project"
      data-project={id}
      data-active={active === id || undefined}
      data-inside={inside || undefined}
      aria-labelledby={`${id}-title`}
      style={{ "--accent": byId(id).accent } as React.CSSProperties}
    >
      {children}
    </section>
  )
}

export function ProjectActions({ id }: { id: ProjectId }) {
  const { inside, setInside, shot } = useStage()
  const project = byId(id)
  const code = project.shots[shot(id)].repository ?? project.repository

  return (
    <div className="actions">
      <button type="button" className="peek" aria-pressed={inside} onClick={() => setInside(!inside)}>
        {inside ? "Voltar à tela" : "Ver por dentro"}
      </button>
      {project.live && (
        <a href={project.live} target="_blank" rel="noopener noreferrer">
          Abrir ao vivo ↗
        </a>
      )}
      {code && (
        <a href={code} target="_blank" rel="noopener noreferrer">
          Código ↗
        </a>
      )}
    </div>
  )
}

export function ShotPicker({ id }: { id: ProjectId }) {
  const { shot, setShot } = useStage()
  const project = byId(id)

  return (
    <div className="shots" role="group" aria-label={`Telas de ${project.name}`}>
      {project.shots.map((item, index) => (
        <button key={item.label} type="button" aria-pressed={index === shot(id)} onClick={() => setShot(id, index)}>
          {item.label}
        </button>
      ))}
    </div>
  )
}
