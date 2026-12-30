import { layersOf, type Project } from "@/lib/portfolio-data"

import { ProjectActions, ProjectFrame, ShotPicker } from "./project-controls"
import { ProjectScreen } from "./project-screen"

export function ProjectSection({ project, first }: { project: Project; first: boolean }) {
  const { id, name } = project

  return (
    <ProjectFrame id={id}>
      <div className="project__copy">
        <p className="project__kind">{project.category}</p>
        <h2 id={`${id}-title`} className="project__title">
          {name}
        </h2>
        <p className="project__line">{project.line}</p>
        <p className="project__stack">{project.stack.join("  ·  ")}</p>
        <ol className="layers" aria-label={`Camadas do projeto ${name}`}>
          {layersOf(project).map((layer) => (
            <li key={layer.name}>
              <strong>{layer.name}</strong> {layer.items.join(" · ")}
            </li>
          ))}
        </ol>
        <ProjectActions id={id} />
      </div>
      <ProjectScreen id={id} first={first} />
      <ShotPicker id={id} />
    </ProjectFrame>
  )
}
