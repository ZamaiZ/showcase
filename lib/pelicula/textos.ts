/** Textos do site. Cada par é [português, inglês]. Tudo aqui foi conferido no código dos projetos. */
export type Par = [string, string]
export type Lingua = 0 | 1
export type ProjetoId = "tavvi" | "quarto" | "ozma" | "casamento" | "wishlist" | "robo" | "suite" | "ehfi" | "petshop"

export type Projeto = {
  id: ProjetoId
  nome: string
  tipo: Par
  telas: [string, string, string]
  stack: string[]
  site: string | null
  codigo: string
  sobre: Par
  forma: Par
  nota?: Par
  passos: { titulo: Par; texto: Par }[]
}

export const GITHUB = "https://github.com/ZamaiZ"
const GH = 'https://github.com/ZamaiZ/'

export const UI = {
  papel: ['Desenvolvedor full-stack', 'Full-stack developer'],
  intro: [
    'Este site mostra nove projetos e explica como cada um foi construído. Cada explicação usa um formato próprio, escolhido para o tipo de problema que o projeto resolve.',
    'This site shows nine projects and explains how each one was built. Each explanation uses its own format, chosen for the kind of problem the project solves.',
  ],
  verProjetos: ['Ver a lista de projetos', 'See the project list'],
  contato: ['Contato', 'Contact'],
  projetos: ['Projetos', 'Projects'],
  nove: ['Os nove projetos', 'The nine projects'],
  noveSub: [
    'Escolha um projeto para ir direto à explicação, ou continue rolando para ver todos em ordem.',
    'Pick a project to go straight to its explanation, or keep scrolling to see them all in order.',
  ],
  site: ['Abrir o site', 'Open the site'],
  codigo: ['Ver o código', 'View the code'],
  semSite: ['Sem site público', 'No public site'],
  feito: ['Feito com', 'Built with'],
  ilustra: ['Valores de exemplo', 'Sample values'],
  onde: ['Onde cada conhecimento aparece', 'Where each skill appears'],
  ondeSub: ['A tabela liga cada área de trabalho aos projetos em que ela foi usada.', 'This table links each area of work to the projects where it was used.'],
  contatoSub: [
    'Procuro uma vaga de desenvolvedor full-stack em equipe internacional. O código dos projetos está no GitHub.',
    'I am looking for a full-stack developer role on an international team. The code for these projects is on GitHub.',
  ],
  credito: [
    'Figura anatômica do Ozma derivada de BodyParts3D (DBCLS, CC BY-SA 2.1 JP) e Z-Anatomy (CC BY-SA 4.0), compartilhada sob CC BY-SA 4.0.',
    'Ozma anatomical figure derived from BodyParts3D (DBCLS, CC BY-SA 2.1 JP) and Z-Anatomy (CC BY-SA 4.0), shared under CC BY-SA 4.0.',
  ],
  porque: ['Por que assim', 'Why this way'],
  menu: ['Abrir a lista de projetos', 'Open the project list'],
  pular: ['Ir para o conteúdo', 'Skip to content'],
} satisfies Record<string, Par>

