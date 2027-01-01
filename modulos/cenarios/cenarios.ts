/** O que a tela mostra de cada cenário e tudo o que o servidor local aceita executar nele. */
export type Etapa = { titulo: string; objetivo: string; pistas: string[]; comandos: { onde: string; texto: string }[]; pensar: string };
export type Cenario = {
  id: string; nome: string; resumo: string; /** Id da aula com a teoria. */ aula: string; minutos: number; download: string;
  servicos: { id: string; nome: string; papel: string }[];
  /** `comando` são argumentos do docker compose, fixos aqui: nada do pedido entra neles. */
  acoes: { id: string; nome: string; servico: string; quando: "ligada" | "desligada"; comando: string[] }[];
  etapas: Etapa[];
};

export const cenarios: Cenario[] = [{
  id: "primario-caiu",
  nome: "O primário caiu",
  resumo: "Um PostgreSQL com réplica assíncrona e uma loja gravando pedidos. Derrube o primário, promova a réplica e traga o servidor antigo de volta sem acabar com dois primários.",
  aula: "system-design-2",
  minutos: 30,
  download: "cerca de 160 MB na primeira vez",
  servicos: [
    { id: "primario", nome: "primario", papel: "PostgreSQL 18, começa como primário" },
    { id: "replica", nome: "replica", papel: "PostgreSQL 18, começa como réplica" },
    { id: "loja", nome: "loja", papel: "grava dois pedidos por segundo" },
  ],
  acoes: [
    { id: "derrubar", nome: "Derrubar", servico: "primario", quando: "ligada", comando: ["kill", "primario"] },
    { id: "religar", nome: "Religar", servico: "primario", quando: "desligada", comando: ["start", "primario"] },
  ],
  etapas: [
    {
      titulo: "Ver a replicação funcionando",
      objetivo: "Confirme, no primário, que a réplica está recebendo o WAL, e descubra se a replicação é síncrona.",
      pistas: ["O primário sabe quem está conectado para replicar: procure a visão pg_stat_replication.", "Compare sent_lsn com replay_lsn enquanto a loja grava."],
      comandos: [{ onde: "primario", texto: "psql -xc \"SELECT application_name, state, sync_state, sent_lsn, replay_lsn FROM pg_stat_replication\"" }],
      pensar: "Com sync_state em async, o que o cliente perde se o primário sumir logo depois do COMMIT?",
    },
    {
      titulo: "Derrubar o primário",
      objetivo: "Desligue a máquina primária de uma vez, como numa falta de energia, e acompanhe a loja pelos logs.",
      pistas: ["O botão Derrubar mata a máquina sem aviso. Não é uma parada limpa: o PostgreSQL não grava um checkpoint final."],
      comandos: [{ onde: "loja", texto: "tail -f /loja/confirmados" }],
      pensar: "A réplica continua de pé e aceita leitura. Por que ela não assume sozinha?",
    },
    {
      titulo: "Promover a réplica",
      objetivo: "Faça a réplica aceitar escrita. A loja deve voltar a gravar sem que você mude nada nela.",
      pistas: ["Antes de promover, garanta que o primário está mesmo fora: em produção, isso é o fencing.", "A loja lista os dois servidores e pede target_session_attrs=read-write."],
      comandos: [{ onde: "replica", texto: "psql -c \"SELECT pg_promote()\"" }, { onde: "replica", texto: "psql -c \"SELECT timeline_id FROM pg_control_checkpoint()\"" }],
      pensar: "A promoção abre uma nova linha do tempo. O que isso impede que aconteça com o WAL do servidor antigo?",
    },
    {
      titulo: "Reintegrar o antigo primário",
      objetivo: "Religue a máquina antiga e coloque-a como réplica da nova primária. Em nenhum momento as duas devem aceitar escrita.",
      pistas: [
        "Ao religar, a máquina volta com o PostgreSQL desligado. Se você o ligar como está, ele se acha primário, e a loja volta a gravar nele.",
        "O histórico dos dois divergiu. O pg_rewind volta o servidor antigo ao ponto comum e copia o resto do novo. A opção -R o configura como réplica.",
        "Se você já ligou o antigo primário, pare-o com pg_ctl stop -m fast antes do pg_rewind. O que ele gravou sozinho será descartado.",
      ],
      comandos: [
        { onde: "primario", texto: "pg_rewind -D $PGDATA -R --source-server=\"host=replica user=postgres dbname=postgres\"" },
        { onde: "primario", texto: "ligar" },
      ],
      pensar: "O relatório conta os pedidos que a loja viu confirmados e que não existem mais. Que mudança os evitaria, e quanto ela custaria em latência e disponibilidade?",
    },
  ],
}];
