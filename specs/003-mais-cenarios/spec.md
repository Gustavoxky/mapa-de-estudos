# 003 · Mais três cenários

Situação: implementada · Criada em 2027-01-01 · Estende a 001

## Problema

Há um cenário só. Ele treina failover, mas as paradas mais comuns em produção têm outras causas: uma migração, um disco, uma dependência lenta.

## Requisitos

- **R1** Três cenários novos, com falhas de natureza diferente: trava, recurso que se esgota e sobrecarga que se sustenta sozinha.
- **R2** Valem todas as regras de cenário e de segurança da 001 (R10 a R17).
- **R3** A conferência aceita qualquer solução que funcione, não só a dos comandos sugeridos. Ela mede o efeito: a loja atende ou não.
- **R4** O caminho errado mais comum falha de verdade, e a conferência explica por quê.
- **R5** Cada cenário sobe sozinho ou junto com os outros, sem interferência.
- **R6** Um cenário novo são três peças: a pasta em `ambientes/`, com o `roteiro.ts`; as regras em `servidor/conferencias/`; e o teste em `testes/cenarios/`.

## Cenário 2: a migração que parou tudo

Um banco com dois milhões e meio de pedidos, a loja, um relatório que esquece transações abertas e a máquina de deploy.

| Etapa | A conferência passa quando |
|---|---|
| 1. Rodar a migração | o `ALTER TABLE` espera a trava e a loja parou de atender |
| 2. Devolver a loja | nada mais espera a trava e a loja atende |
| 3. Criar a coluna sem parar | a coluna existe e a loja atende |
| 4. Preencher e exigir | todas as linhas estão certas, o `NOT NULL` está validado e a loja atende |

## Cenário 3: o disco encheu

Um banco com disco pequeno. Um slot de replicação de um consumidor desligado retém todo o WAL.

| Etapa | A conferência passa quando |
|---|---|
| 1. Ver o banco parar | o PostgreSQL parou por falta de espaço |
| 2. Religar sem perder dados | ele voltou a responder |
| 3. Remover a causa | nenhum slot parado retém WAL, o `pg_wal` encolheu e a loja grava |
| 4. Impedir que se repita | há um limite em vigor para o que um slot retém |

## Cenário 4: a tempestade de tentativas

Uma loja que tenta de novo sem controle e um serviço de pagamento com fila sem limite. Um engasgo de 8 segundos vira uma parada permanente.

| Etapa | A conferência passa quando |
|---|---|
| 1. Provocar | o engasgo já acabou e mesmo assim a maioria dos pedidos falha |
| 2. Recuperar | pelo menos 95% dos pedidos dão certo |
| 3. Resistir | depois de um novo engasgo, sem mexer em nada, a loja se recupera em 20 segundos e ainda faz novas tentativas |

## Limites

O disco pequeno fica na memória, e por isso esse cenário pede cerca de 900 MB. O serviço de pagamento usa a imagem oficial do Python, mais um download de cerca de 45 MB.

## Cenário 5: a credencial vazou

Acrescentado depois dos outros. A senha da loja vazou, e um invasor simulado mantém uma sessão aberta, lê os clientes e deixou um superusuário que um gatilho recria. As máquinas dele não aparecem na tela: achá-las é o exercício. O script só fala com o banco do próprio cenário.

| Etapa | A conferência passa quando |
|---|---|
| 1. Conter | o primeiro endereço não lê mais os clientes e a loja grava |
| 2. Trocar a credencial | a senha vazada não entra, nenhuma sessão antiga sobrou e a loja grava |
| 3. Fechar a porta dos fundos | não há superusuário estranho nem função que o recrie, e o invasor está fora |
| 4. Reduzir o próximo estrago | o papel da loja não lê nome nem e-mail, não altera o que não precisa, e a loja grava |

## Cenário 6: apagaram os pedidos

Um `DELETE` sem `WHERE` já confirmado, com a loja gravando por cima. Há um backup completo antigo e o WAL arquivado. A recuperação é feita em outra máquina, e os dados voltam sem parar a loja. A conferência compara com a lista de pedidos que a própria loja viu confirmados.

| Etapa | A conferência passa quando |
|---|---|
| 1. Ver o estrago | faltam em produção pedidos que a loja viu confirmados |
| 2. Voltar no tempo, ao lado | a recuperação tem todos os que faltam |
| 3. Devolver sem perder os novos | nada falta em produção, os valores conferem e a loja grava |
| 4. Tornar o erro impossível | um `DELETE` sem `WHERE`, ensaiado e desfeito, não alcança pedido pago, mas alcança cancelado |

## Cenário 7: cobrou duas vezes

Um trabalhador cai entre cobrar e confirmar, e a fila entrega de novo. Trocar a ordem só troca o erro: o pedido fica sem cobrança.

| Etapa | A conferência passa quando |
|---|---|
| 1. Ver a cobrança em dobro | algum pedido tem mais de uma cobrança |
| 2. Sobreviver à próxima queda | houve queda depois do ajuste, e nenhum pedido novo tem duas cobranças nem nenhuma |
| 3. Acertar as contas | cada pedido tem exatamente uma cobrança valendo |

## Cenário 8: a consulta que ficou lenta

Dois milhões de pedidos. Um índice inválido, deixado por um `CREATE INDEX CONCURRENTLY` interrompido, e estatísticas que não conhecem os pedidos de hoje.

| Etapa | A conferência passa quando |
|---|---|
| 1. A lista de pedidos | as últimas medidas da loja ficam abaixo de 50 ms |
| 2. O painel do dia | com a importação feita, as últimas medidas ficam abaixo de 300 ms |
| 3. A importação de amanhã | 6 mil linhas bastam para o autovacuum atualizar as duas tabelas |

## Cenário 9: o certificado venceu

A rotina gravou um certificado novo no disco, sem o intermediário, e o servidor continua com o vencido na memória. As autoridades são criadas na hora, dentro do cenário.

| Etapa | A conferência passa quando |
|---|---|
| 1. Voltar a receber | quem confia só na raiz aceita o servidor, e a loja paga |
| 2. Consertar a rotina | uma renovação feita depois do script chega ao ar completa |
| 3. Trocar a raiz sem parar | servidor e loja usam só a raiz nova, sem falha de pagamento desde 15 segundos antes da troca |

## Cenário 10: vendeu o que não tinha

Uma corrida entre ler e gravar o estoque, que o `CHECK` não pega, e depois um deadlock por ordem de travas.

| Etapa | A conferência passa quando |
|---|---|
| 1. Ver a venda a mais | alguma promoção vendeu mais do que a oferta |
| 2. Fechar a corrida | a última promoção vendeu exatamente a oferta |
| 3. Dois itens, nenhum deadlock | a última promoção de kits vendeu exatamente a oferta, sem deadlock |

## Cenário 11: acabaram as conexões

Um relatório abre transações e as esquece. Sua máquina não aparece na tela, porque a correção precisa sair do banco.

| Etapa | A conferência passa quando |
|---|---|
| 1. Devolver o serviço | a loja já foi recusada e voltou a gravar |
| 2. Conter o culpado | o papel tem limite e prazo, o relatório ainda funciona e a loja grava |
| 3. Garantir lugar para a loja | com o banco lotado por um papel sem limite, a loja grava pela reserva |
