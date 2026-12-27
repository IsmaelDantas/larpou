// Baralhos, Dicas pro Larper, Plot Twists e Cultura Brasileira 2026 — LARPOU! v2
export const CUSTOM_CARDS_KEY = 'larpou_custom_cards';

export const DECKS = {
  pop: {
    id: 'pop',
    name: 'Pop & Fandom',
    shortName: 'Pop & Fandom',
    emoji: '🍿',
    color: '#DB2777',
    description: 'Divas pop, BBB, K-pop, Letterboxd, F1, Marvel e Labubu.'
  },
  shitpost: {
    id: 'shitpost',
    name: 'Shitpost & Net BR',
    shortName: 'Shitpost BR',
    emoji: '💀',
    color: '#18181B',
    description: 'Farmar aura, bebê reborn, novela das frutas, sigma e NPC.'
  },
  nichos: {
    id: 'nichos',
    name: 'Nichos Aleatórios',
    shortName: 'Nichos',
    emoji: '🎯',
    color: '#0D9488',
    description: 'Teclado mecânico, sommelier de água, bocha e pombos.'
  },
  faria_lima: {
    id: 'faria_lima',
    name: 'Faria Lima & LinkedIn',
    shortName: 'Faria Lima',
    emoji: '💼',
    color: '#2563EB',
    description: 'Coaches, cripto, herdeiros self-made e fake networking.'
  },
  cult: {
    id: 'cult',
    name: 'Cult & Esnobe',
    shortName: 'Cult',
    emoji: '🎬',
    color: '#E11D48',
    description: 'Cinéfilo de resumo, matcha, vinil e sommelier de tudo.'
  },
  ostentacao: {
    id: 'ostentacao',
    name: 'Ostentação & Subceleb',
    shortName: 'Ostentação',
    emoji: '🥂',
    color: '#D97706',
    description: 'Lifestyle fake, Europa de 4 dias e VIP de balada.'
  },
  caos: {
    id: 'caos',
    name: 'Caos Total & Absurdo',
    shortName: 'Caos',
    emoji: '🌀',
    color: '#059669',
    description: 'Viajante do tempo, gato humano, vampiro e teorias.'
  },
  boteco: {
    id: 'boteco',
    name: 'Raiz & Boteco',
    shortName: 'Boteco',
    emoji: '🍺',
    color: '#DC2626',
    description: 'Truco, síndico, churrasqueiro fiscal e tio do zap.'
  },
  custom: {
    id: 'custom',
    name: 'Deck da Galera',
    shortName: 'Galera',
    emoji: '✍️',
    color: '#475569',
    description: 'Piadas internas e larps criados por vocês.'
  }
};

