# Exercícios com correção automática

## [maior-soma] A melhor sequência de dias
fácil · Algoritmos · engenharia-4

Escreva `maior_soma(nums, k)`, que devolve a maior soma de `k` valores seguidos. Se a lista tiver menos de `k` valores, devolva `None`.

Exemplo: em `[2, 1, 5, 1, 3]` com `k = 2`, a resposta é 6, de `5 + 1`.

```python inicio
def maior_soma(nums, k):
    ...
```
```python solucao
def maior_soma(nums, k):
    if len(nums) < k:
        return None
    soma = melhor = sum(nums[:k])
    for i in range(k, len(nums)):
        soma += nums[i] - nums[i - k]      # entra um, sai outro
        melhor = max(melhor, soma)
    return melhor
```
```python testes
maior_soma([2, 1, 5, 1, 3], 2) → 6
maior_soma([4], 1) → 4
maior_soma([1, 2], 3) → None
maior_soma([-5, -2, -9], 2) → -7
maior_soma(list(range(100_000)), 50_000) → 3_749_975_000
```
- Somar cada janela do zero repete quase todo o trabalho. O que muda de uma janela para a seguinte?
- Entra um valor pela direita e sai um pela esquerda.
- Comece o melhor resultado com a primeira janela, e não com zero: os valores podem ser negativos.

## [parenteses] Tudo que abre, fecha
fácil · Algoritmos · engenharia-4

Escreva `balanceado(texto)`, que diz se `()`, `[]` e `{}` estão bem fechados e na ordem certa. Ignore os outros caracteres.

```python inicio
def balanceado(texto):
    ...
```
```python solucao
def balanceado(texto):
    pares = {")": "(", "]": "[", "}": "{"}
    abertos = []
    for c in texto:
        if c in pares.values():
            abertos.append(c)
        elif c in pares and (not abertos or abertos.pop() != pares[c]):
            return False
    return not abertos
```
```python testes
balanceado("f(a[0], {1})") → True
balanceado("([)]") → False
balanceado("((") → False
balanceado(")") → False
balanceado("") → True
```
- Contar quantos abrem e quantos fecham não basta: `([)]` tem a contagem certa.
- O último que abriu é o primeiro que precisa fechar. Que estrutura funciona assim?
- Lembre dos dois fins ruins: fechar sem ter aberto e terminar com algo aberto.

## [anagramas] Palavras com as mesmas letras
fácil · Algoritmos · engenharia-4

Escreva `agrupar(palavras)`, que junta as palavras formadas pelas mesmas letras. Mantenha a ordem em que os grupos e as palavras aparecem.

```python inicio
def agrupar(palavras):
    ...
```
```python solucao
def agrupar(palavras):
    grupos = {}
    for p in palavras:
        grupos.setdefault("".join(sorted(p)), []).append(p)
    return list(grupos.values())
```
```python testes
agrupar(["amor", "roma", "sol", "ramo", "los"]) → [["amor", "roma", "ramo"], ["sol", "los"]]
agrupar([]) → []
agrupar(["aab", "abb"]) → [["aab"], ["abb"]]
```
- Procure algo que seja igual para todas as palavras de um grupo e diferente entre grupos.
- As letras ordenadas servem de chave de um dicionário.

## [mesclar-intervalos] Horários que se cruzam
médio · Algoritmos · engenharia-4

Uma agenda tem reservas `(início, fim)` em qualquer ordem. Escreva `mesclar(reservas)`, que junta as que se cruzam ou se encostam e devolve o resultado em ordem.

```python inicio
def mesclar(reservas):
    ...
```
```python solucao
def mesclar(reservas):
    juntas = []
    for inicio, fim in sorted(reservas):
        if juntas and inicio <= juntas[-1][1]:
            juntas[-1] = (juntas[-1][0], max(juntas[-1][1], fim))
        else:
            juntas.append((inicio, fim))
    return juntas
```
```python testes
mesclar([(9, 10), (13, 15), (10, 11)]) → [(9, 11), (13, 15)]
mesclar([(1, 10), (2, 3)]) → [(1, 10)]
mesclar([(5, 6), (1, 2)]) → [(1, 2), (5, 6)]
mesclar([]) → []
mesclar([(1, 4), (2, 5), (5, 8)]) → [(1, 8)]
```
- Depois de ordenar pelo início, cada reserva só pode se cruzar com a última do resultado.
- Uma reserva pode caber inteira dentro da outra: compare os fins antes de trocar.

## [primeira-posicao] Busca binária sem errar por um
médio · Algoritmos · engenharia-4

Escreva `primeira(nums, alvo)`, que devolve a primeira posição de uma lista **ordenada** cujo valor é maior ou igual a `alvo`. Se não houver, devolva o tamanho da lista. Não use `bisect` nem percorra a lista inteira.

```python inicio
def primeira(nums, alvo):
    ...
```
```python solucao
def primeira(nums, alvo):
    inicio, fim = 0, len(nums)
    while inicio < fim:
        meio = (inicio + fim) // 2
        if nums[meio] < alvo:
            inicio = meio + 1
        else:
            fim = meio
    return inicio
```
```python testes
class Contada(list):
    leituras = 0
    def __getitem__(self, i):
        Contada.leituras += 1
        return super().__getitem__(i)
    def __iter__(self):
        raise RuntimeError("não percorra a lista inteira")
def leituras(n, alvo):
    Contada.leituras = 0
    primeira(Contada(range(n)), alvo)
    return Contada.leituras
primeira([1, 3, 3, 5], 3) → 1
primeira([1, 3, 3, 5], 4) → 3
primeira([1, 3], 9) → 2
primeira([1, 3], 0) → 0
primeira([], 1) → 0
leituras(1_000_000, 777_777) <= 45 → True
```
- Mantenha uma promessa: a resposta está sempre entre `inicio` e `fim`, incluindo `fim`.
- Se o valor do meio é menor que o alvo, a resposta vem depois dele. Senão, ele ainda pode ser a resposta.
- Comece `fim` em `len(nums)`, e não em `len(nums) - 1`: "não achei" também é uma resposta.

