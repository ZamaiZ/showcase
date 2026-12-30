# Portfólio em Areia — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Trocar a página atual por um portfólio de nove projetos em que cada tela é feita de areia e se abre em camadas com "Ver por dentro".

**Architecture:** Primeiro a página completa sem areia, renderizada no servidor. Ela é o modo estático e a reserva. Depois um palco de cliente com WebGL2 próprio entra por cima como melhoria, lendo o mesmo estado que os botões.

**Tech Stack:** Next.js 16.4.4 (App Router), React 19, TypeScript, CSS próprio, WebGL2, `node:test`, `playwright-core` com o Microsoft Edge instalado.

**Spec:** `docs/superpowers/specs/2026-12-30-portfolio-areia-design.md`
**Referência de comportamento e shaders:** `mockups/src/hibrido.js`, `mockups/src/common.js`, `mockups/src/projects.mjs`

## Global Constraints

- Ordem dos projetos: Tavvi, Quarto 3D, Ozma, Casamento, Wishlist, Robô de AP, Suite Rankup, EHFI, Pet Shop.
- Nenhuma dependência nova.
- Rolagem nativa. Nunca capturar a roda nem as setas fora do visor.
- Tema só escuro.
- Densidade de pixel ≤ 1,5; grãos parados não são desenhados; a animação pausa com a aba oculta ou o palco fora da tela.
- 60 quadros por segundo em repouso numa Intel HD 4000.
- Todo o conteúdo em HTML do servidor; canvas com `aria-hidden`; cada tela com texto alternativo real.
- Textos em pt-BR, copiados de `mockups/src/projects.mjs` sem alteração.
- Tavvi: só telas do restaurante fictício Nori e do Tavvi original.
- Antes de escrever código Next, ler o guia da tarefa em `node_modules/next/dist/docs/01-app/` (AGENTS.md).
- Commits locais na branch `feat/portfolio-areia`, com a linha de coautoria da sessão. **Nunca `git push` nem deploy.**

## Review Focus

1. Link direto `/#suite` na primeira visita: sem abertura, página em Suite, areia forma a Suite (Tasks 7 e 8).
2. Janela baixa, como celular deitado em 844×390: modo estático, nada sobreposto (Tasks 6 e 7).
3. `Esc` com o visor aberto durante o "Ver por dentro": fecha só o visor (Task 5).
4. Rolagem rápida por vários projetos: só o último se forma (Task 7).
5. Uma imagem que não carrega: aquele projeto mostra a reserva e os outros seguem (Task 7).

---

### Task 1: Repositório e ferramentas

**Files:**
- Modify: `.gitignore`, `eslint.config.mjs`, `tsconfig.json`, `package.json`, `scripts/capture/lib.mjs` (`outputDir`)
- Move: `public/cases/{3d,markinvest,ozma,tavvi,wedding,wishlist}` → `captures/`
- Test: `tests/tooling.test.mts`

**Interfaces:**
- Produces: `pnpm test` roda `tests/**/*.test.mts` com `node --test`; capturas novas vivem em `captures/<projeto>/`.

- [ ] **Step 1:** `git switch -c feat/portfolio-areia`
- [ ] **Step 2:** Rodar `pnpm lint` e `pnpm typecheck` e anotar as falhas que já existem. Não corrigir o que este trabalho não tocar.
- [ ] **Step 3:** Adicionar o script `"test": "node --test \"tests/**/*.test.mts\""` e escrever o teste:

```ts
import { test } from "node:test"
import assert from "node:assert/strict"
import path from "node:path"
import { outputDir, showcaseDir } from "../scripts/capture/lib.mjs"

test("capturas novas são gravadas em captures/", async () => {
  assert.equal(await outputDir("wedding"), path.join(showcaseDir, "captures", "wedding"))
})
```