export const CARDS = [
  // === 1. POP & FANDOM (12) ===
  {
    id: 'pp1',
    deck: 'pop',
    title: 'Stan de diva pop fiscal de chart da Billboard',
    difficulty: 'Fácil',
    topic: 'O que define um artista realmente grande hoje em dia?',
    mission: 'Solte um número completamente inventado de streams e diga "flopou feio".',
    tips: {
      posture: 'Fale com indignação passional de quem perdeu o sono atualizando tabela de música às 3 da manhã.',
      jargons: ['debut em #1', 'orgânico', 'escorada', 'era icônica'],
      avoid: 'Não fale "eu gosto dessa música" — música só é boa se tiver "impacto cultural e estabilidade no Top 50".'
    }
  },
  {
    id: 'pp2',
    deck: 'pop',
    title: 'Comentarista de BBB que jura fazer leitura psicológica',
    difficulty: 'Fácil',
    topic: 'O que entrega que uma pessoa não é confiável?',
    mission: 'Diga que "percebeu pela microexpressão no ao vivo" que alguém ali tá sendo planta.',
    tips: {
      posture: 'Fale em tom de psicólogo de programa vespertino, cruzando as pernas e apontando intenções ocultas.',
      jargons: ['leitura de jogo', 'sombra do enredo', 'cancelamento', 'entregou tudo no Sincerão'],
      avoid: 'Não fale que é só fofoca — isso é "análise comportamental em confinamento".'
    }
  },
  {
    id: 'pp3',
    deck: 'pop',
    title: 'Crítico musical do X que chama todo hit de "datado"',
    difficulty: 'Médio',
    topic: 'Qual estilo ou álbum recente merece mais respeito?',
    mission: 'Elogie um barulho aleatório dizendo que "tem uma produção muito crua e experimental".',
    tips: {
      posture: 'Suspire com cansaço intelectual quando citarem qualquer música famosa no rádio.',
      jargons: ['sonoridade datada', 'envelheceu mal', 'nota 6.4', 'faltou coesão'],
      avoid: 'Não diga "não curti" — diga "me pareceu um pastiche preguiçoso da estética de 2014".'
    }
  },
  {
    id: 'pp4',
    deck: 'pop',
    title: 'Pro-player de Valorant/LoL que só não tá no mundial por causa do time',
    difficulty: 'Fácil',
    topic: 'Por que é tão difícil vencer quando você depende dos outros?',
    mission: 'Reclame de "ping alto" ou "alguém que não olha o mapa" mesmo falando da vida real.',
    tips: {
      posture: 'Mexa levemente os dedos como se segurasse um mouse e fale com cara de quem carrega o mundo nas costas.',
      jargons: ['diff absurdo', 'trollando minha fila', 'rotação', 'nerfaram meu boneco'],
      avoid: 'Nunca admita erro seu — quando você perde é "infortúnio estatístico da matchmaking".'
    }
  },
  {
    id: 'pp5',
    deck: 'pop',
    title: 'Fã de K-pop que solta palavra aleatória em coreano na conversa',
    difficulty: 'Fácil',
    topic: 'O que você mais admira numa pessoa dedicada?',
    mission: 'Solte um "aigoo" ou "daebak" sério no meio da frase e peça pro outro fingir que entendeu.',
    tips: {
      posture: 'Segure uma mão perto do coração e defenda o carisma e a "visual" de alguém com doçura extrema.',
      jargons: ['comeback', 'photocard raro', 'bias', 'coreografia sincronizada'],
      avoid: 'Não diga "boyband" — fale "grupo de quarta geração com conceito impecável".'
    }
  },
  {
    id: 'pp6',
    deck: 'pop',
    title: 'Otaku "fiscal de fã" que só viu 2 arcos e chama os outros de turista',
    difficulty: 'Médio',
    topic: 'Por que tanta gente começa a gostar de uma coisa de repente?',
    mission: 'Faça uma pergunta-teste inventada ("duvido que você lembre do episódio 47!") pra intimidar a mesa.',
    tips: {
      posture: 'Olhe por cima de um óculos imaginário com desprezo carinhoso pra qualquer fã casual.',
      jargons: ['turista', 'modinha', 'lê o mangá primeiro', 'filler não conta'],
      avoid: 'Não revele o nome de personagens secundários — mande a pessoa "ir pesquisar a obra original".'
    }
  },
  {
    id: 'pp7',
    deck: 'pop',
    title: 'Cinéfilo de Letterboxd dando 2 estrelas pra clássico e 5 pra filme tcheco mudo',
    difficulty: 'Fácil',
    topic: 'Que tipo de história realmente te emociona?',
    mission: 'Diga que deixou uma review de 1 frase irônica em caixa baixa sobre algo que acabou de ouvir.',
    tips: {
      posture: 'Fale com ar blasé de festival europeu, como se chorar em filme famoso fosse crime federal.',
      jargons: ['minha top 4', 'superestimado', '2 estrelas e meia', 'direção de arte'],
      avoid: 'Não dê nota cheia pra filme com explosão — dê 5 estrelas pro "silêncio de 14 minutos olhando a parede".'
    }
  },
  {
    id: 'pp8',
    deck: 'pop',
    title: 'Fã de Fórmula 1 que só assistiu Drive to Survive',
    difficulty: 'Fácil',
    topic: 'Qual esporte exige mais inteligência estratégica?',
    mission: 'Chame uma decisão banal da mesa de "undercut ousado demais pro pneu macio".',
    tips: {
      posture: 'Incline o tronco imaginando uma curva de alta e fale de rivalidades como se fosse novela das 9.',
      jargons: ['pit stop', 'DRS', 'era melhor com o chefe antigo', 'safety car'],
      avoid: 'Não fale resultados antigos antes de 2019 — desvie dizendo "essa geração é mais intensa".'
    }
  },
  {
    id: 'pp9',
    deck: 'pop',
    title: 'Colecionador de Labubu tratando o boneco como reserva de ouro',
    difficulty: 'Caos',
    topic: 'Você tem algum item pessoal que nunca venderia?',
    mission: 'Confira uma bolsa imaginária e diga que "a versão secreta valorizou mais que o dólar".',
    tips: {
      posture: 'Proteja uma caixinha invisível no colo e fale sussurrando pra "não amassar o encarte".',
      jargons: ['blind box', 'edição secreta', 'lacrado na caixa', 'drop esgotado'],
      avoid: 'Não chame de "bichinho" ou "chaveiro" — é "peça colecionável de design limitado".'
    }
  },
  {
    id: 'pp10',
    deck: 'pop',
    title: 'Especialista em lore de série que só leu o resumo na Wikipedia',
    difficulty: 'Médio',
    topic: 'O que faz um final de história ser decepcionante?',
    mission: 'Cite uma teoria gigantesca que mistura dois enredos que claramente não combinam.',
    tips: {
      posture: 'Fale rápido, arregalando os olhos e conectando "pistas desde a primeira temporada".',
      jargons: ['foreshadowing', 'furo de roteiro', 'cânone', 'na quarta temporada já avisava'],
      avoid: 'Se pedirem o nome de um episódio, diga "não lembro o título, mas é aquele logo depois do arco da chuva".'
    }
  },
  {
    id: 'pp11',
    deck: 'pop',
    title: 'Teórico de Marvel jurando que o próximo filme vai salvar a fase',
    difficulty: 'Fácil',
    topic: 'Você ainda acredita que projetos grandes podem dar a volta por cima?',
    mission: 'Sussurre "diz o rumor que na cena pós-créditos volta TODO MUNDO" com brilho nos olhos.',
    tips: {
      posture: 'Abrace a esperança inabalável, conte teorias de multiverso desenhando portais no ar.',
      jargons: ['cena pós-créditos', 'vazamento confiável', 'multiverso', 'dessa vez eles acertam'],
      avoid: 'Não admita que enjoou — os últimos 4 só foram "filmes de preparação pro grande evento".'
    }
  },
  {
    id: 'pp12',
    deck: 'pop',
    title: 'Crítico de Oscar que só assistiu os trailers',
    difficulty: 'Fácil',
    topic: 'O que faz alguém merecer um prêmio importante?',
    mission: 'Crave com 100% de certeza quem "foi esnobado injustamente" sem explicar a cena.',
    tips: {
      posture: 'Apoie os cotovelos na mesa com ar solene de membro da Academia julgando "a entrega dramática".',
      jargons: ['atuação contida', 'a Academia esnobou', 'favorito absoluto', 'campanha forte'],
      avoid: 'Não conte o final do filme — diga que "não quer dar spoiler pra experiência".'
    }
  },

  // === 2. SHITPOST & NET BR (12) ===
  {
    id: 'sp1',
    deck: 'shitpost',
    title: 'Coach de "Farmar Aura" dando nota de aura pra todo mundo',
    difficulty: 'Fácil',
    topic: 'O que faz alguém se destacar quando entra num lugar?',
    mission: 'Tire ou dê uma nota absurda (ex: "-850 de aura") pra alguém da mesa completamente do nada.',
    tips: {
      posture: 'Braços cruzados, silêncio de 2 segundos antes de responder pra "não perder aura falando rápido".',
      jargons: ['farmar aura', '-1000 de aura', 'aura intocável', 'perdeu a pose'],
      avoid: 'Nunca ria de piada boba — rir demais "drena aura instantaneamente".'
    }
  },
  {
    id: 'sp2',
    deck: 'shitpost',
    title: 'Usuário médio do r/farialimabets (bolo de pote & loss)',
    difficulty: 'Fácil',
    topic: 'Qual é o melhor plano B quando a grana aperta?',
    mission: 'Sugira vender algo absurdo "de pote" ou abrir um curso de como sair do prejuízo.',
    tips: {
      posture: 'Olhar otimista de quem já tomou 4 calotes e acha que o quinto vai virar o jogo.',
      jargons: ['loss ou gain?', 'bolo de pote', 'rinha de galo', 'desinstalar o app do banco'],
      avoid: 'Não fale em poupança ou Tesouro Direto — isso é "coisa de fraco sem emoção".'
    }
  },
  {
    id: 'sp3',
    deck: 'shitpost',
    title: 'Homem Performático Nível Máximo (matcha, ecobag e fone com fio)',
    difficulty: 'Fácil',
    topic: 'O que você leva sempre na mochila quando sai de casa?',
    mission: 'Deixe um livro imaginário "sem querer" bem visível na mesa e comente que ama a literatura feminina.',
    tips: {
      posture: 'Voz mansa demais, cabeça levemente tombada e cara de quem nunca gritou num jogo de futebol.',
      jargons: ['matcha gelado', 'fone com fio', 'Clarice', 'tô em desconstrução'],
      avoid: 'Não mencione cerveja gelada ou churrasco — só "vinho natural com as amigas".'
    }
  },
  {
    id: 'sp4',
    deck: 'shitpost',
    title: 'Falso cria de condomínio fechado forçando gíria',
    difficulty: 'Fácil',
    topic: 'Como você costuma resolver um mal-entendido?',
    mission: 'Misture uma gíria pesada de rua com um hábito chique tipo pilates, ar-condicionado ou suco detox.',
    tips: {
      posture: 'Inclinação exagerada pra trás com a mão no peito, mas sotaque limpo demais pra sustentar.',
      jargons: ['papo reto, brother', 'já lancei a braba', 'meu condomínio', 'tô boladíssimo'],
      avoid: 'Não esqueça de tentar ser "humilde demais" ao citar que seu tio tem lancha.'
    }
  },
  {
    id: 'sp5',
    deck: 'shitpost',
    title: 'Influencer de "comer skincare" e mergulhar a cara no gelo às 4AM',
    difficulty: 'Médio',
    topic: 'Qual é o seu segredo pra acordar bem disposto?',
    mission: 'Diga que passa um ingrediente culinário absurdo no rosto "porque fecha os poros".',
    tips: {
      posture: 'Dê batidinhas delicadas nas bochechas com os dedos anelares enquanto sorri serena.',
      jargons: ['glass skin', 'água termal', 'tônico natural', 'rotina de 12 passos'],
      avoid: 'Não fale "sabonete comum" — isso é "agressão à barreira cutânea".'
    }
  },
  {
    id: 'sp6',
    deck: 'shitpost',
    title: 'Pai/Mãe superprotetor de Bebê Reborn no almoço de família',
    difficulty: 'Caos',
    topic: 'Qual tem sido a sua maior responsabilidade ultimamente?',
    mission: 'Peça pra mesa falar um pouquinho mais baixo "porque ele acabou de pegar no sono no colo".',
    tips: {
      posture: 'Balance gentilmente um pacote imaginário no braço durante toda a conversa com expressão terna.',
      jargons: ['vacina de mentirinha', 'peso real', 'roupinha de enxoval', 'tá com cólica'],
      avoid: 'Não diga "boneco" — se corrigirem você, reaja profundamente ofendido.'
    }
  },
  {
    id: 'sp7',
    deck: 'shitpost',
    title: 'Dublador dramático de "Novela das Frutas" feita por IA',
    difficulty: 'Caos',
    topic: 'Conte uma grande traição que você presenciou.',
    mission: 'Narre uma cena absurdamente dramática envolvendo uma banana, um morango ou uma melancia.',
    tips: {
      posture: 'Fale em tom de dublagem mexicana exagerada, respirando fundo entre frases curtas.',
      jargons: ['você me traiu', 'agora você é só suco', 'lágrimas de calda', 'segredo da fruteira'],
      avoid: 'Não ria da própria história — trate o divórcio da maçã como tragédia grega.'
    }
  },
  {
    id: 'sp8',
    deck: 'shitpost',
    title: 'Sigma de edit de 15 segundos tocando phonk na cabeça',
    difficulty: 'Fácil',
    topic: 'Qual é o segredo pra lidar com críticas?',
    mission: 'Responda com uma frase de efeito curta demais, dê uma piscada lenta e fique em silêncio absoluto.',
    tips: {
      posture: 'Sobrancelha franzida em câmera lenta, queixo levemente erguido, olhando pro canto.',
      jargons: ['silêncio é poder', 'lobo solitário', 'não é sobre eles', 'mentalidade fria'],
      avoid: 'Não dê explicação longa — sigma que fala muito vira figurante.'
    }
  },
  {
    id: 'sp9',
    deck: 'shitpost',
    title: 'Integrante da "Bolha da Resenha" chamando qualquer absurdo de "resenha"',
    difficulty: 'Fácil',
    topic: 'Como você reage quando um plano dá totalmente errado?',
    mission: 'Transforme um problema sério (perder voo, queimar comida) em "pura resenha histórica".',
    tips: {
      posture: 'Bata de leve no ombro imaginário do lado e ria balançando a cabeça como quem curte o caos.',
      jargons: ['pura resenha', 'pelo conteúdo', 'vai render história', 'resenha garantida'],
      avoid: 'Não reclame de nada — tudo é "momento canônico da resenha".'
    }
  },
  {
    id: 'sp10',
    deck: 'shitpost',
    title: 'Preso no meme "Six Seven (6-7)" achando que é humor avançado',
    difficulty: 'Caos',
    topic: 'Qual é o número ou momento mais marcante do seu dia?',
    mission: 'Encaixe "seis... sete" balançando as mãos como balança quando qualquer número aparecer.',
    tips: {
      posture: 'Solte um sorrisinho misterioso de quem sabe uma piada secreta que ninguém acima de 20 entende.',
      jargons: ['six seven', 'só quem sabe sabe', 'referência avançada', 'total 6-7'],
      avoid: 'Não tente explicar a graça — diga apenas "você não ia pegar a brisa".'
    }
  },
  {
    id: 'sp11',
    deck: 'shitpost',
    title: 'Consultor de Morango do Amor que acha que é o ouro de 2026',
    difficulty: 'Médio',
    topic: 'Qual negócio vai enriquecer muita gente ainda esse ano?',
    mission: 'Compare a calda crocante com um "ouro líquido que exige ponto exato de caramelo".',
    tips: {
      posture: 'Segure um palito imaginário com precisão cirúrgica e ouça "o crack da casquinha".',
      jargons: ['ponto de vidro', 'fila de 3 horas', 'recheio de ninho', 'viralizou no bairro'],
      avoid: 'Não chame de "doce de festa junina" — isso é "alta confeitaria afetiva em ascensão".'
    }
  },
  {
    id: 'sp12',
    deck: 'shitpost',
    title: 'NPC bugado da vida real repetindo fala de tutorial',
    difficulty: 'Médio',
    topic: 'Você já ficou sem assunto no meio de uma conversa?',
    mission: 'Repita exatamente uma mesma frase de saudação duas vezes com 5 segundos de intervalo.',
    tips: {
      posture: 'Fique meio travado olhando fixo antes de "carregar" a resposta e vire só os ombros.',
      jargons: ['belo dia hoje', 'precisa de ajuda?', 'eu costumava ser aventureiro', 'volte mais tarde'],
      avoid: 'Não explique que tá travando — aja como se fosse a pessoa mais educada do planeta.'
    }
  },

  // === 3. NICHOS ALEATÓRIOS (12) ===
  {
    id: 'ni1',
    deck: 'nichos',
    title: 'Sommelier de água da torneira por bairro',
    difficulty: 'Fácil',
    topic: 'Qual detalhe pequeno muda completamente seu dia?',
    mission: 'Dê um gole imaginário e reclame que "essa região tá com nota forte de cloro e cano antigo".',
    tips: {
      posture: 'Bocheche a água invisível com cara séria, avaliando a "mineralidade do reservatório".',
      jargons: ['pH equilibrado', 'retrogosto metálico', 'encanamento de cobre', 'caixa limpa'],
      avoid: 'Não diga "água é tudo igual" — isso é heresia pro seu paladar hidratado.'
    }
  },
  {
    id: 'ni2',
    deck: 'nichos',
    title: 'Colecionador obsessivo de teclado mecânico julgando o "thock"',
    difficulty: 'Médio',
    topic: 'Qual barulho te dá paz de espírito?',
    mission: 'Simule digitar 3 teclas no ar e avalie em voz alta se "faltou lubrificação no switch".',
    tips: {
      posture: 'Ouça o som das próprias unhas na mesa inclinando o ouvido bem perto da madeira.',
      jargons: ['som cremoso', 'switch tátil', 'thock', 'montei na mão'],
      avoid: 'Não fale "tecladinho de escritório" — faça cara de dor física se mencionarem membrana.'
    }
  },
  {
    id: 'ni3',
    deck: 'nichos',
    title: 'Analista de linguagem corporal de YouTube achando que piscar é mentira',
    difficulty: 'Fácil',
    topic: 'Como você percebe quando alguém tá nervoso?',
    mission: 'Interrompa sua frase pra apontar que alguém da mesa "cruzou o pé pro lado da porta".',
    tips: {
      posture: 'Olhe fixo pras mãos e sobrancelhas dos colegas fazendo anotações mentais discretas.',
      jargons: ['microexpressão', 'linha de base', 'piscada prolongada', 'tá escondendo algo'],
      avoid: 'Não dê uma opinião comum — toda postura é "um sinal claro de mecanismo de defesa".'
    }
  },
  {
    id: 'ni4',
    deck: 'nichos',
    title: 'Árbitro federado de campeonato amador de bocha / peteca',
    difficulty: 'Médio',
    topic: 'Qual foi o momento mais tenso que você já presenciou?',
    mission: 'Diga que já precisou usar trena milimétrica sob pressão de 40 idosos gritando.',
    tips: {
      posture: 'Sinalize faltas leves com a mão aberta e apite imaginariamente quando te interromperem.',
      jargons: ['encostou no bolim', 'regra da federação', 'falta técnica', 'respeite o árbitro'],
      avoid: 'Não diga "brincadeira de praça" — é uma "modalidade olímpica injustiçada".'
    }
  },
  {
    id: 'ni5',
    deck: 'nichos',
    title: 'Paisagista de suculentas que mata cacto mas dá palestra sobre solo',
    difficulty: 'Fácil',
    topic: 'Que hobby você recomenda pra acalmar a cabeça?',
    mission: 'Diga que "as folhas falam com você" e culpe a umidade do ar pelas mortes anteriores.',
    tips: {
      posture: 'Belisque o ar suavemente como se verificasse a terra seca de um vasinho imaginário.',
      jargons: ['drenagem perfeita', 'meia-sombra', 'substrato aerado', 'eu rego com conta-gotas'],
      avoid: 'Não admita que matou a última planta — ela "encerrou seu ciclo botânico".'
    }
  },
  {
    id: 'ni6',
    deck: 'nichos',
    title: 'Historiador militar de poltrona que só jogou Age of Empires e Victoria 3',
    difficulty: 'Médio',
    topic: 'Qual decisão do passado mudou o rumo do mundo?',
    mission: 'Explique uma situação banal usando "flanco esquerdo", "logística" ou "linha de suprimento".',
    tips: {
      posture: 'Mãos pra trás como um general olhando um mapa imaginário na mesa de centro.',
      jargons: ['terreno elevado', 'guerra de atrito', 'faltou suprimento', 'flanquear'],
      avoid: 'Não cite nome de jogo — você aprendeu tudo "em tratados estratégicos clássicos".'
    }
  },
  {
    id: 'ni7',
    deck: 'nichos',
    title: 'Testador clandestino de colchão em loja de shopping',
    difficulty: 'Médio',
    topic: 'Onde você gosta de ir quando quer relaxar de verdade?',
    mission: 'Reclame que o vendedor "te acorda logo quando você tá avaliando a densidade da espuma".',
    tips: {
      posture: 'Apoie a cabeça nas mãos, suspire aliviado e julgue a "firmeza ortopédica" da cadeira.',
      jargons: ['molas ensacadas', 'densidade D33', 'teste de 15 minutos', 'já sou cliente antigo'],
      avoid: 'Não diga "fui tirar cochilo no shopping" — é "auditoria ergonômica presencial".'
    }
  },
  {
    id: 'ni8',
    deck: 'nichos',
    title: 'Crítico profissional de embalagem de supermercado',
    difficulty: 'Médio',
    topic: 'O que te faz escolher uma marca em vez de outra?',
    mission: 'Pegue um objeto perto de você e avalie o "abre-fácil" como obra de engenharia.',
    tips: {
      posture: 'Gire o objeto na mão analisando o verso com indignação de engenheiro frustrado.',
      jargons: ['design de abertura', 'gramatura do plástico', 'experiência de uso', 're-lacrável'],
      avoid: 'Não ligue pro sabor ou preço — o que importa é "a integridade estrutural da tampa".'
    }
  },
  {
    id: 'ni9',
    deck: 'nichos',
    title: 'Guia de sobrevivência apocalíptica que nunca acampou sem Wi-Fi',
    difficulty: 'Fácil',
    topic: 'O que não pode faltar na sua mochila de viagem?',
    mission: 'Olhe pra sala e aponte rapidamente o que você usaria "nos primeiros 3 dias de apagão".',
    tips: {
      posture: 'Tom calmo e alarmista, checando se alguém sabe fazer fogo sem isqueiro.',
      jargons: ['kit de 72 horas', 'faca de campo', 'filtrar água', 'você não sobreviveria'],
      avoid: 'Não admita que dormiu mal quando acabou a luz por 20 minutos.'
    }
  },
  {
    id: 'ni10',
    deck: 'nichos',
    title: 'Meteorologista de joelho e cheiro de asfalto quente',
    difficulty: 'Fácil',
    topic: 'Como você acha que vai ser o resto dessa semana?',
    mission: 'Cheire o ar, dê uma leve mexida no joelho e crava uma previsão exata de chuva com horário.',
    tips: {
      posture: 'Olhe pro teto como quem lê nuvens de tempestade no horizonte.',
      jargons: ['tá armando', 'joelho avisou', 'baixa pressão', 'não confio no aplicativo'],
      avoid: 'Não cite o celular — seu corpo é "calibrado desde 2004".'
    }
  },
  {
    id: 'ni11',
    deck: 'nichos',
    title: 'Membro de clube do livro elitista que só lê a orelha da capa',
    difficulty: 'Fácil',
    topic: 'Que livro você acha que todo mundo deveria conhecer?',
    mission: 'Resuma um assunto profundo com uma frase ultra vaga tipo "é sobre a fragilidade do tempo".',
    tips: {
      posture: 'Balance a cabeça aprovando as próprias palavras e fale de "prosa" com carinho.',
      jargons: ['prosa densa', 'o tradutor matou o ritmo', 'reli no inverno', 'é bem camadas'],
      avoid: 'Nunca diga nomes de capítulos — diga "aquele trecho mais lírico perto do meio".'
    }
  },
  {
    id: 'ni12',
    deck: 'nichos',
    title: 'Adestrador de pombo urbano que jura chamar eles pelo nome',
    difficulty: 'Caos',
    topic: 'Qual é a melhor forma de ganhar a confiança de alguém?',
    mission: 'Diga que "o Ricardo" (um pombo específico) sempre te cumprimenta perto da padaria.',
    tips: {
      posture: 'Faça gestos lentos com os dedos como quem oferece farelo invisível com carinho.',
      jargons: ['farelo de qualidade', 'hierarquia do bando', 'eles lembram seu rosto', 'não é praga'],
      avoid: 'Não ria quando falarem de doença — defenda a "higiene emocional da ave".'
    }
  },

  // === 4. FARIA LIMA & LINKEDIN (10) ===
  {
    id: 'fl1',
    deck: 'faria_lima',
    title: 'Bilionário de Cripto que mora com a mãe',
    difficulty: 'Fácil',
    topic: 'Qual foi o seu melhor investimento do ano?',
    mission: 'Diga que dinheiro físico é "coisa de NPC" ou "construção social".',
    tips: {
      posture: 'Olhe pra um relógio invisível e suspire como quem perdeu R$ 200 mil antes do almoço.',
      jargons: ['liquidez', 'web3', 'mindset de escassez', 'holdar até 2040'],
      avoid: 'Não fale de salário, boleto ou pedir carona no primeiro minuto.'
    }
  },
  {
    id: 'fl2',
    deck: 'faria_lima',
    title: 'Coach de produtividade que acorda às 11h',
    difficulty: 'Fácil',
    topic: 'Como é a sua rotina da manhã?',
    mission: 'Cite um hábito absurdo tipo "banho gelado emocional" ou "meditação de 4 segundos".',
    tips: {
      posture: 'Aponte o dedo indicador pro teto enquanto fala e pause dramaticamente.',
      jargons: ['alta performance', 'virada de chave', 'clube das 5AM', 'destravar o código'],
      avoid: 'Não admita que odeia segunda-feira — toda segunda é "uma bênção operacional".'
    }
  },
  {
    id: 'fl3',
    deck: 'faria_lima',
    title: 'Herdeiro "self-made" que começou na garagem (do pai)',
    difficulty: 'Médio',
    topic: 'Qual foi o maior perrengue pra chegar onde você tá?',
    mission: 'Reclame que já teve que esperar o Uber Black por 8 minutos.',
    tips: {
      posture: 'Cruze os braços com calma e fale como se todos tivessem as mesmas 24 horas.',
      jargons: ['meritocracia', 'network orgânico', 'saí da zona de conforto', 'aporte simbólico'],
      avoid: 'Não diga "meu pai pagou" — diga "um investidor-anjo da família".'
    }
  },
  {
    id: 'fl4',
    deck: 'faria_lima',
    title: 'Dev Sênior que só dá Ctrl+C do ChatGPT',
    difficulty: 'Fácil',
    topic: 'Qual projeto mais difícil você já resolveu?',
    mission: 'Solte uma desculpa técnica inventada (ex: "buffer do CSS").',
    tips: {
      posture: 'Olhe meio entediado, coce o queixo e responda "depende" pra quase tudo.',
      jargons: ['escalabilidade', 'deploy na sexta', 'arquitetura limpa', 'problema de cache'],
      avoid: 'Não explique o código de verdade — diga que está "sob NDA".'
    }
  },
  {
    id: 'fl5',
    deck: 'faria_lima',
    title: 'Influencer de LinkedIn que romantiza demissão',
    difficulty: 'Médio',
    topic: 'Conte uma situação triste que te marcou recentemente.',
    mission: 'Transforme um perrengue banal em "3 lições sobre liderança B2B".',
    tips: {
      posture: 'Voz embargada de palestra TEDx olhando pro horizonte corporativo.',
      jargons: ['grato pelo ciclo', 'cultura tóxica', 'não é sobre o café', 'concorda?'],
      avoid: 'Não dê resposta curta — termine sempre com "E isso me ensinou algo..."'
    }
  },
  {
    id: 'fl6',
    deck: 'faria_lima',
    title: 'Sócio de startup que só vende powerpoint',
    difficulty: 'Médio',
    topic: 'O que você faz exatamente no seu trabalho?',
    mission: 'Descreva uma empresa que não faz nada usando "Uber de alguma coisa".',
    tips: {
      posture: 'Desenhe caixinhas e gráficos subindo no ar enquanto menciona o negócio.',
      jargons: ['MVP', 'disruptivo', 'captação série A', 'go-to-market'],
      avoid: 'Não responda como ganha dinheiro — fale de "engajamento de base".'
    }
  },
  {
    id: 'fl7',
    deck: 'faria_lima',
    title: 'Corretor que chama kitnet de loft industrial',
    difficulty: 'Fácil',
    topic: 'Onde você recomenda morar nessa cidade?',
    mission: 'Transforme um defeito horroroso (mofo, barulho, sem janela) em "charme arquitetônico".',
    tips: {
      posture: 'Sorriso largo vendendo até a cadeira onde tá sentado.',
      jargons: ['conceito aberto', 'iluminação intimista', 'pé direito criativo', 'última unidade'],
      avoid: 'Não fale "apertado" — diga "compacto inteligente".'
    }
  },
  {
    id: 'fl8',
    deck: 'faria_lima',
    title: 'Consultor de finanças que vive no cheque especial',
    difficulty: 'Médio',
    topic: 'O que você faria com R$ 500 hoje à noite?',
    mission: 'Calcule mentalmente uns juros absurdos errados com confiança absoluta.',
    tips: {
      posture: 'Balance a cabeça negativamente sempre que alguém falar em "comprar à vista".',
      jargons: ['juros compostos', 'alavancagem', 'reserva de emergência', 'taxa Selic'],
      avoid: 'Não diga que parcela no mercado — chame de "estratégia de fluxo de caixa".'
    }
  },
  {
    id: 'fl9',
    deck: 'faria_lima',
    title: 'Desempregado larpando de banqueiro na porta da Faria Lima pra networking',
    difficulty: 'Caos',
    topic: 'Como você conseguiu suas melhores oportunidades?',
    mission: 'Diga que "tomar café na calçada do prédio certo é a melhor estratégia de carreira".',
    tips: {
      posture: 'Ajeite um crachá invisível no peito e sorria pro ar como quem conhece todo mundo que passa.',
      jargons: ['fake it until you make it', 'networking de corredor', 'pausa pro cigarro', 'meu contato interno'],
      avoid: 'Não diga "mandar currículo" — isso é "coisa de 2012".'
    }
  },
  {
    id: 'fl10',
    deck: 'faria_lima',
    title: 'Estagiário que acha que manda na empresa inteira',
    difficulty: 'Caos',
    topic: 'O que está dando errado no mundo hoje?',
    mission: 'Diga "quando EU assumir a diretoria, isso acaba".',
    tips: {
      posture: 'Tome café imaginário freneticamente sussurrando segredos de conselho.',
      jargons: ['sinergia', 'visão de dono', 'o board concordou comigo', 'tô sobrecarregado'],
      avoid: 'Não admita que só imprime planilha — eleve sua função pro estratégico.'
    }
  },

  // === 5. CULT & ESNOBE (10) ===
  {
    id: 'cu1',
    deck: 'cult',
    title: 'Cinéfilo cult que só viu resumo no YouTube',
    difficulty: 'Fácil',
    topic: 'Qual foi o último filme bom que você assistiu?',
    mission: 'Elogie a "fotografia e o silêncio perturbador" de um filme que todo mundo sabe que é bobo.',
    tips: {
      posture: 'Apoie o queixo na mão, cerre os olhos e faça "hmmm..." antes de responder.',
      jargons: ['plano-sequência', 'subtexto', 'cinema iraniano', 'muito comercial pro meu gosto'],
      avoid: 'Não cite o ator principal — foque no "vazio da direção".'
    }
  },
  {
    id: 'cu2',
    deck: 'cult',
    title: 'Sommelier de vinho que só toma suave de garrafão',
    difficulty: 'Fácil',
    topic: 'O que você acha da bebida que tá nessa mesa?',
    mission: 'Cheire um copo e descreva notas absurdas tipo "couro molhado e tijolo úmido".',
    tips: {
      posture: 'Gire o copo imaginário em círculos lentos, feche os olhos e estale a língua.',
      jargons: ['tanino presente', 'retrogosto frutado', 'safra de 2019', 'harmoniza mal'],
      avoid: 'Não diga "doce" ou "gostoso" — use "redondo" ou "levemente ácido".'
    }
  },
  {
    id: 'cu3',
    deck: 'cult',
    title: 'Especialista em vinil que não tem toca-discos',
    difficulty: 'Médio',
    topic: 'O que você costuma ouvir pra relaxar?',
    mission: 'Reclame que o Spotify "mata o calor analógico da música".',
    tips: {
      posture: 'Balance a cabeça fora do ritmo fingindo apreciar um solo de saxofone invisível.',
      jargons: ['prensagem original', 'lado B', 'estalo da agulha', 'som comprimido'],
      avoid: 'Não cante nenhuma música pop conhecida — diga que ouve "banda da Islândia".'
    }
  },
  {
    id: 'cu4',
    deck: 'cult',
    title: 'Crítico gastronômico que só come nuggets',
    difficulty: 'Fácil',
    topic: 'Qual é a melhor comida do mundo na sua opinião?',
    mission: 'Descreva um lanche simples (miojo, pão com manteiga) como prato estrelado.',
    tips: {
      posture: 'Fale com as pontas dos dedos unidas (gesto italiano) julgando texturas.',
      jargons: ['crocância equilibrada', 'emulsão rústica', 'estrela Michelin', 'faltou acidez'],
      avoid: 'Não fale "ketchup" — diga "redução de tomate".'
    }
  },
  {
    id: 'cu5',
    deck: 'cult',
    title: 'Barista esnobe que odeia açúcar no café',
    difficulty: 'Fácil',
    topic: 'Como é o seu café ideal?',
    mission: 'Reaja ofendido se alguém falar em café doce ou coado rápido.',
    tips: {
      posture: 'Olhe com pena pro interlocutor e fale sobre água como se fosse física quântica.',
      jargons: ['extração a frio', 'notas de rapadura', 'torra clara', 'grão de altitude'],
      avoid: 'Não chame de "cafezinho" — é "espresso curto de origem controlada".'
    }
  },
  {
    id: 'cu6',
    deck: 'cult',
    title: 'Artista conceitual que explica o nada por 10 minutos',
    difficulty: 'Médio',
    topic: 'Se você fosse decorar essa sala, o que mudaria?',
    mission: 'Dê um significado existencial absurdo pra um objeto aleatório da sala.',
    tips: {
      posture: 'Enquadre a sala formando um retângulo com polegares e indicadores.',
      jargons: ['incômodo estético', 'diálogo com o vazio', 'pós-irônico', 'instalação viva'],
      avoid: 'Não faça sentido fácil — diga que "esse é justamente o ponto".'
    }
  },
  {
    id: 'cu7',
    deck: 'cult',
    title: 'Crítico de moda que foi com a mesma roupa de ontem',
    difficulty: 'Médio',
    topic: 'O que tá em alta no estilo esse ano?',
    mission: 'Elogie a peça mais simples de alguém na mesa chamando de "avant-garde ousado".',
    tips: {
      posture: 'Analise a gola e o sapato das pessoas antes de responder.',
      jargons: ['silhueta estruturada', 'paleta terrosa', 'high-low', 'atemporal'],
      avoid: 'Não diga "bonito" ou "feio" — diga "proposta interessante".'
    }
  },
  {
    id: 'cu8',
    deck: 'cult',
    title: 'Místico de aplicativo que culpa Mercúrio em tudo',
    difficulty: 'Fácil',
    topic: 'Por que você acha que a gente tá sempre atrasado?',
    mission: 'Peça o signo de alguém e faça cara de "ah, tá explicado...".',
    tips: {
      posture: 'Toque o centro do peito, fale devagar com ar de quem vê aura.',
      jargons: ['retorno de Saturno', 'energia pesada', 'mapa astral', 'sincronicidade'],
      avoid: 'Não assuma culpa por nada — é alinhamento cósmico.'
    }
  },
  {
    id: 'cu9',
    deck: 'cult',
    title: 'Poliglota que só sabe pedir café em 4 idiomas',
    difficulty: 'Médio',
    topic: 'Qual viagem ou contato cultural te abriu a mente?',
    mission: 'Solte um "merci" ou "grazie" fora de hora e finja que esqueceu a palavra em português.',
    tips: {
      posture: 'Bata levemente os dedos na testa "buscando o termo exato na língua materna".',
      jargons: ['perdi a palavra', 'em francês soa melhor', 'meu sotaque', 'eu penso em inglês'],
      avoid: 'Não traduza frase inteira — diga que "a tradução perde a essência".'
    }
  },
  {
    id: 'cu10',
    deck: 'cult',
    title: 'Fotógrafo analógico que nunca revelou um filme',
    difficulty: 'Médio',
    topic: 'Como você registra seus melhores momentos?',
    mission: 'Diga que a foto digital "não tem granulação nem alma" antes de aprovar qualquer coisa.',
    tips: {
      posture: 'Feche um olho apertando um disparador invisível com o dedo indicador.',
      jargons: ['filme 35mm', 'esperar revelar', 'luz dourada', 'ISO 400'],
      avoid: 'Não mostre foto no celular — suas obras "estão no laboratório".'
    }
  },

  // === 6. OSTENTAÇÃO & SUBCELEB (10) ===
  {
    id: 'os1',
    deck: 'ostentacao',
    title: '"Eu morava na Europa" (passou 4 dias em Lisboa)',
    difficulty: 'Fácil',
    topic: 'O que mais te irrita no trânsito ou no clima daqui?',
    mission: 'Comece uma frase com "Ai, lá fora a gente não faz assim..."',
    tips: {
      posture: 'Cabeça inclinada com saudade de uma padaria fictícia.',
      jargons: ['quando eu vivia lá', 'o transporte lá', 'outro nível de educação', 'saudades do inverno'],
      avoid: 'Não revele o nome da rua nem do hotel.'
    }
  },
  {
    id: 'os2',
    deck: 'ostentacao',
    title: 'Influencer de lifestyle gravando no quarto sem reboco',
    difficulty: 'Fácil',
    topic: 'Como você compartilha seu dia com as pessoas?',
    mission: 'Agradeça "recebidos" imaginários no meio da resposta.',
    tips: {
      posture: 'Segure a mão como um celular filmando seu melhor ângulo o tempo todo.',
      jargons: ['arrasta pra cima', 'publi orgânica', 'meus seguidores pediram', 'gratidão'],
      avoid: 'Não deixe o fundo imaginário aparecer.'
    }
  },
  {
    id: 'os3',
    deck: 'ostentacao',
    title: 'Amigo íntimo de famosos que ninguém nunca viu junto',
    difficulty: 'Fácil',
    topic: 'Qual foi o rolê mais aleatório que você já foi?',
    mission: 'Chame uma celebridade gigante por um apelido íntimo inventado.',
    tips: {
      posture: 'Fale baixo e inclinado pra frente como se contasse fofoca VIP.',
      jargons: ['ele tava comigo ontem', 'nem pode postar', 'me ligou de madrugada', 'pessoalmente é outro'],
      avoid: 'Não mostre foto — diga que pediu discrição pela imprensa.'
    }
  },
  {
    id: 'os4',
    deck: 'ostentacao',
    title: 'VIP de balada que só entra com lista de desconto',
    difficulty: 'Médio',
    topic: 'Qual é o segredo pra curtir a noite bem?',
    mission: 'Diga que conhece o segurança pelo nome e odeia fila.',
    tips: {
      posture: 'Mexa no pulso conferindo uma pulseirinha invisível.',
      jargons: ['camarote fechado', 'falei com o promoter', 'after privado', 'só gente selecionada'],
      avoid: 'Não fale quanto custa a entrada — você nunca paga.'
    }
  },
  {
    id: 'os5',
    deck: 'ostentacao',
    title: 'Ex-participante de reality show imaginário',
    difficulty: 'Caos',
    topic: 'Você se acha uma pessoa fácil de conviver?',
    mission: 'Fale "eu tenho uma torcida muito forte lá fora" quando discordarem.',
    tips: {
      posture: 'Olhe pra uma "câmera 2" imaginária ao soltar uma frase de efeito.',
      jargons: ['a edição me prejudicou', 'jogo interno', 'planta', 'vou pro paredão feliz'],
      avoid: 'Não diga o nome da emissora.'
    }
  },
  {
    id: 'os6',
    deck: 'ostentacao',
    title: 'Dono de Porsche que pegou carona de UberX',
    difficulty: 'Fácil',
    topic: 'Você gosta de dirigir na cidade?',
    mission: 'Solte que "deixou o carro na revisão porque o motor ronca demais pro bairro".',
    tips: {
      posture: 'Balance uma chave imaginária no dedo indicador.',
      jargons: ['câmbio borboleta', 'blindagem nível 3', 'tava no valet', 'motor aspirado'],
      avoid: 'Não mencione ônibus ou preço da gasolina.'
    }
  },
  {
    id: 'os7',
    deck: 'ostentacao',
    title: 'Turista de resort all-inclusive bancando viajante roots',
    difficulty: 'Médio',
    topic: 'Qual viagem mudou sua forma de ver o mundo?',
    mission: 'Conte uma experiência "espiritual" que aconteceu no bar molhado da piscina.',
    tips: {
      posture: 'Feche os olhos com gratidão exagerada abrindo os braços.',
      jargons: ['conexão com os locais', 'energia do lugar', 'desconectar total', 'wifi ruim na praia'],
      avoid: 'Não cite a pulseira do buffet.'
    }
  },
  {
    id: 'os8',
    deck: 'ostentacao',
    title: 'Vendedor de curso de "ficar rico na internet"',
    difficulty: 'Fácil',
    topic: 'Qual conselho daria pra alguém mais novo?',
    mission: 'Ofereça "destravar o segredo" pra mesa só até meia-noite.',
    tips: {
      posture: 'Sorriso hipnótico e ritmo acelerado de anúncio do YouTube.',
      jargons: ['múltiplas fontes de renda', 'escalar no digital', 'só depende de você', 'vagas acabando'],
      avoid: 'Não explique o método — é só pra alunos.'
    }
  },
  {
    id: 'os9',
    deck: 'ostentacao',
    title: 'Frequentador de leilão de arte que compra pôster na Shopee',
    difficulty: 'Médio',
    topic: 'Qual objeto da sua casa você mais se orgulha?',
    mission: 'Avalie um objeto barato da sala em "uns 40 mil dólares fácil".',
    tips: {
      posture: 'Estique o pescoço como quem analisa pinceladas de perto.',
      jargons: ['peça de acervo', 'edição numerada', 'valoriza muito', 'curadoria pessoal'],
      avoid: 'Não fale "promoção" — diga "acervo discreto".'
    }
  },
  {
    id: 'os10',
    deck: 'ostentacao',
    title: 'Atleta de beach tennis que só joga pra tirar foto',
    difficulty: 'Fácil',
    topic: 'Você pratica algum esporte hoje em dia?',
    mission: 'Reclame que "o sol tá atrapalhando seu saque" mesmo dentro de casa.',
    tips: {
      posture: 'Faça movimento de raquetada no ar ajeitando uma viseira invisível.',
      jargons: ['resenha pós-jogo', 'areia pesada', 'smash', 'meu parceiro tá lesionado'],
      avoid: 'Não explique regras do placar — foque no açaí.'
    }
  },

  // === 7. CAOS TOTAL & ABSURDO (10) ===
  {
    id: 'ca1',
    deck: 'caos',
    title: 'Viajante do tempo tentando agir normalmente em 2026',
    difficulty: 'Médio',
    topic: 'O que você achou das novidades de tecnologia?',
    mission: 'Chame algo comum (celular, micro-ondas) de "relíquia primitiva".',
    tips: {
      posture: 'Olhe com fascínio infantil pra um copo, depois disfarce tossindo.',
      jargons: ['na minha época... digo ano passado', 'ainda usam isso?', 'paradoxo', 'linha do tempo'],
      avoid: 'Não diga "sou do futuro".'
    }
  },
  {
    id: 'ca2',
    deck: 'caos',
    title: 'Gato fingindo ser humano há 2 semanas',
    difficulty: 'Fácil',
    topic: 'O que mais gosta de fazer quando chega em casa?',
    mission: 'Empurre gentilmente um objeto pra beirada da mesa mantendo contato visual.',
    tips: {
      posture: 'Pisque bem devagar pra quem você gosta e estique os braços demais.',
      jargons: ['gosto de sol na janela', 'caixa vazia é subestimada', 'não toque na barriga', 'derrubei sem querer'],
      avoid: 'Não faça "miau" — o charme tá em parecer humano esquisito.'
    }
  },
  {
    id: 'ca3',
    deck: 'caos',
    title: 'Agente secreto aposentado com mania de perseguição',
    difficulty: 'Médio',
    topic: 'Você reparou alguma coisa diferente hoje no caminho?',
    mission: 'Pergunte se alguém tem certeza que o vizinho tá ali por acaso.',
    tips: {
      posture: 'Cheque os lados ao falar e nunca dê sobrenome completo.',
      jargons: ['ponto cego', 'identidade queimada', 'extração', 'apenas um civil'],
      avoid: 'Não fale "sou da CIA" — era "logística sensível".'
    }
  },
  {
    id: 'ca4',
    deck: 'caos',
    title: 'Vampiro tentando explicar por que não come alho',
    difficulty: 'Fácil',
    topic: 'Qual é o seu plano ideal pro próximo fim de semana de sol?',
    mission: 'Faça uma careta de nojo absurda pra "sol do meio-dia" ou comida temperada.',
    tips: {
      posture: 'Postura ereta teatral olhando discretamente pro pescoço das pessoas.',
      jargons: ['alergia solar severa', 'sou da madrugada', 'espelho mentiroso', 'sangue raro'],
      avoid: 'Não mostre presas.'
    }
  },
  {
    id: 'ca5',
    deck: 'caos',
    title: 'Alienígena fazendo trabalho de campo sobre festas humanas',
    difficulty: 'Fácil',
    topic: 'O que você acha das tradições brasileiras?',
    mission: 'Comente sobre rir ou abraçar em tom de documentário científico.',
    tips: {
      posture: 'Sorria mostrando os dentes 1 segundo depois da piada.',
      jargons: ['espécime interessante', 'ritual de acasalamento', 'vocês humanos', 'estou anotando'],
      avoid: 'Não cite naves.'
    }
  },
  {
    id: 'ca6',
    deck: 'caos',
    title: 'Médium que acha que uma cadeira tá com espírito ruim',
    difficulty: 'Caos',
    topic: 'Você curtiu o clima desse ambiente?',
    mission: 'Olhe pro canto vazio e diga "não, agora não, depois a gente conversa".',
    tips: {
      posture: 'Passe a palma no ar sentindo temperatura invisível.',
      jargons: ['carregado', 'ele não gosta do tom', 'já foi embora', 'sal grosso'],
      avoid: 'Não ria quando todo mundo olhar pro vazio.'
    }
  },
  {
    id: 'ca7',
    deck: 'caos',
    title: 'Pirata tentando vender curso de navegação fluvial',
    difficulty: 'Caos',
    topic: 'Como você lida com crises financeiras?',
    mission: 'Reclame que o banco não aceita baú enterrado como garantia.',
    tips: {
      posture: 'Esconda um olho sem querer e balance como num convés.',
      jargons: ['mar revolto', 'bússola moral', 'tesouro escondido', 'motim na equipe'],
      avoid: 'Não grite "AHAR!".'
    }
  },
  {
    id: 'ca8',
    deck: 'caos',
    title: 'Robô com bateria em 8% tentando terminar a conversa',
    difficulty: 'Médio',
    topic: 'Qual é o seu maior sonho de vida?',
    mission: 'Dê uma travadinha de 1 segundo no meio de uma palavra e siga normal.',
    tips: {
      posture: 'Movimentos mecânicos sutis só com o pescoço e voz ficando lenta.',
      jargons: ['erro de processamento', 'preciso recarregar', 'como todo humano', 'reiniciando'],
      avoid: 'Não faça som de "bipe".'
    }
  },
  {
    id: 'ca9',
    deck: 'caos',
    title: 'Detetive noir que narra a própria vida em voz alta',
    difficulty: 'Médio',
    topic: 'O que aconteceu no seu almoço hoje?',
    mission: 'Descreva uma comida simples como cena de crime na chuva.',
    tips: {
      posture: 'Olhar pro horizonte com voz rouca e melancólica.',
      jargons: ['a chuva caía', 'era uma terça fria', 'tudo indicava traição', 'o garçom sabia demais'],
      avoid: 'Não grite — fale baixo e arrastado.'
    }
  },
  {
    id: 'ca10',
    deck: 'caos',
    title: 'Teórico da conspiração que acha que pombos são drones',
    difficulty: 'Fácil',
    topic: 'O que você acha dos parques e praças da cidade?',
    mission: 'Sussurre "eles estão ouvindo" olhando pro teto uma vez.',
    tips: {
      posture: 'Olhos arregalados ligando dois assuntos sem conexão.',
      jargons: ['coincidência? acho que não', 'trocam a bateria à noite', 'pesquisa isso depois', 'a mídia esconde'],
      avoid: 'Quando rirem, diga "é exatamente isso que eles querem que você pense".'
    }
  },

  // === 8. RAIZ & BOTECO (10) ===
  {
    id: 'bo1',
    deck: 'boteco',
    title: 'Técnico de futebol de sofá que ganharia a Copa',
    difficulty: 'Fácil',
    topic: 'O que falta pro Brasil melhorar de verdade?',
    mission: 'Desenhe um esquema no ar e solte "É FALTA DE RAÇA!"',
    tips: {
      posture: 'Corpo pra frente como na beira do gramado reclamando do juiz.',
      jargons: ['esquema 4-4-2', 'joga sem vontade', 'no meu tempo', 'bota o moleque pra correr'],
      avoid: 'Sempre existe "um pereba estragando o grupo".'
    }
  },
  {
    id: 'bo2',
    deck: 'boteco',
    title: 'Churrasqueiro fiscal que nunca encostou na churrasqueira',
    difficulty: 'Fácil',
    topic: 'Qual é o segredo de um bom fim de semana?',
    mission: 'Critique o ponto da carne ou fogo baixo com autoridade absoluta.',
    tips: {
      posture: 'Braços cruzados desaprovando a técnica imaginária.',
      jargons: ['só sal grosso', 'sola de sapato', 'deixa descansar na tábua', 'o segredo é a brasa'],
      avoid: 'Nunca elogie picanha bem passada.'
    }
  },
  {
    id: 'bo3',
    deck: 'boteco',
    title: 'Tio do Zap que acha que todo áudio é notícia urgente',
    difficulty: 'Fácil',
    topic: 'Que novidade você soube essa semana?',
    mission: 'Comece uma mentira com "um amigo do meu cunhado mandou no grupo".',
    tips: {
      posture: 'Segure celular imaginário bem longe do rosto pra ler.',
      jargons: ['repassem antes que apaguem', 'bom dia com paz', 'não é fake', 'tá saindo amanhã'],
      avoid: 'A fonte é sempre "um áudio de 7 minutos".'
    }
  },
  {
    id: 'bo4',
    deck: 'boteco',
    title: 'Especialista em carro velho que chama ferrugem de história',
    difficulty: 'Médio',
    topic: 'Que tipo de produto hoje em dia é porcaria?',
    mission: 'Reclame que "não fazem mais nada como em 1998 — hoje é tudo plástico".',
    tips: {
      posture: 'Dê dois tapinhas firmes na mesa testando a lataria.',
      jargons: ['peça de ferro', 'carburação', 'bebe igual opala', 'zerado de doc'],
      avoid: 'Não elogie tela digital — é frescura.'
    }
  },
  {
    id: 'bo5',
    deck: 'boteco',
    title: 'Vizinha fofoqueira que "não gosta de cuidar da vida de ninguém"',
    difficulty: 'Fácil',
    topic: 'Como é o clima aí no seu bairro?',
    mission: 'Comece com "Olha, eu nem gosto de falar mal, MAS..."',
    tips: {
      posture: 'Olhe pros lados antes de sussurrar o detalhe mais irrelevante.',
      jargons: ['não sou de falar', 'mas chegou tarde ontem', 'a esposa nem imagina', 'dizem por aí'],
      avoid: 'Sempre deixe uma ponta solta pro suspense.'
    }
  },
  {
    id: 'bo6',
    deck: 'boteco',
    title: 'Médico formado no Google e no chá de boldo',
    difficulty: 'Fácil',
    topic: 'O que faz quando tá meio sem disposição?',
    mission: 'Receite um remédio caseiro bizarro pra qualquer sintoma.',
    tips: {
      posture: 'Dê diagnóstico em 2 segundos sem ouvir o final da frase.',
      jargons: ['isso é virose', 'falta tomar sol', 'minha vó curava assim', 'corta o gelado'],
      avoid: 'Não mande pro médico antes do chazinho forte.'
    }
  },
  {
    id: 'bo7',
    deck: 'boteco',
    title: 'Aposentado que acorda às 5h pra reclamar da obra da rua',
    difficulty: 'Médio',
    topic: 'Como foi a sua manhã hoje?',
    mission: 'Reclame dos "4 caras só olhando o buraco da prefeitura".',
    tips: {
      posture: 'Mãos atrás das costas balançando sobre os calcanhares.',
      jargons: ['serviço mal feito', 'sol das 6h', 'ninguém trabalha', 'cadê o imposto'],
      avoid: 'Fale devagar como quem tem o dia inteiro.'
    }
  },
  {
    id: 'bo8',
    deck: 'boteco',
    title: 'Dono de bar filosófico que te chama de "meu patrão"',
    difficulty: 'Fácil',
    topic: 'Qual é o segredo da felicidade?',
    mission: 'Chame alguém de "meu consagrado" limpando a mesa com a mão.',
    tips: {
      posture: 'Passe um paninho imaginário na mesa com sabedoria de balcão.',
      jargons: ['meu patrão', 'a vida é igual litrão', 'tá na conta', 'depois do segundo melhora'],
      avoid: 'Nunca seja esnobe — fale com calor humano.'
    }
  },
  {
    id: 'bo9',
    deck: 'boteco',
    title: 'Mestre do Truco que blefa até no valor do Pix',
    difficulty: 'Fácil',
    topic: 'Qual é a habilidade mais importante numa negociação?',
    mission: 'Bata na mesa uma vez e pergunte desconfiado se "você tem certeza mesmo desse seu argumento".',
    tips: {
      posture: 'Olhar penetrante, sorrisinho de canto e blefe de quem não tem carta nenhuma.',
      jargons: ['tá correndo?', 'pede seis!', 'tô de zap', 'na minha mão nunca perco'],
      avoid: 'Não fique calmo demais — crie tensão absurda com nada.'
    }
  },
  {
    id: 'bo10',
    deck: 'boteco',
    title: 'Síndico em campanha eterna de condomínio',
    difficulty: 'Médio',
    topic: 'O que precisa mudar urgente pra gente viver melhor em grupo?',
    mission: 'Mencione "o barulho no salão de festas depois das 22h" e o "regimento interno".',
    tips: {
      posture: 'Mãos juntas com ar político prometendo câmera no portão até sexta.',
      jargons: ['tá na ata', 'votação em assembleia', 'fundo de reserva', 'a oposição trava tudo'],
      avoid: 'Nunca assuma que sumiu o dinheiro — é "obra emergencial na bomba".'
    }
  }
];

