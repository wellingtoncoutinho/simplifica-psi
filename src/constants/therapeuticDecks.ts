export interface TherapeuticCard {
  id: string;
  deck_id: string;
  numero: number;
  categoria: 'Psicoeducação' | 'Intervenção' | 'Questionamento Socrático' | 'Experimento / Prática' | 'Projeção & Vínculo';
  titulo_frente: string;
  pergunta_paciente: string;
  reflexao_verso_paciente: string; // Visível para o paciente ao virar a carta na tela compartilhada
  prompt_ilustracao: string;
  ilustracao_tipo: 
    | 'crystal_ball' 
    | 'mind_reading' 
    | 'scales' 
    | 'filter_glasses' 
    | 'spotlight' 
    | 'anchors' 
    | 'compass' 
    | 'mountain_path' 
    | 'mirror' 
    | 'Emotional_waves' 
    | 'flame_boundary' 
    | 'body_scan' 
    | 'breathing_circle' 
    | 'control_rings' 
    | 'bridge_connection' 
    | 'door_opening' 
    | 'mask_layers' 
    | 'hourglass_time' 
    | 'seed_growth' 
    | 'knot_untangle';
  guia_terapeuta_verso: {
    objetivo_clinico: string;
    perguntas_aprofundamento: string[];
    dica_manejo_online: string;
  };
  sugestao_tarefa_casa: string;
  valor_chave?: string; // Opcional para o Classificador de Prioridades no deck de Valores
}

export interface TherapeuticDeck {
  id: string;
  titulo: string;
  subtitulo: string;
  abordagem: string;
  tags: string[];
  descricao_curta: string;
  indicacao_clinica: string;
  como_usar_online: string;
  paleta: {
    bgFrente: string;
    bgVerso: string;
    borda: string;
    textoPrincipal: string;
    textoSecundario: string;
    acento: string;
    badgeBg: string;
    capaGradiente: string;
  };
  icone_identificador: 'sparkles' | 'brain' | 'heart' | 'compass' | 'wind' | 'users';
  cartas: TherapeuticCard[];
}

