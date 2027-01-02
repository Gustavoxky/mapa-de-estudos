import type { Referencia } from "@/modulos/cenarios/respostas";

export const banco: Record<string, Referencia[]> = {
  "primario-caiu": [
    {
      pontos: [
        "Os pedidos confirmados cujo WAL ainda não tinha chegado à réplica. O cliente viu \"pedido feito\", e o pedido não existe mais.",
        "A perda tem o tamanho do atraso da réplica naquele instante: em geral milissegundos, mas pode crescer muito em um pico de gravação ou com a rede ruim.",
        "Nada registra o erro. O novo primário não sabe que aqueles pedidos existiram, e só uma fonte de fora, como o registro da loja, mostra a falta.",
      ],
      depende: "Se o disco do primário sobreviver, o WAL dele ainda tem esses pedidos, e dá para recuperá-los à mão antes de descartá-lo. Se ele se perdeu junto, não há de onde tirar.",
    },
    {
      pontos: [
        "Ela não consegue distinguir um primário morto de uma rede cortada entre os dois. Nos dois casos, só vê silêncio.",
        "Se assumisse por engano, haveria dois primários aceitando gravações diferentes, e juntar as duas histórias depois é trabalho manual.",
        "O PostgreSQL só oferece a promoção. Decidir é papel de algo de fora, como o Patroni, que usa a maioria de um grupo de máquinas para saber quem é o líder.",
      ],
      depende: "Com duas máquinas não há maioria, e a decisão automática é um risco. Ou entra um terceiro participante, mesmo que só para votar, ou uma pessoa decide e o sistema aceita ficar parado até lá.",
    },
    {
      pontos: [
        "Impede que as duas histórias se misturem. Depois da promoção, o mesmo ponto do WAL pode ter conteúdos diferentes em cada servidor, e o número da linha do tempo diz qual é qual.",
        "No arquivo de WAL, os segmentos novos têm outro nome e não sobrescrevem os antigos.",
        "Uma réplica que avançou além do ponto de separação na história antiga não consegue simplesmente seguir a nova: a diferença aparece como erro, e não como dado corrompido.",
      ],
      depende: "Ela protege os arquivos, não o serviço. Nada nela impede que o servidor antigo, se alguém o ligar, volte a aceitar gravações: isso é trabalho do fencing.",
    },
    {
      pontos: [
        "Replicação síncrona: o COMMIT só responde depois que a réplica gravou o WAL, com synchronous_standby_names definido.",
        "Cada gravação passa a custar uma ida e volta até a réplica, mais a escrita no disco dela. É pouco na mesma região e muito entre regiões.",
        "Com uma réplica só, a queda dela para as gravações: a disponibilidade fica pior que a de um servidor sozinho. Com duas e a regra ANY 1, qualquer uma basta.",
      ],
      depende: "Dá para escolher por transação, com synchronous_commit: síncrono para pagamentos e pedidos, assíncrono para o que se pode refazer. Se perder alguns segundos de pedidos custa menos que parar a loja, o assíncrono é a escolha certa, desde que alguém a tenha feito de propósito.",
    },
  ],
  "migracao-travada": [
    {
      pontos: [
        "O ALTER TABLE pede a trava mais forte, que não convive com nenhuma outra, nem com a de quem só lê. Por isso ele espera o relatório.",
        "A fila de travas respeita a ordem: quem chega depois e conflita com um pedido que já espera também espera, mesmo que pudesse conviver com quem está dentro.",
        "A loja não está bloqueada pelo relatório, e sim pela migração que ainda não começou. O tamanho da parada é o da transação mais longa, não o da migração.",
      ],
      depende: "Uma migração que pede uma trava fraca, como CREATE INDEX CONCURRENTLY, também espera transações antigas, mas não faz a loja parar atrás dela. O que importa saber antes de rodar é qual trava o comando pede.",
    },
    {
      pontos: [
        "Quando você não sabe o que a sessão faz ou de quem ela é. A migração é sua e pode ser refeita a qualquer hora.",
        "Quando o trabalho dela é caro de refazer: um fechamento de mês que roda há três horas, ou uma carga que voltaria do zero.",
        "Além disso, ela volta: se o programa abre outra transação e a esquece, a próxima migração trava de novo.",
      ],
      depende: "Se a sessão é claramente um esquecimento, parada há horas em idle in transaction, encerrá-la faz bem ao banco inteiro. Mas primeiro devolva a loja cancelando o que é seu, e depois trate disso sem pressa.",
    },
    {
      pontos: [
        "A espera pela trava se soma ao tempo normal da loja. Se o pedido lento leva 80 ms e o limite é 300, sobram cerca de 200: algo como 100 ms deixa folga.",
        "Entre as tentativas, a pausa precisa ser maior que a espera, para a fila esvaziar e a loja não sentir uma atrás da outra.",
        "Com um valor menor, cada tentativa tem menos chance. Você troca uma migração rápida por muitas tentativas baratas, e isso é bom.",
        "O limite vale para a espera, e não para a execução. Um comando que demora depois de conseguir a trava para a loja do mesmo jeito.",
      ],
      depende: "Se sempre há uma transação longa no ar, nenhum valor funciona: o problema passa a ser ela. E, em uma tabela pouco usada, um limite de segundos é simples e não incomoda ninguém.",
    },
    {
      pontos: [
        "A coluna virtual é calculada a cada leitura a partir de valor. Ela depende da coluna que você quer apagar.",
        "A loja nova precisa gravar centavos, e ninguém grava em uma coluna gerada.",
        "No PostgreSQL 18, ela não aceita índice nem pode virar uma coluna comum. Seria preciso criar outra e preenchê-la, ou seja, fazer a migração inteira.",
      ],
      depende: "Se valor continuasse sendo a fonte e centavos fosse só outra forma de ler, a coluna virtual seria melhor: sem gatilho, sem preenchimento e sem espaço em disco.",
    },
  ],
  "duas-versoes": [
    {
      pontos: [
        "Voltar o código é fácil. Os dados gravados pela versão nova ficam, e o código antigo precisa lidar com eles.",
        "Um bom plano diz qual das três saídas vale: o código antigo já sabe ler o novo, há um comando de conversão testado ou não há volta, e só se corrige para a frente.",
        "Ele diz também até que momento a volta é possível. Depois dele, \"é só reverter\" é uma promessa falsa.",
      ],
      depende: "Se a publicação não muda nada que fica guardado, nem banco, nem fila, nem cache, reverter o código basta. O erro é não ter feito a pergunta: caches e mensagens na fila são os que mais se esquecem.",
    },
    {
      pontos: [
        "Para a v1b, sempre que toda versão no ar souber ler o formato antigo, que ela volta a gravar. O limite é a entrada de uma versão que só lê centavos.",
        "Para a v1, até a v2b gravar o primeiro pedido em centavos. Depois disso, só convertendo os dados de volta.",
        "O ponto sem volta é um momento da publicação, e deve estar escrito no plano com um responsável. Descobri-lo no meio de um incidente sai caro.",
      ],
      depende: "Uma conversão de volta, testada com dados reais, adia esse ponto. Ela vale o trabalho quando a mudança é arriscada, e não vale quando o formato novo guarda algo que o antigo não consegue representar.",
    },
    {
      pontos: [
        "Vale quando não dá para parar: muitos usuários a qualquer hora, várias equipes publicando por conta própria ou clientes que você não controla, como aplicativos instalados.",
        "Vale quando a conversão é longa. Cinco minutos de parada não servem para uma tabela que leva duas horas.",
        "A parada ganha quando o sistema é interno, tem horário livre, e a mudança cabe na janela com folga. São menos versões no ar e menos estados para dar errado.",
        "O custo das quatro etapas inclui a quarta: mudanças largadas no meio deixam o código lendo dois formatos por anos.",
      ],
      depende: "Parar só é mais simples se a volta também couber na janela. Uma parada de cinco minutos sem plano para o sexto vira uma indisponibilidade sem hora para acabar.",
    },
  ],
  "disco-cheio": [
    {
      pontos: [
        "O WAL é o que torna verdadeira a confirmação. As páginas das tabelas vão para o disco depois: se a máquina cair antes, é dele que o banco as refaz.",
        "Aceitar sem registrar seria dizer \"gravado\" sobre algo que só existe na memória. Uma queda apagaria o pedido sem nenhum aviso.",
        "Parar é uma falha visível, e todos sabem dela na hora. Perder transações confirmadas é silencioso, e só se descobre quando um cliente reclama.",
      ],
      depende: "Há dados que aceitam essa troca: uma tabela UNLOGGED não usa o WAL e é esvaziada depois de uma queda. Serve para o que se refaz, como um cache ou uma carga intermediária.",
    },
    {
      pontos: [
        "Primeiro, aumentar o disco. Na nuvem leva minutos, não mexe em nenhum arquivo do banco e não tem como corromper nada.",
        "Depois, liberar o que não é do PostgreSQL: registros antigos do sistema, despejos e pacotes baixados que estejam no mesmo disco.",
        "Com o banco parado, mover a pasta pg_wal inteira para outro disco, com um link no lugar, também funciona.",
        "Nunca apagar arquivos de dentro do PGDATA, nem usar pg_resetwal para \"destravar\": ele faz o banco ligar e joga fora o que garantia a consistência.",
      ],
      depende: "Se há uma réplica saudável e em dia, promovê-la pode ser mais rápido que salvar este disco. Mas ela tem o mesmo slot ou o mesmo tamanho de disco? Se tiver, a falha vai junto.",
    },
    {
      pontos: [
        "Recomeçar: criar um slot novo, copiar o estado atual das tabelas e seguir as mudanças a partir desse ponto.",
        "O intervalo não volta pelo slot, porque o WAL dele foi reciclado. A cópia mostra como os dados estão, e não por onde passaram: mudanças intermediárias e linhas apagadas somem da história.",
        "Ele também precisa remover o que foi apagado na origem. Copiar por cima só atualiza e acrescenta, e deixa pedidos que já não existem.",
      ],
      depende: "Se o consumidor só precisa do estado final, a cópia resolve. Se precisa de cada mudança, como uma auditoria, essa história deve ser guardada em uma tabela de eventos, e não depender do WAL.",
    },
    {
      pontos: [
        "WAL retido por slot é o que diz o que fazer: aponta o consumidor parado pelo nome, e dispara muito antes de faltar espaço.",
        "Tempo até encher diz quanta pressa ter. 70% que sobem 1% por mês são uma tarefa; 40% que sobem 10% por hora são um incidente.",
        "Porcentagem do disco pega qualquer causa, inclusive as que você não previu, mas chega tarde e não diz por quê.",
      ],
      depende: "Para acordar alguém, use o tempo até encher, com um prazo maior que o de consertar. Para abrir uma tarefa no horário comercial, o WAL retido. A porcentagem fica como última rede, e não como o único alerta.",
    },
  ],
  "apagaram-os-pedidos": [
    {
      pontos: [
        "Uma réplica comum não ajuda: ela repete o DELETE em milissegundos. Protege da perda da máquina, não do erro de quem tem acesso.",
        "Uma réplica com uma hora de atraso ajuda, se alguém perceber dentro dessa hora. Dá para pausá-la antes do DELETE e ler os pedidos dali, sem restaurar nada.",
        "Ela não substitui o backup com WAL arquivado. Um erro descoberto no dia seguinte já passou por ela também.",
      ],
      depende: "O atraso se escolhe pelo tempo que você leva para perceber um erro, e não por hábito. E a réplica atrasada é ruim para assumir no lugar do primário: antes, ela precisa aplicar todo o atraso. São papéis diferentes.",
    },
    {
      pontos: [
        "Vem dos dois: copiar o backup depende do tamanho do banco, e reaplicar o WAL depende de quanto se gravou desde o backup.",
        "Em banco grande, a cópia domina: 2 TB a 200 MB por segundo são quase 3 horas antes da primeira linha de WAL.",
        "Com backup semanal e muita gravação, o WAL domina. Ele é reaplicado por um processo só, e seis dias de alterações podem levar horas.",
        "O único número confiável é o medido com o banco de verdade, e ele piora conforme o banco cresce.",
      ],
      depende: "Se o WAL domina, faça backups completos mais frequentes. Se a cópia domina, use restauração em paralelo, snapshots de disco ou uma réplica atrasada, que já tem tudo no lugar.",
    },
    {
      pontos: [
        "Quem decide é o dono da regra de negócio, e não quem faz a restauração. Para o banco, as duas linhas são válidas.",
        "O padrão seguro é não sobrescrever o que está em produção: a linha nova representa algo que aconteceu depois do erro, e alguém já pode ter agido com base nela.",
        "Os conflitos vão para uma lista com as duas versões, e não para o lixo. O comando deve dizer quantas linhas não entraram.",
      ],
      depende: "Se o número vem de uma sequência, o conflito não acontece, porque ela não volta atrás com o DELETE. O risco aparece com chaves escolhidas pelas pessoas, como e-mail ou código do produto, e com saldos, em que é preciso somar os movimentos.",
    },
    {
      pontos: [
        "Os UPDATE e DELETE de tarefas agendadas e de scripts de manutenção: rodam sozinhos, com muito poder e pouca revisão.",
        "As consultas que filtram por cliente ou por empresa. Sem o WHERE, ninguém apaga nada, mas um cliente vê os dados de outro.",
        "Fora do banco também há: apagar arquivos por um prefixo que veio vazio, ou recursos da nuvem por uma etiqueta que ninguém preencheu.",
      ],
      depende: "Nem tudo merece uma regra no banco. Onde o estrago é grande e raro, limite o poder do papel. Onde o comando é manual, uma transação que mostra quantas linhas mudou e espera a confirmação já evita quase tudo.",
    },
  ],
  "copia-vazia": [
    {
      pontos: [
        "Todos os dias entre a última cópia que restaura e hoje. A data do último arquivo não conta, e a que o registro chama de \"ok\" também não.",
        "Esse número tem nome, RPO, e é uma decisão de negócio: quanto a empresa aceita perder. O que você mede é se a promessa se cumpre.",
        "Se ninguém sabe dizer, a resposta real é \"o que der\". Um bom sinal é um painel com a idade da última cópia restaurada com sucesso.",
      ],
      depende: "Com uma cópia por noite, o melhor caso já é perder até 24 horas. Se a empresa não aceita isso, mais disciplina não resolve: é preciso arquivar o WAL e recuperar até um instante.",
    },
    {
      pontos: [
        "Terminar com erro só serve se alguém recebe. O agendador precisa mandar a falha para o mesmo lugar dos outros alertas, e não para um e-mail que ninguém lê.",
        "Se ele parar de rodar, não há erro nenhum. Só percebe quem espera pelo sucesso: o programa avisa quando termina bem, e o silêncio passa do prazo e vira alerta.",
        "O aviso de sucesso deve sair depois da última verificação, e quem vigia o prazo precisa estar em outra máquina. Se não, cai junto.",
      ],
      depende: "Uma cópia que falha às 2 da manhã não precisa acordar ninguém, se a anterior é boa e há tempo de refazê-la de manhã. Duas seguidas, ou a idade perto do limite combinado, já precisam.",
    },
    {
      pontos: [
        "Contra a perda da máquina ou do disco, que leva o banco e as cópias juntos.",
        "Contra um invasor ou um programa de sequestro de dados: quem entra no banco alcança as cópias e as apaga primeiro.",
        "Contra um erro de administração, como apagar a pasta, a máquina ou a conta inteira na nuvem.",
        "Elas ainda servem para o caso mais comum, o de alguém apagar dados por engano.",
      ],
      depende: "O mínimo é uma cópia em outro lugar, com outra credencial e sem permissão de apagar. Só levar para outro disco da mesma conta resolve o defeito, mas não o invasor nem o engano do administrador.",
    },
  ],
  "consulta-lenta": [
    {
      pontos: [
        "Uma consulta ao catálogo depois de cada migração: qualquer linha em pg_index com indisvalid falso faz a publicação falhar.",
        "A mesma consulta como alerta diário, porque um índice também pode ficar inválido fora das migrações.",
        "O sistema de migrações anotou que o comando foi enviado, e não que o resultado existe. IF NOT EXISTS piora: na segunda vez, ele vê o nome, aceita o índice inválido e diz que deu certo.",
      ],
      depende: "Índice válido não é índice usado. Para as consultas que importam, vale também um teste que peça o plano e confira o índice, com volume parecido com o de produção: em tabela pequena, ler tudo é a escolha certa.",
    },
    {
      pontos: [
        "O ANALYZE corrige a informação, e vale até a próxima carga. Amanhã, sem outro, o painel volta a ficar lento.",
        "O índice continua lá amanhã e quando a tabela dobrar: cada busca por nota custa quase o mesmo.",
        "Mas o índice não corrige a estimativa. O planejador continua achando que há uma linha, e pode errar em outra consulta ou quando o dia tiver muito mais pedidos.",
        "Ele também tem preço: cada pedido gravado passa a atualizar mais um índice.",
      ],
      depende: "Aqui a causa é a estimativa, então ela vem primeiro. O índice entra se, com a estimativa certa, a consulta ainda for lenta ou se outras também buscarem por nota.",
    },
    {
      pontos: [
        "O autovacuum passa de tempos em tempos, por padrão a cada minuto, e pode estar ocupado com outras tabelas. Nesse intervalo, toda consulta usa uma foto velha.",
        "Quem carregou sabe exatamente quando a distribuição mudou. O autovacuum só adivinha, contando linhas.",
        "O custo é pequeno: o ANALYZE lê uma amostra, e não a tabela inteira, e não bloqueia leituras nem gravações.",
      ],
      depende: "Em uma tabela que recebe linhas aos poucos, o autovacuum basta. E, se a carga e as leituras dela estão na mesma transação, o ANALYZE tem de ir dentro dela, antes da consulta: o autovacuum não enxerga o que não foi confirmado.",
    },
  ],
  "sem-conexoes": [
    {
      pontos: [
        "Por pouco tempo. As 30 conexões acabaram em uns 15 segundos; no mesmo ritmo, 300 acabariam em uns 2 minutos e meio. E cada conexão custa memória, mesmo parada.",
        "Uma transação esquecida que já gravou, ou que mantém uma foto antiga, impede o vacuum de limpar as versões mortas das linhas em todas as tabelas.",
        "As tabelas e os índices incham, e as consultas ficam mais lentas em partes do sistema que nunca ouviram falar do relatório.",
        "Ela ainda segura as travas que pegou. Uma migração que esbarre nela para a fila inteira.",
      ],
      depende: "Aumentar o limite é certo quando as conexões estão trabalhando e a máquina tem folga. Quando a maioria está parada, a resposta é um pool ou consertar quem as segura.",
    },
    {
      pontos: [
        "Ela atinge só o relatório, e não a loja. O dano fica com quem causou o problema.",
        "Ela aparece na hora e com nome: a mensagem diz que o papel passou do limite. Antes, quem reclamava era a loja, e a investigação começava no lugar errado.",
        "Ela põe a pressão no lugar certo. O dono do relatório agora tem um motivo para consertá-lo.",
      ],
      depende: "Se o relatório é tão crítico quanto a loja, como uma obrigação legal com prazo, o limite precisa vir com um acordo: outro horário, uma réplica de leitura ou prioridade no conserto. Avise antes de limitar, e não depois da reclamação.",
    },
    {
      pontos: [
        "O limite de quem usa passa para o PgBouncer: tamanho do pool e máximo por usuário e por banco. Quem excede espera na fila dele, em vez de ser recusado.",
        "A reserva da loja vira um pool separado para ela. Os limites do banco continuam, como última defesa, para quem se conecta direto.",
        "No modo de transação, a conexão muda de dono a cada COMMIT. Deixa de funcionar o que dura mais que isso: SET de sessão, LISTEN, travas consultivas de sessão e tabelas temporárias.",
        "Uma transação esquecida continua prendendo uma conexão do pool. O limite de tempo ainda é necessário.",
      ],
      depende: "Com muitos clientes que abrem conexões curtas, o modo de transação compensa. Com poucos serviços, cada um com um pool bem ajustado, ele é mais uma peça para operar e mais um lugar onde a fila se esconde.",
    },
  ],
};
