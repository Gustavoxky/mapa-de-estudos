export const partes = ["causa", "impacto", "evitar"] as const;
export type Parte = (typeof partes)[number];
export type Textos = Record<Parte, string>;
export const perguntas: Record<Parte, { titulo: string; ajuda: string }> = {
  causa: { titulo: "O que causou", ajuda: "O que falhou, e que condições permitiram ou esconderam a falha?" },
  impacto: { titulo: "Impacto", ajuda: "Quem foi afetado, em quê e por quanto tempo? O que se perdeu, e o que não?" },
  evitar: { titulo: "Como evitar a próxima", ajuda: "Ações que removem a possibilidade, barram o erro ou avisam antes. \"Ter mais cuidado\" não conta." },
};

/** O que um bom relatório de cada incidente diria. Só aparece depois que a pessoa escreveu o dela. */
export const referencias: Record<string, Record<Parte, string[]>> = {
  "consulta-lenta": {
    causa: ["O índice por cliente existia, mas estava inválido. O planejador o ignorava, e cada lista lia a tabela inteira.", "Uma criação com CONCURRENTLY falhou no meio, e ninguém conferiu o resultado."],
    impacto: ["A lista ficou lenta para todos os clientes, e não só para quem reclamou.", "As vendas continuaram, e nenhum dado se perdeu.", "Quem percebeu foi o atendimento, e não um alerta."],
    evitar: ["Toda migração procura índices inválidos no fim e falha se achar algum.", "Um alerta de tempo por consulta avisa antes do atendimento."],
  },
  "consulta-lenta.ajuste": {
    causa: ["O papel da loja tinha enable_indexscan e enable_bitmapscan desligados, e o banco lia a tabela inteira.", "O ajuste valia só para aquele papel: quem testava com outro não via o problema."],
    impacto: ["Todas as consultas da loja perderam os índices, e não só a lista.", "As vendas continuaram, e nenhum dado se perdeu.", "Quem percebeu foi o atendimento, e não um alerta."],
    evitar: ["Testes de plano usam SET LOCAL, dentro de uma transação, e nunca ALTER ROLE.", "Os ajustes por papel ficam versionados, e uma diferença gera aviso.", "Investigar com o mesmo papel da aplicação."],
  },
  "consulta-lenta.parcial": {
    causa: ["O índice por cliente era parcial, e a consulta da lista não repete a condição dele.", "Ninguém conferiu o plano da consulta depois de criar o índice."],
    impacto: ["A lista ficou lenta para todos os clientes, e não só para quem reclamou.", "As vendas continuaram, e nenhum dado se perdeu.", "Quem percebeu foi o atendimento, e não um alerta."],
    evitar: ["Toda migração de índice traz o EXPLAIN da consulta que ela quer acelerar.", "Índice parcial só quando a consulta sempre traz a mesma condição.", "Um alerta de tempo por consulta avisa antes do atendimento."],
  },
  "sem-conexoes": {
    causa: ["O relatório abria transações e nunca as fechava, até ocupar todas as conexões.", "Nada limitava as conexões de um papel nem o tempo de uma transação parada."],
    impacto: ["A loja não gravou pedidos enquanto faltou conexão. Os eventos dela dizem por quanto tempo.", "Qualquer outro sistema que precisasse de uma conexão nova também seria recusado.", "O que já estava gravado não se perdeu."],
    evitar: ["Limite de conexões e de tempo parado em todos os papéis, e não só no culpado de hoje.", "Conexões reservadas para a loja.", "Alerta de conexões em uso e de transações paradas: o processador ocioso não mostrava nada."],
  },
  "sem-conexoes.trava": {
    causa: ["O relatório travava a tabela inteira e deixava a transação aberta, sem fazer nada.", "O papel dele podia travar a tabela, o que um relatório não precisa.", "A loja esperava sem prazo, e por isso não registrou nenhum erro."],
    impacto: ["A loja não gravou pedidos enquanto a trava existiu. As leituras continuaram.", "Cada pedido parado era um cliente esperando, e não um erro na tela.", "O que já estava gravado não se perdeu."],
    evitar: ["Relatórios leem uma foto do banco, com REPEATABLE READ, sem travar ninguém.", "A loja usa lock_timeout: falhar em segundos é melhor que esperar sem fim.", "Alerta de sessões bloqueadas e de transações paradas."],
  },
  "sem-conexoes.leitura": {
    causa: ["O papel da loja ficou com default_transaction_read_only ligado.", "O ajuste era de uma manutenção, e nada obrigava a desfazê-lo no fim."],
    impacto: ["Toda gravação da loja foi recusada desde a mudança. As leituras continuaram.", "Nenhum outro papel foi afetado, o que fazia o banco parecer saudável.", "O que já estava gravado não se perdeu."],
    evitar: ["A manutenção termina com uma gravação de teste feita com o papel da aplicação.", "Ajustes de papéis ficam versionados, e uma diferença gera aviso.", "Alerta de pedidos gravados por minuto: a saúde do banco não mostra que a loja parou."],
  },
  "fila-travada": {
    causa: ["Um parceiro mudou o formato do preço, e a loja não sabia lê-lo.", "A loja insistia na mesma mensagem sem limite, como se a falha fosse passageira, e a partição parava atrás dela."],
    impacto: ["Só os produtos de uma das quatro partições ficaram com preço antigo.", "Clientes viram preço errado durante todo o atraso, e pode haver vendas a conferir.", "Nenhuma mudança de preço se perdeu: todas continuam guardadas na fila."],
    evitar: ["A mensagem que falha sempre é separada, e alguém é avisado.", "O formato é validado na entrada, com um esquema combinado com os parceiros.", "Alerta de atraso por partição: o total esconde uma parada."],
  },
  "certificado-vencido": {
    causa: ["O servidor continuou com o certificado vencido na memória, porque nada o mandou recarregar.", "O arquivo novo vinha sem o certificado intermediário.", "A rotina terminava com sucesso sem testar o resultado."],
    impacto: ["Todos os pagamentos falharam até o servidor apresentar a cadeia certa.", "A loja recusou o certificado, como devia: a proteção funcionou."],
    evitar: ["A rotina monta a cadeia completa, recarrega o servidor e confere o que ele apresenta.", "O vencimento é medido pela conexão, como um cliente faria, e não pelo arquivo.", "O alerta chega com dias de folga."],
  },
  "processo-some": {
    causa: ["Um cache sem limite fazia a memória crescer até o máximo do contêiner.", "O kernel encerrava o processo com SIGKILL, sem chance de ele escrever no log."],
    impacto: ["A cada queda, os recibos em andamento se perdiam, e os seguintes esperavam o serviço voltar.", "O religamento automático encurtou cada queda, mas também escondeu o problema."],
    evitar: ["Todo cache tem limite de tamanho.", "Alerta de reinícios e de código de saída 137, mesmo quando o serviço volta sozinho.", "Gráfico de memória do processo: uma subida constante aparece antes da queda."],
  },
  "processo-some.vigia": {
    causa: ["O vigia exigia resposta em 0,4 segundo, e um recibo leva pelo menos meio.", "Bastava uma falha para ele encerrar o serviço, à força e sem aviso no log."],
    impacto: ["A cada queda, os recibos em andamento se perdiam, e os seguintes esperavam o serviço voltar.", "Nada estava errado com o serviço: a proteção era a causa das quedas."],
    evitar: ["O prazo do vigia sai do tempo medido do serviço, com folga.", "Encerrar só depois de várias falhas seguidas, e primeiro com SIGTERM.", "A verificação usa uma rota leve, e cada encerramento aparece no log do serviço."],
  },
  "processo-some.pausa": {
    causa: ["Uma chamada bloqueante rodava dentro do laço de eventos e parava todos os pedidos.", "O sistema fiscal demorava a responder, e nada limitava essa espera."],
    impacto: ["A cada ciclo, a loja ficava cerca de seis segundos sem recibos.", "Nenhum pedido se perdeu: todos esperaram e foram atendidos depois."],
    evitar: ["Chamadas bloqueantes vão para outra thread ou usam um cliente assíncrono.", "Medir o atraso do laço de eventos e alertar: reinícios e memória não mostravam nada.", "O modo de depuração do asyncio, nos testes, acusa o que prende o laço."],
  },
  "cache-vencido": {
    causa: ["Os preços venciam todos no mesmo instante.", "Muitos pedidos buscavam o mesmo preço ao mesmo tempo, o que multiplicava a carga do banco.", "O banco gastava a capacidade com respostas que ninguém esperava mais, e o cache nunca enchia."],
    impacto: ["A loja ficou quase toda fora do ar, com as visitas de sempre, e não voltaria sozinha.", "As contas por segundo da loja dão o total de pedidos com erro."],
    evitar: ["Uma busca por produto de cada vez: os outros pedidos esperam a mesma resposta.", "Servir o preço vencido por alguns segundos, ou espalhar os vencimentos.", "Testar a loja com o cache vazio antes que isso aconteça em produção."],
  },
  "credencial-vazada": {
    causa: ["A senha da loja vazou, e nada limitava de onde ela podia ser usada.", "O papel da loja era superusuário: quem tinha a senha podia tudo.", "O invasor deixou uma função que recriava o acesso dele a cada pedido."],
    impacto: ["Nome e e-mail de todos os clientes puderam ser lidos.", "Com poder de superusuário, o banco e a máquina inteira ficam sob suspeita.", "São dados pessoais: há prazo legal para avisar a autoridade e as pessoas afetadas."],
    evitar: ["O papel da loja tem só as permissões que ela usa.", "Senhas ficam fora do código, são trocadas por rotina, e os repositórios são varridos.", "Alerta de conexão vinda de endereço desconhecido e de papel novo com poder demais."],
  },
  "pedido-alheio": {
    causa: ["A API conferia se a pessoa estava logada, mas não se o pedido era dela.", "A falha estava em duas rotas: a do pedido, pelo número, e a da lista, pelo filtro de cliente."],
    impacto: ["Qualquer cliente logado podia ver os pedidos de todos os outros.", "Não foi um caso só: os registros mostram uma conta que percorreu os pedidos em sequência.", "São dados pessoais: há prazo legal para avisar a autoridade e as pessoas afetadas."],
    evitar: ["A regra de dono fica em um ponto por onde toda rota passa, e esquecê-la nega o acesso.", "Um teste com duas contas, em cada rota, confere que uma não vê o que é da outra.", "Alerta quando uma conta lê pedidos diferentes demais."],
  },
  "disco-cheio": {
    causa: ["Um slot de replicação sem leitor obrigava o PostgreSQL a guardar todo o WAL.", "O consumidor foi desligado, e ninguém removeu o slot dele.", "O pico de vendas só adiantou o que já ia acontecer."],
    impacto: ["O banco parou, e a loja não gravou pedidos até ele voltar.", "Nenhum pedido confirmado se perdeu.", "Se o consumidor voltar, vai precisar de uma carga nova: os eventos antigos já não existem."],
    evitar: ["Um limite de WAL por slot, para que um consumidor esquecido não derrube o banco.", "Alerta de WAL retido e de slot inativo, dias antes de o disco encher.", "Desligar um consumidor remove o slot no mesmo passo."],
  },
  tempestade: {
    causa: ["Uma lentidão curta fez a loja repetir chamadas, e as repetições multiplicaram a carga por até cinco.", "O pagamento atendia chamadas de quem já tinha desistido, e a sobrecarga se mantinha sozinha."],
    impacto: ["A loja continuou sem vender depois de o pagamento voltar: o dano veio das repetições, e não só do gatilho.", "O pagamento pode ter concluído chamadas que a loja deu como perdidas: vale procurar cobranças sem pedido."],
    evitar: ["Um orçamento limita as novas tentativas a uma fração dos pedidos.", "Uma fila curta no pagamento recusa na hora o que não será atendido a tempo.", "A mesma lentidão é provocada de propósito, em teste, para provar que a loja aguenta."],
  },
  "primario-caiu": {
    causa: ["A máquina do banco principal desligou de repente, e nada promovia a réplica sozinho.", "A loja dependia de uma só máquina para gravar."],
    impacto: ["A loja não gravou pedidos entre a queda e a promoção.", "Pedidos já confirmados podem ter sumido, porque a réplica era assíncrona. É preciso contá-los."],
    evitar: ["Promoção automática, decidida por maioria, que isola o primário antigo antes.", "O negócio decide se vale pagar a latência da replicação síncrona.", "A troca é ensaiada, inclusive refazer a máquina antiga como réplica antes de religá-la."],
  },
};
