import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "disco-cheio",
  nome: "O disco encheu",
  resumo: "Um consumidor de eventos foi desligado há semanas, e ninguém avisou o banco. O WAL se acumula até o PostgreSQL parar. Traga-o de volta sem perder dados e sem apagar o que não deve.",
  aula: "especialista-2",
  minutos: 25,
  download: "cerca de 160 MB na primeira vez e usa até 900 MB de memória",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18, com um disco de 360 MB" },
    { id: "loja", nome: "loja", papel: "grava pedidos e publica eventos no WAL" },
  ],
  acoes: [{ id: "pico", nome: "Pico de vendas", servico: "loja", quando: "ligada", comando: ["exec", "-T", "loja", "touch", "/loja/pico"] }],
  etapas: [
    {
      titulo: "Ver o banco parar",
      objetivo: "Acompanhe o disco do banco, descubra que pasta cresce e por quê. Depois provoque um pico de vendas e veja o PostgreSQL parar.",
      pistas: ["A tabela é pequena. Compare o tamanho dela com o da pasta pg_wal.", "Mesmo com max_wal_size em 64 MB, o WAL passa disso. Algo impede o PostgreSQL de reciclar os arquivos: veja pg_replication_slots.", "Sem o botão Pico de vendas, o disco enche em alguns minutos."],
      comandos: [
        { onde: "banco", texto: "df -h /dados; du -sh $PGDATA/pg_wal" },
        { onde: "banco", texto: "psql -xc \"SELECT slot_name, active, wal_status, pg_size_pretty(pg_current_wal_lsn() - restart_lsn) AS retido FROM pg_replication_slots\"" },
      ],
      pensar: "Por que o PostgreSQL prefere parar a aceitar uma transação que não consegue registrar no WAL?",
    },
    {
      titulo: "Religar sem perder dados",
      objetivo: "Faça o PostgreSQL voltar a responder. Ele precisa de um pouco de espaço para se recuperar.",
      pistas: [
        "Não apague nada em pg_wal à mão. A recuperação precisa desses arquivos, e sem eles o banco pode não voltar ou voltar corrompido.",
        "Alguém prevenido deixou um arquivo sem uso em /dados, só para este momento.",
        "O espaço liberado dura pouco se a loja voltar a gravar. ligar fechado deixa as outras máquinas de fora enquanto você resolve a causa.",
      ],
      comandos: [{ onde: "banco", texto: "ls -lh /dados" }, { onde: "banco", texto: "rm /dados/reserva" }, { onde: "banco", texto: "ligar fechado" }],
      pensar: "Se não houvesse a reserva, o que você moveria ou aumentaria primeiro, e o que não tocaria de jeito nenhum?",
    },
    {
      titulo: "Remover a causa",
      objetivo: "Faça o PostgreSQL voltar a reciclar o WAL e devolva o banco à loja.",
      pistas: ["Remover o slot não apaga arquivos na hora. Quem faz isso é o checkpoint.", "Se você ligou o banco fechado, pare-o e ligue-o de novo para a loja entrar."],
      comandos: [
        { onde: "banco", texto: "psql -c \"SELECT pg_drop_replication_slot('analitico')\" -c \"CHECKPOINT\"" },
        { onde: "banco", texto: "pg_ctl stop -m fast && ligar" },
      ],
      pensar: "O consumidor pode voltar amanhã pedindo os eventos desde que parou. O que ele terá de fazer agora que o slot não existe?",
    },
    {
      titulo: "Impedir que se repita",
      objetivo: "Ponha em vigor um limite para que nenhum slot esquecido consiga encher o disco de novo.",
      pistas: ["max_slot_wal_keep_size limita o tamanho. idle_replication_slot_timeout, novo no PostgreSQL 18, limita o tempo.", "Quem passa do limite perde o slot: o banco se protege à custa do consumidor."],
      comandos: [
        { onde: "banco", texto: "psql -c \"ALTER SYSTEM SET max_slot_wal_keep_size = '100MB'\" -c \"SELECT pg_reload_conf()\"" },
        { onde: "banco", texto: "head -c 64M /dev/zero > /dados/reserva" },
      ],
      pensar: "Que alerta teria avisado dias antes: porcentagem do disco, WAL retido por slot ou tempo até encher? Qual deles diz o que fazer?",
    },
  ],
};
