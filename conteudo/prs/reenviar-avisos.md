# Insistir nos avisos que falham

aulas: arquitetura-8, engenharia-10
minutos: 15
decisao: mudancas

Quando o sistema de um cliente fica fora do ar por alguns segundos, perdemos o aviso: ele vai direto para `falhou`, e alguém do suporte reenvia à mão. Na última semana foram 340.

Agora tentamos até 5 vezes, com espera crescente, e só então desistimos. Erros do cliente não são repetidos. Cada aviso também leva um número, que os clientes pediram para descartar repetidos.

Testes novos para os dois casos. Tudo passando.

```diff loja/avisos.py
@@ -1,30 +1,42 @@
 """Avisa os sistemas dos clientes quando um pedido muda."""
+import time
+import uuid
+
 import requests
 
 from loja.assinatura import assinar
 from loja.banco import conexao
 
 LOTE = 100
+TENTATIVAS = 5
 
 
 def enviar_pendentes():
     """Chamada a cada minuto, em cada cópia do serviço."""
     with conexao() as c:
         avisos = c.execute(
             "SELECT id, url, corpo FROM avisos WHERE situacao = 'pendente'"
             " ORDER BY id LIMIT %s FOR UPDATE SKIP LOCKED", (LOTE,)
         ).fetchall()
         for aviso in avisos:
             situacao = "enviado" if enviar(aviso) else "falhou"
             c.execute("UPDATE avisos SET situacao = %s WHERE id = %s", (situacao, aviso.id))
 
 
 def enviar(aviso):
-    try:
-        r = requests.post(aviso.url, data=aviso.corpo, timeout=3, headers={
-            "Content-Type": "application/json",
-            "X-Assinatura": assinar(aviso.corpo),
-        })
-    except requests.RequestException:
-        return False
-    return r.ok
+    """Tenta até 5 vezes, esperando 1, 2, 4 e 8 segundos entre uma e outra."""
+    for tentativa in range(TENTATIVAS):
+        if tentativa:
+            time.sleep(2 ** (tentativa - 1))
+        try:
+            r = requests.post(aviso.url, data=aviso.corpo, timeout=3, headers={
+                "Content-Type": "application/json",
+                "X-Assinatura": assinar(aviso.corpo),
+                # quem recebe usa o número para descartar repetidos
+                "X-Aviso": str(uuid.uuid4()),
+            })
+        except requests.RequestException:
+            continue
+        if r.status_code < 500:  # erro do cliente não melhora com insistência
+            return True
+    return False
```

```diff testes/test_avisos.py
@@ -1,16 +1,29 @@
 from types import SimpleNamespace
 
 from loja import avisos
 
 AVISO = SimpleNamespace(id=1, url="https://cliente.exemplo/avisos", corpo="{}")
 
 
 def responder(monkeypatch, *codigos):
     fila = [SimpleNamespace(status_code=n, ok=n < 400) for n in codigos]
     monkeypatch.setattr(avisos.requests, "post", lambda *a, **k: fila.pop(0))
     return fila
 
 
 def test_envia(monkeypatch):
     responder(monkeypatch, 200)
     assert avisos.enviar(AVISO)
+
+
+def test_insiste_quando_o_cliente_esta_fora(monkeypatch):
+    monkeypatch.setattr(avisos.time, "sleep", lambda s: None)
+    fila = responder(monkeypatch, 503, 503, 200)
+    assert avisos.enviar(AVISO)
+    assert fila == []
+
+
+def test_nao_insiste_em_erro_do_cliente(monkeypatch):
+    fila = responder(monkeypatch, 400, 200)
+    avisos.enviar(AVISO)
+    assert len(fila) == 1
```

## Achados

### impede: A espera acontece com a transação aberta
> time.sleep(2 ** (tentativa - 1))

`enviar` roda dentro do `with conexao()`, com as linhas do lote travadas. Um cliente fora do ar leva 5 × 3 segundos de limite mais 15 de espera: 30 segundos. Um lote com 100 avisos dele segura uma conexão e uma transação por **50 minutos**, e os avisos de outros clientes no mesmo lote ficam atrás. Se o processo cair no fim, tudo é desfeito, e os que já tinham saído saem de novo.

**Saída:** guardar no banco o número de tentativas e a hora da próxima. Cada rodada tenta uma vez só, e a espera não ocupa ninguém.

### impede: Uma recusa do cliente vira "enviado"
> if r.status_code < 500:

Não insistir em um 400 está certo. Devolver `True` não está: 404, 401 e 429 passam a ser gravados como `enviado`, e o aviso some sem ninguém saber. Antes, `r.ok` os marcava como `falhou`. O 429, aliás, pede justamente para tentar mais tarde.

O teste novo não mostra isso: ele confere que não houve segunda tentativa, mas ignora o que `enviar` devolveu.

**Saída:** três resultados, e não dois: enviado, recusado e tentar depois.

### impede: O número muda a cada tentativa
> "X-Aviso": str(uuid.uuid4()),

O número serve para o cliente descartar repetidos, mas é sorteado dentro do laço. Se ele processou o aviso e a resposta se perdeu, a segunda tentativa chega com outro número e é processada de novo. Agora que insistimos, isso vai acontecer mais.

**Saída:** usar `aviso.id`, que já existe e é o mesmo em todas as tentativas.

### sugestão: Todos voltam ao mesmo tempo
> TENTATIVAS = 5

Sem um sorteio na espera, as cópias do serviço tendem a insistir juntas com o cliente que acabou de voltar. E 15 segundos cobrem um engasgo, mas não uma publicação de dois minutos. Vale perguntar de onde veio o número 5.

## Iscas

### Ler a fila com SKIP LOCKED em várias cópias
> " ORDER BY id LIMIT %s FOR UPDATE SKIP LOCKED", (LOTE,)

Parece que duas cópias pegariam os mesmos avisos. É o contrário: cada uma pula o que a outra travou. O problema é por quanto tempo a trava dura, e não a trava.

### O continue depois de um erro de rede
> except requests.RequestException:

Ele não engole o erro: depois da última tentativa, a função devolve `False`, e o aviso fica como `falhou`. Um registro em log ajudaria, mas nada se perde aqui.