export const PROJETOS: Projeto[] = [
  {
    id: 'tavvi', nome: 'Tavvi', tipo: ['Plataforma para restaurantes', 'Restaurant platform'],
    telas: ['tavvi/gestao', 'tavvi/cardapio', 'tavvi/fidelidade'],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Postgres', 'Vercel'],
    site: 'https://tavvi-app.vercel.app/', codigo: GH + 'tavvi-app',
    sobre: [
      'Sistema para restaurantes com três partes no mesmo aplicativo: o cardápio público, aberto pelo QR Code ou pela tag da mesa; o painel da equipe; e a administração da plataforma. Cobre cardápio, chamados de mesa, comandas, caixa, estoque, financeiro e fidelidade.',
      'A restaurant system with three parts in one application: the public menu, opened from a table QR code or tag; the staff panel; and the platform administration. It covers the menu, table calls, tabs, the cash register, stock, finance and loyalty.',
    ],
    forma: ['Corte em camadas: um pedido atravessa o sistema', 'Layer by layer: one order travels through the system'],
    passos: [
      { titulo: ['A equipe registra o pedido', 'Staff enter the order'], texto: [
        'No painel, a pessoa escolhe os itens da mesa, com variações, adicionais e observações. A tela só monta e mostra o pedido. Cada envio leva um identificador próprio, e o banco usa esse identificador para reconhecer um envio repetido.',
        'In the panel, a staff member picks the items for the table, with variants, extras and notes. The screen only builds and shows the order. Each submission carries its own identifier, which the database uses to recognise a repeated submission.'] },
      { titulo: ['O servidor valida a entrada', 'The server validates the input'], texto: [
        'Uma Server Action do Next.js recebe os dados, valida o formato e confirma qual restaurante está ativo na sessão. Em seguida, chama uma função do Postgres. O preço não faz parte do que a tela envia.',
        'A Next.js Server Action receives the data, validates its shape and confirms which restaurant is active in the session. It then calls a Postgres function. The price is not part of what the screen sends.'] },
      { titulo: ['O banco aplica as regras', 'The database applies the rules'], texto: [
        'A função confere se a pessoa pertence à equipe daquele restaurante, trava a comanda aberta da mesa ou cria uma nova e busca cada preço no cardápio. Se o mesmo envio chegar duas vezes, ela devolve o pedido que já foi gravado.',
        'The function checks that the person belongs to that restaurant’s staff, locks the table’s open tab or creates one, and reads each price from the menu. If the same submission arrives twice, it returns the order that was already saved.'] },
      { titulo: ['O caixa recebe o pagamento', 'The register takes the payment'], texto: [
        'O pagamento pode ser dividido entre formas diferentes. A função soma os itens, desconta o que já foi pago, recusa valores acima do saldo e liga o recebimento à sessão de caixa aberta. A comanda só fecha quando o saldo chega a zero.',
        'A payment can be split across different methods. The function adds up the items, subtracts what has been paid, refuses amounts above the balance and links the payment to the open register session. The tab only closes when the balance reaches zero.'] },
      { titulo: ['O fechamento gera os pontos', 'Closing the tab earns the points'], texto: [
        'Quando a comanda fecha, um gatilho do banco calcula a fidelidade. Ele verifica se há um cliente vinculado, se o programa está ativo e se o consumo atingiu o mínimo. Depois registra o crédito em um extrato, que aceita um único crédito por comanda.',
        'When the tab closes, a database trigger works out the loyalty points. It checks for a linked customer, an active programme and the minimum spend. It then records the credit in a ledger that accepts only one credit per tab.'] },
    ],
  },
  {
    id: 'quarto', nome: 'Quarto 3D', tipo: ['Ambiente 3D no navegador', '3D environment in the browser'],
    telas: ['quarto/porta', 'quarto/cima', 'quarto/edicao'],
    stack: ['Three.js', 'TypeScript', 'WebGL', 'Vite'],
    site: 'https://3d-sand-ten.vercel.app/', codigo: GH + '3d',
    sobre: [
      'Um quarto em 3D que abre no navegador. A pessoa troca de vista, muda acabamentos, escolhe entre cinco cenas de luz e move os móveis. Paredes, móveis e texturas são gerados por código; em execução, a única biblioteca é o Three.js.',
      'A 3D bedroom that opens in the browser. People can switch views, change finishes, pick one of five lighting scenes and move the furniture. Walls, furniture and textures are generated by code; Three.js is the only runtime library.',
    ],
    forma: ['Planta técnica: do desenho ao quadro na tela', 'Floor plan: from drawing to rendered frame'],
    passos: [
      { titulo: ['O cômodo em metros', 'The room in metres'], texto: [
        'O quarto tem 3,5 × 3,6 m, com 2,8 m de altura. Cada parede é uma forma plana que ganha espessura, com os vãos da porta e da janela já recortados. Cômodo e móveis usam a mesma unidade, então as proporções são sempre compatíveis.',
        'The room is 3.5 × 3.6 m and 2.8 m high. Each wall is a flat shape given thickness, with the door and window openings already cut out. Room and furniture share the same unit, so their proportions always match.'] },
      { titulo: ['Cada móvel é um registro', 'Each piece of furniture is a record'], texto: [
        'O registro guarda a área ocupada no piso, os materiais aceitos, se a peça bloqueia passagem e a função que a constrói. A escrivaninha ocupa 1,9 × 0,7 m. Os objetos sobre ela são ligados à mesa e acompanham quando ela é movida ou girada.',
        'The record holds the floor area, the accepted materials, whether the piece blocks others and the function that builds it. The desk takes 1.9 × 0.7 m. The objects on it are attached to the desk and follow when it is moved or rotated.'] },
      { titulo: ['Mover sem atravessar', 'Moving without overlap'], texto: [
        'Neste exemplo, a cadeira é arrastada para cima da cama. O editor compara as duas áreas pelo teorema dos eixos separadores, que funciona com peças giradas. Como o destino está ocupado, ele tenta deslizar em um eixo por vez e usa a primeira posição livre.',
        'In this example, the chair is dragged onto the bed. The editor compares the two areas with the separating axis theorem, which also works for rotated pieces. Since the target is taken, it tries sliding along one axis at a time and uses the first free position.'] },
      { titulo: ['A luz é um estado salvo', 'Lighting is saved state'], texto: [
        'Cinco cenas prontas definem a intensidade e a temperatura de cor de cada fonte. Uma mesma fonte pode controlar o brilho do material, a luz emitida, o halo e o feixe visível. As sombras só são recalculadas quando algo muda.',
        'Five preset scenes define the intensity and colour temperature of each source. A single source can control the material glow, the emitted light, the halo and the visible beam. Shadows are recalculated only when something changes.'] },
      { titulo: ['Desenhar só o necessário', 'Drawing only what is needed'], texto: [
        'Com a cena parada, o programa desenha um quadro de segurança a cada 250 ms. Em movimento, a meta é de 18 ms por quadro. Se o tempo passar disso, a resolução cai em degraus, de 100% até 70%, e volta ao normal quando o movimento termina.',
        'When the scene is still, the program draws one safety frame every 250 ms. In motion, the target is 18 ms per frame. If frames take longer, the resolution steps down from 100% to 70%, then returns to normal when the movement ends.'] },
    ],
  },
  {
    id: 'ozma', nome: 'Ozma', tipo: ['Rotina, refeições e treino', 'Routine, meals and training'],
    telas: ['ozma/hoje', 'ozma/musculos', 'ozma/refeicoes'],
    stack: ['React', 'TypeScript', 'WebGL2', 'Supabase', 'Vite'],
    site: 'https://ozma-app-mocha.vercel.app', codigo: GH + 'ozma',
    sobre: [
      'Aplicativo de rotina pessoal: tarefas essenciais do dia, água, sono, refeições e treino, com entrada por passkey. A tela de treino mostra um corpo com 42 músculos, que pode ser girado, aproximado e tocado.',
      'A personal routine app: daily essentials, water, sleep, meals and training, with passkey sign-in. The training screen shows a body with 42 muscles that can be rotated, zoomed and tapped.',
    ],
    forma: ['Figura anatômica: como a imagem sabe onde está cada músculo', 'Anatomical figure: how the image knows where each muscle is'],
    passos: [
      { titulo: ['Uma imagem guarda o relevo', 'One image stores the shading'], texto: [
        'O primeiro arquivo contém apenas claro e escuro. A cor não está nele: é aplicada depois, pelo programa. Assim, a mesma imagem atende ao tema claro, ao tema escuro e aos níveis de treino.',
        'The first file holds only light and dark. It contains no colour: the program applies it later. The same image therefore serves the light theme, the dark theme and the training levels.'] },
      { titulo: ['Outra imagem guarda números', 'Another image stores numbers'], texto: [
        'O segundo arquivo tem o mesmo tamanho e registra, em cada ponto, o número do músculo que está ali. Tendões e ossos têm uma marca própria. Esse arquivo não aparece no aplicativo; aqui, cada número ganhou uma cor para ficar visível.',
        'The second file has the same size and records, at each point, the number of the muscle there. Tendons and bones have their own mark. The app never displays this file; here, each number has been given a colour to make it visible.'] },
      { titulo: ['As duas imagens são combinadas', 'The two images are combined'], texto: [
        'Para cada ponto, o programa lê o número, encontra a cor daquele músculo e a multiplica pelo relevo. O nível de cada músculo vem das séries concluídas. Nesta figura, os níveis de peito, ombros, braços e coxas são de exemplo.',
        'For each point, the program reads the number, finds the colour for that muscle and multiplies it by the shading. Each muscle’s level comes from completed sets. In this figure, the chest, shoulder, arm and thigh levels are samples.'] },
      { titulo: ['O toque consulta o mesmo mapa', 'A tap reads the same map'], texto: [
        'Toque em um músculo da figura. O programa lê o número daquele ponto e mostra o nome. Se o toque cair um pouco ao lado, ele procura o músculo mais próximo dentro de um raio pequeno, porque o dedo não tem a precisão do cursor.',
        'Tap a muscle in the figure. The program reads the number at that point and shows the name. If the tap lands slightly off, it looks for the nearest muscle within a small radius, because a finger is less precise than a cursor.'] },
      { titulo: ['A versão 3D repete a ideia', 'The 3D version uses the same idea'], texto: [
        'Uma ferramenta do projeto lê três arquivos do atlas Z-Anatomy, com cerca de 82 MB, e gera um modelo de 2,5 MB. Um visor próprio, em WebGL2, desenha esse modelo. Ele fica guardado no aparelho e, sem WebGL2, o aplicativo usa as imagens.',
        'A project tool reads three Z-Anatomy atlas files, about 82 MB in total, and produces a 2.5 MB model. A custom WebGL2 viewer draws it. The model is stored on the device and, without WebGL2, the app falls back to the images.'] },
    ],
  },
  {
    id: 'casamento', nome: 'Casamento', tipo: ['Convite, confirmação e presentes', 'Invitation, RSVP and gifts'],
    telas: ['casamento/lista', 'casamento/confirmacao', 'casamento/painel'],
    stack: ['React', 'TypeScript', 'Motion', 'Supabase', 'Vercel Functions'],
    site: 'https://wedding-zamai-ez.vercel.app/', codigo: GH + 'wedding',
    sobre: [
      'Site de casamento com convite animado, confirmação de presença por família, lista de presentes e painel para os noivos. A lista mostra em tempo real o que ainda está disponível, sem revelar quem escolheu cada presente.',
      'A wedding site with an animated invitation, RSVP by family, a gift list and a panel for the couple. The list shows in real time what is still available, without revealing who chose each gift.',
    ],
    forma: ['Diagrama de sequência: dois convidados, um presente', 'Sequence diagram: two guests, one gift'],
    passos: [
      { titulo: ['Dois pedidos quase ao mesmo tempo', 'Two requests at almost the same time'], texto: [
        'Ana e Bruno abrem a lista e veem a mesma cafeteira disponível. Os dois tocam em reservar. Cada navegador envia o código do convite, o presente escolhido e uma chave única daquela tentativa.',
        'Ana and Bruno open the list and see the same coffee maker available. Both tap reserve. Each browser sends the invitation code, the chosen gift and a key that is unique to that attempt.'] },
      { titulo: ['A API confere cada pedido', 'The API checks each request'], texto: [
        'Uma função na Vercel valida os campos, descarta envios de robôs por um campo escondido e aceita até cinco tentativas por hora para cada IP. A chave com acesso total ao banco existe apenas nesse servidor.',
        'A Vercel function validates the fields, discards bot submissions through a hidden field and accepts up to five attempts per hour for each IP. The key with full database access exists only on that server.'] },
      { titulo: ['O banco atende um de cada vez', 'The database serves one at a time'], texto: [
        'A função do banco confere o convite e a presença confirmada. Depois, altera o presente somente se ele ainda estiver disponível. O Postgres põe as duas alterações em fila: Ana recebe a confirmação e Bruno recebe o aviso de que o item já foi escolhido.',
        'The database function checks the invitation and the confirmed RSVP. It then updates the gift only if it is still available. Postgres queues the two updates: Ana gets the confirmation and Bruno is told that the item has been taken.'] },
      { titulo: ['Um reenvio não cria outra reserva', 'A resend does not create a second booking'], texto: [
        'Se a internet de Ana cair antes da resposta, o pedido pode ser enviado de novo com a mesma chave. O banco reconhece a tentativa e devolve o mesmo resultado, sem gravar uma segunda reserva.',
        'If Ana’s connection drops before the reply, the request can be sent again with the same key. The database recognises the attempt and returns the same result, without saving a second booking.'] },
      { titulo: ['Os outros convidados são avisados', 'The other guests are notified'], texto: [
        'O banco publica uma mensagem com dois dados: qual presente mudou e a nova situação. Nome e telefone não são enviados. Quando alguém volta para a aba ou se reconecta, o navegador busca a lista atualizada.',
        'The database publishes a message with two values: which gift changed and its new status. Names and phone numbers are not sent. When someone returns to the tab or reconnects, the browser fetches the current list.'] },
    ],
  },
  {
    id: 'wishlist', nome: 'Wishlist', tipo: ['Caderno de desejos', 'Personal wish list'],
    telas: ['wishlist/desejos', 'wishlist/visao', 'wishlist/item'],
    stack: ['React', 'TypeScript', 'Supabase', 'PWA', 'Vercel Functions'],
    site: 'https://wishlist-zamai.vercel.app/', codigo: GH + 'wishlist',
    sobre: [
      'Caderno de desejos com foto, preço, link, categoria e prioridade. Calcula os totais, importa listas em Markdown e pode ser instalado no celular. Ao receber o link de uma loja, tenta preencher nome, preço e foto.',
      'A wish list with photo, price, link, category and priority. It calculates totals, imports lists written in Markdown and can be installed on a phone. Given a shop link, it tries to fill in the name, price and photo.',
    ],
    forma: ['Leitura comentada: de um link até a ficha pronta', 'Annotated reading: from a link to a finished entry'],
    passos: [
      { titulo: ['O endereço é conferido antes', 'The address is checked first'], texto: [
        'O servidor vai abrir um link informado por uma pessoa, então ele precisa ser verificado. São aceitos apenas HTTP e HTTPS, nas portas padrão. Endereços de rede interna são recusados, para que ninguém use o servidor como caminho até máquinas privadas.',
        'The server is about to open a link typed by a person, so the link must be checked. Only HTTP and HTTPS on standard ports are accepted. Internal network addresses are refused, so nobody can use the server to reach private machines.'] },
      { titulo: ['A conexão usa o IP conferido', 'The connection uses the checked IP'], texto: [
        'O nome da loja é convertido em IP, o IP é verificado e a conexão é feita nesse mesmo número. Cada redirecionamento passa pela mesma verificação, com no máximo três. A leitura para em 8 segundos ou 4 MB.',
        'The shop name is resolved to an IP, the IP is checked and the connection goes to that same number. Every redirect goes through the same check, with a limit of three. Reading stops at 8 seconds or 4 MB.'] },
      { titulo: ['Os dados são procurados em ordem', 'Data is looked up in order'], texto: [
        'Muitas lojas publicam um bloco JSON-LD para os buscadores, e ele é lido primeiro. O que faltar vem das etiquetas Open Graph. O título da página é a última opção e só vale quando há também preço ou foto, porque sozinho pode ser uma tela de bloqueio.',
        'Many shops publish a JSON-LD block for search engines, and it is read first. Anything missing comes from the Open Graph tags. The page title is the last option and only counts alongside a price or photo, because on its own it may be a blocking screen.'] },
      { titulo: ['O preço vira um número inteiro', 'The price becomes an integer'], texto: [
        'Lojas escrevem preços de formas diferentes. O código olha o último sinal: com uma ou duas casas depois dele, são centavos; com três, é milhar. O valor é guardado em centavos. Preços em outra moeda são descartados.',
        'Shops write prices in different ways. The code looks at the last separator: one or two digits after it are cents; three mean thousands. The value is stored in cents. Prices in other currencies are discarded.'] },
      { titulo: ['Só os campos vazios são preenchidos', 'Only empty fields are filled'], texto: [
        'O que a pessoa já escreveu não é substituído. Se ela trocar o link durante a leitura, a resposta antiga é ignorada. A foto é convertida para WebP, com até 1600 px de largura, e guardada no próprio aplicativo.',
        'Anything the person has already typed is kept. If they change the link while it is being read, the old response is ignored. The photo is converted to WebP, up to 1600 px wide, and stored in the app itself.'] },
    ],
  },
  {
    id: 'robo', nome: 'Robô de AP', tipo: ['Automação de contas a pagar', 'Accounts payable automation'],
    telas: ['robo/painel', 'robo/execucao', 'robo/ao-vivo'],
    stack: ['Python', 'Playwright', 'OpenCV', 'OCR', 'SQLite', 'React'],
    site: null, codigo: GH + 'rpa',
    sobre: [
      'Automação que prepara e lança autorizações de pagamento no Mega ERP. O sistema é acessado por uma área remota que entrega só a imagem da tela. O robô lê essa imagem, confere os documentos e opera mouse e teclado; um painel web acompanha a execução.',
      'An automation that prepares and enters payment authorisations in the Mega ERP. The system runs on a remote desktop that delivers only a picture of the screen. The robot reads that picture, checks the documents and operates mouse and keyboard; a web panel tracks each run.',
    ],
    forma: ['Execução quadro a quadro: o que o robô vê e decide', 'Frame by frame: what the robot sees and decides'],
    nota: ['Situação: o login foi comprovado no ambiente real. O lançamento foi conferido apenas com capturas de tela.', 'Status: login has been proven in the live environment. Payment entry has been checked against screenshots only.'],
    passos: [
      { titulo: ['Os documentos são comparados', 'The documents are compared'], texto: [
        'Antes de abrir o lançamento, o robô lê a nota fiscal e o boleto anexados. Os valores da medição, da nota e do boleto precisam ser iguais, até nos centavos, e o prestador precisa ser o fornecedor. Uma diferença tira o item da fila e registra o motivo.',
        'Before starting the entry, the robot reads the attached invoice and bank slip. The amounts on the work measurement, invoice and slip must match to the cent, and the issuer must be the supplier. Any difference removes the item from the queue and records the reason.'] },
      { titulo: ['A tela é lida como imagem', 'The screen is read as an image'], texto: [
        'O OCR devolve cada texto com a sua posição. A comparação ignora acentos, maiúsculas e espaços, que o OCR nem sempre preserva. Para localizar um rótulo, o robô exige um único resultado. Se houver nenhum ou mais de um, a etapa é interrompida.',
        'OCR returns each piece of text with its position. The comparison ignores accents, case and spacing, which OCR does not always preserve. To locate a label, the robot requires exactly one match. With none or more than one, the step stops.'] },
      { titulo: ['A dúvida pede outra leitura', 'Doubt triggers a second reading'], texto: [
        'O OCR do Windows é usado primeiro, por ser mais rápido. Se ele não confirma o valor esperado, um segundo motor, o RapidOCR, lê a tela de novo. Um valor diferente do esperado não é aceito.',
        'Windows OCR runs first because it is faster. If it does not confirm the expected value, a second engine, RapidOCR, reads the screen again. A value that differs from the expected one is not accepted.'] },
      { titulo: ['O lançamento tem onze etapas', 'The entry has eleven steps'], texto: [
        'Cada etapa tem nome, ação e, quando grava algo, uma conferência. Um erro de tela permite até cinco tentativas. Uma divergência nos dados não gasta tentativa: a execução espera a decisão da pessoa que opera o robô.',
        'Each step has a name, an action and, when it writes something, a check. A screen error allows up to five attempts. A data mismatch does not use up an attempt: the run waits for the operator’s decision.'] },
      { titulo: ['Uma gravação não é repetida', 'A write is never repeated'], texto: [
        'Antes do clique que grava no ERP, a intenção é registrada em SQLite. A partir daí, o robô só confere a tela, sem clicar de novo. Se não houver certeza do resultado, a execução termina como “incerto” e uma pessoa verifica.',
        'Before the click that writes to the ERP, the intention is recorded in SQLite. From then on, the robot only checks the screen and does not click again. If the outcome is not certain, the run ends as “uncertain” and a person checks it.'] },
    ],
  },
  {
    id: 'suite', nome: 'Suite Rankup', tipo: ['CRM, prospecção e análise de SEO', 'CRM, prospecting and SEO analysis'],
    telas: ['suite/seo', 'suite/prospeccao', 'suite/sondagem'],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'MapLibre', 'DataForSEO'],
    site: null, codigo: GH + 'suite',
    sobre: [
      'Sistema interno da Rankup. Reúne o quadro de leads, a prospecção de empresas, a análise da presença digital e o briefing de novos clientes. Ao final da análise, monta um diagnóstico que pode ser exportado em PDF.',
      'An internal system for Rankup. It brings together the lead board, business prospecting, digital presence analysis and new client briefings. At the end of the analysis, it assembles a diagnosis that can be exported as a PDF.',
    ],
    forma: ['Mapa: medir a posição de uma empresa pela cidade', 'Map: measuring a business’s ranking across a city'],
    passos: [
      { titulo: ['A posição depende do lugar', 'Ranking depends on location'], texto: [
        'No Google Maps, a mesma busca mostra resultados diferentes em cada bairro. Para medir isso, o sistema distribui pontos em volta do endereço da empresa. A malha pode ter de 3 × 3 a 11 × 11 pontos, com raio de 1 a 25 km.',
        'On Google Maps, the same search returns different results in each neighbourhood. To measure this, the system spreads points around the business address. The grid can have from 3 × 3 to 11 × 11 points, with a radius of 1 to 25 km.'] },
      { titulo: ['Cada ponto faz uma consulta', 'Each point runs one query'], texto: [
        'O sistema consulta a mesma palavra-chave em cada ponto, pela API DataForSEO, e guarda a posição encontrada. Malhas de até 5 × 5 são consultadas na hora, por padrão. As maiores vão para uma fila, em lotes de até cem.',
        'The system queries the same keyword at each point through the DataForSEO API and stores the ranking it finds. Grids up to 5 × 5 are queried immediately by default. Larger ones go to a queue, in batches of up to one hundred.'] },
      { titulo: ['Ausência e falha são diferentes', 'Absence and failure are different'], texto: [
        'O traço indica que a consulta funcionou e a empresa não apareceu. A exclamação indica que não houve resposta. Se os dois fossem tratados como iguais, uma falha técnica pareceria um resultado ruim. O ponto com falha recebe no máximo mais uma tentativa, porque cada uma é paga.',
        'A dash means the query worked and the business did not appear. An exclamation mark means there was no response. Treating both as the same would make a technical failure look like a poor result. A failed point gets at most one more attempt, because each one is paid.'] },
      { titulo: ['O progresso fica no banco', 'Progress is kept in the database'], texto: [
        'Se a pessoa fechar a aba, os pontos coletados continuam salvos e a malha pode ser retomada. Um índice único impede duas malhas ativas para a mesma palavra. Uma malha parada há mais de 45 minutos é encerrada como parcial.',
        'If the person closes the tab, the collected points stay saved and the grid can be resumed. A unique index prevents two active grids for the same keyword. A grid idle for more than 45 minutes is closed as partial.'] },
      { titulo: ['Cinco análises formam o diagnóstico', 'Five analyses make up the diagnosis'], texto: [
        'A malha faz parte da análise do perfil no Google. As outras quatro são site, presença digital, visibilidade na busca e presença em ferramentas de IA. O diagnóstico só é montado quando as cinco estão concluídas.',
        'The grid belongs to the Google profile analysis. The other four are website, digital presence, search visibility and presence in AI tools. The diagnosis is assembled only when all five are complete.'] },
    ],
  },
  {
    id: 'ehfi', nome: 'EHFI', tipo: ['Atividades físicas e agenda', 'Fitness activities and scheduling'],
    telas: ['ehfi/descoberta', 'ehfi/agenda', 'ehfi/cadastro'],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Postgres'],
    site: null, codigo: 'https://github.com/ehfitech/ehfi',
    sobre: [
      'Plataforma que liga alunos a profissionais de atividade física. O profissional publica atividades com data, local, preço e número de vagas; o aluno encontra uma atividade e reserva. Alunos, profissionais e empresas têm cadastros próprios.',
      'A platform that connects students with fitness professionals. Professionals publish activities with a date, place, price and number of places; students find an activity and book it. Students, professionals and companies each have their own sign-up.',
    ],
    forma: ['Caminho de decisão: o que acontece ao reservar uma vaga', 'Decision path: what happens when a place is booked'],
    passos: [
      { titulo: ['Sete perguntas antes de reservar', 'Seven questions before booking'], texto: [
        'O botão de reservar chama uma função do Postgres. Ela faz sete verificações, sempre na mesma ordem, e só grava a reserva se todas passarem. Use os botões ao lado do caminho para testar três situações.',
        'The booking button calls a Postgres function. It runs seven checks, always in the same order, and saves the booking only if they all pass. Use the buttons next to the path to try three situations.'] },
      { titulo: ['Quando há vaga', 'When there is a place'], texto: [
        'A função trava o registro da atividade antes de contar as reservas. Se duas pessoas pedirem a última vaga juntas, a segunda espera a primeira terminar e só então faz a contagem. Assim, a turma não passa da capacidade.',
        'The function locks the activity record before counting bookings. If two people ask for the last place together, the second waits for the first to finish and only then counts. This way, the class never exceeds its capacity.'] },
      { titulo: ['Quando o horário conflita', 'When the time conflicts'], texto: [
        'Dois horários se sobrepõem quando um começa antes de o outro terminar e termina depois de o outro começar. A função procura esse caso entre as reservas ativas do aluno. Uma trava por aluno evita conflito entre duas abas abertas.',
        'Two time slots overlap when one starts before the other ends and ends after the other starts. The function looks for this among the student’s active bookings. A lock per student prevents conflicts between two open tabs.'] },
      { titulo: ['Quando a turma está cheia', 'When the class is full'], texto: [
        'A última verificação compara as reservas ativas com a capacidade. Se não houver vaga, o banco devolve o código activity_full. O servidor converte esse código em uma mensagem que diz o que houve e sugere consultar outras sessões.',
        'The last check compares active bookings with the capacity. If no place is left, the database returns the code activity_full. The server turns that code into a message that says what happened and suggests looking at other sessions.'] },
      { titulo: ['O cadastro pode ser retomado', 'Sign-up can be resumed'], texto: [
        'O cadastro tem várias etapas e fica salvo como rascunho no servidor. O navegador guarda um código aleatório em um cookie que o JavaScript da página não lê. O banco guarda só o hash desse código, insuficiente para acessar o rascunho.',
        'Sign-up has several stages and is saved as a draft on the server. The browser keeps a random code in a cookie that page JavaScript cannot read. The database stores only the hash of that code, which is not enough to open the draft.'] },
    ],
  },
  {
    id: 'petshop', nome: 'Pet Shop', tipo: ['Gestão de loja e atendimento', 'Shop and service management'],
    telas: ['petshop/vendas', 'petshop/agenda', 'petshop/estoque'],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Postgres'],
    site: null, codigo: GH + 'petshop-management',
    sobre: [
      'Sistema para a rotina de um pet shop: agenda de serviços, clientes e animais, vendas, estoque, caixa, contas a pagar e a receber e entregas. Os dados são separados por loja.',
      'A system for the daily work of a pet shop: service scheduling, customers and pets, sales, stock, cash register, payables, receivables and deliveries. Data is kept separate for each shop.',
    ],
    forma: ['Livro de registros: uma venda e tudo o que ela altera', 'Ledger: one sale and everything it changes'],
    passos: [
      { titulo: ['Uma venda, vários registros', 'One sale, several records'], texto: [
        'Esta venda tem um produto e um banho agendado. Uma única função do banco recebe os dois e grava todos os efeitos em uma transação. Se qualquer parte falhar, nenhuma é gravada.',
        'This sale has one product and one scheduled bath. A single database function receives both and saves every effect in one transaction. If any part fails, none of it is saved.'] },
      { titulo: ['O estoque sai do lote certo', 'Stock leaves the right batch'], texto: [
        'Para produtos controlados por lote, sai primeiro o que vence antes, e lotes vencidos são ignorados. Aqui, os 3 kg vêm de dois lotes: 1,2 kg do primeiro e 1,8 kg do segundo. Se não houver quantidade suficiente, a venda é recusada.',
        'For products tracked by batch, the one that expires first goes out first, and expired batches are skipped. Here, the 3 kg come from two batches: 1.2 kg from the first and 1.8 kg from the second. If there is not enough stock, the sale is refused.'] },
      { titulo: ['O banho é ligado à venda', 'The bath is linked to the sale'], texto: [
        'A função aceita o agendamento se ele estiver pronto ou entregue, for do mesmo cliente e ainda não tiver sido cobrado. O preço vem do agendamento. Depois, ele passa para “entregue” e guarda o número da venda.',
        'The function accepts the appointment if it is ready or delivered, belongs to the same customer and has not been billed. The price comes from the appointment. It then moves to “delivered” and stores the sale number.'] },
      { titulo: ['O pagamento é distribuído', 'The payment is distributed'], texto: [
        'O Pix e o dinheiro entram como pagamentos separados. O troco só é aceito se houver valor suficiente no caixa. Os R$ 24,00 que faltam viram uma conta a receber no nome do cliente; sem cliente identificado, a venda a prazo é recusada.',
        'Pix and cash are saved as separate payments. Change is only accepted if the register holds enough money. The missing R$ 24.00 becomes a receivable in the customer’s name; without an identified customer, credit is refused.'] },
      { titulo: ['O mesmo envio não vende duas vezes', 'The same submission never sells twice'], texto: [
        'Cada venda tem uma chave e um resumo SHA-256 do conteúdo. Se o mesmo envio chegar de novo, a função devolve a venda que já existe. Se a chave se repetir com um conteúdo diferente, a operação é recusada.',
        'Each sale has a key and a SHA-256 digest of its content. If the same submission arrives again, the function returns the existing sale. If the key is reused with different content, the operation is refused.'] },
    ],
  },
]

export const AREAS: [Par, ProjetoId[]][] = [
  [['Interfaces com React e Next.js', 'Interfaces with React and Next.js'], ['tavvi', 'ozma', 'casamento', 'wishlist', 'suite', 'ehfi', 'petshop', 'robo']],
  [['Regras e transações no Postgres', 'Rules and transactions in Postgres'], ['tavvi', 'casamento', 'ehfi', 'petshop']],
  [['Atualização em tempo real', 'Real-time updates'], ['tavvi', 'ozma', 'casamento', 'wishlist', 'petshop']],
  [['Computação gráfica: Three.js e WebGL2', 'Graphics: Three.js and WebGL2'], ['quarto', 'ozma']],
  [['Automação, OCR e visão computacional', 'Automation, OCR and computer vision'], ['robo']],
  [['Integração com serviços externos', 'External service integration'], ['suite', 'wishlist']],
  [['Segurança de entrada e de acesso', 'Input and access security'], ['tavvi', 'casamento', 'wishlist', 'ehfi']],
]