## [ilhas] Contar ilhas
médio · Algoritmos · engenharia-4

Um mapa é uma lista de textos, com `#` para terra e `.` para água. Escreva `ilhas(mapa)`, que conta os grupos de terra ligados na horizontal ou na vertical.

```python inicio
def ilhas(mapa):
    ...
```
```python solucao
def ilhas(mapa):
    terra = {(i, j) for i, linha in enumerate(mapa) for j, c in enumerate(linha) if c == "#"}
    total = 0
    while terra:
        total += 1
        visitar = [terra.pop()]
        while visitar:
            i, j = visitar.pop()
            for vizinho in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if vizinho in terra:
                    terra.remove(vizinho)
                    visitar.append(vizinho)
    return total
```
```python testes
ilhas(["##.", "..#", "#.#"]) → 3
ilhas(["#.", ".#"]) → 2
ilhas(["..."]) → 0
ilhas([]) → 0
ilhas(["###", "#.#", "###"]) → 1
ilhas(["#" * 200] * 200) → 1
```
- Ao achar uma terra ainda não visitada, conte uma ilha e percorra tudo o que está ligado a ela.
- Marque a posição quando ela **entra** na lista de visitas, para não colocá-la duas vezes.
- No último teste a ilha é grande: uma função recursiva passa do limite do Python. Use uma lista como pilha.

## [ordem-de-tarefas] O que fazer primeiro
médio · Algoritmos · engenharia-4

Cada tarefa aponta para as que precisam vir antes dela. Escreva `ordenar(dependencias)`, que devolve uma ordem possível. Entre as liberadas, escolha sempre a primeira em ordem alfabética. Se houver um ciclo, levante `ValueError`.

```python inicio
def ordenar(dependencias):
    # {"publicar": ["testar"], "testar": ["compilar"], "compilar": []}
    ...
```
```python solucao
import heapq

def ordenar(dependencias):
    faltam = {t: len(antes) for t, antes in dependencias.items()}
    libera = {t: [] for t in dependencias}
    for t, antes in dependencias.items():
        for a in antes:
            libera[a].append(t)
    prontas = [t for t, n in faltam.items() if n == 0]
    heapq.heapify(prontas)
    ordem = []
    while prontas:
        t = heapq.heappop(prontas)
        ordem.append(t)
        for seguinte in libera[t]:
            faltam[seguinte] -= 1
            if faltam[seguinte] == 0:
                heapq.heappush(prontas, seguinte)
    if len(ordem) < len(dependencias):
        raise ValueError("há um ciclo")
    return ordem
```
```python testes
ordenar({"publicar": ["testar"], "testar": ["compilar"], "compilar": []}) → ["compilar", "testar", "publicar"]
ordenar({"b": [], "a": [], "c": ["b"]}) → ["a", "b", "c"]
ordenar({"d": ["b", "c"], "c": ["a"], "b": ["a"], "a": []}) → ["a", "b", "c", "d"]
ordenar({"a": ["b"], "b": ["a"]}) → ValueError
ordenar({"a": ["b"], "b": ["c"], "c": ["b"]}) → ValueError
ordenar({}) → []
```
- Conte quantas dependências faltam para cada tarefa. Quem tem zero está liberada.
- Ao concluir uma tarefa, desconte uma dependência de quem esperava por ela.
- Se acabaram as liberadas e ainda sobram tarefas, há um ciclo.

## [troco] O menor número de moedas
difícil · Algoritmos · engenharia-4

Escreva `troco(moedas, valor)`, que devolve o menor número de moedas que soma `valor`, ou `None` se não for possível. Cada moeda pode ser usada quantas vezes for preciso.

```python inicio
def troco(moedas, valor):
    ...
```
```python solucao
def troco(moedas, valor):
    menor = [0] + [None] * valor
    for v in range(1, valor + 1):
        opcoes = [menor[v - m] for m in moedas if m <= v and menor[v - m] is not None]
        if opcoes:
            menor[v] = min(opcoes) + 1
    return menor[valor]
```
```python testes
troco([1, 5, 10, 25, 50], 30) → 2
troco([1, 3, 4], 6) → 2
troco([5, 10], 3) → None
troco([7], 0) → 0
troco([2], 3) → None
troco([1, 7, 13], 5000) → 386
```
- Pegar sempre a maior moeda falha: com 1, 3 e 4, o valor 6 sai por 3 + 3, e não por 4 + 1 + 1.
- Se a última moeda foi `m`, o resto é o melhor troco para `valor - m`.
- Calcule as respostas de 0 até `valor`, guardando cada uma em uma lista.

## [dividir-conta] Centavos que não somem
fácil · Código do dia a dia · engenharia-2

Escreva `dividir(total, pessoas)`, que reparte um valor em centavos. A soma precisa dar o total, e a diferença entre duas partes nunca passa de 1 centavo. Quem está no começo da lista paga o centavo a mais.

