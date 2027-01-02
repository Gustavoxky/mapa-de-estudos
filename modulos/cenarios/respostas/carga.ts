import type { Referencia } from "@/modulos/cenarios/respostas";

export const carga: Record<string, Referencia[]> = {
  "tempestade": [
    {
      pontos: [
        "A fila cresceu no engasgo, e agora toda resposta chega depois de 1 segundo. A loja já desistiu, conta como falha e tenta de novo.",
        "As novas tentativas mantêm a fila cheia: 12 pedidos por segundo viram até 60 chamadas, para uma capacidade de 20. O efeito virou a causa.",
        "O pagamento parece saudável: atende 20 por segundo, como sempre. Ocupação alta não diz que o trabalho já não serve a ninguém.",
        "O que mostra a falha é o trabalho útil: pedidos que deram certo para o cliente, ao lado do total de chamadas. Quando as duas linhas se separam, é tempestade.",
      ],
      depende: "Sem fila, ou com uma que descarta o que já venceu, o mesmo engasgo passaria sozinho. Nem toda sobrecarga se sustenta: é preciso que a falha gere mais carga.",
    },
    {
      pontos: [
        "Reiniciar joga fora a fila e também os pedidos que estavam no meio. Alguns já podem ter cobrado o cliente.",
        "Com várias instâncias, as que sobram recebem a carga das que saíram. Se já estavam no limite, caem também.",
        "Com o cache frio, cada instância volta mais lenta do que era, no pior momento possível.",
        "A causa continua lá. O próximo engasgo derruba tudo de novo, e a equipe aprende a reiniciar em vez de consertar.",
      ],
      depende: "Em um incidente, reiniciar pode ser a melhor escolha, se for uma instância por vez e com a entrada de pedidos reduzida. O perigo está em virar rotina, principalmente automática: um verificador que reinicia quem está lento piora a sobrecarga.",
    },
    {
      pontos: [
        "A fila curta no pagamento protege o pagamento, e contra todos: a loja, os parceiros e quem ainda nem existe.",
        "O orçamento de tentativas na loja protege o pagamento só desta loja. Em troca, deixa a loja melhor com qualquer serviço que ela chame.",
        "Se só um pode mudar, o pagamento protege mais: quem recebe a carga é o único que vê o total dela.",
      ],
      depende: "Se a loja é quase toda a carga e a mudança dela é um ajuste simples, comece por ela, que corta o problema na origem. E recusar também custa: se recusar um pedido for quase tão caro quanto atendê-lo, a fila curta não basta, e quem chama precisa diminuir.",
    },
  ],
  "cache-vencido": [
    {
      pontos: [
        "Quando o tráfego passou do que o banco aguenta sozinho: aqui, 100 pedidos por segundo contra 12. A partir daí, sem cache não há loja.",
        "Ninguém percebeu, porque o cache esconde o crescimento. O banco continuou tranquilo enquanto a dependência aumentava.",
        "O sinal é uma conta: pedidos por segundo vezes a fração que não acha no cache, comparados com a capacidade do banco, inclusive com a fração em 100%.",
      ],
      depende: "Depender do cache não é um erro, se for uma decisão: ele passa a precisar de réplica, de um jeito de encher aos poucos e de um teste com ele vazio. O erro é tratá-lo como acessório quando ele já é parte da estrutura.",
    },
    {
      pontos: [
        "Em um lugar que as 50 cópias enxergam: no próprio cache compartilhado, com uma trava por produto. Quem a consegue vai ao banco, e os outros esperam ou usam o valor antigo.",
        "A trava precisa de validade. Se a cópia que a pegou cair, outra tem de poder assumir.",
        "Sem isso, 50 cópias vezes 60 produtos dão 3 mil consultas. A 12 por segundo, são mais de 4 minutos.",
        "Aqui a trava serve para economizar, e não para garantir: se duas passarem de vez em quando, só se gasta uma consulta a mais.",
      ],
      depende: "Se o banco aguenta uma consulta por cópia, juntar em cada uma já basta e não cria outra dependência. Com 5 cópias e um banco folgado, a trava compartilhada é complicação sem ganho.",
    },
    {
      pontos: [
        "Quem responde pelo preço: a área de negócio, com a engenharia mostrando o que cada opção custa. Mostrar um preço de 10 segundos atrás ou uma página de erro é uma escolha comercial.",
        "A resposta é não para o que se decide com o valor exato: saldo antes de um saque, estoque na hora de fechar, permissão que acabou de ser retirada.",
        "Mostrar e cobrar são momentos diferentes. A vitrine pode usar o preço vencido, e o fechamento da compra confere o atual.",
      ],
      depende: "A pergunta útil não é se pode estar velho, e sim quanto, e o que acontece então. 10 segundos pode ser aceitável, e 10 horas não: todo valor vencido precisa de um limite, e de um aviso quando o limite é atingido.",
    },
  ],
  "cliente-barulhento": [
    {
      pontos: [
        "Não. Pedidos por segundo contam chegadas, e não trabalho: uma tarefa de 600 ms pesa como dezenas de tarefas curtas.",
        "O que mostra consumo é o tempo ocupado por cliente: a soma da duração das tarefas dele, como fração do total dos trabalhadores.",
        "Vale medir também o tempo na fila de cada um. Ele mostra a vítima, que aparece com pouco consumo e muita espera.",
      ],
      depende: "Se todas as tarefas custam parecido, contar pedidos basta. E o recurso escasso pode não ser o trabalhador: se for o banco, a memória ou os tokens de um modelo, é esse consumo que precisa do nome do cliente.",
    },
    {
      pontos: [
        "A sua tarefa curta não esperaria mais uma longa terminar. Com os 4 presos, a espera pode chegar a 600 ms, mesmo com a fila justa.",
        "O preço é a capacidade parada: com 1 de 4 reservado, as tarefas longas ficam com 75% do serviço, mesmo quando não há nenhuma curta.",
        "É preciso saber quem é curto antes de executar, pelo tipo da tarefa ou pelo histórico do cliente.",
      ],
      depende: "Vale quando as curtas têm alguém esperando na tela e as longas podem demorar. Se todas têm o mesmo prazo, prefira quebrar as longas em pedaços: a fila justa volta a decidir a cada pedaço, sem deixar ninguém parado.",
    },
    {
      pontos: [
        "Primeiro, entender o uso: um erro no programa dela, uma carga que poderia rodar à noite ou um crescimento de verdade. Cada um pede uma resposta.",
        "Um limite maior só serve se houver capacidade para ele. Sem ela, você vendeu às outras empresas a espera desta.",
        "Uma fila própria, com trabalhadores próprios, dá a ela um prazo combinado e protege as outras. É o meio-termo mais comum.",
        "Um serviço separado isola tudo, e custa operar, atualizar e vigiar mais um ambiente. O contrato precisa pagar por isso.",
      ],
      depende: "O tamanho do contrato decide o que você constrói, não quem espera hoje. Enquanto a capacidade é a mesma, abrir exceção para a maior prejudica as outras 11, que também têm contrato. E a recusa precisa ser boa: 429 com o prazo para tentar de novo.",
    },
  ],
  "lentidao-sem-dono": [
    {
      pontos: [
        "Os que separam grupos de verdade: cliente, região, versão do aplicativo, tipo de plano, variação de um teste e máquina que atendeu.",
        "Também os que medem tamanho: itens no carrinho, linhas lidas, chamadas feitas. Muita lentidão é só um pedido maior que os outros.",
        "O teste é simples: escolha o último incidente e veja que campo teria mostrado o grupo em uma consulta. É esse que falta.",
      ],
      depende: "Campos com muitos valores, como o número do cliente, cabem em eventos e rastros, mas encarecem muito as métricas, que criam uma série para cada valor. E dado pessoal não entra só porque seria útil: um identificador interno resolve.",
    },
    {
      pontos: [
        "Chamadas à tabela por pedido. Com 40 idas de 10 ms, são 400 ms, e cada uma, sozinha, está ótima.",
        "O rastro de um pedido, com as barras em sequência, mostra a escada às duas equipes ao mesmo tempo.",
        "No painel da tabela, o total de chamadas comparado com o de pedidos da loja também denuncia: um subiu sem o outro.",
      ],
      depende: "As duas equipes têm razão dentro do próprio serviço, e por isso o gráfico precisa ser do pedido, e não do serviço. Alguém tem de ser o dono do tempo total. Sem isso, cada uma cumpre a sua meta, e o cliente espera.",
    },
    {
      pontos: [
        "Um percentil alto, como o p95, por região e comparado com o da própria região na semana anterior. A média geral quase não se mexe quando uma só piora.",
        "Com um mínimo de pedidos e uma duração mínima: algumas dezenas de pedidos, por 15 minutos. Isso ignora o pedido lento isolado.",
        "Chamadas por pedido também serve, e diz mais sobre a causa: não muda com a carga, então qualquer salto é suspeito.",
        "Mudanças de cadastro devem aparecer no gráfico como as publicações. Dados também mudam o comportamento do sistema.",
      ],
      depende: "Muitos grupos geram alarme falso: com 200 regiões, alguma sempre foge do normal. Nesse caso, acorde alguém pela meta de tempo do cliente e deixe a comparação por grupo em um relatório diário.",
    },
  ],
  "processo-some": [
    {
      pontos: [
        "Por muito tempo: cada queda dura um segundo, e a média de disponibilidade quase não muda. Vazamentos lentos somem até no ritmo das publicações, que reiniciam tudo toda semana.",
        "O gráfico é o da memória do processo ao longo do tempo. O desenho de serra, que sobe sempre e cai de uma vez, é inconfundível.",
        "Ao lado dele, a contagem de reinícios e o código de saída. Um 137 que se repete merece alerta, mesmo com o serviço no ar.",
      ],
      depende: "Nem toda subida é vazamento: caches enchem e param, e alguns ambientes guardam a memória em vez de devolvê-la ao sistema. O sinal é não estabilizar com a mesma carga, e não o valor alto.",
    },
    {
      pontos: [
        "Procure o que vive tanto quanto o processo e só cresce: dicionários no topo do módulo, caches de função sem tamanho máximo, listas de eventos e assinantes que ninguém remove.",
        "Para cada um, duas perguntas: o que tira um item dali, e quantos itens cabem no pior dia? Sem resposta para a primeira, é um vazamento que ainda não deu sintoma.",
        "A chave importa tanto quanto o limite. Um cache por produto para de crescer; um por pedido ou por texto digitado, nunca.",
      ],
      depende: "Um dicionário sem limite é aceitável quando as chaves são poucas e fixas, como países ou moedas. E um limite baixo demais também é um defeito: se o cache descarta o que logo será pedido, ele ocupa memória sem poupar trabalho.",
    },
    {
      pontos: [
        "Ele é cortado no meio. Quem pediu vê uma conexão fechada e não sabe se o trabalho foi feito.",
        "O prazo precisa ser maior que o pedido mais longo, com folga. Se não dá, o trabalho longo vai para uma fila e sobrevive à troca do processo.",
        "Sair bem só cobre a saída avisada. Falta de memória, queda da máquina e rede cortada não mandam SIGTERM.",
        "Por isso o pedido precisa poder ser repetido sem efeito dobrado: quem ficou sem resposta vai tentar de novo.",
      ],
      depende: "Para leituras, repetir já é seguro, e saber sair serve só para evitar erros na tela. Para o que cobra, envia ou cria, a repetição segura vem primeiro, e a saída limpa diminui quantas vezes ela é usada.",
    },
  ],
  "certificado-vencido": [
    {
      pontos: [
        "Da conexão: abrir uma sessão TLS como um cliente faria e ler a data do certificado apresentado.",
        "De fora, pelo mesmo endereço que os clientes usam. Entre eles e o servidor pode haver um balanceador ou uma CDN com outro certificado.",
        "Conferindo a cadeia inteira, e com uma lista de raízes comum: um intermediário que falta ou que vence também derruba.",
        "Em cada endereço e em cada instância. Uma cópia que não recarregou falha só para alguns, o que é ainda mais difícil de achar.",
      ],
      depende: "Olhar o arquivo ainda serve como segundo sinal: se ele é novo e o apresentado é velho, falta recarregar. Para certificados que ninguém alcança de fora, como os internos entre serviços, a medição sai de dentro da rede.",
    },
    {
      pontos: [
        "Comece por um inventário do que é apresentado de fato, pela rede e pelos registros públicos de certificados. A lista que alguém mantém à mão já está desatualizada.",
        "Os que costumam sobrar: equipamentos de rede, painéis internos, serviços de terceiros com o seu domínio e certificados de cliente usados com parceiros.",
        "Um bom sinal é a renovação acontecer com semanas de folga e ninguém notar. Se existe um lembrete na agenda de alguém, ainda depende dessa pessoa.",
      ],
      depende: "Os 47 dias valem para certificados públicos, e chegam por etapas até 2029. Uma autoridade interna segue as suas regras, e pode até usar prazos de horas, desde que a renovação seja automática. Encurtar o prazo antes de automatizar só multiplica os incidentes.",
    },
    {
      pontos: [
        "O tempo é o do cliente mais lento para atualizar. Em aplicativos instalados são meses, às vezes anos; com parceiros, o prazo que o contrato ou a agenda deles permitir.",
        "A raiz nova precisa estar nos clientes muito antes de o servidor usá-la. Quem começa a 6 dias do vencimento já perdeu os que não atualizam.",
        "Para saber quando retirar, meça: a versão de cada cliente que se conecta e qual delas já traz a raiz nova. Retire quando o que sobra for pequeno e conhecido.",
        "Para os parceiros, peça prova: uma chamada de teste a um endereço que já usa a raiz nova.",
      ],
      depende: "Se os clientes confiam nas raízes do sistema, e não em uma lista sua, quase todo esse trabalho some. Fixar a raiz no aplicativo só compensa com um plano de troca pronto antes da primeira publicação.",
    },
  ],
  "endereco-antigo": [
    {
      pontos: [
        "A loja2, que continua nele. A loja1 já pergunta o endereço a cada pagamento e nem notaria.",
        "Meça no servidor antigo, e não no DNS: as conexões abertas e os pedidos recebidos, por origem.",
        "Por tempo suficiente para incluir o que roda raramente, como o fechamento do mês.",
        "Antes de desligar de vez, recuse conexões por alguns minutos, em horário combinado. Quem ainda depende aparece, e voltar é imediato.",
      ],
      depende: "Se manter o antigo no ar custa pouco, espere mais. Se ele não pode continuar, por uma falha de segurança ou pelo fim do contrato, faça dele um repasse para o novo: ninguém perde o serviço, e os registros mostram quem falta mudar.",
    },
    {
      pontos: [
        "Muitos só têm limite de tempo parado. Uma conexão sempre ocupada nunca fica parada, e por isso nunca é trocada. Procure a idade máxima, que costuma ter outro nome.",
        "Alguns pools de banco já vêm com um limite, em geral de 30 minutos. Em clientes HTTP, ele muitas vezes não existe ou vem desligado.",
        "O ambiente também guarda o DNS: a máquina virtual do Java tem um prazo próprio, que já foi infinito em certas configurações. Outros perguntam ao sistema toda vez.",
        "A prova é um teste: troque o endereço em um ambiente seu e conte quanto tempo cada serviço leva para mudar.",
      ],
      depende: "Idade curta demais custa uma conexão nova com TLS a cada poucos segundos, e pode derrubar o destino se todas vencerem juntas. Alguns minutos, com um sorteio em volta do valor, servem a quase todo mundo.",
    },
    {
      pontos: [
        "Em um ponto fixo na frente dos dois: um balanceador ou proxy, com um endereço que não muda. Ele testa os servidores e desvia em segundos, sem depender de quem chama.",
        "Ou no próprio cliente, com uma lista de destinos e a regra de tentar o próximo. É rápido, mas exige que todos os clientes se comportem.",
        "Nos dois casos, a decisão sai do cache de desconhecidos e passa para algo que você controla e mede.",
      ],
      depende: "O balanceador vira o novo ponto único, e precisa de mais de uma cópia. Para trocar de região inteira, o DNS continua sendo o caminho comum, com um TTL de 30 a 60 segundos. Baixar só antes de uma mudança planejada também vale, desde que se espere o prazo antigo vencer.",
    },
  ],
};
