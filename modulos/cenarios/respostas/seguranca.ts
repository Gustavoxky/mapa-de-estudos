import type { Referencia } from "@/modulos/cenarios/respostas";

export const seguranca: Record<string, Referencia[]> = {
  "pedido-alheio": [
    {
      pontos: [
        "A falha é a API não conferir de quem é o pedido. Com um identificador aleatório na mão, qualquer conta ainda o abriria.",
        "Identificadores vazam: ficam no histórico do navegador, em links encaminhados, em registros e em outras respostas da própria API.",
        "Eles só dificultam achar os pedidos em sequência. Isso reduz o estrago de uma falha, mas não a remove.",
      ],
      depende: "Como segunda camada, valem a pena: também escondem quantos pedidos a loja faz por dia. E há casos em que o link é mesmo a permissão, como um documento compartilhado. Aí ele precisa ser longo, sorteado, com prazo e cancelável.",
    },
    {
      pontos: [
        "Inverter o padrão: uma rota sem regra declarada é recusada, ou a aplicação nem liga. Esquecer vira um erro no primeiro teste.",
        "Pôr a regra onde os dados são buscados: a função que lê pedidos exige a conta, e não há outra que leia sem ela.",
        "No banco, a segurança por linha faz o mesmo para qualquer consulta, até a escrita com pressa.",
        "Um teste que percorre todas as rotas com duas contas e falha se uma enxerga o que é da outra. Ele pega também a rota que nascer amanhã.",
      ],
      depende: "Regras simples, de dono, cabem bem no banco. Regras com muitas exceções, como gerente, filial e atendimento, ficam mais claras em um ponto só do código. O importante é haver um lugar, e não vários.",
    },
    {
      pontos: [
        "Para responder, cada acesso precisa de quem, qual objeto, quando e se foi permitido. Muitas APIs registram só o caminho e o status, sem a conta.",
        "Quando o objeto vem no corpo do pedido, e não no endereço, ele costuma nem aparecer no registro. Numa lista, interessa quais itens foram devolvidos.",
        "Invasões são descobertas semanas ou meses depois. Com 7 ou 30 dias guardados, a resposta honesta vira \"não sabemos\", e é preciso avisar todos.",
        "Registre o identificador, e não o conteúdo. O registro não pode virar outra cópia dos dados pessoais.",
      ],
      depende: "Guardar tudo por um ano é caro e também é um risco. Uma trilha separada, só com os acessos a dados sensíveis, ocupa pouco, dura mais e pode ficar onde quem invadir a aplicação não consiga apagar.",
    },
  ],
  "credencial-vazada": [
    {
      pontos: [
        "Talvez minutos. Ele ainda tem a senha, e só precisa de outro endereço, o que custa muito pouco a quem ataca.",
        "Antes de encerrar: a lista de sessões com endereço, horário e consulta atual; as conexões de rede; e cópias dos registros em outra máquina.",
        "Se houver tempo, uma imagem do disco. O que está só na memória some quando a sessão cai.",
        "Anote também o que você fez e a que horas. Sem isso, depois ninguém separa as suas ações das dele.",
      ],
      depende: "Se os dados estão saindo agora, corte primeiro: cada segundo de evidência custa mais clientes. Se ele só observa, alguns minutos de coleta podem mostrar por onde mais entrou, e um corte apressado o avisa.",
    },
    {
      pontos: [
        "Crie um segundo papel com as mesmas permissões e outra senha. Os dois valem ao mesmo tempo.",
        "Passe a loja para o novo, cópia por cópia, e confira nas sessões do banco que ninguém mais usa o antigo.",
        "Só então bloqueie o antigo e encerre as sessões dele. Na próxima troca, os papéis se invertem.",
        "As permissões ficam em um papel comum, sem login, que os dois herdam. Assim eles nunca ficam diferentes, e os objetos têm um dono só.",
      ],
      depende: "Isso serve para a troca de rotina. Com a senha já na mão de alguém, manter a antiga valendo por mais uma hora é dar mais uma hora a ele: nesse caso, alguns segundos de falha são o preço certo.",
    },
    {
      pontos: [
        "Reconstruir. Quem foi superusuário pode ter deixado algo em funções, extensões, arquivos e tarefas da máquina, e achar um não prova que era o único.",
        "O backup certo é anterior à primeira entrada dele, e não à descoberta. Os registros de conexão dizem a data, se ele não os apagou.",
        "Os dados dos dias seguintes voltam como dados, conferidos, e não como estrutura. Funções, gatilhos e papéis vêm do código versionado.",
        "Troque também todos os segredos que passaram por ali: senhas de outros sistemas, chaves de API e credenciais da máquina.",
      ],
      depende: "Se o acesso foi com um papel comum e os registros, guardados fora da máquina, mostram tudo o que ele fez, limpar pode ser defensável. Se você não sabe quando ele entrou, nenhum backup é seguro por si só, e cada um precisa ser examinado.",
    },
    {
      pontos: [
        "No Brasil, se houver risco relevante para as pessoas, a ANPD e os próprios clientes, em até 3 dias úteis depois de a empresa saber que dados pessoais foram afetados. Na União Europeia, a autoridade, em até 72 horas.",
        "Por dentro, antes disso: o encarregado de dados, o jurídico e a direção. Contratos com empresas clientes costumam ter prazos menores.",
        "Só um registro das consultas provaria quem foi lido, e o PostgreSQL não guarda leituras por padrão. O registro de conexões mostra que ele entrou, e não o que levou.",
        "Sem essa prova, trate como lido tudo o que aquele papel podia ler. Por isso reduzir o que ele alcança também diminui o aviso.",
      ],
      depende: "Os prazos correm antes de a investigação acabar: avise com o que sabe e complete depois. Se cada caso exige aviso, e com que texto, é decisão do jurídico, mas quem opera precisa entregar os fatos a tempo.",
    },
  ],
  "busca-injetada": [
    {
      pontos: [
        "Um registro já prova a falha e a gravidade. A tabela inteira não acrescenta nada ao relatório, e coloca dados de pessoas na sua máquina.",
        "O contrato define até onde você pode ir. Passar disso pode deixar de ser teste, para o cliente e para a lei.",
        "Consultas grandes em produção podem derrubar o serviço ou alterar dados.",
        "O que você baixa precisa ser protegido, relatado e apagado. O melhor é não ter.",
      ],
      depende: "Às vezes o cliente não acredita no alcance. Combine por escrito uma prova maior, como contar as linhas ou ler um registro criado para o teste. Em um exercício que simula um invasor, ir mais longe faz parte, mas com essa regra definida antes.",
    },
    {
      pontos: [
        "Procure no código onde a consulta é executada e veja o que chega ali: formatação de texto, soma de textos e interpolação perto de SELECT, WHERE e ORDER BY.",
        "Procure as saídas de emergência da biblioteca que você usa, as que aceitam SQL cru. Um ORM não protege quando alguém as chama.",
        "Uma ferramenta de análise estática, com regras para a sua linguagem, faz a primeira lista em minutos. Ela segue o dado da entrada até a consulta.",
        "Depois da lista, a regra entra na integração contínua, para o número não voltar a subir.",
      ],
      depende: "Uma hora basta para a lista, não para a certeza. Comece pelo que recebe dado de fora. Mas não descarte o resto: um texto guardado hoje com segurança pode ser juntado a uma consulta amanhã, em um relatório interno.",
    },
    {
      pontos: [
        "O login e a recuperação de senha, quando respondem diferente para um e-mail que existe. Também o cadastro, com \"este e-mail já está em uso\".",
        "O tempo: uma resposta mais lenta quando a conta existe, porque só então a senha é conferida.",
        "403 no lugar de 404, contagens e totais que incluem itens escondidos, e a busca que ordena ou filtra por um campo que não mostra.",
        "O teste é comparar duas respostas que deveriam ser iguais: texto, código, tamanho, ordem e tempo.",
      ],
      depende: "Fechar todas custa em uso: dizer que o e-mail já tem conta ajuda muita gente. Em uma loja comum, pode valer a pena, com limite de tentativas. Em um serviço de saúde, só saber que a pessoa tem conta já é um vazamento.",
    },
  ],
  "endereco-interno": [
    {
      pontos: [
        "Os suspeitos de sempre: painéis de administração, métricas, caches e filas sem senha, e o serviço de credenciais da nuvem.",
        "A rede diz de onde vem o pedido, e não quem pediu nem por quê. Qualquer serviço que busque um endereço a mando de alguém empresta a posição dele.",
        "Com uma identidade por serviço, o interno recusaria a loja, porque ela não tem motivo para pedir credenciais. A falha na importação continuaria existindo, sem levar a nada.",
      ],
      depende: "Dar identidade a tudo de uma vez é um projeto longo. Comece pelo que entrega segredos ou apaga dados, e feche as saídas: a máquina que importa fotos não precisa alcançar a rede interna. E confira que identidade a loja anexa sozinha: se ela vai em todo pedido, o atacante a usa também.",
    },
    {
      pontos: [
        "Na conexão: resolver o nome uma vez, conferir o endereço IP obtido e conectar exatamente nele, mantendo o nome para o TLS.",
        "Conferir o nome antes e deixar a biblioteca resolver de novo abre o intervalo. Quem controla o DNS responde um endereço na primeira vez e outro na segunda.",
        "Na rede, um proxy de saída resolve para todos: só ele sai, e ele recusa endereços internos, seja qual for o código que pediu.",
      ],
      depende: "Com poucos parceiros fixos, como aqui, o risco é menor: só quem controla o DNS deles conseguiria a troca. Se as pessoas podem digitar qualquer endereço, a defesa na conexão ou no proxy é obrigatória.",
    },
    {
      pontos: [
        "Muitas seguem por padrão, com limites diferentes: a requests, do Python, aceita até 30, e o fetch, até 20. O curl não segue, a menos que você peça.",
        "A resposta certa vem de um teste, e não da memória: um endereço seu que redireciona para outro, e o registro de quem foi chamado.",
        "Com os redirecionamentos automáticos, a sua conferência só vê o primeiro endereço. Desligue-os e siga cada salto no seu código, conferindo de novo.",
        "Em saltos para outro site, confira também o que vai junto: cabeçalhos com credenciais não devem acompanhar.",
      ],
      depende: "Para chamar uma API conhecida, o melhor é não seguir nenhum: um redirecionamento inesperado é um erro que você quer ver. Para endereços dados por pessoas, seguir alguns é necessário, com a conferência em cada um.",
    },
  ],
  "token-aceito": [
    {
      pontos: [
        "O endereço de origem em X-Forwarded-For, usado para liberar acesso ou limitar tentativas. Quem chama escreve o que quiser ali.",
        "Campos do formulário ou do corpo: preço, desconto, papel, número da conta. Também o tipo de um arquivo enviado, que é só o que o navegador declarou.",
        "Dentro do próprio token, campos que dizem onde buscar a chave para conferi-lo. É perguntar ao suspeito quem pode confirmar a identidade dele.",
        "A regra geral: o pedido pode dizer o que quer, mas não como deve ser conferido.",
      ],
      depende: "Um cabeçalho é confiável quando quem o escreve é seu: se o balanceador apaga o que chegou e põe o valor dele, e ninguém alcança o serviço sem passar por ele. Falta uma das duas condições, e ele volta a ser só texto de um estranho.",
    },
    {
      pontos: [
        "Quantos caracteres do começo estão certos: a comparação comum para no primeiro diferente, e demora um pouco mais a cada acerto.",
        "Com isso, a assinatura é descoberta uma parte por vez. Em vez de um número impossível de combinações, bastam algumas centenas de tentativas por posição, repetidas para tirar o ruído.",
        "Com compare_digest, valores do mesmo tamanho levam sempre o mesmo tempo, e por isso a demora não conta nada.",
      ],
      depende: "Pela internet, a diferença é muito menor que a variação da rede, e o ataque é difícil. Mas fica mais fácil de dentro da mesma rede, e a defesa custa uma linha. Use-a para qualquer segredo: assinaturas, chaves de API e códigos de recuperação.",
    },
    {
      pontos: [
        "Até o exp que está nele, porque o painel confere tudo sozinho e não pergunta a ninguém. Sair da conta ou trocar a senha não muda nada.",
        "Para cancelar antes, o servidor precisa lembrar de algo: uma lista de tokens cancelados, guardada até vencerem, ou uma versão por usuário, que muda e invalida os anteriores.",
        "O meio-termo mais usado: tokens de poucos minutos e outro, de renovação, guardado no servidor e cancelável. O estrago fica limitado ao prazo curto.",
        "Trocar a chave de assinatura cancela todos de uma vez. É a saída de emergência, e precisa estar ensaiada.",
      ],
      depende: "Se cada pedido vai consultar uma lista, a vantagem do token assinado some, e uma sessão comum no servidor é mais simples. Ele compensa quando muitos serviços precisam conferir sem falar com um lugar central, e alguns minutos de atraso no cancelamento são aceitáveis.",
    },
  ],
  "falhas-pequenas": [
    {
      pontos: [
        "Pelo que elas permitem juntas: começar pelo caminho completo, de uma conta comum até a gestão, e só depois listar as peças.",
        "Cada achado com o que exige e o que entrega. É assim que se vê que um erro com um código dentro não é \"informativo\".",
        "A gravidade do caminho é a do que ele alcança, e não a média das peças. Quem decide precisa ver isso na primeira página.",
        "Uma recomendação por caminho, com dono e prazo. Seis itens de gravidade baixa vão para o fim da fila.",
      ],
      depende: "Nem toda falha pequena faz parte de um caminho, e inflar todas tira o crédito do relatório. Diga o que foi provado, o que é hipótese e o que não leva a lugar nenhum por enquanto.",
    },
    {
      pontos: [
        "O objetivo do teste não é entrar, e sim dizer ao cliente o que fechar. Com um caminho só, ele corrige aquele e continua exposto.",
        "Uma lista do que ainda não foi tentado: cada entrada, cada papel e cada achado sem uso conhecido. Parar com itens abertos vira uma decisão, e não um esquecimento.",
        "A pergunta que reabre a busca: se o primeiro caminho já estivesse corrigido, por onde eu entraria agora?",
      ],
      depende: "O tempo contratado acaba. Se o primeiro caminho é grave e está aberto em produção, avise na hora e só então continue. E escreva no relatório o que não foi coberto: um teste que não achou nada em uma área é diferente de um que não olhou para ela.",
    },
    {
      pontos: [
        "Uma peça nova que aceite o que elas entregam. O relatório ainda mostra convites não usados: se um dia listar um que ainda vale, o caminho até a gestão reabre.",
        "Uma volta atrás: uma correção desfeita sem querer em outra publicação. O teste do caminho, rodando a cada mudança, avisaria.",
        "A versão exposta fica importante no dia em que sair uma falha para ela. Quem acompanha os avisos do fornecedor precisa saber que ela está à mostra.",
        "Sem um dono e uma data para rever, ninguém perceberia. Aceitar um risco é uma decisão que vence.",
      ],
      depende: "Fechar as quatro é melhor, se couber na semana seguinte: são baratas. Se não couber, anote em cada uma a condição que a tornaria grave, e não só \"baixa\". É essa frase que alguém vai reconhecer daqui a seis meses.",
    },
  ],
  "pacote-trocado": [
    {
      pontos: [
        "Quase todas as que tocam em código: os computadores de quem desenvolve e cada execução da integração contínua, muitas vezes por dia.",
        "No computador de uma pessoa há chaves de SSH, credenciais da nuvem, o navegador com sessões abertas e o acesso aos repositórios.",
        "Na integração contínua há o token de publicação e, muitas vezes, acesso à produção. É o alvo mais valioso, e o que menos gente observa.",
        "O pacote que você escolheu traz outros, e quase ninguém conhece a lista inteira. Conte quantos são no seu projeto.",
      ],
      depende: "Muitos pacotes não precisam executar nada na instalação. Onde o gerenciador permite, desligue esses programas e libere só os poucos que precisam. Isso não protege do que roda depois, quando o código é importado.",
    },
    {
      pontos: [
        "Sem um responsável, a trava envelhece: um dia, uma correção urgente exige pular dois anos de versões de uma vez.",
        "Um robô que abre a mudança, com os testes rodando e uma pessoa que aprova, mantém os saltos pequenos.",
        "Esperar alguns dias antes de aceitar uma versão nova evita boa parte dos ataques, porque muitos pacotes adulterados são descobertos e retirados em horas ou dias.",
        "A correção de uma falha já explorada não espera. Ela precisa de um caminho rápido, com alguém olhando o que mudou.",
      ],
      depende: "A espera só funciona porque outros descobrem antes. Em um pacote pouco usado, ninguém vai descobrir por você: ali, ler a diferença entre as versões, ou não depender dele, vale mais que o calendário.",
    },
    {
      pontos: [
        "Tudo o que o processo enxerga: variáveis de ambiente, arquivos montados, a senha do banco e a identidade da máquina na nuvem. Uma biblioteca tem o mesmo poder que o seu código.",
        "Para onde manda é a parte que dá para controlar: uma lista de destinos permitidos na saída da rede. Sem saída, o roubo não se completa.",
        "Dar a cada serviço só os segredos dele reduz o que há para levar. Um gerador de relatórios não precisa da chave de pagamentos.",
        "O registro das conexões recusadas é o alarme: um serviço que tenta falar com um endereço novo merece uma investigação.",
      ],
      depende: "A lista de destinos é fácil quando o serviço fala com poucos, e difícil quando ele chama endereços dados por clientes. Nesse caso, separe essa função em outro serviço, sem segredos. E o DNS também leva dados para fora: inclua-o na conta.",
    },
  ],
};
