import { projects } from "@/lib/portfolio-data"
import { brandWord, siteName } from "@/lib/site"

import { SandStage } from "@/components/stage/sand-stage"

import { Archive } from "./archive"
import { ProjectsRegion } from "./project-controls"
import { ProjectSection } from "./project-section"
import { Rail } from "./rail"
import { StageProvider } from "./stage-context"

export default function Portfolio() {
  return (
    <StageProvider>
      <header className="bar">
        <a className="mark" href="#projects">
          {brandWord}
        </a>
        <a className="bar__link" href="#archive">
          Arquivo
        </a>
      </header>

      <main>
        <h1 className="sr-only">{siteName}</h1>
        <ProjectsRegion>
          <SandStage />
          <div className="sections">
            {projects.map((project, index) => (
              <ProjectSection key={project.id} project={project} first={index === 0} />
            ))}
          </div>
          <Rail />
        </ProjectsRegion>
        <Archive />
      </main>

      <footer className="foot">
        <span>{brandWord} · 2026</span>
        <a href="#projects">Voltar ao início ↑</a>
      </footer>
      <div className="grain" aria-hidden="true" />
    </StageProvider>
  )
}
