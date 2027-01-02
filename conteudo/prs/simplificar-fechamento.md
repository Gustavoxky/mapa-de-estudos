# Simplificar o fechamento do pedido

aulas: engenharia-3, futuro-1, engenharia-10
minutos: 18
decisao: mudancas

`fechar` tinha uma função só para tudo, e cada mudança dava medo. Pedi a um agente de IA para dividi-la em partes pequenas, com nomes claros, e revisei o resultado.

Não muda nenhum comportamento: a entrada, a saída e as mensagens são as mesmas. Os testes passaram de dois para cinco. Em um deles ajustei um arredondamento de um centavo.

```diff loja/fechamento.py
@@ -1,42 +1,58 @@
 """Fecha o carrinho e cria o pedido."""
+from dataclasses import dataclass
 
 LIMITE_PADRAO = 500_000
 
 
 class PedidoRecusado(Exception):
     pass
 
 
+@dataclass(frozen=True)
+class Item:
+    produto: int
+    quantidade: int
+
+    def __post_init__(self):
+        if self.quantidade <= 0:
+            raise PedidoRecusado("Quantidade inválida.")
+
+
 def fechar(c, cliente, itens, cupom=None):
     """itens: [{"produto": 7, "quantidade": 2}]. Devolve o id do pedido.
 
     Quem chama abre a transação; se o pedido for recusado, ela é desfeita.
     """
     if not itens:
         raise PedidoRecusado("Carrinho vazio.")
-    total = 0
-    # sempre nesta ordem: ver o incidente de março
-    for item in sorted(itens, key=lambda i: i["produto"]):
-        if item["quantidade"] <= 0:
-            raise PedidoRecusado("Quantidade inválida.")
-        p = c.execute(
-            "SELECT preco_centavos, estoque FROM produtos WHERE id = %s FOR UPDATE", (item["produto"],)
-        ).fetchone()
-        if p is None or p.estoque < item["quantidade"]:
-            raise PedidoRecusado("Sem estoque.")
-        c.execute(
-            "UPDATE produtos SET estoque = estoque - %s WHERE id = %s", (item["quantidade"], item["produto"])
-        )
-        valor = p.preco_centavos * item["quantidade"]
-        if cupom is not None:
-            valor = valor - valor * cupom.por_cento // 100
-        total = total + valor
-    if cliente.limite_centavos is not None:
-        limite = cliente.limite_centavos
-    else:
-        limite = LIMITE_PADRAO
+    subtotal = sum(_reservar(c, Item(i["produto"], i["quantidade"])) for i in itens)
+    total = _com_desconto(subtotal, cupom)
+    _conferir_limite(cliente, total)
+    return _gravar(c, cliente, total)
+
+
+def _reservar(c, item):
+    """Tira do estoque e devolve o valor do item, sem desconto."""
+    p = c.execute(
+        "SELECT preco_centavos, estoque FROM produtos WHERE id = %s FOR UPDATE", (item.produto,)
+    ).fetchone()
+    if p is None or p.estoque < item.quantidade:
+        raise PedidoRecusado("Sem estoque.")
+    c.execute("UPDATE produtos SET estoque = estoque - %s WHERE id = %s", (item.quantidade, item.produto))
+    return p.preco_centavos * item.quantidade
+
+
+def _com_desconto(valor, cupom):
+    return valor - valor * cupom.por_cento // 100 if cupom else valor
+
+
+def _conferir_limite(cliente, total):
+    limite = cliente.limite_centavos or LIMITE_PADRAO
     if total > limite:
         raise PedidoRecusado("Acima do limite do cliente.")
+
+
+def _gravar(c, cliente, total):
     return c.execute(
         "INSERT INTO pedidos (cliente_id, total_centavos) VALUES (%s, %s) RETURNING id", (cliente.id, total)
     ).fetchone().id
```

```diff testes/test_fechamento.py
@@ -1,14 +1,29 @@
 import pytest
 
 from loja.fechamento import PedidoRecusado, fechar
 
 
 def test_cupom(c, cliente, produtos, cupom, total):
     # dois produtos de R$ 19,99 com 15% de desconto
     pedido = fechar(c, cliente, [{"produto": p.id, "quantidade": 1} for p in produtos], cupom(15))
-    assert total(pedido) == 3400
+    assert total(pedido) == 3399
 
 
 def test_sem_estoque(c, cliente, produtos):
     with pytest.raises(PedidoRecusado):
         fechar(c, cliente, [{"produto": produtos[0].id, "quantidade": 999}])
+
+
+def test_carrinho_vazio(c, cliente):
+    with pytest.raises(PedidoRecusado):
+        fechar(c, cliente, [])
+
+
+def test_quantidade_invalida(c, cliente, produtos):
+    with pytest.raises(PedidoRecusado):
+        fechar(c, cliente, [{"produto": produtos[0].id, "quantidade": 0}])
+
+
+def test_acima_do_limite(c, cliente, produtos):
+    with pytest.raises(PedidoRecusado):
+        fechar(c, cliente._replace(limite_centavos=100), [{"produto": produtos[0].id, "quantidade": 1}])
```

## Achados

### impede: Dois pedidos passam a se travar
> subtotal = sum(_reservar(c, Item(i["produto"], i["quantidade"])) for i in itens)

O `sorted` sumiu, junto com o comentário sobre o incidente de março. Cada produto fica travado até o fim da transação. Se um carrinho tem os produtos 1 e 2 e outro tem 2 e 1, cada um segura o que o outro espera, e o PostgreSQL cancela um deles com `deadlock detected`. Os testes não veem, porque fecham um pedido por vez.

**Saída:** voltar com a ordem e trocar o comentário por um que diga o motivo. Um teste com dois carrinhos ao mesmo tempo impede que ela suma de novo.

### impede: Cliente bloqueado ganha o limite padrão
> limite = cliente.limite_centavos or LIMITE_PADRAO

Para `or`, zero é o mesmo que vazio. Um cliente com limite 0, que não podia comprar nada, agora pode comprar até R$ 5.000,00. O código antigo perguntava `is not None`, mais comprido e certo.

**Saída:** voltar à comparação com `None` e testar o limite zero.

### impede: O teste mudou para aceitar outro valor
> assert total(pedido) == 3399

O desconto era calculado por item, e agora é sobre a soma. O arredondamento muda, e o total muda um centavo ou mais. Talvez a conta nova até seja melhor, mas é outra regra: o valor deixa de bater com quem soma item por item, como uma nota fiscal.

Em um PR que diz não mudar nada, **um valor esperado que muda é o primeiro lugar para olhar**.

**Saída:** voltar ao desconto por item. Se a regra deve mudar, que seja em outro PR, decidido por quem cuida dela.

### sugestão: Testes antes, divisão depois
> def test_acima_do_limite(c, cliente, produtos):

Os testes novos foram escritos para o código novo, então confirmam o que ele faz, e não o que o antigo fazia. Em um primeiro PR, eles rodariam contra a função antiga. No segundo, a divisão entraria sem tocar em nenhum teste.

## Iscas

### A conferência da quantidade sumiu do laço
> if self.quantidade <= 0:

Ela foi para o `Item`, que não pode nem ser criado com quantidade inválida. A exceção e a mensagem são as mesmas.

### O estoque sai antes de conferir o limite
> c.execute("UPDATE produtos SET estoque = estoque - %s WHERE id = %s"

Se o limite recusar, o estoque já foi reduzido, mas dentro da mesma transação, que quem chama desfaz. O código antigo fazia na mesma ordem.
