import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "busca-silenciosa",
  nome: "A busca que falha em silêncio",
  resumo: "O assistente responde rápido, sem nenhum erro, e com base nos documentos errados. Descubra pelo registro quando a busca se perdeu, conserte sem tirá-la do ar e impeça que um modelo pior seja publicado. O modelo é simulado.",
  aula: "ia-14",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [{ id: "busca", nome: "busca", papel: "acha os 5 documentos mais próximos de cada pergunta" }],
  acoes: [{ id: "publicar", nome: "Propor o modelo v3", servico: "busca", quando: "ligada", comando: ["exec", "-T", "busca", "sh", "-c", "echo v3 > /dados/publicar"] }],
  etapas: [
    {
      titulo: "Achar o dia",
      objetivo: "Erros e latência estão normais. Em /dados/registro.csv há três semanas de perguntas, com a posição do documento em que a pessoa clicou. Descubra em que dia a busca piorou e registre com relatar.",
      pistas: ["posicao_do_clique vale 0 quando ninguém clicou em nenhum dos 5 resultados.", "Calcule, por dia, a fração de perguntas com clique. Compare com a latência do mesmo dia.", "/dados/mudancas.txt lista o que foi publicado. Não parta dele: seis mudanças explicam qualquer coisa."],
      comandos: [{ onde: "busca", texto: "awk -F, 'NR > 1 {n[$1]++; if ($5 > 0) c[$1]++; l[$1] += $4} END {for (d in n) printf \"dia %2d  %2d%% com clique  %d ms\\n\", d, 100 * c[d] / n[d], l[d] / n[d]}' /dados/registro.csv | sort -n -k2; cat /dados/mudancas.txt" }],
      pensar: "Nenhum alerta tocou por dias. Que número da sua busca, medido todo dia, teria mostrado isso na manhã seguinte?",
    },
    {
      titulo: "Consertar sem parar",
      objetivo: "As perguntas viram vetores com um modelo, e os documentos foram indexados com outro. O v1 vai ser desligado: leve o índice para o v2, com a busca no ar. O documento certo deve aparecer em pelo menos 90% das perguntas do gabarito.",
      pistas: ["situacao mostra os dois lados. Os vetores têm o mesmo tamanho, e por isso a conta não dá erro.", "Crie o índice novo ao lado do atual e só então troque. reindexar leva uns 5 segundos.", "Compare buscar trocar senha aplicativo antes e depois."],
      comandos: [{ onde: "busca", texto: "situacao; buscar trocar senha aplicativo" }, { onde: "busca", texto: "reindexar novo v2; sleep 7; usar novo" }],
      pensar: "Como o índice poderia se recusar a responder a uma pergunta feita com outro modelo?",
    },
    {
      titulo: "Pôr uma porta na publicação",
      objetivo: "O v3 é mais rápido e bem pior, e a regra atual o aprovaria. Mude /dados/porta.py para recusar quem perde qualidade sem recusar quem empata ou melhora. Depois use o botão Propor o modelo v3 para provar.",
      pistas: ["A regra recebe o acerto dos dois lados, medido com o mesmo gabarito, e hoje o ignora.", "Uma folga pequena evita recusar por acaso: com 100 perguntas, uma ou duas a menos não querem dizer nada.", "Se o v3 já foi ao ar, volte com modelo v2 e usar novo."],
      comandos: [{ onde: "busca", texto: "sed -i 's/return candidata\\[\"erros\"\\] == 0/return candidata[\"acerto\"] >= atual[\"acerto\"] - 0.02 and candidata[\"erros\"] == 0/' /dados/porta.py" }],
      pensar: "O gabarito tem 100 perguntas. Quem as escolheu, e o que acontece com a porta quando as pessoas passam a perguntar outra coisa?",
    },
  ],
};