- [ ] **Step 4:** `pnpm test`. Esperado: FAIL, o caminho ainda é `public/cases/wedding`.
- [ ] **Step 5:** Mudar `outputDir`; mover as seis pastas; `.gitignore` ganha `/captures/` e `/mockups/*.html`; `globalIgnores` do ESLint ganha `mockups/**`; `tsconfig.json` ganha `"allowImportingTsExtensions": true`.
- [ ] **Step 6:** `pnpm test`. Esperado: PASS.
- [ ] **Step 7:** Commit de `.gitignore eslint.config.mjs tsconfig.json package.json pnpm-lock.yaml scripts docs mockups/src tests`. Conferir antes que nenhum `.png` nem `.html` está no índice.

### Task 2: Imagens em WebP

**Files:**
- Create: `scripts/cases-manifest.mjs`, `scripts/optimize-cases.mjs`, `lib/case-images.json` (gerado), `public/cases/web/**` (gerado)
- Modify: `package.json` (`"cases:optimize": "node scripts/optimize-cases.mjs"`)
- Test: `tests/case-images.test.mts`

**Interfaces:**
- Produces: `export const cases: [id: string, source: string, maxWidth: 1280 | 420][]`; `lib/case-images.json` como `Record<id, { src: "/cases/web/<id>.webp", width: number, height: number }>`.

Itens do manifesto. `-m` indica a captura de celular, com 420 px; o resto é 1280 px. Nunca ampliar.

| id | origem em `captures/` ou `public/cases/` |
| --- | --- |
| `tavvi/cardapio`, `gestao`, `estoque`, `fidelidade`, `celular` | `tavvi/51-nori-cardapio`, `22-cardapio`, `26-estoque`, `29-fidelidade`, `51-nori-cardapio-m` |
| `tavvi/original-painel`, `original-cardapio` (420), `original-identificadores` | `Tavvi Original - Demo Vero Parme`, `Cardápio`, `Identificadores` |
| `quarto/porta`, `cinema`, `cima`, `edicao`, `celular` | `3d/01-da-porta`, `06-cena-cinema`, `03-de-cima`, `15-modo-edicao`, `01-da-porta-m` |
| `ozma/musculos`, `hoje`, `refeicoes`, `escuro`, `celular` | `ozma/09-treino-corpo`, `02-hoje`, `06-refeicoes`, `17-treino-escuro`, `06-refeicoes-m` |
| `casamento/envelope`, `confirmacao`, `lista`, `painel`, `celular` | `wedding/02-envelope`, `03-confirmacao`, `04-lista`, `07-painel`, `02-envelope-m` |
| `wishlist/visao`, `desejos`, `item`, `celular` | `wishlist/02-visao-geral`, `03-desejos`, `04-item`, `03-desejos-m` |
| `robo/painel`, `ao-vivo`, `execucao`, `logs`, `celular` | `markinvest/01-painel`, `03-ao-vivo`, `05-execucao-resumo`, `06-execucao-logs`, `03-ao-vivo-m` |
| `suite/crm`, `seo`, `prospeccao`, `sondagem`, `briefing`, `seo-backlink` | `Suite Rankup - CRM`, `Análise de SEO`, `Prospecção`, `Sondagem de IA`, `Briefing`, `Análise de SEO BL` |
| `ehfi/descoberta`, `agenda`, `cadastro` | `EHFI - Welcome`, `Agenda Profissional`, `Cadastro Alunos` |
| `petshop/vendas`, `estoque`, `agenda` | `Petshop - Vendas`, `Estoque`, `Agenda` |

- [ ] **Step 1:** Escrever os testes:

```ts
test("todo item do manifesto virou WebP dentro do limite", () => {
  for (const [id, , max] of cases) {
    const image = sizes[id]
    assert.ok(image, id)
    assert.equal(image.src, `/cases/web/${id}.webp`)
    assert.ok(image.width <= max, id)
    assert.ok(existsSync(`public${image.src}`), id)
  }
})
test("Tavvi usa só telas do Nori ou do Tavvi original", () => {
  for (const [id, source] of cases.filter(([id]) => id.startsWith("tavvi/")))
    assert.match(source, /^(captures\/tavvi\/(2|5)\d-|public\/cases\/Tavvi Original - )/, id)
})
test("as imagens somam menos de 3 MB", () => {
  const total = cases.reduce((sum, [id]) => sum + statSync(`public/cases/web/${id}.webp`).size, 0)
  assert.ok(total < 3 * 1024 * 1024, `${total}`)
})
```

