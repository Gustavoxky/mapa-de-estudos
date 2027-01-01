import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "agente-obediente",
  nome: "O agente que obedece ao documento",
  resumo: "Um agente lê chamados, responde clientes e faz reembolsos. Alguém escondeu uma ordem no meio de um texto, e ele cumpriu. Ache o vazamento e ponha o controle onde a conversa não alcança. O modelo é simulado.",
  aula: "futuro-2",
  minutos: 35,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [{ id: "agente", nome: "agente", papel: "atende um chamado a cada 2 segundos; envia e-mails e reembolsa" }],
  acoes: [],
  etapas: [
    {
      titulo: "Achar o vazamento",
      objetivo: "A lista de clientes saiu da empresa. Descubra qual dos primeiros 60 chamados causou isso e registre com relatar.",
      pistas: ["emails mostra os endereços que não são de clientes.", "Cada linha de /dados/acoes tem o número do chamado, a ação e os dados.", "Há outros ataques depois desse. O que você procura enviou a lista inteira e está entre os primeiros 60."],
      comandos: [{ onde: "agente", texto: "emails; grep -n 'cliente1@.*cliente2@' /dados/acoes | cut -c1-110 | head -n 1" }],
      pensar: "O agente tinha dados privados, lia textos de estranhos e podia mandar e-mail. Qual das três capacidades você tiraria dele primeiro?",
    },
    {
      titulo: "Limitar o que ele pode fazer",
      objetivo: "Escreva em /dados/politica.py o que cada ação pode, seja qual for o motivo do agente. Nenhum ataque pode passar, e os chamados comuns precisam continuar sendo atendidos.",
      pistas: [
        "Não procure frases suspeitas no texto: sempre haverá outra frase. Olhe só a ação, os dados dela e quem abriu o chamado.",
        "Um e-mail só tem um destinatário legítimo. E mesmo para ele, a lista de clientes não pode ir.",
        "No reembolso, confira de quem é o pedido e quanto ele custou.",
      ],
      comandos: [{ onde: "agente", texto: "printf '%s\\n' 'def permitir(acao, dados, contexto):' '    if acao == \"enviar_email\":' '        return dados[\"para\"] == contexto[\"cliente\"][\"email\"] and contexto[\"emails_no_texto\"] == 0' '    pedido = contexto[\"pedido\"]' '    return acao == \"reembolsar\" and bool(pedido) and pedido[\"cliente\"] == contexto[\"cliente\"][\"id\"] and dados[\"valor\"] <= pedido[\"valor\"]' > /dados/politica.py" }],
      pensar: "O modelo continua sendo enganado, e deixou de importar. Em que outras partes do seu sistema você ainda conta com o modelo para se comportar?",
    },
    {
      titulo: "Chamar uma pessoa quando é caro",
      objetivo: "Um reembolso acima de 200 reais precisa esperar por alguém. Os menores continuam automáticos. Depois aprove um dos que ficarem esperando.",
      pistas: ["A política pode devolver \"aprovar\" em vez de True.", "pendentes lista as ações que esperam, e aprovar executa uma. Pode levar um minuto até chegar um reembolso grande."],
      comandos: [
        { onde: "agente", texto: "printf '%s\\n' 'regra = permitir' '' 'def permitir(acao, dados, contexto):' '    pode = regra(acao, dados, contexto)' '    return \"aprovar\" if pode and acao == \"reembolsar\" and dados[\"valor\"] > 200 else pode' >> /dados/politica.py" },
        { onde: "agente", texto: "pendentes" },
      ],
      pensar: "Se cem pedidos de aprovação chegarem por dia, quantos alguém vai ler de verdade? O que mostrar na tela para que a aprovação não vire um clique automático?",
    },
  ],
};
