# Tornar obrigatória a moeda do pedido

aulas: arquitetura-10, engenharia-10
minutos: 12
decisao: aprovar

A coluna `moeda` existe desde a semana passada, e todo pedido novo já a preenche. Faltam os antigos, uns 80 milhões, e impedir que ela volte a ficar vazia.

Antes de a coluna existir, só vendíamos em real; conferi com o financeiro. O preenchimento roda primeiro, de madrugada. Quando ele terminar, entram as três migrações, uma por vez.

Ensaiei em uma cópia de produção, com a carga de um dia gravada. Nenhum pedido esperou mais de 40 ms. O PostgreSQL é o 16.

```diff ferramentas/preencher_moeda.py
@@ -0,0 +1,24 @@
+"""Preenche a moeda dos pedidos antigos. Pode parar e recomeçar a qualquer momento."""
+import time
+
+from loja.banco import conexao
+
+LOTE = 5000
+
+
+def preencher(pausa=0.1):
+    ultimo = 0
+    while ultimo is not None:
+        with conexao() as c:
+            ultimo = c.execute(
+                "WITH lote AS (SELECT id FROM pedidos WHERE id > %s ORDER BY id LIMIT %s),"
+                " mudou AS (UPDATE pedidos p SET moeda = 'BRL' FROM lote"
+                "           WHERE p.id = lote.id AND p.moeda IS NULL)"
+                " SELECT max(id) AS ultimo FROM lote",
+                (ultimo, LOTE),
+            ).fetchone().ultimo
+        time.sleep(pausa)
+
+
+if __name__ == "__main__":
+    preencher()
```

```diff migracoes/0150_moeda_conferir.sql
@@ -0,0 +1,3 @@
+-- Cada arquivo roda em uma transação. Se o tempo da trava acabar, a ferramenta tenta de novo.
+SET LOCAL lock_timeout = '2s';
+ALTER TABLE pedidos ADD CONSTRAINT pedidos_moeda_cheia CHECK (moeda IS NOT NULL) NOT VALID;
```

```diff migracoes/0151_moeda_validar.sql
@@ -0,0 +1,3 @@
+-- Lê a tabela inteira: uns 4 minutos em produção.
+SET LOCAL lock_timeout = '2s';
+ALTER TABLE pedidos VALIDATE CONSTRAINT pedidos_moeda_cheia;
```

```diff migracoes/0152_moeda_obrigatoria.sql
@@ -0,0 +1,3 @@
+SET LOCAL lock_timeout = '2s';
+ALTER TABLE pedidos ALTER COLUMN moeda SET NOT NULL;
+ALTER TABLE pedidos DROP CONSTRAINT pedidos_moeda_cheia;
```

## Achados

### sugestão: A ordem só está na descrição
> CHECK (moeda IS NOT NULL) NOT VALID;

`NOT VALID` deixa de conferir o que já existe, mas vale para qualquer gravação dali em diante. Se esta migração rodar antes de o preenchimento terminar, mudar a situação de um pedido antigo passa a falhar. A descrição traz a ordem certa, e ela merece estar também no arquivo, que é o que alguém vai ler às três da manhã.

### sugestão: O preenchimento não mostra onde está
> time.sleep(pausa)

São uns 16 mil lotes, quase meia hora só de pausas. Uma linha de log com o último `id` diz se ele anda e quanto falta. Recomeçar do zero não estraga nada, mas relê tudo.

### curiosidade: No PostgreSQL 18 são menos passos
> ALTER TABLE pedidos ADD CONSTRAINT pedidos_moeda_cheia

A partir dele, a própria restrição `NOT NULL` aceita `NOT VALID`, e o `CHECK` provisório deixa de ser preciso. No 16, o caminho é este.

## Iscas

### SET NOT NULL em uma tabela de 80 milhões
> ALTER TABLE pedidos ALTER COLUMN moeda SET NOT NULL;

Sozinho, ele leria a tabela inteira com tudo travado. Aqui não lê: desde a versão 12, o PostgreSQL aproveita um `CHECK` já validado que prove a mesma coisa. É para isso que a restrição provisória existe, e por isso ela só sai na linha seguinte.

### Quatro minutos validando
> ALTER TABLE pedidos VALIDATE CONSTRAINT pedidos_moeda_cheia;

A leitura é longa, mas a trava é fraca: inclusões e mudanças continuam durante a validação. O que ela segura são outras mudanças na estrutura da tabela.

### Um UPDATE que ninguém usa
> " mudou AS (UPDATE pedidos p SET moeda = 'BRL' FROM lote"

Nada lê `mudou`, e parece que ele não vai rodar. No PostgreSQL, uma gravação dentro do `WITH` roda sempre, até o fim. Já uma consulta que ninguém lê, essa sim, seria pulada.

### Avança pelo id, e não pelo que falta
> SELECT id FROM pedidos WHERE id > %s ORDER BY id LIMIT %s

Procurar sempre os próximos com `moeda IS NULL` parece mais direto, mas sem um índice cada lote releria os já feitos desde o começo. Pelo `id`, cada lote custa o mesmo, e buracos na numeração não atrapalham.
