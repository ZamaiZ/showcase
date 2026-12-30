"use client"

import { projects } from "@/lib/portfolio-data"

import { useStage } from "./stage-context"

export function Rail() {
  const { active } = useStage()
  return (
    <nav className="rail" aria-label="Projetos">
      {projects.map((project) => (
        <a
          key={project.id}
          href={`#${project.id}`}
          aria-current={project.id === active ? "true" : undefined}
          style={{ "--accent": project.accent } as React.CSSProperties}
        >
          {project.name}
        </a>
      ))}
    </nav>
  )
}
