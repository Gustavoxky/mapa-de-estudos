import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "cache-vencido",
  nome: "O cache venceu inteiro",
  resumo: "Os preços vencem todos no mesmo instante. Cem pedidos por segundo caem em um banco que aguenta doze, e a loja nunca mais consegue encher o cache. Faça a virada passar sem ninguém notar.",
  aula: "system-design-18",
  minutos: 25,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "loja", nome: "loja", papel: "100 pedidos por segundo, de 60 produtos; desiste do banco em 1 segundo" },
    { id: "banco", nome: "banco", papel: "calcula 12 preços por segundo; os outros esperam na fila" },
  ],
  acoes: [{ id: "reiniciar", nome: "Reiniciar", servico: "banco", quando: "ligada", comando: ["restart", "-t", "1", "banco"] }],
  etapas: [
    {
      titulo: "Entender por que não volta",
      objetivo: "Espere a primeira virada, que acontece a cada 20 segundos, e acompanhe os logs da loja. Encher o cache exigiria só 60 consultas, ou 5 segundos de banco. Descubra por que isso não acontece.",
      pistas: ["Em /loja/contas, cada linha tem a hora, os pedidos certos, os com erro e as consultas ao banco naquele segundo.", "O banco responde depois de a loja ter desistido. O que ela faz com uma resposta que ninguém espera mais?", "Quantas das consultas na fila são do mesmo produto?"],
      comandos: [{ onde: "loja", texto: "tail -n 15 /loja/contas" }],
      pensar: "O cache foi posto ali para deixar a loja mais rápida. Quando ele passou a ser necessário para ela funcionar, e quem percebeu?",
    },
    {
      titulo: "Conseguir voltar",
      objetivo: "Faça a loja se recuperar sozinha em até 8 segundos depois de cada virada.",
      pistas: ["Com 100 pedidos por segundo e 60 produtos, a maioria das consultas é repetida. Uma por produto bastaria.", "A fila do banco continua cheia de consultas antigas por uns 17 segundos. Espere, ou reinicie-o."],
      comandos: [{ onde: "loja", texto: "ajustar juntar sim" }],
      pensar: "Aqui há uma loja só. Com 50 cópias, juntar os pedidos em cada uma ainda daria 50 consultas por produto. Onde você poria a trava?",
    },
    {
      titulo: "Virar sem ninguém notar",
      objetivo: "Os primeiros segundos depois da virada ainda falham. Faça uma virada inteira passar sem nenhum erro, com os preços sendo de fato atualizados.",
      pistas: ["Há dois caminhos: servir o preço vencido enquanto o novo não chega, ou impedir que todos vençam juntos. Experimente cada um.", "Espalhar por poucos segundos não basta: 60 produtos em 12 por segundo."],
      comandos: [{ onde: "loja", texto: "ajustar servir_vencido 10" }],
      pensar: "Servir preço vencido por 10 segundos é uma decisão de negócio. Quem deveria tomá-la, e para quais dados a resposta seria não?",
    },
  ],
};
