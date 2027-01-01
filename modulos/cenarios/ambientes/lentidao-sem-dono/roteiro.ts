import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "lentidao-sem-dono",
  nome: "A lentidão sem dono",
  resumo: "A mediana está ótima, e alguns clientes esperam dez vezes mais. Quatro serviços, e cada equipe diz que o seu está bem. Ache o caminho lento, complete o rastro que falta e corrija a causa.",
  aula: "engenharia-12",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "loja", nome: "loja", papel: "8 pedidos por segundo; aqui ficam as ferramentas de análise" },
    { id: "precos", nome: "precos", papel: "o preço dos produtos" },
    { id: "frete", nome: "frete", papel: "calcula o frete, com a ajuda da tabela" },
    { id: "tabela", nome: "tabela", papel: "o preço de cada faixa de distância" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Achar o caminho lento",
      objetivo: "Descubra o que os pedidos lentos têm em comum e em qual serviço o tempo é gasto. Registre com relatar <serviço> <região>.",
      pistas: ["resumo mostra por que a média engana. grupos separa por regiao, aparelho, pagamento ou versao.", "lentos traz o rastro dos piores pedidos, e rastro <id> mostra o tempo em cada serviço.", "Um pedido lento em precos existe, mas é acaso: não se repete em nenhum grupo."],
      comandos: [{ onde: "loja", texto: "resumo; grupos regiao; rastro $(lentos | head -n 1 | cut -d' ' -f1 | cut -d= -f2)" }],
      pensar: "Isso só foi possível porque a loja anota a região em cada pedido. Que campo falta nos eventos do seu sistema para você fazer a mesma pergunta?",
    },
    {
      titulo: "Completar o rastro",
      objetivo: "O frete demora meio segundo, e nada embaixo dele explica por quê: as idas à tabela não levam o rastro. Mude /dados/calcular.py, na máquina frete, para levá-lo e veja de novo um pedido lento.",
      pistas: ["tabela.consultar aceita o rastro como segundo argumento.", "Espere alguns segundos e use lentos 50, que só olha os pedidos novos, e depois rastro. Quantas idas aparecem?"],
      comandos: [
        { onde: "frete", texto: "sed -i 's/consultar(faixa)$/consultar(faixa, rastro)/' /dados/calcular.py; tail -n 4 /dados/calcular.py" },
        { onde: "loja", texto: "rastro $(lentos 50 | head -n 1 | cut -d' ' -f1 | cut -d= -f2)" },
      ],
      pensar: "Cada ida à tabela leva 10 ms, e a equipe dela tem razão em dizer que está tudo bem. Que gráfico mostraria o problema às duas equipes?",
    },
    {
      titulo: "Corrigir a causa",
      objetivo: "Uma região foi dividida em 40 faixas, e o frete pergunta uma por vez. Faça o cálculo com uma ida só, mantendo o rastro e o valor certo.",
      pistas: ["tabela.consultar_varias recebe a lista inteira e devolve os preços na mesma ordem.", "Uma faixa repetida conta duas vezes na soma."],
      comandos: [{ onde: "frete", texto: "sed -i '/^    total = 0/,$d' /dados/calcular.py; echo '    return sum(tabela.consultar_varias(faixas, rastro))' >> /dados/calcular.py" }],
      pensar: "Ninguém publicou código: alguém dividiu uma região no cadastro. Que alerta pegaria isso no primeiro dia, sem tocar por causa de um pedido lento qualquer?",
    },
  ],
};
