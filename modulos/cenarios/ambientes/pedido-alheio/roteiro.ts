import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "pedido-alheio",
  nome: "O pedido do vizinho",
  resumo: "A API confere quem você é, mas não se o pedido é seu. Comprove a falha como um cliente comum, corrija as duas portas que ela abre e descubra, pelos registros, quem já se aproveitou e quanto viu.",
  aula: "pentest-3",
  minutos: 35,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "cliente", nome: "cliente", papel: "o computador de um cliente comum, logado como a conta 7" },
    { id: "loja", nome: "loja", papel: "a API; regras em /loja/regras.py, registro em /loja/acessos.log" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Comprovar a falha",
      objetivo: "Como a conta 7, abra um pedido que pertence a outro cliente. Um basta para provar.",
      pistas: ["pedir faz uma requisição com a sua sessão. Comece pela sua lista, em /pedidos, e repare nos números.", "Os números são sequenciais. O que há entre dois pedidos seus?"],
      comandos: [{ onde: "cliente", texto: "pedir /pedidos" }, { onde: "cliente", texto: "pedir /pedidos/1000; pedir /pedidos/1001" }],
      pensar: "Trocar os números por identificadores aleatórios dificultaria a varredura. Por que isso não seria a correção?",
    },
    {
      titulo: "Corrigir as duas portas",
      objetivo: "Mude /loja/regras.py para que cada cliente só veja os próprios pedidos, tanto em /pedidos/<id> quanto na lista. O atendimento precisa continuar vendo os de todos.",
      pistas: ["A lista aceita ?cliente=. Experimente com o número de outra pessoa.", "A loja relê o arquivo assim que ele muda. Se as regras não carregarem, ela avisa nos logs e continua com as anteriores.", "Para quem não pode ver, a API responde 404, e não 403: assim ela nem confirma que o pedido existe."],
      comandos: [
        { onde: "cliente", texto: "pedir '/pedidos?cliente=9'" },
        { onde: "loja", texto: "sed -i 's/return True/return conta == \"atendimento\" or pedido[\"cliente\"] == conta/; s/return pedido_na_url or conta/return pedido_na_url or conta if conta == \"atendimento\" else conta/' /loja/regras.py" },
      ],
      pensar: "Cada rota nova precisa lembrar de chamar a regra. Como você faria para que esquecer fosse um erro visível, e não um vazamento silencioso?",
    },
    {
      titulo: "Medir o que vazou",
      objetivo: "Alguém já tinha percorrido os pedidos. Descubra nos registros qual conta foi, além da sua, e quantos pedidos diferentes de outros clientes ela conseguiu ver. Registre com relatar.",
      pistas: [
        "Cada linha do registro tem a hora, a conta, o caminho e o status. Em /loja/pedidos.csv estão o número, o dono e o valor de cada pedido.",
        "Muito acesso não é prova: o atendimento acessa mais do que ninguém, e tem motivo.",
        "Conte com cuidado: há repetições, respostas 404 e pedidos da própria conta no meio.",
      ],
      comandos: [
        { onde: "loja", texto: "awk '$4 == 200 {print $2}' /loja/acessos.log | sort | uniq -c | sort -rn | head -n 4" },
        { onde: "loja", texto: "awk -F'[ ,/]' 'NR == FNR {dono[$1] = $2; next} $NF == 200 && $2 != \"atendimento\" && $5 in dono && dono[$5] != $2 && !visto[$2, $5]++ {n[$2]++} END {for (c in n) print c, n[c]}' /loja/pedidos.csv /loja/acessos.log" },
      ],
      pensar: "Você só conseguiu responder porque o registro guardava a conta e o número do pedido. Os registros da sua API responderiam a mesma pergunta? Por quanto tempo eles ficam guardados?",
    },
  ],
};