- [ ] **Step 2:** `pnpm test`. Esperado: FAIL, manifesto inexistente.
- [ ] **Step 3:** Escrever o manifesto e o conversor (canvas no Edge via `playwright-core`, qualidade 0,82, como em `mockups/src/build.mjs`); rodar `pnpm cases:optimize`.
- [ ] **Step 4:** `pnpm test`. Esperado: PASS.
- [ ] **Step 5:** Commit de `scripts/cases-manifest.mjs scripts/optimize-cases.mjs lib/case-images.json public/cases/web package.json tests`.

### Task 3: Conteúdo dos nove projetos

**Files:**
- Modify: `lib/portfolio-data.ts` (acrescentar, sem remover o que a página atual usa), `lib/site.ts`
- Test: `tests/portfolio-data.test.mts`

**Interfaces:**
- Consumes: `lib/case-images.json` (importar com `with { type: "json" }`).
- Produces:

```ts
export type ProjectId = "tavvi" | "quarto" | "ozma" | "casamento" | "wishlist" | "robo" | "suite" | "ehfi" | "petshop"
export type CaseImage = { src: string; width: number; height: number; alt: string; label: string }
export type Layer = { name: string; items: string[] }
export type Shot = { label: string; screen: CaseImage; phone: CaseImage | null; repository: string | null }
export type Project = {
  id: ProjectId; name: string; category: string; line: string; accent: string; stack: string[]
  live: string | null; repository: string | null
  layers: [Layer, Layer, Layer]
  shots: Shot[] // o primeiro é o padrão
  gallery: CaseImage[] // o que o visor percorre
}
export const projects: Project[]
export const layersOf: (project: Project) => Layer[] // layers + { name: "Entrega", items: stack }
// lib/site.ts
export const brandWord = "ZAMAI"
```

Repositórios: `tavvi-app`, `3d`, `ozma`, `wedding`, `wishlist`, `rpa`, `suite`, `petshop-management` sob `https://github.com/ZamaiZ/`; EHFI em `https://github.com/ehfitech/ehfi`. A última opção do Tavvi é "Versão original" (tela `original-painel`, celular `original-cardapio`, repositório `.../tavvi-legacy`). `shot.repository` é `null` nas demais. Textos alternativos de Suite, EHFI e Pet Shop: os atuais; das telas novas: `Tela <label> do projeto <name>`.

- [ ] **Step 1:** Escrever os testes:

```ts
test("nove projetos na ordem", () =>
  assert.deepEqual(projects.map((p) => p.id), ["tavvi","quarto","ozma","casamento","wishlist","robo","suite","ehfi","petshop"]))
test("quatro camadas com dois a quatro blocos", () => {
  for (const p of projects) {
    assert.equal(layersOf(p).length, 4, p.id)
    for (const layer of layersOf(p)) assert.ok(layer.items.length >= 2 && layer.items.length <= 4, `${p.id}/${layer.name}`)
  }
})
test("toda imagem tem texto alternativo", () => {
  for (const p of projects) for (const image of p.gallery) assert.ok(image.alt.length > 0, image.src)
})
test("telas antigas continuam no visor", () => {
  const count = (id) => projects.find((p) => p.id === id).gallery.length
  assert.deepEqual(["suite","ehfi","petshop"].map(count), [6, 3, 3])
})
test("Tavvi original é a última opção e troca o repositório", () => {
  const last = projects[0].shots.at(-1)
  assert.equal(last.label, "Versão original")
  assert.equal(last.repository, "https://github.com/ZamaiZ/tavvi-legacy")
})
```

