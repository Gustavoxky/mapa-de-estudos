import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "migracao-travada",
  nome: "A migração que parou tudo",
  resumo: "Um ALTER TABLE que levaria um milissegundo derruba a loja inteira. Descubra quem trava quem, devolva o serviço e faça a mesma mudança com a loja no ar.",
  aula: "arquitetura-10",
  minutos: 35,
  download: "cerca de 160 MB na primeira vez",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18, com 2,5 milhões de pedidos" },
    { id: "loja", nome: "loja", papel: "grava e atualiza pedidos; desiste em 2 segundos" },
    { id: "relatorio", nome: "relatorio", papel: "lê a tabela e esquece a transação aberta" },
    { id: "deploy", nome: "deploy", papel: "de onde você roda as migrações" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Rodar a migração",
      objetivo: "A loja vai trocar reais por centavos. Na máquina deploy, acrescente a coluna valor_centavos à tabela pedidos, deixe o comando esperando e veja nos logs o que acontece com a loja.",
      pistas: ["Acrescentar uma coluna sem valor padrão não reescreve a tabela. A demora não vem daí.", "Deixe o comando parado no terminal: investigue pelo terminal de outra máquina."],
      comandos: [{ onde: "deploy", texto: "psql -c \"ALTER TABLE pedidos ADD COLUMN valor_centavos bigint\"" }],
      pensar: "O relatório só lê, e a loja convivia bem com ele. Por que ela para quando a migração entra na fila, se a migração nem começou?",
    },
    {
      titulo: "Devolver a loja",
      objetivo: "Descubra a cadeia de bloqueio e faça a loja voltar a atender o mais rápido possível.",
      pistas: ["pg_blocking_pids diz por quem cada sessão espera. Siga a cadeia até o começo.", "Há dois alvos possíveis: a migração ou o relatório. Num incidente, qual deles você tem certeza de que pode interromper?"],
      comandos: [
        { onde: "banco", texto: "psql -c \"SELECT pid, application_name AS quem, state, pg_blocking_pids(pid) AS espera, left(query, 18) AS consulta FROM pg_stat_activity WHERE datname = 'loja' ORDER BY xact_start\"" },
        { onde: "banco", texto: "psql -c \"SELECT pg_cancel_backend(pid) FROM pg_stat_activity WHERE application_name = 'deploy'\"" },
      ],
      pensar: "Encerrar o relatório também destravaria a fila, e a migração terminaria. Em que situação essa seria a escolha errada?",
    },
    {
      titulo: "Criar a coluna sem parar",
      objetivo: "Crie a coluna de novo, agora sem que a loja pare se a trava demorar.",
      pistas: [
        "Com lock_timeout menor que o limite da loja, a migração desiste antes de ela sentir. Depois, basta insistir.",
        "Enquanto o relatório mantiver a transação aberta, nenhuma tentativa vai conseguir. Encerrar a sessão dele resolve por cinco segundos.",
        "A correção duradoura é do papel relatorio: idle_in_transaction_session_timeout. Vale para as próximas sessões.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"ALTER ROLE relatorio SET idle_in_transaction_session_timeout = '2s'\" -c \"SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE application_name = 'relatorio'\"" },
        { onde: "deploy", texto: "until psql -c \"SET lock_timeout = '1s'\" -c \"ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS valor_centavos bigint\"; do sleep 1; done" },
      ],
      pensar: "Cada tentativa com lock_timeout de 1 segundo ainda segura a fila por até 1 segundo. Como você escolheria esse valor em um sistema com limite de 300 ms?",
    },
    {
      titulo: "Preencher e exigir",
      objetivo: "Deixe valor_centavos igual a valor × 100 em todas as linhas, antigas e novas, e torne a coluna obrigatória. A loja não pode parar, e o código dela ainda não conhece a coluna.",
      pistas: [
        "Comece pelas linhas novas: um gatilho as preenche enquanto a loja não muda. Só depois cuide das antigas.",
        "Um UPDATE na tabela toda segura cada linha alterada até o fim. Experimente e veja a loja. Em lotes, com um COMMIT por lote, cada trava dura pouco.",
        "No PostgreSQL 18, NOT NULL aceita NOT VALID: vale para as linhas novas na hora, e o VALIDATE lê as antigas sem impedir escritas.",
        "Depois do preenchimento, o autovacuum trabalha na tabela e segura uma trava. O PostgreSQL só o cancela quando alguém espera por deadlock_timeout, aqui 1 s: com um lock_timeout igual ou menor, a sua alteração desiste antes.",
      ],
      comandos: [
        { onde: "deploy", texto: "psql <<'SQL'\nCREATE FUNCTION centavos() RETURNS trigger LANGUAGE plpgsql AS\n  'BEGIN NEW.valor_centavos := NEW.valor * 100; RETURN NEW; END';\nCREATE TRIGGER centavos BEFORE INSERT OR UPDATE ON pedidos\n  FOR EACH ROW EXECUTE FUNCTION centavos();\nSQL" },
        { onde: "deploy", texto: "psql <<'SQL'\nDO $$\nDECLARE de bigint := 0; ate bigint := (SELECT max(id) FROM pedidos);\nBEGIN\n  WHILE de <= ate LOOP\n    UPDATE pedidos SET valor_centavos = valor * 100\n      WHERE id > de AND id <= de + 10000 AND valor_centavos IS NULL;\n    COMMIT;\n    de := de + 10000;\n  END LOOP;\nEND $$;\nSQL" },
        { onde: "deploy", texto: "for n in 1 2 3 4 5 6; do psql -c \"SET lock_timeout = '1500ms'\" -c \"ALTER TABLE pedidos ADD CONSTRAINT centavos_obrigatorio NOT NULL valor_centavos NOT VALID\" && break; sleep 1; done" },
        { onde: "deploy", texto: "psql -c \"ALTER TABLE pedidos VALIDATE CONSTRAINT centavos_obrigatorio\"" },
      ],
      pensar: "O PostgreSQL 18 também tem colunas geradas virtuais, que dispensariam o gatilho e o preenchimento. Por que elas não bastam se o plano é abandonar a coluna valor?",
    },
  ],
};
