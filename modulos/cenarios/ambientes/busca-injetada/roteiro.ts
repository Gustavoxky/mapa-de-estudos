import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "busca-injetada",
  nome: "A busca que aceita comandos",
  resumo: "O texto digitado na busca vira parte da consulta ao banco. Prove a falha com o mínimo, corrija-a e descubra por que usar parâmetros não resolve o segundo buraco, que fica na ordenação.",
  aula: "pentest-4",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "loja", nome: "loja", papel: "a busca, em /busca?texto=...&ordem=nome" },
    { id: "pessoa", nome: "pessoa", papel: "o computador de quem testa" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Provar com o mínimo",
      objetivo: "A loja tem três lançamentos ainda em segredo. Faça a busca mostrar pelo menos um deles. Basta isso: não leia a tabela de pessoas.",
      pistas: ["pedir loja/busca texto=mesa faz uma busca comum. Experimente um apóstrofo e leia os logs da loja.", "A consulta está em /dados/buscar.py, na loja. Onde o seu texto cai dentro dela?", "Feche o texto com um apóstrofo, acrescente uma condição sempre verdadeira e comente o resto com --."],
      comandos: [{ onde: "pessoa", texto: "pedir loja/busca \"texto=' OR 1=1 --\"" }],
      pensar: "Em um teste contratado, por que parar aqui vale mais do que trazer a tabela inteira?",
    },
    {
      titulo: "Separar comando e dado",
      objetivo: "Corrija /dados/buscar.py. Nenhum texto pode mudar a consulta, e quem procura por d'água deve achar o copo.",
      pistas: ["Recusar apóstrofos quebra a busca por d'água. Trocar caracteres na mão quase sempre esquece um caso.", "No sqlite3, o lugar do dado é um ponto de interrogação, e os valores vão no segundo argumento de execute.", "Com LIKE, monte o padrão na consulta: '%' || ? || '%'."],
      comandos: [{ onde: "loja", texto: "sed -i -e \"s/LIKE '%{texto}%'/LIKE '%' || ? || '%'/\" -e 's/execute(sql)/execute(sql, (texto,))/' /dados/buscar.py; cat /dados/buscar.py" }],
      pensar: "Quantas consultas do seu sistema ainda são montadas juntando textos? Como você acharia todas em uma hora?",
    },
    {
      titulo: "O buraco que o parâmetro não fecha",
      objetivo: "O campo ordem também entra na consulta, e parâmetros não servem para nome de coluna. Mesmo sem mostrar nenhuma senha, ele responde perguntas sobre elas. Feche isso e mantenha a ordenação por nome e por preco.",
      pistas: ["O primeiro comando pergunta qual é a primeira letra de uma senha. Uma das linhas da resposta é diferente das outras.", "Um parâmetro em ORDER BY vira um texto fixo, e a ordenação para de funcionar.", "Aceite só valores de uma lista escrita por você."],
      comandos: [
        { onde: "pessoa", texto: "for l in 0 1 2 3 4 5 6 7 8 9 a b c d e f; do echo \"$l $(pedir loja/busca \"ordem=(CASE WHEN (SELECT substr(senha, 1, 1) FROM pessoas LIMIT 1) = '$l' THEN preco ELSE -preco END)\" | head -n 1)\"; done" },
        { onde: "loja", texto: "sed -i 's/^    sql = /    if ordem not in (\"nome\", \"preco\"):\\n        raise ValueError(\"ordem desconhecida\")\\n    sql = /' /dados/buscar.py; cat /dados/buscar.py" },
      ],
      pensar: "A resposta nunca trouxe uma senha, e mesmo assim vazou uma letra por vez. Que outras respostas do seu sistema mudam conforme um dado que a pessoa não deveria conhecer?",
    },
  ],
};
