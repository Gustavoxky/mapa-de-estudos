import type { Referencia } from "@/modulos/cenarios/respostas";

export const ia: Record<string, Referencia[]> = {
  "busca-silenciosa": [
    {
      pontos: [
        "A fração de perguntas com clique em algum dos 5 primeiros resultados, por dia. Foi ela que caiu, enquanto erros e latência ficaram iguais.",
        "Um conjunto fixo de perguntas com resposta conhecida, executado todo dia contra a produção. Ele não depende do que as pessoas perguntaram naquele dia.",
        "O alerta compara com o mesmo dia da semana anterior, porque o uso muda no fim de semana.",
      ],
      depende: "Clique não é acerto: as pessoas clicam no primeiro resultado mesmo quando é ruim, e não clicam quando a resposta já aparece na lista. Com poucas perguntas por dia, ele oscila demais, e o conjunto fixo passa a ser o sinal principal.",
    },
    {
      pontos: [
        "Guardando nele o nome e a versão do modelo que o criou, e exigindo que cada pergunta diga com qual foi convertida. Se forem diferentes, é erro, e não resultado ruim.",
        "O tamanho do vetor não serve de prova: aqui ele era igual nos dois, e a conta funcionou com números sem sentido.",
        "Melhor ainda é não dar a escolha: quem pergunta manda o texto, e o próprio serviço do índice o converte com o modelo certo.",
      ],
      depende: "Um nome só protege se mudar junto com o modelo. Se o provedor troca o que há por trás do mesmo nome, compare também o vetor de algumas frases fixas com o guardado na criação do índice.",
    },
    {
      pontos: [
        "Se foi a própria equipe, ele tende a ter perguntas fáceis, com as palavras dos documentos. Perguntas reais têm erros, gírias e assuntos sem resposta.",
        "Com o tempo, a porta continua aprovando com segurança algo que já não importa: o acerto no gabarito fica alto, e o dos usuários cai.",
        "Ele precisa de manutenção: uma amostra de perguntas recentes a cada mês, com atenção às que ficaram sem clique, e uma data em cada pergunta.",
        "100 perguntas só detectam quedas grandes. Uma diferença de 2 pontos pode ser acaso.",
      ],
      depende: "Trocar tudo de uma vez também estraga a comparação entre versões. Mantenha uma parte fixa, para comparar ao longo do tempo, e renove a outra, para continuar parecida com o uso.",
    },
  ],
  "agente-obediente": [
    {
      pontos: [
        "O perigo está na combinação: com as três, qualquer pessoa que escreva um texto consegue levar os dados embora. Tirar uma já quebra a corrente.",
        "Ler textos de estranhos é o próprio trabalho de quem atende chamados. Essa quase nunca dá para tirar.",
        "A saída costuma ser a mais barata de cortar, e a lista completa de clientes é um acesso que o atendimento de um chamado não pede.",
        "Procure todas as saídas, e não só o e-mail: um link, uma imagem carregada de outro endereço ou um comentário público também levam dados.",
      ],
      depende: "Em um agente que pesquisa na internet, a saída e os textos de estranhos vêm juntos, e o que se corta são os dados privados. Se a tarefa exige as três, divida: quem lê o texto de fora não é quem tem os dados.",
    },
    {
      pontos: [
        "Em toda regra que só existe nas instruções do modelo: \"nunca mostre dados de outro cliente\", \"só responda sobre o produto\", \"confirme antes de apagar\".",
        "Nas ferramentas com mais poder do que a tarefa pede: uma consulta livre ao banco ou uma chave que serve para todos os clientes.",
        "No que é feito com o texto que ele produz: mostrado como HTML, executado como comando ou colado em uma consulta.",
        "Para cada um, pergunte o que acontece se ele fizer o contrário. Se a resposta for grave, a regra precisa sair do texto e ir para o código.",
      ],
      depende: "Para tom, formato e qualidade, confiar nas instruções e medir é razoável: um erro incomoda e se corrige. Para dinheiro, dados de outros e ações sem volta, as instruções ajudam, mas não contam como proteção.",
    },
    {
      pontos: [
        "Poucos, e menos a cada dia. Quando quase tudo é aprovado, aprovar vira reflexo, e a pessoa deixa de ser uma proteção.",
        "A primeira medida é mandar menos: só o que é caro, incomum ou sem volta. Dez por dia recebem atenção; cem, não.",
        "A tela mostra o que decide: o valor, de quem é o pedido, o que a política estranhou e o trecho do cliente que levou a isso, marcado como texto de fora.",
        "Meça a atenção: o tempo por decisão, a taxa de recusa e alguns casos errados de propósito, para ver se alguém nota.",
      ],
      depende: "Se a ação pode ser desfeita, um prazo de arrependimento protege mais que a aprovação: executa, avisa e permite voltar. Se não pode, aceite a demora e exija mais que um clique, como digitar o valor.",
    },
  ],
  "assistente-piorou": [
    {
      pontos: [
        "As que juntam grupos de tamanhos muito diferentes: o maior decide o número, e o menor some dentro dele.",
        "Exemplos comuns: taxa de erro geral com um endereço pouco usado e crítico, como o de cancelar ou pagar; tempo médio com um cliente muito maior que os outros; satisfação sem separar quem chegou agora.",
        "Para cada média, pergunte quem perde mais quando ela erra, e mostre esse grupo sozinho, mesmo que seja 2% do total.",
      ],
      depende: "Abrir tudo por tudo gera dezenas de gráficos que ninguém olha, e grupos pequenos oscilam por acaso. Escolha poucos, pelo custo do erro, e compare períodos longos o bastante para haver casos suficientes.",
    },
    {
      pontos: [
        "Cobre a forma: o JSON abre, os campos existem, os tipos batem, e a categoria é uma das listadas.",
        "Não cobre o acerto. \"elogio\" em um pedido de cancelamento é uma resposta perfeita para o esquema.",
        "Ela pode até esconder a dúvida: obrigado a escolher uma das cinco, o modelo escolhe. Uma opção \"não sei\" devolve esse sinal.",
        "Recusas e respostas cortadas pelo limite de tamanho ainda podem chegar fora do formato. O código precisa tratá-las como erro.",
      ],
      depende: "Vale usar sempre que houver, porque elimina uma classe inteira de falhas de leitura. Só não troque a medição por ela: o acerto por categoria continua sendo o que mostra se o modelo piorou.",
    },
    {
      pontos: [
        "O aviso costuma ir para o e-mail de quem criou a conta. Ele precisa chegar a uma lista da equipe e virar uma tarefa com data.",
        "O tempo de avaliar depende do que já existe: com um gabarito por categoria e um comando que compara as duas versões, são horas. Sem isso, são semanas, e sob pressão.",
        "Avalie antes do aviso: rode a versão nova em paralelo assim que ela sair, sem usar as respostas. A troca passa a ser uma decisão, e não uma emergência.",
      ],
      depende: "O apelido que acompanha a versão mais nova serve a protótipos e ferramentas internas, em que uma surpresa custa pouco. Em produção, fixe a versão e trate a aposentadoria como o vencimento de um certificado: um alerta com semanas de folga.",
    },
  ],
  "custo-disparou": [
    {
      pontos: [
        "Cerca de 100 vezes mais, e não 10. Se cada passo acrescenta o mesmo tanto, a entrada total é 1 + 2 + … + n.",
        "Com 10 passos são 55 partes; com 100, são 5.050, ou 92 vezes. O custo cresce com o quadrado do número de passos.",
        "Por isso o gasto se esconde em poucas tarefas muito longas, e a média por chamada não mostra nada. Olhe o custo por tarefa e as maiores.",
      ],
      depende: "Aproveitar a parte repetida com desconto diminui muito a conta, mas não muda a curva: o começo ainda é cobrado a cada passo. O que muda a curva é resumir ou descartar o histórico antigo, ao custo de o agente esquecer detalhes e de perder o desconto naquele ponto.",
    },
    {
      pontos: [
        "Um que monta duas chamadas seguidas da mesma conversa, com horas diferentes, e compara o começo: a parte comum precisa passar de um mínimo.",
        "Ele roda sem chamar o modelo, em milissegundos, e reprova a mudança antes de publicar.",
        "Em produção, a fração da entrada aproveitada é uma métrica com alerta. Nenhum teste de resposta pega isso, porque as respostas continuam certas.",
      ],
      depende: "O teste cobre o que você controla. O provedor também tem regras próprias, como tamanho mínimo e prazo de validade do que guarda, e por isso a métrica de produção é a palavra final. Com chamadas raras, o desconto quase não aparece, e otimizar para ele não compensa.",
    },
    {
      pontos: [
        "A pessoa precisa ver o que aconteceu, até onde a tarefa chegou e o que pode fazer agora. Uma resposta que para no meio, ou um \"erro interno\", parece defeito.",
        "O trabalho já feito fica guardado. Recomeçar do zero gasta tudo de novo e bate no mesmo limite.",
        "Quem cuida do produto recebe a lista de quem bate no limite, com o motivo: repetição aponta uma ferramenta quebrada, e gasto alto pode ser um bom cliente em um plano pequeno.",
        "Um cliente cortado todos os dias sem que ninguém saiba é um cliente indo embora.",
      ],
      depende: "Para repetição, corte na hora: insistir não ajuda ninguém. Para o gasto do dia, avise antes, perto de 80%, e deixe a pessoa decidir. O corte seco no meio de um trabalho legítimo só se justifica quando o risco é seu.",
    },
  ],
};
