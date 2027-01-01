/** Um cenário visto por quem só recebeu o alerta. Nada aqui, fora `causa`, pode entregar o diagnóstico. */
export type Incidente = {
  /** O cenário que sobe. */ id: string; alerta: string; /** Quando se considera resolvido. */ meta: string;
  /** O que a documentação interna diria de cada máquina, inclusive os comandos próprios dela. */ maquinas: Record<string, string>;
  /** Botões do cenário que continuam na tela. */ acoes: string[];
  /** Basta uma destas etapas passar. */ etapas: number[];
  /** Segundos de espera até o sintoma passar, e por quanto tempo ele precisa continuar ausente. */ prazo: number; firme: number;
  /** Botão do cenário que o app aperta sozinho para causar o problema. */ provocar?: string;
  /** Quando a pessoa diz que resolveu, e esta etapa passa, o app provoca o problema de novo antes de aceitar. */ repetir?: number;
  /** O resumo que aparece no fim; os pontos do relatório ficam em relatorios.ts. */ causa: string;
};

export const incidentes: Incidente[] = [
  {
    id: "consulta-lenta", alerta: "O atendimento avisa que a lista de pedidos de um cliente demora para abrir. As vendas continuam, e ninguém publicou nada hoje.",
    meta: "A lista abre em menos de 20 ms, e as vendas não param.",
    maquinas: { banco: "PostgreSQL 18, com psql", loja: "abre a lista de pedidos e o painel do dia" }, acoes: [], etapas: [0], prazo: 30, firme: 15,
    causa: "O índice por cliente existia, mas estava inválido: uma criação com CONCURRENTLY falhou no meio e ninguém viu. O planejador o ignora, e cada lista lia a tabela inteira.",
  },
  {
    id: "sem-conexoes", alerta: "A loja parou de gravar pedidos. Ela funcionava há menos de um minuto, e o processador do banco está ocioso.",
    meta: "A loja grava pedidos, e continua gravando sem ninguém por perto.",
    maquinas: { banco: "PostgreSQL 18, com psql; outros sistemas da empresa também o usam", loja: "grava dois pedidos por segundo" }, acoes: ["reiniciar"], etapas: [0], prazo: 30, firme: 40,
    causa: "Um relatório abria transações e nunca as fechava, até ocupar todas as conexões do banco. Encerrar as sessões alivia por segundos; o que resolve é limitar o papel dele ou o tempo que uma transação pode ficar parada.",
  },
  {
    id: "fila-travada", alerta: "Alguns produtos aparecem com preço antigo no site. Os outros estão certos, e os dois serviços estão no ar.",
    meta: "Todas as mudanças de preço chegam ao site, e nenhuma se perdeu.",
    maquinas: { catalogo: "publica as mudanças de preço em uma fila com 4 partições", loja: "lê a fila com /loja/tratar.py; comandos: fila, mensagem, separadas, reprocessar, voltar, ajustar" }, acoes: [], etapas: [0, 1], prazo: 30, firme: 15,
    causa: "Um parceiro passou a mandar o preço em outro formato. A loja insistia na mesma mensagem, e tudo o que vinha depois dela, na mesma partição, esperava.",
  },
  {
    id: "certificado-vencido", alerta: "Todos os pagamentos falham. A rotina de manutenção do servidor de pagamento terminou sem erro, e ninguém mudou a loja.",
    meta: "A loja volta a pagar, sem aceitar menos segurança do que antes.",
    maquinas: { pagamento: "atende por TLS, com os arquivos em /certs", loja: "paga duas vezes por segundo, com os arquivos em /loja" }, acoes: [], etapas: [0], prazo: 15, firme: 10,
    causa: "O certificado foi renovado no disco, mas o servidor continuava com o vencido na memória. E o arquivo novo vinha sem o intermediário, o que só aparece depois da recarga.",
  },
  {
    id: "processo-some", alerta: "De tempos em tempos, a loja fica alguns segundos sem receber recibos. Depois volta sozinha, e os logs do serviço não mostram nenhum erro.",
    meta: "O serviço fica no ar, sem reinícios, e a loja recebe os recibos.",
    maquinas: { recibos: "gera recibos com o código de /app; comandos: retrato, reiniciar", loja: "pede 20 recibos por segundo" }, acoes: [], etapas: [1], prazo: 50, firme: 10,
    causa: "Um cache sem limite fazia a memória crescer até o kernel encerrar o processo. Quem morre assim não escreve nada nos logs; o sinal estava no código de saída 137 e no contador do cgroup.",
  },
  {
    id: "cache-vencido", alerta: "A loja ficou quase toda fora do ar de repente e não volta. O número de visitas é o de sempre, e o banco está no limite.",
    meta: "A loja se recupera sozinha poucos segundos depois de cada queda.",
    maquinas: { loja: "mostra preços, guardados em cache; comando: ajustar; medidas em /loja/contas", banco: "calcula 12 preços por segundo" }, acoes: ["reiniciar"], etapas: [1, 2], prazo: 60, firme: 25,
    causa: "Os preços venciam todos juntos. Centenas de pedidos buscavam o mesmo preço ao mesmo tempo, e o banco gastava a capacidade com respostas que ninguém esperava mais, então o cache nunca enchia.",
  },
  {
    id: "credencial-vazada", alerta: "Uma lista com nomes e e-mails de clientes apareceu à venda, com cadastros desta semana. A loja funciona normalmente.",
    meta: "Ninguém de fora lê os clientes nem tem como voltar, e a loja continua gravando.",
    maquinas: { banco: "PostgreSQL 18, com psql; configuração e logs em $PGDATA", loja: "grava pedidos; lê a senha do banco em /loja/senha" }, acoes: [], etapas: [2], prazo: 20, firme: 30,
    causa: "A senha da loja vazou, e o papel dela era superusuário. O invasor deixou uma função que recria o acesso dele a cada pedido, então trocar a senha não bastava.",
  },
  {
    id: "pedido-alheio", alerta: "Um cliente ligou assustado: abriu o site e viu o pedido de outra pessoa, com endereço e valor.",
    meta: "Cada cliente vê só os próprios pedidos, e o atendimento continua vendo os de todos.",
    maquinas: { cliente: "o computador de um cliente comum, a conta 7; comando: pedir", loja: "a API, com o código em /loja e o registro em /loja/acessos.log" }, acoes: [], etapas: [1], prazo: 10, firme: 6,
    causa: "A API conferia se a pessoa estava logada, mas não se o pedido era dela. A falha estava em duas rotas: a do pedido, pelo número, e a da lista, pelo filtro de cliente.",
  },
  {
    id: "disco-cheio", alerta: "O banco de pedidos saiu do ar durante um pico de vendas, e ligá-lo de novo não adianta.",
    meta: "O banco volta sem perder nenhum pedido, a loja grava, e o que o derrubou não está mais lá.",
    maquinas: { banco: "PostgreSQL 18, com psql e os dados em /dados; comando: ligar", loja: "grava pedidos e publica eventos para outros sistemas" }, acoes: [], etapas: [2], prazo: 20, firme: 10,
    provocar: "pico",
    causa: "Um slot de replicação que ninguém lia mais obrigava o PostgreSQL a guardar todo o WAL, até encher o disco. Abrir espaço só religa o banco; é preciso remover o slot e, para não repetir, limitar quanto um slot pode reter.",
  },
  {
    id: "tempestade", alerta: "O pagamento ficou lento por alguns segundos e já voltou ao normal, mas a loja continua sem vender. O número de pedidos é o de sempre.",
    meta: "A loja volta a vender e aguenta outra lentidão igual, que o app provoca quando você disser que resolveu. Ela ainda precisa tentar de novo quando uma chamada falha.",
    maquinas: { loja: "12 pedidos por segundo; comando: ajustar; medidas em /estado/medidas", pagamento: "atende 20 pedidos por segundo; comando: ajustar" }, acoes: ["reiniciar"], etapas: [2], prazo: 45, firme: 4,
    provocar: "engasgar", repetir: 1,
    causa: "As novas tentativas multiplicaram as chamadas por até cinco, e o pagamento passou a atender só quem já tinha desistido. A sobrecarga se sustenta sozinha. Reiniciar tira a loja dela, mas só um limite às tentativas ou à fila evita a próxima.",
  },
  {
    id: "primario-caiu", alerta: "A loja parou de gravar pedidos. A máquina do banco principal desligou de repente, e a infraestrutura avisa que ela não volta hoje.",
    meta: "A loja volta a gravar sem a máquina que caiu.",
    maquinas: { primario: "PostgreSQL 18, o banco principal", replica: "PostgreSQL 18, com psql; recebe uma cópia do principal e só aceita leitura", loja: "grava dois pedidos por segundo; os confirmados ficam em /loja/confirmados" }, acoes: [], etapas: [2], prazo: 20, firme: 10,
    provocar: "derrubar",
    causa: "O primário caiu, e ninguém promove a réplica sozinho nesta instalação. A replicação era assíncrona, então pedidos já confirmados podem ter sumido. Antes de religar a máquina antiga, é preciso refazê-la como réplica, ou haverá dois primários.",
  },
];

/** Prefere o que ainda não foi resolvido e evita repetir o último. null quando todos estão no ar. */
export function sortear(ids: string[], { noAr, resolvidos, ultimo }: { noAr: string[]; resolvidos: string[]; ultimo?: string }, azar: number): string | null {
  const livres = ids.filter((id) => !noAr.includes(id)), novos = livres.filter((id) => !resolvidos.includes(id)), base = novos.length ? novos : livres;
  const outros = base.filter((id) => id !== ultimo), lista = outros.length ? outros : base;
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
