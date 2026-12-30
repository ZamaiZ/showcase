/** Chave na sessionStorage: a abertura roda uma vez por sessão. Sem imports, para o node --test. */
export const INTRO_KEY = "portfolio:intro"

/** Não toca em quem chegou por um link direto, já viu nesta sessão ou está sem areia. */
export function shouldPlayIntro({ mode, hash, seen }: { mode: "sand" | "static"; hash: string; seen: boolean }) {
  return mode === "sand" && !hash && !seen
}