export const PLOT_TWISTS = [
  'Alguém acabou de descobrir que você veio de ônibus. Justifique sem sair do personagem!',
  'A partir de agora, fale 20% mais esnobe e dramático.',
  'Finja que você conhece pessoalmente o dono deste lugar.',
  'Invente uma estatística 100% falsa com cara de especialista absoluto.',
  'Comece sua próxima resposta com "Olha, pouca gente sabe disso, mas..."',
  'Você acabou de perder -500 de aura! Tente recuperar com a maior cara de pau.',
  'Reclame sutilmente da temperatura ou da iluminação sem quebrar o papel.',
  'Elogie alguém da mesa com uma frase completamente passivo-agressiva.',
  'Diga que você precisou cancelar um compromisso GIGANTE pra estar aqui hoje.',
  'Solte uma palavra em inglês, francês ou coreano (mesmo errada de propósito).',
  'A partir de agora, olhe pros lados antes de revelar "segredos".',
  'Diga que um parente seu é MUITO famoso nessa área que você tá larpando.',
  'Reaja à próxima pergunta como se fosse um insulto pessoal leve.',
  'Peça pra alguém da mesa "confirmar o que você disse" como se fosse sua cúmplice.',
  'Encaixe a expressão "é pura resenha" mantendo a cara 100% séria.',
  'Fale um valor em dinheiro absurdamente desproporcional (alto ou minúsculo).',
  'Finja que acabou de receber um Pix de R$ 0,01 cobrando uma dívida.',
  'Dê um nome completamente aleatório pra um suposto "mentor" seu.',
  'A partir de agora, termine uma frase com "...entendeu o nível?"',
  'Suspire fundo e diga que "antes de 2020 era muito mais autêntico".',
  'Culpe Mercúrio retrógrado por qualquer detalhe que te criticarem.',
  'Mude de assunto por 3 segundos pra comentar algo bobo da mesa e volte firme pro papel.',
  'Diga que te convidaram pra dar uma palestra/entrevista sobre isso semana que vem.',
  'Olhe pro relógio imaginário e diga que seu "horário nobre" tá começando.',
  'Faça uma analogia péssima comparando o tema com bolo de pote ou café.',
  'Negue com a cabeça toda vez que falarem "não" pelos próximos 20 segundos.',
  'Fale sussurrando na sua próxima resposta como se alguém tivesse gravando.',
  'Elogie uma pessoa imaginária que "sempre acreditou em você desde o começo".',
  'Solte uma risada irônica curtinha e diga "amadores..." depois da próxima pergunta.',
  'Fale em terceira pessoa sobre si mesmo em exatamente uma frase!'
];

