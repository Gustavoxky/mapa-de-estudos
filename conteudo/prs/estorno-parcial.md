# Estorno parcial no painel

aulas: pentest-15, engenharia-10
minutos: 15
decisao: mudancas

O atendimento precisa devolver parte do valor quando só um item vem com defeito. Hoje só dá para estornar o pedido inteiro, pelo site do banco.

A rota nova recebe o valor em centavos e devolve quanto ainda pode ser estornado. A soma dos estornos nunca passa do total do pedido. Cada estorno guarda quem fez.

Testei no ambiente de homologação: um estorno, dois estornos e um acima do total, que é recusado.

```diff migracoes/0142_estornos.sql
@@ -0,0 +1,8 @@
+CREATE TABLE estornos (
+  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
+  pedido_id bigint NOT NULL REFERENCES pedidos,
+  valor_centavos bigint NOT NULL,
+  atendente text NOT NULL,
+  criado_em timestamptz NOT NULL DEFAULT now()
+);
+CREATE INDEX estornos_pedido ON estornos (pedido_id);
```

```diff loja/estornos.py
@@ -0,0 +1,25 @@
+from loja import banco_externo
+
+
+class EstornoRecusado(Exception):
+    pass
+
+
+def estornar(c, pedido_id, valor_centavos, atendente):
+    """Devolve parte do que o cliente pagou. A soma dos estornos não passa do total do pedido."""
+    pedido = c.execute(
+        "SELECT id, total_centavos, cobranca FROM pedidos WHERE id = %s", (pedido_id,)
+    ).fetchone()
+    if pedido is None:
+        raise EstornoRecusado("Pedido não encontrado.")
+    devolvido = c.execute(
+        "SELECT coalesce(sum(valor_centavos), 0) AS total FROM estornos WHERE pedido_id = %s", (pedido_id,)
+    ).fetchone().total
+    if devolvido + valor_centavos > pedido.total_centavos:
+        raise EstornoRecusado("O valor passa do que o cliente pagou.")
+    banco_externo.estornar(pedido.cobranca, valor_centavos)
+    c.execute(
+        "INSERT INTO estornos (pedido_id, valor_centavos, atendente) VALUES (%s, %s, %s)",
+        (pedido_id, valor_centavos, atendente),
+    )
+    return pedido.total_centavos - devolvido - valor_centavos
```

```diff loja/painel.py
@@ -1,14 +1,29 @@
 from flask import Blueprint, g, jsonify, request
 
 from loja.acesso import exige
 from loja.banco import conexao
+from loja.estornos import EstornoRecusado, estornar
 from loja.pedidos import buscar
 
 painel = Blueprint("painel", __name__, url_prefix="/painel")
 
 
 @painel.get("/pedidos/<int:pedido_id>")
 @exige("atendimento")
 def ver_pedido(pedido_id):
     with conexao() as c:
         return jsonify(buscar(c, pedido_id))
+
+
+@painel.post("/pedidos/<int:pedido_id>/estornos")
+@exige("atendimento")
+def criar_estorno(pedido_id):
+    valor = request.get_json()["valor_centavos"]
+    if not isinstance(valor, int):
+        return jsonify(erro="O valor precisa ser um número inteiro de centavos."), 400
+    try:
+        with conexao() as c:
+            resta = estornar(c, pedido_id, valor, g.usuario)
+    except EstornoRecusado as e:
+        return jsonify(erro=str(e)), 409
+    return jsonify(resta_centavos=resta), 201
```

## Achados

### impede: Aceita valor negativo
> if devolvido + valor_centavos > pedido.total_centavos:

Nenhuma linha está errada: falta uma regra. Em um pedido de R$ 100,00, um estorno de **-5.000** centavos passa na conferência e é gravado. A soma devolvida fica negativa, e em seguida um estorno de R$ 150,00 também passa.

**Saída:** recusar o que não for maior que zero, na função e também com um `CHECK (valor_centavos > 0)` na tabela, que vale para qualquer código futuro.

### impede: Dois cliques estornam duas vezes
> "SELECT id, total_centavos, cobranca FROM pedidos WHERE id = %s", (pedido_id,)

Os dois pedidos leem a mesma soma, os dois passam na conferência, e o banco recebe duas ordens do valor inteiro. Basta um clique duplo ou o navegador repetir o envio.

**Saída:** `FOR UPDATE` na linha do pedido faz o segundo esperar e ler a soma nova. Para dois estornos parciais iguais, que cabem no total, só a trava não basta: a tela precisa mandar uma chave por tentativa.

### impede: O dinheiro sai antes do registro
> banco_externo.estornar(pedido.cobranca, valor_centavos)

Se algo falhar entre a chamada e o `COMMIT`, o banco já devolveu e a tabela não sabe. Quem atende vê um erro, tenta de novo, e o cliente recebe em dobro. Um tempo esgotado na chamada tem o mesmo efeito: não se sabe se ela valeu.

**Saída:** gravar o estorno como `pedido` e confirmar, chamar o banco com uma chave de idempotência tirada do `id` dele e então marcar como `feito`. Uma rotina confere os que ficaram no meio.

### sugestão: O valor restante sai como texto
> return pedido.total_centavos - devolvido - valor_centavos

No PostgreSQL, a soma de uma coluna `bigint` é `numeric`, que chega ao Python como `Decimal`, e o Flask o escreve no JSON como texto: `"7000"`, e não `7000`. Na tela, `"7000" + 500` vira `"7000500"`. Um `::bigint` na consulta resolve.

### sugestão: Sem teste para uma regra que mexe com dinheiro
> def estornar(c, pedido_id, valor_centavos, atendente):

Os três casos foram testados à mão, e ninguém vai repeti-los na próxima mudança. Os que faltam são os que mais custam: zero, negativo e dois ao mesmo tempo.

### curiosidade: Qualquer atendente, qualquer valor?
> def criar_estorno(pedido_id):

Não é um defeito, e sim uma pergunta para quem pediu: um estorno de R$ 5.000,00 deveria precisar de uma segunda pessoa?

## Iscas

### O índice sem CONCURRENTLY
> CREATE INDEX estornos_pedido ON estornos (pedido_id);

Em uma tabela grande e em uso, ele pararia as gravações. Esta acabou de ser criada, está vazia e ninguém a usa: o índice comum é imediato, e ainda pode ficar na mesma transação.

### Não confere de quem é o pedido
> @painel.post("/pedidos/<int:pedido_id>/estornos")

No site do cliente seria uma falha grave. Aqui é o painel, e `@exige("atendimento")` é a regra certa: quem atende cuida dos pedidos de todos. A rota vizinha faz igual.
