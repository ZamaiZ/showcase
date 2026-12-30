# Evidências dos projetos — desenho curto

## Intenção

Atualizar o showcase com os trabalhos recentes (Ozma, Tavvi App, Wedding, Wishlist, 3D e Markinvest) usando capturas atuais dos apps rodando, que possam ser refeitas quando um app mudar. Suite Rankup, EHFI e Petshop mantêm as capturas e referências atuais.

## Objetivos

- Capturas em desktop (1440×900) e celular (390×844) para cada app.
- Telas com login feitas no ambiente local, com dados fictícios.
- Um comando por app gera as capturas.

## Fora do escopo

- Mudar o layout do showcase ou `lib/portfolio-data.ts`. A exibição é decidida depois que houver telas.
- Alterar o código dos apps capturados.
- Publicar dados reais de convidados, clientes ou rotina pessoal.

## Caminhos considerados

| Caminho | Vantagem | Custo |
| --- | --- | --- |
| A. Tudo local | Seguro e repetível | Exige preparar cada app, inclusive os sem login |
| B. Produção com login do dono | Rápido | Expõe dados reais |
| **C. Híbrido (escolhido)** | Seguro nas telas logadas, simples nas abertas | Dois ambientes de origem |

## Decisões

- **Origem:** telas abertas vêm da produção; telas com login ou convite vêm do local.
- **Formato:** PNG em `public/cases/<projeto>/NN-<tela>-<viewport>.png`. O `next/image` converte na entrega. As capturas antigas ficam onde estão.
- **Ferramenta:** `playwright-core` como dependência de desenvolvimento, usando o Microsoft Edge já instalado. Roteiros em `scripts/capture/`.
- **Trava de segurança:** o roteiro aborta se o Supabase configurado no app não for `127.0.0.1` ou `localhost`.
- **Credenciais:** conta `admin@example.test` com senha aleatória a cada execução, sem gravar em arquivo.
- **Dados do banco local:** o roteiro cria os dados de demonstração e os remove ao terminar. Os dados que já existiam ficam como estavam.

## Piloto: Wedding

Todas as telas de convidado exigem um convite, e um convite de produção é de uma pessoa real. Por isso o Wedding é capturado inteiro no ambiente local.

| Área | Telas |
| --- | --- |
| Convidado | acesso sem convite, envelope, confirmação de presença, lista de presentes, presente aberto |
| Noivos | login, painel, itens, convites |

As cenas da abertura com fotos do casal ficam de fora. Os presentes de exemplo recebem ilustrações simples, feitas para a demonstração.

## A cargo de quem implementa

Seletores, tempos de espera das animações e o conteúdo exato dos dados fictícios.

## Depois do piloto

Aprovado o resultado do Wedding, o mesmo formato se repete em Wishlist, Ozma, Tavvi, Markinvest e 3D.