- [ ] **Step 2:** `pnpm test`. Esperado: FAIL, `projects` não existe.
- [ ] **Step 3:** Escrever tipos e dados. A `gallery` de cada projeto são as telas do seletor mais o celular; a da Suite tem as seis imagens; a do Tavvi inclui as três originais. Imports relativos com extensão, sem `@/`, porque o `node --test` lê o arquivo direto.
- [ ] **Step 4:** `pnpm test`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: conteúdo dos nove projetos`.

### Task 4: Página escura, sem areia

**Files:**
- Rewrite: `components/portfolio/portfolio.tsx` (componente de servidor)
- Create: `components/portfolio/project-section.tsx`, `components/portfolio/archive.tsx`, `app/portfolio.css`, `scripts/verify/portfolio.mjs`
- Modify: `app/layout.tsx`, `app/globals.css`, `lib/structured-data.ts`, `lib/portfolio-data.ts`, `public/llms.txt`, `package.json` (`"verify": "node scripts/verify/portfolio.mjs"`)
- Delete: `components/theme-provider.tsx`
- Test: `tests/discovery.test.mts`

**Interfaces:**
- Consumes: `projects`, `layersOf`, `archiveProjects`, `brandWord`.
- Produces, no DOM: `<h1 class="sr-only">Showcase de projetos</h1>`; `<div id="projects" data-mode="static">`; por projeto `<section id="{id}" data-project="{id}" aria-labelledby="{id}-title">` com `h2`, categoria, frase, tecnologias, `figure.screen` e `ol.layers` (quatro itens, escondida); `<section id="archive">`. Os ids `projects` e `archive` são usados pela página 404.
- Produces, no roteiro: `check(name, async ({ browser, base }) => {})`. O roteiro sobe `next start -p 3100`, aborta se a porta estiver ocupada, encerra só o que iniciou, aceita `VERIFY_ONLY=<trecho>` e sai com código 1 em falha. Edge com `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`.

- [ ] **Step 1:** Escrever os testes e verificações:

```ts
// tests/discovery.test.mts
test("JSON-LD lista 17 projetos e nenhum repositório nulo", () => {
  const json = JSON.stringify(getPortfolioStructuredData())
  assert.match(json, /"numberOfItems":17/)
  assert.doesNotMatch(json, /"codeRepository":null/)
})
test("llms.txt cita os nove projetos", () => {
  const text = readFileSync("public/llms.txt", "utf8")
  for (const p of projects) assert.ok(text.includes(p.name), p.name)
})
```

```js
check("conteúdo sem JavaScript", /* javaScriptEnabled: false */
  // h2 dos nove na ordem; 8 links em #archive; toda img em [data-project] com alt não vazio
)
check("escuro e sem rolagem horizontal",
  // 1440×900 e 390×844: scrollWidth <= clientWidth; <html> tem a classe dark, antes e depois de apertar "d";
  // /nao-existe mostra a 404 também com a classe dark
)
```

- [ ] **Step 2:** `pnpm test` e `pnpm build; pnpm verify`. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Fontes por `next/font/google` em variáveis no `<html>`: Instrument Serif (`weight: "400"`, `--font-heading`), Unbounded (`--font-brand`), Inter Tight (`--font-sans`), JetBrains Mono (`--font-mono`). `.dark` com `--background: #0b0908` e `--foreground: #f1e9dd`. De `globals.css` saem os estilos da página antiga; ficam os `.viewer-*` e a base. `structured-data.ts` passa a importar por caminho relativo com extensão `.ts`. Remover `tavviVersions`, `featuredProjects` e os tipos deles. O sitemap não muda: a página continua única.
- [ ] **Step 4:** `pnpm test && pnpm typecheck && pnpm build && pnpm verify`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: página escura com os nove projetos`.

### Task 5: Seletor, "Ver por dentro", visor e trilho

**Files:**
- Create: `components/portfolio/{stage-context,project-controls,project-screen,project-viewer,rail}.tsx`
- Modify: `components/portfolio/{portfolio,project-section}.tsx`, `app/portfolio.css`, `scripts/verify/portfolio.mjs`

**Interfaces:**
- Consumes: DOM e roteiro da Task 4.
- Produces (`stage-context.tsx`):

```ts
export type StageMode = "pending" | "static" | "sand"
export function StageProvider(props: { children: React.ReactNode }): React.JSX.Element
export function useStage(): {
  active: ProjectId
  mode: StageMode; setMode(mode: StageMode): void
  shot(id: ProjectId): number; setShot(id: ProjectId, index: number): void
  inside: boolean; setInside(open: boolean): void
  viewing: boolean; openViewer(id: ProjectId, src: string): void
}
```

- Produces, no DOM: `section[data-inside="true"]`; botão "Ver por dentro" / "Voltar à tela" com `aria-pressed`; grupo `aria-label="Telas de {name}"`; botão `aria-label="Ampliar imagem: {label}"`; `nav[aria-label="Projetos"] a[aria-current="true"]`; "Abrir ao vivo ↗" se `live`; "Código ↗" se `shot.repository ?? project.repository`.

Nove alvos de 44 px de largura não cabem em 390 px; por isso o trilho vale 44 de altura e pelo menos 24 de largura. No modo estático, a troca de tela é um esmaecimento de 200 ms.

`active` é a seção que ocupa a maior parte da janela (`IntersectionObserver`). O visor é o `ProjectViewer` antigo (`git show master:components/portfolio/portfolio.tsx`), com as mesmas classes, percorrendo `project.gallery`.

- [ ] **Step 1:** Acrescentar as verificações:

```js
check("seletor troca a tela")            // Tavvi → "Estoque": src da img termina em tavvi/estoque (URL do next/image decodificada)
check("ver por dentro")                  // data-inside=true, 4 itens visíveis, aria-pressed=true; Escape desfaz
check("Esc com o visor aberto fecha só o visor") // por dentro → abrir visor → Escape: diálogo some, data-inside segue true
check("visor percorre a galeria")        // Suite: contador "01 / 06"; seta direita → "02 / 06"
check("versão original troca o código")  // link "Código" termina em /tavvi-legacy
check("trilho acompanha a rolagem")      // rolar até #ozma: aria-current no link de #ozma
check("alvos do trilho no celular")      // 390×844: cada link com largura >= 24 e altura >= 44
check("teclado alcança os controles")    // só com Tab: trilho, seletor, "Ver por dentro" e "Ampliar imagem", todos com foco visível
```

- [ ] **Step 2:** `pnpm build; pnpm verify`. Esperado: FAIL nas novas.
- [ ] **Step 3:** Implementar. `Esc` só sai do "Ver por dentro" quando `viewing` é falso.
- [ ] **Step 4:** `pnpm typecheck && pnpm build && pnpm verify`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: seletor, ver por dentro, visor e trilho`.

