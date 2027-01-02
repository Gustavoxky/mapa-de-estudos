# Paginar os pedidos por cursor

aulas: arquitetura-5, engenharia-10
minutos: 12
decisao: aprovar

A lista de pedidos usa `OFFSET`. Para clientes com muitos pedidos, as últimas páginas levam segundos, e um pedido novo no meio da leitura faz um item aparecer duas vezes.

Agora cada página devolve um cursor, e a próxima continua a partir dele. A lista só é usada pela nossa tela de pedidos, que já foi adaptada em outro PR e sai junto. A migração roda antes, em uma etapa separada.

A função passou a devolver a página e o cursor. Não há mais como pular direto para a página 7; o produto confirmou que ninguém usa isso.

```diff migracoes/0143_pedidos_por_cliente.sql
@@ -0,0 +1,2 @@
+-- sem transação: CONCURRENTLY não aceita uma
+CREATE INDEX CONCURRENTLY pedidos_cliente_recentes ON pedidos (cliente_id, criado_em DESC, id DESC);
```

```diff loja/listagem.py
@@ -1,10 +1,36 @@
+import base64
+import json
+from datetime import datetime
+
 POR_PAGINA = 50
 
 
-def listar(c, cliente_id, pagina=1):
-    """Os pedidos de um cliente, dos mais novos aos mais antigos."""
-    return c.execute(
-        "SELECT id, total_centavos, criado_em FROM pedidos WHERE cliente_id = %s"
-        " ORDER BY criado_em DESC LIMIT %s OFFSET %s",
-        (cliente_id, POR_PAGINA, (pagina - 1) * POR_PAGINA),
+class CursorInvalido(ValueError):
+    """A rota responde 400."""
+
+
+def listar(c, cliente_id, cursor=None):
+    """Uma página dos pedidos de um cliente, dos mais novos aos mais antigos, e o cursor da próxima."""
+    filtro, valores = "", [cliente_id]
+    if cursor is not None:
+        filtro = "AND (criado_em, id) < (%s, %s)"
+        valores += abrir(cursor)
+    linhas = c.execute(
+        f"SELECT id, total_centavos, criado_em FROM pedidos WHERE cliente_id = %s {filtro}"
+        " ORDER BY criado_em DESC, id DESC LIMIT %s",
+        [*valores, POR_PAGINA + 1],
     ).fetchall()
+    pagina = linhas[:POR_PAGINA]
+    return pagina, fechar(pagina[-1]) if len(linhas) > POR_PAGINA else None
+
+
+def fechar(pedido):
+    return base64.urlsafe_b64encode(json.dumps([pedido.criado_em.isoformat(), pedido.id]).encode()).decode()
+
+
+def abrir(cursor):
+    try:
+        criado_em, numero = json.loads(base64.urlsafe_b64decode(cursor))
+        return [datetime.fromisoformat(criado_em), int(numero)]
+    except (ValueError, TypeError) as e:
+        raise CursorInvalido("Cursor inválido.") from e
```

```diff testes/test_listagem.py
@@ -1,8 +1,31 @@
-from loja.listagem import listar
+import pytest
 
+from loja.listagem import CursorInvalido, listar
 
-def test_mais_novos_primeiro(c, criar_pedidos):
-    criar_pedidos(cliente=1, quantos=60)
-    primeira, segunda = listar(c, 1), listar(c, 1, pagina=2)
-    assert [len(primeira), len(segunda)] == [50, 10]
-    assert primeira[0].criado_em > segunda[0].criado_em
+
+def todas(c, cliente):
+    cursor, paginas = None, []
+    while True:
+        pagina, cursor = listar(c, cliente, cursor)
+        paginas.append([p.id for p in pagina])
+        if cursor is None:
+            return paginas
+
+
+def test_percorre_tudo_sem_repetir(c, criar_pedidos):
+    ids = criar_pedidos(cliente=1, quantos=120)
+    assert [len(p) for p in todas(c, 1)] == [50, 50, 20]
+    assert sum(todas(c, 1), []) == ids[::-1]
+
+
+def test_pedido_novo_no_meio_da_leitura_nao_desloca(c, criar_pedidos):
+    ids = criar_pedidos(cliente=1, quantos=60)
+    _, cursor = listar(c, 1)
+    criar_pedidos(cliente=1, quantos=5)
+    assert [p.id for p in listar(c, 1, cursor)[0]] == ids[9::-1]
+
+
+@pytest.mark.parametrize("cursor", ["", "x", "bnVsbA==", "WzEsIDJd"])
+def test_recusa_cursor_estragado(c, cursor):
+    with pytest.raises(CursorInvalido):
+        listar(c, 1, cursor)
```

## Achados

### sugestão: Falta um teste com horários iguais
> ids = criar_pedidos(cliente=1, quantos=120)

O desempate por `id` existe para pedidos criados no mesmo instante, e nenhum teste cria dois assim. O código está certo, mas alguém pode tirar o `id` da comparação, e tudo continuaria passando.

### sugestão: Conferir o índice depois da migração
> CREATE INDEX CONCURRENTLY pedidos_cliente_recentes

Se a criação for interrompida, o índice fica inválido e a consulta continua lenta, mesmo com ele aparecendo na tabela. Vale uma linha no roteiro da publicação para olhar `indisvalid`. Não é motivo para segurar este PR.

## Iscas

### Um f-string montando SQL
> f"SELECT id, total_centavos, criado_em FROM pedidos WHERE cliente_id = %s {filtro}"

`filtro` só pode ser vazio ou o texto fixo escrito logo acima. Tudo o que vem de fora passa por parâmetro. Vale olhar com atenção, e a resposta é que não há injeção.

### O cursor não é assinado
> criado_em, numero = json.loads(base64.urlsafe_b64decode(cursor))

Qualquer um pode decifrá-lo e escrever outro. O que ganharia? Só começar a lista de outro ponto: o filtro por `cliente_id` continua na consulta, fora do cursor. Assiná-lo só acrescentaria uma chave para cuidar.

### Comparar duas colunas de uma vez
> filtro = "AND (criado_em, id) < (%s, %s)"

Parece um erro de digitação, e é SQL comum: compara a data e, no empate, o `id`. Combina com a ordem da consulta, e o PostgreSQL usa o índice novo direto no ponto certo.

### Pedir 51 linhas
> [*valores, POR_PAGINA + 1],

Não é um engano de conta. A linha a mais diz se existe outra página, sem contar todos os pedidos, e é cortada antes de devolver.
