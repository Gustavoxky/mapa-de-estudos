# Guardar a página do produto em cache

aulas: system-design-2, engenharia-10
minutos: 12
decisao: mudancas

A página do produto é a mais visitada da loja e faz duas consultas por visita. Na última promoção, o banco chegou a 90% de CPU, quase tudo nela.

Agora guardamos a resposta no Redis por uma hora. Mudar o preço limpa o que estava guardado, então o preço novo aparece na hora. O estoque mostrado pode atrasar até uma hora; o produto aceitou, porque o fechamento do pedido confere de novo.

Em homologação, as consultas dessa página caíram 96%.

```diff loja/produtos.py
@@ -1,27 +1,39 @@
 """A página do produto e a mudança de preço."""
+import json
+
 from loja import descontos
+from loja.redis import cache
 
+VALIDADE = 3600
 
+
 class NaoEncontrado(Exception):
     pass
 
 
 def pagina(c, produto_id, cliente):
     """O que a página mostra. Clientes de atacado têm desconto próprio."""
+    chave = f"produto:{produto_id}"
+    guardada = cache.get(chave)
+    if guardada:
+        return json.loads(guardada)
     p = c.execute(
         "SELECT id, nome, estoque, preco_centavos FROM produtos WHERE id = %s", (produto_id,)
     ).fetchone()
     if p is None:
         raise NaoEncontrado(produto_id)
     desconto = descontos.do_cliente(c, cliente)
-    return {
+    dados = {
         "id": p.id,
         "nome": p.nome,
         "estoque": p.estoque,
         "preco_centavos": p.preco_centavos * (100 - desconto) // 100,
     }
+    cache.set(chave, json.dumps(dados), ex=VALIDADE)
+    return dados
 
 
 def mudar_preco(c, produto_id, preco_centavos):
     """Quem chama abre a transação e confirma."""
     c.execute("UPDATE produtos SET preco_centavos = %s WHERE id = %s", (preco_centavos, produto_id))
+    cache.delete(f"produto:{produto_id}")
```

```diff testes/test_produtos.py
@@ -1,5 +1,18 @@
 from loja.produtos import mudar_preco, pagina
 
 
 def test_mostra_o_preco(c, produto, cliente):
     assert pagina(c, produto.id, cliente)["preco_centavos"] == 10000
+
+
+def test_a_segunda_visita_vem_do_cache(c, produto, cliente, contar_consultas):
+    pagina(c, produto.id, cliente)
+    with contar_consultas() as consultas:
+        pagina(c, produto.id, cliente)
+    assert consultas.total == 0
+
+
+def test_mudar_o_preco_limpa_o_cache(c, produto, cliente):
+    pagina(c, produto.id, cliente)
+    mudar_preco(c, produto.id, 12000)
+    assert pagina(c, produto.id, cliente)["preco_centavos"] == 12000
```

## Achados

### impede: O desconto de um cliente aparece para todos
> chave = f"produto:{produto_id}"

O preço guardado já tem o desconto de quem visitou primeiro, e a chave só tem o produto. Um cliente de atacado com 30% abre um produto de R$ 100,00, e pela hora seguinte todo mundo vê R$ 70,00. O contrário também acontece: o atacado vê o preço cheio.

Os testes não pegam porque usam sempre o mesmo cliente.

**Saída:** guardar só o que é igual para todos, com o preço cheio, e aplicar o desconto depois de ler. Pôr o cliente na chave também corrige, mas quase ninguém aproveitaria o que outro guardou.

### impede: O preço antigo volta logo depois de limpo
> cache.delete(f"produto:{produto_id}")

Ele é apagado antes do `COMMIT`, que fica com quem chama. Uma visita nesse intervalo não acha nada no Redis, lê o preço antigo no banco, porque o novo ainda não foi confirmado, e o guarda por mais uma hora. Na página mais visitada da loja, isso não é raro.

**Saída:** apagar depois de confirmar. Ainda sobra uma janela menor: quem leu o banco antes do `COMMIT` pode gravar depois da limpeza. Uma validade curta limita esse estrago, e uma versão do produto na chave o elimina.

### sugestão: Se o Redis cair, a página cai junto
> guardada = cache.get(chave)

Antes, a página dependia só do banco. Agora um erro do Redis sobe até quem visita, mesmo com o banco saudável. Tratar o erro como "não achei" resolve, com um tempo limite curto no cliente. Mas vale combinar antes: o banco aguenta todas as visitas de volta, se foi por causa delas que o cache nasceu?

## Iscas

### O estoque fica até uma hora atrasado
> "estoque": p.estoque,

A descrição diz isso, o produto aceitou, e o fechamento confere de novo. É uma troca declarada, e não um esquecimento. Discordar é legítimo, mas a conversa é com o produto.

### Várias visitas recalculam ao mesmo tempo
> cache.set(chave, json.dumps(dados), ex=VALIDADE)

Quando a validade acaba, algumas visitas vão juntas ao banco. Uma trava evitaria isso, mas são consultas curtas, e cada produto vence na sua hora. Ela faria falta se o cálculo fosse caro.
