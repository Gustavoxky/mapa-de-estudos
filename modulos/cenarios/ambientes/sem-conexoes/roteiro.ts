import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "sem-conexoes",
  nome: "Acabaram as conexões",
  resumo: "O banco está ocioso, e mesmo assim recusa a loja. Alguém abre transações e as esquece. Devolva o serviço, contenha o culpado e garanta lugar para a loja quando o próximo aparecer.",
  aula: "engenharia-19",
  minutos: 25,
  download: "cerca de 205 MB na primeira vez",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18, com 30 conexões no total" },
    { id: "loja", nome: "loja", papel: "abre uma conexão para cada pedido, duas vezes por segundo" },
  ],
  acoes: [
    { id: "painel", nome: "Estrear o painel novo", servico: "loja", quando: "ligada", comando: ["exec", "-T", "relatorio", "touch", "/estado/painel"] },
    { id: "reiniciar", nome: "Reiniciar", servico: "banco", quando: "ligada", comando: ["restart", "banco"] },
  ],
  etapas: [
    {
      titulo: "Devolver o serviço",
      objetivo: "Em uns 15 segundos a loja para de gravar. Descubra quem ocupa as conexões e em que estado elas estão, e libere lugar.",
      pistas: [
        "Você ainda consegue entrar porque o banco guarda 3 conexões para superusuários. Não use todas.",
        "Em pg_stat_activity, compare usename e state. Uma sessão idle in transaction não trabalha, mas ocupa o lugar e segura o que a transação travou.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"SELECT usename, state, count(*), max(now() - state_change) AS parada_ha FROM pg_stat_activity WHERE usename IS NOT NULL GROUP BY 1, 2 ORDER BY 3 DESC\"" },
        { onde: "banco", texto: "psql -c \"SELECT count(pg_terminate_backend(pid)) FROM pg_stat_activity WHERE usename = 'relatorio'\"" },
      ],
      pensar: "Aumentar max_connections teria resolvido por quanto tempo? O que mais uma transação esquecida por horas causa em um banco com muitas alterações?",
    },
    {
      titulo: "Conter o culpado",
      objetivo: "O conserto do relatório só sai semana que vem. Até lá, limite o papel dele a no máximo 20 conexões e faça o banco encerrar suas transações paradas há mais de um minuto. Ele precisa continuar funcionando.",
      pistas: [
        "ALTER ROLE aceita CONNECTION LIMIT e também valores próprios de configuração.",
        "O parâmetro é idle_in_transaction_session_timeout. Ele vale para sessões novas: as que já estão abertas precisam cair.",
      ],
      comandos: [{ onde: "banco", texto: "psql -c \"ALTER ROLE relatorio CONNECTION LIMIT 5\" -c \"ALTER ROLE relatorio SET idle_in_transaction_session_timeout = '10s'\" -c \"SELECT count(pg_terminate_backend(pid)) FROM pg_stat_activity WHERE usename = 'relatorio'\"" }],
      pensar: "Com o limite, parte dos relatórios falha, e alguém vai reclamar. Por que essa falha é melhor que a anterior?",
    },
    {
      titulo: "Garantir lugar para a loja",
      objetivo: "Use o botão Estrear o painel novo: outro papel, outro vazamento, e este nem abre transação. Sem mexer no papel painel, faça a loja continuar gravando com o resto do banco lotado.",
      pistas: [
        "Limitar cada papel só protege dos culpados que você já conhece. Desta vez, proteja a loja.",
        "O PostgreSQL 16 trouxe reserved_connections e o papel pg_use_reserved_connections.",
        "Esse parâmetro só muda com o banco reiniciado. Há um botão para isso.",
      ],
      comandos: [{ onde: "banco", texto: "psql -c \"ALTER SYSTEM SET reserved_connections = 5\" -c \"GRANT pg_use_reserved_connections TO loja\"" }],
      pensar: "Com um PgBouncer na frente, onde cada um destes limites passaria a morar? O que deixaria de funcionar no modo de transação?",
    },
  ],
};
