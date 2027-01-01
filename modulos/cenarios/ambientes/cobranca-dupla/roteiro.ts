import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "cobranca-dupla",
  nome: "Cobrou duas vezes",
  resumo: "Um trabalhador tira pedidos da fila, cobra no banco e confirma. Quando ele cai no meio, o cliente paga em dobro. Faça cada pedido ser cobrado uma única vez, mesmo com quedas, e acerte as contas de quem já pagou a mais.",
  aula: "arquitetura-3",
  minutos: 25,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "trabalhador", nome: "trabalhador", papel: "pega até 10 pedidos, cobra um a um e confirma o lote" },
    { id: "loja", nome: "loja", papel: "cria 3 pedidos por segundo; a fila reentrega em 8 segundos o que ninguém confirma" },
  ],
  acoes: [
    { id: "cair", nome: "Derrubar no pior momento", servico: "trabalhador", quando: "ligada", comando: ["exec", "-T", "trabalhador", "touch", "/estado/cair"] },
    { id: "religar", nome: "Religar", servico: "trabalhador", quando: "desligada", comando: ["start", "trabalhador"] },
  ],
  etapas: [
    {
      titulo: "Ver a cobrança em dobro",
      objetivo: "Derrube o trabalhador no pior momento, religue-o e espere a fila entregar de novo o que ele não confirmou. Ache no extrato os pedidos cobrados duas vezes.",
      pistas: ["A queda acontece no meio de um lote: metade já foi cobrada, e nada foi confirmado. Ela pode levar alguns segundos.", "extrato mostra cada cobrança: número, pedido e situação. O banco é de outra empresa, e você só fala com ele por esses comandos."],
      comandos: [{ onde: "trabalhador", texto: "extrato | awk '{print $2}' | sort -n | uniq -d" }],
      pensar: "A fila promete entregar pelo menos uma vez. Por que nenhuma fila consegue prometer que a cobrança acontece exatamente uma vez?",
    },
    {
      titulo: "Sobreviver à próxima queda",
      objetivo: "Ajuste o trabalhador, espere 10 segundos e derrube-o de novo. Entre os pedidos feitos depois do ajuste, nenhum pode ser cobrado em dobro nem ficar sem cobrança.",
      pistas: [
        "Confirmar antes de cobrar acaba com a cobrança dupla. Experimente e veja o que aparece no lugar.",
        "Com uma chave de idempotência, o banco reconhece a repetição e devolve a cobrança original. Mas ele só a reconhece se a chave for a mesma.",
      ],
      comandos: [{ onde: "trabalhador", texto: "ajustar" }, { onde: "trabalhador", texto: "ajustar chave pedido" }],
      pensar: "O banco guarda as chaves para sempre neste cenário. Se ele as guardasse por 24 horas, que falha sua traria a cobrança dupla de volta?",
    },
    {
      titulo: "Acertar as contas",
      objetivo: "Desfaça as cobranças repetidas do passado, sem estornar ninguém por inteiro. Ao final, cada pedido deve ter exatamente uma cobrança valendo.",
      pistas: ["Estorne todas as cobranças de um pedido menos a primeira.", "Se você testou confirmar antes de cobrar, há pedidos sem cobrança nenhuma. Use cobrar com o número deles.", "O awk consegue mostrar só as linhas em que o pedido já apareceu."],
      comandos: [{ onde: "trabalhador", texto: "estornar $(extrato | awk '$3 == \"cobrada\" && visto[$2]++ {print $1}')" }],
      pensar: "Quem descobre esse erro primeiro na sua empresa: um alerta, a conciliação do financeiro ou o cliente? Que consulta diária o pegaria?",
    },
  ],
};
