import Image from "next/image"

import { layersOf, type Project } from "@/lib/portfolio-data"

export function ProjectSection({ project, first }: { project: Project; first: boolean }) {
  const { id, name, shots, accent } = project
  const { screen, phone } = shots[0]
  // Mesma composição do palco: o celular avança 90 para a direita e 70 para baixo num quadro de 1280.
  const scale = screen.width / 1280
  const width = screen.width + (phone ? 90 * scale : 0)
  const height = screen.height + (phone ? 70 * scale : 0)

  return (
    <section
      id={id}
      className="project"
      data-project={id}
      aria-labelledby={`${id}-title`}
      style={{ "--accent": accent } as React.CSSProperties}
    >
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
      </div>

      <figure className="screen">
        <div
          className="screen__frame"
          style={
            { "--ratio": width / height, "--screen": `${(screen.width / width) * 100}%` } as React.CSSProperties
          }
        >
          <Image
            className="screen__desktop"
            src={screen.src}
            alt={screen.alt}
            width={screen.width}
            height={screen.height}
            sizes="(max-width: 820px) 100vw, 60vw"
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
              sizes="(max-width: 820px) 20vw, 12vw"
            />
          )}
        </div>
      </figure>
    </section>
  )
}