```python inicio
def dividir(total, pessoas):
    ...
```
```python solucao
def dividir(total, pessoas):
    parte, sobra = divmod(total, pessoas)
    return [parte + 1] * sobra + [parte] * (pessoas - sobra)
```
```python testes
dividir(1000, 3) → [334, 333, 333]
dividir(100, 4) → [25, 25, 25, 25]
dividir(2, 3) → [1, 1, 0]
all(sum(dividir(t, p)) == t for t in range(200) for p in range(1, 9)) → True
```
- Trabalhe só com inteiros. `1000 / 3` já perdeu o centavo.
- `divmod` devolve o quociente e o resto. O resto diz quantas pessoas pagam a mais.

## [paginacao] Conserte a paginação
fácil · Código do dia a dia · engenharia-7

O suporte recebeu a reclamação: "o último pedido some da lista". Ache o defeito e corrija.

```python inicio
def paginas(itens, tamanho):
    total = len(itens) // tamanho
    resultado = []
    for n in range(total):
        inicio = n * tamanho
        resultado.append(itens[inicio:inicio + tamanho])
    return resultado
```
```python solucao
def paginas(itens, tamanho):
    return [itens[i:i + tamanho] for i in range(0, len(itens), tamanho)]
```
```python testes
paginas([1, 2, 3, 4, 5], 2) → [[1, 2], [3, 4], [5]]
paginas([1, 2, 3, 4], 2) → [[1, 2], [3, 4]]
paginas([1], 10) → [[1]]
paginas([], 3) → []
```
- Ache o menor caso que falha. Com 1 item e páginas de 10, o que a função devolve?
- `//` arredonda para baixo, então a página incompleta não é contada.

## [versoes] A versão 1.10 é maior que a 1.9
fácil · Código do dia a dia · engenharia-6

Escreva `mais_nova(versoes)`, que recebe versões como `"1.10.0"` e devolve a mais recente. Partes que faltam valem zero.

```python inicio
def mais_nova(versoes):
    return max(versoes)
```
```python solucao
def mais_nova(versoes):
    def partes(v):
        numeros = [int(p) for p in v.split(".")]
        return numeros + [0] * (3 - len(numeros))
    return max(versoes, key=partes)
```
```python testes
mais_nova(["1.9.3", "1.10.0"]) → "1.10.0"
mais_nova(["2.0", "1.99.99"]) → "2.0"
mais_nova(["1.2", "1.2.1"]) → "1.2.1"
mais_nova(["0.0.1"]) → "0.0.1"
```
- Como texto, "1.9" vem depois de "1.10", porque 9 é maior que 1.
- Listas de números são comparadas posição por posição.

## [cache-lru] Um cache com limite
médio · Código do dia a dia · system-design-2

Escreva a classe `Cache(limite)`, com `ler(chave)` e `gravar(chave, valor)`. Quando passar do limite, descarte a chave **usada há mais tempo**. Ler também conta como uso. Uma chave ausente devolve `None`.

```python inicio
class Cache:
    def __init__(self, limite):
        ...

    def ler(self, chave):
        ...

    def gravar(self, chave, valor):
        ...
```
```python solucao
from collections import OrderedDict

class Cache:
    def __init__(self, limite):
        self.limite, self.dados = limite, OrderedDict()

    def ler(self, chave):
        if chave not in self.dados:
            return None
        self.dados.move_to_end(chave)
        return self.dados[chave]

    def gravar(self, chave, valor):
        self.dados[chave] = valor
        self.dados.move_to_end(chave)
        if len(self.dados) > self.limite:
            self.dados.popitem(last=False)
```
```python testes
def usar(limite, *passos):
    c, lidos = Cache(limite), []
    for p in passos:
        if len(p) == 2: c.gravar(*p)
        else: lidos.append(c.ler(p[0]))
    return lidos
usar(2, ("a", 1), ("a",), ("x",)) → [1, None]
usar(2, ("a", 1), ("b", 2), ("c", 3), ("a",), ("b",)) → [None, 2]
usar(2, ("a", 1), ("b", 2), ("a",), ("c", 3), ("a",), ("b",)) → [1, 1, None]
usar(2, ("a", 1), ("b", 2), ("a", 9), ("c", 3), ("a",), ("b",)) → [9, None]
```
- Você precisa achar rápido pela chave e também saber a ordem de uso.
- O dicionário do Python guarda a ordem de inserção. Tirar e pôr de novo leva a chave para o fim.
- `OrderedDict` tem `move_to_end` e `popitem(last=False)`.

## [sem-pedidos] Quem nunca comprou
fácil · SQL · engenharia-9

Liste o `nome` dos clientes que não têm nenhum pedido, em ordem alfabética. Repare que existe um pedido sem cliente.

```sql inicio
SELECT nome
FROM clientes
```
```sql solucao
SELECT c.nome
FROM clientes c
WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id)
ORDER BY c.nome;
```
```sql testes
INSERT INTO clientes VALUES (4, 'Bruno'), (5, 'Alice');
INSERT INTO pedidos (id, cliente_id, total) VALUES (5, 3, 10);
```
- `NOT IN` com uma lista que contém `NULL` nunca é verdadeiro. É por isso que a resposta pode vir vazia.
- `NOT EXISTS` pergunta, para cada cliente, se há algum pedido dele.

## [total-por-cliente] Quanto cada um comprou
fácil · SQL · engenharia-9

