/* eslint-disable @next/next/no-img-element -- camada decorativa: o motor define `src` quando a seção se aproxima */
import { ABERTURA, FECHO, PLANOS, type Plano } from "@/lib/pelicula/planos"
import { PROJETOS } from "@/lib/pelicula/textos"

function Grupo({ nome, planos }: { nome: string; planos: Plano[] }) {
  const imagens = [...new Set(planos.map((plano) => plano.imagem))]
  return (
    <div className="fundo__grupo" data-fundo={nome}>
      {imagens.map((imagem) => (
        <div key={imagem} className="fundo__quadro" data-imagem={imagem}>
          <img data-src={`/pelicula/${imagem}.webp`} alt="" />
          <img data-src={`/pelicula/${imagem}-b.webp`} alt="" className="fundo__desfoque" />
        </div>
      ))}
    </div>
  )
}

/** Camada fixa atrás da página: um grupo de imagens por seção, a luz e a sombra do lado do texto. */
export function Fundo() {
  return (
    <div className="fundo" aria-hidden="true">
      <Grupo nome="inicio" planos={ABERTURA} />
      <Grupo nome="lista" planos={PROJETOS.map((projeto) => PLANOS[projeto.id][0])} />
      {PROJETOS.map((projeto) => (
        <Grupo key={projeto.id} nome={projeto.id} planos={PLANOS[projeto.id]} />
      ))}
      <Grupo nome="areas" planos={[FECHO[0]]} />
      <Grupo nome="contato" planos={[FECHO[1]]} />
      <div className="fundo__luz" />
      <div className="fundo__sombra" />
      <div className="fundo__sombra fundo__sombra--dir" />
      <div className="fundo__barra" />
      <div className="fundo__barra fundo__barra--baixo" />
    </div>
  )
}
