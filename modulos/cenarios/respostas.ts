import type { CartaoDeAula } from "@/modulos/progresso/progresso";
import { grupos } from "@/modulos/cenarios/cenarios";

/** `pontos` é o essencial; `depende` diz quando a conclusão muda. Não pode entregar a solução das etapas seguintes. */
export type Referencia = { pontos: string[]; depende: string };
export const idDaPergunta = (cenario: string, etapa: number) => `pensar:${cenario}:${etapa}`;

/** As referências de cada cenário, na ordem das etapas. */
export const respostas: Record<string, Referencia[]> = {
  "vendeu-demais": [
    {
      pontos: [
        "Um teste com várias conexões ao mesmo tempo, disputando o mesmo produto. Chamadas em sequência nunca se cruzam.",
        "No fim, ele confere um invariante: vendas mais estoque que sobrou é igual à oferta. Cada compra, sozinha, parece certa.",
        "O cruzamento precisa ser forçado, com uma barreira que solta todos juntos ou uma pausa entre ler e gravar. Sem isso, o teste passa por sorte.",
      ],
      depende: "Passar nesse teste não prova que a corrida não existe, só que ela não apareceu. Para estoque e dinheiro, a garantia precisa vir do banco, e o teste serve para ninguém retirá-la sem perceber.",
    },
    {
      pontos: [
        "No máximo 100 por segundo para aquele produto: 1 segundo dividido por 10 ms. Mais compradores só aumentam a fila.",
        "Com uma chamada externa de 300 ms na transação, são cerca de 3 por segundo, e a lentidão do parceiro passa a ser a sua.",
        "Quem espera ocupa uma conexão. Com o pool cheio, param também as compras de outros produtos.",
        "A saída é segurar a linha o mínimo: reservar em uma transação curta, chamar o parceiro fora dela e depois confirmar ou devolver.",
      ],
      depende: "Se 100 por segundo bastam com folga, a linha única é a melhor escolha, por ser a mais simples. Se não bastam, dá para dividir o estoque em várias linhas, mas uma parte pode acabar e recusar a venda enquanto outra ainda tem unidades.",
    },
    {
      pontos: [
        "Quando não dá para saber a ordem antes: os itens são descobertos no meio da transação, ou as travas vêm de gatilhos, de chaves estrangeiras ou do código de outra equipe.",
        "Quando o deadlock é raro e a transação é curta e sem efeitos fora do banco: repetir custa menos que impor uma ordem a todos.",
        "Repetir é refazer a transação inteira, com limite de tentativas e espera sorteada. Cada deadlock ainda custa o tempo até ser percebido, que aqui é de 200 ms.",
      ],
      depende: "As duas se completam. Mesmo com as travas em ordem, vale saber repetir depois de um deadlock (40P01) ou de uma falha de serialização (40001): a próxima função pode esquecer a ordem. Se os deadlocks são frequentes, repetir só esconde um desenho ruim.",
    },
  ],
  "cobranca-dupla": [
    {
      pontos: [
        "Entre cobrar e confirmar, há sempre um instante em que uma queda deixa a fila sem saber o que aconteceu.",
        "Para ela, \"cobrou e caiu antes de avisar\" é igual a \"caiu antes de cobrar\". Se entrega de novo, arrisca cobrar duas vezes; se não entrega, arrisca não cobrar.",
        "A cobrança acontece em outro sistema, fora do controle da fila. O \"exatamente uma vez\" que algumas oferecem vale para o que elas mesmas gravam.",
      ],
      depende: "Se o efeito e a marca de que a mensagem já foi tratada ficam no mesmo banco, uma transação resolve: a mensagem pode chegar duas vezes, e o efeito acontece uma.",
    },
    {
      pontos: [
        "Qualquer repetição que chegue depois de 24 horas: para o banco, é uma cobrança nova.",
        "Isso acontece com o trabalhador parado no fim de semana, com uma mensagem reprocessada dias depois ou com uma fila restaurada de uma cópia antiga.",
        "A defesa passa a ser sua: anotar que a cobrança do pedido começou e, depois do prazo, consultar o banco antes de repetir.",
      ],
      depende: "Se a fila descarta mensagens antes de a chave vencer, as repetições automáticas estão cobertas. Sobram as manuais, e o comando de reprocessar deve recusar o que for mais velho que a chave.",
    },
    {
      pontos: [
        "Sem uma medição própria, quem descobre é o cliente, na fatura. Nenhum erro foi registrado: as duas cobranças deram certo.",
        "A consulta cruza os pedidos do dia com o extrato e procura pedidos com mais de uma cobrança valendo, pedidos sem nenhuma e valores diferentes.",
        "Ela precisa do extrato do banco, e não só dos seus registros: a cobrança a mais pode ser justamente a que você não anotou.",
      ],
      depende: "Com muito volume, um dia é tarde demais. Um alerta de cobranças por pedido acima de 1, calculado a cada hora com os seus dados, avisa antes. Ele não substitui a conciliação, porque não vê o que só o banco sabe.",
    },
  ],
  "fila-travada": [
    {
      pontos: [
        "Uma falha é passageira se a mesma mensagem pode passar depois sem ninguém mudar nada: tempo esgotado, conexão recusada, 503. É permanente se vai falhar sempre: formato inválido, regra violada, 400.",
        "O código decide pelo tipo do erro, em uma lista explícita, em vez de capturar tudo do mesmo jeito.",
        "O que não está na lista ganha algumas tentativas e depois é separado, com aviso.",
        "A proporção também diz: se todas falham, o problema é uma dependência; se falha uma só, é a mensagem.",
      ],
      depende: "Com o banco fora do ar, separar depois de 3 tentativas seria pior: milhares de mensagens boas sairiam da ordem. Nesse caso, o consumidor para e espera, sem contar tentativas.",
    },
    {
      pontos: [
        "A entrada, antes de a mensagem ir para a fila: quem errou vê a recusa na hora. Depois de gravada, ela é problema de todos os consumidores.",
        "A fila, sozinha, não ajuda: para ela, o conteúdo são só bytes. E contar com o cuidado do parceiro não é uma defesa.",
        "A loja ainda precisa lidar com o que não entende, porque a validação também erra.",
        "Um registro de esquemas guarda as versões do formato e recusa a mudança incompatível. Trocar o preço de número para texto seria barrado antes da primeira mensagem.",
      ],
      depende: "O registro só protege quem publica passando por ele. Se o parceiro manda um arquivo ou chama uma API, a conferência tem de ficar nessa porta. E ele valida a forma, não o sentido: um preço em centavos, e não em reais, passaria.",
    },
    {
      pontos: [
        "O aumento depende do preço anterior: ignorar uma mensagem atrasada perde o aumento, e aplicá-la duas vezes aumenta duas.",
        "Comparar com a maior versão deixa de bastar. Cada mensagem precisa entrar uma única vez, sem pular nenhuma: se falta uma versão, as seguintes esperam.",
        "Por isso, separar uma mensagem e seguir adiante deixa de ser seguro. É preciso segurar as outras daquele produto.",
      ],
      depende: "Mandar o valor inteiro é mais simples e tolera perder versões do meio. Mandar a mudança vale quando cada passo importa, como em um extrato, ou quando vários sistemas mudam o mesmo valor. Também dá para mandar os dois: a mudança e o resultado.",
    },
  ],
  "dois-lideres": [
    {
      pontos: [
        "Entre olhar o relógio e a gravação chegar ao depósito, sempre há um intervalo, e a pausa pode cair exatamente nele.",
        "Depois de enviada, a gravação ainda pode atrasar na rede. O líder conferiu certo, e ela chega quando o posto já é de outro.",
        "O relógio também erra: ele pode correr em outro ritmo ou ser ajustado no meio.",
        "O risco diminui porque a janela passa de segundos para milissegundos. Ela não fecha, porque quem confere não é quem grava.",
      ],
      depende: "Se dois líderes só desperdiçam trabalho, como ao recalcular um cache, diminuir a janela basta. Se eles podem corromper dados, não basta.",
    },
    {
      pontos: [
        "Se a API aceita uma chave de idempotência, use uma que venha do trabalho, e não do líder. Os dois mandam a mesma, e só uma vale.",
        "Se não aceita, ponha na frente algo seu que saiba comparar: cada envio é registrado antes em um banco, que confere o token e recusa o repetido.",
        "Mesmo assim sobra uma queda entre enviar e anotar que enviou. Para e-mail, resta escolher o erro: marcar antes e talvez não enviar, ou marcar depois e talvez enviar dois.",
      ],
      depende: "A escolha vem do custo de cada erro. Um lembrete repetido só incomoda, então repita. Uma ordem de pagamento repetida tira dinheiro de alguém, então pare e consulte o destino antes de reenviar.",
    },
    {
      pontos: [
        "Já não custa dados errados, porque a gravação do líder antigo é recusada. Custa tempo.",
        "São os segundos sem ninguém gravando, até a validade vencer e o outro assumir, mais o que ele precisa refazer: carregar o estado, abrir conexões, retomar o que ficou pela metade.",
        "Se a lentidão é geral, o líder novo também perde o posto. A liderança troca sem parar, e ninguém avança.",
      ],
      depende: "Se assumir é barato, como aqui, a validade curta compensa. Se o líder novo leva minutos para ficar pronto, prefira uma validade maior. Nos dois casos, renove várias vezes dentro dela, para que uma renovação perdida não derrube ninguém.",
    },
  ],
};

/** As perguntas com referência, no formato da revisão. */
export const cartoesDePensar: CartaoDeAula[] = grupos.flatMap(({ cor, cenarios }) => cenarios.flatMap((c) => (respostas[c.id] ?? []).map((r, i) => ({
  id: idDaPergunta(c.id, i), pergunta: c.etapas[i]!.pensar, resposta: [...r.pontos.map((p) => `• ${p}`), `Depende: ${r.depende}`].join("\n"), cenario: true, aula: { id: c.id, nome: c.nome, cor },
}))));