Mostre `nome` e a soma dos pedidos de cada cliente. Quem não comprou aparece com 0. Ordene do maior total para o menor e, no empate, pelo nome.

```sql inicio
SELECT c.nome, sum(p.total) AS total
FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id
```
```sql solucao
SELECT c.nome, coalesce(sum(p.total), 0) AS total
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
GROUP BY c.id
ORDER BY total DESC, c.nome;
```
```sql testes
INSERT INTO clientes VALUES (4, 'Bruno');
INSERT INTO pedidos (id, cliente_id, total) VALUES (5, 3, 500);
```
- `JOIN` descarta quem não tem par. Que junção mantém todos os clientes?
- A soma de nenhum valor é `NULL`. `coalesce` troca por 0.

## [ultimo-pedido] O pedido mais recente de cada cliente
médio · SQL · engenharia-9

Mostre `cliente_id`, `dia` e `total` do pedido mais recente de cada cliente. Se houver dois no mesmo dia, fique com o de maior `id`. Ignore pedidos sem cliente e ordene por `cliente_id`.

```sql inicio
SELECT cliente_id, dia, total
FROM pedidos
```
```sql solucao
SELECT DISTINCT ON (cliente_id) cliente_id, dia, total
FROM pedidos
WHERE cliente_id IS NOT NULL
ORDER BY cliente_id, dia DESC, id DESC;
```
```sql testes
INSERT INTO pedidos (id, cliente_id, dia, total) VALUES (5, 2, '2026-03-05', 15), (6, 3, '2026-01-01', 99), (7, 1, '2026-02-01', 1);
```
- `max(dia)` dá a data, mas não o total daquele pedido.
- Numere os pedidos de cada cliente com `row_number() OVER (PARTITION BY ... ORDER BY ...)` e fique com o número 1.
- No PostgreSQL, `DISTINCT ON (cliente_id)` faz o mesmo, guardando a primeira linha da ordem.

## [acumulado] Faturamento acumulado
médio · SQL · engenharia-9

Mostre uma linha por `dia`, com o total vendido no dia e o acumulado até ele, em ordem de data. Conte só pedidos pagos (`pago = 1`).

```sql inicio
SELECT dia, sum(total) AS no_dia
FROM pedidos
GROUP BY dia
ORDER BY dia
```
```sql solucao
SELECT dia, sum(total) AS no_dia, sum(sum(total)) OVER (ORDER BY dia) AS acumulado
FROM pedidos
WHERE pago = 1
GROUP BY dia
ORDER BY dia;
```
```sql testes
INSERT INTO pedidos (id, cliente_id, dia, total, pago) VALUES (5, 2, '2026-03-05', 25, 1), (6, 3, '2026-02-10', 40, 1), (7, 3, '2026-03-09', 999, 0);
```
- Separe em duas etapas: primeiro o total de cada dia, depois a soma corrida.
- Uma função de janela roda depois do `GROUP BY`. Você pode usar `sum(sum(total)) OVER (...)` ou um `WITH`.

## [sem-multiplicar] A junção que dobra o valor
médio · SQL · engenharia-9

Mostre `nome`, o total gasto e o número de telefones de cada cliente, em ordem de nome. A consulta inicial diz que Ana gastou 300, mas ela gastou 150.

```sql inicio
SELECT c.nome, sum(p.total) AS gasto, count(t.numero) AS telefones
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id
LEFT JOIN telefones t ON t.cliente_id = c.id
GROUP BY c.id
ORDER BY c.nome;
```
```sql solucao
SELECT c.nome,
       coalesce((SELECT sum(total) FROM pedidos p WHERE p.cliente_id = c.id), 0) AS gasto,
       (SELECT count(*) FROM telefones t WHERE t.cliente_id = c.id) AS telefones
FROM clientes c
ORDER BY c.nome;
```
```sql testes
INSERT INTO telefones VALUES (2, '44'), (2, '55'), (2, '66');
INSERT INTO pedidos (id, cliente_id, total) VALUES (5, 2, 70);
```
- Cada pedido aparece uma vez para cada telefone do cliente.
- `sum(DISTINCT ...)` engana: dois pedidos de mesmo valor virariam um só.
- Resuma cada tabela antes de juntar, com subconsultas ou `WITH`.

## [acima-da-media] Pedidos fora do padrão
médio · SQL · engenharia-9

Liste `id`, `cliente_id` e `total` dos pedidos com valor acima da média **do próprio cliente**. Ignore pedidos sem cliente e ordene por `id`.

```sql inicio
SELECT id, cliente_id, total
FROM pedidos
WHERE total > (SELECT avg(total) FROM pedidos)
ORDER BY id;
```
```sql solucao
SELECT id, cliente_id, total
FROM pedidos p
WHERE total > (SELECT avg(total) FROM pedidos o WHERE o.cliente_id = p.cliente_id)
ORDER BY id;
```
```sql testes
INSERT INTO pedidos (id, cliente_id, total) VALUES (5, 2, 10), (6, 3, 40), (7, 3, 60), (8, NULL, 900);
```
- A média inicial mistura todos os clientes.
- A subconsulta pode usar uma coluna da consulta de fora, ou você pode usar `avg(total) OVER (PARTITION BY cliente_id)`.
- Funções de janela não podem ficar no `WHERE`: calcule em uma subconsulta e filtre fora dela.

## [reserva-segura] Não venda o que não existe
fácil · SQL · system-design-12

Escreva o comando que tira 1 unidade do item 9 em `estoque`, **somente se houver**. Em um único comando, para que duas compras ao mesmo tempo não vendam a mesma unidade.

