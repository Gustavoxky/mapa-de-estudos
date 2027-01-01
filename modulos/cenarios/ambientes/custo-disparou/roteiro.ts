import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "custo-disparou",
  nome: "A conta que disparou",
  resumo: "O número de usuários é o mesmo, e a conta do modelo multiplicou. Descubra quem gasta, pare de pagar várias vezes pelo mesmo texto e ponha um limite que não atrapalhe ninguém. O modelo e os preços são simulados.",
  aula: "ia-16",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [{ id: "assistente", nome: "assistente", papel: "conversas e um agente em vários passos; 10 chamadas por segundo" }],
  acoes: [],
  etapas: [
    {
      titulo: "Achar quem gasta",
      objetivo: "Em /dados/uso.csv está cada chamada dos últimos 7 dias. Descubra qual cliente mais custou e registre com relatar.",
      pistas: ["Quem mais chama não é quem mais custa.", "Os preços, em dólares por milhão de tokens: 3 na entrada, 0,30 na entrada guardada e 15 na saída. tokens_entrada inclui os guardados.", "Depois de achar o cliente, olhe as tarefas dele: a coluna passo conta a história."],
      comandos: [
        { onde: "assistente", texto: "awk -F, 'NR > 1 {c[$2] += (($6 - $7) * 3 + $7 * 0.3 + $8 * 15) / 1e6; n[$2]++} END {for (k in c) printf \"%s  US$ %6.2f  %5d chamadas\\n\", k, c[k], n[k]}' /dados/uso.csv | sort -t'$' -k2 -rn | head -n 5" },
      ],
      pensar: "Cada passo do agente reenvia todos os anteriores. Se uma tarefa de 10 passos custa 1, quanto custa uma de 100?",
    },
    {
      titulo: "Parar de pagar pelo mesmo texto",
      objetivo: "O provedor cobra um décimo pela parte do começo que já viu, e quase nada está sendo aproveitado. Mude /dados/montar.py para aproveitar pelo menos 70% da entrada, sem tirar nenhuma informação.",
      pistas: ["Só vale o começo idêntico: a primeira diferença encerra o aproveitamento.", "O que muda a cada chamada, e onde está?", "Os logs mostram o aproveitamento a cada 10 segundos."],
      comandos: [{ onde: "assistente", texto: "sed -i 's/return .*/return [instrucoes, *historico, f\"Agora são {agora}.\", pergunta]/' /dados/montar.py" }],
      pensar: "Alguém pôs a hora no começo há meses, e nenhum teste reclamou. Que teste reclamaria?",
    },
    {
      titulo: "Pôr um limite",
      objetivo: "A ferramenta de um cliente devolve sempre o mesmo erro, e o agente insiste mais de cem vezes. Escreva em /dados/limite.py quando parar. As tarefas comuns têm até 15 passos e quase nunca repetem uma ação; nenhum cliente honesto passa de 5 dólares por dia.",
      pistas: ["Um limite só não cobre tudo: pense no passo, na repetição e no gasto do dia.", "Repetir a mesma ação com os mesmos dados uma ou duas vezes é normal. Dez, não."],
      comandos: [{ onde: "assistente", texto: "sed -i 's/return True/return gasto_hoje < 5 and passo < 20 and repetidas < 5/' /dados/limite.py" }],
      pensar: "Quando o limite corta uma tarefa, o que a pessoa vê? E quem é avisado de que um cliente bate no limite todos os dias?",
    },
  ],
};
