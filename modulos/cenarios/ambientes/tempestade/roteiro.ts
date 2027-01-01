import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "tempestade",
  nome: "A tempestade de tentativas",
  resumo: "O pagamento fica lento por 8 segundos e volta ao normal, mas a loja não. Entenda a falha que se sustenta sozinha, saia dela e faça o sistema resistir à próxima.",
  aula: "staff-5",
  minutos: 25,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "loja", nome: "loja", papel: "12 pedidos por segundo; desiste em 1 segundo e tenta mais 4 vezes" },
    { id: "pagamento", nome: "pagamento", papel: "atende 20 pedidos por segundo, com fila sem limite" },
  ],
  acoes: [
    { id: "engasgar", nome: "Engasgar", servico: "pagamento", quando: "ligada", comando: ["exec", "-T", "pagamento", "bash", "/cenario/engasgar.sh"] },
    { id: "reiniciar", nome: "Reiniciar", servico: "pagamento", quando: "ligada", comando: ["restart", "-t", "1", "pagamento"] },
  ],
  etapas: [
    {
      titulo: "Provocar a falha que não passa",
      objetivo: "Há folga: 12 pedidos por segundo para uma capacidade de 20. Use o botão Engasgar e acompanhe os logs das duas máquinas até bem depois de o engasgo acabar.",
      pistas: ["Compare as chamadas que a loja faz antes e depois do engasgo.", "O pagamento continua atendendo 20 por segundo. Para quem vão as respostas dele?"],
      comandos: [{ onde: "loja", texto: "tail -f /estado/medidas   # hora, pedidos, certos, chamadas" }],
      pensar: "O gatilho sumiu, e a falha ficou. Que ciclo a mantém viva? Um gráfico de CPU do pagamento mostraria algum problema?",
    },
    {
      titulo: "Recuperar",
      objetivo: "Faça a loja voltar a vender, com pelo menos 95% dos pedidos dando certo.",
      pistas: ["A fila guarda chamadas de clientes que já desistiram. Enquanto ela não esvaziar, toda resposta chega tarde.", "Para quebrar o ciclo, reduza a carga ou jogue a fila fora."],
      comandos: [{ onde: "loja", texto: "ajustar" }, { onde: "loja", texto: "ajustar tentativas 0" }],
      pensar: "Reiniciar o pagamento resolve na hora. Por que isso é perigoso como procedimento padrão, com várias instâncias e cache frio?",
    },
    {
      titulo: "Resistir ao mesmo engasgo",
      objetivo: "Ajuste a loja, o pagamento ou os dois, com ao menos uma nova tentativa permitida. Depois use Engasgar e não mexa em mais nada: a loja tem de se recuperar em 20 segundos.",
      pistas: [
        "Experimente só espera_ms, com 300. Espera e sorteio espalham as chamadas no tempo, mas não diminuem o total.",
        "Um orçamento limita as novas tentativas a uma fração dos pedidos: 10 quer dizer no máximo 10 a cada 100.",
        "Do outro lado, uma fila curta recusa na hora o que não vai conseguir atender a tempo. Quantos pedidos cabem em 1 segundo de espera?",
      ],
      comandos: [{ onde: "loja", texto: "ajustar tentativas 2; ajustar orcamento 10; ajustar espera_ms 200" }, { onde: "pagamento", texto: "ajustar fila_maxima 10" }],
      pensar: "Se só um dos times puder mudar o código neste trimestre, o da loja ou o do pagamento, qual mudança protege mais, e contra quem?",
    },
  ],
};