```sql inicio
UPDATE estoque SET qtd = qtd - 1 WHERE item = 9;
```
```sql solucao
UPDATE estoque SET qtd = qtd - 1 WHERE item = 9 AND qtd >= 1;
```
```sql testes
UPDATE estoque SET qtd = 0 WHERE item = 9;
INSERT INTO estoque VALUES (10, 5);
```
```sql verificar
SELECT item, qtd FROM estoque ORDER BY item;
```
- Com estoque zerado, a versão inicial deixa a quantidade em -1.
- Consultar antes e atualizar depois abre espaço para outra compra no meio. A condição precisa ir no próprio `UPDATE`.

## [evento-uma-vez] O mesmo evento, uma vez só
difícil · SQL · arquitetura-3

O evento `e-1` credita 100 na conta 7. A fila pode entregá-lo mais de uma vez. Escreva os comandos que registram `e-1` em `processadas` e somam 100 em `saldos`, sem creditar de novo se ele já foi processado e sem dar erro.

```sql inicio
INSERT INTO processadas VALUES ('e-1');
UPDATE saldos SET valor = valor + 100 WHERE conta = 7;
```
```sql solucao
WITH novo AS (
  INSERT INTO processadas VALUES ('e-1')
  ON CONFLICT DO NOTHING
  RETURNING evento_id
)
UPDATE saldos SET valor = valor + 100
WHERE conta = 7 AND EXISTS (SELECT 1 FROM novo);
```
```sql testes
INSERT INTO processadas VALUES ('e-1');
```
```sql verificar
SELECT conta, valor, (SELECT count(*) FROM processadas) AS processados FROM saldos ORDER BY conta;
```
- `ON CONFLICT DO NOTHING` evita o erro, mas você ainda precisa saber se a linha entrou.
- `RETURNING` só devolve as linhas que foram inseridas de fato.
- Um `INSERT` pode ficar dentro de um `WITH`, e o `UPDATE` pode depender do que ele devolveu.

## [limitador] Limite de requisições
médio · Sistemas · system-design-2

Escreva a classe `Limitador(maximo, janela)`, com `permitir(cliente, agora)`. Cada cliente pode ter no máximo `maximo` requisições aceitas nos últimos `janela` segundos. Uma requisição feita há exatamente `janela` segundos já não conta. As recusadas também não contam.

```python inicio
class Limitador:
    def __init__(self, maximo, janela):
        ...

    def permitir(self, cliente, agora):
        ...
```
```python solucao
from collections import defaultdict, deque

class Limitador:
    def __init__(self, maximo, janela):
        self.maximo, self.janela = maximo, janela
        self.aceitas = defaultdict(deque)

    def permitir(self, cliente, agora):
        aceitas = self.aceitas[cliente]
        while aceitas and aceitas[0] <= agora - self.janela:
            aceitas.popleft()
        if len(aceitas) >= self.maximo:
            return False
        aceitas.append(agora)
        return True
```
```python testes
def simular(maximo, janela, *chamadas):
    l = Limitador(maximo, janela)
    return [l.permitir(c, t) for c, t in chamadas]
simular(2, 10, ("a", 0), ("a", 1), ("a", 2)) → [True, True, False]
simular(2, 10, ("a", 0), ("a", 9), ("a", 10), ("a", 11)) → [True, True, True, False]
simular(1, 10, ("a", 0), ("b", 0), ("a", 5)) → [True, True, False]
simular(1, 10, ("a", 0), ("a", 9), ("a", 10)) → [True, False, True]
```
- Guarde os horários das requisições aceitas, separados por cliente.
- Antes de decidir, jogue fora os horários que saíram da janela. Eles estão no começo da fila.

## [esperas] Tentar de novo sem derrubar ninguém
fácil · Sistemas · arquitetura-3

Escreva `esperas(tentativas, base, teto)`, que devolve quanto esperar antes de cada nova tentativa. A espera começa em `base`, dobra a cada vez e nunca passa de `teto`.

```python inicio
def esperas(tentativas, base, teto):
    ...
```
```python solucao
def esperas(tentativas, base, teto):
    return [min(base * 2 ** n, teto) for n in range(tentativas)]
```
```python testes
esperas(5, 1, 10) → [1, 2, 4, 8, 10]
esperas(3, 0.5, 60) → [0.5, 1.0, 2.0]
esperas(0, 1, 10) → []
esperas(2, 20, 10) → [10, 10]
```
- A espera número `n`, contando do zero, é `base * 2 ** n`.
- Em produção, sorteie um valor entre zero e essa espera, para os clientes não voltarem todos juntos.

## [anel-de-hash] O dono da chave
difícil · Sistemas · system-design-2

No hash consistente, servidores e chaves ganham uma posição em um anel, dada pela função `h`. O dono de uma chave é o primeiro servidor na posição dela ou depois. Passou do último, volta ao primeiro.

Escreva `dono(chave, servidores, h)`.

