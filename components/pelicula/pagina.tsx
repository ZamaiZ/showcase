import Image from "next/image"
import Link from "next/link"

import { NO_REPO, TRECHOS } from "@/lib/pelicula/codigo"
import { AREAS, GITHUB, PROJETOS, UI, type Lingua, type Projeto } from "@/lib/pelicula/textos"
import { tomCss } from "@/lib/pelicula/tons"
import tamanhos from "@/lib/case-images.json"
import { getPortfolioStructuredData } from "@/lib/structured-data"

import { Fundo } from "./fundo"
import { Palco } from "./palco"
import "./pelicula.css"
import { Trecho } from "./trecho"

function Chegada({ projeto, lingua, inverso }: { projeto: Projeto; lingua: Lingua; inverso: boolean }) {
  const telas = projeto.telas.map((tela) => tamanhos[tela as keyof typeof tamanhos])
  return (
    <section className={inverso ? "chegada inv" : "chegada"} aria-labelledby={`${projeto.id}-nome`}>
      <span className="chegada__ancora" id={projeto.id} />
      <div className="chegada__palco">
        <div className="chegada__texto">
          <h2 id={`${projeto.id}-nome`}>{projeto.nome}</h2>
          <p className="tipo">{projeto.tipo[lingua]}</p>
          <p className="sobre">{projeto.sobre[lingua]}</p>
          <p className="feito">
            {UI.feito[lingua]} {projeto.stack.join(", ")}. {NO_REPO[projeto.id][lingua]}.
          </p>
          {projeto.nota && <p className="nota">{projeto.nota[lingua]}</p>}
          <div className="botoes">
            {projeto.site && (
              <a className="botao" href={projeto.site} target="#blank">
                {UI.site[lingua]}
              </a>
            )}
            <a className={projeto.site ? "liga" : "botao"} href={projeto.codigo} target="#blank">
              {UI.codigo[lingua]}
            </a>
            {!projeto.site && <span className="quieto">{UI.semSite[lingua]}</span>}
          </div>
        </div>
        <div className="chegada__tela" style={{ aspectRatio: telas[0].width / telas[0].height }}>
          {telas.map((tela, n) => (
            <Image
              key={tela.src}
              src={tela.src}
              alt={n ? "" : `${projeto.nome}: ${projeto.tipo[lingua]}`}
              fill
              sizes="(max-width: 860px) 100vw, 62vw"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function Explicacao({ projeto, lingua, inverso }: { projeto: Projeto; lingua: Lingua; inverso: boolean }) {
  return (
    <section className={inverso ? "explica inv" : "explica"}>
      <div className="explica__visor">
        <p className="explica__forma">{projeto.forma[lingua]}</p>
        <div className="viz" />
      </div>
      <div className="passos">
        {projeto.passos.map((passo, n) => (
          <div className="passo" id={`${projeto.id}-${n + 1}`} key={passo.titulo[0]}>
            <h3>{passo.titulo[lingua]}</h3>
            <p>{passo.texto[lingua]}</p>
            <Trecho dados={TRECHOS[projeto.id][n]} lingua={lingua} />
          </div>
        ))}
      </div>
    </section>
  )
}

export function Pagina({ lingua }: { lingua: Lingua }) {
  const dados = JSON.stringify(getPortfolioStructuredData(lingua)).replace(/</g, "\\u003c")
  const nomes = new Map(PROJETOS.map((projeto) => [projeto.id, projeto.nome]))

  return (
    <div className="pelicula" lang={lingua ? "en" : "pt-BR"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: dados }} />
      <a className="pular" href="#lista">
        {UI.pular[lingua]}
      </a>
      <Fundo />

      <header className="topo">
        <a className="topo__nome" href="#inicio">
          Eduardo Zamai
        </a>
        <button type="button" data-menu aria-expanded="false" aria-controls="menu">
          {UI.projetos[lingua]}
        </button>
        <a href="#contato">{UI.contato[lingua]}</a>
        <Link
          className="topo__lingua"
          href={lingua ? "/" : "/en"}
          hrefLang={lingua ? "pt-BR" : "en"}
          aria-label={lingua ? "PT, mudar para português" : "EN, switch to English"}
        >
          <span className={lingua ? "" : "vivo"}>PT</span>
          <span className={lingua ? "vivo" : ""}>EN</span>
        </Link>
        <div className="trilha" aria-hidden="true">
          {PROJETOS.map((projeto) => (
            <i key={projeto.id} />
          ))}
        </div>
      </header>
      <nav className="menu" id="menu" aria-label={UI.projetos[lingua]}>
        {PROJETOS.map((projeto) => (
          <a key={projeto.id} href={`#${projeto.id}`}>
            <strong>{projeto.nome}</strong>
            <span>{projeto.tipo[lingua]}</span>
          </a>
        ))}
      </nav>

      <main>
        <section className="abertura" id="inicio" data-secao="inicio">
          <h1 className="surge">Eduardo Zamai</h1>
          <p className="papel surge">{UI.papel[lingua]}</p>
          <p className="intro surge">{UI.intro[lingua]}</p>
          <div className="botoes surge">
            <a className="botao" href="#lista">
              {UI.verProjetos[lingua]}
            </a>
            <a className="liga" href={GITHUB} target="#blank">
              GitHub
            </a>
          </div>
        </section>

        <section className="bloco" id="lista" data-secao="lista">
          <h2>{UI.nove[lingua]}</h2>
          <p>{UI.noveSub[lingua]}</p>
          <ul className="lista">
            {PROJETOS.map((projeto) => (
              <li key={projeto.id}>
                <a href={`#${projeto.id}`}>
                  <strong>{projeto.nome}</strong>
                  <span>{projeto.tipo[lingua]}</span>
                  <span>{projeto.stack.join(", ")}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {PROJETOS.map((projeto, i) => (
          <article key={projeto.id} data-secao={projeto.id} data-projeto={projeto.id} style={tomCss(projeto.id)}>
            <Chegada projeto={projeto} lingua={lingua} inverso={i % 2 === 1} />
            <Explicacao projeto={projeto} lingua={lingua} inverso={i % 2 === 0} />
          </article>
        ))}

        <section className="bloco" data-secao="areas">
          <h2>{UI.onde[lingua]}</h2>
          <p>{UI.ondeSub[lingua]}</p>
          <div className="areas">
            {AREAS.map(([area, ids]) => (
              <div key={area[0]}>
                <span>{area[lingua]}</span>
                <span>
                  {ids.map((id) => (
                    <a key={id} href={`#${id}`}>
                      {nomes.get(id)}
                    </a>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="bloco contato" id="contato" data-secao="contato">
          <h2>{UI.contato[lingua]}</h2>
          <p>{UI.contatoSub[lingua]}</p>
          <div className="botoes">
            <a className="botao" href={GITHUB} target="#blank">
              github.com/ZamaiZ
            </a>
          </div>
        </section>
      </main>
      <Palco lingua={lingua} />
    </div>
  )
}
