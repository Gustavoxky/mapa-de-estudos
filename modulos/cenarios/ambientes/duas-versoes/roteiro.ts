import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "duas-versoes",
  nome: "Duas versões no ar",
  resumo: "A versão nova guarda o total em centavos. Durante a publicação, uma cópia nova e uma antiga dividem o mesmo banco, e nenhuma entende os pedidos da outra. Volte atrás de verdade e depois publique sem um único erro.",
  aula: "arquitetura-10",
  minutos: 35,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "loja1", nome: "loja1", papel: "grava e lê 5 pedidos por segundo; código em /dados/versoes" },
    { id: "loja2", nome: "loja2", papel: "a outra cópia, com o mesmo banco" },
  ],
  acoes: [{ id: "publicar", nome: "Publicar a v2", servico: "loja2", quando: "ligada", comando: ["exec", "-T", "loja2", "python3", "/cenario/comandos.py", "publicar", "loja2", "v2"] }],
  etapas: [
    {
      titulo: "Voltar atrás de verdade",
      objetivo: "Use o botão Publicar a v2, que troca só a loja2, e veja as duas cópias falharem. Depois volte ao estado anterior, sem nenhum erro de leitura.",
      pistas: ["publicar loja2 v1 desfaz o código. O que ele não desfaz?", "formatos conta os pedidos por formato. banco executa SQL no banco, que é um SQLite.", "Poucos pedidos ruins no meio de muitos dão erros raros, fáceis de confundir com sucesso."],
      comandos: [
        { onde: "loja2", texto: "publicar loja2 v1; formatos" },
        { onde: "loja2", texto: "banco \"UPDATE pedidos SET dados = json_object('total', (dados->>'total_centavos') / 100.0) WHERE dados->>'total_centavos' IS NOT NULL\"" },
      ],
      pensar: "O plano de volta da sua última publicação dizia o que fazer com os dados gravados pela versão nova?",
    },
    {
      titulo: "Publicar em dois passos",
      objetivo: "Chegue às duas cópias gravando em centavos sem nenhum erro no caminho. Você vai precisar de pelo menos uma versão intermediária, que você escreve em /dados/versoes.",
      pistas: [
        "As cópias nunca trocam no mesmo instante. Toda versão no ar precisa ler o que qualquer outra no ar grava.",
        "Primeiro ensine todo mundo a ler os dois formatos, ainda gravando o antigo. Só depois comece a gravar o novo.",
        "Se algo falhar, volte as duas cópias para uma versão que grava o formato antigo, converta os pedidos e espere uns 10 segundos antes de repetir.",
      ],
      comandos: [
        { onde: "loja1", texto: "cd /dados/versoes; sed 's/return pedido\\[\"total\"\\]/return pedido[\"total\"] if \"total\" in pedido else pedido[\"total_centavos\"] \\/ 100/' v1.py > v1b.py; publicar loja1 v1b; publicar loja2 v1b" },
        { onde: "loja1", texto: "cd /dados/versoes; sed 's/\\/ 100$/\\/ 100 if \"total_centavos\" in pedido else pedido[\"total\"]/' v2.py > v2b.py; publicar loja1 v2b; publicar loja2 v2b" },
      ],
      pensar: "Até quando você ainda consegue voltar para a v1b? E para a v1? Quem do time saberia responder isso no meio da publicação?",
    },
    {
      titulo: "Terminar a mudança",
      objetivo: "Falta o que quase sempre fica para depois. Converta os pedidos antigos e deixe as duas cópias em uma versão que só conhece centavos, de novo sem erros.",
      pistas: ["A ordem importa outra vez: o que acontece se o código antigo sair antes dos dados antigos?", "A v2 original já é a versão final.", "Se houver erro, volte para a versão que lê os dois formatos, acerte os dados, espere e publique de novo."],
      comandos: [
        { onde: "loja1", texto: "banco \"UPDATE pedidos SET dados = json_object('total_centavos', CAST(round((dados->>'total') * 100) AS INTEGER)) WHERE dados->>'total' IS NOT NULL\"; formatos" },
        { onde: "loja1", texto: "publicar loja1 v2; publicar loja2 v2" },
      ],
      pensar: "Foram quatro publicações para mudar um campo. Em que mudanças esse cuidado vale a pena, e quando uma parada combinada de cinco minutos é a decisão melhor?",
    },
  ],
};