```python inicio
def dono(chave, servidores, h):
    ...
```
```python solucao
from bisect import bisect_left

def dono(chave, servidores, h):
    anel = sorted((h(s), s) for s in servidores)
    i = bisect_left([posicao for posicao, _ in anel], h(chave))
    return anel[i % len(anel)][1]
```
```python testes
import hashlib
fixa = {"s1": 10, "s2": 50, "s3": 90, "k1": 5, "k2": 30, "k3": 50, "k4": 95}.get
sha = lambda s: int(hashlib.sha256(s.encode()).hexdigest(), 16)
def mudaram():
    chaves = [f"chave-{n}" for n in range(2000)]
    antes = {c: dono(c, ["a", "b", "c", "d"], sha) for c in chaves}
    return {antes[c] for c in chaves if dono(c, ["a", "b", "c"], sha) != antes[c]}
[dono(k, ["s1", "s2", "s3"], fixa) for k in ("k1", "k2", "k3", "k4")] → ["s1", "s2", "s2", "s1"]
dono("k2", ["s3", "s1"], fixa) → "s3"
mudaram() → {"d"}
```
- Ordene os servidores pela posição, e não pelo nome.
- Procure a primeira posição maior ou igual à da chave. Se não houver, use a primeira do anel.
- O último teste mostra a vantagem: ao remover o servidor `d`, só as chaves dele mudam de lugar.

## [cursor] Paginar com a lista mudando
médio · Sistemas · arquitetura-5

Escreva `pagina(itens, depois, tamanho)`. Os itens são dicionários com `id`, em ordem crescente. Devolva a página com ids maiores que `depois` e o cursor da próxima, que é o último `id` da página, ou `None` se não houver mais itens. Na primeira chamada, `depois` é `None`.

```python inicio
def pagina(itens, depois, tamanho):
    ...
    # return itens_da_pagina, proximo_cursor
```
```python solucao
def pagina(itens, depois, tamanho):
    restantes = [i for i in itens if depois is None or i["id"] > depois]
    atual = restantes[:tamanho]
    proximo = atual[-1]["id"] if len(restantes) > tamanho else None
    return atual, proximo
```
```python testes
def ids(lista, depois, tamanho):
    atual, proximo = pagina([{"id": n} for n in lista], depois, tamanho)
    return [i["id"] for i in atual], proximo
ids([1, 2, 5, 8], None, 2) → ([1, 2], 2)
ids([1, 2, 5, 8], 2, 2) → ([5, 8], None)
ids([0, 1], None, 1) → ([0], 0)
ids([0, 1], 0, 1) → ([1], None)
ids([5, 8], 2, 1) → ([5], 5)
ids([], None, 3) → ([], None)
```
- Não procure o item do cursor: ele pode ter sido apagado. Compare o `id`.
- `if depois:` trata o id 0 como se não houvesse cursor.
- Para saber se há outra página, veja se sobrou algo além dela.

## [cobrar-uma-vez] Cobrança que não se repete
médio · Sistemas · system-design-8

O aplicativo repete a cobrança quando a resposta demora. Escreva `cobrar(chave, valor)` na classe `Caixa`: a primeira chamada cobra e devolve o número do recibo, que começa em 1. Repetir a mesma chave devolve o **mesmo** recibo, sem cobrar. A mesma chave com outro valor é um erro de quem chamou: levante `ValueError`.

```python inicio
class Caixa:
    def __init__(self):
        self.cobrancas = []          # os valores cobrados de verdade

    def cobrar(self, chave, valor):
        self.cobrancas.append(valor)
        return len(self.cobrancas)
```
```python solucao
class Caixa:
    def __init__(self):
        self.cobrancas = []
        self.vistas = {}

    def cobrar(self, chave, valor):
        if chave in self.vistas:
            valor_antigo, recibo = self.vistas[chave]
            if valor != valor_antigo:
                raise ValueError("a chave já foi usada com outro valor")
            return recibo
        self.cobrancas.append(valor)
        self.vistas[chave] = valor, len(self.cobrancas)
        return len(self.cobrancas)
```
```python testes
def usar(*chamadas):
    c = Caixa()
    return [c.cobrar(*x) for x in chamadas], c.cobrancas
usar(("k1", 50), ("k2", 70)) → ([1, 2], [50, 70])
usar(("k1", 50), ("k2", 50), ("k1", 50)) → ([1, 2, 1], [50, 50])
usar(("k1", 50), ("k1", 60)) → ValueError
```
- Guarde o que respondeu a cada chave.
- Guarde também o valor, para perceber quando a mesma chave chega com outro pedido.

## [mais-parecidos] Achar os trechos mais parecidos
médio · IA · ia-4

Escreva `parecidos(consulta, vetores, k)`, que devolve os nomes dos `k` vetores com maior **similaridade de cosseno** com a consulta, do mais parecido ao menos. `vetores` é um dicionário de nome para lista de números.

```python inicio
def parecidos(consulta, vetores, k):
    ...
```
```python solucao
from math import hypot

def parecidos(consulta, vetores, k):
    def cosseno(a, b):
        return sum(x * y for x, y in zip(a, b)) / (hypot(*a) * hypot(*b))
    return sorted(vetores, key=lambda n: cosseno(consulta, vetores[n]), reverse=True)[:k]
```
```python testes
parecidos([1, 0], {"a": [0, 1], "b": [2, 0], "c": [1, 1]}, 2) → ["b", "c"]
parecidos([1, 1], {"grande": [100, 0], "igual": [0.1, 0.1]}, 1) → ["igual"]
parecidos([1, 0], {"oposto": [-1, 0], "nada": [0, 1]}, 2) → ["nada", "oposto"]
parecidos([1, 2], {"a": [1, 2]}, 5) → ["a"]
```
- Cosseno é o produto escalar dividido pelo tamanho dos dois vetores.
- Sem a divisão, um vetor grande ganha só por ser grande. É o segundo teste.

## [avaliar-busca] A busca está boa?
médio · IA · ia-6

