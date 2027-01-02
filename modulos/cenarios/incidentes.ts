/** Um cenário visto por quem só recebeu o alerta. Nada aqui, fora `causa`, pode entregar o diagnóstico. */
export type Incidente = {
  /** Único por causa. */ id: string; /** O cenário que sobe. */ cenario: string;
  /** Quando o mesmo alerta tem outra causa: o código, neutro, que os scripts do ambiente recebem em MAPA_VARIANTE, e o nome e a aula dela. */ variante?: string; nome?: string; aula?: string;
  alerta: string; /** Quando se considera resolvido. */ meta: string;
  /** O que a documentação interna diria de cada máquina, inclusive os comandos próprios dela. */ maquinas: Record<string, string>;
  /** Botões do cenário que continuam na tela. */ acoes: string[];
  /** Basta uma destas etapas passar. */ etapas: number[];
  /** Segundos de espera até o sintoma passar, e por quanto tempo ele precisa continuar ausente. */ prazo: number; firme: number;
  /** Botão do cenário que o app aperta sozinho para causar o problema. */ provocar?: string;
  /** Quando a pessoa diz que resolveu, e esta etapa passa, o app provoca o problema de novo antes de aceitar. */ repetir?: number;
  /** O resumo que aparece no fim; os pontos do relatório ficam em relatorios.ts. */ causa: string;
};

/** Os alertas com três causas cada. Nada aqui pode mudar de uma para outra. */
const lojaParada = {
  cenario: "sem-conexoes",
  alerta: "A loja parou de gravar pedidos. Ela funcionava há menos de um minuto, e o processador do banco está ocioso.",
  meta: "A loja grava pedidos, e continua gravando sem ninguém por perto.",
  maquinas: { banco: "PostgreSQL 18, com psql; outros sistemas da empresa também o usam", loja: "grava dois pedidos por segundo" }, acoes: ["reiniciar"], etapas: [0], prazo: 30, firme: 40,
};

const listaLenta = {
  cenario: "consulta-lenta",
  alerta: "O atendimento avisa que a lista de pedidos de um cliente demora para abrir. As vendas continuam, e ninguém publicou nada hoje.",
  meta: "A lista abre em menos de 20 ms, e as vendas não param.",
  maquinas: { banco: "PostgreSQL 18, com psql", loja: "abre a lista de pedidos e o painel do dia" }, acoes: [], etapas: [0], prazo: 30, firme: 15,
};

const semRecibos = {
  cenario: "processo-some",
  alerta: "De tempos em tempos, a loja fica alguns segundos sem receber recibos. Depois volta sozinha, e os logs do serviço não mostram nenhum erro.",
  meta: "O serviço fica no ar, sem reinícios, e a loja recebe os recibos.",
  maquinas: { recibos: "gera recibos com o código de /app; comandos: retrato, reiniciar", loja: "pede 20 recibos por segundo" }, acoes: [], etapas: [1], prazo: 50, firme: 10,
};

