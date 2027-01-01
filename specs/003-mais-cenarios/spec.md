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