Cada busca é um par `(resultados, certo)`: a lista devolvida, em ordem, e o documento correto. Escreva `avaliar(buscas, k)`, que devolve duas médias, arredondadas em 3 casas:

- **revocação em k:** a fração das buscas em que o certo está entre os `k` primeiros;
- **MRR:** a média de `1 / posição` do certo em toda a lista, contando de 1, ou 0 se ele não veio.

```python inicio
def avaliar(buscas, k):
    ...
```
```python solucao
def avaliar(buscas, k):
    achou = sum(certo in resultados[:k] for resultados, certo in buscas)
    mrr = sum(1 / (resultados.index(certo) + 1) for resultados, certo in buscas if certo in resultados)
    return round(achou / len(buscas), 3), round(mrr / len(buscas), 3)
```
```python testes
avaliar([(["a", "b"], "a"), (["a", "b"], "b")], 1) → (0.5, 0.75)
avaliar([(["x", "y"], "z")], 2) → (0.0, 0.0)
avaliar([(["a", "b", "c"], "c")], 2) → (0.0, 0.333)
avaliar([(["a"], "a"), (["b", "a"], "a"), ([], "a")], 5) → (0.667, 0.5)
```
- As buscas que não acharam nada também entram na divisão.
- `lista.index(x)` conta a partir de 0, e a posição do MRR conta a partir de 1.

## [precisao-revocacao] Acertar e não deixar passar
fácil · IA · ia-1

Um modelo marca fraudes. Escreva `medir(previsto, real)`, com duas listas de `True` e `False`, que devolve `(precisão, revocação)` arredondadas em 2 casas.

- **Precisão:** dos que o modelo marcou, quantos eram fraude.
- **Revocação:** das fraudes, quantas o modelo marcou.

Quando não houver o que dividir, use 0.0.

```python inicio
def medir(previsto, real):
    ...
```
```python solucao
def medir(previsto, real):
    certos = sum(p and r for p, r in zip(previsto, real))
    def fracao(total):
        return round(certos / total, 2) if total else 0.0
    return fracao(sum(previsto)), fracao(sum(real))
```
```python testes
medir([True, True, False, False], [True, False, True, True]) → (0.5, 0.33)
medir([False, False], [True, False]) → (0.0, 0.0)
medir([True, True], [True, True]) → (1.0, 1.0)
medir([True] * 10, [True] + [False] * 9) → (0.1, 1.0)
```
- `True` vale 1 em uma soma.
- As duas medidas têm o mesmo numerador: os casos marcados que eram mesmo fraude.
- O último teste mostra por que é preciso olhar as duas: marcar tudo dá revocação perfeita.

## [no-escopo] Este alvo está autorizado?
médio · Segurança · pentest-11

Um agente de pentest só pode acessar o que foi contratado. Escreva `autorizado(url, permitidos, excluidos)`, que devolve `True` ou `False`.

- `permitidos` e `excluidos` são listas de domínios. Cada um vale para o próprio domínio e para os subdomínios dele.
- Exclusão vence permissão.
- Só `http` e `https`. Maiúsculas não fazem diferença.
- Na dúvida, recuse.

```python inicio
def autorizado(url, permitidos, excluidos=()):
    return any(d in url for d in permitidos)
```
```python solucao
from urllib.parse import urlsplit

def autorizado(url, permitidos, excluidos=()):
    try:
        partes = urlsplit(url)
        host = (partes.hostname or "").rstrip(".")     # já vem em minúsculas, sem usuário nem porta
    except ValueError:
        return False
    if partes.scheme not in ("http", "https") or not host:
        return False
    def pertence(dominios):
        return any(host == d.lower() or host.endswith("." + d.lower()) for d in dominios)
    return pertence(permitidos) and not pertence(excluidos)
```
```python testes
autorizado("https://loja.example/entrar", ["loja.example"]) → True
autorizado("https://API.Loja.example:8443/v1", ["loja.example"]) → True
autorizado("https://loja.example.outro.test/", ["loja.example"]) → False
autorizado("https://minhaloja.example/", ["loja.example"]) → False
autorizado("https://loja.example@outro.test/", ["loja.example"]) → False
autorizado("https://outro.test/?volta=loja.example", ["loja.example"]) → False
autorizado("https://pagamentos.loja.example/", ["loja.example"], ["pagamentos.loja.example"]) → False
autorizado("https://v2.pagamentos.loja.example/", ["loja.example"], ["pagamentos.loja.example"]) → False
autorizado("ftp://loja.example/", ["loja.example"]) → False
autorizado("loja.example", ["loja.example"]) → False
```
- Procurar o domínio no meio do texto aceita `loja.example.outro.test`. Separe primeiro o nome da máquina: `urllib.parse.urlsplit` faz isso.
- `minhaloja.example` termina com `loja.example`, mas não é subdomínio. Que caractere precisa vir antes?
- O que vem antes de `@` em um endereço é usuário, não máquina.

## [prova-com-controle] Falha real ou alarme falso?
fácil · Segurança · pentest-12

Uma IA sugeriu várias falhas, e você testou cada uma algumas vezes. Cada teste é um par `(ataque, controle)`: `True` se o sinal da falha apareceu com o ataque, e `True` se apareceu também no controle, sem ataque.

Escreva `classificar(testes)`, que devolve:

- `"sem dados"`, se não houver testes;
- `"alarme falso"`, se o sinal apareceu em **algum** controle: o teste não distingue nada;
- `"descartada"`, se o sinal nunca apareceu;
- `"confirmada"`, se apareceu em todos os ataques;
- `"intermitente: 2 de 5"`, com os números certos, nos outros casos.

