# Portfólio Película: plano de implementação

> Execução nativa nesta sessão (superpowers:executing-plans), escolhida por Eduardo. Commit e push na `master`.

**Goal:** trocar a página em areia pela Película, em português e inglês.

**Architecture:** o servidor entrega todo o texto e o código já colorido. Um componente cliente monta o motor, que transforma a rolagem em posição de cena, de câmera e de fundo. As contas ficam em funções puras testadas.

**Tech Stack:** Next.js 16.4.4, React 19, TypeScript, Shiki, `node --test`, Playwright com Edge.

**Spec:** `docs/superpowers/specs/2026-12-30-portfolio-pelicula-design.md`

## Global Constraints

- Sem dependências novas.
- Só `transform`, `opacity` e propriedades de cor mudam durante a rolagem.
- Todo texto existe em português e inglês.
- Sem e-mail pessoal e sem texto provisório.
- Contraste mínimo de 4,5:1.

## Review Focus

- Troca rápida de um projeto a outro pelo menu: a cena de destino deve aparecer pronta, sem atravessar as anteriores (Tarefa 4).
- Janela redimensionada no meio de um passo: a imagem de fundo continua cobrindo a tela (Tarefa 2).
- Imagem que não carrega: o texto continua legível sobre o bordô (Tarefa 4).
- Visitante com movimento reduzido: todos os passos acessíveis, sem animação (Tarefa 4).
- Trecho de código mais largo que o celular: quebra de linha, sem rolagem horizontal da página (Tarefa 3).

### Tarefa 1: conteúdo

**Files:** criar `lib/pelicula/textos.ts`, `lib/pelicula/codigo.ts`; testar em `tests/pelicula-conteudo.test.mts`.

**Produces:** `type Par = readonly [string, string]`; `type ProjetoId`; `PROJETOS: Projeto[]`; `AREAS`; `UI`; `TRECHOS: Record<ProjetoId, Trecho[]>`, com `Trecho = { arquivo, codigo, destaque: number[], motivo: Par }`.

- [x] Teste: nove projetos na ordem; cinco passos e cinco trechos por projeto; todo par com os dois idiomas; linhas em destaque existentes; nenhuma linha acima de 68 caracteres.
- [x] Comparar cada linha dos trechos com os arquivos dos repositórios locais.

### Tarefa 2: contas de rolagem e câmera

**Files:** criar `lib/pelicula/rolagem.ts`, `lib/pelicula/planos.ts`, `lib/pelicula/tons.ts`; testar em `tests/pelicula-rolagem.test.mts`.

**Produces:** `posicao(topos: number[], altura: number, estreito: boolean): number`; `enquadrar(plano, proporcao, largura, altura): { x, y, escala }`; `misturar(planos: Plano[], q: number): Camada[]`; `PLANOS: Record<ProjetoId, Plano[]>` (seis por projeto).

- [x] Teste: `posicao` vai de 0 a 4 sem voltar; `enquadrar` cobre a tela em 1440×900, 375×812 e 980×1758 para qualquer foco; `misturar` devolve uma camada quando a imagem é a mesma e duas quando muda; todo arquivo citado em `PLANOS` existe.

### Tarefa 3: página no servidor

**Files:** criar `components/pelicula/pagina.tsx`, `trecho.tsx`, `pelicula.css`, `app/en/page.tsx`; alterar `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `app/sitemap.ts`, `lib/site.ts`, `lib/structured-data.ts`, `public/llms.txt`, `README.md`.

**Produces:** `<Pagina lingua={0 | 1} />`.

- [x] Teste em `tests/discovery.test.mts`: JSON-LD com nove projetos e uma pessoa; `llms.txt` cita os nove; nenhum e-mail.

### Tarefa 4: motor e cenas

**Files:** criar `components/pelicula/palco.tsx`, `motor.ts`, `cenas/base.ts` e um arquivo por projeto em `cenas/`.

**Produces:** `iniciar(raiz: HTMLElement, lingua: 0 | 1): () => void`; `type Cena = (el: HTMLElement, i: Idioma) => (f: number, direto: boolean) => void`.

- [x] A função devolvida por `iniciar` remove ouvintes e quadros pendentes.

### Tarefa 5: retirar a areia

**Files:** remover `components/portfolio/`, `components/stage/`, `lib/stage/`, `lib/portfolio-data.ts`, `app/portfolio.css` e os testes ligados a eles.

- [x] `git grep` não encontra referência aos arquivos removidos.

### Tarefa 6: verificação

**Files:** reescrever `scripts/verify/portfolio.mjs`.

- [x] Verificar no navegador: sem JavaScript; português e inglês; sem rolagem horizontal; fundo diferente em cada passo; menu; toque na figura; caminho de decisão; movimento reduzido; página 404.
- [x] `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm verify`.
- [x] Commit e push na `master`.
