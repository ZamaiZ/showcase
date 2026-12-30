# Portfólio Película

Substitui a versão em areia. Aprovado por Eduardo Zamai em 30/12/2026 a partir da prévia C · Película, com os ajustes descritos aqui.

## Intenção

Apresentar Eduardo Zamai como desenvolvedor full-stack a recrutadores de empresas no exterior. Quem avalia deve entender, sem esforço, o que cada projeto faz, como foi construído e onde está o código que comprova isso.

## Objetivos

- Nove projetos em destaque: Tavvi, Quarto 3D, Ozma, Casamento, Wishlist, Robô de AP, Suite Rankup, EHFI e Pet Shop.
- Uma forma de explicação própria por projeto, em cinco passos movidos pela rolagem.
- Em cada passo: explicação, trecho real do código, caminho do arquivo, linhas decisivas em destaque e o motivo da decisão.
- Fundo que muda a cada passo e é feito do próprio assunto: o prato e a comanda do Tavvi, a planta do quarto, a anatomia, o mapa, as telas do sistema.
- Bordô escuro e suave como fio condutor; cada projeto muda o tom de destaque.
- Português em `/` e inglês em `/en`, com o mesmo conteúdo.

## Não objetivos

Blog, formulário de contato, painel de edição, som, tema claro.

## O que faria o resultado falhar

- Texto difícil de ler por causa do fundo ou do movimento.
- Frases de impacto no lugar de explicação.
- Vermelho saturado; aparência sensual em excesso.
- Partículas, ou mecânicas dos outros projetos (envelope, lacre, cortina, areia).
- Afirmação que o código não sustenta. Dados inventados aparecem como “Valores de exemplo”.

## Caminhos considerados

1. **Página estática em React com um motor próprio de rolagem (escolhido).** O texto chega pronto no HTML e o motor só altera `transform` e `opacity`. Exige manter um motor pequeno.
2. Animar tudo com a biblioteca Motion. Menos código próprio, mas nove cenas com desenho em canvas, SVG e câmera ficariam espalhadas em muitos componentes e renderizariam o React a cada quadro.
3. Vídeo pré-renderizado por projeto. Mais controle visual, porém pesado, sem texto selecionável, sem tradução e sem interação.

## Estrutura da página

1. Abertura: nome, função, uma explicação curta. O fundo alterna devagar entre planos dos projetos.
2. Lista dos nove projetos. O fundo acompanha a linha apontada ou, na rolagem, a linha mais próxima do centro.
3. Para cada projeto: **chegada** (a câmera encontra a tela; nome, resumo, tecnologias, links) e **explicação** (cena fixa ao lado de cinco passos).
4. Onde cada conhecimento aparece.
5. Contato: GitHub. E-mail e LinkedIn entram quando Eduardo informar os endereços; até lá não há texto provisório na página.

## Fundo

Uma camada fixa atrás de tudo, com um grupo por seção. Cada projeto tem seis planos: a chegada e os cinco passos. Um plano define imagem, ponto de foco, aproximação e desfoque.

- Entre planos da mesma imagem, a câmera se desloca. Entre imagens diferentes, há fusão.
- Entre projetos, a imagem some no bordô e a próxima surge dele.
- Durante a leitura de um passo há só um deslocamento lento, ligado à rolagem.
- O lado do texto recebe uma sombra que garante a leitura; a luz fica do lado da cena.
- O desfoque usa uma cópia pequena já desfocada, sem `filter` em tempo real.

## Restrições

- Next.js 16.4.4 e React 19, sem dependências novas.
- Contraste mínimo de 4,5:1 nos textos.
- Funciona a 1440×900 e a 375×812, sem rolagem horizontal.
- `prefers-reduced-motion`: sem câmera nem fusão; os passos trocam direto.
- Sem JavaScript, todos os textos e códigos continuam legíveis.
- Desenha apenas enquanto algo se move.
- Nenhum e-mail pessoal na página ou nos dados estruturados.
- A figura anatômica mantém o crédito CC BY-SA 4.0.

## Fica a cargo de quem constrói

Tempos exatos, enquadramento de cada plano, tamanho das letras e ajuste de cada cena no celular.