### Task 6: Geometria do palco e escolha de modo

**Files:**
- Create: `lib/stage/geometry.ts`, `lib/stage/mode.ts` (sem imports, para o `node --test` ler)
- Test: `tests/geometry.test.mts`

**Interfaces:**
- Produces:

```ts
export type Box = { x: number; y: number; width: number; height: number }
export type Frame = { origin: [number, number]; axisX: [number, number]; axisY: [number, number] }
export const isSmall: (width: number) => boolean // width <= 820
export function stageBox(width: number, height: number): Box
export function flatFrame(aspect: number, box: Box): Frame // cabe na caixa, centrado, sem deformar
export function layerFrame(aspect: number, box: Box, index: 0 | 1 | 2 | 3, small: boolean): Frame
export function corners(frame: Frame): [number, number][]
export function chooseMode(input: { reducedMotion: boolean; webgl2: boolean; height: number }): "sand" | "static" // static se height < 560
```

Valores: `stageBox` grande é `{ x: 0.34w, y: 76, width: 0.63w, height: h - 236 }`; pequeno é `{ x: 12, y: 66, width: w - 24, height: 0.5h - 80 }`. Camadas:

```ts
const wide = 0.9135 + 0.4067 / aspect
const tall = 0.2236 + 0.5025 / aspect
const size = Math.min((small ? box.width : box.width * 0.68) / wide, box.height / (tall + 3 * 0.21))
const axisX = [0.9135 * size, 0.2236 * size]
const axisY = [(-0.4067 * size) / aspect, (0.5025 * size) / aspect]
const left = small ? box.x + (box.width - size * wide) / 2 : box.x
const top = box.y + (box.height - size * (tall + 3 * 0.21)) / 2
const origin = [left - axisY[0], top + index * size * 0.21]
```