export const incidentes: Incidente[] = [
  { id: "consulta-lenta", ...listaLenta, causa: "O índice por cliente existia, mas estava inválido: uma criação com CONCURRENTLY falhou no meio e ninguém viu. O planejador o ignora, e cada lista lia a tabela inteira." },
  {
    id: "consulta-lenta.ajuste", ...listaLenta, variante: "b", nome: "O ajuste esquecido",
    causa: "O papel da loja estava com o uso de índices desligado, resto de um teste. O índice existia e era válido, e quem testava a consulta com outro papel via tudo rápido. Só as sessões da loja liam a tabela inteira.",
  },
  {
    id: "consulta-lenta.parcial", ...listaLenta, variante: "c", nome: "O índice pela metade",
    causa: "O índice por cliente era parcial: só cobria pedidos até uma data. A lista pede todos os pedidos do cliente, então o planejador não podia usá-lo e lia a tabela inteira. Um índice sem a condição resolve.",
  },
  { id: "sem-conexoes", ...lojaParada, causa: "Um relatório abria transações e nunca as fechava, até ocupar todas as conexões do banco. Encerrar as sessões alivia por segundos; o que resolve é limitar o papel dele ou o tempo que uma transação pode ficar parada." },
  {
    id: "sem-conexoes.trava", ...lojaParada, variante: "b", nome: "A trava esquecida", aula: "engenharia-15",
    causa: "Um relatório travava a tabela de pedidos para ler sem que nada mudasse, e deixava a transação aberta. A loja não recebia erro: esperava. Encerrar a sessão libera a tabela até o próximo relatório; o que resolve é tirar dele o direito de travar, ou um prazo bem curto para transações paradas.",
  },
  {
    id: "sem-conexoes.leitura", ...lojaParada, variante: "c", nome: "Só leitura", aula: "engenharia-7",
    causa: "Depois de uma manutenção, o papel da loja ficou com default_transaction_read_only ligado. O banco aceitava a conexão e recusava cada gravação. Com o superusuário tudo funcionava, porque o ajuste era só daquele papel.",
  },
  {
    id: "fila-travada", cenario: "fila-travada", alerta: "Alguns produtos aparecem com preço antigo no site. Os outros estão certos, e os dois serviços estão no ar.",
    meta: "Todas as mudanças de preço chegam ao site, e nenhuma se perdeu.",
    maquinas: { catalogo: "publica as mudanças de preço em uma fila com 4 partições", loja: "lê a fila com /loja/tratar.py; comandos: fila, mensagem, separadas, reprocessar, voltar, ajustar" }, acoes: [], etapas: [0, 1], prazo: 30, firme: 15,
    causa: "Um parceiro passou a mandar o preço em outro formato. A loja insistia na mesma mensagem, e tudo o que vinha depois dela, na mesma partição, esperava.",
  },
  {
    id: "certificado-vencido", cenario: "certificado-vencido", alerta: "Todos os pagamentos falham. A rotina de manutenção do servidor de pagamento terminou sem erro, e ninguém mudou a loja.",
    meta: "A loja volta a pagar, sem aceitar menos segurança do que antes.",
    maquinas: { pagamento: "atende por TLS, com os arquivos em /certs", loja: "paga duas vezes por segundo, com os arquivos em /loja" }, acoes: [], etapas: [0], prazo: 15, firme: 10,
    causa: "O certificado foi renovado no disco, mas o servidor continuava com o vencido na memória. E o arquivo novo vinha sem o intermediário, o que só aparece depois da recarga.",
  },
  { id: "processo-some", ...semRecibos, causa: "Um cache sem limite fazia a memória crescer até o kernel encerrar o processo. Quem morre assim não escreve nada nos logs; o sinal estava no código de saída 137 e no contador do cgroup." },
  {
    id: "processo-some.vigia", ...semRecibos, variante: "b", nome: "O vigia apressado", aula: "solucoes-3",
    causa: "Um vigia pedia um recibo de tempos em tempos e encerrava o serviço se ele não viesse em 0,4 segundo, mas todo recibo leva pelo menos meio. O código de saída era 137, igual ao da falta de memória; só que o contador do kernel continuava em zero.",
  },
  {
    id: "processo-some.pausa", ...semRecibos, variante: "c", nome: "O serviço que congela", aula: "engenharia-8",
    causa: "O processo nunca morreu. Uma tarefa periódica esperava a resposta do sistema fiscal com uma chamada bloqueante, e o laço de eventos parava junto: por seis segundos, ninguém era atendido. Levar a chamada para outra thread resolve.",
  },
  {
    id: "cache-vencido", cenario: "cache-vencido", alerta: "A loja ficou quase toda fora do ar de repente e não volta. O número de visitas é o de sempre, e o banco está no limite.",
    meta: "A loja se recupera sozinha poucos segundos depois de cada queda.",
    maquinas: { loja: "mostra preços, guardados em cache; comando: ajustar; medidas em /loja/contas", banco: "calcula 12 preços por segundo" }, acoes: ["reiniciar"], etapas: [1, 2], prazo: 60, firme: 25,
    causa: "Os preços venciam todos juntos. Centenas de pedidos buscavam o mesmo preço ao mesmo tempo, e o banco gastava a capacidade com respostas que ninguém esperava mais, então o cache nunca enchia.",
  },
  {
    id: "credencial-vazada", cenario: "credencial-vazada", alerta: "Uma lista com nomes e e-mails de clientes apareceu à venda, com cadastros desta semana. A loja funciona normalmente.",
    meta: "Ninguém de fora lê os clientes nem tem como voltar, e a loja continua gravando.",
    maquinas: { banco: "PostgreSQL 18, com psql; configuração e logs em $PGDATA", loja: "grava pedidos; lê a senha do banco em /loja/senha" }, acoes: [], etapas: [2], prazo: 20, firme: 30,
    causa: "A senha da loja vazou, e o papel dela era superusuário. O invasor deixou uma função que recria o acesso dele a cada pedido, então trocar a senha não bastava.",
  },
  {
    id: "pedido-alheio", cenario: "pedido-alheio", alerta: "Um cliente ligou assustado: abriu o site e viu o pedido de outra pessoa, com endereço e valor.",
    meta: "Cada cliente vê só os próprios pedidos, e o atendimento continua vendo os de todos.",
    maquinas: { cliente: "o computador de um cliente comum, a conta 7; comando: pedir", loja: "a API, com o código em /loja e o registro em /loja/acessos.log" }, acoes: [], etapas: [1], prazo: 10, firme: 6,
    causa: "A API conferia se a pessoa estava logada, mas não se o pedido era dela. A falha estava em duas rotas: a do pedido, pelo número, e a da lista, pelo filtro de cliente.",
  },
  {
    id: "disco-cheio", cenario: "disco-cheio", alerta: "O banco de pedidos saiu do ar durante um pico de vendas, e ligá-lo de novo não adianta.",
    meta: "O banco volta sem perder nenhum pedido, a loja grava, e o que o derrubou não está mais lá.",
    maquinas: { banco: "PostgreSQL 18, com psql e os dados em /dados; comando: ligar", loja: "grava pedidos e publica eventos para outros sistemas" }, acoes: [], etapas: [2], prazo: 20, firme: 10,
    provocar: "pico",
    causa: "Um slot de replicação que ninguém lia mais obrigava o PostgreSQL a guardar todo o WAL, até encher o disco. Abrir espaço só religa o banco; é preciso remover o slot e, para não repetir, limitar quanto um slot pode reter.",
  },
  {
    id: "tempestade", cenario: "tempestade", alerta: "O pagamento ficou lento por alguns segundos e já voltou ao normal, mas a loja continua sem vender. O número de pedidos é o de sempre.",
    meta: "A loja volta a vender e aguenta outra lentidão igual, que o app provoca quando você disser que resolveu. Ela ainda precisa tentar de novo quando uma chamada falha.",
    maquinas: { loja: "12 pedidos por segundo; comando: ajustar; medidas em /estado/medidas", pagamento: "atende 20 pedidos por segundo; comando: ajustar" }, acoes: ["reiniciar"], etapas: [2], prazo: 45, firme: 4,
    provocar: "engasgar", repetir: 1,
    causa: "As novas tentativas multiplicaram as chamadas por até cinco, e o pagamento passou a atender só quem já tinha desistido. A sobrecarga se sustenta sozinha. Reiniciar tira a loja dela, mas só um limite às tentativas ou à fila evita a próxima.",
  },
  {
    id: "primario-caiu", cenario: "primario-caiu", alerta: "A loja parou de gravar pedidos. A máquina do banco principal desligou de repente, e a infraestrutura avisa que ela não volta hoje.",
    meta: "A loja volta a gravar sem a máquina que caiu.",
    maquinas: { primario: "PostgreSQL 18, o banco principal", replica: "PostgreSQL 18, com psql; recebe uma cópia do principal e só aceita leitura", loja: "grava dois pedidos por segundo; os confirmados ficam em /loja/confirmados" }, acoes: [], etapas: [2], prazo: 20, firme: 10,
    provocar: "derrubar",
    causa: "O primário caiu, e ninguém promove a réplica sozinho nesta instalação. A replicação era assíncrona, então pedidos já confirmados podem ter sumido. Antes de religar a máquina antiga, é preciso refazê-la como réplica, ou haverá dois primários.",
  },
];

