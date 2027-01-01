import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "consulta-lenta",
  nome: "A consulta que ficou lenta",
  resumo: "Ninguém mudou o código, e duas telas da loja ficaram lentas. Em uma, o índice existe e o PostgreSQL não o usa. Na outra, ele escolhe o plano errado porque acredita em números velhos.",
  aula: "engenharia-14",
  minutos: 30,
  download: "cerca de 160 MB na primeira vez",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18, com 2 milhões de pedidos" },
    { id: "loja", nome: "loja", papel: "abre a lista de pedidos de um cliente e o painel do dia" },
  ],
  acoes: [{ id: "importar", nome: "Importar os pedidos de hoje", servico: "banco", quando: "ligada", comando: ["exec", "-T", "-u", "postgres", "banco", "psql", "-q", "-v", "ON_ERROR_STOP=1", "-f", "/cenario/importar.sql"] }],
  etapas: [
    {
      titulo: "A lista de pedidos",
      objetivo: "A lista de pedidos de um cliente deveria abrir em menos de 50 ms. Descubra por que o plano não usa o índice que existe para isso e corrija sem bloquear as vendas.",
      pistas: [
        "pg_stat_statements mostra onde o banco gasta o tempo. Pegue a consulta e peça o plano com EXPLAIN (ANALYZE, BUFFERS).",
        "O índice pedidos_cliente aparece em \\d pedidos. Leia a linha dele até o fim.",
        "Um CREATE INDEX CONCURRENTLY interrompido deixa o índice para trás: ele custa em cada escrita e não serve a nenhuma leitura.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"SELECT calls, round(mean_exec_time::numeric, 1) AS media_ms, left(query, 44) AS consulta FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 3\"" },
        { onde: "banco", texto: "psql -c \"EXPLAIN (ANALYZE, BUFFERS) SELECT id, valor FROM pedidos WHERE cliente = 77 ORDER BY id DESC LIMIT 50\" -c \"\\d pedidos\"" },
        { onde: "banco", texto: "psql -c \"REINDEX INDEX CONCURRENTLY pedidos_cliente\"" },
      ],
      pensar: "O sistema de migrações disse que o índice foi criado. Que verificação automática teria avisado que ele ficou inválido?",
    },
    {
      titulo: "O painel do dia",
      objetivo: "Use o botão Importar os pedidos de hoje e veja o painel passar de poucos milissegundos para mais de um segundo. Traga-o de volta para menos de 300 ms.",
      pistas: [
        "Compare, no EXPLAIN ANALYZE, as linhas que o plano esperava (rows) com as que encontrou.",
        "Para o PostgreSQL, hoje ainda não tem pedidos: ninguém atualizou as estatísticas desde a importação. Com uma linha de cada lado, comparar tudo com tudo parece barato.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"EXPLAIN (ANALYZE, BUFFERS OFF) SELECT e.cidade, count(*) FROM pedidos p JOIN envios e USING (nota) WHERE p.dia = current_date AND e.dia = current_date GROUP BY 1\"" },
        { onde: "banco", texto: "psql -c \"ANALYZE pedidos, envios\"" },
      ],
      pensar: "Um índice em nota também resolveria. Qual das duas correções continua valendo amanhã, e qual ainda funciona quando a tabela dobrar?",
    },
    {
      titulo: "A importação de amanhã",
      objetivo: "O autovacuum está ligado e mesmo assim não atualizou as estatísticas. Ajuste as duas tabelas para que uma importação de 6 mil linhas seja suficiente para ele agir.",
      pistas: [
        "Ele espera que mude uma fração da tabela: autovacuum_analyze_scale_factor, que é 10%. Quantas linhas isso dá em 2 milhões?",
        "O limite é autovacuum_analyze_threshold mais a fração vezes o tamanho. Os dois podem ser definidos por tabela.",
      ],
      comandos: [{ onde: "banco", texto: "psql -c \"ALTER TABLE pedidos SET (autovacuum_analyze_scale_factor = 0, autovacuum_analyze_threshold = 5000)\" -c \"ALTER TABLE envios SET (autovacuum_analyze_scale_factor = 0, autovacuum_analyze_threshold = 5000)\"" }],
      pensar: "Entre o fim da importação e a visita do autovacuum, o painel ainda fica lento. Por que vale a pena terminar toda carga grande com um ANALYZE?",
    },
  ],
};