export const TABLE_QUESTIONS = [
  'Quanto custa entrar nesse seu mundo aí? Fala um número exato!',
  'Qual foi o maior mico que você já pagou fazendo isso?',
  'Quem é a maior referência dessa área pra você? (Nome e sobrenome!)',
  'Explica pra uma criança de 8 anos o que você faz de verdade.',
  'O que te dá mais raiva em quem finge saber disso?',
  'Como você explica isso pro seu tio no churrasco de domingo?',
  'Qual é o detalhe técnico que separa um amador de um profissional?',
  'Se você tivesse que ensinar isso amanhã, qual seria a aula número 1?',
  'Me diz 3 coisas essenciais que não podem faltar na sua rotina.',
  'Qual foi a última vez que você realmente viveu isso na prática?',
  'Você recomendaria isso pro seu pior inimigo? Por quê?',
  'Qual é o erro mais bobo que todo iniciante comete?',
  'Quanto tempo por dia você dedica pra manter esse nível?',
  'Se sumisse tudo amanhã, você conseguiria viver sem isso?',
  'Cita uma memória marcante da sua infância ligada a isso.',
  'O que você acha da galera mais nova que tá entrando nisso hoje?',
  'Qual é o seu "ritual" antes de começar?',
  'Isso te dá mais dinheiro, paz de espírito ou dor de cabeça?',
  'Me convence em 1 frase a abandonar minha vida e seguir seu caminho.',
  'Qual é a mentira mais comum que as pessoas contam sobre isso?',
  'Se eu olhar seu celular agora, que app ou foto prova que você é real?',
  'Qual foi o seu primeiro contato com isso? Onde você tava?',
  'Tem algum acessório ou objeto obrigatório pra quem é raiz?',
  'Em que momento você percebeu que tava "acima da média"?',
  'Manda uma palavra difícil desse universo e explica o que significa!',
  'Quem aqui na mesa teria mais chance de dar certo nisso?',
  'Qual foi a pior crítica que você já ouviu e como respondeu?',
  'Se isso virasse filme, quem interpretaria você?',
  'Qual é o momento exato em que você sabe que "não é pra todo mundo"?',
  'Fala uma polêmica que divide a comunidade disso!'
];

export const POSER_DECKS = {
  pop_net: { id: 'pop_net', shortName: 'Pop & Internet', emoji: '🍿', description: 'K-pop, BBB, F1, Letterboxd, games e fandoms.' },
  cult_trend: { id: 'cult_trend', shortName: 'Shitpost & Cult', emoji: '💀', description: 'Matcha, aura, vinil, café especial e skincare.' },
  boteco_br: { id: 'boteco_br', shortName: 'Raiz & Boteco', emoji: '🍺', description: 'Truco, churrasco, síndico, Uber e feira.' },
  nichos_p: { id: 'nichos_p', shortName: 'Nichos & Hobbies', emoji: '🎯', description: 'Teclado mecânico, RPG, xadrez, cosplay e mais.' },
  profissoes: { id: 'profissoes', shortName: 'Profissões', emoji: '💼', description: 'Dentista, dev, piloto, médico, advogado e chef.' },
  esportes_p: { id: 'esportes_p', shortName: 'Esporte & Fit', emoji: '⚽', description: 'Maratona, surf, beach tennis, jiu-jitsu e crossfit.' }
};

export const POSER_DEBATE_QUESTIONS = [
  'Qual é o erro mais clássico de quem tá começando nisso?',
  'Quanto você gastou da última vez que realmente praticou/fez isso?',
  'Fala um equipamento, app ou detalhe que só quem entende conhece!',
  'Qual é a maior mentira que contam sobre esse universo?',
  'Em que momento você percebeu que isso virou vício/rotina?',
  'O que te dá mais raiva em quem finge gostar disso?',
  'Se você tivesse que explicar isso pra sua vó em 1 frase, o que diria?',
  'Qual é o ritual obrigatório antes de começar?',
  'Cita uma referência famosa disso sem entregar o nome direto!',
  'O que diferencia um amador de alguém realmente avançado?',
  'Qual foi o maior mico que você já passou por causa disso?',
  'Vale a pena começar hoje ou "antes era melhor"?',
  'Se isso desaparecesse amanhã, o que mais faria falta?',
  'Qual horário do dia é o melhor pra fazer isso?',
  'Fala uma polêmica que sempre dá briga na comunidade disso!'
];

