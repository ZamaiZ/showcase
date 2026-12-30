# Portfólio de Eduardo Zamai

Nove projetos explicados passo a passo, com trechos do código. Português em `/` e inglês em `/en`.

## Como funciona

- O servidor entrega todo o texto e o código já colorido. A página continua legível sem JavaScript.
- `components/pelicula/motor.ts` transforma a rolagem em posição de cena, de câmera e de fundo. Só desenha enquanto algo se move.
- Cada projeto tem uma cena própria em `components/pelicula/cenas/`.
- Com movimento reduzido, os passos trocam sem animação.

## Onde alterar

- `lib/pelicula/textos.ts`: textos nos dois idiomas, links e tecnologias.
- `lib/pelicula/codigo.ts`: trecho, arquivo de origem, linhas em destaque e motivo de cada passo.
- `lib/pelicula/planos.ts`: imagem, foco, aproximação e desfoque do fundo de cada passo.
- `public/cases/web/`: telas dos projetos, geradas por `pnpm cases:optimize`.
- `public/pelicula/`: imagens dos fundos. A versão `-b` é a cópia desfocada. As figuras anatômicas seguem `LICENSE.txt`.

## Tecnologias

Next.js App Router, React, TypeScript e Shiki. Não há banco de dados nem API.

## Verificação

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm verify
```

`pnpm verify` abre o build no Edge e confere as duas línguas, o celular, os fundos, o menu, as cenas e a página sem JavaScript.

## Desenvolvimento local

Instale as dependências com pnpm e inicie o servidor de desenvolvimento:

```bash
pnpm install
pnpm dev
```

Abra `http://localhost:3000`.

## Publicação na Vercel

O aplicativo Next.js está na raiz deste repositório. `vercel.json` já declara `framework: nextjs`. Nas configurações do projeto Vercel, use:

- **Framework Preset:** Next.js
- **Root Directory:** raiz do repositório (`.`)
- **Build Command:** padrão do Next.js ou `pnpm build`
- **Output Directory:** padrão do Next.js; deixe sem substituição manual

Não configure `public/` como diretório de saída. A Vercel aplica mudanças de configuração no próximo deploy; cada nova publicação do branch de produção usa a configuração versionada.
