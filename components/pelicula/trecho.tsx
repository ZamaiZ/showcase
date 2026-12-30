import { codeToTokens, createCssVariablesTheme } from "shiki"

import type { Trecho as Dados } from "@/lib/pelicula/codigo"
import { UI, type Lingua } from "@/lib/pelicula/textos"

const tema = createCssVariablesTheme({ name: "pelicula", variablePrefix: "--cod-" })
const LINGUAGEM = { ts: "typescript", tsx: "tsx", sql: "sql", py: "python" } as const

/** Trecho de código colorido no servidor, com as linhas decisivas em destaque. */
export async function Trecho({ dados, lingua }: { dados: Dados; lingua: Lingua }) {
  const extensao = dados.arquivo.split(".").at(-1) as keyof typeof LINGUAGEM
  const { tokens } = await codeToTokens(dados.codigo, { lang: LINGUAGEM[extensao], theme: tema })

  return (
    <figure className="trecho">
      <figcaption lang="en" translate="no">
        {dados.arquivo.split("/").map((parte, i) => (
          <span key={i}>
            {i > 0 && "/"}
            <wbr />
            {parte}
          </span>
        ))}
      </figcaption>
      <pre translate="no">
        <code>
          {tokens.map((linha, n) => (
            <span key={n} className={dados.destaque.includes(n + 1) ? "l d" : "l"}>
              {linha.length ? linha.map((token, i) => <span key={i} style={{ color: token.color }}>{token.content}</span>) : " "}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
      <p className="trecho__motivo">
        <strong>{UI.porque[lingua]}.</strong> {dados.motivo[lingua]}
      </p>
    </figure>
  )
}
