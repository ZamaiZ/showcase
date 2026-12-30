import { UI, type Lingua } from "@/lib/pelicula/textos"

export { limitar as clamp, misturaNumero as mix, suave as seg } from "@/lib/pelicula/rolagem"

/** Monta a cena em `el` e devolve o desenho para a posição `f`, de 0 ao último passo. `direto` pula animações. */
export type Cena = (el: HTMLElement, i18n: Idioma) => (f: number, direto: boolean) => void

export type Idioma = ReturnType<typeof idioma>

export function idioma(lang: Lingua) {
  return {
    lang,
    T: (pt: string, en: string) => (lang ? en : pt),
    ilustra: UI.ilustra[lang],
    din: (v: number) => "R$\u00a0" + v.toLocaleString(lang ? "en" : "pt-BR", { minimumFractionDigits: 2 }),
    linha: (a: string, b: string, classe = "") => `<div class="lin"><span>${a}</span><span class="${classe}">${b}</span></div>`,
  }
}

/** Elemento que a própria cena acabou de escrever, por isso existe sempre. */
export const um = <E extends Element = HTMLElement>(r: Element, s: string) => r.querySelector(s) as E
export const todos = <E extends Element = HTMLElement>(r: Element, s: string) => [...r.querySelectorAll(s)] as E[]
export const liga = (el: Element, sim: boolean) => el.classList.toggle("on", sim)
export const celular = () => innerWidth <= 860
