# Portfólio em Areia — desenho

Referência visual e de comportamento: `mockups/portfolio-areia.html` (fontes em `mockups/src/`). Este documento vale sobre o mockup quando os dois divergirem. Substitui o visual descrito em `2026-11-10-portfolio-showcase-design.md`.

## Intenção

Trocar a página atual por um portfólio autoral, limpo e interativo, que mostre nove projetos rodando. A ideia única é: **tudo é feito da mesma areia**. A tela de um projeto se desfaz em grãos e vira a próxima. Ao "ver por dentro", os grãos se assentam nas camadas do sistema.

Quem visita deve entender duas coisas: o que cada projeto é e como ele é feito.

## Objetivos

- Nove projetos no palco, nesta ordem: Tavvi, Quarto 3D, Ozma, Casamento, Wishlist, Robô de AP, Suite Rankup, EHFI, Pet Shop.
- Um gesto próprio e memorável, sem perder a legibilidade das telas em repouso.
- "Ver por dentro" em todos os nove.
- Funcionar em computador e celular, a 60 quadros por segundo em repouso num computador com Intel HD 4000.

## Fora do escopo

- Contato, biografia, formulários, backend, banco ou analytics.
- Alterar os apps mostrados ou refazer as capturas antigas de Suite, EHFI e Pet Shop.

## O que não pode acontecer

- Parecer uma galeria de modelo pronto.
- O efeito atrasar a leitura ou sequestrar a rolagem.
- Publicar dado real de cliente, convidado ou rotina pessoal.
- Entrar uma biblioteca 3D nova só para o efeito.

## Caminhos considerados

| Caminho | Ganho | Custo | Decisão |
| --- | --- | --- | --- |
| A. Areia | Mais autoral, imagem nítida em repouso | Um projeto por vez | **Base** |
| B. Montagem em blocos | Mostra a engenharia | Menos cinematográfica | Só a desmontagem entra, refeita em areia |
| C. Órbita de planetas | Entrada impactante | Telas só depois do clique, próxima demais das referências | Fora |

## Decisões

Marcadas com **(minha)** as que você ainda não viu ou não discutimos.

### Página

- **Abertura:** grãos sobem de uma duna, formam "ZAMAI" e viram a primeira tela. **(minha)** O texto da página aparece desde o início; qualquer rolagem, tecla ou toque pula a abertura; ela roda uma vez por sessão.
- **Palco:** **(minha)** rolagem nativa com o palco fixo. Cada projeto é uma seção; a seção visível define o que a areia forma. O mockup troca projeto pela roda do mouse; no site isso não se repete.
- **Título:** **(minha)** o `h1` continua sendo "Showcase de projetos", visível só para leitor de tela; cada projeto é um `h2`.
- **Trilho:** nove nomes no rodapé, como âncoras (`#tavvi`, `#quarto`...).
- **Por projeto:** nome, categoria, uma frase, tecnologias, botões "Ver por dentro", "Abrir ao vivo" (quando houver) e **(minha)** "Código".
- **Arquivo:** **(minha)** os oito projetos de "Outros projetos" continuam, depois do palco, como lista tipográfica quieta.
- **Tema:** **(minha)** só escuro. O botão de tema sai; a página 404 passa a usar as cores escuras.

### Telas

- Um seletor troca a tela do projeto, com a mesma transição de areia, mais curta.
- O mouse varre a areia; ela volta sozinha em cerca de um segundo.
- **(minha)** Clicar na tela abre a imagem em tamanho cheio no visor atual (diálogo com anterior e próxima). Sem isso, textos pequenos ficam ilegíveis.
- **(minha)** O Tavvi original entra como última opção do seletor do Tavvi, "Versão original": painel e celular compostos como as outras telas. Nesse estado, "Código" aponta para `tavvi-legacy`. A tela de identificadores fica só no visor.
- Suite, EHFI e Pet Shop: todas as imagens que o site mostra hoje continuam, as que não couberem no seletor ficam no visor.

### Ver por dentro

- O botão desfaz a tela em areia e assenta os grãos em quatro camadas isométricas: interface (a própria tela), duas camadas do projeto (por exemplo, Regras e Dados) e Entrega (tecnologias).
- Cada camada tem de dois a quatro blocos com rótulo. No computador, legendas ao lado de cada camada; no celular, a lista vem no texto do projeto.
- O botão vira "Voltar à tela"; `Esc` também volta. Trocar de projeto mantém o modo aberto, e as camadas se transformam nas do próximo.

### Celular

- Palco na metade de cima, texto embaixo, trilho reduzido a traços com área de toque de pelo menos 44 px.
- **(minha)** Arrastar na vertical rola a página; arrastar na horizontal sobre o palco varre a areia.

### Acessibilidade e reserva

- Todo o conteúdo existe em HTML gerado no servidor. O canvas é enfeite (`aria-hidden`), e cada tela tem um texto alternativo real.
- Movimento reduzido: sem abertura e sem areia; troca por esmaecimento curto.
- Sem WebGL2 ou com contexto perdido: imagens comuns no mesmo lugar, e "Ver por dentro" mostra a lista das camadas.
- Teclado alcança seções, seletor, botões e visor, com foco visível.

### Como é feito

- Componente de cliente para o palco, com WebGL2 próprio, como no mockup. Conteúdo em componentes de servidor. `motion` só para o que é DOM.
- Densidade de pixel limitada a 1,5; grãos parados não são desenhados; a animação pausa com a aba oculta ou o palco fora da tela.
- Carregar só as imagens do projeto atual e dos vizinhos.
- Fontes por `next/font`: Instrument Serif, Unbounded, Inter Tight e JetBrains Mono.
- **(minha)** As telas usadas são convertidas para WebP (1280 px no computador, 420 px no celular) em `public/cases/web/`. Os PNG das capturas novas saem de `public/` para `captures/`, fora do git, e os roteiros passam a gravar lá. Os PNG antigos, já versionados, ficam onde estão.
- Atualizar JSON-LD, `llms.txt`, metadados e sitemap com os nove projetos.
- Ler o guia correspondente em `node_modules/next/dist/docs/` antes de escrever código Next.

## Conteúdo

A fonte é `mockups/src/projects.mjs` (nome, categoria, frase, tecnologias, camadas e telas de cada projeto). Ao construir, vai para `lib/portfolio-data.ts`.

As frases, os nomes das camadas e os nomes "Casamento" e "Robô de AP" são **rascunhos meus**.

## Antes de publicar (depende de você)

1. Revisar os textos e os nomes das camadas.
2. Confirmar quais repositórios são públicos; os privados ficam sem o botão "Código".
3. Robô de AP: confirmar que o cliente permite mostrar o projeto.
4. Casamento: as telas mostram os nomes do casal; confirmar que eles permitem.
5. Tavvi: usar só telas do restaurante fictício Nori.
6. A abertura e o cabeçalho mostram "ZAMAI". O desenho anterior proibia nome pessoal; confirmar que agora pode.

## A cargo de quem implementa

Divisão em arquivos, tempos e curvas das animações, tamanho dos grãos, detalhes das legendas e testes.
