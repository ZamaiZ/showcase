import { archiveProjects } from "@/lib/portfolio-data"

export function Archive() {
  return (
    <section id="archive" className="archive" aria-labelledby="archive-title">
      <h2 id="archive-title">Outros projetos</h2>
      <ul>
        {archiveProjects.map((project) => (
          <li key={project.repository}>
            <a href={project.repository} target="_blank" rel="noopener noreferrer">
              <span className="archive__name">{project.title}</span>
              <span className="archive__description">{project.description}</span>
              <span className="archive__category">{project.category}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