export const POSER_TOPICS = [
  // === 🍿 POP & INTERNET (12) ===
  {
    id: 'pt1', deck: 'pop_net', category: 'Pop & Internet', topic: 'Fã de K-pop',
    expertTips: ['Cite comeback, photocard, lightstick ou bias sem falar o nome do grupo.', 'Fale com orgulho de quem acorda de madrugada pro lançamento.'],
    larperSurvivalTips: ['Fale de "dedicação absurda", "estética impecável" e "comunidade unida".', 'Diga que "você só entende depois que mergulha nesse mundo".', 'Concorde sorrindo quando citarem coreografia ou vídeo.'],
    larperJargons: ['energia', 'conceito', 'comunidade fiel'],
    debateQuestions: ['Como você acompanha um lançamento importante?', 'Qual item colecionável você pagaria mais caro?']
  },
  {
    id: 'pt2', deck: 'pop_net', category: 'Pop & Internet', topic: 'Comentarista de BBB',
    expertTips: ['Cite paredão, planta, sincerão ou leitura de jogo.', 'Fale como quem analisa comportamento humano ao vivo.'],
    larperSurvivalTips: ['Diga "é fascinante ver como as pessoas mudam sob pressão".', 'Use palavras como "enredo", "estratégia" e "carisma".', 'Comente que "muita gente finge que não acompanha mas opina".'],
    larperJargons: ['leitura de jogo', 'enredo', 'carisma'],
    debateQuestions: ['O que faz alguém ser eliminado cedo?', 'Como você identifica quem tá atuando lá dentro?']
  },
  {
    id: 'pt3', deck: 'pop_net', category: 'Pop & Internet', topic: 'Fã de Novela das 9',
    expertTips: ['Cite vilã icônica, gancho de sexta ou trilha de abertura.', 'Fale da emoção do capítulo final.'],
    larperSurvivalTips: ['Diga "todo mundo finge que não vê, mas para tudo no clímax".', 'Fale de "drama exagerado que prende a família inteira".', 'Mencione "saudades da época de ouro".'],
    larperJargons: ['trama', 'vilão marcante', 'gancho'],
    debateQuestions: ['O que não pode faltar numa grande reviravolta?', 'Qual é a melhor hora pra parar tudo e assistir?']
  },
  {
    id: 'pt4', deck: 'pop_net', category: 'Pop & Internet', topic: 'Cinéfilo de Letterboxd',
    expertTips: ['Cite review curta irônica, top 4 ou nota em estrelas.', 'Evite falar só "filme" — fale de direção e ritmo.'],
    larperSurvivalTips: ['Diga "acho que a maioria superestima os mais famosos".', 'Fale de "repertório", "ritmo" e "experiência pessoal".', 'Sorria de canto quando falarem de sucesso comercial.'],
    larperJargons: ['superestimado', 'repertório', 'minha nota'],
    debateQuestions: ['Qual é o seu critério pra dar nota máxima?', 'O que te faz abandonar algo na metade?']
  },
  {
    id: 'pt5', deck: 'pop_net', category: 'Pop & Internet', topic: 'Pro-player de Valorant / LoL',
    expertTips: ['Cite fila ranqueada, ping, patch ou culpar o time.', 'Fale como quem leva a partida mais sério que a vida.'],
    larperSurvivalTips: ['Diga "meu maior obstáculo quase sempre é depender dos outros".', 'Fale de "reflexo", "comunicação" e "consistência".', 'Reclame que "uma atualização estraga tudo".'],
    larperJargons: ['time pesa', 'consistência', 'leitura rápida'],
    debateQuestions: ['Qual é a pior desculpa depois de perder?', 'Quanto tempo de treino precisa pra não enferrujar?']
  },
  {
    id: 'pt6', deck: 'pop_net', category: 'Pop & Internet', topic: 'Fã de Fórmula 1',
    expertTips: ['Cite pit stop, estratégia de pneu ou ultrapassagem no final.', 'Dê uma indireta pra quem só viu série.'],
    larperSurvivalTips: ['Fale de "milissegundos que definem tudo" e "estratégia de equipe".', 'Diga que "acompanhar domingo cedo é ritual".', 'Elogie quem "mantém sangue frio sob pressão".'],
    larperJargons: ['estratégia', 'milissegundos', 'ritual de domingo'],
    debateQuestions: ['O que ganha mais resultado: talento ou equipamento?', 'Qual erro de equipe mais te tira do sério?']
  },
  {
    id: 'pt7', deck: 'pop_net', category: 'Pop & Internet', topic: 'Stan de Diva Pop',
    expertTips: ['Cite era icônica, chart, turnê ou coreografia.', 'Defenda com paixão absoluta.'],
    larperSurvivalTips: ['Fale de "impacto cultural", "legado" e "números absurdos".', 'Diga "o problema é que as pessoas não reconhecem na hora".', 'Use "icônico" com total segurança.'],
    larperJargons: ['impacto cultural', 'legado', 'era marcada'],
    debateQuestions: ['O que separa quem é lendário de quem é passageiro?', 'Qual detalhe da apresentação te faz arrepiar?']
  },
  {
    id: 'pt8', deck: 'pop_net', category: 'Pop & Internet', topic: 'Otaku / Fã de Anime',
    expertTips: ['Cite arco de redenção, filler ou ler o original.', 'Cuidado pra não entregar o país de origem cedo.'],
    larperSurvivalTips: ['Diga "a versão original sempre tem mais profundidade".', 'Fale de "evolução do protagonista" e "episódios desnecessários".', 'Concorde se alguém reclamar de adaptação.'],
    larperJargons: ['obra original', 'evolução', 'adaptação'],
    debateQuestions: ['Original ou adaptado: qual você defende?', 'Como você convence um amigo a começar uma história longa?']
  },
  {
    id: 'pt9', deck: 'pop_net', category: 'Pop & Internet', topic: 'Fã de True Crime',
    expertTips: ['Cite podcast, mistério sem solução ou ouvir lavando louça.', 'Mantenha o tom sombrio e curioso.'],
    larperSurvivalTips: ['Diga "eu escuto isso pra relaxar enquanto faço tarefas de casa".', 'Fale de "detalhes que ninguém percebeu" e "reviravoltas reais".', 'Mencione que "a realidade é mais bizarra que ficção".'],
    larperJargons: ['detalhe oculto', 'investigação', 'bizarro'],
    debateQuestions: ['O que te faz ficar obcecado por uma história dessas?', 'Você confia na versão oficial ou sempre suspeita?']
  },
  {
    id: 'pt10', deck: 'pop_net', category: 'Pop & Internet', topic: 'Colecionador de Labubu / Bonecos',
    expertTips: ['Cite caixa lacrada, versão secreta ou valor de revenda.', 'Trate como investimento sério.'],
    larperSurvivalTips: ['Fale de "edição limitada", "condição impecável" e "valorização".', 'Diga "eu nunca abro pra não perder o valor".', 'Use "raridade" sem pestanejar.'],
    larperJargons: ['edição limitada', 'lacrado', 'valorização'],
    debateQuestions: ['Você prefere deixar guardado ou exibir na sala?', 'Qual é a sensação de tirar o item raro?']
  },
  {
    id: 'pt11', deck: 'pop_net', category: 'Pop & Internet', topic: 'Streamer da Twitch',
    expertTips: ['Cite chat ao vivo, moderação, microfone ou madrugada.', 'Fale de manter energia por horas seguidas.'],
    larperSurvivalTips: ['Fale de "interagir com quem tá assistindo em tempo real".', 'Diga "falar sozinho no começo é o mais difícil".', 'Use "comunidade", "engajamento" e "horário fixo".'],
    larperJargons: ['tempo real', 'comunidade', 'constância'],
    debateQuestions: ['Como você lida quando ninguém comenta nada?', 'Qual acessório faz mais diferença na qualidade?']
  },
  {
    id: 'pt12', deck: 'pop_net', category: 'Pop & Internet', topic: 'Crítico Musical do X',
    expertTips: ['Cite produção crua, álbum datado ou nota decimal.', 'Dê opiniões polêmicas de propósito.'],
    larperSurvivalTips: ['Diga "faltou coesão e personalidade no projeto".', 'Use "datado" e "experimental" com cara entediada.', 'Critique quem só escuta o que tá no topo.'],
    larperJargons: ['coesão', 'datado', 'superficial'],
    debateQuestions: ['Um grande sucesso comercial pode ser ruim?', 'O que salva um projeto mediano?']
  },

  // === 💀 SHITPOST & CULT (10) ===
  {
    id: 'pt13', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Homem Performático do Matcha',
    expertTips: ['Cite ecobag, bebida verde gelada, fone com fio ou livro no transporte.', 'Mantenha o tom calmo e desconstruído.'],
    larperSurvivalTips: ['Fale de "estética", "autenticidade" e "fugir do padrão".', 'Use voz suave com pausas reflexivas.', 'Diga "é sobre cuidar da própria energia em público".'],
    larperJargons: ['energia', 'desconstruído', 'minimalista'],
    debateQuestions: ['Que acessório você sempre carrega pra compor a vibe?', 'Por que as pessoas julgam tanto o gosto alheio?']
  },
  {
    id: 'pt14', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Coach de Farmar Aura',
    expertTips: ['Cite silêncio estratégico, postura e "perder pontos de aura".', 'Responda devagar demais.'],
    larperSurvivalTips: ['Diga "quem fala demais entrega tudo de graça".', 'Fale de "presença", "respeito silencioso" e "autocontrole".', 'Evite rir alto — mantenha expressão neutra.'],
    larperJargons: ['presença', 'autocontrole', 'pose'],
    debateQuestions: ['O que destrói a imagem de alguém em 2 segundos?', 'Como se recupera depois de pagar um mico?']
  },
  {
    id: 'pt15', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Barista de Café Especial',
    expertTips: ['Cite temperatura da água, moagem ou acidez sem dizer "café".', 'Despreze açúcar sutilmente.'],
    larperSurvivalTips: ['Fale sobre "equilíbrio", "ritual" e "qualidade da matéria-prima".', 'Imite o tom sério de quem falou antes.', 'Critique quem "faz com pressa de qualquer jeito".'],
    larperJargons: ['equilíbrio', 'matéria-prima', 'ritual'],
    debateQuestions: ['O que estraga completamente a experiência?', 'Qual é a regra número 1 pro iniciante não errar?']
  },
  {
    id: 'pt16', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Colecionador de Vinil',
    expertTips: ['Cite agulha, lado B, poeira ou garimpo em sebo.', 'Fale com carinho nostálgico.'],
    larperSurvivalTips: ['Fale da "experiência física completa, não só o resultado".', 'Diga que "coisa antiga tem outra alma e calor".', 'Reclame que "hoje tá tudo descartável e rápido".'],
    larperJargons: ['outra alma', 'experiência física', 'garimpo'],
    debateQuestions: ['Por que pagar caro por algo que existe de graça?', 'O que você confere antes de comprar usado?']
  },
  {
    id: 'pt17', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Sommelier de Vinho',
    expertTips: ['Cite safra, tanino, taça ou harmonização.', 'Nunca use a palavra "gostoso".'],
    larperSurvivalTips: ['Fale de "aroma", "retrogosto" e "não ter pressa pra apreciar".', 'Diga "o contexto e a temperatura mudam tudo".', 'Gire a mão discretamente ao pensar.'],
    larperJargons: ['equilibrado', 'temperatura certa', 'harmoniza'],
    debateQuestions: ['Preço alto sempre garante qualidade?', 'Como perceber se alguém tá só fingindo entender?']
  },
  {
    id: 'pt18', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Astrólogo de Mapa Astral',
    expertTips: ['Cite horário de nascimento, ascendente ou ciclo retrógrado.', 'Explique defeitos como "tendência cósmica".'],
    larperSurvivalTips: ['Diga "não é coincidência, tudo funciona em ciclos".', 'Peça detalhes da pessoa antes de responder.', 'Use "energia", "fase" e "autoconhecimento".'],
    larperJargons: ['ciclos', 'energia', 'alinhamento'],
    debateQuestions: ['O que você pergunta primeiro pra analisar alguém?', 'Você culpa o universo quando dá tudo errado?']
  },
  {
    id: 'pt19', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Influencer de Skincare',
    expertTips: ['Cite rotina noturna, proteção solar ou textura leve.', 'Fale tocando de leve o rosto.'],
    larperSurvivalTips: ['Fale de "constância diária", "prevenção" e "menos agressão".', 'Diga "o resultado não aparece do dia pra noite".', 'Elogie quem "cuida do básico bem feito".'],
    larperJargons: ['constância', 'prevenção', 'rotina'],
    debateQuestions: ['Qual passo ninguém nunca pode pular?', 'Produto barato funciona ou é ilusão?']
  },
  {
    id: 'pt20', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Artista Conceitual',
    expertTips: ['Cite incômodo, vazio ou provocação ao público.', 'Faça algo simples soar filosófico.'],
    larperSurvivalTips: ['Diga "se todo mundo entendeu fácil, talvez faltou camada".', 'Fale de "propósito", "interpretação livre" e "processo".', 'Pense 3 segundos antes de soltar uma frase enigmática.'],
    larperJargons: ['camada', 'provocação', 'processo'],
    debateQuestions: ['O que faz algo ser genial e não só preguiçoso?', 'Você liga se o público não entender nada?']
  },
  {
    id: 'pt21', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Fotógrafo Analógico',
    expertTips: ['Cite esperar revelar, luz natural ou 36 poses contadas.', 'Valorize a imperfeição.'],
    larperSurvivalTips: ['Diga "ter limite te obriga a pensar mais antes de agir".', 'Fale de "espera", "surpresa" e "textura natural".', 'Reclame que "hoje todo mundo faz mil vezes sem sentir".'],
    larperJargons: ['imperfeição', 'limite', 'espera'],
    debateQuestions: ['Qual é a pior parte de depender do processo antigo?', 'O erro faz parte do charme?']
  },
  {
    id: 'pt22', deck: 'cult_trend', category: 'Shitpost & Cult', topic: 'Membro de Clube do Livro',
    expertTips: ['Cite encontro mensal, discussão de capítulo ou tradução.', 'Brinque com quem não leu até o fim.'],
    larperSurvivalTips: ['Diga "cada pessoa tira uma interpretação completamente diferente".', 'Fale de "ritmo", "narrativa densa" e "troca de ideias".', 'Admita sorrindo que "nem sempre dá tempo de terminar".'],
    larperJargons: ['narrativa', 'interpretação', 'troca'],
    debateQuestions: ['O que faz alguém fingir que terminou até o final?', 'Ouvir a opinião dos outros muda sua visão?']
  },

  // === 🍺 RAIZ & BOTECO (11) ===
  {
    id: 'pt23', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Jogador de Truco',
    expertTips: ['Cite blefe, zap, seis ou mão de ferro.', 'Fale alto e seguro mesmo sem ter nada.'],
    larperSurvivalTips: ['Diga "não é sobre o que você tem, é sobre a cara que você faz".', 'Fale de "psicológico", "leitura do adversário" e "coragem".', 'Mencione que "é melhor perder rindo do que correr".'],
    larperJargons: ['blefe', 'psicológico', 'coragem'],
    debateQuestions: ['Qual sinal entrega que alguém tá mentindo?', 'Vale mais talento ou cara de pau?']
  },
  {
    id: 'pt24', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Chef de Churrasco',
    expertTips: ['Cite ponto, brasa, sal grosso ou descanso na tábua.', 'Fale da regra sagrada contra palpiteiro.'],
    larperSurvivalTips: ['Fale que "menos é mais" e "calor certo faz toda diferença".', 'Diga "todo mundo quer dar palpite na hora que você tá trabalhando".', 'Use "tempo certo" e "paciência".'],
    larperJargons: ['menos é mais', 'paciência', 'palpiteiro'],
    debateQuestions: ['Qual erro imperdoável estraga tudo na hora?', 'Qual é o segredo pra agradar todo mundo?']
  },
  {
    id: 'pt25', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Técnico de Futebol de Sofá',
    expertTips: ['Cite escalação, falta de raça ou demitir o treinador.', 'Reclame com paixão de domingo.'],
    larperSurvivalTips: ['Diga "tá faltando vontade e organização simples".', 'Fale "qualquer um vendo de fora percebe o erro óbvio".', 'Use "no meu tempo" com convicção.'],
    larperJargons: ['falta vontade', 'organização', 'no meu tempo'],
    debateQuestions: ['O que você mudaria imediatamente se mandasse?', 'A culpa é sempre do comando ou da execução?']
  },
  {
    id: 'pt26', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Síndico de Condomínio',
    expertTips: ['Cite regimento, grupo do prédio, barulho às 22h ou assembleia.', 'Tenha paciência de monge cansado.'],
    larperSurvivalTips: ['Diga "ninguém lê as regras, só reclamam depois".', 'Fale de "convivência difícil", "reunião eterna" e "mediar briga boba".', 'Use "bom senso" suspirando fundo.'],
    larperJargons: ['bom senso', 'regras', 'convivência'],
    debateQuestions: ['Qual é a reclamação mais absurda que você já ouviu?', 'Como sobreviver a um grupo de 100 pessoas?']
  },
  {
    id: 'pt27', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Mecânico de Carro Velho',
    expertTips: ['Cite barulho estranho, peça de ferro ou "essa peça não fabrica mais".', 'Confie no ouvido técnico.'],
    larperSurvivalTips: ['Diga "hoje em dia fazem tudo descartável só pra quebrar".', 'Fale de "identificar o problema só pelo som".', 'Reclame de "quem ignora manutenção básica".'],
    larperJargons: ['manutenção', 'pelo som', 'descartável'],
    debateQuestions: ['Coisa antiga dura mais ou é nostalgia?', 'Qual sinal a pessoa ignora até dar prejuízo?']
  },
  {
    id: 'pt28', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Motorista de Uber',
    expertTips: ['Cite trânsito, nota do app, ar-condicionado ou passageiro sumido.', 'Tenha histórias bizarras na ponta da língua.'],
    larperSurvivalTips: ['Fale de "escutar cada história surreal de desconhecidos".', 'Diga "o pior é esperar quem atrasa sem avisar".', 'Use "rota", "paciência" e "avaliação".'],
    larperJargons: ['avaliação', 'paciência', 'história surreal'],
    debateQuestions: ['Qual tipo de cliente tira sua paz na hora?', 'Prefere silêncio total ou boa conversa?']
  },
  {
    id: 'pt29', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Entregador de App',
    expertTips: ['Cite chuva, subida, interfone quebrado ou código de confirmação.', 'Valorize a agilidade.'],
    larperSurvivalTips: ['Fale de "lidar com a pressa dos outros o dia inteiro".', 'Diga "conhecer cada atalho faz ganhar tempo".', 'Mencione "dia de chuva muda tudo".'],
    larperJargons: ['atalho', 'pressa', 'dia de chuva'],
    debateQuestions: ['O que mais atrasa seu rendimento num dia cheio?', 'Qual gesto simples do cliente salva o seu dia?']
  },
  {
    id: 'pt30', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Frequentador de Feira Livre',
    expertTips: ['Cite ir cedo, xepa, pastel ou provar antes de comprar.', 'Fale com alegria matinal.'],
    larperSurvivalTips: ['Diga "o segredo é escolher pelo cheiro e chegar cedo".', 'Fale de "qualidade muito melhor que mercado comum".', 'Mencione "o lanche final faz parte do programa".'],
    larperJargons: ['chegar cedo', 'qualidade', 'tradição'],
    debateQuestions: ['Qual é a melhor hora: bem cedo ou no final?', 'Você negocia preço ou já tem seu lugar fixo?']
  },
  {
    id: 'pt31', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Dono de Pet Shop',
    expertTips: ['Cite ração, banho, pelo embolado ou dono superprotetor.', 'Sorria com carinho paciente.'],
    larperSurvivalTips: ['Diga "às vezes o mais difícil não é o bichinho, é o dono".', 'Fale de "confiança", "carinho" e "paciência diária".', 'Mencione "cada um tem sua personalidade".'],
    larperJargons: ['personalidade', 'confiança', 'cuidado'],
    debateQuestions: ['O que dá mais trabalho na rotina?', 'Quem precisa de mais paciência?']
  },
  {
    id: 'pt32', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Fofoqueiro de Bairro',
    expertTips: ['Cite janela, câmera, carro diferente ou "não gosto de falar".', 'Crie suspense antes de falar.'],
    larperSurvivalTips: ['Diga "eu nem reparo na vida de ninguém, mas os detalhes chamam atenção".', 'Fale baixo e com ar misterioso.', 'Deixe sempre uma dúvida no ar.'],
    larperJargons: ['detalhes', 'coincidência', 'eu nem reparo'],
    debateQuestions: ['Você confia na sua fonte ou sempre investiga?', 'Qual é a melhor hora pra ficar de olho?']
  },
  {
    id: 'pt33', deck: 'boteco_br', category: 'Raiz & Boteco', topic: 'Festeiro de Carnaval',
    expertTips: ['Cite bloco cedo, glitter, pochete ou hidratação.', 'Fale com energia inesgotável.'],
    larperSurvivalTips: ['Fale de "sobreviver na multidão com estratégia e alegria".', 'Diga "o segredo é conforto, água e bom humor".', 'Mencione "é maratona, não corrida curta".'],
    larperJargons: ['maratona', 'estratégia', 'energia'],
    debateQuestions: ['O que nunca pode faltar na bolsa/bolso?', 'Qual é a regra pra durar até o final?']
  },

  // === 🎯 NICHOS & HOBBIES (11) ===
  {
    id: 'pt34', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Colecionador de Teclado Mecânico',
    expertTips: ['Cite switch, som, keycap ou lubrificação.', 'Fale da sensação nos dedos.'],
    larperSurvivalTips: ['Fale que "quem nunca usou acha frescura, mas depois não volta atrás".', 'Diga "o som e o toque mudam totalmente a experiência".', 'Use "customização" e "investimento".'],
    larperJargons: ['toque', 'customização', 'sem volta'],
    debateQuestions: ['O que você sente primeiro ao testar um bom?', 'É necessidade real ou paixão estética?']
  },
  {
    id: 'pt35', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Jogador de RPG de Mesa',
    expertTips: ['Cite dados, ficha, mestre ou campanha que nunca acaba.', 'Fale de improviso com amigos.'],
    larperSurvivalTips: ['Diga "depende muito da química do grupo e da criatividade".', 'Fale que "uma sessão dura horas sem ninguém perceber".', 'Use "estratégia", "sorte" e "narrativa".'],
    larperJargons: ['criatividade', 'estratégia', 'narrativa'],
    debateQuestions: ['Qual é a coisa mais difícil de combinar com o grupo?', 'O que torna uma sessão inesquecível?']
  },
  {
    id: 'pt36', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Padeiro de Fermentação Natural',
    expertTips: ['Cite tempo de descanso, crosta, forno ou "alimentar" a base.', 'Trate o processo como algo vivo.'],
    larperSurvivalTips: ['Diga que "não dá pra apressar o processo".', 'Fale de "textura", "temperatura certa" e "cheiro da infância".', 'Mencione que "é quase uma terapia".'],
    larperJargons: ['processo lento', 'textura', 'terapia'],
    debateQuestions: ['O que muda o resultado entre inverno e verão?', 'Qual parte dá mais orgulho no final?']
  },
  {
    id: 'pt37', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Paisagista de Suculentas',
    expertTips: ['Cite drenagem, sol da manhã ou não exagerar na água.', 'Fale com ternura paciente.'],
    larperSurvivalTips: ['Diga "o maior erro é cuidar demais e sufocar".', 'Fale de "ambiente", "luz" e "observar os sinais".', 'Diga "cada espécie tem seu ritmo".'],
    larperJargons: ['sinais', 'ritmo', 'cuidar demais'],
    debateQuestions: ['Por que tanta gente mata logo no primeiro mês?', 'O que você olha primeiro pra salvar?']
  },
  {
    id: 'pt38', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Bartender / Mixologista',
    expertTips: ['Cite gelo, xarope, aroma ou cliente pedindo "mais forte".', 'Fale de equilíbrio de sabores.'],
    larperSurvivalTips: ['Diga "um detalhe minúsculo muda o resultado final inteiro".', 'Fale de "equilíbrio", "criatividade" e "leitura do cliente".', 'Mencione "trabalhar sob pressão sorrindo".'],
    larperJargons: ['equilíbrio', 'aroma', 'detalhe'],
    debateQuestions: ['O que entrega que um lugar é amador?', 'Qual ingrediente subestimado faz milagre?']
  },
  {
    id: 'pt39', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Ator de Teatro',
    expertTips: ['Cite ensaio, improviso, palco ou frio na barriga.', 'Fale da troca ao vivo.'],
    larperSurvivalTips: ['Diga "cada vez que você faz é completamente diferente".', 'Fale de "entrega emocional" e "energia de quem assiste".', 'Mencione "preparação evita travar".'],
    larperJargons: ['ao vivo', 'entrega', 'improviso'],
    debateQuestions: ['O que você faz se esquecer tudo no meio?', 'O nervosismo some ou vira combustível?']
  },
  {
    id: 'pt40', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'DJ de Música Eletrônica',
    expertTips: ['Cite pista, transição, grave ou ler a energia na madrugada.', 'Fale de controle de clima.'],
    larperSurvivalTips: ['Fale de "ler a energia do ambiente" e "timing perfeito".', 'Diga "o segredo é nunca quebrar o ritmo".', 'Use "conexão" e "construção".'],
    larperJargons: ['timing', 'clima', 'construção'],
    debateQuestions: ['Qual erro esvazia todo mundo na hora?', 'Você planeja tudo antes ou decide na hora?']
  },
  {
    id: 'pt41', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Cosplayer',
    expertTips: ['Cite costura, peruca, evento ou passar horas no acabamento.', 'Fale de orgulho artesanal.'],
    larperSurvivalTips: ['Diga "dá muito mais trabalho do que parece na foto".', 'Fale de "fidelidade aos detalhes", "conforto" e "dedicação".', 'Mencione "improvisar com o que tem".'],
    larperJargons: ['acabamento', 'fidelidade', 'dedicação'],
    debateQuestions: ['Qual parte costuma demorar mais tempo?', 'Prioriza beleza ou conseguir respirar e andar?']
  },
  {
    id: 'pt42', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Jogador de Xadrez',
    expertTips: ['Cite abertura, relógio, sacrifício ou pensar 3 jogadas na frente.', 'Mantenha calma fria.'],
    larperSurvivalTips: ['Diga "um único descuido apaga meia hora de vantagem".', 'Fale de "paciência", "antecipação" e "controle emocional".', 'Mencione "respeitar o tempo".'],
    larperJargons: ['antecipação', 'tempo', 'descuido'],
    debateQuestions: ['Você prefere jogar no impulso rápido ou com calma?', 'Qual é o erro mais doloroso de aceitar?']
  },
  {
    id: 'pt43', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Observador de Aves',
    expertTips: ['Cite acordar cedo, binóculo, silêncio ou identificar pelo canto.', 'Fale de paciência zen.'],
    larperSurvivalTips: ['Diga "a maioria passa do lado sem nunca reparar".', 'Fale de "silêncio absoluto", "madrugada" e "olho treinado".', 'Use "raridade" e "natureza".'],
    larperJargons: ['silêncio', 'olho treinado', 'raridade'],
    debateQuestions: ['Qual é o segredo pra não espantar nada?', 'Você prefere fotografar ou só registrar?']
  },
  {
    id: 'pt44', deck: 'nichos_p', category: 'Nichos & Hobbies', topic: 'Sneakerhead (Colecionador de Tênis)',
    expertTips: ['Cite drop limitado, não dobrar o bico ou manter na caixa.', 'Avalie pisada com respeito.'],
    larperSurvivalTips: ['Fale de "história por trás do modelo", "conservação" e "revenda".', 'Diga "dá dó usar em dia de chuva".', 'Use "exclusivo" e "peça chave".'],
    larperJargons: ['conservação', 'exclusivo', 'dia de chuva'],
    debateQuestions: ['Usa sem medo ou guarda só pra ocasião especial?', 'Como saber se alguém tá usando algo falso?']
  },

  // === 💼 PROFISSÕES (10) ===
  {
    id: 'pt45', deck: 'profissoes', category: 'Profissões', topic: 'Cirurgião Dentista',
    expertTips: ['Cite prevenção, raio-x ou paciente que foge da cadeira.', 'Cuidado pra não dizer "dente".'],
    larperSurvivalTips: ['Diga "muita gente só procura quando dói"!', 'Mencione "precisão", "higiene" e "atendimento humanizado".', 'Use "cada caso é único, precisa avaliar".'],
    larperJargons: ['prevenção', 'só quando dói', 'avaliar antes'],
    debateQuestions: ['Qual desculpa o cliente mais inventa?', 'O que o medo das pessoas atrapalha?']
  },
  {
    id: 'pt46', deck: 'profissoes', category: 'Profissões', topic: 'Advogado',
    expertTips: ['Cite prazo, contrato, audiência ou responder "depende".', 'Fale de ler letras miúdas.'],
    larperSurvivalTips: ['Comece sua frase com "Depende do contexto, mas..."', 'Diga "a maioria dos problemas se evita lendo com calma antes".', 'Use "estratégia" e "argumentação".'],
    larperJargons: ['depende', 'ler com calma', 'contexto'],
    debateQuestions: ['Qual erro ingênuo gera a maior dor de cabeça?', 'Você confia na palavra ou só no papel?']
  },
  {
    id: 'pt47', deck: 'profissoes', category: 'Profissões', topic: 'Piloto de Avião',
    expertTips: ['Cite checklist, turbulência, clima ou fuso horário.', 'Fale de calma absoluta sob pressão.'],
    larperSurvivalTips: ['Fale de "rotina e protocolo salvam vidas" e "planejamento".', 'Diga "a vista lá de cima compensa o cansaço".', 'Comente que "ninguém nota quando dá tudo certo".'],
    larperJargons: ['protocolo', 'planejamento', 'fuso'],
    debateQuestions: ['O que mais atrapalha sua rotina normal?', 'Qual é a parte que dá mais adrenalina?']
  },
  {
    id: 'pt48', deck: 'profissoes', category: 'Profissões', topic: 'Designer Gráfico',
    expertTips: ['Cite fonte, contraste ou cliente pedindo "logo maior".', 'Dê uma indireta sobre gosto duvidoso.'],
    larperSurvivalTips: ['Diga "cada escolha precisa de propósito e menos poluição".', 'Reclame que "todo mundo acha que sabe fazer no improviso".', 'Use "harmonia" e "hierarquia".'],
    larperJargons: ['propósito', 'harmonia', 'menos poluição'],
    debateQuestions: ['Qual pedido de cliente te dá arrepio na hora?', 'Dá pra ensinar bom gosto ou é repertório?']
  },
  {
    id: 'pt49', deck: 'profissoes', category: 'Profissões', topic: 'Estudante de Medicina',
    expertTips: ['Cite plantão, café, anatomia ou prova sem fim.', 'Fale cansado e orgulhoso.'],
    larperSurvivalTips: ['Diga "dormir virou artigo de luxo".', 'Fale que "só quem tá dentro aguenta a pressão e a cobrança".', 'Use "maratona", "sacrifício" e "vontade de desistir".'],
    larperJargons: ['sem dormir', 'pressão', 'maratona'],
    debateQuestions: ['Qual é a coisa que você mais sacrificou?', 'Como você sobrevive às semanas mais pesadas?']
  },
  {
    id: 'pt50', deck: 'profissoes', category: 'Profissões', topic: 'Programador Sênior',
    expertTips: ['Cite código legado, deploy na sexta ou responder "depende".', 'Fale de bugs impossíveis.'],
    larperSurvivalTips: ['Diga "funciona na minha cabeça, mas precisa ver na prática".', 'Fale de "apagar incêndio", "gambiarra antiga" e "documentação".', 'Reclame de "reunião que podia ser mensagem".'],
    larperJargons: ['depende', 'incêndio', 'reunião inútil'],
    debateQuestions: ['O que você nunca faz numa sexta-feira?', 'Prefere criar do zero ou consertar o dos outros?']
  },
  {
    id: 'pt51', deck: 'profissoes', category: 'Profissões', topic: 'Corretor de Imóveis',
    expertTips: ['Cite localização, iluminação natural ou fechar negócio rápido.', 'Transforme defeito em charme.'],
    larperSurvivalTips: ['Fale de "potencial enorme", "oportunidade única" e "visão".', 'Diga "não vendo só espaço, vendo estilo de vida".', 'Sorria ao ouvir objeção de preço.'],
    larperJargons: ['oportunidade', 'potencial', 'estilo de vida'],
    debateQuestions: ['Como você contorna um defeito bem óbvio?', 'O cliente decide pela razão ou pela emoção?']
  },
  {
    id: 'pt52', deck: 'profissoes', category: 'Profissões', topic: 'Psicólogo',
    expertTips: ['Cite devolver a pergunta ("e como isso te faz sentir?").', 'Mantenha olhar calmo e zero julgamento.'],
    larperSurvivalTips: ['Responda perguntas com outra pergunta reflexiva.', 'Fale de "escuta ativa", "padrões" e "limites saudáveis".', 'Evite dar conselho direto.'],
    larperJargons: ['padrões', 'escuta', 'limites'],
    debateQuestions: ['As pessoas conseguem separar vida pessoal da técnica?', 'O silêncio ajuda ou atrapalha?']
  },
  {
    id: 'pt53', deck: 'profissoes', category: 'Profissões', topic: 'Recrutador de RH',
    expertTips: ['Cite perfil, fit cultural ou "vamos manter em contato".', 'Sorriso acolhedor sem prometer nada.'],
    larperSurvivalTips: ['Diga "não olhamos só técnica, olhamos a energia da pessoa".', 'Fale de "alinhamento", "cultura" e "próximos passos".', 'Nunca dê uma resposta totalmente direta.'],
    larperJargons: ['perfil', 'alinhamento', 'energia'],
    debateQuestions: ['O que te faz descartar alguém em 2 minutos?', 'O que pesa mais: experiência ou atitude?']
  },
  {
    id: 'pt54', deck: 'profissoes', category: 'Profissões', topic: 'Chef de Cozinha',
    expertTips: ['Cite mise en place, faca afiada ou hora do rush.', 'Respeito extremo por horário e limpeza.'],
    larperSurvivalTips: ['Fale de "organização antes do caos começar".', 'Diga "trabalhar em pé no calor não é glamour de TV".', 'Use "disciplina", "ponto exato" e "equipe sincronizada".'],
    larperJargons: ['organização', 'ritmo', 'sem glamour'],
    debateQuestions: ['Qual é a maior mentira que a TV mostra sobre isso?', 'Você gosta de fazer isso em casa nas folgas?']
  },

  // === ⚽ ESPORTE & FITNESS (10) ===
  {
    id: 'pt55', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Corredor de Maratona',
    expertTips: ['Cite pace, tênis de placa ou bater na parede no km 30.', 'Fale de acordar às 5h.'],
    larperSurvivalTips: ['Fale de "superação", "constância" e "cabeça forte".', 'Concorde quando citarem dor ou cansaço.', 'Use a palavra "preparo".'],
    larperJargons: ['constância', 'superação', 'preparo'],
    debateQuestions: ['Quando bate a vontade de parar tudo?', 'Qual acessório faz diferença real?']
  },
  {
    id: 'pt56', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Personal Trainer',
    expertTips: ['Cite execução, descanso ou aluno no celular.', 'Tom motivador direto.'],
    larperSurvivalTips: ['Diga "constância ganha de intensidade"!', 'Fale "muita gente faz errado só pra aparecer".', 'Use "disciplina" e "foco".'],
    larperJargons: ['execução', 'disciplina', 'sem desculpa'],
    debateQuestions: ['Qual desculpa você escuta toda segunda-feira?', 'Mais vale fazer rápido ou certo?']
  },
  {
    id: 'pt57', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Surfista',
    expertTips: ['Cite maré, vento, prancha ou acordar de madrugada.', 'Vibe super tranquila.'],
    larperSurvivalTips: ['Fale "você depende totalmente da natureza / do dia".', 'Diga "quem não pratica não entende a sensação de paz".', 'Use "esperar o momento certo".'],
    larperJargons: ['momento certo', 'natureza', 'paz'],
    debateQuestions: ['Qual é a parte mais frustrante de depender do tempo?', 'Como lidar com gente sem noção do seu lado?']
  },
  {
    id: 'pt58', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Jogador de Beach Tennis',
    expertTips: ['Cite areia pesada, raquete, saque ou resenha pós-jogo.', 'Energia social alta.'],
    larperSurvivalTips: ['Fale que "é tanto sobre a vibe com os amigos quanto sobre o esforço".', 'Diga "o visual e o pós fazem valer tudo".', 'Mencione "vento atrapalha muito".'],
    larperJargons: ['resenha', 'vento', 'energia'],
    debateQuestions: ['Joga sério pelo placar ou só pelo social?', 'O sol ou o vento irritam mais?']
  },
  {
    id: 'pt59', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Praticante de CrossFit',
    expertTips: ['Cite comunidade, superação no limite ou falar disso em toda conversa.', 'Brinque com intensidade.'],
    larperSurvivalTips: ['Diga "é uma comunidade que te puxa quando você quer desistir".', 'Fale de "intensidade", "versatilidade" e "todo dia é diferente".', 'Mencione que "virou estilo de vida".'],
    larperJargons: ['comunidade', 'no limite', 'estilo de vida'],
    debateQuestions: ['Você consegue passar 1 semana sem comentar sobre isso?', 'Como evitar exagerar no começo?']
  },
  {
    id: 'pt60', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Lutador de Jiu-Jitsu',
    expertTips: ['Cite tatame, alavanca, ego baixo ou aprender perdendo.', 'Fale com respeito marcial.'],
    larperSurvivalTips: ['Diga "lá dentro seu ego não dura dois minutos".', 'Fale de "técnica ganha de força bruta".', 'Use "humildade", "respeito" e "xadrez humano".'],
    larperJargons: ['técnica', 'humildade', 'alavanca'],
    debateQuestions: ['O que mais surpreende quem chega achando que sabe?', 'Qual lição você leva pro resto da vida?']
  },
  {
    id: 'pt61', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Ciclista de Estrada',
    expertTips: ['Cite subida, vento contra, pelotão ou acordar antes do sol.', 'Fale de distância longa.'],
    larperSurvivalTips: ['Diga "a pior parte nunca é a distância, é o vento contra".', 'Fale de "segurança na pista", "equipamento" e "liberdade".', 'Mencione "parar pra um café no meio".'],
    larperJargons: ['vento contra', 'liberdade', 'segurança'],
    debateQuestions: ['Prefere ir sozinho ou em grupo?', 'Qual é a maior treta no caminho?']
  },
  {
    id: 'pt62', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Skatista',
    expertTips: ['Cite cair mil vezes, solo liso ou acertar aquela manobra.', 'Estilo descontraído.'],
    larperSurvivalTips: ['Diga "você cai muito mais vezes do que acerta — faz parte".', 'Fale de "persistência", "olhar pra rua diferente" e "liberdade".', 'Evite tom corporativo.'],
    larperJargons: ['insistir', 'chão bom', 'estilo'],
    debateQuestions: ['Qual é o primeiro sinal de que o lugar é bom?', 'O medo de cair passa ou a gente acostuma?']
  },
  {
    id: 'pt63', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Instrutor de Yoga',
    expertTips: ['Cite respiração, presença, equilíbrio ou soltar a tensão.', 'Fale em ritmo calmo.'],
    larperSurvivalTips: ['Diga "o corpo só responde depois que a mente acalma".', 'Fale de "respiração", "equilíbrio" e "respeitar o próprio limite".', 'Respire fundo antes de responder.'],
    larperJargons: ['respiração', 'presença', 'próprio limite'],
    debateQuestions: ['Muita gente acha que é só alongamento?', 'Qual parte mais surpreende um iniciante?']
  },
  {
    id: 'pt64', deck: 'esportes_p', category: 'Esporte & Fit', topic: 'Nadador',
    expertTips: ['Cite cloro, virada, respiração ritmada ou fôlego.', 'Fale do silêncio debaixo d\'água.'],
    larperSurvivalTips: ['Diga "é o único momento em que você fica desconectado de todo mundo".', 'Fale de "ritmo", "fôlego" e "braçada limpa".', 'Comente "sair cansado mas com a cabeça leve".'],
    larperJargons: ['ritmo', 'fôlego', 'desconectado'],
    debateQuestions: ['Como você não fica entediado contando voltas?', 'Qual é a pior parte depois que termina?']
  }
];

