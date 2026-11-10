# Showcase

Portfólio estático e interativo para apresentar projetos de software e telas dos sistemas desenvolvidos.

## Conteúdo

- Quatro cases em destaque: TAVVI, Suite Rankup, EHFI e Petshop Management.
- TAVVI reúne as versões Legacy e App; cada versão aponta para seu repositório.
- Um arquivo compacto reúne outros projetos públicos.
- As telas dos cases abrem em uma galeria ampliada com navegação entre imagens.
- Rotas inexistentes recebem uma página 404 própria, com acesso direto aos projetos.

## Tecnologias

- Next.js App Router e React
- TypeScript
- Tailwind CSS e shadcn/ui com Base UI
- Motion para animações e transições
- Lucide para ícones

O conteúdo é estático. A aplicação não usa banco de dados, API ou serviço de persistência.

## Atualizar projetos e imagens

- Edite nomes, descrições, categorias e repositórios em `lib/portfolio-data.ts`.
- Coloque as capturas locais em `public/cases/` e registre o caminho, texto alternativo e dimensões em `lib/portfolio-data.ts`.
- Não associe capturas de uma versão a outra. O TAVVI App ainda não tem capturas próprias neste projeto.

## Descoberta

- `app/robots.ts` libera o conteúdo público para rastreadores e referencia o sitemap.
- `app/sitemap.ts` publica a URL canônica da página inicial.
- `public/llms.txt` lista o conteúdo e os repositórios apresentados.
- `lib/structured-data.ts` produz o JSON-LD a partir dos dados estáticos do portfólio.
- `app/not-found.tsx` e `components/not-found/` definem a experiência visual para rotas inexistentes.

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