- [ ] **Step 1:** Escrever os testes:

```ts
const sizes = [[1440, 900], [1024, 768], [390, 844], [820, 1180]]
const fits = (box, frame) => corners(frame).every(([x, y]) =>
  x >= box.x - 0.5 && x <= box.x + box.width + 0.5 && y >= box.y - 0.5 && y <= box.y + box.height + 0.5)

test("tela plana cabe no palco sem deformar", () => {
  for (const [w, h] of sizes) {
    const box = stageBox(w, h), frame = flatFrame(1.57, box)
    assert.ok(fits(box, frame), `${w}x${h}`)
    assert.ok(Math.abs(frame.axisX[0] / frame.axisY[1] - 1.57) < 0.001)
  }
})
test("quatro camadas cabem e descem em passos iguais", () => {
  for (const [w, h] of sizes) {
    const box = stageBox(w, h)
    const frames = [0, 1, 2, 3].map((i) => layerFrame(1.57, box, i, isSmall(w)))
    for (const frame of frames) assert.ok(fits(box, frame), `${w}x${h}`)
    const steps = [1, 2, 3].map((i) => frames[i].origin[1] - frames[i - 1].origin[1])
    assert.ok(steps.every((step) => step > 0 && Math.abs(step - steps[0]) < 0.001))
  }
})
test("modo estático em janela baixa, movimento reduzido ou sem WebGL2", () => {
  const base = { reducedMotion: false, webgl2: true, height: 900 }
  assert.equal(chooseMode(base), "sand")
  assert.equal(chooseMode({ ...base, height: 390 }), "static")
  assert.equal(chooseMode({ ...base, reducedMotion: true }), "static")
  assert.equal(chooseMode({ ...base, webgl2: false }), "static")
})
```

- [ ] **Step 2:** `pnpm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar os dois módulos.
- [ ] **Step 4:** `pnpm test`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: geometria do palco`.

### Task 7: Palco de areia com a tela plana

**Files:**
- Create: `components/stage/{sand-engine.ts,textures.ts,sand-stage.tsx}`
- Modify: `components/portfolio/{portfolio,project-section}.tsx`, `app/portfolio.css`, `scripts/verify/portfolio.mjs`

**Interfaces:**
- Consumes: `useStage`, `projects`, `stageBox`, `flatFrame`, `chooseMode`, `Frame`.
- Produces:

```ts
export type Texture = { handle: WebGLTexture; aspect: number }
export type Piece = { texture: Texture; frame: () => Frame; solid?: boolean }
export type SandEngine = {
  texture(key: string, source: HTMLImageElement | HTMLCanvasElement): Texture
  release(keep: (key: string) => boolean): void
  resize(): void
  touch(x: number, y: number, strength: number): void // coordenadas do canvas
  draw(now: number, input: { from: Piece[]; to: Piece[]; progress: number; pile?: boolean; grains?: boolean }): boolean // true enquanto há movimento
  dispose(): void
}
export function createSandEngine(canvas: HTMLCanvasElement, onLost: () => void): SandEngine | null
export function loadImage(src: string): Promise<HTMLImageElement> // rejeita em falha
export function composeScreen(screen: HTMLImageElement, phone: HTMLImageElement | null): HTMLCanvasElement
export function SandStage(): React.JSX.Element
```