export const THERAPEUTIC_DECKS: TherapeuticDeck[] = [
  // ============================================================================
  // DECK 1: QUEBRA-GELO & VÍNCULO TERAPÊUTICO
  // ============================================================================
  {
    id: 'vinculo-abertura',
    titulo: 'Vínculo & Abertura',
    subtitulo: 'Quebra-Gelo, Rapport e Exploração Inicial',
    abordagem: 'Transdiagnóstico / Todas as Abordagens',
    tags: ['1ª Sessão', 'Adolescentes', 'Rapport', 'Bloqueio na Fala'],
    descricao_curta: 'Perguntas projetivas leves e metáforas acolhedoras para primeiras sessões, pacientes reservados ou dias em que a fala trava.',
    indicacao_clinica: 'Ideal para 1ª a 3ª sessão, adolescentes monossilábicos ou quando o paciente começa a sessão dizendo "Não sei o que falar hoje".',
    como_usar_online: 'Compartilhe a tela no Modo Mesa Limpa, clique em "Sorteio às Cegas (1 a 5)" e peça para o paciente escolher um número pelo Google Meet.',
    paleta: {
      bgFrente: '#F8F5FF',
      bgVerso: '#F0EAFF',
      borda: '#D8B4FE',
      textoPrincipal: '#3B0764',
      textoSecundario: '#6B21A8',
      acento: '#7E22CE',
      badgeBg: '#E9D5FF',
      capaGradiente: 'from-[#F3E8FF] via-[#E9D5FF] to-[#DDD6FE]',
    },
    icone_identificador: 'sparkles',
    cartas: [
      {
        id: 'vinc-01',
        deck_id: 'vinculo-abertura',
        numero: 1,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'A Capa do Livro',
        pergunta_paciente: 'Se os seus últimos 7 dias fossem o capítulo de um livro ou um filme, qual seria o título desse episódio?',
        reflexao_verso_paciente: 'Dar um nome para a nossa semana nos ajuda a olhar de fora para o ritmo que estamos vivendo — seja ele de correria, pausa, confusão ou recomeço.',
        prompt_ilustracao: 'Traço contínuo minimalista de um livro aberto de onde saem pequenos caminhos e estrelas sutis.',
        ilustracao_tipo: 'door_opening',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Evocar a tonalidade afetiva predominante da semana sem exigir relato cronológico defensivo.',
          perguntas_aprofundamento: [
            'Quem foi o personagem que mais exigiu a sua energia nesse capítulo?',
            'Se você pudesse reescrever apenas uma cena dessa semana, qual seria?'
          ],
          dica_manejo_online: 'Use o Quadro da Carta ao vivo para digitar o "Título do Capítulo" escolhido pelo paciente na tela compartilhada.'
        },
        sugestao_tarefa_casa: 'Ao final de cada dia desta semana, dê uma palavra ou título curto no bloco de notas para resumir como você se sentiu.'
      },
      {
        id: 'vinc-02',
        deck_id: 'vinculo-abertura',
        numero: 2,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'A Primeira Impressão',
        pergunta_paciente: 'O que as pessoas costumam achar sobre você logo de cara, mas que não conta a história inteira de quem você é?',
        reflexao_verso_paciente: 'Muitas vezes mostramos ao mundo uma armadura de força, calma ou simpatia, enquanto guardamos nossas vulnerabilidades em silêncio.',
        prompt_ilustracao: 'Duas camadas sutis de silhuetas em line art representando a superfície externa e o mundo interno.',
        ilustracao_tipo: 'mask_layers',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Explorar a discrepância entre a persona social (autoapresentação) e a vivência subjetiva real.',
          perguntas_aprofundamento: [
            'Essa imagem que os outros têm de você te protege ou te cansa?',
            'Com quem na sua vida você sente que pode baixar essa guarda?'
          ],
          dica_manejo_online: 'Valide o custo energético de sustentar uma imagem externa de "está tudo bem".'
        },
        sugestao_tarefa_casa: 'Observe durante a semana em quais momentos você veste o personagem de "forte" mesmo querendo pedir ajuda.'
      },
      {
        id: 'vinc-03',
        deck_id: 'vinculo-abertura',
        numero: 3,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'A Bateria Interna',
        pergunta_paciente: 'Se a sua energia mental hoje fosse a bateria de um celular (de 0% a 100%), em quanto ela estaria — e qual aplicativo está consumindo mais em segundo plano?',
        reflexao_verso_paciente: 'Nem sempre o cansaço vem do que fazemos fisicamente; muitas vezes vem dos pensamentos e preocupações que continuam rodando sem parar no fundo da mente.',
        prompt_ilustracao: 'Ilustração minimalista em traço fino de uma folha orgânica conectada a um indicador suave de energia.',
        ilustracao_tipo: 'hourglass_time',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Tangibilizar a sobrecarga cognitiva e identificar estressores ocultos ("apps em segundo plano").',
          perguntas_aprofundamento: [
            'Há quanto tempo você está tentando funcionar no "modo economia de energia"?',
            'O que realmente recarrega a sua bateria, e o que apenas te distrai mas não descansa?'
          ],
          dica_manejo_online: 'Anote no quadro ao vivo os "3 aplicativos abertos em segundo plano" que o paciente listar.'
        },
        sugestao_tarefa_casa: 'Identifique 1 "aplicativo mental" (uma pendência ou preocupação) e anote no papel para tirá-lo da memória RAM antes de dormir.'
      },
      {
        id: 'vinc-04',
        deck_id: 'vinculo-abertura',
        numero: 4,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'O Lugar Seguro',
        pergunta_paciente: 'Qual foi a última vez em que você se sentiu verdadeiramente em paz ou 100% você mesmo(a), sem precisar provar nada?',
        reflexao_verso_paciente: 'Lembrar de onde nos sentimos seguros funciona como uma pista valiosa sobre o que a nossa saúde emocional mais precisa cultivar.',
        prompt_ilustracao: 'Uma janela minimalista aberta com brisa suave e uma xícara fumegante em traço contínuo.',
        ilustracao_tipo: 'anchors',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Acessar memórias de segurança afetiva e recursos internos de regulação.',
          perguntas_aprofundamento: [
            'O que havia nesse momento ou ambiente que permitiu você relaxar?',
            'Como podemos trazer 5% dessa sensação para a sua rotina atual?'
          ],
          dica_manejo_online: 'Peça para o paciente descrever os detalhes sensoriais daquele momento para ativar regulação em sessão.'
        },
        sugestao_tarefa_casa: 'Reserve 15 minutos na semana para recriar um pequeno elemento desse seu "lugar seguro" (uma música, um passeio ou silêncio).'
      },
      {
        id: 'vinc-05',
        deck_id: 'vinculo-abertura',
        numero: 5,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'A Bagagem Invisível',
        pergunta_paciente: 'Se você pudesse deixar uma preocupação ou cobrança pendurada do lado de fora da porta durante os nossos 50 minutos hoje, qual seria?',
        reflexao_verso_paciente: 'A terapia é um espaço onde você não precisa dar conta de tudo. Colocar o peso no chão por alguns minutos permite enxergá-lo com mais clareza.',
        prompt_ilustracao: 'Uma mochila leve repousando ao lado de um banco em line art elegante.',
        ilustracao_tipo: 'knot_untangle',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Focar a pauta da sessão no peso emocional mais urgente ou na autocobrança central.',
          perguntas_aprofundamento: [
            'De quem é essa voz de cobrança que você carrega nessa mochila?',
            'O que você teme que aconteça se parar de se cobrar desse jeito por um dia?'
          ],
          dica_manejo_online: 'Convide o paciente a olhar para essa cobrança colocada "sobre a mesa" da tela em vez de carregá-la nas costas.'
        },
        sugestao_tarefa_casa: 'Quando notar essa cobrança voltando na semana, pergunte-se: "Esse peso é meu ou eu assumi no lugar de outra pessoa?"'
      },
      {
        id: 'vinc-06',
        deck_id: 'vinculo-abertura',
        numero: 6,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'O Botão de Pausa',
        pergunta_paciente: 'Se você ganhasse um dia inteiro que não existisse no calendário — sem culpa e sem obrigações — o que você faria com ele?',
        reflexao_verso_paciente: 'Nossos desejos reprimidos pela falta de tempo costumam apontar exatamente para as necessidades emocionais que estamos negligenciando.',
        prompt_ilustracao: 'Uma ampulheta aberta onde a areia se transforma em pássaros voando.',
        ilustracao_tipo: 'hourglass_time',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Investigar desejos autênticos, nível de exaustão e permissão interna para o descanso/prazer.',
          perguntas_aprofundamento: [
            'O que te impede hoje de viver uma pequena fração desse dia na sua semana real?',
            'Você consegue descansar sem sentir culpa?'
          ],
          dica_manejo_online: 'Observe se a resposta do paciente é "dormir o dia todo" (exaustão) ou "fazer algo criativo/social" (privação de reforçadores).'
        },
        sugestao_tarefa_casa: 'Bloqueie 30 minutos na sua agenda desta semana como o seu "mini-horário fora do calendário" sem culpa.'
      },
      {
        id: 'vinc-07',
        deck_id: 'vinculo-abertura',
        numero: 7,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'O Conselho no Espelho',
        pergunta_paciente: 'Se a sua versão de 5 anos atrás pudesse conversar com você hoje por 2 minutos, do que ela sentiria orgulho ao te ver?',
        reflexao_verso_paciente: 'Somos tão rápidos para listar o que ainda falta conquistar que esquecemos de reconhecer as tempestades que já atravessamos.',
        prompt_ilustracao: 'Um espelho oval minimalista refletindo uma planta florescendo.',
        ilustracao_tipo: 'mirror',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Fortalecer autoeficácia, resgatar recursos de enfrentamento prévios e combater a visão em túnel autodepreciativa.',
          perguntas_aprofundamento: [
            'Como você conseguiu atravessar as dificuldades daquela época até chegar aqui?',
            'Por que é tão difícil para você hoje se dar esse crédito?'
          ],
          dica_manejo_online: 'Use essa carta quando o paciente estiver desmotivado ou minimizando suas próprias conquistas.'
        },
        sugestao_tarefa_casa: 'Liste 3 coisas que hoje fazem parte da sua vida ou maturidade e que há alguns anos pareciam muito difíceis.'
      },
      {
        id: 'vinc-08',
        deck_id: 'vinculo-abertura',
        numero: 8,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'O Que Não Foi Dito',
        pergunta_paciente: 'Existe alguma frase que você engoliu essa semana e que ainda está atravessada na garganta?',
        reflexao_verso_paciente: 'Palavras não ditas raramente desaparecem; muitas vezes elas se transformam em cansaço, ruminação mental ou tensão no corpo.',
        prompt_ilustracao: 'Um nó delicado de linha contínua se desfazendo suavemente.',
        ilustracao_tipo: 'knot_untangle',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Dar voz a conteúdos suprimidos, conflitos interpessoais recentes e evitação de confronto.',
          perguntas_aprofundamento: [
            'Se você pudesse dizer essa frase aqui, sem filtro e sem consequências, como ela soaria?',
            'O que te fez engolir essa resposta no momento em que aconteceu?'
          ],
          dica_manejo_online: 'Convide o paciente a falar a frase em voz alta durante a chamada como experimento de expressão segura.'
        },
        sugestao_tarefa_casa: 'Escreva uma carta ou mensagem no bloco de notas (sem enviar) dizendo tudo o que você precisava ter dito.'
      },
      {
        id: 'vinc-09',
        deck_id: 'vinculo-abertura',
        numero: 9,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'ABússola da Terapia',
        pergunta_paciente: 'Daqui a 6 meses, qual seria um sinal concreto no seu dia a dia de que o nosso trabalho aqui na terapia está valendo a pena?',
        reflexao_verso_paciente: 'Quando sabemos qual mudança queremos sentir na pele — e não apenas na teoria —, cada sessão ganha um rumo claro.',
        prompt_ilustracao: 'Uma bússola minimalista apontando para um horizonte iluminado.',
        ilustracao_tipo: 'compass',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Alinhar expectativas terapêuticas e traduzir queixas vagas ("quero ficar bem") em metas comportamentais observáveis.',
          perguntas_aprofundamento: [
            'O que você estaria fazendo de diferente numa terça-feira comum se esse objetivo fosse alcançado?',
            'Qual é o primeiro pequeno passo que podemos dar juntos nessa direção?'
          ],
          dica_manejo_online: 'Salve a resposta do paciente diretamente na Evolução ou no Plano de Tratamento do SimplePsi.'
        },
        sugestao_tarefa_casa: 'Imagine uma cena cotidiana sua daqui a 6 meses já com essa mudança e anote 2 atitudes que fazem parte dela.'
      },
      {
        id: 'vinc-10',
        deck_id: 'vinculo-abertura',
        numero: 10,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'Clima Interno',
        pergunta_paciente: 'Se o seu estado emocional de hoje fosse uma previsão do tempo (sol, neblina densa, tempestade se armando, ventania...), como estaria o céu aí dentro?',
        reflexao_verso_paciente: 'Assim como o clima, nossos estados internos são passageiros. Nomear a neblina ou a chuva já diminui a sensação de estar perdido nela.',
        prompt_ilustracao: 'Ondas suaves, nuvens e um sol em linha contínua equilibrada.',
        ilustracao_tipo: 'Emotional_waves',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Facilitar o check-in emocional inicial através de metáfora meteorológica não ameaçadora.',
          perguntas_aprofundamento: [
            'Esse clima começou hoje cedo ou vem se formando ao longo dos últimos dias?',
            'Do que alguém precisa quando está atravessando uma neblina ou tempestade como essa?'
          ],
          dica_manejo_online: 'Excelente carta nº 1 para iniciar qualquer sessão online de forma rápida e empática.'
        },
        sugestao_tarefa_casa: 'Faça 3 pausas rápidas na semana para perguntar a si mesmo: "Qual é o meu clima interno agora e do que eu preciso?"'
      }
    ]
  },

  // ============================================================================
  // DECK 2: ARMADILHAS DA MENTE (DISTORÇÕES COGNITIVAS - TCC)
  // ============================================================================
  {
    id: 'armadilhas-mente-tcc',
    titulo: 'Armadilhas da Mente',
    subtitulo: 'Distorções Cognitivas & Reestruturação (TCC)',
    abordagem: 'Terapia Cognitivo-Comportamental (TCC)',
    tags: ['Distorções Cognitivas', 'Pensamentos Automáticos', 'Questionamento Socrático'],
    descricao_curta: 'Metáforas visuais elegantes para identificar e flexibilizar pensamentos catastróficos, leitura mental, tudo-ou-nada e autocrítica.',
    indicacao_clinica: 'Quando o paciente trata interpretações negativas como fatos absolutos. Permite psicoeducar sem parecer uma aula teórica.',
    como_usar_online: 'Ao notar uma distorção na fala do paciente, puxe a carta correspondente para a tela e vire o verso para fazerem juntos a pergunta de desfusão.',
    paleta: {
      bgFrente: '#F0F7FF',
      bgVerso: '#E0F2FE',
      borda: '#93C5FD',
      textoPrincipal: '#1E3A8A',
      textoSecundario: '#1D4ED8',
      acento: '#2563EB',
      badgeBg: '#DBEAFE',
      capaGradiente: 'from-[#E0F2FE] via-[#DBEAFE] to-[#C7D2FE]',
    },
    icone_identificador: 'brain',
    cartas: [
      {
        id: 'tcc-01',
        deck_id: 'armadilhas-mente-tcc',
        numero: 1,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'A Bola de Cristal (Catastrofização)',
        pergunta_paciente: 'Qual é o pior cenário que a sua mente está tratando como uma certeza absoluta agora — como se já tivesse acontecido?',
        reflexao_verso_paciente: 'Nosso cérebro tenta nos proteger prevendo tragédias. Mas prever o pior não nos prepara melhor; apenas nos faz sofrer duas vezes por algo que talvez nunca ocorra.',
        prompt_ilustracao: 'Bola de cristal minimalista sobre pedestal com pequenas faíscas de nuvem.',
        ilustracao_tipo: 'crystal_ball',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Diferenciar probabilidade real de possibilidade catastrófica e resgatar a capacidade de enfrentamento (coping).',
          perguntas_aprofundamento: [
            'Além do pior cenário e do cenário perfeito, qual é o cenário mais realista e provável?',
            'Se mesmo assim a parte difícil acontecesse, quais recursos você teria hoje para lidar com ela?'
          ],
          dica_manejo_online: 'No Quadro da Carta ao vivo, escreva os 3 cenários (Pior / Melhor / Mais Provável) com o paciente.'
        },
        sugestao_tarefa_casa: 'Sempre que notar sua mente dizendo "E se der tudo errado?", complete a frase por escrito com: "E se der certo ou for apenas manejável?"'
      },
      {
        id: 'tcc-02',
        deck_id: 'armadilhas-mente-tcc',
        numero: 2,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Leitor de Mentes (Leitura Mental)',
        pergunta_paciente: 'O que você tem certeza de que outra pessoa está pensando ou julgando sobre você, mesmo sem ela ter dito isso com todas as letras?',
        reflexao_verso_paciente: 'Quando preenchemos o silêncio do outro com as nossas próprias inseguranças, acabamos reagindo ao nosso medo e não à pessoa real.',
        prompt_ilustracao: 'Duas silhuetas em perfil conectadas por linhas pontilhadas sutis.',
        ilustracao_tipo: 'mind_reading',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Questionar inferências arbitrárias sobre o julgamento alheio e estimular a verificação de evidências.',
          perguntas_aprofundamento: [
            'Que evidência concreta você tem de que essa pessoa pensou exatamente isso?',
            'Poderia existir outro motivo para o comportamento dela que não tenha nada a ver com você (cansaço, distração, problemas próprios)?'
          ],
          dica_manejo_online: 'Peça para o paciente listar 3 explicações alternativas para a reação da outra pessoa.'
        },
        sugestao_tarefa_casa: 'Antes de concluir o que alguém pensou de você nesta semana, anote: "Isso é algo que a pessoa disse ou algo que eu imaginei?"'
      },
      {
        id: 'tcc-03',
        deck_id: 'armadilhas-mente-tcc',
        numero: 3,
        categoria: 'Psicoeducação',
        titulo_frente: 'Tudo ou Nada (Pensamento 8 ou 80)',
        pergunta_paciente: 'Em qual área da sua vida você está sentindo que, se não for 100% impecável, então "não valeu de nada" ou foi um fracasso total?',
        reflexao_verso_paciente: 'A vida real quase nunca cabe em "sucesso absoluto" ou "fracasso total". É justamente nos tons intermediários (no 60%, no 75%) que o progresso humano acontece.',
        prompt_ilustracao: 'Balança clássica minimalista encontrando equilíbrio suave.',
        ilustracao_tipo: 'scales',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Introduzir o contínuo cognitivo (escala de 0 a 100%) para substituir categorias dicotômicas rígidas.',
          perguntas_aprofundamento: [
            'Se entre 0% e 100% existissem vários degraus, em qual degrau você realmente está hoje?',
            'Qual é o custo emocional de exigir 100% de si mesmo em todas as áreas ao mesmo tempo?'
          ],
          dica_manejo_online: 'Use o Quadro da Carta para desenhar uma régua de 0 a 10 e pedir para o paciente posicionar seu esforço de forma justa.'
        },
        sugestao_tarefa_casa: 'Quando pensar "Não fiz nada direito hoje", liste pelo menos 2 pequenas coisas que você fez de forma "suficientemente boa".'
      },
      {
        id: 'tcc-04',
        deck_id: 'armadilhas-mente-tcc',
        numero: 4,
        categoria: 'Psicoeducação',
        titulo_frente: 'A Lente Escura (Filtro Mental)',
        pergunta_paciente: 'Será que você está dando um zoom gigante no único detalhe que deu errado e deixando todo o resto que funcionou fora da foto?',
        reflexao_verso_paciente: 'É como receber 9 elogios e 1 crítica, e passar a noite inteira pensando apenas na crítica. O filtro mental apaga as nossas conquistas.',
        prompt_ilustracao: 'Óculos minimalistas onde uma lente tem traços densos e a outra está limpa.',
        ilustracao_tipo: 'filter_glasses',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Ampliar o foco atencional para incluir dados neutros e positivos ignorados pela abstração seletiva.',
          perguntas_aprofundamento: [
            'Se tirarmos o zoom desse erro específico e olharmos a fotografia inteira da sua semana, o que mais aparece nela?',
            'Por que a sua mente considera o erro mais verdadeiro do que os acertos?'
          ],
          dica_manejo_online: 'Convide o paciente a nomear 3 elementos que deram certo no mesmo evento em que ele só viu a falha.'
        },
        sugestao_tarefa_casa: 'Para cada autocrítica que anotar na semana, comprometa-se a registrar ao lado um ponto que você conduziu bem.'
      },
      {
        id: 'tcc-05',
        deck_id: 'armadilhas-mente-tcc',
        numero: 5,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'A Tirania dos "Eu Deveria"',
        pergunta_paciente: 'Qual regra rígida ("eu deveria dar conta", "eu não deveria sentir isso") está fazendo você se sentir em dívida consigo mesmo(a) hoje?',
        reflexao_verso_paciente: 'Trocar o "Eu deveria" por "Eu gostaria" ou "Seria bom se eu pudesse" tira o chicote da culpa e devolve a liberdade de escolha.',
        prompt_ilustracao: 'Uma bússola suave substituindo uma moldura quadrada rígida.',
        ilustracao_tipo: 'scales',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Identificar regras intermediárias imperativas e flexibilizar padrões perfeccionistas internalizados.',
          perguntas_aprofundamento: [
            'Quem escreveu esse manual de regras que diz que você "deveria" funcionar sempre assim?',
            'Essa regra leva em conta a fase atual que você está vivendo ou ignora seus limites humanos?'
          ],
          dica_manejo_online: 'Reescreva a frase "Eu deveria..." do paciente no Quadro da Carta usando uma linguagem compassiva e realista.'
        },
        sugestao_tarefa_casa: 'Observe quantas vezes por dia você usa a palavra "deveria" consigo mesmo e experimente trocá-la por "eu escolho" ou "eu posso tentar".'
      },
      {
        id: 'tcc-06',
        deck_id: 'armadilhas-mente-tcc',
        numero: 6,
        categoria: 'Intervenção',
        titulo_frente: 'O Padrinho / Amigo Querido (Duplo Padrão)',
        pergunta_paciente: 'Se a pessoa que você mais ama passasse exatamente pelo que você está passando agora, você diria a ela as mesmas coisas duras que está dizendo a si mesmo(a)?',
        reflexao_verso_paciente: 'Costumamos ser juízes implacáveis com a nossa própria dor e advogados compreensivos com a dor dos amigos.',
        prompt_ilustracao: 'Duas mãos estilizadas em linha contínua oferecendo acolhimento.',
        ilustracao_tipo: 'mirror',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Promover distanciamento cognitivo e autocompaixão através da técnica do duplo padrão.',
          perguntas_aprofundamento: [
            'O que você diria para acolher esse amigo querido nessa mesma situação?',
            'O que te impede de oferecer essa mesma justiça e gentileza para você hoje?'
          ],
          dica_manejo_online: 'Peça para o paciente falar em voz alta o conselho para o amigo e depois repetir trocando pelo próprio nome.'
        },
        sugestao_tarefa_casa: 'Diante de um erro nesta semana, pergunte-se: "Como um bom amigo falaria comigo agora?" e escreva essa resposta.'
      },
      {
        id: 'tcc-07',
        deck_id: 'armadilhas-mente-tcc',
        numero: 7,
        categoria: 'Psicoeducação',
        titulo_frente: 'Sentimento Não É Fato (Raciocínio Emocional)',
        pergunta_paciente: 'Será que você está concluindo que algo é verdade apenas porque a sensação parece muito real ("Sinto que sou incapaz, logo devo ser")?',
        reflexao_verso_paciente: 'Nossas emoções são sinais legítimos do que estamos vivendo, mas não são provas de tribunal sobre o nosso valor ou sobre o futuro.',
        prompt_ilustracao: 'Ondas de água refletindo a lua de forma ondulada no lago.',
        ilustracao_tipo: 'Emotional_waves',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Validar a emoção sentida enquanto se separa a intensidade afetiva da veracidade factual do pensamento.',
          perguntas_aprofundamento: [
            'Sentir medo significa automaticamente que você está em perigo real ou que não vai dar conta?',
            'Sentir culpa significa sempre que você fez algo errado?'
          ],
          dica_manejo_online: 'Separe no Quadro da Carta: Coluna 1 "O que eu estou sentindo" vs. Coluna 2 "Quais são os fatos objetivos".'
        },
        sugestao_tarefa_casa: 'Use a frase de desfusão durante a semana: "Eu estou tendo o sentimento de que [X], mas isso não significa que seja um fato."'
      },
      {
        id: 'tcc-08',
        deck_id: 'armadilhas-mente-tcc',
        numero: 8,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Rótulo Fixo (Rotulação)',
        pergunta_paciente: 'Você cometeu um erro específico ou está colando um carimbo definitivo na sua identidade ("Eu sou um fracasso", "Eu sou fraco")?',
        reflexao_verso_paciente: 'Um tropeço é um verbo — algo que aconteceu num momento. Um rótulo é uma prisão que ignora toda a sua complexidade.',
        prompt_ilustracao: 'Uma semente brotando além de uma pequena caixa geométrica aberta.',
        ilustracao_tipo: 'seed_growth',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Desconstruir generalizações globais sobre o self (crenças nucleares de desvalor/desamparo).',
          perguntas_aprofundamento: [
            'Uma pessoa que "é um fracasso total" conseguiria ter feito as outras coisas que você já construiu na vida?',
            'Como podemos descrever esse episódio específico sem resumir quem você é a ele?'
          ],
          dica_manejo_online: 'Ajude o paciente a trocar o verbo "Eu sou..." por "Eu tive dificuldade com... neste momento".'
        },
        sugestao_tarefa_casa: 'Substitua rótulos globais ("sou desorganizado / incapaz") pela descrição específica do comportamento que deseja ajustar.'
      },
      {
        id: 'tcc-09',
        deck_id: 'armadilhas-mente-tcc',
        numero: 9,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Centro do Palco (Personalização)',
        pergunta_paciente: 'Você está puxando para as suas costas 100% da responsabilidade por uma situação ou pelo humor de alguém que depende de vários outros fatores?',
        reflexao_verso_paciente: 'Nem todo silêncio, cara fechada ou resultado difícil ao nosso redor é sobre nós. Dividir a responsabilidade no tamanho certo traz alívio.',
        prompt_ilustracao: 'Um holofote iluminando apenas um ponto enquanto várias estrelas compõem o céu ao redor.',
        ilustracao_tipo: 'spotlight',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Aplicar a técnica do Gráfico de Pizza de Responsabilidade para redistribuir causas externas e internas.',
          perguntas_aprofundamento: [
            'Quais outros fatores (escolhas da outra pessoa, contexto, acaso, limites externos) também contribuíram para esse resultado?',
            'Qual porcentagem realista realmente cabia a você nessa situação?'
          ],
          dica_manejo_online: 'Liste no Quadro da Carta todos os fatores envolvidos com suas respectivas porcentagens.'
        },
        sugestao_tarefa_casa: 'Quando se sentir culpado pelo humor de alguém, liste 3 fatores da vida daquela pessoa que não dependem de você.'
      },
      {
        id: 'tcc-10',
        deck_id: 'armadilhas-mente-tcc',
        numero: 10,
        categoria: 'Intervenção',
        titulo_frente: 'O Tribunal dos Fatos (Advogado de Defesa)',
        pergunta_paciente: 'Se esse pensamento negativo que está te assombrando hoje fosse levado a um juiz imparcial, quais seriam as provas concretas a favor e contra ele?',
        reflexao_verso_paciente: 'Pensamentos automáticos adoram acusar sem apresentar provas. Quando exigimos fatos concretos, a acusação perde metade da força.',
        prompt_ilustracao: 'Colunas equilibradas e uma pena leve em traço minimalista.',
        ilustracao_tipo: 'scales',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Guiar o Registro de Pensamentos Disfuncionais (RPD) de forma visual, leve e conversacional.',
          perguntas_aprofundamento: [
            'Quais fatos concretos (que qualquer câmera filmaria) mostram que esse pensamento não é 100% verdadeiro?',
            'Qual seria uma frase mais justa, equilibrada e realista para substituir esse pensamento?'
          ],
          dica_manejo_online: 'Salve o pensamento alternativo construído com o paciente e envie a carta para o Portal do Paciente.'
        },
        sugestao_tarefa_casa: 'Preencha um registro curto no Portal do Paciente quando um pensamento automático forte surgir: Pensamento -> Evidência Contra -> Olhar Equilibrado.'
      }
    ]
  },

  // ============================================================================
  // DECK 3: MAPA DAS EMOÇÕES & CORPO (REGULAÇÃO EMOCIONAL / DBT / SOMÁTICA)
  // ============================================================================
  {
    id: 'mapa-emocoes-corpo',
    titulo: 'Mapa das Emoções & Corpo',
    subtitulo: 'Regulação Emocional, Validação e Escuta Somática',
    abordagem: 'DBT / Terapia Focada nas Emoções / Transdiagnóstico',
    tags: ['Regulação Emocional', 'Corpo', 'Alexitimia', 'Validação'],
    descricao_curta: 'Cartas para localizar emoções no corpo, compreender a função protetora de cada sentimento e sair do excesso de racionalização.',
    indicacao_clinica: 'Excelente para pacientes que intelectualizam tudo ("eu acho que...") ou que têm medo de sentir raiva, tristeza, culpa e ansiedade.',
    como_usar_online: 'Use para trazer a percepção corporal para a chamada de vídeo, pedindo para o paciente observar onde a emoção ressoa fisicamente.',
    paleta: {
      bgFrente: '#FFF8F3',
      bgVerso: '#FFEDD5',
      borda: '#FDBA74',
      textoPrincipal: '#7C2D12',
      textoSecundario: '#9A3412',
      acento: '#C2410C',
      badgeBg: '#FED7AA',
      capaGradiente: 'from-[#FFEDD5] via-[#FED7AA] to-[#FDE68A]',
    },
    icone_identificador: 'heart',
    cartas: [
      {
        id: 'emo-01',
        deck_id: 'mapa-emocoes-corpo',
        numero: 1,
        categoria: 'Experimento / Prática',
        titulo_frente: 'Onde Mora no Corpo?',
        pergunta_paciente: 'Se o sentimento que você trouxe hoje tivesse uma localização no seu corpo (peito, garganta, estômago, ombros), uma temperatura e uma forma, como ele seria?',
        reflexao_verso_paciente: 'O corpo sente antes da razão explicar. Observar uma sensação física com curiosidade — em vez de brigar com ela — ajuda o sistema nervoso a desacelerar.',
        prompt_ilustracao: 'Silhueta humana minimalista em linha contínua com ondas suaves irradiando do centro do peito.',
        ilustracao_tipo: 'body_scan',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Desenvolver interocepção (consciência somática) e descer do nível puramente cognitivo/racional para a experiência sentida.',
          perguntas_aprofundamento: [
            'É uma sensação de aperto, peso, calor, vazio ou agitação?',
            'Se você apenas respirar levando ar para essa região do corpo por 10 segundos, o que acontece com ela?'
          ],
          dica_manejo_online: 'Convide o paciente a fechar os olhos por 15 segundos ou olhar apenas para a ilustração da carta enquanto escaneia o corpo.'
        },
        sugestao_tarefa_casa: 'Quando sentir um desconforto emocional na semana, pare por 30 segundos e localize em qual parte do corpo ele está se manifestando.'
      },
      {
        id: 'emo-02',
        deck_id: 'mapa-emocoes-corpo',
        numero: 2,
        categoria: 'Psicoeducação',
        titulo_frente: 'O Alarme da Raiva',
        pergunta_paciente: 'Se a sua irritação ou raiva dessa situação pudesse falar com clareza, qual limite importante seu ela diria que foi desrespeitado?',
        reflexao_verso_paciente: 'A raiva não é uma "emoção proibida". Na maioria das vezes, ela é um guarda-costas interno avisando que algo injusto aconteceu ou que um limite nosso foi invadido.',
        prompt_ilustracao: 'Uma chama elegante e contida dentro de um círculo protetor minimalista.',
        ilustracao_tipo: 'flame_boundary',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Despatologizar a raiva, diferenciando o sentimento legítimo (sinalizador de limites) da reação agressiva.',
          perguntas_aprofundamento: [
            'O que essa raiva está tentando proteger em você?',
            'Como você pode usar a informação que a raiva trouxe para colocar um limite firme, sem precisar explodir ou engolir em silêncio?'
          ],
          dica_manejo_online: 'Ajude o paciente a traduzir a raiva em uma frase de limite claro no Quadro da Carta.'
        },
        sugestao_tarefa_casa: 'Ao sentir irritação na semana, pergunte-se: "Qual necessidade ou limite meu está pedindo proteção aqui?"'
      },
      {
        id: 'emo-03',
        deck_id: 'mapa-emocoes-corpo',
        numero: 3,
        categoria: 'Psicoeducação',
        titulo_frente: 'A Mensagem da Tristeza',
        pergunta_paciente: 'O que a sua tristeza está mostrando que era muito valioso para você — e que precisa de tempo, cuidado ou recolhimento agora?',
        reflexao_verso_paciente: 'Só ficamos tristes pelo que importa. A tristeza nos convida a desacelerar para digerir perdas, frustrações e mudanças que não podemos atropelar.',
        prompt_ilustracao: 'Gotas suaves alimentando as raízes de uma planta em repouso.',
        ilustracao_tipo: 'seed_growth',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Validar a função adaptativa da tristeza (processamento de perda e pedido de acolhimento) contra a pressão tóxica por produtividade.',
          perguntas_aprofundamento: [
            'Como você costuma se tratar quando percebe que está triste: você se acolhe ou briga consigo mesmo para "reagir logo"?',
            'De que tipo de gentileza você mais precisa hoje?'
          ],
          dica_manejo_online: 'Reduza o ritmo da fala para modelar acolhimento e validação emocional durante a chamada.'
        },
        sugestao_tarefa_casa: 'Permita-se respeitar seu ritmo nesta semana, trocando o "Eu não deveria estar triste" por "Faz sentido eu sentir isso depois do que passei".'
      },
      {
        id: 'emo-04',
        deck_id: 'mapa-emocoes-corpo',
        numero: 4,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'Culpa vs. Responsabilidade',
        pergunta_paciente: 'Você está se julgando hoje usando informações que você só descobriu depois que tudo aconteceu, ou com o que você sabia e podia fazer na época?',
        reflexao_verso_paciente: 'A culpa olha para trás para nos punir pelo que não sabíamos. A responsabilidade olha para frente e pergunta: "Com o que aprendi, o que posso fazer daqui em diante?"',
        prompt_ilustracao: 'Uma estrada que se divide entre uma pedra pesada e um caminho aberto.',
        ilustracao_tipo: 'mountain_path',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Desfazer o viés retrospectivo na culpa excessiva e transformar autopunição em responsabilidade construtiva.',
          perguntas_aprofundamento: [
            'Naquele momento, com os recursos emocionais e as informações que você tinha, qual era a sua intenção?',
            'Se a autopunição resolvesse o passado, já teria resolvido. Qual atitude reparadora ou aprendizado você pode levar para hoje?'
          ],
          dica_manejo_online: 'Contraste no Quadro da Carta: "O que eu sabia na época" vs. "O que eu sei hoje".'
        },
        sugestao_tarefa_casa: 'Escreva uma frase de autocompaixão reconhecendo: "Fiz o melhor que consegui com os recursos e a consciência que eu tinha naquele momento."'
      },
      {
        id: 'emo-05',
        deck_id: 'mapa-emocoes-corpo',
        numero: 5,
        categoria: 'Psicoeducação',
        titulo_frente: 'O Iceberg Emocional (Emoção Primária vs. Secundária)',
        pergunta_paciente: 'Se olharmos por baixo dessa camada visível (a irritação, o silêncio ou a ansiedade), qual emoção mais delicada está escondida lá no fundo?',
        reflexao_verso_paciente: 'Muitas vezes sentimos raiva na superfície porque é mais fácil mostrar irritação do que admitir que nos sentimos feridos, rejeitados, com medo ou sozinhos.',
        prompt_ilustracao: 'Um iceberg minimalista em linha fina mostrando a pequena ponta acima da água e a base profunda abaixo.',
        ilustracao_tipo: 'Emotional_waves',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Acessar a emoção primária vulnerável (medo, mágoa, desamparo) que está sendo encoberta pela emoção secundária reativa.',
          perguntas_aprofundamento: [
            'Um segundo antes de você ficar com raiva ou se fechar, o que doeu aí dentro?',
            'Estar irritado com você mesmo (ou sentir culpa por estar ansioso) ajuda a diminuir a emoção original ou dobra o peso?'
          ],
          dica_manejo_online: 'Use o Quadro da Carta para preencher com o paciente: "Ponta do Iceberg (o que aparece)" e "Base do Iceberg (o que doeu)".'
        },
        sugestao_tarefa_casa: 'Na próxima vez que tiver uma reação intensa, pergunte-se: "O que está embaixo desse iceberg: mágoa, medo, cansaço ou necessidade de apoio?"'
      },
      {
        id: 'emo-06',
        deck_id: 'mapa-emocoes-corpo',
        numero: 6,
        categoria: 'Intervenção',
        titulo_frente: 'Surfando a Onda Emocional',
        pergunta_paciente: 'O que você costuma fazer imediatamente para tentar fugir ou "desligar" uma emoção desconfortável quando ela sobe?',
        reflexao_verso_paciente: 'Nenhuma onda emocional dura no pico para sempre. Quando paramos de lutar contra a onda ou de represá-la, ela sobe, atinge o topo e naturalmente quebra na areia.',
        prompt_ilustracao: 'Ondas oceânicas fluidas em linha contínua serena.',
        ilustracao_tipo: 'Emotional_waves',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Reduzir esquiva experiencial e desenvolver tolerância ao mal-estar emocional (habilidade de Mindfulness da Emoção Atual - DBT).',
          perguntas_aprofundamento: [
            'As estratégias que você usa para fugir do desconforto (distração excessiva, comida, telas, isolamento) trazem alívio longo ou cobram juros depois?',
            'Como seria apenas observar essa emoção por 2 minutos como uma onda que passa?'
          ],
          dica_manejo_online: 'Psicoeduque sobre a curva fisiológica da emoção (como um pico que desce naturalmente quando não alimentado por ruminação).'
        },
        sugestao_tarefa_casa: 'Quando uma emoção difícil surgir, observe-a por 90 segundos respirando fundo antes de agir por impulso para tentar anulá-la.'
      },
      {
        id: 'emo-07',
        deck_id: 'mapa-emocoes-corpo',
        numero: 7,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'A Luz da Vergonha',
        pergunta_paciente: 'Qual parte da sua história ou dificuldade você sente vontade de esconder dos outros por medo de não ser compreendido(a) ou aceito(a)?',
        reflexao_verso_paciente: 'A vergonha cresce no segredo e no silêncio. Quando compartilhamos nossa vulnerabilidade em um lugar seguro e empático, ela perde o poder de nos isolar.',
        prompt_ilustracao: 'Uma lanterna suave iluminando um canto escuro com delicadeza.',
        ilustracao_tipo: 'spotlight',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Trabalhar a vergonha tóxica através da validação radical e normalização da vulnerabilidade humana.',
          perguntas_aprofundamento: [
            'O que a voz da vergonha diz que aconteceria se as pessoas soubessem dessa sua dor?',
            'Como é falar sobre isso aqui comigo hoje e perceber que você não está sendo julgado(a)?'
          ],
          dica_manejo_online: 'Ofereça validação explícita (Nível 5 e 6 da DBT): normalize a experiência como genuinamente humana.'
        },
        sugestao_tarefa_casa: 'Observe quando a vergonha tentar te fazer se isolar nesta semana e lembre-se de que imperfeição faz parte de toda experiência humana.'
      },
      {
        id: 'emo-08',
        deck_id: 'mapa-emocoes-corpo',
        numero: 8,
        categoria: 'Intervenção',
        titulo_frente: 'Mente Racional vs. Mente Sábia',
        pergunta_paciente: 'Nessa decisão que está te angustiando: o que a sua razão fria diz, o que a sua emoção intensa pede, e o que a sua intuição serena (Mente Sábia) sabe lá no fundo?',
        reflexao_verso_paciente: 'A Mente Sábia é o ponto de encontro onde respeitamos o que sentimos sem ignorar a razão — é aquela sensação tranquila de "eu sei qual é o caminho certo para mim".',
        prompt_ilustracao: 'Dois círculos que se cruzam no centro formando uma estrela suave.',
        ilustracao_tipo: 'control_rings',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Integrar polaridades entre hiper-racionalização e reatividade emocional através do conceito de Mente Sábia (DBT).',
          perguntas_aprofundamento: [
            'Quando você tenta resolver tudo só com a lógica, qual sentimento fica gritando por atenção?',
            'Se você respirar fundo e consultar o centro calmo dentro de você agora, qual resposta aparece?'
          ],
          dica_manejo_online: 'Preencha no Quadro da Carta as 3 vozes: Mente Racional | Mente Emocional | Mente Sábia.'
        },
        sugestao_tarefa_casa: 'Diante de uma dúvida na semana, anote o que dizem sua razão e sua emoção, e depois escreva uma frase que honre as duas com equilíbrio.'
      },
      {
        id: 'emo-09',
        deck_id: 'mapa-emocoes-corpo',
        numero: 9,
        categoria: 'Intervenção',
        titulo_frente: 'Autovalidação',
        pergunta_paciente: 'Considerando tudo o que você viveu na sua história e na sua semana, por que faz total sentido você estar se sentindo exatamente como está hoje?',
        reflexao_verso_paciente: 'Validar o que sentimos não é desistir de mudar; é parar de nos bater por estarmos cansados ou machucados.',
        prompt_ilustracao: 'Um abrigo acolhedor sob a chuva em linha contínua.',
        ilustracao_tipo: 'anchors',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Reduzir o sofrimento secundário (julgar-se por sentir) e ensinar autovalidação emocional.',
          perguntas_aprofundamento: [
            'Quantas vezes você disse a si mesmo que "não tinha motivo para estar assim" ou que "era frescura"?',
            'O que muda no seu corpo quando você diz: "Com a semana que eu tive, é natural que eu esteja exausto(a)"?'
          ],
          dica_manejo_online: 'Modele a frase de autovalidação na tela para que o paciente possa lê-la em voz alta.'
        },
        sugestao_tarefa_casa: 'Substitua o autojulgamento ("Não sei por que estou assim") pela frase: "Considerando o que estou atravessando, faz sentido eu sentir isso."'
      },
      {
        id: 'emo-10',
        deck_id: 'mapa-emocoes-corpo',
        numero: 10,
        categoria: 'Experimento / Prática',
        titulo_frente: 'ABússola da Necessidade',
        pergunta_paciente: 'Se o seu estado emocional de agora fosse um mensageiro batendo na sua porta, o que ele veio te pedir: descanso, limite, acolhimento, movimento ou ajuda?',
        reflexao_verso_paciente: 'Toda emoção traz uma necessidade por trás. Quando ouvimos o recado, o mensageiro não precisa mais bater tão forte na porta.',
        prompt_ilustracao: 'Uma carta aberta com uma pequena folha brotando do centro.',
        ilustracao_tipo: 'seed_growth',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Conectar a consciência emocional diretamente a uma ação prática de autocuidado ou regulação.',
          perguntas_aprofundamento: [
            'De todas essas necessidades (descanso, limite, acolhimento, movimento ou ajuda), qual está mais negligenciada hoje?',
            'Qual é um gesto simples que você pode fazer hoje à noite para atender a esse pedido?'
          ],
          dica_manejo_online: 'Feche a sessão vinculando a necessidade identificada na carta a um compromisso concreto para o dia.'
        },
        sugestao_tarefa_casa: 'Escolha uma necessidade identificada na sessão de hoje e realize uma ação concreta para atendê-la nas próximas 24 horas.'
      }
    ]
  },

  // ============================================================================
  // DECK 4: BÚSSOLA DE VALORES & PROPÓSITO (ACT / EXISTENCIAL)
  // ============================================================================
  {
    id: 'bussola-valores-act',
    titulo: 'Bússola de Valores & Ação',
    subtitulo: 'Clarificação de Valores, Sentido e Ação Comprometida (ACT)',
    abordagem: 'ACT (Terapia de Aceitação e Compromisso) & Humanista/Existencial',
    tags: ['Valores', 'Propósito', 'ACT', 'Transição de Vida', 'Desfusão'],
    descricao_curta: 'Cartas para sair do piloto automático, diferenciar valores genuínos de cobranças externas e desenhar passos com propósito.',
    indicacao_clinica: 'Ideal para pacientes em crise profissional, sensação de vazio/estagnação, procrastinação ou dificuldade de tomar decisões.',
    como_usar_online: 'Inclui valores-chave em cada carta! Você pode usar o "Modo Classificador de Valores (3 Pilhas)" na tela compartilhada com o paciente.',
    paleta: {
      bgFrente: '#F2FBF6',
      bgVerso: '#DCFCE7',
      borda: '#86EFAC',
      textoPrincipal: '#14532D',
      textoSecundario: '#166534',
      acento: '#15803D',
      badgeBg: '#BBF7D0',
      capaGradiente: 'from-[#DCFCE7] via-[#BBF7D0] to-[#A7F3D0]',
    },
    icone_identificador: 'compass',
    cartas: [
      {
        id: 'act-01',
        deck_id: 'bussola-valores-act',
        numero: 1,
        categoria: 'Intervenção',
        titulo_frente: 'Piloto Automático vs. Escolha',
        valor_chave: 'Autenticidade & Liberdade',
        pergunta_paciente: 'Olhando para a sua rotina atual: o que você tem feito por escolha genuína e o que tem feito apenas por hábito ou medo de desagradar?',
        reflexao_verso_paciente: 'Viver no piloto automático nos mantém ocupados, mas nem sempre nos leva na direção da vida que realmente importa para nós.',
        prompt_ilustracao: 'Uma bússola minimalista com folhas orgânicas apontando o norte.',
        ilustracao_tipo: 'compass',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Diferenciar comportamentos governados por regras/esquiva aversiva (pliance) de ações orientadas por valores pessoais.',
          perguntas_aprofundamento: [
            'Em qual momento da sua semana você sente que está vivendo a sua própria vida, e não a expectativa dos outros?',
            'Se o medo de desagradar não estivesse no volante, qual rota você ajustaria?'
          ],
          dica_manejo_online: 'Use o Classificador de Prioridades na Mesa Online para separar o que é "Valor Genuíno" do que é "Cobrança Externa".'
        },
        sugestao_tarefa_casa: 'Identifique 1 atividade da sua semana e faça-a com presença total, lembrando qual valor pessoal seu está por trás dela.'
      },
      {
        id: 'act-02',
        deck_id: 'bussola-valores-act',
        numero: 2,
        categoria: 'Projeção & Vínculo',
        titulo_frente: 'O Discurso de 80 Anos',
        valor_chave: 'Legado & Propósito',
        pergunta_paciente: 'Quando olharem para a sua trajetória lá na frente, pelo que você realmente quer ser lembrado(a) pelas pessoas que caminharam ao seu lado?',
        reflexao_verso_paciente: 'Ninguém quer ser lembrado apenas por "ter respondido todos os e-mails no prazo". Nossos valores moram em como amamos, criamos e nos posicionamos.',
        prompt_ilustracao: 'Uma árvore madura com raízes profundas e copa serena.',
        ilustracao_tipo: 'seed_growth',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Evocar valores nucleares de longo prazo através do exercício clássico de perspectiva temporal da ACT.',
          perguntas_aprofundamento: [
            'Quais qualidades humanas você quer que estejam presentes na forma como você vive os seus dias?',
            'As coisas que mais consomem a sua ansiedade hoje terão relevância nessa visão de longo prazo?'
          ],
          dica_manejo_online: 'Anote as 3 palavras principais que o paciente usar para definir como deseja ser lembrado e salve na Matriz ACT do prontuário.'
        },
        sugestao_tarefa_casa: 'Escreva 3 qualidades que representam a pessoa que você quer ser nas suas relações e no seu trabalho nesta semana.'
      },
      {
        id: 'act-03',
        deck_id: 'bussola-valores-act',
        numero: 3,
        categoria: 'Psicoeducação',
        titulo_frente: 'Norte vs. Destino (Valores vs. Metas)',
        valor_chave: 'Crescimento Contínuo',
        pergunta_paciente: 'Você está tratando a sua felicidade como uma linha de chegada distante ("Quando eu conquistar X, aí serei feliz") ou como a direção em que você caminha hoje?',
        reflexao_verso_paciente: 'Metas são destinos que marcamos no mapa e concluímos; valores são como caminhar para o Leste — uma direção que podemos viver hoje mesmo, no próximo passo.',
        prompt_ilustracao: 'Caminho sinuoso subindo entre montanhas sob o sol.',
        ilustracao_tipo: 'mountain_path',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Psicoeducar sobre a diferença entre metas futuras e valores vividos no presente imediato.',
          perguntas_aprofundamento: [
            'Qual é o valor por trás dessa grande meta que você tanto quer alcançar?',
            'Como você já pode viver esse valor hoje, mesmo antes de a meta estar 100% pronta?'
          ],
          dica_manejo_online: 'Mostre ao paciente que mesmo quando uma meta atrasa, o valor por trás dela pode ser praticado hoje.'
        },
        sugestao_tarefa_casa: 'Escolha uma meta importante sua e pergunte-se: "Qual valor está por trás disso, e como posso vivê-lo por 15 minutos hoje?"'
      },
      {
        id: 'act-04',
        deck_id: 'bussola-valores-act',
        numero: 4,
        categoria: 'Intervenção',
        titulo_frente: 'Passageiros no Ônibus (Desfusão)',
        valor_chave: 'Coragem & Autonomia',
        pergunta_paciente: 'Se você é o motorista do ônibus da sua vida, quais são os "passageiros barulhentos" (medos, dúvidas, críticas internas) que gritam lá de trás tentando fazer você desistir da rota?',
        reflexao_verso_paciente: 'Você não precisa expulsar todos os medos do ônibus para seguir viagem. Eles podem fazer barulho no banco de trás, mas quem tem as mãos no volante é você.',
        prompt_ilustracao: 'Uma estrada aberta com horizonte amplo em linha contínua.',
        ilustracao_tipo: 'mountain_path',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Trabalhar desfusão cognitiva e disposição (willingness): agir alinhado aos valores mesmo na presença de pensamentos e emoções difíceis.',
          perguntas_aprofundamento: [
            'O que o seu passageiro mais crítico costuma gritar quando você tenta dar um passo novo?',
            'O que acontece com a sua vida quando você para o ônibus esperando o medo ir embora primeiro?'
          ],
          dica_manejo_online: 'Dê um "nome" bem-humorado ou descritivo junto com o paciente para o passageiro crítico no Quadro da Carta.'
        },
        sugestao_tarefa_casa: 'Quando o pensamento de dúvida surgir antes de algo importante, diga mentalmente: "Obrigado pela opinião, mente, mas eu sigo no volante."'
      },
      {
        id: 'act-05',
        deck_id: 'bussola-valores-act',
        numero: 5,
        categoria: 'Experimento / Prática',
        titulo_frente: 'O Menor Passo com Sentido',
        valor_chave: 'Ação Comprometida',
        pergunta_paciente: 'Qual é a menor ação possível — algo que leve menos de 15 minutos e dependa só de você — para se aproximar da vida que você quer construir?',
        reflexao_verso_paciente: 'Grandes mudanças raramente nascem de saltos heroicos; elas nascem de pequenos passos consistentes na direção certa, mesmo nos dias imperfeitos.',
        prompt_ilustracao: 'Pegadas sutis ou pedras de travessia sobre um riacho calmo.',
        ilustracao_tipo: 'bridge_connection',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Quebrar a paralisia por análise ou procrastinação através de micro-ações comprometidas viáveis.',
          perguntas_aprofundamento: [
            'Se esse passo ainda parece pesado, como podemos reduzi-lo pela metade para que fique impossível de adiar?',
            'Qual dia e horário exato você escolhe para realizar esse micro-passo?'
          ],
          dica_manejo_online: 'Registre a ação comprometida pactuada e envie esta carta para o Portal do Paciente como lembrete da semana.'
        },
        sugestao_tarefa_casa: 'Realize o micro-passo de 15 minutos combinado em sessão e registre no Portal como você se sentiu logo após concluir.'
      },
      {
        id: 'act-06',
        deck_id: 'bussola-valores-act',
        numero: 6,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'Saúde & Vitalidade',
        valor_chave: 'Saúde & Autocuidado',
        pergunta_paciente: 'Você tem cuidado do seu corpo e do seu descanso como quem cuida de alguém que ama, ou como quem exige que uma máquina nunca pare de funcionar?',
        reflexao_verso_paciente: 'Autocuidado não é um prêmio que você só merece depois de esgotar todas as tarefas; é a base que sustenta todo o resto.',
        prompt_ilustracao: 'Folha botânica simétrica e gota de orvalho em line art.',
        ilustracao_tipo: 'seed_growth',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Explorar o valor do autocuidado e identificar crenças de que descansar é perda de tempo ou fraqueza.',
          perguntas_aprofundamento: [
            'Qual sinal o seu corpo já vem dando de que essa forma de cobrança está ficando insustentável?',
            'O que significa cuidar da sua vitalidade de forma gentil e realista nesta fase da vida?'
          ],
          dica_manejo_online: 'Inclua o cartão na pilha de prioridades durante o exercício de classificação de valores.'
        },
        sugestao_tarefa_casa: 'Escolha 1 pilar básico (sono, hidratação, pausa sem tela ou movimento leve) para honrar como prioridade nos próximos 3 dias.'
      },
      {
        id: 'act-07',
        deck_id: 'bussola-valores-act',
        numero: 7,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'Presença nas Relações',
        valor_chave: 'Conexão & Afeto',
        pergunta_paciente: 'Com as pessoas que são mais importantes para você: que tipo de presença, escuta e afeto você deseja cultivar quando estão juntos?',
        reflexao_verso_paciente: 'Não controlamos todas as reações do outro, mas sempre podemos escolher quem nós queremos ser dentro das nossas relações.',
        prompt_ilustracao: 'Duas linhas orgânicas que dançam paralelamente formando uma ponte.',
        ilustracao_tipo: 'bridge_connection',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Clarificar valores relacionais focando na conduta escolhida pelo próprio paciente.',
          perguntas_aprofundamento: [
            'O que costuma roubar a sua presença quando você está com quem ama (preocupações de trabalho, celular, defesas)?',
            'Qual gesto simples de conexão você gostaria de oferecer a alguém importante nesta semana?'
          ],
          dica_manejo_online: 'Explore a diferença entre esperar que o outro mude e agir a partir dos próprios valores relacionais.'
        },
        sugestao_tarefa_casa: 'Tenha 1 momento de presença 100% intencional (sem celular por perto) com alguém importante para você nesta semana.'
      },
      {
        id: 'act-08',
        deck_id: 'bussola-valores-act',
        numero: 8,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'Trabalho & Contribuição',
        valor_chave: 'Realização & Sentido Profissional',
        pergunta_paciente: 'Além de pagar as contas e cumprir prazos, o que faz um dia de trabalho ou estudo ter sentido verdadeiro para você?',
        reflexao_verso_paciente: 'Mesmo em ambientes desafiadores, reconectar-se com o que aprendemos, criamos ou com quem ajudamos devolve o senso de autoria.',
        prompt_ilustracao: 'Uma estrela guia sobre ferramentas geométricas elegantes.',
        ilustracao_tipo: 'compass',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Identificar fontes de sentido intrínseco no trabalho/estudo e avaliar desalinhamentos vocacionais ou de limites.',
          perguntas_aprofundamento: [
            'Quais habilidades ou valores seus encontram espaço no seu trabalho hoje, e quais estão sufocados?',
            'Como separar o seu valor como ser humano dos seus resultados profissionais da semana?'
          ],
          dica_manejo_online: 'Útil em casos de burnout para separar identidade pessoal de desempenho corporativo.'
        },
        sugestao_tarefa_casa: 'Observe durante a semana qual atividade do seu dia profissional mais despertou seu interesse ou senso de utilidade.'
      },
      {
        id: 'act-09',
        deck_id: 'bussola-valores-act',
        numero: 9,
        categoria: 'Psicoeducação',
        titulo_frente: 'A Dor e o Valor (Dois Lados da Moeda)',
        valor_chave: 'Aceitação & Coragem',
        pergunta_paciente: 'Se virarmos essa dor ou ansiedade do avesso como uma moeda, qual valor bonito e importante da sua vida está estampado do outro lado?',
        reflexao_verso_paciente: 'Só sentimos medo de falhar naquilo que nos importa; só sofremos por amor porque valorizamos o vínculo. Sua dor é a prova de que você se importa.',
        prompt_ilustracao: 'Uma moeda ou medalhão minimalista refletindo sol de um lado e lua do outro.',
        ilustracao_tipo: 'mirror',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Ressignificar o sofrimento emocional na ACT como indicador direto de valores importantes.',
          perguntas_aprofundamento: [
            'Se você não se importasse com nada disso, não doeria — mas você gostaria de viver uma vida anestesiada e indiferente?',
            'Como honrar o valor que está desse outro lado da moeda sem precisar fugir da vulnerabilidade?'
          ],
          dica_manejo_online: 'Vire a carta (Flip 3D) simbolizando literalmente os dois lados da moeda entre a dor e o valor.'
        },
        sugestao_tarefa_casa: 'Complete a frase por escrito: "Essa situação dói/me deixa ansioso(a) porque eu me importo profundamente com..."'
      },
      {
        id: 'act-10',
        deck_id: 'bussola-valores-act',
        numero: 10,
        categoria: 'Experimento / Prática',
        titulo_frente: 'Leveza, Lazer & Criatividade',
        valor_chave: 'Leveza & Prazer',
        pergunta_paciente: 'Qual foi a última vez que você fez algo simplesmente porque te fazia bem ou te divertia, sem precisar ser "produtivo" ou "útil"?',
        reflexao_verso_paciente: 'Uma vida feita apenas de obrigações seca por dentro. A alegria, a arte, o humor e o lazer são combustíveis legítimos da saúde mental.',
        prompt_ilustracao: 'Pequenos pássaros ou folhas dançando ao vento em traço livre.',
        ilustracao_tipo: 'Emotional_waves',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Promover ativação comportamental ligada a fontes de prazer intrínseco e combater a culpa pela não-produtividade.',
          perguntas_aprofundamento: [
            'O que você adorava fazer antes da rotina ficar tão pesada e que foi ficando pelo caminho?',
            'Qual atividade leve podemos resgatar para a sua agenda desta semana?'
          ],
          dica_manejo_online: 'Verifique se o paciente colocou "Leveza & Prazer" na pilha "Não é prioridade" durante o classificador e explore o porquê.'
        },
        sugestao_tarefa_casa: 'Dedique pelo menos 30 minutos desta semana a um hobby, música, leitura ou lazer sem nenhuma meta de produtividade.'
      }
    ]
  },

  // ============================================================================
  // DECK 5: SOS ANSIEDADE & ANCORAGEM (GROUNDING)
  // ============================================================================
  {
    id: 'sos-ansiedade-grounding',
    titulo: 'SOS Ansiedade & Ancoragem',
    subtitulo: 'Regulação ao Vivo, Tolerância à Incerteza e Grounding',
    abordagem: 'TCC / DBT / Mindfulness & Regulação Autonômica',
    tags: ['Ansiedade', 'Grounding', 'Respiração', 'Crise', 'Preocupação'],
    descricao_curta: 'Técnicas visuais de ancoragem imediata, círculo de controle e manejo da ruminação para usar ao vivo quando o paciente chega acelerado.',
    indicacao_clinica: 'Quando o paciente inicia a sessão muito agitado, ansioso ou ruminando sobre o futuro, ou para treinar ferramentas práticas para a semana.',
    como_usar_online: 'Projete a carta na tela para fazerem o exercício visual juntos (ex.: Respiração Guiada ou Aterramento 5-4-3-2-1) olhando para a carta.',
    paleta: {
      bgFrente: '#F0FDFA',
      bgVerso: '#CCFBF1',
      borda: '#5EEAD4',
      textoPrincipal: '#134E4A',
      textoSecundario: '#115E59',
      acento: '#0D9488',
      badgeBg: '#99F6E4',
      capaGradiente: 'from-[#CCFBF1] via-[#99F6E4] to-[#A5F3FC]',
    },
    icone_identificador: 'wind',
    cartas: [
      {
        id: 'ans-01',
        deck_id: 'sos-ansiedade-grounding',
        numero: 1,
        categoria: 'Experimento / Prática',
        titulo_frente: 'Ancoragem 5-4-3-2-1 (Aqui e Agora)',
        pergunta_paciente: 'Vamos trazer sua mente de volta do futuro para esta sala agora? Olhe ao seu redor e me diga: 5 coisas que você vê, 4 que pode tocar, 3 sons que ouve, 2 aromas e 1 respiração profunda.',
        reflexao_verso_paciente: 'A ansiedade viaja no tempo para um futuro que ainda não existe. Os nossos 5 sentidos são a âncora que traz o cérebro de volta para a segurança do presente.',
        prompt_ilustracao: 'Uma âncora minimalista cercada por 5 estrelas sutis.',
        ilustracao_tipo: 'anchors',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Interromper picos de ansiedade, dissociação leve ou hiperativação através de redirecionamento sensorial exteroceptivo.',
          perguntas_aprofundamento: [
            'De 0 a 10, em quanto estava a aceleração da sua mente antes do exercício e em quanto está agora?',
            'Qual sentido (visão, tato, audição) funcionou melhor para te trazer de volta para o presente?'
          ],
          dica_manejo_online: 'Conduza passo a passo com voz pausada enquanto o paciente olha para a carta compartilhada na tela.'
        },
        sugestao_tarefa_casa: 'Use a técnica 5-4-3-2-1 sempre que notar sua mente disparando em fila de espera, trânsito ou antes de dormir.'
      },
      {
        id: 'ans-02',
        deck_id: 'sos-ansiedade-grounding',
        numero: 2,
        categoria: 'Intervenção',
        titulo_frente: 'O Círculo de Controle',
        pergunta_paciente: 'Dessa preocupação que está consumindo a sua energia hoje: o que está 100% nas suas mãos fazer agora, e o que depende do tempo ou de outras pessoas?',
        reflexao_verso_paciente: 'Sofrimento dobrado acontece quando tentamos controlar o que está no círculo de fora e deixamos de agir no pequeno círculo que depende de nós.',
        prompt_ilustracao: 'Dois círculos concêntricos minimalistas: o centro sólido e o anel externo pontilhado.',
        ilustracao_tipo: 'control_rings',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Separar variáveis controláveis (ações próprias no presente) de variáveis incontroláveis (desfechos futuros e reações alheias).',
          perguntas_aprofundamento: [
            'Quanto da sua energia da semana foi gasta no círculo de fora (o que você não controla)?',
            'Se trouxermos essa energia de volta para o centro, qual é a única ação que cabe a você hoje?'
          ],
          dica_manejo_online: 'Use o Quadro da Carta ao vivo para dividir a queixa do paciente em duas listas: [No Meu Controle] vs [Fora do Meu Controle].'
        },
        sugestao_tarefa_casa: 'Desenhe dois círculos em uma folha quando uma preocupação surgir: coloque no centro o que você pode fazer hoje e solte o anel externo.'
      },
      {
        id: 'ans-03',
        deck_id: 'sos-ansiedade-grounding',
        numero: 3,
        categoria: 'Experimento / Prática',
        titulo_frente: 'Pausa de Respiração Fisiológica (4-2-6)',
        pergunta_paciente: 'Vamos fazer 3 ciclos juntos olhando para a tela? Inspire suavemente pelo nariz contando até 4... segure por 2... e solte o ar bem devagar pela boca contando até 6.',
        reflexao_verso_paciente: 'Quando soltamos o ar por mais tempo do que puxamos, enviamos um sinal biológico direto pelo nervo vago avisando ao coração que estamos em segurança.',
        prompt_ilustracao: 'Círculos concêntricos harmônicos representando expansão e recolhimento.',
        ilustracao_tipo: 'breathing_circle',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Ativar o sistema nervoso parassimpático em menos de 60 segundos através da expiração prolongada.',
          perguntas_aprofundamento: [
            'Onde você percebeu a mudança primeiro: nos ombros, no ritmo da fala ou no peito?',
            'Em quais momentos do seu dia uma pausa de apenas 3 respirações como essa faria diferença?'
          ],
          dica_manejo_online: 'Respire junto com o paciente contando suavemente o ritmo 4s - 2s - 6s durante a sessão.'
        },
        sugestao_tarefa_casa: 'Pratique 3 ciclos da respiração 4-2-6 antes de abrir o computador pela manhã e antes de deitar à noite.'
      },
      {
        id: 'ans-04',
        deck_id: 'sos-ansiedade-grounding',
        numero: 4,
        categoria: 'Intervenção',
        titulo_frente: 'Preocupação Produtiva vs. Improdutiva',
        pergunta_paciente: 'Esse pensamento repetitivo está gerando um plano concreto que você pode executar hoje, ou é apenas uma roda girando em falso sobre "E se...?"',
        reflexao_verso_paciente: 'Preocupar-se sem plano de ação dá a falsa sensação de que estamos "fazendo algo para evitar o problema", mas apenas nos esgota antes da hora.',
        prompt_ilustracao: 'Uma árvore de decisão simples dividindo uma linha reta e uma espiral.',
        ilustracao_tipo: 'knot_untangle',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Ensinar a Árvore de Decisão da Preocupação (Robert Leahy): converter preocupação acionável em plano ou praticar desfusão na preocupação hipotética.',
          perguntas_aprofundamento: [
            'Existe alguma providência prática que você pode tomar sobre isso nas próximas 24 horas?',
            'Se não há nada a fazer agora, o que continuar rodando esse filme na cabeça está custando para a sua paz hoje?'
          ],
          dica_manejo_online: 'Se houver ação possível, anote o passo no Quadro da Carta; se for hipotética ("E se..."), passe para manejo de incerteza.'
        },
        sugestao_tarefa_casa: 'Pergunte a cada preocupação: "Posso fazer algo concreto sobre isso hoje?" Se sim, anote a ação; se não, pratique voltar à atividade atual.'
      },
      {
        id: 'ans-05',
        deck_id: 'sos-ansiedade-grounding',
        numero: 5,
        categoria: 'Psicoeducação',
        titulo_frente: 'A Alergia à Incerteza',
        pergunta_paciente: 'O que você está deixando de viver, decidir ou descansar hoje porque está exigindo ter 100% de garantia de que nada dará errado antes de dar o passo?',
        reflexao_verso_paciente: 'Tentar eliminar toda a incerteza da vida é como tentar segurar água com as mãos: quanto mais apertamos buscando controle absoluto, mais ansiosos ficamos.',
        prompt_ilustracao: 'Um caminho que segue suavemente através de uma leve neblina.',
        ilustracao_tipo: 'mountain_path',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Aumentar a tolerância à incerteza (construto central no TAG e TOC) e reduzir comportamentos de checagem/reasseguramento.',
          perguntas_aprofundamento: [
            'Quais comportamentos de checagem, busca de garantias ou adiamento você tem usado para tentar comprar certeza?',
            'Em quantas outras coisas da sua vida você já caminha sem ter 100% de garantia e dá conta?'
          ],
          dica_manejo_online: 'Ajude o paciente a perceber que a confiança nasce de confiar na própria capacidade de lidar com o imprevisto, não de prever tudo.'
        },
        sugestao_tarefa_casa: 'Pratique tomar 1 pequena decisão nesta semana sem pesquisar à exaustão ou pedir reasseguramento repetido.'
      },
      {
        id: 'ans-06',
        deck_id: 'sos-ansiedade-grounding',
        numero: 6,
        categoria: 'Psicoeducação',
        titulo_frente: 'O Alarme Falso de Incêndio',
        pergunta_paciente: 'Quando o seu coração acelera ou dá um frio no estômago, você interpreta isso como sinal de que "algo terrível vai acontecer" ou apenas como um alarme sensível demais?',
        reflexao_verso_paciente: 'Um detector de fumaça muito sensível às vezes dispara só com o vapor do banho. O barulho assusta, mas não significa que a casa esteja pegando fogo.',
        prompt_ilustracao: 'Um sino delicado com ondas sonoras suaves que se dissipam.',
        ilustracao_tipo: 'breathing_circle',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Descatastrofizar sintomas autonômicos de ansiedade (psicoeducação do alarme de luta-ou-fuga).',
          perguntas_aprofundamento: [
            'Quantas vezes esse alarme já tocou alto nos últimos meses e a catástrofe prevista nunca aconteceu?',
            'Como você pode conversar com o seu corpo quando o alarme disparar por causa de um "vapor de banho"?'
          ],
          dica_manejo_online: 'Excelente metáfora visual para pacientes com ataques de pânico ou ansiedade somática intensa.'
        },
        sugestao_tarefa_casa: 'Ao sentir o corpo acelerar sem perigo real, diga a si mesmo: "É apenas o meu alarme de proteção tocando alto; eu estou seguro(a)."'
      },
      {
        id: 'ans-07',
        deck_id: 'sos-ansiedade-grounding',
        numero: 7,
        categoria: 'Intervenção',
        titulo_frente: 'A Gaveta da Preocupação (Adiamento)',
        pergunta_paciente: 'E se, em vez de tentar proibir sua mente de se preocupar o dia inteiro, você marcasse um horário fixo de 15 minutos no fim da tarde só para olhar essas pendências?',
        reflexao_verso_paciente: 'Quando dizemos à mente "Anotei aqui e às 18h vou pensar nisso", ela para de interromper o nosso foco a cada 5 minutos com medo de esquecermos.',
        prompt_ilustracao: 'Um pequeno caderno fechado com um marcador de página elegante.',
        ilustracao_tipo: 'hourglass_time',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Introduzir a técnica de Adiamento de Preocupações ("Hora da Preocupação") para conter a ruminação difusa ao longo do dia.',
          perguntas_aprofundamento: [
            'Qual horário de 15 minutos do seu dia (longe da hora de dormir!) funcionaria como a sua janela para revisar anotações?',
            'O que costuma acontecer com metade das preocupações anotadas de manhã quando você finalmente vai lê-las no fim do dia?'
          ],
          dica_manejo_online: 'Combine o horário exato no Quadro da Carta e envie como tarefa para o Portal do Paciente.'
        },
        sugestao_tarefa_casa: 'Anote preocupações intrusivas durante o dia em uma lista e deixe para analisá-las apenas nos seus 15 minutos marcados.'
      },
      {
        id: 'ans-08',
        deck_id: 'sos-ansiedade-grounding',
        numero: 8,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Custo da Evitação',
        pergunta_paciente: 'O que você tem evitado fazer, falar ou enfrentar para sentir um alívio rápido hoje, mas que está fazendo a sua ansiedade crescer para amanhã?',
        reflexao_verso_paciente: 'A evitação é um empréstimo com juros altos: ela compra 10 minutos de alívio imediato, mas ensina ao cérebro que o problema era grande demais para você.',
        prompt_ilustracao: 'Uma porta entreaberta deixando passar um feixe de luz suave.',
        ilustracao_tipo: 'door_opening',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Psicoeducar sobre o ciclo de reforçamento negativo da esquiva/evitação e planejar exposição gradual.',
          perguntas_aprofundamento: [
            'Como você se sente 2 horas depois de adiar ou evitar essa situação?',
            'Qual seria o primeiro degrau (o mais leve possível) para enfrentar isso sem precisar pular direto no mais difícil?'
          ],
          dica_manejo_online: 'Construa uma mini-escada de 3 degraus de enfrentamento gradual no Quadro da Carta.'
        },
        sugestao_tarefa_casa: 'Enfrente o "Degrau 1" (o menor passo que você estava evitando) nesta semana e observe como a ansiedade diminui depois da ação.'
      },
      {
        id: 'ans-09',
        deck_id: 'sos-ansiedade-grounding',
        numero: 9,
        categoria: 'Experimento / Prática',
        titulo_frente: 'Soltando a Armadura Corporal',
        pergunta_paciente: 'Perceba agora mesmo enquanto conversamos: seus ombros estão subindo em direção às orelhas? Seu maxilar está travado? Sua testa está franzida?',
        reflexao_verso_paciente: 'Muitas vezes passamos o dia inteiro em postura de combate sem perceber. Quando soltamos o maxilar e os ombros, a mente entende que a luta acabou.',
        prompt_ilustracao: 'Linhas fluidas que se suavizam como ondas calmas.',
        ilustracao_tipo: 'body_scan',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Promover relaxamento muscular rápido focado nos 3 pontos clássicos de tensão somática (maxilar, ombros e abdômen).',
          perguntas_aprofundamento: [
            'Como é a sensação de soltar o peso dos ombros e destravar os dentes agora?',
            'Qual situação do seu dia faz seu corpo vestir essa armadura automaticamente?'
          ],
          dica_manejo_online: 'Faça o movimento de subir e soltar os ombros na câmera junto com o paciente para quebrar a tensão.'
        },
        sugestao_tarefa_casa: 'Crie 3 check-ins rápidos no dia (ao parar no semáforo ou abrir o celular): destrave o maxilar, solte os ombros e respire fundo.'
      },
      {
        id: 'ans-10',
        deck_id: 'sos-ansiedade-grounding',
        numero: 10,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'Memória de Superação (100% de Sobrevivência)',
        pergunta_paciente: 'Das dezenas de coisas que já tiraram o seu sono nos últimos anos achando que "você não ia aguentar": como você conseguiu atravessar cada uma delas?',
        reflexao_verso_paciente: 'A ansiedade subestima a nossa capacidade de adaptação e superestima o tamanho do perigo. Até hoje, você atravessou 100% dos seus dias mais difíceis.',
        prompt_ilustracao: 'O topo de uma montanha iluminado com o caminho já percorrido abaixo.',
        ilustracao_tipo: 'mountain_path',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Corrigir a equação da ansiedade (superestimação da ameaça + subestimação dos recursos de enfrentamento).',
          perguntas_aprofundamento: [
            'Quais forças suas apareceram na hora H naquelas situações passadas que a sua ansiedade não havia previsto?',
            'Por que com o desafio atual seria diferente?'
          ],
          dica_manejo_online: 'Resgate no prontuário algum episódio anterior que o próprio paciente já superou ao longo da terapia.'
        },
        sugestao_tarefa_casa: 'Quando a mente disser "Não vou dar conta", responda por escrito lembrando de 1 situação difícil que você já superou no passado.'
      }
    ]
  },

  // ============================================================================
  // DECK 6: RELAÇÕES, LIMITES & COMUNICAÇÃO (INTERPESSOAL / ESQUEMAS)
  // ============================================================================
  {
    id: 'relacoes-limites-comunicacao',
    titulo: 'Relações, Limites & Comunicação',
    subtitulo: 'Assertividade, Vínculos Saudáveis e Esquemas Interpessoais',
    abordagem: 'Terapia do Esquema / TCC Interpessoal / Comunicação Não-Violenta (CNV)',
    tags: ['Relacionamentos', 'Limites', 'Dizer Não', 'Assertividade', 'Família'],
    descricao_curta: 'Cartas para trabalhar a dificuldade de dizer "não", medo de desagradar, expectativas silenciosas e ensaiar conversas difíceis.',
    indicacao_clinica: 'Para conflitos conjugais, familiares ou de trabalho, subjugação (agradar a todos à própria custa) e medo de rejeição.',
    como_usar_online: 'Use o verso da carta na tela compartilhada como roteiro visual para fazer Roleplay (ensaio de conversa difícil) ao vivo com o paciente.',
    paleta: {
      bgFrente: '#FFF5F7',
      bgVerso: '#FCE7F3',
      borda: '#F9A8D4',
      textoPrincipal: '#831843',
      textoSecundario: '#9D174D',
      acento: '#BE185D',
      badgeBg: '#FBCFE8',
      capaGradiente: 'from-[#FCE7F3] via-[#FBCFE8] to-[#F5D0FE]',
    },
    icone_identificador: 'users',
    cartas: [
      {
        id: 'rel-01',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 1,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Preço do "Sim" Automático',
        pergunta_paciente: 'Quando você diz "sim" para os outros querendo dizer "não" por medo de gerar desconforto, para qual parte de você mesmo(a) você está dizendo "não"?',
        reflexao_verso_paciente: 'Quando evitamos um pequeno desconforto com o outro hoje, costumamos comprar um grande ressentimento silencioso dentro de nós amanhã.',
        prompt_ilustracao: 'Uma ponte com um portão delicado que protege um jardim interno.',
        ilustracao_tipo: 'flame_boundary',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Trabalhar o esquema de Subjugação / Busca de Aprovação e conscientizar sobre o ressentimento gerado pela falta de limites.',
          perguntas_aprofundamento: [
            'Qual é o medo que dispara na sua mente um segundo antes de você aceitar algo que não queria?',
            'Uma relação em que você nunca pode dizer "não" está gostando de quem você realmente é ou apenas da sua disponibilidade?'
          ],
          dica_manejo_online: 'Ensaie com o paciente na chamada 2 formas gentis e firmes de dizer "Não posso assumir isso agora".'
        },
        sugestao_tarefa_casa: 'Antes de dizer "sim" no impulso nesta semana, use a frase-ponte: "Vou olhar minha agenda/como consigo me organizar e te confirmo depois."'
      },
      {
        id: 'rel-02',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 2,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Contrato Silencioso (Expectativa não Dita)',
        pergunta_paciente: 'Nessa frustração com a outra pessoa: você comunicou claramente o que precisava, ou esperou que ela adivinhasse como uma "prova de que se importa"?',
        reflexao_verso_paciente: 'Costumamos achar que "se a pessoa me ama, ela deveria adivinhar". Mas ninguém lê mentes — pedir o que precisamos com clareza é um ato de maturidade, não de fraqueza.',
        prompt_ilustracao: 'Dois balões de diálogo onde um está em branco e o outro tem uma linha clara.',
        ilustracao_tipo: 'mind_reading',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Desconstruir a crença romântica/familiar de adivinhação emocional e estimular pedidos diretos.',
          perguntas_aprofundamento: [
            'O que faz parecer tão difícil ou humilhante ter que pedir explicitamente o que você precisa?',
            'Como essa pessoa reagiria se você fizesse um pedido claro em vez de demonstrar chateação indireta?'
          ],
          dica_manejo_online: 'Transforme a expectativa silenciosa em uma frase explícita usando o Quadro da Carta.'
        },
        sugestao_tarefa_casa: 'Substitua uma indireta ou silêncio esperando que o outro adivinhe por um pedido direto e gentil nesta semana.'
      },
      {
        id: 'rel-03',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 3,
        categoria: 'Experimento / Prática',
        titulo_frente: 'Da Queixa ao Pedido (Roteiro Assertivo)',
        pergunta_paciente: 'Se fôssemos transformar a sua mágoa nessa relação em uma conversa clara — sem atacar e sem se calar —, como preencheríamos esta frase?',
        reflexao_verso_paciente: 'Roteiro na tela: "Quando acontece [FATO], eu me sinto [EMOÇÃO], porque para mim é importante [NECESSIDADE]. Por isso, gostaria de combinar [PEDIDO]."',
        prompt_ilustracao: 'Uma ponte simétrica ligando duas margens em traço limpo.',
        ilustracao_tipo: 'bridge_connection',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Treinar Comunicação Não-Violenta (CNV) e assertividade através de ensaio comportamental (Roleplay) ao vivo.',
          perguntas_aprofundamento: [
            'Notou como começar com "Você sempre..." faz o outro levantar um escudo, enquanto falar de "Quando acontece X, eu me sinto Y" abre a escuta?',
            'Vamos testar falar essa frase em voz alta aqui comigo como se eu fosse a pessoa?'
          ],
          dica_manejo_online: 'Vire a carta para mostrar a fórmula no verso e digite a frase real do paciente no Quadro da Carta durante o Roleplay!'
        },
        sugestao_tarefa_casa: 'Use a estrutura anotada na sessão para conduzir a conversa pendente (ou escreva-a antes para ganhar segurança).'
      },
      {
        id: 'rel-04',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 4,
        categoria: 'Psicoeducação',
        titulo_frente: 'Limite Não É Punição',
        pergunta_paciente: 'Você sente que colocar um limite em alguém é ser "egoísta ou agressivo", ou entende que o limite é justamente o que permite que a relação continue saudável?',
        reflexao_verso_paciente: 'Muros servem para afastar pessoas; limites são como portas com maçaneta — eles mostram até onde o outro pode entrar sem machucar o vínculo.',
        prompt_ilustracao: 'Uma porta arqueada elegante com jardim ao redor.',
        ilustracao_tipo: 'door_opening',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Diferenciar assertividade (proteção do vínculo e do self) de agressividade ou egoísmo.',
          perguntas_aprofundamento: [
            'Na sua história familiar, o que acontecia quando alguém tentava colocar um limite ou discordar?',
            'O que acontece com o seu afeto por alguém quando você não coloca limites por meses ou anos?'
          ],
          dica_manejo_online: 'Explore como a ausência de limites leva ao afastamento abrupto ou explosão tardia.'
        },
        sugestao_tarefa_casa: 'Lembre-se nesta semana: "Colocar um limite com respeito não é atacar o outro; é proteger a nossa relação do desgaste."'
      },
      {
        id: 'rel-05',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 5,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'O Papel de Salvador(a)',
        pergunta_paciente: 'Em quais relações você sente que assumiu a função de "resolver, carregar ou consertar" problemas que pertencem à responsabilidade emocional do outro?',
        reflexao_verso_paciente: 'Quando carregamos a mochila que cabe ao outro carregar, nós ficamos exaustos e o outro perde a oportunidade de desenvolver as próprias pernas.',
        prompt_ilustracao: 'Duas figuras caminhando lado a lado, cada uma com sua própria lanterna.',
        ilustracao_tipo: 'scales',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Trabalhar o esquema de Autossacrifício, codependência e hiper-responsabilização nas relações.',
          perguntas_aprofundamento: [
            'O que você teme que aconteça se você der um passo atrás e apenas apoiar a pessoa, sem tomar o problema dela para você resolver?',
            'Quem cuida de você enquanto você está ocupado(a) salvando todo mundo?'
          ],
          dica_manejo_online: 'Diferencie no Quadro da Carta: "Apoiar alguém que amo" vs. "Carregar a responsabilidade no lugar da pessoa".'
        },
        sugestao_tarefa_casa: 'Quando alguém trouxer um problema nesta semana, experimente perguntar: "Como você está pensando em lidar com isso?" antes de tentar resolver por ela.'
      },
      {
        id: 'rel-06',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 6,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'A Balança da Reciprocidade',
        pergunta_paciente: 'Nessa relação que tem te machucado: existe espaço para as duas pessoas existirem com suas necessidades, ou só funciona enquanto você se adapta e cede?',
        reflexao_verso_paciente: 'Relações saudáveis respiram em mão dupla: ora um cede, ora o outro acolhe. Quando só um lado diminui para caber, o vínculo adoece.',
        prompt_ilustracao: 'Duas aves em voo equilibrado ou balança harmônica.',
        ilustracao_tipo: 'scales',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Avaliar simetria relacional e identificar padrões de anulação pessoal para manter vínculos.',
          perguntas_aprofundamento: [
            'Quando você expressa uma necessidade sua nessa relação, você encontra escuta ou encontra inversão de culpa?',
            'Você está tentando preservar a paz da relação ou apenas mantendo a paz do outro às custas da sua?'
          ],
          dica_manejo_online: 'Ajude o paciente a observar evidências concretas de reciprocidade vs. unilateralidade no vínculo.'
        },
        sugestao_tarefa_casa: 'Observe nas suas interações da semana se você está ocupando o seu espaço legítimo na conversa ou apenas orbitando o outro.'
      },
      {
        id: 'rel-07',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 7,
        categoria: 'Psicoeducação',
        titulo_frente: 'O Medo do Desconforto Alheio',
        pergunta_paciente: 'Será que você está confundindo "a outra pessoa ficou frustrada com o meu limite" com "eu fiz algo errado e sou uma pessoa ruim"?',
        reflexao_verso_paciente: 'É natural que alguém acostumado com o seu "sim" estranhe o seu primeiro "não". A frustração do outro é um sentimento que pertence a ele processar, não uma prova de que você errou.',
        prompt_ilustracao: 'Uma árvore firme enquanto o vento sopra suavemente ao redor.',
        ilustracao_tipo: 'anchors',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Aumentar a tolerância à frustração alheia após posicionamentos assertivos (evitar recuo por culpa).',
          perguntas_aprofundamento: [
            'É possível você ser gentil, justo(a) e respeitoso(a), e ainda assim a outra pessoa não gostar da sua decisão?',
            'Você consegue sustentar a sua escolha mesmo que o outro faça cara feia por algumas horas?'
          ],
          dica_manejo_online: 'Prepare o paciente para o "efeito extinção" (quando o ambiente testa o novo limite colocado).'
        },
        sugestao_tarefa_casa: 'Sustente 1 limite colocado nesta semana sem voltar atrás para pedir desculpas por algo que era um direito seu.'
      },
      {
        id: 'rel-08',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 8,
        categoria: 'Intervenção',
        titulo_frente: 'O Escudo ou a Ponte (Reações sob Mágoa)',
        pergunta_paciente: 'Quando você se sente ferido(a) ou incompreendido(a) por alguém próximo, qual é o seu reflexo automático: atacar para se defender, se fechar numa muralha de gelo ou pedir desculpas sem ter errado?',
        reflexao_verso_paciente: 'Nossas defesas antigas tentam nos proteger da dor da rejeição, mas às vezes impedem exatamente a conexão que mais queríamos receber.',
        prompt_ilustracao: 'Um escudo se transformando suavemente em uma ponte aberta.',
        ilustracao_tipo: 'bridge_connection',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Mapear estilos de enfrentamento interpessoal (hipercompensação/ataque, evitação/muralha ou resignação/submissão).',
          perguntas_aprofundamento: [
            'Quando você levanta essa muralha de silêncio (ou parte para o contra-ataque), o outro consegue enxergar que no fundo você estava machucado(a)?',
            'Como seria mostrar a ferida ("Isso me magoou") em vez de mostrar apenas a armadura?'
          ],
          dica_manejo_online: 'Identifique junto com o paciente o ciclo interacional ("Quanto mais eu me fecho, mais o outro...").'
        },
        sugestao_tarefa_casa: 'Na próxima vez que sentir vontade de levantar sua defesa automática, faça uma pausa e comunique o sentimento vulnerável por trás dela.'
      },
      {
        id: 'rel-09',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 9,
        categoria: 'Questionamento Socrático',
        titulo_frente: 'Lealdades Familiares Invisíveis',
        pergunta_paciente: 'Qual papel você aprendeu a desempenhar na sua família desde cedo (o forte que não dá trabalho, o pacificador, o responsável por todos) e que hoje está pesando nos seus ombros?',
        reflexao_verso_paciente: 'Papéis que nos ajudaram a pertencer na infância podem ficar apertados na vida adulta. Honrar nossa família não exige repetir o mesmo personagem para sempre.',
        prompt_ilustracao: 'Raízes profundas sustentando novos galhos que crescem livres para o céu.',
        ilustracao_tipo: 'seed_growth',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Explorar papéis sistêmicos/familiares rígidos e autorizar a diferenciação do self na vida adulta.',
          perguntas_aprofundamento: [
            'Como era visto na sua casa alguém que demonstrava fragilidade ou precisava de ajuda?',
            'Qual permissão você precisa se dar hoje como adulto(a) para sair desse personagem de "aquele que nunca dá trabalho"?'
          ],
          dica_manejo_online: 'Conecte o papel familiar antigo com a dificuldade atual do paciente no trabalho ou relacionamento.'
        },
        sugestao_tarefa_casa: 'Reflita durante a semana: "Em quais momentos ainda estou atuando como o(a) pacificador(a)/salvador(a) da família?"'
      },
      {
        id: 'rel-10',
        deck_id: 'relacoes-limites-comunicacao',
        numero: 10,
        categoria: 'Intervenção',
        titulo_frente: 'Pedir Ajuda É Conexão',
        pergunta_paciente: 'O que te faz sentir que pedir ajuda é "dar trabalho ou ser um peso", quando você mesmo(a) se sente honrado(a) quando alguém que você ama confia em você para pedir apoio?',
        reflexao_verso_paciente: 'A autossuficiência extrema parece força, mas é uma forma solitária de viver. Permitir que o outro cuide de nós também é um presente para o vínculo.',
        prompt_ilustracao: 'Duas mãos se encontrando em linha contínua minimalista.',
        ilustracao_tipo: 'bridge_connection',
        guia_terapeuta_verso: {
          objetivo_clinico: 'Flexibilizar crenças de hiperautonomia/isolamento e ampliar a rede de suporte social ativa do paciente.',
          perguntas_aprofundamento: [
            'Como você se sente quando um amigo querido te pede uma ajuda sincera?',
            'Por que você priva as pessoas que te amam de sentirem essa mesma utilidade e proximidade com você?'
          ],
          dica_manejo_online: 'Escolha junto com o paciente 1 pessoa segura da rede dele para fazer um pequeno pedido de apoio ou partilha na semana.'
        },
        sugestao_tarefa_casa: 'Faça 1 pedido simples de ajuda ou compartilhe genuinamente como está se sentindo com alguém de confiança nesta semana.'
      }
    ]
  }
];