/** Prefere as causas ainda não resolvidas e evita repetir o ambiente do último. `noAr` são cenários; os outros, incidentes. null quando todos estão no ar. */
export function sortear<I extends Pick<Incidente, "id" | "cenario">>(todos: I[], { noAr, resolvidos, ultimo }: { noAr: string[]; resolvidos: string[]; ultimo?: string }, azar: number): I | null {
  const livres = todos.filter((i) => !noAr.includes(i.cenario)), novos = livres.filter((i) => !resolvidos.includes(i.id)), base = novos.length ? novos : livres;
  const doUltimo = todos.find((i) => i.id === ultimo)?.cenario, outros = base.filter((i) => i.cenario !== doUltimo), lista = outros.length ? outros : base;
  return lista[Math.floor(azar * lista.length)] ?? null;
}

export type Observacao = { resultado: "resolvido"; /** Início do período sem falhas. */ desde: number } | { resultado: "continua" | "voltou" };

/** Espera o sintoma passar e confirma que ele não volta. `avisar` recebe há quantos segundos está bem, ou null. */
export async function observar(
  bem: () => Promise<boolean>, { prazo, firme }: Pick<Incidente, "prazo" | "firme">, avisar: (segundos: number | null) => void,
  agora = () => Date.now(), dormir = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)),
): Promise<Observacao> {
  const inicio = agora();
  for (let desde: number | null = null; ;) {
    const certo = await bem(), t = agora();
    if (certo) {
      desde ??= t;
      if (t - desde >= firme * 1000) return { resultado: "resolvido", desde };
    } else if (desde !== null) return { resultado: "voltou" };
    else if (t - inicio >= prazo * 1000) return { resultado: "continua" };
    avisar(desde === null ? null : Math.round((t - desde) / 1000));
    await dormir(2000);
  }
}