export const LARPER_MANUAL = {
  slangTitle: 'O que é "Larper" no Brasil em 2026?',
  slangBody:
    'Antigamente LARP era RPG fantasiado no parque. Hoje no TikTok, X e Reddit BR, "larpar" virou sinônimo cômico de ser poser, performático ou sustentar um "fake it until you make it" absurdo: fingir que é bilionário de cripto, homem do matcha, fiscal de aura ou especialista em algo — e levar a mentira até o fim com a maior cara de pau!',
  rules: [
    {
      num: '01',
      title: 'Regra do 30 / 70',
      text: 'Não entregue o personagem na primeira frase! Comece sutil (30%) nos primeiros 20 segundos e só exploda o absurdo (70%) conforme o interrogatório esquenta.'
    },
    {
      num: '02',
      title: 'Postura vende 80% da farsa',
      text: 'Antes mesmo de falar, entre no corpo: suspire, cruze os braços, olhe pro relógio invisível ou finja seriedade mortal. Quanto mais sério você ficar, mais a mesa chora de rir.'
    },
    {
      num: '03',
      title: 'Nunca diga "não sei"',
      text: 'Travou numa pergunta? Invente um termo técnico em inglês, francês ou coreano, diga "isso tá sob NDA" ou responda "depende da perspectiva".'
    },
    {
      num: '04',
      title: 'Te pegaram no pulo? Dobre a aposta!',
      text: 'Se alguém desconfiar, reaja ofendido com elegância: "Nossa, achei que você acompanhava a cena..." ou "É exatamente isso que eles querem que você pense".'
    },
    {
      num: '05',
      title: 'Na Sala Online, cuidado com os Plot Twists!',
      text: 'Enquanto você atua, seus amigos podem te mandar sabotagens secretas AO VIVO no seu celular. Não explique a mudança — incorpore na hora e farme aura!'
    }
  ]
};

