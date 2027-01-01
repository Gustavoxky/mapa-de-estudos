import type { Cenario } from "@/modulos/cenarios/cenarios";

export const cenario: Cenario = {
  id: "fila-travada",
  nome: "A mensagem que trava a fila",
  resumo: "Um parceiro começou a mandar o preço em outro formato. Uma mensagem só bloqueia tudo o que vem atrás dela. Destrave sem perder nada, aceite o formato novo e reprocesse sem ressuscitar preços antigos.",
  aula: "arquitetura-8",
  minutos: 30,
  download: "cerca de 45 MB na primeira vez",
  usuario: "root",
  servicos: [
    { id: "catalogo", nome: "catalogo", papel: "publica 4 mudanças de preço por segundo, em 4 partições" },
    { id: "loja", nome: "loja", papel: "aplica as mudanças em ordem, com /loja/tratar.py" },
  ],
  acoes: [],
  etapas: [
    {
      titulo: "Destravar sem perder",
      objetivo: "Uma das partições parou. Ache a mensagem culpada e faça a loja passar por ela sem descartá-la, agora e nas próximas vezes.",
      pistas: [
        "fila mostra o atraso de cada partição. Três andam e uma não: o atraso somado esconderia isso por um bom tempo.",
        "ajustar ao_falhar escolhe entre insistir, pular e separar. Pular destrava igual. O que ele faz com a mensagem?",
        "Se você já pulou alguma, ela ainda está na fila: voltar <partição> <posição> relê a partir dali.",
      ],
      comandos: [{ onde: "loja", texto: "fila" }, { onde: "loja", texto: "ajustar ao_falhar separar; separadas" }],
      pensar: "Insistir é o certo quando o banco está fora do ar, e errado aqui. Como o seu código distingue uma falha passageira de uma permanente?",
    },
    {
      titulo: "Aceitar o formato novo",
      objetivo: "O parceiro não vai voltar atrás. Mude /loja/tratar.py para entender os dois formatos. As próximas mensagens dele não podem mais ser separadas, e o preço precisa ficar certo.",
      pistas: ["A loja relê o arquivo assim que ele muda. Se ele não carregar, ela continua com o anterior e avisa nos logs.", "O parceiro manda uma mensagem a cada 4 segundos, sempre do produto 6.", "Engolir o erro também evita a separação, mas o preço fica velho."],
      comandos: [
        { onde: "loja", texto: "separadas | tail -n 3; cat /loja/tratar.py" },
        { onde: "loja", texto: "sed -i 's/float(m\\[\"preco\"\\])/float(str(m[\"preco\"]).replace(\"R$ \", \"\").replace(\",\", \".\"))/' /loja/tratar.py" },
      ],
      pensar: "Quem deveria ter barrado esse formato: o parceiro, a fila ou a loja? O que um registro de esquemas mudaria aqui?",
    },
    {
      titulo: "Reprocessar sem voltar no tempo",
      objetivo: "Use reprocessar para aplicar as mensagens separadas. Elas são antigas, e o produto já mudou de preço depois. Nenhum preço pode voltar para uma versão anterior.",
      pistas: ["reprocessar aplica sempre todas as separadas. Pode repetir à vontade.", "Cada mensagem traz a versão, e precos guarda a última aplicada.", "Separar uma mensagem quebra a ordem da partição. A partir daí, quem garante a ordem é quem aplica."],
      comandos: [
        { onde: "loja", texto: "sed -i '/precos\\[/i\\    if m[\"versao\"] <= precos.get(m[\"produto\"], (0, 0))[1]: return' /loja/tratar.py" },
        { onde: "loja", texto: "reprocessar" },
      ],
      pensar: "Ignorar versões antigas funciona porque a mensagem traz o preço inteiro. E se ela dissesse \"aumente 10%\"?",
    },
  ],
};
