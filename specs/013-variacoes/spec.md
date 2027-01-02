# 013: o mesmo alerta, outra causa

Situação: pronta, com as 6 causas.

Cada incidente do plantão tem sempre o mesmo defeito. Com a revisão espaçada, a pessoa reencontra o alerta e lembra a resposta, em vez de diagnosticar.

## Requisitos

- **R1.** Um alerta pode ter mais de uma causa. O texto do alerta, a meta e as máquinas são idênticos em todas: nada na tela diz qual é.
- **R2.** As causas de um alerta usam o mesmo ambiente. Ambientes diferentes se denunciariam pelo nome das máquinas.
- **R3.** Cada causa conta como um incidente: tem conferência, resumo, pontos de relatório e progresso próprios. O sorteio prefere as não resolvidas e evita repetir o ambiente da última vez.
- **R4.** O conserto esperado de uma causa não resolve as outras: um teste aplica os das outras, juntos, e o plantão recusa. Medidas mais amplas, como tirar o acesso do relatório, podem servir a mais de uma. Na lista lenta, um índice completo novo também resolve o inválido.
- **R5.** O roteiro normal do cenário não muda. Se as máquinas no ar são de uma variação, a página do cenário diz isso e pede para apagá-las antes, sem contar a causa.
- **R6.** Só sobe uma variação declarada no projeto. O pedido escolhe um nome da lista, que nunca vira parte de um comando.
- **R7.** No fim de uma variação, a tela não oferece "Continuar pelo roteiro", que trata de outra causa. Oferece a aula e o cenário para outra hora.
- **R8.** Plantões já resolvidos continuam valendo, como a causa original.

## Primeiras variações

| Alerta | Hoje | Novas causas |
|---|---|---|
| A loja parou de gravar, com o processador do banco ocioso (`sem-conexoes`) | Conexões esgotadas | **Trava esquecida:** o relatório trava a tabela e deixa a transação aberta. **Só leitura:** o papel da loja ficou com `default_transaction_read_only` depois de uma manutenção. |
| A lista de pedidos demora (`consulta-lenta`) | Índice inválido | **Ajuste esquecido:** o papel da loja está proibido de usar índices, então o plano é rápido para quem investiga e lento para ela. **Índice parcial:** ele só cobre os pedidos antigos, e a consulta não pode usá-lo. |
| A loja fica sem recibos de tempos em tempos, sem erro nos logs (`processo-some`) | Falta de memória | **Vigia apressado:** um verificador com limite curto demais mata o processo; o código também é 137, mas o kernel não registra falta de memória. **Travamento:** uma tarefa periódica prende o processo, que nunca morre. |

São 6 causas novas: o plantão passa de 11 para 17 incidentes.

Cada par força uma distinção que aparece no trabalho: conexão recusada, conexão esperando ou escrita proibida; plano ruim para todos ou só para um papel; processo morto pelo kernel, morto por alguém ou apenas parado.

## Fora desta versão

Sortear números e nomes dentro da mesma causa, e variações nos cenários com roteiro.