export function loadCustomCards() {
  try {
    const raw = localStorage.getItem(CUSTOM_CARDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomCard(card) {
  const list = loadCustomCards();
  const newCard = {
    id: `custom_${Date.now()}`,
    deck: 'custom',
    difficulty: card.difficulty || 'Caos',
    title: card.title.trim(),
    topic: card.topic.trim() || 'Como você começou nessa vida?',
    mission: card.mission.trim() || 'Sustente o personagem sem rir por 30 segundos!',
    tips: {
      posture: card.posture.trim() || 'Fale com convicção absoluta, como se fosse o maior especialista da sala.',
      jargons: (card.jargons || '')
        .split(',')
        .map((j) => j.trim())
        .filter(Boolean),
      avoid: card.avoid.trim() || 'Não ria da própria mentira nem entregue tudo na primeira pergunta.'
    }
  };
  if (newCard.tips.jargons.length === 0) {
    newCard.tips.jargons = ['pouca gente sabe', 'é outro nível', 'sempre foi assim'];
  }
  list.unshift(newCard);
  try {
    localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota
  }
  return newCard;
}

export function deleteCustomCard(id) {
  const next = loadCustomCards().filter((c) => c.id !== id);
  try {
    localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

// === MODO 4: NEM A PATO! (LARPOU?) — 48 cartas com números e fatos verificados ===
export const PATO_CARDS = [
  // 🇧🇷 BRASIL (8)
  { id: 'np1', category: '🇧🇷 Brasil', question: 'Quantos municípios existem atualmente no Brasil (incluindo Brasília e Fernando de Noronha)?', answer: 5571, unit: 'municípios', fact: 'Com a instalação de Boa Esperança do Norte (MT), o Brasil chegou a 5.570 municípios + o Distrito Federal (5.571 divisões).', bluffHint: 'Solte um número quebrado tipo "5.542" e diga que conferiu no IBGE pro concurso.' },
  { id: 'np2', category: '🇧🇷 Brasil', question: 'Quantos metros de altura tem a estátua do Cristo Redentor (contando o pedestal)?', answer: 38, unit: 'metros', fact: 'A estátua tem 30 metros e o pedestal soma mais 8 metros — totalizando 38 metros de altura!', bluffHint: 'Diga "eu já fui lá e medi com os olhos perto da base" com cara bem séria.' },
  { id: 'np3', category: '🇧🇷 Brasil', question: 'Quantos metros de extensão tem a Avenida Paulista?', answer: 2800, unit: 'metros', fact: 'A Avenida Paulista tem cerca de 2,8 km (2.800 metros), ligando a Rua da Consolação à Praça Oswaldo Cruz.', bluffHint: 'Fale que "quando corro lá de domingo, meu smartwatch crava certinho".' },
  { id: 'np4', category: '🇧🇷 Brasil', question: 'Quantos estados brasileiros existem (sem contar o Distrito Federal)?', answer: 26, unit: 'estados', fact: 'O Brasil tem 26 estados mais o Distrito Federal, formando 27 unidades federativas.', bluffHint: 'Ótima pra dar "NA MOSCA!" se tiver coragem!' },
  { id: 'np5', category: '🇧🇷 Brasil', question: 'Quantos caracteres (letras e espaços) tem o Hino Nacional Brasileiro (parte cantada)?', answer: 1850, unit: 'caracteres', fact: 'As duas partes cantadas do Hino somam aproximadamente 1.850 caracteres!', bluffHint: 'Comece a cantar baixinho nos dedos fingindo que tá contando cada sílaba.' },
  { id: 'np6', category: '🇧🇷 Brasil', question: 'Quantas ilhas aproximadamente compõem o arquipélago de Fernando de Noronha?', answer: 21, unit: 'ilhas', fact: 'São 21 ilhas, ilhotas e rochedos de origem vulcânica no total!', bluffHint: 'Fale "quando fui lá em 2019 o guia repetiu isso umas dez vezes".' },
  { id: 'np7', category: '🇧🇷 Brasil', question: 'Quantos quilômetros de litoral tem o Brasil (sem contar reentrâncias)?', answer: 7491, unit: 'km', fact: 'Segundo o IBGE, o litoral brasileiro tem 7.491 km de extensão em linha geral (passando de 9 mil km com recortes).', bluffHint: 'Chute um valor firme e diga "decoro isso desde a quinta série".' },
  { id: 'np8', category: '🇧🇷 Brasil', question: 'Quantas letras tem a maior palavra registrada em português (pneumoultramicroscopicossilicovulcanoconiótico)?', answer: 46, unit: 'letras', fact: 'A famosa doença pulmonar tem exatamente 46 letras nos dicionários brasileiros!', bluffHint: 'Simule soletrar a palavra nos dedos pra intimidar quem tá depois de você.' },

  // 🍿 POP & TV (8)
  { id: 'np9', category: '🍿 Pop & TV', question: 'Quantos minutos tem a versão estendida de "O Senhor dos Anéis: O Retorno do Rei"?', answer: 263, unit: 'minutos', fact: 'São 4 horas e 23 minutos (263 min) de maratona épica e vários finais!', bluffHint: 'Reclame que "é meu filme de domingo, assisto sem piscar".' },
  { id: 'np10', category: '🍿 Pop & TV', question: 'Quantas vezes o número "1" é dito ou aparece no título de "Os 101 Dálmatas"? ... Brincadeira: quantos minutos dura o filme "Titanic" (1997)?', answer: 195, unit: 'minutos', fact: 'Titanic tem 3 horas e 15 minutos — exatamente 195 minutos!', bluffHint: 'Suspire fundo e diga "eu só lembro do sofrimento da minha bexiga no cinema".' },
  { id: 'np11', category: '🍿 Pop & TV', question: 'Quantos episódios tem a série "Friends" no total?', answer: 236, unit: 'episódios', fact: 'Foram 10 temporadas e exatamente 236 episódios exibidos entre 1994 e 2004.', bluffHint: 'Diga "já maratonei três vezes, é impossível eu errar isso".' },
  { id: 'np12', category: '🍿 Pop & TV', question: 'Quantos anos se passaram entre o primeiro filme de "Toy Story" (1995) e "Toy Story 4" (2019)?', answer: 24, unit: 'anos', fact: 'Foram 24 anos de diferença (1995 → 2019)!', bluffHint: 'Faça cara de nostálgico fingindo lembrar da estreia no cinema.' },
  { id: 'np13', category: '🍿 Pop & TV', question: 'Quantos filmes principais compõem a saga "Harry Potter" no cinema?', answer: 8, unit: 'filmes', fact: 'Os 7 livros viraram 8 filmes porque "Relíquias da Morte" foi dividido em Parte 1 e Parte 2.', bluffHint: 'Diga "cuidado com a pegadinha do último livro dividido".' },
  { id: 'np14', category: '🍿 Pop & TV', question: 'Quantas músicas estão na trilha sonora oficial do primeiro "Shrek" (álbum principal)?', answer: 13, unit: 'músicas', fact: 'O álbum clássico de 2001 tem 13 faixas, incluindo "All Star" e "I\'m a Believer"!', bluffHint: 'Comece a cantarolar Smash Mouth como quem sabe o encarte de cor.' },
  { id: 'np15', category: '🍿 Pop & TV', question: 'Quantos milhões de reais foi o prêmio base final anunciado pro vencedor do BBB 24 (Davi)?', answer: 2, unit: 'milhões (inteiro)', fact: 'Foi R$ 2,92 milhões — então passando de 2 já vira larp se considerar só o inteiro! Brincadeira, em milhares são 2920 mil!', bluffHint: 'Cuidado: essa é traiçoeira pro valor inteiro — vale blefar pesado!' },
  { id: 'np16', category: '🍿 Pop & TV', question: 'Quantos prêmios Oscar o filme "O Senhor dos Anéis: O Retorno do Rei" venceu (recorde empatado)?', answer: 11, unit: 'Oscars', fact: 'Ele ganhou TODAS as 11 categorias em que foi indicado — recorde empatado com Ben-Hur e Titanic!', bluffHint: 'Solte um número maior com confiança e diga "ganhou até trilha de dublê".' },

  // 🍕 COMIDA & BEBIDA (8)
  { id: 'np17', category: '🍕 Comida', question: 'Quantas calorias tem aproximadamente 1 brigadeiro tradicional de festa (20 g)?', answer: 75, unit: 'kcal', fact: 'Um brigadeiro médio de 20 g gira em torno de 70–80 kcal (referência: 75 kcal).', bluffHint: 'Fale com trauma de quem contou calorias depois do aniversário da sobrinha.' },
  { id: 'np18', category: '🍕 Comida', question: 'Quantos graus Celsius é o ponto de fusão do chocolate ao leite na boca?', answer: 34, unit: '°C', fact: 'A manteiga de cacau derrete por volta de 34 °C — logo abaixo da temperatura do corpo humano!', bluffHint: 'Fale com pose de chocolatier suíço que nunca derreteu barra na mão.' },
  { id: 'np19', category: '🍕 Comida', question: 'Quantas gramas de açúcar tem aproximadamente 1 lata de refrigerante cola (350 ml)?', answer: 37, unit: 'gramas', fact: 'Uma lata tradicional de 350 ml tem cerca de 37 g de açúcar (quase 9 colheres de chá!).', bluffHint: 'Olhe pra mesa com cara de nutricionista fitness chocado.' },
  { id: 'np20', category: '🍕 Comida', question: 'Quantos ingredientes clássicos vão na receita tradicional da pizza Margherita napolitana (contando massa)?', answer: 7, unit: 'ingredientes', fact: 'Farinha, água, sal, fermento, tomate San Marzano, muçarela de búfala e manjericão (azeite extra opcional)!', bluffHint: 'Gesticule com a mão italiana dizendo "a vera pizza di Napoli".' },
  { id: 'np21', category: '🍕 Comida', question: 'Quantos minutos dura o tempo clássico pra cozinhar um ovo com gema mole perfeita após ferver a água?', answer: 6, unit: 'minutos', fact: 'Entre 6 e 7 minutos em água fervente deixam a clara firme e a gema cremosa!', bluffHint: 'Diga "eu cronometro no relógio do fogão todo santo domingo".' },
  { id: 'np22', category: '🍕 Comida', question: 'Quantas calorias tem aproximadamente 1 pão francês de padaria (50 g)?', answer: 150, unit: 'kcal', fact: 'Um pãozinho francês de 50 g tem em média 140–155 kcal (referência: 150 kcal).', bluffHint: 'Chute como se tivesse acabado de sair da nutricionista.' },
  { id: 'np23', category: '🍕 Comida', question: 'Quantos litros de leite são necessários em média pra produzir 1 kg de queijo parmesão?', answer: 16, unit: 'litros', fact: 'Para fazer 1 kg de parmesão curado são necessários cerca de 16 litros de leite!', bluffHint: 'Balance a cabeça lamentando o preço do queijo no mercado.' },
  { id: 'np24', category: '🍕 Comida', question: 'Quantos graus tem a temperatura ideal da água pro preparo tradicional de café coado?', answer: 92, unit: '°C', fact: 'Baristas recomendam entre 90 °C e 96 °C (nunca fervente a 100 °C pra não amargar).', bluffHint: 'Mande um "se ferver você queima o grão, meu amigo!"' },

  // 🐾 ANIMAIS (8)
  { id: 'np25', category: '🐾 Animais', question: 'Quantos corações tem um polvo?', answer: 3, unit: 'corações', fact: 'O polvo tem 3 corações: dois bombeiam sangue pras brânquias e um pro resto do corpo!', bluffHint: 'Essa dá medo de errar baixo — joga confiança no olhar!' },
  { id: 'np26', category: '🐾 Animais', question: 'Quantos dentes tem um gato adulto?', answer: 30, unit: 'dentes', fact: 'Um gato adulto saudável tem 30 dentes permanentes (cachorros têm 42!).', bluffHint: 'Diga "já tentei dar remédio pro meu gato e contei um por um na marra".' },
  { id: 'np27', category: '🐾 Animais', question: 'Quantos km/h pode atingir uma chita (guepardo) no pique máximo?', answer: 112, unit: 'km/h', fact: 'O guepardo chega perto de 112 km/h em arrancadas curtas — o mamífero terrestre mais rápido!', bluffHint: 'Compare com carro popular na estrada pra soar especialista.' },
  { id: 'np28', category: '🐾 Animais', question: 'Quantas horas por dia um bicho-preguiça dorme em média?', answer: 15, unit: 'horas', fact: 'Na natureza, preguiças dormem em média 10 a 15 horas por dia (até mais em cativeiro!).', bluffHint: 'Fale "é literalmente meu animal espiritual no feriado".' },
  { id: 'np29', category: '🐾 Animais', question: 'Quantos meses dura a gestação de um elefante africano?', answer: 22, unit: 'meses', fact: 'São cerca de 22 meses de gravidez — quase dois anos inteiros!', bluffHint: 'Faça cara de pena de elefanta grávida enquanto blefa o número.' },
  { id: 'np30', category: '🐾 Animais', question: 'Quantos ossos tem o pescoço de uma girafa (vértebras cervicais)?', answer: 7, unit: 'vértebras', fact: 'Apesar do pescoço gigante, a girafa tem só 7 vértebras — igualzinho ao ser humano!', bluffHint: 'Aposto que metade da mesa vai cair nessa e gritar um número gigante!' },
  { id: 'np31', category: '🐾 Animais', question: 'Quantos olhos tem uma abelha?', answer: 5, unit: 'olhos', fact: 'Ela tem 2 olhos compostos gigantes + 3 olhos simples no topo da cabeça pra navegar pela luz!', bluffHint: 'Olhe fixo pro amigo e diga "não esquece dos olhos de cima, hein".' },
  { id: 'np32', category: '🐾 Animais', question: 'Quantos metros de comprimento pode chegar uma baleia-azul adulta (média máxima)?', answer: 30, unit: 'metros', fact: 'A baleia-azul chega a cerca de 30 metros — maior que um prédio de 9 andares!', bluffHint: 'Abra bem os braços pra exagerar o tamanho sem dó.' },

  // ⚽ ESPORTES (8)
  { id: 'np33', category: '⚽ Esportes', question: 'Quantos minutos tem uma partida oficial de basquete da NBA (sem prorrogação)?', answer: 48, unit: 'minutos', fact: 'São 4 quartos de 12 minutos = 48 minutos de bola rolando (na FIBA são 40!).', bluffHint: 'Não deixe ninguém confundir com FIBA — fala cheio de certeza!' },
  { id: 'np34', category: '⚽ Esportes', question: 'Quantos metros mede o comprimento de uma quadra oficial de tênis (simples ou duplas)?', answer: 24, unit: 'metros', fact: 'São exatamente 23,77 metros (arredondando: 24 metros)!', bluffHint: 'Fale em pés como se assistisse Wimbledon todo ano.' },
  { id: 'np35', category: '⚽ Esportes', question: 'Quantos jogadores de cada time ficam em quadra numa partida de vôlei indoor?', answer: 6, unit: 'jogadores', fact: 'São 6 titulares em quadra de cada lado (com o líbero entrando na defesa)!', bluffHint: 'Essa é ótima pra blefar o número de "reservas" sem querer...' },
  { id: 'np36', category: '⚽ Esportes', question: 'Quantos km tem exatamente uma maratona oficial?', answer: 42, unit: 'km', fact: 'Exatamente 42,195 km (42 km inteiros) desde as Olimpíadas de Londres 1908!', bluffHint: 'Diga "já fiz meia maratona, é só multiplicar!"' },
  { id: 'np37', category: '⚽ Esportes', question: 'Quantos títulos de Copa do Mundo masculina a Seleção Brasileira tem?', answer: 5, unit: 'títulos', fact: '1958, 1962, 1970, 1994 e 2002 — o famoso Pentacampeão!', bluffHint: 'Se alguém soltar 6 já aperta LARPOU chorando de rir.' },
  { id: 'np38', category: '⚽ Esportes', question: 'Quantos graus Fahrenheit? Não: quantos pontos vale um Touchdown (sem ponto extra) no futebol americano?', answer: 6, unit: 'pontos', fact: 'Um Touchdown vale 6 pontos; o chute extra soma +1 e a conversão de 2 pontos soma +2.', bluffHint: 'Fale "eu assisto o Super Bowl só pelo show, mas isso eu sei".' },
  { id: 'np39', category: '⚽ Esportes', question: 'Quantos pinos ficam armados no início de cada jogada de boliche?', answer: 10, unit: 'pinos', fact: 'São 10 pinos organizados em triângulo equilátero (1-2-3-4)!', bluffHint: 'Certeza que alguém vai duvidar no susto!' },
  { id: 'np40', category: '⚽ Esportes', question: 'Quantos metros de distância fica a marca do pênalti até a linha do gol no futebol?', answer: 11, unit: 'metros', fact: 'São exatamente 11 metros (12 jardas inglesas = 10,97 m)!', bluffHint: 'Diga "11 passos largos, todo árbitro mede assim".' },

  // 🌎 MUNDO & CIÊNCIA (8)
  { id: 'np41', category: '🌎 Mundo', question: 'Quantos ossos tem o corpo humano adulto?', answer: 206, unit: 'ossos', fact: 'Bebês nascem com cerca de 270 ossos, mas muitos se fundem até sobrar 206 na fase adulta!', bluffHint: 'Diga "fiz anatomia em 2 horas no TikTok ontem".' },
  { id: 'np42', category: '🌎 Mundo', question: 'Quantas teclas (brancas + pretas) tem um piano de concerto padrão?', answer: 88, unit: 'teclas', fact: 'São 52 teclas brancas e 36 pretas = 88 teclas no total!', bluffHint: 'Simule tocar um acorde dramático enquanto chuta o número.' },
  { id: 'np43', category: '🌎 Mundo', question: 'Quantos países são reconhecidos oficialmente como membros da ONU?', answer: 193, unit: 'países', fact: 'A ONU conta com 193 Estados-membros (mais 2 Estados observadores: Vaticano e Palestina).', bluffHint: 'Fale "se contar o Vaticano sobe, mas oficial mesmo é..."' },
  { id: 'np44', category: '🌎 Mundo', question: 'Quantos segundos tem um minuto? Fácil! Quantos minutos a luz do Sol leva pra chegar até a Terra?', answer: 8, unit: 'minutos', fact: 'A luz viaja a ~300 mil km/s e leva cerca de 8 minutos e 20 segundos pra chegar aqui!', bluffHint: 'Solte um "eu nunca olho pro relógio de sol sem lembrar disso".' },
  { id: 'np45', category: '🌎 Mundo', question: 'Quantos degraus tem a Torre Eiffel (do chão até o topo, aproximadamente)?', answer: 1665, unit: 'degraus', fact: 'São 1.665 degraus no total, mas os turistas só costumam subir até o segundo andar (674).', bluffHint: 'Reclame que suas panturrilhas doem só de lembrar da vez que você foi.' },
  { id: 'np46', category: '🌎 Mundo', question: 'Quantas horas tem exatamente 1 semana inteira?', answer: 168, unit: 'horas', fact: '7 dias × 24 horas = 168 horas (um coach de produtividade jura que você desperdiça 120 delas).', bluffHint: 'Faça cara de coach Faria Lima calculando nos dedos!' },
  { id: 'np47', category: '🌎 Mundo', question: 'Quantos litros de ar um adulto respira em média por minuto em repouso?', answer: 7, unit: 'litros', fact: 'São em média 6 a 8 litros por minuto (referência: 7 L/min)!', bluffHint: 'Respire bem fundo no microfone pra confundir a mesa.' },
  { id: 'np48', category: '🌎 Mundo', question: 'Quantas estrelas existem na bandeira do Brasil?', answer: 27, unit: 'estrelas', fact: 'São 27 estrelas — uma pra cada estado brasileiro mais o Distrito Federal!', bluffHint: 'Se alguém soltar 28, grite LARPOU na mesma hora!' },

  // 💻 INTERNET & GAMES (12)
  { id: 'np49', category: '💻 Games & Net', question: 'Quantos Pokémon existem na primeira geração clássica (Kanto)?', answer: 151, unit: 'Pokémon', fact: 'São 150 originais + o lendário Mew fechando os icônicos 151!', bluffHint: 'Diga "não cai na pegadinha de esquecer do Mew!"' },
  { id: 'np50', category: '💻 Games & Net', question: 'Quantas cartas vêm em um baralho tradicional de Uno?', answer: 108, unit: 'cartas', fact: 'Um baralho clássico de Uno tem exatamente 108 cartas!', bluffHint: 'Fale "eu sempre perco duas embaixo do sofá, mas novo vem certinho".' },
  { id: 'np51', category: '💻 Games & Net', question: 'Quantas casas (quadrados) existem num tabuleiro de xadrez?', answer: 64, unit: 'casas', fact: 'São 8 × 8 = 64 casas alternadas entre claras e escuras.', bluffHint: 'Essa todo mundo sabe fazer conta, mas alguém sempre chuta errado no nervoso!' },
  { id: 'np52', category: '💻 Games & Net', question: 'Quantos jogadores caem juntos numa partida clássica de Fortnite Battle Royale?', answer: 100, unit: 'jogadores', fact: '100 jogadores saltam do ônibus pra sobrar apenas 1 no final!', bluffHint: 'Mande um "sempre caio primeiro e fico vendo os outros".' },
  { id: 'np53', category: '💻 Games & Net', question: 'Quantos caracteres tinha o limite original de um tweet clássico no Twitter?', answer: 140, unit: 'caracteres', fact: 'De 2006 a 2017 o limite era de exatamente 140 caracteres — inspirado em SMS!', bluffHint: 'Suspire nostálgico dizendo "na minha época a gente resumia textão".' },
  { id: 'np54', category: '💻 Games & Net', question: 'Quantas cartas tem um baralho francês padrão (sem os coringas)?', answer: 52, unit: 'cartas', fact: 'São 4 naipes × 13 cartas = 52 cartas no total!', bluffHint: 'Fale com cara de mágico de restaurante.' },
  { id: 'np55', category: '💻 Games & Net', question: 'Quantas peças existem no início de uma partida de xadrez (somando os dois lados)?', answer: 32, unit: 'peças', fact: 'São 16 peças brancas e 16 pretas = 32 peças!', bluffHint: 'Cuidado pra não confundir peças com casas!' },
  { id: 'np56', category: '💻 Games & Net', question: 'Quantas pedras vêm em um jogo tradicional de dominó?', answer: 28, unit: 'pedras', fact: 'Do duplo-branco ao duplo-seis existem exatamente 28 pedras!', bluffHint: 'Bata na mesa como tio de calçada jogando dominó às 17h.' },
  { id: 'np57', category: '💻 Games & Net', question: 'Quantas Esferas do Dragão é preciso reunir em Dragon Ball?', answer: 7, unit: 'esferas', fact: 'Juntar as 7 Esferas invoca o dragão Shenlong pra realizar um desejo!', bluffHint: 'Quem errar essa perde a carteira nerd na hora.' },
  { id: 'np58', category: '💻 Games & Net', question: 'Quantas teclas de função (F1, F2...) existem num teclado padrão?', answer: 12, unit: 'teclas F', fact: 'De F1 até F12 — 12 teclas de função no topo do teclado!', bluffHint: 'Diga "eu só uso o F5 pra atualizar fofoca".' },
  { id: 'np59', category: '💻 Games & Net', question: 'Quantos anos completos tem desde o lançamento de Minecraft (2009) até 2026?', answer: 17, unit: 'anos', fact: 'Minecraft nasceu em maio de 2009 — são 17 anos cavando bloco!', bluffHint: 'Faça a conta devagar pra não se embananar.' },
  { id: 'np60', category: '💻 Games & Net', question: 'Quantos episódios tem a primeira temporada de "Round 6" (Squid Game)?', answer: 9, unit: 'episódios', fact: 'A 1ª temporada fenômeno da Netflix teve 9 episódios!', bluffHint: 'Solte "maratonei tudo de uma vez na madrugada".' },

  // 🍿 EXTRAS: POP, BRASIL & CURIOSIDADES (12)
  { id: 'np61', category: '🍿 Pop & TV', question: 'Quantos minutos dura o filme "Vingadores: Ultimato" (2019)?', answer: 181, unit: 'minutos', fact: 'São 3 horas e 1 minuto — exatamente 181 minutos de filme!', bluffHint: 'Fale "eu saí do cinema com dor nas costas mas chorei no final".' },
  { id: 'np62', category: '🍿 Pop & TV', question: 'Quantos episódios tem a série "Breaking Bad" no total?', answer: 62, unit: 'episódios', fact: '5 temporadas somando 62 episódios considerados obra-prima da TV!', bluffHint: 'Diga "ninguém que começa para antes do fim".' },
  { id: 'np63', category: '🍿 Pop & TV', question: 'Quantas temporadas teve a série clássica "Game of Thrones"?', answer: 8, unit: 'temporadas', fact: 'Foram 8 temporadas no total (e muita gente finge que a última não existiu!).', bluffHint: 'Suspire com trauma se alguém falar do final.' },
  { id: 'np64', category: '🇧🇷 Brasil', question: 'Quantos metros de altura tem a estátua do Cristo Redentor sem o pedestal?', answer: 30, unit: 'metros', fact: 'A estátua sozinha tem 30 m; com o pedestal de 8 m vai para 38 m!', bluffHint: 'Cuidado com a pegadinha do pedestal!' },
  { id: 'np65', category: '🇧🇷 Brasil', question: 'Quantos DDDs (códigos de área) existem aproximadamente no Brasil?', answer: 67, unit: 'DDDs', fact: 'O Brasil possui exatamente 67 códigos DDD ativos cobrindo todos os estados!', bluffHint: 'Fale "sei todos de cabeça porque já recebi spam de telemarketing de todos".' },
  { id: 'np66', category: '🇧🇷 Brasil', question: 'Quantos minutos dura um jogo oficial de futebol sem contar os acréscimos?', answer: 90, unit: 'minutos', fact: 'Dois tempos de 45 minutos = 90 minutos regulamentares!', bluffHint: 'Se alguém soltar 91 na distração, já aperta LARPOU!' },
  { id: 'np67', category: '🍕 Comida', question: 'Quantos minutos aproximadamente leva pra assar um pão de queijo congelado comum em forno médio?', answer: 25, unit: 'minutos', fact: 'Na maioria das embalagens fica entre 20 e 30 minutos (referência: 25 min)!', bluffHint: 'Diga "eu olho pela cor dourada, nunca pelo relógio".' },
  { id: 'np68', category: '🍕 Comida', question: 'Quantas fatias vêm geralmente numa pizza grande tradicional brasileira?', answer: 8, unit: 'fatias', fact: 'A pizza grande padrão vem cortada em 8 fatias (a família costuma vir em 12).', bluffHint: 'Diga "pra mim sempre acaba rápido demais".' },
  { id: 'np69', category: '🐾 Animais', question: 'Quantos anos pode viver em média um cachorro de porte médio?', answer: 13, unit: 'anos', fact: 'Em média entre 12 e 14 anos, variando conforme a raça e cuidados.', bluffHint: 'Fale com carinho de quem sempre teve cachorro.' },
  { id: 'np70', category: '🌎 Mundo', question: 'Quantos dias tem um ano bissexto?', answer: 366, unit: 'dias', fact: 'Um dia extra em 29 de fevereiro leva o total para 366 dias!', bluffHint: 'Se o primeiro jogador soltar 365, você sorri e crava 366!' },
  { id: 'np71', category: '🌎 Mundo', question: 'Quantos fusos horários diferentes existem oficialmente no Brasil?', answer: 4, unit: 'fusos', fact: 'O Brasil tem 4 fusos horários oficiais (Fernando de Noronha, Brasília, Amazonas e Acre).', bluffHint: 'Diga "nunca esqueço do Acre por causa do meme!"' },
  { id: 'np72', category: '🌎 Mundo', question: 'Quantos planetas existem oficialmente no Sistema Solar?', answer: 8, unit: 'planetas', fact: 'Desde 2006 Plutão virou planeta-anão, deixando 8 planetas oficiais!', bluffHint: 'Quem colocar 9 já toma um LARPOU nostálgico!' }
];

export const PATO_CATEGORIES = [
  '🇧🇷 Brasil',
  '🍿 Pop & TV',
  '💻 Games & Net',
  '🍕 Comida',
  '🐾 Animais',
  '⚽ Esportes',
  '🌎 Mundo'
];