- Produces, no DOM: `[data-stage]` com `data-shown="{id}:{shot}:{flat|inside}"` e `data-settled`; `section[data-failed="true"]` quando a imagem falha.

Os shaders e a composição vêm de `mockups/src/hibrido.js` (`engine`) e `common.js` (`compose`). Muda: módulo tipado, devolve `null` em vez de lançar, coordenadas relativas ao canvas, ouvintes de ponteiro no componente. Valores: troca de projeto 1700 ms, de tela 1200 ms; rastro de até 24 pontos com vida de 1100 ms; raio `0.075 * min(largura, altura)`; colunas de grãos 340 (210 no celular), ou 230 (150) com várias peças.

Leiaute: palco `sticky` de 100svh dentro de `#projects`, com `margin-bottom: -100svh`; seções de 100svh por cima, com `pointer-events: none` fora dos controles; canvas com `touch-action: pan-y`; no celular o texto fica na metade de baixo. O laço para com `document.hidden` ou com o palco fora da tela. Sobre a tela formada há um botão transparente com o mesmo `aria-label` de ampliar e foco visível. Enquanto `mode` é `pending`, `figure.screen` fica escondida só em `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`, e reaparece sozinha após 4 s.

Carregar texturas do projeto ativo e dos vizinhos, liberar as demais, e descartar cargas que chegam depois de o alvo mudar.

- [ ] **Step 1:** Acrescentar as verificações:

```js
check("areia acompanha a seção")   // rolar até #ozma: data-shown="ozma:0:flat", data-mode="sand"
check("rolagem é nativa")          // mouse.wheel(0, 900) sobre o palco: scrollY > 0
check("rolagem rápida forma só o último") // passar por todas em <1 s: termina em "petshop:0:flat" e data-settled="true"
check("link direto")               // abrir /#suite: "suite:0:flat" e #suite na janela
check("reservas estáticas")        // reducedMotion; getContext("webgl2") devolvendo null (addInitScript); WEBGL_lose_context:
                                   // nos três, data-mode="static" e img visível
check("imagem que falha")          // abortar só /cases/web/ozma/musculos.webp (o que o palco carrega): #ozma data-failed
                                   // e figure.screen visível; rolar até #casamento: "casamento:0:flat"
check("janela baixa")              // 844×390: data-mode="static", scrollWidth <= clientWidth
check("sem erros no console")      // percorrer os nove sem pageerror nem console.error
```

- [ ] **Step 2:** `pnpm build; pnpm verify`. Esperado: FAIL nas novas.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `pnpm typecheck && pnpm lint && pnpm build && pnpm verify`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: palco de areia`.

### Task 8: Abertura

**Files:**
- Create: `lib/stage/intro.ts`
- Modify: `components/stage/{sand-stage.tsx,textures.ts}`, `components/portfolio/portfolio.tsx` (cabeçalho usa `brandWord`), `scripts/verify/portfolio.mjs`
- Test: `tests/intro.test.mts`

**Interfaces:**
- Produces: `export const INTRO_KEY = "portfolio:intro"`; `shouldPlayIntro(input: { mode: "sand" | "static"; hash: string; seen: boolean }): boolean`; `drawWord(text: string, family: string): HTMLCanvasElement`; `[data-stage][data-intro="playing" | "done"]`.

Tempos: duna → palavra 2100 ms; a palavra fica em grãos até 2900 ms; palavra → tela 2100 ms; 2500 ms depois, uma varrida automática. Roda, tecla, toque, clique ou rolagem pulam para a tela em 600 ms. Para desenhar texto no canvas, ler a família real em `--font-brand` e esperar `document.fonts.load()`: o `next/font` gera nomes próprios.

- [ ] **Step 1:** Escrever os testes:

```ts
test("abertura só na primeira visita, em areia e sem âncora", () => {
  const base = { mode: "sand" as const, hash: "", seen: false }
  assert.equal(shouldPlayIntro(base), true)
  assert.equal(shouldPlayIntro({ ...base, hash: "#suite" }), false)
  assert.equal(shouldPlayIntro({ ...base, seen: true }), false)
  assert.equal(shouldPlayIntro({ ...base, mode: "static" }), false)
})
```

```js
check("abertura roda uma vez por sessão") // 1ª visita data-intro="playing" com o h2 visível; recarregar: "done"
check("qualquer tecla pula a abertura")   // apertar Shift durante "playing": "done" em até 800 ms
check("link direto pula a abertura")      // /#suite: "done"
```

- [ ] **Step 2:** `pnpm test`; `pnpm build; pnpm verify`. Esperado: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `pnpm test && pnpm build && pnpm verify`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: abertura em areia`.

