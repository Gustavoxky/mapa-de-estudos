import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "apagaram-os-pedidos",
  nome: "Apagaram os pedidos",
  resumo: "A limpeza noturna rodou sem o WHERE, e a loja continua vendendo por cima. Recupere o banco até o instante anterior ao erro e devolva o que sumiu sem perder o que chegou depois.",
  aula: "especialista-2",
  minutos: 35,
  download: "cerca de 160 MB na primeira vez",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18 em produção, com WAL arquivado" },
    { id: "recuperacao", nome: "recuperacao", papel: "máquina vazia, com os backups em /backup" },
    { id: "loja", nome: "loja", papel: "grava dois pedidos por segundo" },
  ],
  acoes: [{ id: "limpeza", nome: "Rodar a limpeza", servico: "banco", quando: "ligada", comando: ["exec", "-T", "-u", "postgres", "banco", "bash", "/cenario/limpeza.sh"] }],
  etapas: [
    {
      titulo: "Ver o estrago",
      objetivo: "Use o botão Rodar a limpeza. Depois veja o que sobrou na tabela e descubra, nos registros do banco, o instante exato do DELETE.",
      pistas: ["O papel limpeza registra todo comando que altera dados. Os registros ficam em /backup/log.", "A loja não percebeu nada e continua gravando. Restaurar o backup por cima do banco jogaria fora esses pedidos."],
      comandos: [{ onde: "banco", texto: "psql -c \"SELECT count(*), min(id), max(id) FROM pedidos\"; grep DELETE /backup/log/banco.log" }],
      pensar: "A transação já foi confirmada. Uma réplica teria ajudado? E uma réplica com atraso proposital de uma hora?",
    },
    {
      titulo: "Voltar no tempo, ao lado",
      objetivo: "Na máquina recuperacao, suba uma cópia do banco como ele estava logo antes do DELETE. Não pode faltar nenhum pedido que existia naquele momento.",
      pistas: [
        "O backup completo em /backup/base é antigo. O WAL em /backup/wal traz tudo o que veio depois dele.",
        "restaurar recebe o instante em que deve parar, com fuso. Leia /cenario/restaurar.sh: são só quatro ajustes do PostgreSQL.",
        "Se a recuperação acabar antes do instante pedido, o trecho de WAL que o contém ainda não foi arquivado. Espere alguns segundos ou force a troca com pg_switch_wal.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"SELECT pg_switch_wal()\"" },
        { onde: "recuperacao", texto: "quando=$(grep 'DELETE FROM pedidos' /backup/log/banco.log | tail -n1 | cut -d' ' -f1-3); echo $quando" },
        { onde: "recuperacao", texto: "restaurar \"$quando\"" },
      ],
      pensar: "Seu time já cronometrou uma recuperação destas com o banco de produção? O tempo vem do tamanho do backup ou da quantidade de WAL?",
    },
    {
      titulo: "Devolver sem perder os novos",
      objetivo: "Leve os pedidos apagados da recuperação para a produção, com a loja gravando o tempo todo.",
      pistas: ["Trocar o endereço da loja para a máquina recuperada perderia os pedidos feitos depois do erro.", "COPY liga os dois bancos por um cano. Uma tabela temporária no destino permite inserir só o que falta.", "Os cancelados eram para sumir mesmo."],
      comandos: [{ onde: "recuperacao", texto: "psql -c \"COPY (SELECT * FROM pedidos WHERE situacao <> 'cancelado') TO STDOUT\" | psql -h banco -c \"CREATE TEMP TABLE volta (LIKE pedidos)\" -c \"COPY volta FROM STDIN\" -c \"INSERT INTO pedidos SELECT * FROM volta ON CONFLICT DO NOTHING\"" }],
      pensar: "Aqui ninguém alterou as linhas depois do erro. Se a loja tivesse recriado um pedido com o mesmo número, qual das versões valeria, e quem decide?",
    },
    {
      titulo: "Tornar o erro impossível",
      objetivo: "Faça o banco impedir que o papel limpeza apague um pedido que não esteja cancelado, mesmo sem WHERE. A limpeza certa e a loja precisam continuar funcionando.",
      pistas: [
        "Revogar o DELETE impediria também a limpeza certa.",
        "A segurança por linha (RLS) acrescenta uma condição que o comando não consegue esquecer. Ao ligá-la, todo papel sem política deixa de ver a tabela, inclusive o da loja.",
        "Depois de conferir, use Rodar a limpeza de novo e veja quantas linhas ela apaga.",
      ],
      comandos: [{ onde: "banco", texto: "psql -1 -c \"CREATE POLICY loja ON pedidos TO loja USING (true) WITH CHECK (true)\" -c \"CREATE POLICY limpeza ON pedidos TO limpeza USING (situacao = 'cancelado')\" -c \"ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY\"" }],
      pensar: "Que outros comandos do seu sistema só são seguros porque alguém lembra de escrever o WHERE?",
    },
  ],
};