```python inicio
def classificar(testes):
    return "confirmada" if any(ataque for ataque, controle in testes) else "descartada"
```
```python solucao
def classificar(testes):
    if not testes:
        return "sem dados"
    if any(controle for _, controle in testes):
        return "alarme falso"
    vezes = sum(ataque for ataque, _ in testes)
    if vezes == 0:
        return "descartada"
    if vezes == len(testes):
        return "confirmada"
    return f"intermitente: {vezes} de {len(testes)}"
```
```python testes
classificar([(True, False), (True, False)]) → "confirmada"
classificar([(True, True), (True, True)]) → "alarme falso"
classificar([(True, False), (True, True)]) → "alarme falso"
classificar([(False, False)]) → "descartada"
classificar([(True, False), (False, False), (True, False), (False, False), (False, False)]) → "intermitente: 2 de 5"
classificar([]) → "sem dados"
```
- A ordem das perguntas importa. Qual delas invalida todas as outras?
- `True` vale 1 em uma soma.

## [aprovacao-assinada] A aprovação que não muda de dono
médio · Segurança · pentest-15

Um sistema assina cada aprovação de despesa, mas a assinatura cobre só o número do pedido. Assim, dá para aprovar R$ 50 e depois trocar o valor. Conserte.

Escreva `assinar(chave, pedido)`, que devolve um texto, e `valida(chave, pedido, assinatura)`, que devolve `True` ou `False`. Cada pedido tem `id`, `dono` e `valor`, e mudar qualquer um deles invalida a assinatura. O pedido também traz `descricao`, que pode mudar à vontade.

```python inicio
import hashlib, hmac

def assinar(chave, pedido):
    return hmac.new(chave, str(pedido["id"]).encode(), hashlib.sha256).hexdigest()

def valida(chave, pedido, assinatura):
    return hmac.compare_digest(assinar(chave, pedido), assinatura)
```
```python solucao
import hashlib, hmac, json

def assinar(chave, pedido):
    dados = json.dumps([pedido["id"], pedido["dono"], pedido["valor"]]).encode()
    return hmac.new(chave, dados, hashlib.sha256).hexdigest()

def valida(chave, pedido, assinatura):
    return hmac.compare_digest(assinar(chave, pedido), assinatura)
```
```python testes
p = {"id": 1, "dono": "ana", "valor": 50, "descricao": "taxi"}
def depois_de(**mudancas):
    return valida(b"k", {**p, **mudancas}, assinar(b"k", p))
depois_de() → True
depois_de(descricao="táxi do aeroporto") → True
depois_de(valor=5000) → False
depois_de(dono="bia") → False
depois_de(id=2) → False
valida(b"outra", p, assinar(b"k", p)) → False
assinar(b"k", {**p, "id": 1, "dono": "1ana"}) == assinar(b"k", {**p, "id": 11, "dono": "ana"}) → False
```
- O que ficar fora da assinatura pode mudar sem ninguém perceber.
- Cuidado ao colar os campos: `1` com `1ana` e `11` com `ana` viram o mesmo texto. Use um formato que marque onde cada campo termina, como JSON.

## [corrente-de-falhas] Até onde isso vai?
médio · Segurança · pentest-18

Cada falha exige algumas capacidades e entrega uma. Escreva `correcoes_unicas(falhas, inicio, objetivo)`, que devolve, em ordem alfabética, as falhas que, corrigidas **sozinhas**, impedem o objetivo.

`falhas` é um dicionário `{nome: (exige, entrega)}`, em que `exige` é um conjunto. Se o objetivo já não é alcançado hoje, devolva uma lista vazia.

```python inicio
def correcoes_unicas(falhas, inicio, objetivo):
    ...
```
```python solucao
def correcoes_unicas(falhas, inicio, objetivo):
    def alcanca(ignorada=None):
        tem, mudou = set(inicio), True
        while mudou:
            mudou = False
            for nome, (exige, entrega) in falhas.items():
                if nome != ignorada and entrega not in tem and set(exige) <= tem:
                    tem.add(entrega)
                    mudou = True
        return objetivo in tem
    if not alcanca():
        return []
    return sorted(nome for nome in falhas if not alcanca(nome))
```
```python testes
longa = {"ssrf": ({"conta"}, "rede"), "painel": ({"rede"}, "chave"), "chave fraca": ({"chave"}, "admin")}
correcoes_unicas(longa, {"conta"}, "admin") → ["chave fraca", "painel", "ssrf"]
correcoes_unicas({**longa, "papel": ({"conta"}, "admin")}, {"conta"}, "admin") → []
correcoes_unicas({**longa, "backup": ({"conta"}, "chave")}, {"conta"}, "admin") → ["chave fraca"]
correcoes_unicas({"b": ({"x", "y"}, "admin"), "a": ({"x"}, "y")}, {"x"}, "admin") → ["a", "b"]
correcoes_unicas({"a": ({"y"}, "x"), "b": ({"x"}, "y")}, {"conta"}, "y") → []
correcoes_unicas(longa, {"conta"}, "outro") → []
```
- Primeiro resolva outra pergunta: com estas falhas, o objetivo é alcançado? Aplique as falhas até nada mudar.
- Depois repita a pergunta, ignorando uma falha de cada vez.
- Se há dois caminhos independentes, nenhuma correção sozinha basta.