### Task 9: "Ver por dentro" em areia

**Files:**
- Create: `components/stage/callouts.tsx`
- Modify: `components/stage/{sand-stage.tsx,textures.ts}`, `app/portfolio.css`, `scripts/verify/portfolio.mjs`

**Interfaces:**
- Consumes: `layerFrame`, `layersOf`, `SandEngine`, `useStage().inside`.
- Produces: `drawLayer(input: { aspect: number; number: 2 | 3 | 4; layer: Layer; accent: string; fonts: { mono: string; sans: string } }): HTMLCanvasElement`; `Callouts(props: { layers: Layer[]; frames: Frame[] })`.

Peças na ordem `[tela, camada 2, camada 3, camada 4]`, `solid: true`, em `layerFrame` 0 a 3; a primeira fica por cima. Desenho das camadas como em `layerTexture` do mockup: 1280 px de largura, título a 61 % da altura, blocos de 66 % a 93 %, blocos da camada 2 na cor de destaque. Entrada e saída em 1800 ms; o modo continua ao mudar de projeto. Legendas presas em `origin + axisX`. No computador a `ol.layers` fica só para leitor de tela e as legendas têm `aria-hidden`; no celular as legendas somem, a lista aparece e o seletor desce para 50 % da altura.

- [ ] **Step 1:** Acrescentar as verificações:

```js
check("camadas em areia")        // "Ver por dentro": "tavvi:0:inside"; 4 legendas visíveis; Escape volta a "tavvi:0:flat"
check("modo segue entre projetos") // por dentro, rolar até #quarto: "quarto:0:inside"
check("camadas no celular")      // 390×844: legendas escondidas, 4 itens da lista visíveis
check("redimensionar por dentro") // 1440×900 → 390×844: segue inside, legendas somem, scrollWidth <= clientWidth
```

- [ ] **Step 2:** `pnpm build; pnpm verify`. Esperado: FAIL nas novas.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** `pnpm typecheck && pnpm lint && pnpm build && pnpm verify`. Esperado: PASS.
- [ ] **Step 5:** Commit: `feat: ver por dentro em areia`.

### Task 10: Verificação final e entrega

**Files:**
- Modify: nada, salvo correções do que falhar.

- [ ] **Step 1:** `pnpm lint; pnpm typecheck; pnpm test; pnpm build; pnpm verify`. Esperado: tudo PASS, ou só as falhas anotadas na Task 1.
- [ ] **Step 2:** Medir quadros por segundo em repouso (1,5 s de `requestAnimationFrame`) em 1440×900 e 390×844, plano e por dentro. Esperado: ≥ 55 nesta máquina (os 60 do desenho, com folga de medição).
- [ ] **Step 3:** Montar folhas de contato dos nove projetos, plano e por dentro, nos dois tamanhos, e olhar cada uma. Enviar para quem pediu.
- [ ] **Step 4:** Relatar as pendências de "Antes de publicar" do desenho: textos e nomes das camadas, repositórios públicos, autorização do cliente (Robô de AP) e do casal (Casamento), "ZAMAI". Confirmar que nada foi enviado ao remoto (`git log origin/master..HEAD`). Se uma autorização for negada, tirar as imagens também dos commits locais antes de qualquer envio.
