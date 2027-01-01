import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "credencial-vazada",
  nome: "A credencial vazou",
  resumo: "A senha do banco foi parar em um repositório, e alguém a encontrou antes de você. Ache quem está lendo os clientes, tire-o do banco com a loja no ar e feche tudo o que ele deixou aberto.",
  aula: "pentest-24",
  minutos: 35,
  download: "cerca de 160 MB na primeira vez",
  usuario: "postgres",
  servicos: [
    { id: "banco", nome: "banco", papel: "PostgreSQL 18, com clientes e pedidos" },
    { id: "loja", nome: "loja", papel: "grava pedidos; lê a senha de /loja/senha" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Conter",
      objetivo: "Alguém usa o papel da loja sem ser a loja. Descubra de que endereço ele vem e corte o acesso desse endereço, sem parar a loja.",
      pistas: [
        "O nome da aplicação é escolhido por quem conecta, então não prova nada. O endereço é mais difícil de falsificar.",
        "A loja abre e fecha conexões curtas. Uma sessão dela que dura minutos é estranha.",
        "No pg_hba.conf vale a primeira linha que combina. Uma regra nova não derruba quem já entrou: encerre a sessão também.",
      ],
      comandos: [
        { onde: "banco", texto: "getent hosts loja; psql -c \"SELECT pid, usename, client_addr, now() - backend_start AS aberta FROM pg_stat_activity WHERE client_addr IS NOT NULL\"" },
        { onde: "banco", texto: "estranho=$(psql -Atc \"SELECT DISTINCT host(client_addr) FROM pg_stat_activity WHERE now() - backend_start > '3s' AND client_addr IS NOT NULL\")" },
        { onde: "banco", texto: "sed -i \"1i host all all $estranho/32 reject\" $PGDATA/pg_hba.conf && psql -c \"SELECT pg_reload_conf()\" -c \"SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE client_addr = '$estranho'\"" },
      ],
      pensar: "Bloquear o endereço ganha tempo, não resolve. Quanto tempo você acha que ganhou? Antes de encerrar a sessão, o que valeria guardar como evidência?",
    },
    {
      titulo: "Trocar a credencial",
      objetivo: "Faça a senha vazada deixar de valer e garanta que ninguém continue em uma sessão aberta com ela. A loja precisa voltar a gravar.",
      pistas: [
        "Veja as sessões de novo: o bloqueio durou pouco.",
        "Trocar a senha só afeta conexões novas. Uma sessão aberta continua valendo até alguém encerrá-la.",
        "A loja lê /loja/senha a cada conexão. Entre um passo e outro ela falha, e isso se vê nos logs.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"ALTER ROLE loja PASSWORD 'troque-esta-por-uma-sorteada'\"" },
        { onde: "loja", texto: "echo 'troque-esta-por-uma-sorteada' > /loja/senha" },
        { onde: "banco", texto: "psql -c \"SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'loja'\"" },
      ],
      pensar: "A loja parou por alguns segundos entre os dois passos. Como você faria essa troca sem nenhuma falha, usando dois papéis?",
    },
    {
      titulo: "Fechar a porta dos fundos",
      objetivo: "Ele ainda consegue entrar. Descubra como, remova o acesso e garanta que não volte sozinho.",
      pistas: [
        "Liste os papéis com \\du. Algum tem poder demais e ninguém lembra de ter criado?",
        "Se o papel reaparece depois de removido, alguma coisa o recria. O que executa a cada pedido?",
        "Uma função SECURITY DEFINER roda com o poder do dono dela, não de quem a chama.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"\\du\" -c \"SELECT tgname, tgrelid::regclass AS tabela, tgfoid::regproc AS funcao FROM pg_trigger WHERE NOT tgisinternal\" -c \"SELECT proname, prosecdef, pg_get_userbyid(proowner) AS dono FROM pg_proc WHERE pronamespace = 'public'::regnamespace\"" },
        { onde: "banco", texto: "psql -c \"SELECT prosrc FROM pg_proc WHERE proname = 'auditar_pedido'\"" },
        { onde: "banco", texto: "psql -c \"DROP FUNCTION auditar_pedido() CASCADE\" -c \"SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'manutencao'\" -c \"DROP ROLE manutencao\"" },
      ],
      pensar: "Ele foi superusuário: podia ler arquivos e executar comandos na máquina. Em um caso real, você confiaria neste banco depois da limpeza ou o reconstruiria de um backup? De qual?",
    },
    {
      titulo: "Reduzir o próximo estrago",
      objetivo: "Deixe o papel da loja só com o que ela usa: achar um cliente pelo id e gravar pedidos. Se a senha vazar de novo, nome e e-mail não podem sair com ela.",
      pistas: [
        "Um superusuário ignora permissões. Ao deixar de ser, ele perde tudo de uma vez: conceda o necessário antes.",
        "GRANT SELECT aceita uma lista de colunas.",
      ],
      comandos: [
        { onde: "banco", texto: "psql -c \"GRANT SELECT (id) ON clientes TO loja\" -c \"GRANT INSERT ON pedidos TO loja\" -c \"ALTER ROLE loja NOSUPERUSER\"" },
        { onde: "banco", texto: "grep -c \"user=manutencao\" $PGDATA/log/conexoes.log" },
      ],
      pensar: "Quem precisa ser avisado, e em que prazo, quando dados pessoais saem assim? O que nos registros provaria quais clientes foram lidos?",
    },
  ],
};
