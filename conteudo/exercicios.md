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

## [origem-do-erro] Onde o plano começou a errar
médio · Sistemas · engenharia-14

Cada nó de um plano de execução é um dicionário com `nome`, `estimadas`, `reais` e `filhos` (uma lista de nós). O **fator** de um nó é o maior dos dois números dividido pelo menor, contando zero como 1.

Escreva `origem_do_erro(plano, limite=10)`, que devolve o nome do nó com fator maior ou igual ao limite e **sem nenhum descendente** nessa condição: é ali que o erro nasceu. Se houver mais de um, devolva o de maior fator. Se não houver nenhum, `None`.

```python inicio
def origem_do_erro(plano, limite=10):
    ...
```
```python solucao
def origem_do_erro(plano, limite=10):
    def origens(no):
        abaixo = [o for filho in no["filhos"] for o in origens(filho)]
        if abaixo:
            return abaixo
        a, b = max(no["estimadas"], 1), max(no["reais"], 1)
        fator = max(a, b) / min(a, b)
        return [(fator, no["nome"])] if fator >= limite else []
    achadas = origens(plano)
    return max(achadas, key=lambda o: o[0])[1] if achadas else None
```
```python testes
def no(nome, estimadas, reais, *filhos): return {"nome": nome, "estimadas": estimadas, "reais": reais, "filhos": list(filhos)}
origem_do_erro(no("junção", 1, 90_000, no("pedidos", 1, 48_000), no("clientes", 1, 1))) → "pedidos"
origem_do_erro(no("ordenar", 100, 120, no("ler", 100, 120))) → None
origem_do_erro(no("junção", 10, 5000, no("a", 100, 100), no("b", 50, 60))) → "junção"
origem_do_erro(no("raiz", 1, 10**6, no("a", 1, 20), no("b", 900, 0))) → "b"
origem_do_erro(no("raiz", 5, 5, no("meio", 1, 500, no("fundo", 1, 10)))) → "fundo"
origem_do_erro(no("raiz", 1, 9), limite=9) → "raiz"
```
- Resolva primeiro os filhos. Se algum deles já tem uma origem, o nó atual só herdou o erro.
- O erro pode ser para mais ou para menos: por isso o maior dividido pelo menor.
- A função interna pode devolver uma lista de pares com o fator e o nome.

## [pegar-tarefas] Duas tarefas por vez, sem disputa
médio · SQL · engenharia-15

A tabela `trabalhos` tem `id`, `situacao`, `dono` e `vence`. O trabalhador `w1` deve pegar as **duas** de menor `id` entre as disponíveis: as com situação `pendente` e as `fazendo` cujo prazo já venceu.

Em um único comando, mude a situação para `fazendo`, o dono para `w1` e o prazo para daqui a 30 segundos. Outros trabalhadores rodam o mesmo comando ao mesmo tempo, então pule as linhas que eles já travaram.

```sql inicio
UPDATE trabalhos
SET situacao = 'fazendo', dono = 'w1', vence = now() + interval '30 seconds'
WHERE situacao = 'pendente';
```
```sql solucao
WITH escolhidos AS (
  SELECT id FROM trabalhos
  WHERE situacao = 'pendente' OR (situacao = 'fazendo' AND vence < now())
  ORDER BY id LIMIT 2
  FOR UPDATE SKIP LOCKED
)
UPDATE trabalhos t
SET situacao = 'fazendo', dono = 'w1', vence = now() + interval '30 seconds'
FROM escolhidos e WHERE t.id = e.id;
```
```sql testes
UPDATE trabalhos SET situacao = 'fazendo', dono = 'w7', vence = now() - interval '1 hour' WHERE id IN (3, 5);
UPDATE trabalhos SET situacao = 'feito' WHERE id = 2;
```
```sql verificar
SELECT id, situacao, dono, vence > now() AS no_prazo FROM trabalhos ORDER BY id;
```
- `UPDATE` não aceita `LIMIT`. Escolha as linhas em um `WITH` e atualize a partir dele.
- São duas condições de disponibilidade, ligadas por `OR`. Cuidado com os parênteses.
- `FOR UPDATE SKIP LOCKED` vai no fim do `SELECT`. A correção roda em uma conexão só e não percebe a falta dele, mas a produção percebe.

## [quem-trava] A raiz do congestionamento
difícil · SQL · engenharia-15

A tabela `esperas` diz que `processo` está parado por causa de `espera_por`. Uma **raiz** bloqueia alguém e não espera ninguém. Para cada raiz, conte quantos processos ela afeta, direta ou indiretamente, sem repetir processo.

Devolva `raiz` e `afetados`, da que mais afeta para a que menos afeta e, no empate, pelo número da raiz.

```sql inicio
SELECT espera_por AS raiz, count(*) AS afetados
FROM esperas
GROUP BY espera_por
ORDER BY afetados DESC, raiz;
```
```sql solucao
WITH RECURSIVE cadeia AS (
  SELECT espera_por AS raiz, processo FROM esperas
  WHERE espera_por NOT IN (SELECT processo FROM esperas)
  UNION
  SELECT c.raiz, e.processo FROM cadeia c JOIN esperas e ON e.espera_por = c.processo
)
SELECT raiz, count(*) AS afetados FROM cadeia
GROUP BY raiz ORDER BY afetados DESC, raiz;
```
```sql testes
INSERT INTO esperas VALUES (104, 103), (104, 102), (102, 200), (301, 300);
```
- Comece pelas raízes: aparecem em `espera_por` e nunca em `processo`.
- `WITH RECURSIVE` anda pela cadeia: a cada passo, junte quem espera pelos processos já encontrados.
- Um processo pode ser alcançado por dois caminhos. `UNION`, sem `ALL`, elimina as repetições.

## [trava-vencida] O dono que voltou tarde demais
médio · Sistemas · engenharia-15

Escreva duas classes:

- `Trava(prazo)`, com `pegar(quem, agora)`. Se a trava estiver livre ou vencida, entrega uma **ficha**: 1, 2, 3 e assim por diante. Se o próprio dono pedir antes de vencer, renova o prazo e devolve a **mesma** ficha. Se for de outro, devolve `None`. A trava vence quando `agora` chega a `inicio + prazo`.
- `Destino()`, com `gravar(ficha, valor)`. Recusa, com `False`, uma ficha menor que a maior já vista. Senão, guarda em `valor` e devolve `True`.

```python inicio
class Trava:
    def __init__(self, prazo):
        ...

    def pegar(self, quem, agora):
        ...

class Destino:
    def __init__(self):
        self.valor = None

    def gravar(self, ficha, valor):
        self.valor = valor
        return True
```
```python solucao
class Trava:
    def __init__(self, prazo):
        self.prazo, self.dono, self.vence, self.ficha = prazo, None, 0, 0

    def pegar(self, quem, agora):
        valida = self.dono is not None and agora < self.vence
        if valida and self.dono != quem:
            return None
        if not valida:
            self.dono, self.ficha = quem, self.ficha + 1
        self.vence = agora + self.prazo
        return self.ficha

class Destino:
    def __init__(self):
        self.valor, self.maior = None, 0

    def gravar(self, ficha, valor):
        if ficha < self.maior:
            return False
        self.maior, self.valor = ficha, valor
        return True
```
```python testes
def pedir(prazo, *pedidos):
    t = Trava(prazo)
    return [t.pegar(q, a) for q, a in pedidos]
def gravar(*passos):
    d = Destino()
    return [d.gravar(*p) for p in passos], d.valor
pedir(30, ("a", 0), ("b", 10), ("b", 30)) → [1, None, 2]
pedir(30, ("a", 0), ("a", 20), ("b", 40), ("b", 50)) → [1, 1, None, 2]
pedir(30, ("a", 0), ("a", 30), ("a", 31)) → [1, 2, 2]
gravar((1, "a"), (2, "b"), (1, "a de novo")) → ([True, True, False], "b")
gravar((2, "b"), (2, "b2"), (1, "a")) → ([True, True, False], "b2")
```
- O mesmo dono que volta **depois** do vencimento recebe ficha nova: outro pode ter gravado nesse meio-tempo.
- O destino não conhece prazos nem donos. Ele só compara números.

## [menor-caso] A menor entrada que ainda falha
difícil · Código do dia a dia · engenharia-16

Escreva `encolher(itens, falha)`. `falha(lista)` diz se aquela lista provoca o erro, e a lista completa provoca. Devolva uma lista menor, na mesma ordem, que ainda falhe e da qual **não dê para tirar nenhum item** sem que o erro suma.

Cada chamada a `falha` é cara: com 2.000 itens e poucos culpados, use no máximo 200 chamadas.

```python inicio
def encolher(itens, falha):
    i = 0
    while i < len(itens):
        menor = itens[:i] + itens[i + 1:]
        if falha(menor):
            itens = menor
        else:
            i += 1
    return itens
```
```python solucao
def encolher(itens, falha):
    itens, tamanho = list(itens), max(1, len(itens) // 2)
    while True:
        i, tirou = 0, False
        while i < len(itens):
            menor = itens[:i] + itens[i + tamanho:]
            if falha(menor):
                itens, tirou = menor, True
            else:
                i += tamanho
        if tamanho > 1:
            tamanho //= 2
        elif not tirou:
            return itens
```
```python testes
def provar(itens, falha, limite=200):
    chamadas = 0
    def contar(lista):
        nonlocal chamadas
        chamadas += 1
        if chamadas > limite: raise RuntimeError(f"passou de {limite} chamadas")
        return falha(lista)
    r = encolher(list(itens), contar)
    minimo = falha(r) and not any(falha(r[:i] + r[i + 1:]) for i in range(len(r)))
    return r if minimo else f"dá para tirar mais de {r}"
provar(range(2000), lambda l: 1234 in l) → [1234]
provar(range(2000), lambda l: 7 in l and 1900 in l) → [7, 1900]
provar(range(2000), lambda l: {3, 4, 999} <= set(l)) → [3, 4, 999]
provar([5, 1, 5, 2], lambda l: l.count(5) == 2) → [5, 5]
provar("abcba", lambda l: len(l) >= 2 and l[0] == l[-1]) → ["a", "a"]
provar([], lambda l: True) → []
```
- Tirar um item por vez funciona, mas gasta uma chamada por item. Tente tirar **metade** da lista de uma vez.
- Se nenhuma metade pode sair, tente pedaços de um quarto, de um oitavo, até chegar a um item.
- No tamanho 1, repita até uma passada inteira não tirar nada: um item pode ficar dispensável depois que outro saiu.

## [historia-possivel] Esta história poderia ter acontecido?
difícil · Sistemas · engenharia-16

Vários clientes usaram um registro que guarda um valor. Cada operação é `(inicio, fim, tipo, valor)`, em que `tipo` é `"grava"` ou `"le"` e o `valor` da leitura é o que o cliente **viu**.

Escreva `possivel(historia, inicial)`, que diz se existe uma ordem, uma operação por vez, que explique tudo: cada leitura vê a última gravação anterior, ou o valor inicial, e uma operação que terminou antes de outra começar vem antes dela. É a definição de **linearizável**.

```python inicio
def possivel(historia, inicial):
    ...
```
```python solucao
def possivel(historia, inicial):
    if not historia:
        return True
    primeiro_fim = min(fim for _, fim, _, _ in historia)
    for i, (inicio, _, tipo, valor) in enumerate(historia):
        if inicio > primeiro_fim or (tipo == "le" and valor != inicial):
            continue
        if possivel(historia[:i] + historia[i + 1:], valor):
            return True
    return False
```
```python testes
possivel([(0, 1, "grava", 5), (2, 3, "le", 5)], 0) → True
possivel([(0, 1, "grava", 5), (2, 3, "le", 0)], 0) → False
possivel([(0, 10, "grava", 5), (1, 2, "le", 0), (3, 4, "le", 5)], 0) → True
possivel([(0, 10, "grava", 5), (1, 2, "le", 5), (3, 4, "le", 0)], 0) → False
possivel([(0, 9, "grava", 1), (0, 9, "grava", 2), (10, 11, "le", 1)], 0) → True
possivel([(0, 9, "grava", 1), (0, 9, "grava", 2), (10, 11, "le", 1), (12, 13, "le", 2)], 0) → False
possivel([], 0) → True
```
- Pergunte qual operação pode ser a **primeira**: só as que começaram antes de qualquer outra ter terminado.
- Escolhida a primeira, o problema é o mesmo, com uma operação a menos e outro valor inicial.
- Se uma escolha não leva a uma ordem completa, volte e tente a próxima.

## [latencia-honesta] Os pedidos que o teste não mandou
médio · Sistemas · engenharia-17

Um teste de carga devia mandar um pedido a cada `intervalo` milissegundos, mas esperava a resposta antes de mandar o próximo. Escreva `corrigir(tempos, intervalo)`, que acrescenta os pedidos que ficaram de fora.

Para cada tempo `t`, inclua também `t - intervalo`, `t - 2 * intervalo` e assim por diante, enquanto o resultado for maior ou igual a `intervalo`. Devolva todos em ordem crescente.

```python inicio
def corrigir(tempos, intervalo):
    return sorted(tempos)
```
```python solucao
def corrigir(tempos, intervalo):
    todos = []
    for t in tempos:
        todos.append(t)
        while t - intervalo >= intervalo:
            t -= intervalo
            todos.append(t)
    return sorted(todos)
```
```python testes
corrigir([1, 1, 50], 10) → [1, 1, 10, 20, 30, 40, 50]
corrigir([3, 2, 1], 10) → [1, 2, 3]
corrigir([19], 10) → [19]
corrigir([20], 10) → [10, 20]
corrigir([35, 25], 10) → [15, 15, 25, 25, 35]
corrigir([1] * 99 + [1000], 10)[100] → 20
```
- O tempo original sempre entra, mesmo que seja menor que o intervalo.
- Em uma pausa de 50 ms com intervalo de 10, o pedido seguinte esperaria 40, o outro 30.
- Confira a borda: com `t = 20` e intervalo 10, entra o 10; com 19, nada entra.

## [catraca] O limite que só desce
fácil · Código do dia a dia · engenharia-18

A CI guarda quantos usos de uma função proibida existem por arquivo. Escreva `catraca(limites, contagem)`, que devolve um par:

- os arquivos que **passaram** do limite, em ordem alfabética. Um arquivo sem limite registrado tem limite zero;
- os limites novos: o menor valor entre o limite antigo e a contagem atual. Quem chegou a zero sai do dicionário.

Um aumento nunca sobe o limite. Um arquivo apagado não aparece na contagem.

```python inicio
def catraca(limites, contagem):
    ...
```
```python solucao
def catraca(limites, contagem):
    piores = sorted(a for a, n in contagem.items() if n > limites.get(a, 0))
    novos = {a: min(n, contagem.get(a, 0)) for a, n in limites.items()}
    return piores, {a: n for a, n in novos.items() if n}
```
```python testes
catraca({"a.py": 5}, {"a.py": 3}) → ([], {"a.py": 3})
catraca({"a.py": 5}, {"a.py": 6}) → (["a.py"], {"a.py": 5})
catraca({"a.py": 5}, {"a.py": 5, "novo.py": 1}) → (["novo.py"], {"a.py": 5})
catraca({"a.py": 5, "b.py": 2}, {"b.py": 0}) → ([], {})
catraca({}, {"z.py": 1, "c.py": 2, "ok.py": 0}) → (["c.py", "z.py"], {})
```
- Percorra a contagem para achar os que pioraram e os limites para calcular os novos.
- Um arquivo que não está na contagem tem zero usos.

## [contador-por-regiao] Somar sem combinar antes
médio · Sistemas · solucoes-12

Duas ou mais regiões alteram o mesmo contador sem se falar e trocam cópias depois. Escreva a classe `Contador(regiao)`, com:

- `somar(n)`, em que `n` pode ser negativo;
- `valor()`, o total conhecido por esta cópia;
- `juntar(outro)`, que incorpora o que a outra cópia sabe, sem alterá-la.

Juntar em qualquer ordem, ou várias vezes a mesma cópia, tem de dar o mesmo total.

```python inicio
class Contador:
    def __init__(self, regiao):
        self.total = 0

    def somar(self, n):
        self.total += n

    def valor(self):
        return self.total

    def juntar(self, outro):
        self.total += outro.total
```
```python solucao
class Contador:
    def __init__(self, regiao):
        self.regiao, self.mais, self.menos = regiao, {}, {}

    def somar(self, n):
        lado = self.mais if n >= 0 else self.menos
        lado[self.regiao] = lado.get(self.regiao, 0) + abs(n)

    def valor(self):
        return sum(self.mais.values()) - sum(self.menos.values())

    def juntar(self, outro):
        for meu, dele in ((self.mais, outro.mais), (self.menos, outro.menos)):
            for regiao, n in dele.items():
                meu[regiao] = max(meu.get(regiao, 0), n)
```
```python testes
def usar(*passos):
    c = {r: Contador(r) for r in ("sp", "fra", "vir")}
    for p in passos:
        if isinstance(p[1], int): c[p[0]].somar(p[1])
        else: c[p[0]].juntar(c[p[1]])
    return [x.valor() for x in c.values()]
usar(("sp", 3), ("fra", 4), ("sp", "fra"), ("fra", "sp")) → [7, 7, 0]
usar(("sp", 3), ("fra", 4), ("sp", "fra"), ("sp", "fra"), ("sp", "fra")) → [7, 4, 0]
usar(("sp", 10), ("fra", "sp"), ("fra", -4), ("sp", "fra"), ("sp", -1), ("fra", "sp")) → [5, 5, 0]
usar(("sp", 5), ("fra", "sp"), ("sp", -5), ("sp", "fra")) → [0, 5, 0]
usar(("sp", 1), ("fra", 2), ("vir", 4), ("fra", "sp"), ("vir", "fra"), ("sp", "vir")) → [7, 3, 7]
```
- Guarde uma parcela por região. Só a própria região altera a sua.
- Se cada parcela só cresce, a versão mais nova é sempre a **maior**. Juntar é ficar com a maior de cada uma.
- Com subtrações, a parcela pode diminuir e a regra falha. Guarde somas e subtrações em separado.

## [quem-bloqueia] Quem negou o acesso?
médio · Segurança · solucoes-13

As políticas de uma organização são uma lista de níveis, da raiz até a conta: `(nome, permite, nega)`, com `permite` e `nega` em listas de padrões. Um padrão é uma ação exata, como `"banco:apagar"`, ou termina em `*`, como `"banco:*"` ou `"*"`.

Escreva `quem_bloqueia(acao, niveis)`. Se algum nível **nega**, devolva o nome do primeiro que nega. Senão, se algum nível **não permite**, devolva o nome do primeiro. Se nada bloqueia, devolva `None`.

```python inicio
def quem_bloqueia(acao, niveis):
    for nome, permite, nega in niveis:
        if acao in nega or acao not in permite:
            return nome
```
```python solucao
def quem_bloqueia(acao, niveis):
    def casa(padroes):
        return any(acao.startswith(p[:-1]) if p.endswith("*") else acao == p for p in padroes)
    for nome, _, nega in niveis:
        if casa(nega):
            return nome
    for nome, permite, _ in niveis:
        if not casa(permite):
            return nome
    return None
```
```python testes
tudo = ("raiz", ["*"], ["auditoria:desligar"])
quem_bloqueia("banco:criar", [tudo, ("conta", ["*"], [])]) → None
quem_bloqueia("auditoria:desligar", [tudo, ("conta", ["*"], [])]) → "raiz"
quem_bloqueia("banco:apagar", [tudo, ("produção", ["*"], ["banco:apagar"]), ("conta", ["*"], [])]) → "produção"
quem_bloqueia("fila:criar", [tudo, ("produção", ["banco:*"], []), ("conta", ["*"], ["fila:*"])]) → "conta"
quem_bloqueia("fila:criar", [tudo, ("produção", ["banco:*"], []), ("conta", ["*"], [])]) → "produção"
quem_bloqueia("banco:apagar-tudo", [tudo, ("conta", ["*"], ["banco:apagar"])]) → None
```
- Uma negação em qualquer nível vence, mesmo que um nível acima dela deixe de permitir. São duas passagens.
- Um padrão sem `*` no fim precisa ser igual, e não só um começo parecido.

## [restaurar-um-cliente] Voltar no tempo só para um
difícil · SQL · solucoes-14

A tabela `pedidos_das_14h` é a cópia de `pedidos` feita às 14h, com as mesmas colunas. A empresa **8** pediu para restaurar os pedidos dela. As regras:

- os que sumiram voltam;
- os que mudaram voltam ao que eram;
- os que hoje estão **pagos** (`pago = 1`) ficam como estão, porque o dinheiro já andou;
- os criados depois da cópia ficam;
- nada muda nas outras empresas.

```sql inicio
DELETE FROM pedidos;
INSERT INTO pedidos SELECT * FROM pedidos_das_14h;
```
```sql solucao
INSERT INTO pedidos
SELECT * FROM pedidos_das_14h WHERE empresa_id = 8
ON CONFLICT (id) DO UPDATE
SET cliente_id = excluded.cliente_id, dia = excluded.dia, total = excluded.total,
    pago = excluded.pago, criado_em = excluded.criado_em
WHERE pedidos.pago = 0;
```
```sql testes
INSERT INTO pedidos (id, empresa_id, cliente_id, total, pago) VALUES (20, 8, 2, 500, 0), (21, 7, 1, 600, 0);
DELETE FROM pedidos WHERE id = 3;
```
```sql verificar
SELECT id, empresa_id, cliente_id, total, pago FROM pedidos ORDER BY id;
```
- Um só comando dá conta: inserir os que faltam e, no conflito, atualizar.
- Em `ON CONFLICT DO UPDATE`, a linha que vinha da cópia se chama `excluded`.
- O `DO UPDATE` também aceita um `WHERE`, que olha para a linha que está hoje na tabela.

## [melhor-compromisso] Quantas máquinas comprometer
difícil · Algoritmos · solucoes-15

`uso` traz quantas máquinas ficaram ligadas em cada hora. O preço cheio é 1 por máquina e por hora. Uma máquina comprometida custa `100 - desconto` por cento disso, mas se paga em **todas** as horas, usada ou não. O que passar do compromisso sai pelo preço cheio.

Escreva `melhor_compromisso(uso, desconto)`, que devolve a quantidade de menor custo total. No empate, a menor. Um ano tem 8.760 horas, e o uso pode chegar a milhões: testar cada quantidade não cabe no tempo.

```python inicio
def melhor_compromisso(uso, desconto):
    return max(uso)
```
```python solucao
def melhor_compromisso(uso, desconto):
    # a k-ésima máquina compensa se fica ligada em mais de (100 - desconto)% das horas
    i = (100 - desconto) * len(uso) // 100
    return sorted(uso, reverse=True)[i] if i < len(uso) else 0
```
```python testes
semana = [100] * 60 + [30] * 108
melhor_compromisso(semana, 40) → 30
melhor_compromisso(semana, 70) → 100
melhor_compromisso(semana, 0) → 0
melhor_compromisso([10, 10, 0, 0], 50) → 0
melhor_compromisso([10, 10, 5, 0], 40) → 5
melhor_compromisso([7], 1) → 7
melhor_compromisso([h * 1000 for h in range(8760)], 40) → 3_503_000
```
- Pense em uma máquina de cada vez: em quantas horas a de número 31 fica ligada?
- Ela compensa se essa fração de horas for **maior** que o preço comprometido.
- Com o uso em ordem decrescente, a resposta é um elemento da lista. Qual posição?

## [minutos-fora] Quanto tempo ficou fora, pelo contrato
médio · Código do dia a dia · solucoes-15

Cada queda é um par `(inicio, fim)`, em minutos. As quedas podem se sobrepor, porque dois alarmes registraram a mesma falha. O contrato não conta o tempo dentro das janelas de `manutencao`, que também podem se sobrepor.

Escreva `minutos_fora(quedas, manutencao)`, com o total de minutos fora do ar que contam. Os intervalos podem durar anos, em minutos, então não percorra minuto a minuto.

```python inicio
def minutos_fora(quedas, manutencao):
    return sum(fim - inicio for inicio, fim in quedas)
```
```python solucao
def minutos_fora(quedas, manutencao):
    def tamanho(intervalos):
        total, ate = 0, float("-inf")
        for inicio, fim in sorted(intervalos):
            total += max(0, fim - max(inicio, ate))
            ate = max(ate, fim)
        return total
    # o que está fora ou em manutenção, menos o que está em manutenção
    return tamanho([*quedas, *manutencao]) - tamanho(manutencao)
```
```python testes
minutos_fora([(0, 10), (20, 25)], []) → 15
minutos_fora([(0, 10), (5, 12), (6, 7)], []) → 12
minutos_fora([(0, 10)], [(5, 20)]) → 5
minutos_fora([(0, 100)], [(10, 20), (15, 30), (90, 200)]) → 70
minutos_fora([(0, 10)], [(0, 5), (5, 10)]) → 0
minutos_fora([], [(0, 50)]) → 0
minutos_fora([(0, 10**12)], [(5, 10**12)]) → 5
```
- Primeiro resolva um problema menor: o tamanho total de vários intervalos, sem contar duas vezes o que se sobrepõe.
- Ordene pelo início e guarde até onde já contou.
- O que conta é o tamanho de tudo junto menos o tamanho da manutenção.

## [quem-recebe] Até onde vai o documento
médio · Segurança · solucoes-16

`ligacoes` é uma lista de `(origem, destino, campos)`: cada sistema repassa só aqueles campos, e apenas se os **recebeu**. A `origem` inicial tem todos.

Escreva `quem_recebe(ligacoes, inicio, campo)`, com os nomes dos sistemas a que o campo chega, em ordem alfabética, sem contar o inicial.

```python inicio
def quem_recebe(ligacoes, inicio, campo):
    return sorted(destino for _, destino, campos in ligacoes if campo in campos)
```
```python solucao
def quem_recebe(ligacoes, inicio, campo):
    vistos, pilha = {inicio}, [inicio]
    while pilha:
        atual = pilha.pop()
        for origem, destino, campos in ligacoes:
            if origem == atual and campo in campos and destino not in vistos:
                vistos.add(destino)
                pilha.append(destino)
    return sorted(vistos - {inicio})
```
```python testes
mapa = [("app", "banco", {"cpf", "email"}), ("app", "avisos", {"email"}), ("avisos", "métricas", {"email", "cpf"}), ("banco", "cópias", {"cpf", "email"}), ("cópias", "banco", {"cpf"})]
quem_recebe(mapa, "app", "cpf") → ["banco", "cópias"]
quem_recebe(mapa, "app", "email") → ["avisos", "banco", "cópias", "métricas"]
quem_recebe(mapa, "app", "salário") → []
quem_recebe(mapa, "avisos", "cpf") → ["métricas"]
quem_recebe([("a", "b", {"x"}), ("b", "a", {"x"})], "a", "x") → ["b"]
```
- Uma ligação que **poderia** levar o campo não leva nada se a origem nunca o recebeu.
- É um percurso em grafo que só segue as ligações que carregam o campo.
- Marque os visitados: pode haver ciclos.

## [matriz-de-acesso] O que o papel não deveria poder
médio · Segurança · pentest-20

`regras` diz o que cada papel pode: `{(papel, metodo, rota): quais}`, em que `quais` é `"todos"` ou `"seus"`. O que não está nas regras é proibido.

`observado` é uma lista de chamadas feitas no teste: `(papel, metodo, rota, e_dono, status)`. Escreva `violacoes(regras, observado)`, que devolve, na ordem, pares `(posicao, tipo)`:

- `"vazou"`, se a chamada teve sucesso (status de 200 a 299) e não podia;
- `"bloqueou"`, se podia e recebeu 401, 403 ou 404.

Outros status, como 500, não dizem nada sobre acesso.

```python inicio
def violacoes(regras, observado):
    ...
```
```python solucao
def violacoes(regras, observado):
    achados = []
    for i, (papel, metodo, rota, e_dono, status) in enumerate(observado):
        quais = regras.get((papel, metodo, rota))
        pode = quais == "todos" or (quais == "seus" and e_dono)
        if 200 <= status < 300 and not pode:
            achados.append((i, "vazou"))
        elif status in (401, 403, 404) and pode:
            achados.append((i, "bloqueou"))
    return achados
```
```python testes
regras = {("cliente", "GET", "/pedidos/{id}"): "seus", ("suporte", "GET", "/pedidos/{id}"): "todos"}
violacoes(regras, [("cliente", "GET", "/pedidos/{id}", True, 200), ("cliente", "GET", "/pedidos/{id}", False, 404)]) → []
violacoes(regras, [("cliente", "GET", "/pedidos/{id}", False, 200)]) → [(0, "vazou")]
violacoes(regras, [("suporte", "GET", "/pedidos/{id}", False, 403)]) → [(0, "bloqueou")]
violacoes(regras, [("suporte", "DELETE", "/pedidos/{id}", True, 204)]) → [(0, "vazou")]
violacoes(regras, [("cliente", "GET", "/pedidos/{id}", False, 500), ("cliente", "GET", "/pedidos/{id}", True, 500)]) → []
violacoes(regras, [(None, "GET", "/pedidos/{id}", False, 401), (None, "GET", "/pedidos/{id}", False, 200)]) → [(1, "vazou")]
```
- Calcule primeiro se a chamada **podia**. Só depois olhe o status.
- `regras.get(...)` devolve `None` para o que não está previsto, e isso já quer dizer proibido.

## [custo-da-consulta] Recusar antes de executar
difícil · Segurança · pentest-20

Uma consulta aninhada é uma lista de campos. Cada campo é `(nome, limite, filhos)`: `limite` é quantos itens a lista pode trazer, ou `None` se for um valor simples ou um objeto único, que conta como 1.

Escreva `custo(campos, padrao=50)`, com o total de valores que podem ser carregados: cada campo conta uma vez para **cada** item do pai. Um limite negativo ou maior que `padrao` vale `padrao`, porque é isso que o servidor aplica.

Escreva também `aceitar(campos, teto, fundo=5)`: devolve `False` se o custo passar do teto ou se houver mais de `fundo` níveis.

```python inicio
def custo(campos, padrao=50):
    return len(campos)

def aceitar(campos, teto, fundo=5):
    return custo(campos) <= teto
```
```python solucao
def custo(campos, padrao=50):
    total = 0
    for _, limite, filhos in campos:
        n = 1 if limite is None else limite if 0 <= limite <= padrao else padrao
        total += n * (1 + custo(filhos, padrao))
    return total

def aceitar(campos, teto, fundo=5):
    def niveis(campos):
        return 1 + max(niveis(filhos) for _, _, filhos in campos) if campos else 0
    return niveis(campos) <= fundo and custo(campos) <= teto
```
```python testes
nome = ("nome", None, [])
custo([nome, ("email", None, [])]) → 2
custo([("pedidos", 10, [nome])]) → 20
custo([("clientes", 50, [("pedidos", 50, [("itens", 50, [nome])])])]) → 252550
custo([("pedidos", 10**9, [nome]), ("pedidos", -1, [nome])]) → 200
custo([("pedidos", 0, [nome])]) → 0
custo([("cliente", None, [("pedidos", 5, [nome])])]) → 11
aceitar([("pedidos", 10, [nome])], 20) → True
aceitar([("pedidos", 10, [nome, nome])], 20) → False
aceitar([("a", None, [("b", None, [("c", None, [("d", None, [("e", None, [nome])])])])])], 1000) → False
```
- Um campo de lista com `n` itens custa `n`, mais `n` vezes o custo do que há dentro.
- Trate o limite antes de multiplicar. O negativo é um truque real contra servidores que só conferem se passou do máximo.
- A profundidade é outra função recursiva: 1 mais a maior profundidade entre os filhos.

## [gargalos] Por onde todo caminho passa
médio · Segurança · pentest-22

`setas` é um conjunto de pares `(a, b)`: quem controla `a` passa a controlar `b`. Escreva `gargalos(setas, origens, alvo)`, com os nós, em ordem alfabética, que, protegidos **sozinhos**, impedem todas as origens de chegar ao alvo. Não inclua as origens nem o alvo.

Se nenhuma origem chega ao alvo hoje, devolva uma lista vazia.

```python inicio
def gargalos(setas, origens, alvo):
    ...
```
```python solucao
def gargalos(setas, origens, alvo):
    def chega(sem=None):
        vistos = set(origens) - {sem}
        pilha = list(vistos)
        while pilha:
            atual = pilha.pop()
            for a, b in setas:
                if a == atual and b != sem and b not in vistos:
                    vistos.add(b)
                    pilha.append(b)
        return alvo in vistos
    if not chega():
        return []
    nos = {n for seta in setas for n in seta} - set(origens) - {alvo}
    return sorted(n for n in nos if not chega(n))
```
```python testes
gargalos({("u", "a"), ("a", "topo")}, ["u"], "topo") → ["a"]
gargalos({("u", "a"), ("u", "b"), ("a", "c"), ("b", "c"), ("c", "topo")}, ["u"], "topo") → ["c"]
gargalos({("u", "a"), ("u", "b"), ("a", "topo"), ("b", "topo")}, ["u"], "topo") → []
gargalos({("u", "a"), ("a", "topo"), ("v", "b"), ("b", "a")}, ["u", "v"], "topo") → ["a"]
gargalos({("u", "a"), ("a", "u"), ("a", "b"), ("b", "topo"), ("a", "beco")}, ["u"], "topo") → ["a", "b"]
gargalos({("topo", "a"), ("u", "b")}, ["u"], "topo") → []
gargalos({("u", "topo")}, ["u"], "topo") → []
```
- Primeiro escreva a pergunta simples: alguma origem chega ao alvo?
- Depois repita a pergunta ignorando um nó de cada vez.
- Um nó fora de qualquer caminho nunca é gargalo, e a mesma conta já mostra isso.

## [confianca-larga] Em quem este papel confia?
médio · Segurança · pentest-23

A nuvem aceita publicações cujo texto de identidade casa com um padrão. Um texto tem a forma `repo:DONO/NOME:CONTEXTO`. No padrão, `*` vale por qualquer sequência de caracteres, inclusive vazia, e **só ele** é especial.

Escreva `avaliar(padrao, repositorio)`, para um `repositorio` como `"acme/loja"`. Devolva:

- `"qualquer um"`, se casa com `repo:DONO-x/y:ref:refs/heads/main`, isto é, com uma organização alheia de nome parecido;
- senão `"outros repositórios"`, se casa com `repo:DONO/outro-qualquer:ref:refs/heads/main`;
- senão `"sem revisão"`, se casa com `repo:DONO/NOME:pull_request`;
- senão `"restrito"`.

```python inicio
def avaliar(padrao, repositorio):
    return "qualquer um" if padrao == "repo:*" else "restrito"
```
```python solucao
import re

def avaliar(padrao, repositorio):
    dono = repositorio.split("/")[0]
    expressao = ".*".join(re.escape(p) for p in padrao.split("*"))
    casos = [("qualquer um", f"repo:{dono}-x/y:ref:refs/heads/main"),
             ("outros repositórios", f"repo:{dono}/outro-qualquer:ref:refs/heads/main"),
             ("sem revisão", f"repo:{repositorio}:pull_request")]
    return next((nome for nome, texto in casos if re.fullmatch(expressao, texto)), "restrito")
```
```python testes
avaliar("repo:*", "acme/loja") → "qualquer um"
avaliar("repo:acme*", "acme/loja") → "qualquer um"
avaliar("repo:acme/*", "acme/loja") → "outros repositórios"
avaliar("repo:acme/loja:*", "acme/loja") → "sem revisão"
avaliar("repo:acme/loja:ref:refs/heads/main", "acme/loja") → "restrito"
avaliar("repo:acme/*:ref:refs/heads/main", "acme/loja") → "outros repositórios"
avaliar("repo:acme/loja:pull_request", "acme/loja") → "sem revisão"
avaliar("repo:a.me/*", "acme/loja") → "restrito"
```
- Transforme o padrão em uma expressão regular, protegendo tudo o que não é `*`.
- `re.escape` protege os outros caracteres. `re.fullmatch` exige que o texto **inteiro** case.
- Teste os casos do mais grave para o menos grave e pare no primeiro.

## [muitas-contas] Uma senha, muitas contas
médio · Segurança · pentest-24

Quem tenta a mesma senha comum em centenas de contas nunca erra muitas vezes em **uma**, e por isso não aciona o bloqueio. O que aparece é uma origem falhando em contas **diferentes**.

Cada evento é `(segundo, origem, conta, sucesso)`, em ordem de tempo. Escreva `suspeitas(eventos, contas=5, janela=600)`: as origens, em ordem alfabética, que falharam em pelo menos `contas` contas diferentes dentro de alguma janela. Duas falhas estão na mesma janela se a diferença entre elas for **menor** que `janela`.

Para cada origem, devolva um par com o nome e a lista, em ordem alfabética, das contas em que ela **conseguiu** entrar, em qualquer momento. São as que precisam de atenção agora.

```python inicio
def suspeitas(eventos, contas=5, janela=600):
    ...
```
```python solucao
from collections import defaultdict, deque

def suspeitas(eventos, contas=5, janela=600):
    recentes, entrou, marcadas = defaultdict(deque), defaultdict(set), set()
    for segundo, origem, conta, sucesso in eventos:
        if sucesso:
            entrou[origem].add(conta)
            continue
        fila = recentes[origem]
        fila.append((segundo, conta))
        while segundo - fila[0][0] >= janela:
            fila.popleft()
        if len({c for _, c in fila}) >= contas:
            marcadas.add(origem)
    return [(o, sorted(entrou[o])) for o in sorted(marcadas)]
```
```python testes
suspeitas([(i, "x", f"c{i}", False) for i in range(5)]) → [("x", [])]
suspeitas([(i, "x", "ana", False) for i in range(50)]) → []
suspeitas([(i * 200, "x", f"c{i}", False) for i in range(5)]) → []
suspeitas([(i * 149, "x", f"c{i}", False) for i in range(5)]) → [("x", [])]
suspeitas([(i * 150, "x", f"c{i}", False) for i in range(5)]) → []
suspeitas([(0, "x", "zeca", True)] + [(i + 1, "x", f"c{i}", False) for i in range(5)] + [(900, "x", "bia", True)]) → [("x", ["bia", "zeca"])]
suspeitas([(i, "xy"[i % 2], f"c{i}", False) for i in range(8)]) → []
suspeitas([(i, "xy"[i % 2], f"c{i}", False) for i in range(8)], contas=4) → [("x", []), ("y", [])]
```
- Guarde, para cada origem, só as falhas recentes. Ao chegar uma nova, jogue fora as que saíram da janela.
- Conte contas **diferentes**, e não falhas. Errar a própria senha 50 vezes é outra história.
- O sucesso pode vir antes ou depois das falhas. Guarde todos e só junte no fim.

## [quantos-casos] O teste enxerga essa diferença?
médio · IA · ia-13

Duas versões respondem aos mesmos casos. `melhorou` é quantos só a nova acertou; `piorou`, quantos só a antiga acertou. Os outros empataram e não ajudam a decidir.

Se as versões fossem iguais, cada discordância seria uma moeda honesta. Escreva `acaso(melhorou, piorou)`: a chance, arredondada em 4 casas, de as moedas darem um resultado **tão desigual quanto este ou mais**, para qualquer um dos lados.

Escreva também `decidir(melhorou, piorou, limite=0.05)`: `"nova"`, `"antiga"` ou `"não dá para saber"`. Só há decisão se a chance for **menor** que o limite.

```python inicio
def acaso(melhorou, piorou):
    ...

def decidir(melhorou, piorou, limite=0.05):
    return "nova" if melhorou > piorou else "antiga"
```
```python solucao
from math import comb

def acaso(melhorou, piorou):
    n, maior = melhorou + piorou, max(melhorou, piorou)
    cauda = sum(comb(n, k) for k in range(maior, n + 1)) / 2**n
    return round(min(1.0, 2 * cauda), 4)

def decidir(melhorou, piorou, limite=0.05):
    if acaso(melhorou, piorou) >= limite:
        return "não dá para saber"
    return "nova" if melhorou > piorou else "antiga"
```
```python testes
acaso(10, 6) → 0.4545
acaso(14, 2) → 0.0042
acaso(2, 14) → 0.0042
acaso(5, 5) → 1.0
acaso(0, 0) → 1.0
decidir(10, 6) → "não dá para saber"
decidir(14, 2) → "nova"
decidir(0, 6) → "antiga"
decidir(5, 0) → "não dá para saber"
decidir(130, 90) → "nova"
```
- Com `n` moedas, há `2**n` sequências, e `comb(n, k)` delas têm exatamente `k` caras.
- Some de `max(melhorou, piorou)` até `n` e dobre, porque o desequilíbrio poderia ser para o outro lado.
- Com 5 a 5, dobrar passa de 1. Uma chance não passa de 1.

## [taxa-real] O que o juiz esconde
médio · IA · ia-13

Um juiz automático foi comparado com pessoas. `calibracao` é uma lista de pares `(pessoa, juiz)`, com `True` para aprovado. Depois ele julgou sozinho muitas respostas, e `aprovadas` é a fração que aprovou.

Escreva `taxa_real(calibracao, aprovadas)`, com a estimativa da fração realmente boa, arredondada em 3 casas e limitada entre 0 e 1.

Devolva `None` se a calibração não permitir a conta: faltam exemplos bons ou ruins, ou o juiz não aprova os bons com frequência **pelo menos 0,2 maior** que os ruins.

```python inicio
def taxa_real(calibracao, aprovadas):
    return aprovadas
```
```python solucao
def taxa_real(calibracao, aprovadas):
    bons = [juiz for pessoa, juiz in calibracao if pessoa]
    ruins = [juiz for pessoa, juiz in calibracao if not pessoa]
    if not bons or not ruins:
        return None
    aprova_bons, aprova_ruins = sum(bons) / len(bons), sum(ruins) / len(ruins)
    distancia = aprova_bons - aprova_ruins
    if distancia < 0.2 - 1e-9:
        return None
    return round(min(1.0, max(0.0, (aprovadas - aprova_ruins) / distancia)), 3)
```
```python testes
B, R = [(True, True)], [(False, True)]
b, r = [(True, False)], [(False, False)]
taxa_real(B * 10 + r * 10, 0.8) → 0.8
taxa_real(B * 19 + b * 1 + R * 6 + r * 14, 0.9) → 0.923
taxa_real(B * 19 + b * 1 + R * 6 + r * 14, 0.8) → 0.769
taxa_real(B * 19 + b * 1 + R * 6 + r * 14, 0.2) → 0.0
taxa_real(B * 8 + b * 2 + r * 10, 0.9) → 1.0
taxa_real(B * 90 + R * 10, 0.9) → None
taxa_real(B * 50, 0.9) → None
taxa_real(B * 9 + b * 1 + R * 7 + r * 3, 0.8) → 0.5
taxa_real(b * 10 + R * 10, 0.5) → None
```
- Meça duas taxas: das boas, quantas o juiz aprova; das ruins, quantas ele também aprova.
- A fração aprovada mistura as duas. Isole a verdadeira: `(aprovadas - aprova_ruins) / (aprova_bons - aprova_ruins)`.
- Cuidado com a comparação no limite exato: `0.9 - 0.7` não dá exatamente `0.2` no computador. Aceite uma folga mínima.

## [busca-que-respeita] Juntar, filtrar e não enganar
difícil · IA · ia-14

`listas` traz o resultado de várias buscas: cada uma é uma lista de identificadores, do melhor para o pior. `docs` dá os dados de cada documento: `{"grupos": {...}, "de": dia, "ate": dia ou None}`.

Escreva `buscar(listas, docs, grupos, hoje, k)`, com os `k` melhores identificadores:

- Só valem documentos em que a pessoa tem **algum** grupo em comum e que estão vigentes: `de <= hoje`, e `ate` é `None` ou `hoje < ate`.
- Um identificador que não está em `docs` foi apagado na origem: ignore.
- A nota é a soma, em cada lista, de `1 / (60 + posição)`. A posição começa em 1 e é contada **depois** de tirar os que não valem. Um documento repetido na mesma lista conta só na primeira vez.
- Empate: ordem alfabética.

```python inicio
def buscar(listas, docs, grupos, hoje, k):
    melhores = listas[0][:k]
    return [d for d in melhores if docs[d]["grupos"] & set(grupos)]
```
```python solucao
from collections import defaultdict
from fractions import Fraction

def buscar(listas, docs, grupos, hoje, k):
    def vale(d):
        doc = docs.get(d)
        return (doc is not None and bool(doc["grupos"] & set(grupos))
                and doc["de"] <= hoje and (doc["ate"] is None or hoje < doc["ate"]))
    notas = defaultdict(Fraction)
    for lista in listas:
        validos = dict.fromkeys(d for d in lista if vale(d))
        for posicao, d in enumerate(validos, 1):
            notas[d] += Fraction(1, 60 + posicao)
    return sorted(notas, key=lambda d: (-notas[d], d))[:k]
```
```python testes
doc = lambda g, de=0, ate=None: {"grupos": set(g), "de": de, "ate": ate}
D = {"a": doc("x"), "b": doc("y"), "c": doc("xy"), "velho": doc("x", 0, 10), "novo": doc("x", 10), "e": doc("x")}
buscar([["b", "a", "c"]], D, ["x"], 5, 2) → ["a", "c"]
buscar([["velho", "novo"]], D, ["x"], 10, 5) → ["novo"]
buscar([["velho", "novo"]], D, ["x"], 9, 5) → ["velho"]
buscar([["a", "c"], ["c", "e"]], D, ["x"], 5, 3) → ["c", "a", "e"]
buscar([["a"], ["c"]], D, ["x"], 5, 2) → ["a", "c"]
buscar([["apagado", "a"]], D, ["x"], 5, 2) → ["a"]
buscar([["e", "e", "a"], ["a"]], D, ["x"], 5, 2) → ["a", "e"]
buscar([["b", "b", "b", "e", "a"], ["a", "c", "e"]], D, ["x"], 5, 1) → ["a"]
buscar([["a"]], D, [], 5, 2) → []
buscar([["b"] * 100 + ["c"], ["e", "c"]], D, ["x"], 5, 1) → ["c"]
```
- Escreva primeiro uma função que diz se **um** documento vale para esta pessoa, hoje.
- Filtre cada lista antes de numerar as posições. `dict.fromkeys` tira repetidos e mantém a ordem.
- Corte em `k` só no fim, depois de somar tudo.

## [retomar-agente] O que fazer depois da queda
difícil · IA · ia-15

O diário de um agente guarda eventos, na ordem:

- `("decidiu", n, ferramenta)`: o modelo escolheu o passo `n`;
- `("comecou", n)`: a chamada saiu;
- `("terminou", n)`: o resultado foi gravado;
- `("fim",)`: o modelo concluiu a tarefa.

`tipos` diz como é cada ferramenta: `"leitura"`, `"repetivel"`, `"consultavel"` ou `"sem volta"`. Escreva `retomar(diario, tipos, limite)`, que devolve o que fazer ao religar:

- `("pronto", None)` se já houve fim;
- `("executar", n)` se o último passo foi decidido e não começou;
- se começou e não terminou: `("repetir", n)` para leitura e repetível, `("consultar", n)` para consultável, e `("pessoa", n)` para sem volta **ou ferramenta desconhecida**;
- `("repetir", n)` só vale se o passo começou menos de `limite` vezes; do contrário, `("pessoa", n)`;
- `("decidir", None)` se tudo terminou, ou se o diário está vazio.

```python inicio
def retomar(diario, tipos, limite=3):
    if not diario:
        return ("decidir", None)
    ultimo = diario[-1]
    return ("repetir", ultimo[1]) if ultimo[0] == "comecou" else ("decidir", None)
```
```python solucao
def retomar(diario, tipos, limite=3):
    if any(e[0] == "fim" for e in diario):
        return ("pronto", None)
    decisoes = [e for e in diario if e[0] == "decidiu"]
    if not decisoes:
        return ("decidir", None)
    _, n, ferramenta = decisoes[-1]
    if ("terminou", n) in diario:
        return ("decidir", None)
    vezes = diario.count(("comecou", n))
    if vezes == 0:
        return ("executar", n)
    tipo = tipos.get(ferramenta)
    if tipo in ("leitura", "repetivel") and vezes < limite:
        return ("repetir", n)
    return ("consultar", n) if tipo == "consultavel" else ("pessoa", n)
```
```python testes
T = {"ler": "leitura", "pagar": "repetivel", "comprar": "consultavel", "email": "sem volta"}
retomar([], T) → ("decidir", None)
retomar([("decidiu", 1, "pagar")], T) → ("executar", 1)
retomar([("decidiu", 1, "pagar"), ("comecou", 1)], T) → ("repetir", 1)
retomar([("decidiu", 1, "email"), ("comecou", 1)], T) → ("pessoa", 1)
retomar([("decidiu", 1, "comprar"), ("comecou", 1)], T) → ("consultar", 1)
retomar([("decidiu", 1, "outra"), ("comecou", 1)], T) → ("pessoa", 1)
retomar([("decidiu", 1, "ler"), ("comecou", 1), ("comecou", 1), ("comecou", 1)], T) → ("pessoa", 1)
retomar([("decidiu", 1, "email"), ("comecou", 1), ("terminou", 1)], T) → ("decidir", None)
retomar([("decidiu", 1, "ler"), ("comecou", 1), ("terminou", 1), ("decidiu", 2, "email")], T) → ("executar", 2)
retomar([("decidiu", 1, "ler"), ("comecou", 1), ("terminou", 1), ("fim",)], T) → ("pronto", None)
```
- Só o **último** passo decidido pode estar pela metade. Ache-o primeiro.
- Conte quantas vezes ele começou e veja se terminou. Isso separa "nunca saiu" de "não sei o que houve".
- Uma ferramenta que ninguém classificou deve cair no caso mais cuidadoso, e não no mais comum.

## [conta-do-cache] Quanto do pedido foi de graça?
difícil · IA · ia-16

Cada pedido a um modelo é `(minuto, blocos)`, em ordem de tempo. Cada bloco é `(conteudo, tokens)`. O provedor reaproveita o **maior começo idêntico** ao de algum pedido anterior ainda guardado: blocos iguais, na mesma ordem, desde o primeiro.

Um começo fica guardado por `duracao` minutos desde a última vez em que foi gravado **ou lido**, e vale se passaram no máximo `duracao`. Os preços, por token, são 0,1 para o que foi lido do cache e 1,25 para o resto, que é gravado.

Escreva `custo(pedidos, duracao=5)`, com o total arredondado em 2 casas.

```python inicio
def custo(pedidos, duracao=5):
    return round(sum(1.25 * t for _, blocos in pedidos for _, t in blocos), 2)
```
```python solucao
def custo(pedidos, duracao=5):
    visto, total = {}, 0          # começo -> minuto em que foi usado pela última vez
    for minuto, blocos in pedidos:
        comecos = [tuple(blocos[:i + 1]) for i in range(len(blocos))]
        lendo = True
        for comeco in comecos:
            lendo = lendo and comeco in visto and minuto - visto[comeco] <= duracao
            total += comeco[-1][1] * (0.1 if lendo else 1.25)
        for comeco in comecos:
            visto[comeco] = minuto
    return round(total, 2)
```
```python testes
I, F, a, b, c = ("instruções", 1000), ("ferramentas", 500), ("a", 100), ("b", 100), ("c", 100)
custo([(0, [I, a])]) → 1375.0
custo([(0, [I, a]), (1, [I, b])]) → 1600.0
custo([(0, [I, a]), (6, [I, b])]) → 2750.0
custo([(0, [I]), (5, [I]), (10, [I])]) → 1450.0
custo([(0, [("hora 1", 5), I]), (1, [("hora 2", 5), I])]) → 2512.5
custo([(0, [I, F]), (1, [F, I])]) → 3750.0
custo([(0, [I, a]), (1, [I, a, b]), (2, [I, a, b, c])]) → 1855.0
custo([(0, [I, a, b]), (1, [I, c, b])]) → 1850.0
custo([]) → 0
```
- Um "começo" é a tupla dos primeiros blocos. Um pedido com três blocos tem três começos.
- Guarde, para cada começo, o minuto do último uso. Ler também renova.
- Assim que um começo não é achado, tudo dali em diante é gravado, mesmo que os blocos já tenham aparecido em outro lugar.

## [disjuntor] Parar de insistir no provedor caído
médio · IA · ia-17

Há um provedor principal e um reserva. `eventos` é uma lista de `(segundo, principal_ok)`, em ordem: um pedido por item, e se o principal **funcionaria** naquele momento.

Escreva `rotas(eventos, falhas=3, pausa=30)`, que devolve, para cada pedido, quem foi chamado:

- `"principal"`: foi chamado e respondeu;
- `"os dois"`: o principal foi chamado, falhou, e o reserva atendeu;
- `"reserva"`: o principal nem foi tentado.

Depois de `falhas` falhas **seguidas**, o disjuntor abre, e o principal não é tentado. Passados `pausa` segundos ou mais desde que abriu, o próximo pedido é um teste: se funcionar, volta ao normal, com a contagem zerada; se falhar, abre de novo a partir daquele momento.

```python inicio
def rotas(eventos, falhas=3, pausa=30):
    return ["principal" if ok else "os dois" for _, ok in eventos]
```
```python solucao
def rotas(eventos, falhas=3, pausa=30):
    seguidas, aberto_desde, saida = 0, None, []
    for segundo, ok in eventos:
        if aberto_desde is not None and segundo - aberto_desde < pausa:
            saida.append("reserva")
        elif ok:
            seguidas, aberto_desde = 0, None
            saida.append("principal")
        else:
            seguidas += 1
            if aberto_desde is not None or seguidas >= falhas:
                aberto_desde = segundo
            saida.append("os dois")
    return saida
```
```python testes
f = lambda *s: [(x, False) for x in s]
v = lambda *s: [(x, True) for x in s]
rotas(v(0, 1)) → ["principal", "principal"]
rotas(f(0, 1, 2, 3)) → ["os dois", "os dois", "os dois", "reserva"]
rotas(f(0, 1) + v(2) + f(3, 4) + v(5)) → ["os dois", "os dois", "principal", "os dois", "os dois", "principal"]
rotas(f(0, 1, 2) + v(31, 32)) → ["os dois", "os dois", "os dois", "reserva", "principal"]
rotas(f(0, 1, 2, 32) + v(33, 61, 62)) → ["os dois", "os dois", "os dois", "os dois", "reserva", "reserva", "principal"]
rotas(f(0, 1, 2) + v(32) + f(33, 34) + v(35)) → ["os dois", "os dois", "os dois", "principal", "os dois", "os dois", "principal"]
rotas(f(0) + v(1), falhas=1, pausa=1) → ["os dois", "principal"]
rotas([]) → []
```
- Guarde duas coisas: quantas falhas seguidas e desde quando está aberto, ou `None`.
- O teste depois da pausa é um pedido comum ao principal. A diferença é que **uma** falha basta para abrir de novo.
- O sucesso zera a contagem, inclusive com o disjuntor fechado.

## [mistura-ou-defeito] Por que a média caiu?
médio · IA · ia-18

`antes` e `depois` dão, por tipo de pergunta, `(quantidade, resolvidas)`. Escreva `separar(antes, depois)`, com uma tupla de dois números, em **pontos percentuais** e arredondados em 1 casa:

- `mistura`: quanto a taxa total mudaria se cada tipo mantivesse a taxa de antes, com as quantidades de depois;
- `desempenho`: o resto da mudança total.

Um tipo que só existe em `depois` não tem taxa anterior. Use para ele a taxa **total** de antes. Um tipo que sumiu, ou com quantidade zero, não atrapalha.

```python inicio
def separar(antes, depois):
    taxa = lambda d: sum(r for _, r in d.values()) / sum(n for n, _ in d.values())
    return (0.0, round(100 * (taxa(depois) - taxa(antes)), 1))
```
```python solucao
def separar(antes, depois):
    def total(d):
        return sum(r for _, r in d.values()) / sum(n for n, _ in d.values())
    geral = total(antes)
    def taxa_antiga(tipo):
        n, r = antes.get(tipo, (0, 0))
        return r / n if n else geral
    volume = sum(n for n, _ in depois.values())
    esperada = sum(n * taxa_antiga(t) for t, (n, _) in depois.items()) / volume
    # somar 0.0 troca o "-0.0" do arredondamento por 0.0
    return (round(100 * (esperada - geral), 1) + 0.0, round(100 * (total(depois) - esperada), 1) + 0.0)
```
```python testes
nov = {"simples": (600, 480), "cobertura": (300, 180), "reembolso": (100, 50)}
separar(nov, {"simples": (450, 360), "cobertura": (300, 126), "reembolso": (250, 125)}) → (-4.5, -5.4)
separar(nov, nov) → (0.0, 0.0)
separar(nov, {"simples": (100, 80), "cobertura": (100, 60), "reembolso": (800, 400)}) → (-17.0, 0.0)
separar(nov, {"simples": (600, 420), "cobertura": (300, 150), "reembolso": (100, 40)}) → (0.0, -10.0)
separar(nov, {"simples": (100, 80), "novo": (100, 20)}) → (4.5, -25.5)
separar(nov, {"simples": (10, 8), "cobertura": (0, 0)}) → (9.0, 0.0)
separar({"a": (100, 90), "b": (100, 10)}, {"a": (190, 152), "b": (10, 0)}) → (36.0, -10.0)
```
- Calcule três taxas: a total de antes, a total de depois e a **esperada**, com volumes novos e taxas antigas.
- A mistura é a esperada menos a de antes. O desempenho é a de depois menos a esperada. As duas somam a mudança inteira.
- No último teste a média **subiu**, embora os dois tipos tenham piorado. É esse engano que a separação revela.

## [todas-as-ordens] O que pode dar errado entre duas operações
difícil · Sistemas · arquitetura-13

Duas operações rodam ao mesmo tempo sobre um saldo. Cada uma é uma lista de passos:

- `("ler",)`: copia o saldo para uma anotação só dela;
- `("gravar", n)`: o saldo passa a ser a anotação mais `n`;
- `("somar", n)`: soma `n` direto ao saldo, de uma vez;
- `("exigir", minimo)`: se a **anotação** for menor que `minimo`, a operação para ali, e os passos seguintes dela não fazem nada.

Escreva `finais(a, b, saldo)`: a lista, em ordem crescente e sem repetição, de todos os saldos finais possíveis, considerando toda intercalação que respeite a ordem dentro de cada operação.

```python inicio
def finais(a, b, saldo):
    for passo in a + b:
        if passo[0] == "somar":
            saldo += passo[1]
    return [saldo]
```
```python solucao
def finais(a, b, saldo):
    achados = set()
    def seguir(filas, notas, saldo):
        if not any(filas):
            achados.add(saldo)
            return
        for i in (0, 1):
            if not filas[i]:
                continue
            (passo, *arg), resto = filas[i][0], filas[i][1:]
            novas, novo = list(notas), saldo
            if passo == "ler":
                novas[i] = saldo
            elif passo == "gravar":
                novo = notas[i] + arg[0]
            elif passo == "somar":
                novo = saldo + arg[0]
            elif notas[i] < arg[0]:
                resto = []
            outras = list(filas)
            outras[i] = resto
            seguir(outras, novas, novo)
    seguir([a, b], [None, None], saldo)
    return sorted(achados)
```
```python testes
soma = [("somar", 10)]
le = [("ler",), ("gravar", 10)]
saca = lambda n: [("ler",), ("exigir", n), ("somar", -n)]
finais(soma, soma, 0) → [20]
finais(le, le, 0) → [10, 20]
finais(le, [("somar", 5)], 0) → [10, 15]
finais(saca(60), saca(60), 100) → [-20, 40]
finais(saca(60), saca(30), 100) → [10]
finais(saca(60), saca(60), 50) → [50]
finais(saca(60), soma, 55) → [5, 65]
finais([], soma, 1) → [11]
finais([], [], 7) → [7]
```
- Em cada momento, ou a primeira operação dá o próximo passo, ou a segunda. Tente os dois caminhos, com recursão.
- Passe adiante **cópias** do estado: o que falta de cada uma, as duas anotações e o saldo. Alterar a mesma lista mistura os caminhos.
- Quando a exigência falha, esvazie o que falta daquela operação.

## [na-data] O valor que valia, e o que se sabia
médio · Código do dia a dia · arquitetura-14

Cada fato é `(vale_de, registrado, valor)`, com datas em texto, como `"2026-03-01"`. Um fato vale até começar o próximo. Para a mesma `vale_de`, o registrado por último corrige os anteriores.

Escreva `valor_em(fatos, vale_em, sabido_em)`: o valor para o dia `vale_em`, usando só o que estava registrado até `sabido_em`, inclusive. Devolva `None` se nada valia.

Escreva também `diferencas(fatos, usados, hoje)`. `usados` é uma lista de `(dia, sabido_em)`, de documentos já emitidos. Devolva, na ordem, `(dia, diferenca)` para cada documento cujo valor mudaria com o que se sabe `hoje`: positiva se faltou cobrar.

Os fatos podem vir fora de ordem. Dentro de `usados`, sempre havia um valor.

```python inicio
def valor_em(fatos, vale_em, sabido_em):
    return fatos[-1][2]

def diferencas(fatos, usados, hoje):
    return []
```
```python solucao
def valor_em(fatos, vale_em, sabido_em):
    validos = [f for f in fatos if f[0] <= vale_em and f[1] <= sabido_em]
    return max(validos, key=lambda f: (f[0], f[1]))[2] if validos else None

def diferencas(fatos, usados, hoje):
    pares = [(dia, valor_em(fatos, dia, hoje) - valor_em(fatos, dia, sabido)) for dia, sabido in usados]
    return [(dia, d) for dia, d in pares if d]
```
```python testes
F = [("2026-03-01", "2026-04-02", 108), ("2026-01-01", "2025-12-20", 100), ("2026-03-01", "2026-03-09", 110)]
valor_em(F, "2026-03-05", "2026-03-05") → 100
valor_em(F, "2026-03-05", "2026-03-09") → 110
valor_em(F, "2026-03-05", "2026-12-31") → 108
valor_em(F, "2026-02-28", "2026-12-31") → 100
valor_em(F, "2025-12-31", "2026-12-31") → None
valor_em(F, "2026-03-05", "2025-01-01") → None
diferencas(F, [("2026-02-10", "2026-02-10"), ("2026-03-05", "2026-03-05"), ("2026-03-20", "2026-03-20")], "2026-12-31") → [("2026-03-05", 8), ("2026-03-20", -2)]
diferencas(F, [("2026-03-05", "2026-05-01")], "2026-12-31") → []
valor_em([("2026-01-01", "2026-02-01", 5), ("2026-01-10", "2026-01-05", 7)], "2026-01-15", "2026-03-01") → 7
```
- São dois filtros: a vigência já começou **e** o registro já existia.
- Entre os que sobram, vence a vigência mais recente. O registro só desempata.
- Datas em texto no formato ano, mês e dia podem ser comparadas diretamente.

## [vigencias] Dias sem preço, dias com dois
difícil · SQL · arquitetura-14

A tabela `tarifas` tem `rota`, `vale_de`, `vale_ate` e `centavos`. O início conta e o fim **não** conta; `vale_ate` nulo quer dizer que ainda vale.

Em cada rota, compare cada tarifa com a **seguinte**, na ordem de `vale_de`. Mostre as que não se encaixam, com as colunas:

- `rota`;
- `problema`: `buraco`, se há dias sem tarifa entre as duas, ou `sobreposição`, se há dias com duas;
- `de`: o primeiro dia do problema;
- `ate`: o início da seguinte, no caso de buraco. Na sobreposição, o menor dos dois fins, ou nulo se nenhuma das duas termina.

Nenhuma rota tem duas tarifas com o mesmo início. Ordene por `rota` e `de`.

```sql inicio
SELECT rota, 'buraco' AS problema, vale_ate AS de, vale_ate AS ate
FROM tarifas
WHERE vale_ate IS NOT NULL;
```
```sql solucao
WITH pares AS (
  SELECT rota, vale_ate,
         lead(vale_de)  OVER w AS prox_de,
         lead(vale_ate) OVER w AS prox_ate
  FROM tarifas
  WINDOW w AS (PARTITION BY rota ORDER BY vale_de)
)
SELECT rota,
       CASE WHEN vale_ate < prox_de THEN 'buraco' ELSE 'sobreposição' END AS problema,
       CASE WHEN vale_ate < prox_de THEN vale_ate ELSE prox_de END AS de,
       CASE WHEN vale_ate < prox_de THEN prox_de ELSE least(vale_ate, prox_ate) END AS ate
FROM pares
WHERE prox_de IS NOT NULL AND vale_ate IS DISTINCT FROM prox_de
ORDER BY rota, de;
```
```sql testes
INSERT INTO tarifas VALUES
  ('SP-BA', '2026-01-01', NULL, 900), ('SP-BA', '2026-05-01', NULL, 950),
  ('SP-CE', '2026-01-01', '2026-12-01', 700), ('SP-CE', '2026-02-01', '2026-03-01', 650);
DELETE FROM tarifas WHERE rota = 'SP-RJ';
```
- `lead(coluna) OVER (PARTITION BY rota ORDER BY vale_de)` traz o valor da linha seguinte da mesma rota.
- O encaixe perfeito é o fim de uma ser igual ao início da outra. Um fim nulo não é igual a nada: use `IS DISTINCT FROM`.
- `least` ignora os nulos, que é justamente o que o fim da sobreposição pede.

## [processo-completo] O fluxo tem saída?
médio · Sistemas · arquitetura-15

`transicoes` é um dicionário `{(estado, evento): proximo}`. Escreva `revisar(transicoes, inicio, finais)`, que devolve um dicionário com três listas, cada uma em ordem alfabética:

- `"inalcançáveis"`: estados citados a que não se chega partindo do início;
- `"presos"`: estados alcançáveis de onde **nenhum** final pode ser atingido;
- `"finais com saída"`: estados finais que têm alguma transição partindo deles.

Um estado é citado se aparece nas transições, nos finais ou se é o início.

```python inicio
def revisar(transicoes, inicio, finais):
    return {"inalcançáveis": [], "presos": [], "finais com saída": []}
```
```python solucao
def revisar(transicoes, inicio, finais):
    def alcanca(origem):
        vistos, pilha = {origem}, [origem]
        while pilha:
            atual = pilha.pop()
            for (de, _), para in transicoes.items():
                if de == atual and para not in vistos:
                    vistos.add(para)
                    pilha.append(para)
        return vistos
    finais = set(finais)
    citados = {e for e, _ in transicoes} | set(transicoes.values()) | finais | {inicio}
    vivos = alcanca(inicio)
    return {
        "inalcançáveis": sorted(citados - vivos),
        "presos": sorted(e for e in vivos if not alcanca(e) & finais),
        "finais com saída": sorted({e for e, _ in transicoes} & finais),
    }
```
```python testes
T = {("novo", "pagou"): "pago", ("pago", "enviou"): "fim"}
revisar(T, "novo", ["fim"]) → {"inalcançáveis": [], "presos": [], "finais com saída": []}
revisar({**T, ("pago", "cancelou"): "estornando"}, "novo", ["fim"]) → {"inalcançáveis": [], "presos": ["estornando"], "finais com saída": []}
revisar({**T, ("análise", "ok"): "pago"}, "novo", ["fim"]) → {"inalcançáveis": ["análise"], "presos": [], "finais com saída": []}
revisar({**T, ("fim", "reabriu"): "novo"}, "novo", ["fim"]) → {"inalcançáveis": [], "presos": [], "finais com saída": ["fim"]}
revisar({("a", "x"): "b", ("b", "x"): "a"}, "a", ["fim"]) → {"inalcançáveis": ["fim"], "presos": ["a", "b"], "finais com saída": []}
revisar({**T, ("novo", "travou"): "e1", ("e1", "x"): "e2", ("e2", "x"): "e1"}, "novo", ["fim"]) → {"inalcançáveis": [], "presos": ["e1", "e2"], "finais com saída": []}
revisar({}, "só", ["só"]) → {"inalcançáveis": [], "presos": [], "finais com saída": []}
```
- Escreva uma função que devolve todos os estados alcançáveis a partir de um. Ela resolve as duas primeiras listas.
- "Preso" não é só quem não tem saída: dois estados que apontam um para o outro também prendem.
- Um estado final alcança a si mesmo, e por isso nunca está preso.

## [melhor-corte] Dividir em dois, gastando pouco
difícil · Algoritmos · arquitetura-16

`relacoes` é um dicionário `{(a, b): custo}`: quanto custa separar os módulos `a` e `b`. `pessoas` diz quantas cuidam de cada módulo.

Escreva `cortar(pessoas, relacoes, maximo)`, que divide **todos** os módulos em dois grupos, nenhum vazio, com no máximo `maximo` pessoas em cada um, pelo menor custo total.

Devolva `(custo, grupo)`, em que `grupo` é a lista, em ordem alfabética, do grupo que contém o **primeiro** módulo em ordem alfabética. Em empate de custo, prefira o menor `grupo` na comparação de listas do Python. Devolva `None` se não houver divisão possível. Há no máximo 14 módulos.

```python inicio
def cortar(pessoas, relacoes, maximo):
    primeiro = min(pessoas)
    return (0, [primeiro])
```
```python solucao
def cortar(pessoas, relacoes, maximo):
    nomes = sorted(pessoas)
    total, melhor = sum(pessoas.values()), None
    for escolha in range(2 ** (len(nomes) - 1) - 1):          # a última deixaria o outro grupo vazio
        grupo = [nomes[0]] + [n for i, n in enumerate(nomes[1:]) if escolha >> i & 1]
        dentro = sum(pessoas[n] for n in grupo)
        if dentro > maximo or total - dentro > maximo:
            continue
        custo = sum(c for (a, b), c in relacoes.items() if (a in grupo) != (b in grupo))
        if melhor is None or (custo, grupo) < melhor:
            melhor = (custo, grupo)
    return melhor
```
```python testes
cortar({"a": 3, "b": 3}, {("a", "b"): 7}, 5) → (7, ["a"])
cortar({"a": 3, "b": 3, "c": 3}, {("a", "b"): 9, ("b", "c"): 1}, 6) → (1, ["a", "b"])
cortar({"a": 3, "b": 3, "c": 3}, {("a", "b"): 9, ("b", "c"): 1}, 5) → None
cortar({"a": 1, "b": 1, "c": 1, "d": 1}, {("a", "b"): 5, ("c", "d"): 5, ("b", "c"): 2, ("a", "d"): 1}, 3) → (3, ["a", "b"])
cortar({"a": 1, "b": 1, "c": 1}, {}, 9) → (0, ["a"])
cortar({"só": 2}, {}, 9) → None
cortar({"a": 4, "b": 2, "c": 2, "d": 2}, {("a", "b"): 1, ("a", "c"): 8, ("a", "d"): 1, ("b", "d"): 3}, 6) → (2, ["a", "c"])
cortar({chr(97 + i): 1 for i in range(14)}, {(chr(97 + i), chr(98 + i)): 2 if i == 6 else 5 for i in range(13)}, 10) → (2, ["a", "b", "c", "d", "e", "f", "g"])
```
- Fixe o primeiro módulo em um dos lados. Cada um dos outros vai para um lado ou para o outro: são `2 ** (n - 1)` escolhas.
- Uma delas deixa o segundo grupo vazio. Não a considere.
- Comparar as tuplas `(custo, grupo)` já resolve o desempate.

## [excecao-vencida] A lista que não pode crescer
fácil · Código do dia a dia · arquitetura-17

Uma verificação automática encontra `violacoes`, uma lista de textos. `excecoes` é um dicionário `{violacao: data_de_fim}`, com datas como `"2026-12-31"`. A exceção ainda vale no próprio dia do fim.

Escreva `conferir(violacoes, excecoes, hoje)`, que devolve `(passa, avisos)`:

- `passa` é `False` se houver alguma violação **sem** exceção. Exceção vencida não reprova.
- `avisos` é uma lista de textos em ordem alfabética: `"nova: X"`, para violação sem exceção; `"vencida: X"`, para violação com exceção vencida; e `"remover: X"`, para exceção cuja violação já não existe.

Uma violação pode aparecer repetida; avise uma vez só.

```python inicio
def conferir(violacoes, excecoes, hoje):
    return (not violacoes, violacoes)
```
```python solucao
def conferir(violacoes, excecoes, hoje):
    achadas = set(violacoes)
    novas = achadas - excecoes.keys()
    avisos = [f"nova: {v}" for v in novas]
    avisos += [f"vencida: {v}" for v in achadas & excecoes.keys() if excecoes[v] < hoje]
    avisos += [f"remover: {v}" for v in excecoes.keys() - achadas]
    return (not novas, sorted(avisos))
```
```python testes
conferir([], {}, "2026-12-31") → (True, [])
conferir(["a lê b"], {}, "2026-12-31") → (False, ["nova: a lê b"])
conferir(["a lê b"], {"a lê b": "2026-12-31"}, "2026-12-31") → (True, [])
conferir(["a lê b"], {"a lê b": "2026-12-30"}, "2026-12-31") → (True, ["vencida: a lê b"])
conferir([], {"a lê b": "2027-01-01"}, "2026-12-31") → (True, ["remover: a lê b"])
conferir(["x", "y", "x"], {"y": "2020-01-01", "z": "2020-01-01"}, "2026-12-31") → (False, ["nova: x", "remover: z", "vencida: y"])
```
- Conjuntos resolvem quase tudo: `-` dá a diferença, e `&`, o que há em comum.
- As chaves de um dicionário já se comportam como um conjunto: `excecoes.keys()`.

## [quantas-maquinas] A conta que aguenta o dia ruim
médio · Sistemas · system-design-13

Escreva `planejar(pico, por_maquina, uso, zonas, crescimento, meses)`, com o total de máquinas necessárias daqui a `meses` meses.

- `pico` são os pedidos por segundo de hoje, e crescem `crescimento` por cento **ao mês**, acumulando.
- Cada máquina atende `por_maquina` pedidos por segundo, mas só pode ser usada até `uso` por cento.
- As máquinas ficam divididas **por igual** entre as zonas, e o pico precisa ser atendido com uma zona inteira fora. Com uma zona só, não há essa proteção.

As porcentagens são números inteiros. O resultado precisa ser exato, inclusive quando a conta dá um número redondo.

```python inicio
from math import ceil

def planejar(pico, por_maquina, uso, zonas, crescimento, meses):
    return ceil(pico / por_maquina)
```
```python solucao
from fractions import Fraction
from math import ceil

def planejar(pico, por_maquina, uso, zonas, crescimento, meses):
    demanda = pico * (1 + Fraction(crescimento, 100)) ** meses
    necessarias = ceil(demanda / (por_maquina * Fraction(uso, 100)))
    if zonas == 1:
        return necessarias
    return ceil(Fraction(necessarias, zonas - 1)) * zonas
```
```python testes
planejar(24000, 800, 65, 3, 0, 0) → 72
planejar(24000, 800, 65, 2, 0, 0) → 94
planejar(1000, 100, 100, 1, 0, 0) → 10
planejar(1000, 100, 50, 1, 0, 0) → 20
planejar(1000, 100, 70, 3, 0, 0) → 24
planejar(1000, 100, 100, 1, 10, 1) → 11
planejar(1000, 100, 100, 1, 10, 2) → 13
planejar(1000, 1100, 100, 3, 10, 1) → 3
planejar(700, 10, 70, 1, 0, 0) → 100
planejar(5000, 250, 60, 4, 5, 12) → 80
```
- São três contas em sequência: o pico futuro, as máquinas para ele, e a repartição pelas zonas que sobram.
- Arredonde para cima **por zona** e só depois multiplique pelo número de zonas.
- `1000 * 1.1` dá `1100.0000000000002`, e o arredondamento para cima acrescenta uma máquina. `Fraction` faz a conta exata.

## [mover-pouco] Aliviar a máquina cheia
difícil · Algoritmos · system-design-14

`onde` diz em que máquina está cada cliente, e `peso`, quanto ele ocupa. As máquinas são numeradas de 0 a `maquinas - 1`, e nenhuma pode passar de `maximo`.

Mover um cliente é arriscado. Escreva `mover(onde, peso, maquinas, maximo)`, com o **menor número** de clientes que precisam mudar de máquina para que todas fiquem dentro do limite. Devolva `None` se não houver arranjo possível.

Há no máximo 12 clientes e 4 máquinas.

```python inicio
def mover(onde, peso, maquinas, maximo):
    return 0
```
```python solucao
def mover(onde, peso, maquinas, maximo):
    clientes = sorted(onde, key=lambda c: -peso[c])          # os maiores primeiro: falha mais cedo
    melhor = [None]

    def tentar(i, cargas, mudancas):
        if melhor[0] is not None and mudancas >= melhor[0]:
            return
        if i == len(clientes):
            melhor[0] = mudancas
            return
        c = clientes[i]
        destinos = [onde[c]] + [m for m in range(maquinas) if m != onde[c]]
        for m in destinos:
            if cargas[m] + peso[c] <= maximo:
                novas = cargas[:m] + (cargas[m] + peso[c],) + cargas[m + 1:]
                tentar(i + 1, novas, mudancas + (m != onde[c]))

    tentar(0, (0,) * maquinas, 0)
    return melhor[0]
```
```python testes
mover({"a": 0, "b": 0}, {"a": 5, "b": 5}, 2, 10) → 0
mover({"a": 0, "b": 0}, {"a": 5, "b": 5}, 2, 9) → 1
mover({"a": 0, "b": 0, "c": 1}, {"a": 6, "b": 5, "c": 5}, 2, 10) → 1
mover({"a": 0, "b": 0, "c": 0, "d": 1}, {"a": 3, "b": 3, "c": 3, "d": 6}, 2, 9) → 0
mover({"a": 0, "b": 0, "c": 0, "d": 1}, {"a": 4, "b": 4, "c": 4, "d": 6}, 2, 10) → 1
mover({"a": 0, "b": 0, "c": 1, "d": 1}, {"a": 7, "b": 5, "c": 4, "d": 4}, 2, 11) → 2
mover({"a": 0}, {"a": 11}, 3, 10) → None
mover({"a": 0, "b": 1, "c": 1}, {"a": 6, "b": 6, "c": 6}, 2, 10) → None
mover({}, {}, 2, 5) → 0
mover({f"c{i}": 0 for i in range(12)}, {f"c{i}": 1 for i in range(12)}, 4, 3) → 9
```
- Decida um cliente por vez: ele fica onde está ou vai para uma das outras. É uma busca com recursão.
- Pare cedo em dois casos: a máquina passaria do limite, ou já houve tantas mudanças quanto na melhor resposta.
- Tentar primeiro "fica onde está" e começar pelos clientes mais pesados corta a maior parte do trabalho.

## [janela-que-fecha] Contar sem saber se acabou
difícil · Sistemas · system-design-15

`eventos` é uma lista de `(id, momento)`, na ordem em que **chegaram**. Conte por janelas de `tamanho` segundos: a janela que começa em `j` vai de `j` até antes de `j + tamanho`, e todo início é múltiplo de `tamanho`.

A marca d'água é o maior momento aceito até agora, menos `tolerancia`. Uma janela fecha quando o fim dela é menor ou igual à marca. Para cada evento, nesta ordem:

1. id já visto: ignore por completo;
2. `momento` mais de `futuro` segundos à frente do maior aceito até agora: rejeite. Não vale para o primeiro evento, e o id continua **não** visto;
3. janela já fechada: conte como atrasado;
4. senão, conte na janela, atualize a marca e feche as que venceram.

Escreva `contar(eventos, tamanho, tolerancia, futuro)`, que devolve `(fechadas, atrasados)`. `fechadas` é a lista de `(inicio, total)`, na ordem de fechamento e, no mesmo instante, da mais antiga para a mais nova. Janelas sem evento não aparecem, nem as que ainda estão abertas.

```python inicio
def contar(eventos, tamanho, tolerancia, futuro):
    totais = {}
    for _, momento in eventos:
        inicio = momento // tamanho * tamanho
        totais[inicio] = totais.get(inicio, 0) + 1
    return (sorted(totais.items()), 0)
```
```python solucao
def contar(eventos, tamanho, tolerancia, futuro):
    vistos, abertas, fechadas, atrasados, maior = set(), {}, [], 0, None
    for id_, momento in eventos:
        if id_ in vistos or (maior is not None and momento - maior > futuro):
            continue
        vistos.add(id_)
        inicio = momento // tamanho * tamanho
        if maior is not None and inicio + tamanho <= maior - tolerancia:
            atrasados += 1
            continue
        abertas[inicio] = abertas.get(inicio, 0) + 1
        maior = momento if maior is None else max(maior, momento)
        for j in sorted(j for j in abertas if j + tamanho <= maior - tolerancia):
            fechadas.append((j, abertas.pop(j)))
    return (fechadas, atrasados)
```
```python testes
contar([("a", 5), ("b", 40), ("c", 70)], 60, 0, 999) → ([(0, 2)], 0)
contar([("a", 5), ("b", 40), ("c", 70)], 60, 60, 999) → ([], 0)
contar([("a", 5), ("c", 70), ("d", 55), ("e", 185), ("f", 20)], 60, 60, 999) → ([(0, 2), (60, 1)], 1)
contar([("a", 5), ("a", 5), ("a", 5), ("b", 60)], 60, 0, 999) → ([(0, 1)], 0)
contar([("a", 5), ("x", 90000), ("b", 40), ("c", 60)], 60, 0, 300) → ([(0, 2)], 0)
contar([("a", 0), ("x", 500), ("b", 250), ("x", 500), ("c", 600)], 100, 0, 300) → ([(0, 1), (200, 1), (500, 1)], 0)
contar([("a", 10), ("b", 119), ("c", 120)], 60, 60, 999) → ([(0, 1)], 0)
contar([("a", 9999), ("b", 5)], 60, 0, 10) → ([], 1)
contar([], 60, 0, 10) → ([], 0)
```
- Guarde o maior momento aceito, e não a marca. A marca é só ele menos a tolerância.
- A ordem dos quatro passos importa. Um evento rejeitado por estar no futuro pode chegar de novo mais tarde e valer.
- Feche as janelas em ordem crescente, logo depois de atualizar o maior momento.

## [despacho] Quem leva cada pedido
difícil · Algoritmos · system-design-16

`minutos[p][e]` é o tempo do entregador `e` para o pedido `p`, ou `None` se ele não pode fazer aquele. Cada pedido vai para um entregador diferente. Pode sobrar entregador, mas nenhum pedido pode ficar sem.

Escreva `despachar(minutos, teto)`, que devolve `(total, escolhas)`, com a menor soma possível em que nenhum pedido passe de `teto` minutos. `escolhas[p]` é o entregador do pedido `p`. Entre soluções de mesmo total, devolva a menor lista na comparação do Python. Devolva `None` se não houver solução.

Há até 9 pedidos e 11 entregadores: testar todas as filas possíveis passa de 19 milhões.

```python inicio
def despachar(minutos, teto):
    escolhas = []
    for tempos in minutos:
        livres = [e for e in range(len(tempos)) if e not in escolhas]
        escolhas.append(min(livres, key=lambda e: tempos[e]))
    return (sum(minutos[p][e] for p, e in enumerate(escolhas)), escolhas)
```
```python solucao
from functools import lru_cache

def despachar(minutos, teto):
    @lru_cache(maxsize=None)
    def melhor(p, ocupados):
        """O melhor (total, escolhas) para os pedidos de p em diante."""
        if p == len(minutos):
            return (0, ())
        opcoes = []
        for e, tempo in enumerate(minutos[p]):
            if tempo is None or tempo > teto or ocupados >> e & 1:
                continue
            resto = melhor(p + 1, ocupados | 1 << e)
            if resto is not None:
                opcoes.append((tempo + resto[0], (e, *resto[1])))
        return min(opcoes, default=None)
    achado = melhor(0, 0)
    return None if achado is None else (achado[0], list(achado[1]))
```
```python testes
despachar([[4, 5], [5, 14]], 99) → (10, [1, 0])
despachar([[4, 5], [5, 14]], 4) → None
despachar([[1, 9], [9, 20]], 99) → (18, [1, 0])
despachar([[1, 9], [2, 11]], 99) → (11, [1, 0])
despachar([[1, 10], [2, 11]], 10) → (12, [1, 0])
despachar([[3, 3, 3], [3, 3, 3]], 5) → (6, [0, 1])
despachar([[None, 7]], 9) → (7, [1])
despachar([[None, 7], [None, 3]], 9) → None
despachar([[1], [1]], 9) → None
despachar([], 9) → (0, [])
despachar([[(p * 7 + e * 5) % 11 + 1 for e in range(11)] for p in range(9)], 99) → (9, [0, 3, 6, 9, 1, 4, 7, 10, 2])
```
- Para os pedidos que faltam, só importa **quais** entregadores estão ocupados, e não quem levou o quê. São no máximo 2.048 conjuntos.
- Represente os ocupados por um número: o bit `e` ligado quer dizer ocupado. Assim o conjunto serve de chave para `lru_cache`.
- Devolver `(total, escolhas)` como tupla faz o `min` resolver o desempate.

## [disparos-perdidos] O agendador ficou fora do ar
médio · Sistemas · system-design-17

Um agendamento começa no minuto `inicio` e se repete a cada `cada` minutos. `ultimo` é o horário **previsto** do último disparo feito, ou `None` se nunca disparou. O sistema acabou de voltar, no minuto `agora`.

Escreva `ao_voltar(inicio, cada, ultimo, agora, politica, atraso=30)`, que devolve `(disparar, proximo)`:

- `disparar` é a lista dos horários previstos a disparar já, em ordem. Um horário está pendente se é maior que `ultimo` e menor ou igual a `agora`;
- com a política `"todas"`, são todos os pendentes; com `"ultima"`, só o mais recente; com `"nenhuma"`, lista vazia;
- na política `"ultima"`, se o mais recente estiver atrasado **mais** de `atraso` minutos, ele também é descartado;
- `proximo` é o primeiro horário previsto **depois** de `agora`.

```python inicio
def ao_voltar(inicio, cada, ultimo, agora, politica, atraso=30):
    return ([agora], agora + cada)
```
```python solucao
def ao_voltar(inicio, cada, ultimo, agora, politica, atraso=30):
    proximo = inicio if agora < inicio else inicio + ((agora - inicio) // cada + 1) * cada
    primeiro = inicio if ultimo is None else ultimo + cada
    if politica == "todas":
        return (list(range(primeiro, agora + 1, cada)), proximo)
    recente = proximo - cada
    if politica == "ultima" and primeiro <= recente and agora - recente <= atraso:
        return ([recente], proximo)
    return ([], proximo)
```
```python testes
ao_voltar(0, 60, 60, 250, "todas") → ([120, 180, 240], 300)
ao_voltar(0, 60, 60, 250, "ultima") → ([240], 300)
ao_voltar(0, 60, 60, 250, "nenhuma") → ([], 300)
ao_voltar(0, 60, 60, 275, "ultima") → ([], 300)
ao_voltar(0, 60, 60, 270, "ultima") → ([240], 300)
ao_voltar(0, 60, 240, 250, "ultima") → ([], 300)
ao_voltar(0, 60, 240, 250, "todas") → ([], 300)
ao_voltar(10, 60, None, 5, "todas") → ([], 10)
ao_voltar(10, 60, None, 5, "ultima") → ([], 10)
ao_voltar(10, 60, None, 10, "ultima") → ([10], 70)
ao_voltar(0, 60, None, 120, "todas") → ([0, 60, 120], 180)
ao_voltar(0, 1, None, 10**12, "ultima") → ([10**12], 10**12 + 1)
```
- Os horários são sempre `inicio + n * cada`. Nunca some `cada` a partir de `agora`: o agendamento sairia do lugar.
- Com a divisão inteira, você acha o próximo sem percorrer um por um. O último teste exige isso.
- O mais recente é o próximo menos `cada`. Falta conferir se ele existe e se já foi disparado.

## [abrir-aos-poucos] Quanto deixar entrar
médio · Sistemas · system-design-18

Depois de uma queda, o cache está vazio, e o banco aguenta `banco` consultas por segundo. A cada segundo, você sabe a taxa de acerto do cache, em porcentagem inteira, e decide quantos pedidos admitir.

Escreva `admitir(pedidos, banco, acertos)`, com a lista de quantos entram em cada segundo. `pedidos` é quantos chegam por segundo, e `acertos` traz a taxa de cada segundo. Três limites valem ao mesmo tempo:

- os que não estão no cache não podem passar de `banco`. Com acerto de 90%, só um em cada dez vai ao banco;
- a entrada pode, no máximo, **dobrar** de um segundo para o outro. No primeiro, no máximo `banco`;
- não entram mais do que chegam.

Use só números inteiros e arredonde para baixo. A redução é imediata.

```python inicio
def admitir(pedidos, banco, acertos):
    return [pedidos for _ in acertos]
```
```python solucao
def admitir(pedidos, banco, acertos):
    entradas, teto = [], banco
    for acerto in acertos:
        cabem = pedidos if acerto == 100 else banco * 100 // (100 - acerto)
        entradas.append(min(pedidos, cabem, teto))
        teto = 2 * entradas[-1]
    return entradas
```
```python testes
admitir(20000, 2500, [0]) → [2500]
admitir(20000, 2500, [0, 50, 80, 90]) → [2500, 5000, 10000, 20000]
admitir(20000, 2500, [0, 90, 90, 90]) → [2500, 5000, 10000, 20000]
admitir(20000, 2500, [90, 90, 0, 90, 90]) → [2500, 5000, 2500, 5000, 10000]
admitir(20000, 2500, [97, 97, 97, 97, 97]) → [2500, 5000, 10000, 20000, 20000]
admitir(1000, 2500, [0, 0]) → [1000, 1000]
admitir(20000, 2500, [100, 100, 100, 100]) → [2500, 5000, 10000, 20000]
admitir(100, 7, [30, 30, 30]) → [7, 10, 10]
admitir(20000, 2500, []) → []
```
- Se entram `n` pedidos, vão ao banco `n * (100 - acerto) / 100`. Isole `n`.
- Com 100% de acerto, a divisão seria por zero. O banco não limita nada nesse caso.
- Guarde o valor admitido no segundo anterior: o teto do próximo é o dobro **dele**, e não do que chegou.

## [fila-da-revisao] Onde a produção para
fácil · Sistemas · futuro-15

Uma mudança passa por etapas em sequência, como escrever, revisar e publicar. Cada etapa tem uma capacidade por semana, e cada uma devolve ao início uma parte do que recebe, em porcentagem inteira.

Escreva `gargalo(etapas)`, que recebe uma lista de `(nome, capacidade, devolve)` e devolve `(nome, entregas)`: a etapa que limita o sistema e quantas mudanças ele termina por semana, arredondadas para baixo.

O que é devolvido refaz todo o caminho e ocupa capacidade de novo. Para entregar uma mudança, cada etapa recebe mais de uma: a última recebe `100 / (100 - devolve)`, e as anteriores recebem ainda mais, porque também abastecem o que será devolvido depois. Em caso de empate, vale a primeira etapa. `devolve` é sempre menor que 100.

```python inicio
def gargalo(etapas):
    nome, capacidade, _ = min(etapas, key=lambda e: e[1])
    return (nome, capacidade)
```
```python solucao
from fractions import Fraction

def gargalo(etapas):
    por_entrega, melhor = Fraction(1), None
    for nome, capacidade, devolve in reversed(etapas):
        por_entrega *= Fraction(100, 100 - devolve)
        entregas = capacidade / por_entrega
        if melhor is None or entregas <= melhor[1]:
            melhor = (nome, entregas)
    return (melhor[0], int(melhor[1]))
```
```python testes
gargalo([("escrever", 60, 0), ("revisar", 40, 0), ("publicar", 100, 0)]) → ("revisar", 40)
gargalo([("escrever", 120, 0), ("revisar", 40, 0), ("publicar", 100, 0)]) → ("revisar", 40)
gargalo([("escrever", 50, 0), ("revisar", 50, 0)]) → ("escrever", 50)
gargalo([("escrever", 50, 0), ("revisar", 60, 50)]) → ("escrever", 25)
gargalo([("escrever", 100, 0), ("revisar", 60, 50)]) → ("revisar", 30)
gargalo([("escrever", 100, 0), ("revisar", 90, 10), ("publicar", 85, 20)]) → ("revisar", 64)
gargalo([("escrever", 10, 90)]) → ("escrever", 1)
gargalo([("a", 49, 0), ("b", 49, 51)]) → ("a", 24)
```
- Pense de trás para a frente: quantas mudanças precisam **entrar** na última etapa para que uma saia?
- Se a última devolve metade, entram duas para sair uma. A etapa anterior precisa produzir essas duas.
- Divida a capacidade de cada etapa pelo que ela recebe por entrega. A menor razão é o limite. `Fraction` evita erros de arredondamento.

## [corrente-de-atores] Quem agiu em nome de quem
médio · Segurança · futuro-16

Um serviço recebe um token já verificado, como dicionário, e decide se atende. Escreva `autorizar(token, servico, acao, agora, politica)`, que devolve `(permitido, registro)`.

Permita só se **tudo** isto for verdade:

- `token["aud"]` é o próprio `servico`;
- `agora` é menor que `token["exp"]`;
- `acao` está em `token["scope"]`;
- se houver `act`, o ator **atual**, o mais externo, pode fazer a ação: `acao` está em `politica.get(ator, set())`. Atores anteriores não influenciam.

`registro` é um texto com a corrente, do ator atual até a pessoa, separada por `" < "`. Sem `act`, é só o `sub`. Ele sai igual quando o acesso é negado.

```python inicio
def autorizar(token, servico, acao, agora, politica):
    return (acao in token["scope"], token["sub"])
```
```python solucao
def autorizar(token, servico, acao, agora, politica):
    atores, atual = [], token.get("act")
    while atual:
        atores.append(atual["sub"])
        atual = atual.get("act")
    permitido = (token["aud"] == servico and agora < token["exp"] and acao in token["scope"]
                 and (not atores or acao in politica.get(atores[0], set())))
    return (permitido, " < ".join([*atores, token["sub"]]))
```
```python testes
P = {"pedidos": {"ler"}, "agente": {"ler", "comprar"}}
def T(aud="estoque", exp=100, scope=("ler", "comprar"), act=None):
    base = {"sub": "ana", "aud": aud, "exp": exp, "scope": set(scope)}
    return {**base, "act": act} if act else base
autorizar(T(), "estoque", "ler", 50, P) → (True, "ana")
autorizar(T(), "estoque", "apagar", 50, P) → (False, "ana")
autorizar(T(aud="pedidos"), "estoque", "ler", 50, P) → (False, "ana")
autorizar(T(), "estoque", "ler", 100, P) → (False, "ana")
autorizar(T(act={"sub": "agente"}), "estoque", "comprar", 50, P) → (True, "agente < ana")
autorizar(T(act={"sub": "pedidos", "act": {"sub": "agente"}}), "estoque", "comprar", 50, P) → (False, "pedidos < agente < ana")
autorizar(T(act={"sub": "agente", "act": {"sub": "estranho"}}), "estoque", "ler", 50, P) → (True, "agente < estranho < ana")
autorizar(T(act={"sub": "estranho"}), "estoque", "ler", 50, P) → (False, "estranho < ana")
```
- Percorra a corrente com um laço: cada `act` pode ter outro `act` dentro.
- Monte o registro antes de decidir. A tentativa negada é a que mais interessa à auditoria.
- O ator atual é o primeiro que você encontra, e não o do fundo.

## [versao-em-espera] Nova demais para instalar
médio · Segurança · futuro-17

Para reduzir o risco de pacotes contaminados, a sua empresa só adota versões publicadas há pelo menos `espera` dias. Escreva `escolher(versoes, atual, hoje, espera, urgentes)`, que devolve a versão a usar.

- `versoes` é uma lista de `(versao, dia, retirada)`. A versão é uma tupla, como `(2, 1, 0)`; `dia` é um número inteiro; `retirada` é verdadeiro se o registro a removeu.
- Candidatas são as versões **maiores** que `atual`, com o mesmo primeiro número, não retiradas e com `hoje - dia >= espera`.
- As versões no conjunto `urgentes`, aprovadas por uma pessoa, não precisam esperar. As outras regras continuam valendo.
- Devolva a maior candidata. Sem nenhuma, devolva `atual`.
- Se a própria `atual` foi retirada e não há candidata maior, devolva a maior versão **menor** que ela que cumpra as mesmas regras. Se também não houver, devolva `None`.

```python inicio
def escolher(versoes, atual, hoje, espera, urgentes):
    return max(v for v, dia, retirada in versoes)
```
```python solucao
def escolher(versoes, atual, hoje, espera, urgentes):
    boas = [v for v, dia, retirada in versoes
            if v[0] == atual[0] and not retirada and (v in urgentes or hoje - dia >= espera)]
    maiores = [v for v in boas if v > atual]
    if maiores:
        return max(maiores)
    if any(v == atual and retirada for v, _, retirada in versoes):
        return max((v for v in boas if v < atual), default=None)
    return atual
```
```python testes
V = [((1, 0, 0), 1, False), ((1, 1, 0), 50, False), ((1, 2, 0), 98, False), ((2, 0, 0), 60, False)]
W = [((1, 0, 0), 1, False), ((1, 1, 0), 50, True), ((1, 2, 0), 98, False)]
escolher(V, (1, 0, 0), 100, 7, set()) → (1, 1, 0)
escolher(V, (1, 0, 0), 105, 7, set()) → (1, 2, 0)
escolher(V, (1, 0, 0), 100, 7, {(1, 2, 0)}) → (1, 2, 0)
escolher(V, (1, 1, 0), 100, 7, set()) → (1, 1, 0)
escolher(V, (1, 0, 0), 20, 7, {(2, 0, 0)}) → (1, 0, 0)
escolher(W, (1, 0, 0), 100, 7, set()) → (1, 0, 0)
escolher(W, (1, 1, 0), 100, 7, set()) → (1, 0, 0)
escolher(W, (1, 1, 0), 100, 7, {(1, 2, 0)}) → (1, 2, 0)
escolher([((1, 1, 0), 50, True)], (1, 1, 0), 100, 7, {(1, 1, 0)}) → None
escolher([((1, 9, 0), 1, False), ((1, 10, 0), 2, False)], (1, 9, 0), 100, 7, set()) → (1, 10, 0)
```
- Separe em dois passos: primeiro, as versões que cumprem as regras; depois, qual delas usar.
- Tuplas já se comparam número a número. `(1, 10, 0)` é maior que `(1, 9, 0)`, o que não acontece com texto.
- Uma versão urgente e retirada continua fora: a aprovação dispensa só a espera.

## [prazo-do-aviso] O relógio começa ao saber
médio · Segurança · futuro-17

Uma equipe acompanha os avisos que deve às autoridades. As horas são números inteiros, contados de um mesmo início. Escreva `proximo_aviso(caso, agora)`, que devolve `(etapa, prazo, situacao)`.

`caso` tem `soube`, `tipo` (`"vulnerabilidade"` ou `"incidente"`), `correcao` (hora em que a correção ficou disponível, ou `None`) e `enviados`, que associa cada etapa entregue à hora do envio.

As etapas, em ordem:

1. `"alerta"`: até 24 horas depois de `soube`;
2. `"notificacao"`: até 72 horas depois de `soube`;
3. `"final"`: para vulnerabilidade, até 14 dias depois de `correcao`. Para incidente, até 30 dias depois do **envio** da notificação.

Devolva a primeira etapa ainda não enviada. `situacao` é `"atrasado"` se `agora` passou do prazo, e `"no prazo"` caso contrário. Se for a etapa final de uma vulnerabilidade sem correção, devolva `("final", None, "aguarda correcao")`. Com tudo enviado, devolva `(None, None, "encerrado")`.

Este é um modelo para programar; o prazo real de um caso é assunto do jurídico.

```python inicio
def proximo_aviso(caso, agora):
    prazo = caso["soube"] + 24
    return ("alerta", prazo, "atrasado" if agora > prazo else "no prazo")
```
```python solucao
def proximo_aviso(caso, agora):
    enviados = caso["enviados"]
    if "alerta" not in enviados:
        etapa, prazo = "alerta", caso["soube"] + 24
    elif "notificacao" not in enviados:
        etapa, prazo = "notificacao", caso["soube"] + 72
    elif "final" not in enviados:
        etapa = "final"
        if caso["tipo"] == "incidente":
            prazo = enviados["notificacao"] + 30 * 24
        elif caso["correcao"] is None:
            return ("final", None, "aguarda correcao")
        else:
            prazo = caso["correcao"] + 14 * 24
    else:
        return (None, None, "encerrado")
    return (etapa, prazo, "atrasado" if agora > prazo else "no prazo")
```
```python testes
def C(tipo="vulnerabilidade", correcao=None, **enviados):
    return {"soube": 100, "tipo": tipo, "correcao": correcao, "enviados": enviados}
proximo_aviso(C(), 110) → ("alerta", 124, "no prazo")
proximo_aviso(C(), 124) → ("alerta", 124, "no prazo")
proximo_aviso(C(), 125) → ("alerta", 124, "atrasado")
proximo_aviso(C(alerta=130), 131) → ("notificacao", 172, "no prazo")
proximo_aviso(C(alerta=110, notificacao=150), 200) → ("final", None, "aguarda correcao")
proximo_aviso(C(correcao=0, alerta=110, notificacao=150), 400) → ("final", 336, "atrasado")
proximo_aviso(C(correcao=300, alerta=110, notificacao=150), 400) → ("final", 636, "no prazo")
proximo_aviso(C(tipo="incidente", alerta=110, notificacao=150), 400) → ("final", 870, "no prazo")
proximo_aviso(C(alerta=110, notificacao=150, final=500), 900) → (None, None, "encerrado")
```
- Os dois primeiros prazos contam de `soube`, e não do envio anterior. Um alerta atrasado não empurra a notificação.
- Só a etapa final depende do tipo de caso.
- `correcao` pode ser zero. Compare com `None`, e não com "verdadeiro ou falso".

## [fluxo-que-retoma] Retomar de onde parou
difícil · Sistemas · futuro-19

Escreva `executar(fluxo, diario, maximo)`, um motor de execução durável. `fluxo` é uma função que recebe `passo`, e chama `passo(nome, funcao)` para cada efeito. `diario` é uma lista de `(nome, resultado)`, que o motor completa.

- Um passo já gravado devolve o resultado do diário, **sem** chamar a função.
- Um passo novo chama a função e grava o resultado antes de devolvê-lo.
- Em cada execução, no máximo `maximo` passos **novos** podem rodar. Ao pedir mais um, a execução é interrompida e devolve `("pausado", None)`.
- Se o nome pedido for diferente do gravado naquela posição, devolva `("divergiu", posicao)`, sem executar nada.
- Se o fluxo terminar sem consumir todo o diário, devolva também `("divergiu", posicao)`, com a posição do primeiro passo não consumido.
- Se terminar bem, devolva `("pronto", resultado)`. Erros da função do passo sobem para quem chamou, sem gravar nada.

O fluxo pode ter `except Exception` por dentro. Ele não pode engolir a sua interrupção.

```python inicio
def executar(fluxo, diario, maximo):
    def passo(nome, funcao):
        resultado = funcao()
        diario.append((nome, resultado))
        return resultado
    return ("pronto", fluxo(passo))
```
```python solucao
class Parada(BaseException):
    pass

def executar(fluxo, diario, maximo):
    posicao = novos = 0

    def passo(nome, funcao):
        nonlocal posicao, novos
        if posicao < len(diario):
            gravado, resultado = diario[posicao]
            if gravado != nome:
                raise Parada("divergiu", posicao)
        else:
            if novos == maximo:
                raise Parada("pausado", None)
            resultado = funcao()
            diario.append((nome, resultado))
            novos += 1
        posicao += 1
        return resultado

    try:
        resultado = fluxo(passo)
    except Parada as parada:
        return parada.args
    if posicao < len(diario):
        return ("divergiu", posicao)
    return ("pronto", resultado)
```
```python testes
feitos = []
def faz(nome, valor):
    def f():
        feitos.append(nome)
        return valor
    return f
def soma(passo):
    a = passo("a", faz("a", 2))
    b = passo("b", faz("b", a * 10))
    return passo("c", faz("c", a + b))
def teimoso(passo):
    for n in range(3):
        try:
            passo(f"t{n}", lambda: n)
        except Exception:
            pass
    return "fim"
def falha(passo):
    try:
        passo("x", lambda: 1 / 0)
    except ZeroDivisionError:
        return passo("plano b", lambda: "b")
def rodadas(fluxo, maximo, vezes):
    feitos.clear()
    d = []
    return [executar(fluxo, d, maximo) for _ in range(vezes)], d, list(feitos)
executar(soma, [], 10) → ("pronto", 22)
rodadas(soma, 1, 3) → ([("pausado", None), ("pausado", None), ("pronto", 22)], [("a", 2), ("b", 20), ("c", 22)], ["a", "b", "c"])
rodadas(soma, 5, 2)[2] → ["a", "b", "c"]
executar(soma, [("a", 5)], 10) → ("pronto", 55)
executar(soma, [("a", 2), ("z", 1)], 10) → ("divergiu", 1)
executar(soma, [("a", 2), ("b", 20), ("c", 22), ("d", 0)], 10) → ("divergiu", 3)
executar(soma, [("a", 2), ("b", 20), ("c", 22)], 0) → ("pronto", 22)
rodadas(teimoso, 2, 2)[0] → [("pausado", None), ("pronto", "fim")]
rodadas(falha, 5, 1)[:2] → ([("pronto", "b")], [("plano b", "b")])
executar(soma, [("a", 2)], 0) → ("pausado", None)
```
- Guarde a posição atual em uma variável externa a `passo`, com `nonlocal`. O diário é lido por posição, e não por nome.
- Para interromper sem ser engolido por `except Exception`, a sua exceção precisa herdar de outra classe.
- Avance a posição só quando o passo termina bem. Se a função falha, nada foi gravado, e o próximo passo ocupa o mesmo lugar.

## [ultima-data] A última data para começar
difícil · Algoritmos · futuro-20

Um plano tem trabalhos com prazos, e alguns dependem de outros. Escreva `ultimos_inicios(trabalhos, prazo_final)`, que devolve um dicionário com o último dia em que cada um pode **começar** sem atrasar ninguém.

`trabalhos` associa cada nome a `(duracao, prazo, depende)`: a duração em dias, o prazo próprio, ou `None`, e a lista dos trabalhos que precisam terminar antes. Os dias são inteiros. Um trabalho que começa no dia 3 e dura 2 termina no dia 5, e o seguinte pode começar no dia 5.

O fim de um trabalho não pode passar do prazo próprio, nem do `prazo_final`, nem do último início de quem depende dele. O resultado pode ser negativo: aquele trabalho já devia ter começado. Se houver dependência circular, devolva `None`.

```python inicio
def ultimos_inicios(trabalhos, prazo_final):
    return {nome: (prazo or prazo_final) - duracao
            for nome, (duracao, prazo, _) in trabalhos.items()}
```
```python solucao
from graphlib import CycleError, TopologicalSorter

def ultimos_inicios(trabalhos, prazo_final):
    try:
        ordem = list(TopologicalSorter({n: t[2] for n, t in trabalhos.items()}).static_order())
    except CycleError:
        return None
    fim = {n: prazo_final if t[1] is None else min(t[1], prazo_final) for n, t in trabalhos.items()}
    inicio = {}
    for nome in reversed(ordem):
        inicio[nome] = fim[nome] - trabalhos[nome][0]
        for anterior in trabalhos[nome][2]:
            fim[anterior] = min(fim[anterior], inicio[nome])
    return inicio
```
```python testes
ultimos_inicios({"a": (5, None, [])}, 30) → {"a": 25}
ultimos_inicios({"a": (5, 10, []), "b": (3, None, [])}, 30) → {"a": 5, "b": 27}
ultimos_inicios({"a": (5, None, []), "b": (10, 20, ["a"])}, 30) → {"a": 5, "b": 10}
ultimos_inicios({"b": (10, 20, ["a"]), "a": (5, 4, [])}, 30) → {"a": -1, "b": 10}
ultimos_inicios({"base": (4, None, []), "x": (2, 12, ["base"]), "y": (9, 15, ["base"])}, 30) → {"base": 2, "x": 10, "y": 6}
ultimos_inicios({"a": (1, None, []), "b": (1, None, ["a"]), "c": (1, 5, ["b"])}, 30) → {"a": 2, "b": 3, "c": 4}
ultimos_inicios({"a": (3, 99, [])}, 30) → {"a": 27}
ultimos_inicios({"a": (3, 0, [])}, 30) → {"a": -3}
ultimos_inicios({"a": (1, None, ["b"]), "b": (1, None, ["a"])}, 30) → None
ultimos_inicios({}, 30) → {}
```
- Comece por quem não tem ninguém esperando. O início dele limita o fim de quem vem antes.
- Percorra a ordem topológica de trás para a frente. `graphlib` traz a ordenação pronta e avisa quando há ciclo.
- O prazo pode ser o dia zero. Compare com `None`.

## [encontro-no-meio] Metade do caminho de cada lado
médio · Segurança · pesquisa-12

Em um grupo de brinquedo, a chave pública é `h = g^x` módulo o primo `p`. Testar todos os `x` leva `p` passos. Dá para fazer com cerca de √p, gastando memória: escreva `x = i * m + j`, guarde todos os `g^j` e procure um `h / g^(i*m)` que esteja entre eles.

Escreva `logaritmo(g, h, p)`, que devolve o **menor** `x >= 0` com `g^x % p == h`, ou `None` se não existir. `g` não é múltiplo de `p`. O último teste tem um primo perto de um bilhão, e percorrer tudo não termina a tempo.

É por esse tipo de ataque que uma curva de 256 bits oferece só 128 de segurança.

```python inicio
def logaritmo(g, h, p):
    # testa um por um; desiste cedo para não travar
    for x in range(min(p, 100_000)):
        if pow(g, x, p) == h:
            return x
```
```python solucao
from math import isqrt

def logaritmo(g, h, p):
    m = isqrt(p) + 1
    pequenos, valor = {}, 1
    for j in range(m):
        pequenos.setdefault(valor, j)
        valor = valor * g % p
    salto, alvo = pow(g, -m, p), h % p
    for i in range(m):
        if alvo in pequenos:
            return i * m + pequenos[alvo]
        alvo = alvo * salto % p
    return None
```
```python testes
logaritmo(3, 13, 17) → 4
logaritmo(3, 1, 17) → 0
logaritmo(5, pow(5, 77, 101), 101) → 2
logaritmo(2, 9, 23) → 5
logaritmo(5, pow(5, 987654321, 1000000007), 1000000007) → 987654321
logaritmo(2, 5, 23) → None
```
- Os passos pequenos são `g^0, g^1, ..., g^(m-1)`. Guarde em um dicionário o expoente de cada um.
- Os passos grandes multiplicam `h` por `g^(-m)` a cada volta. `pow(g, -m, p)` calcula isso direto.
- Se um valor se repete entre os passos pequenos, fique com o primeiro expoente, para devolver o menor `x`.

## [log-em-pedacos] A ordem que entrega a chave
difícil · Segurança · pesquisa-13

Quando `p - 1` é produto de primos pequenos e **distintos**, o logaritmo discreto se parte em problemas minúsculos. Escreva `log_suave(g, h, p, primos)`, que devolve `x`, com `0 <= x < p - 1`, tal que `g^x % p == h`.

`primos` é a lista de fatores de `p - 1`, sem repetição, e `g` gera o grupo inteiro. Para cada primo `q`:

1. eleve `g` e `h` a `(p - 1) / q`. Sobram só `q` valores possíveis, e a posição de um no outro é `x` módulo `q`;
2. junte os restos com o teorema chinês dos restos.

O total de tentativas deve ser da ordem da **soma** dos primos. É por isso que padrões exigem um fator primo enorme.

```python inicio
def log_suave(g, h, p, primos):
    # testa um por um; desiste cedo para não travar
    for x in range(min(p - 1, 100_000)):
        if pow(g, x, p) == h:
            return x
```
```python solucao
def log_suave(g, h, p, primos):
    x, modulo = 0, 1
    for q in primos:
        gq, hq = pow(g, (p - 1) // q, p), pow(h, (p - 1) // q, p)
        resto, valor = 0, 1
        while valor != hq:
            resto, valor = resto + 1, valor * gq % p
        x += modulo * ((resto - x) * pow(modulo, -1, q) % q)
        modulo *= q
    return x
```
```python testes
P, F = 340510171, [2, 3, 5, 7, 11, 13, 17, 23, 29]
G = next(g for g in range(2, 100) if all(pow(g, (P - 1) // q, P) != 1 for q in F))
log_suave(3, 6, 7, [2, 3]) → 3
log_suave(3, 1, 7, [2, 3]) → 0
log_suave(2, 7, 11, [2, 5]) → 7
log_suave(2, 7, 11, [5, 2]) → 7
log_suave(3, 30, 31, [2, 3, 5]) → 15
log_suave(G, pow(G, 340510169, P), P, F) → 340510169
log_suave(G, pow(G, 271828182, P), P, F) → 271828182
```
- `gq` só tem `q` potências diferentes. Percorra-as até achar `hq`: a contagem é `x` módulo `q`.
- Para juntar restos, mantenha `x` e `modulo`. Some a `x` um múltiplo de `modulo` que acerte o resto novo.
- Esse múltiplo é `(resto - x) * pow(modulo, -1, q) % q`. Os primos são distintos, então o inverso existe.

## [sistema-sem-ruido] Sem ruído, não há segredo
médio · Segurança · pesquisa-14

Um esquema mal configurado publica `A` e `b = A * s` módulo o primo `q`, sem acrescentar ruído. Escreva `segredo(A, b, q)`, que devolve a lista `s`.

`A` tem pelo menos tantas linhas quanto colunas, com inteiros entre `0` e `q - 1`. Devolva `None` se a solução **não for única** ou se **não existir**: com ruído, as linhas que sobram entram em contradição, e a sua função deve perceber isso.

```python inicio
def segredo(A, b, q):
    return [v * pow(linha[0], -1, q) % q for linha, v in zip(A, b)][:len(A[0])]
```
```python solucao
def segredo(A, b, q):
    M = [[v % q for v in linha] + [y % q] for linha, y in zip(A, b)]
    n = len(A[0])
    for c in range(n):
        pivo = next((i for i in range(c, len(M)) if M[i][c]), None)
        if pivo is None:
            return None
        M[c], M[pivo] = M[pivo], M[c]
        inverso = pow(M[c][c], -1, q)
        M[c] = [v * inverso % q for v in M[c]]
        for i in range(len(M)):
            if i != c and M[i][c]:
                f = M[i][c]
                M[i] = [(x - f * y) % q for x, y in zip(M[i], M[c])]
    if any(linha[n] for linha in M[n:]):
        return None
    return [linha[n] for linha in M[:n]]
```
```python testes
import random
def publica(n, linhas, q, ruido=0):
    r = random.Random(n)
    s = [r.randrange(q) for _ in range(n)]
    A = [[r.randrange(q) for _ in range(n)] for _ in range(linhas)]
    return s, A, [(sum(a * x for a, x in zip(l, s)) + ruido * (i % 2)) % q for i, l in enumerate(A)]
S, A, B = publica(12, 20, 3329)
_, C, D = publica(12, 20, 3329, ruido=1)
segredo([[2]], [6], 17) → [3]
segredo([[1, 1], [1, 2]], [5, 8], 17) → [2, 3]
segredo([[0, 1], [1, 0]], [4, 9], 17) → [9, 4]
segredo([[1, 2], [2, 4]], [3, 6], 17) → None
segredo([[1, 0], [0, 1], [1, 1]], [2, 3, 5], 17) → [2, 3]
segredo([[1, 0], [0, 1], [1, 1]], [2, 3, 6], 17) → None
segredo(A, B, 3329) == S → True
segredo(C, D, 3329) → None
```
- É a eliminação de Gauss que você conhece. Dividir vira multiplicar pelo inverso, `pow(v, -1, q)`.
- Se o elemento da diagonal for zero, procure uma linha abaixo com valor diferente de zero naquela coluna.
- Depois de eliminar, as linhas que sobraram são `0 = resto`. Qualquer resto diferente de zero é contradição.

## [base-curta] O vetor mais curto, em duas dimensões
médio · Segurança · pesquisa-14

Um reticulado em duas dimensões é formado por todas as somas `a*u + b*v`, com `a` e `b` inteiros. Escreva `mais_curto(u, v)`, que devolve o **quadrado** do comprimento do menor vetor diferente de zero. `u` e `v` são pares de inteiros e não são paralelos.

Os números têm até 40 dígitos: use só inteiros, porque `round(x / y)` perde precisão. Em centenas de dimensões, este problema sustenta o ML-KEM.

```python inicio
def mais_curto(u, v):
    return min(x * x + y * y for x, y in (u, v))
```
```python solucao
def mais_curto(u, v):
    def escalar(a, b):
        return a[0] * b[0] + a[1] * b[1]
    while True:
        if escalar(u, u) > escalar(v, v):
            u, v = v, u
        norma = escalar(u, u)
        k = (2 * escalar(u, v) + norma) // (2 * norma)
        novo = (v[0] - k * u[0], v[1] - k * u[1])
        if escalar(novo, novo) >= norma:
            return norma
        v = novo
```
```python testes
mais_curto((1, 0), (0, 1)) → 1
mais_curto((4021, 1103), (6031, 1654)) → 2
mais_curto((5, 0), (3, 4)) → 20
mais_curto((3, 1), (1, 3)) → 8
mais_curto((-3, 1), (7, 5)) → 10
mais_curto((1, 10**20), (0, 10**20 + 1)) → 2
mais_curto((10**39 + 7, 0), (10**39 + 8, 1)) → 2
```
- Como no algoritmo de Euclides: subtraia do vetor maior o múltiplo do menor que mais o encurta, e repita.
- O melhor múltiplo é o inteiro mais próximo de `(u . v) / (u . u)`, em que o ponto é o produto escalar.
- Para arredondar só com inteiros: `(2 * a + b) // (2 * b)` é o inteiro mais próximo de `a / b`.

## [ordem-para-fator] O que sobra depois do quântico
fácil · Segurança · pesquisa-15

No algoritmo de Shor, a máquina quântica faz uma coisa só: descobrir a **ordem** de `a` módulo `n`, isto é, o menor `r > 0` com `a^r % n == 1`. O resto é conta comum. Escreva essa parte: `fator(n, a, r)`, que devolve o **menor** dos dois números de uma fatoração `n = p * q`, com `1 < p <= q`, ou `None` se esta tentativa não servir.

1. Se `a` e `n` já têm um divisor comum maior que 1, use esse divisor. Neste caso, `r` vem como `None`.
2. Se `r` é ímpar, não serve.
3. Calcule `m = a^(r/2) % n`. Se `m` for `n - 1`, não serve.
4. Senão, o divisor comum de `m - 1` e `n` é um fator.

```python inicio
from math import gcd

def fator(n, a, r):
    return gcd(a ** (r // 2) - 1, n)
```
```python solucao
from math import gcd

def fator(n, a, r):
    d = gcd(a, n)
    if d == 1:
        if r % 2:
            return None
        m = pow(a, r // 2, n)
        if m == n - 1:
            return None
        d = gcd(m - 1, n)
    return min(d, n // d)
```
```python testes
fator(15, 2, 4) → 3
fator(15, 14, 2) → None
fator(15, 6, None) → 3
fator(15, 10, None) → 3
fator(21, 4, 3) → None
fator(3233, 3, 260) → 53
fator(1022117, 2, 11592) → 1009
fator((2**89 - 1) * (2**107 - 1), 2, 89 * 107) → None
fator((2**61 - 1) * (2**31 - 1), 2, 61 * 31) → None
fator((2**61 - 1) * (2**89 - 1), 2**61 - 1, None) → 2**61 - 1
```
- Trate o divisor comum antes de olhar `r`, que pode ser `None`.
- Use `pow(a, r // 2, n)`. Calcular a potência inteira primeiro não termina quando os números são grandes.
- Quando uma tentativa não serve, sorteia-se outro `a`. Cada uma funciona com chance de pelo menos metade.

## [situacao-do-algoritmo] Ainda pode usar?
médio · Segurança · pesquisa-16

Um verificador de conformidade segue o calendário do NIST publicado em 30 de dezembro de 2026, de forma simplificada. Escreva `situacao(algoritmo, uso, dia, junto=None)`, que devolve `"aceito"`, `"desaconselhado"`, `"proibido"` ou `"so legado"`.

`uso` é `"assinar"`, `"verificar"` ou `"trocar chaves"`, e `dia` é um `date`. As famílias:

- `DSA`: `"proibido"`; para verificar, `"so legado"`.
- `P-256` e `Ed25519`: `"desaconselhado"` até 31/12/2027; depois, `"proibido"`, ou `"so legado"` para verificar.
- `RSA-2048`, `RSA-3072`, `P-384` e `P-521`: `"aceito"` até 31/12/2028; `"desaconselhado"` até 31/12/2032; depois, `"proibido"`, ou `"so legado"` para verificar.
- `ML-KEM-768` e `ML-DSA-65`: `"aceito"`.

Exceção: em `"trocar chaves"`, se `junto` for `"ML-KEM-768"`, o resultado é `"aceito"`, porque o híbrido se apoia no algoritmo aprovado. Algoritmo desconhecido deve causar `KeyError`, mesmo nesse caso: silêncio não é aprovação.

É um exercício. Para uma decisão real, leia o calendário vigente.

```python inicio
from datetime import date

def situacao(algoritmo, uso, dia, junto=None):
    if algoritmo in ("P-256", "Ed25519"):
        return "desaconselhado" if dia.year <= 2027 else "proibido"
    return "aceito"
```
```python solucao
from datetime import date

NUNCA = date.max
LIMITES = {                      # (último dia aceito, último dia desaconselhado)
    "DSA": (date.min, date.min),
    **dict.fromkeys(["P-256", "Ed25519"], (date.min, date(2027, 12, 31))),
    **dict.fromkeys(["RSA-2048", "RSA-3072", "P-384", "P-521"], (date(2028, 12, 31), date(2032, 12, 31))),
    **dict.fromkeys(["ML-KEM-768", "ML-DSA-65"], (NUNCA, NUNCA)),
}

def situacao(algoritmo, uso, dia, junto=None):
    aceito, desaconselhado = LIMITES[algoritmo]
    if dia <= aceito or (uso == "trocar chaves" and junto == "ML-KEM-768"):
        return "aceito"
    if dia <= desaconselhado:
        return "desaconselhado"
    return "so legado" if uso == "verificar" else "proibido"
```
```python testes
def tenta(*a):
    try:
        return situacao(*a)
    except KeyError:
        return "erro"
situacao("P-256", "assinar", date(2027, 12, 31)) → "desaconselhado"
situacao("P-256", "assinar", date(2028, 1, 1)) → "proibido"
situacao("Ed25519", "verificar", date(2028, 1, 1)) → "so legado"
situacao("DSA", "assinar", date(2027, 1, 1)) → "proibido"
situacao("DSA", "verificar", date(2027, 1, 1)) → "so legado"
situacao("RSA-2048", "assinar", date(2028, 12, 31)) → "aceito"
situacao("P-384", "trocar chaves", date(2029, 1, 1)) → "desaconselhado"
situacao("RSA-3072", "trocar chaves", date(2033, 1, 1)) → "proibido"
situacao("P-256", "trocar chaves", date(2030, 1, 1), "ML-KEM-768") → "aceito"
situacao("P-256", "assinar", date(2030, 1, 1), "ML-KEM-768") → "proibido"
situacao("ML-DSA-65", "assinar", date(2040, 1, 1)) → "aceito"
tenta("curva-da-casa", "trocar chaves", date(2027, 1, 1), "ML-KEM-768") → "erro"
```
- Guarde o calendário como dados: para cada algoritmo, duas datas. O código fica com três perguntas.
- Consulte a tabela antes de aplicar a exceção do híbrido. Assim, o algoritmo desconhecido causa erro sozinho.
- `date.min` e `date.max` evitam casos especiais para "nunca" e "sempre".

## [relogio-hibrido] O carimbo que não dispara
médio · Sistemas · fundamentos-14

Escreva as duas operações do relógio lógico híbrido. O estado e o carimbo são pares `(l, c)`, e `pt` é a hora física da máquina.

- `enviar(estado, pt)` vale para eventos locais e envios. O novo `l` é o maior entre o `l` atual e `pt`. Se `l` não mudou, soma 1 ao contador; se mudou, o contador volta a zero.
- `receber(estado, pt, msg)`, em que `msg` é o carimbo recebido. O novo `l` é o maior entre o atual, o da mensagem e `pt`. O contador é 1 a mais que o maior contador **entre os carimbos, do estado e da mensagem, cujo `l` é igual ao novo**; se nenhum for igual, é zero.

As duas devolvem o novo par.

```python inicio
def enviar(estado, pt):
    l, c = estado
    return max(l + 1, pt), 0

def receber(estado, pt, msg):
    return max(estado[0] + 1, msg[0] + 1, pt), 0
```
```python solucao
def receber(estado, pt, msg=(-1, -1)):
    l = max(estado[0], msg[0], pt)
    iguais = [c for a, c in (estado, msg) if a == l]
    return l, max(iguais) + 1 if iguais else 0

def enviar(estado, pt):
    return receber(estado, pt)
```
```python testes
def sequencia():
    e = (0, 0)
    saida = []
    for pt in (5, 5, 5, 9):
        e = enviar(e, pt)
        saida.append(e)
    return saida
enviar((10, 0), 12) → (12, 0)
enviar((10, 3), 10) → (10, 4)
enviar((10, 3), 7) → (10, 4)
receber((10, 2), 8, (10, 5)) → (10, 6)
receber((10, 5), 8, (10, 2)) → (10, 6)
receber((10, 5), 8, (9, 20)) → (10, 6)
receber((9, 20), 8, (10, 5)) → (10, 6)
receber((9, 20), 11, (10, 5)) → (11, 0)
receber((9, 20), 10, (10, 5)) → (10, 6)
sequencia() → [(5, 0), (5, 1), (5, 2), (9, 0)]
```
- `enviar` é `receber` sem mensagem.
- Calcule o novo `l` primeiro. Depois, veja quais carimbos têm esse mesmo `l`.
- Um contador grande com `l` antigo não interessa: `(9, 20)` perde de `(10, 0)`.

## [intercalar-arquivos] O que pode sumir na intercalação
médio · Bancos de dados · fundamentos-15

Uma árvore LSM guarda arquivos imutáveis. Escreva `intercalar(arquivos, fotos, ultimo)`, que junta vários em um.

- Cada arquivo é uma lista de `(chave, versao, valor)`. Versões maiores são mais novas e nunca se repetem. `valor` igual a `None` é uma lápide: a chave foi apagada.
- `fotos` é a lista de versões em que ainda há leitores. Um leitor na foto `f` enxerga, de cada chave, a maior versão menor ou igual a `f`. Leitores novos enxergam a maior de todas.
- Fique só com as versões que **alguém** ainda enxerga.
- Se `ultimo` for verdadeiro, não há nada embaixo. Então descarte também a lápide que for a versão **mais antiga** entre as que ficaram da chave.

Devolva uma lista ordenada por chave e, em cada chave, da versão mais nova para a mais antiga.

```python inicio
def intercalar(arquivos, fotos, ultimo):
    novo = {}
    for arquivo in arquivos:
        for chave, versao, valor in arquivo:
            novo[chave] = (chave, versao, valor)
    return sorted(v for v in novo.values() if v[2] is not None)
```
```python solucao
def intercalar(arquivos, fotos, ultimo):
    por_chave = {}
    for arquivo in arquivos:
        for chave, versao, valor in arquivo:
            por_chave.setdefault(chave, {})[versao] = valor
    saida = []
    for chave, versoes in sorted(por_chave.items()):
        vistas = {max(versoes)}
        for foto in fotos:
            vistas.add(max((v for v in versoes if v <= foto), default=max(versoes)))
        fica = sorted(vistas, reverse=True)
        if ultimo and versoes[fica[-1]] is None:
            fica.pop()
        saida += [(chave, v, versoes[v]) for v in fica]
    return saida
```
```python testes
velho = [("a", 1, "x"), ("b", 2, "y")]
novo = [("a", 5, "z"), ("b", 6, None)]
intercalar([velho, novo], [], False) → [("a", 5, "z"), ("b", 6, None)]
intercalar([novo, velho], [], False) → [("a", 5, "z"), ("b", 6, None)]
intercalar([velho, novo], [], True) → [("a", 5, "z")]
intercalar([velho, novo], [3], True) → [("a", 5, "z"), ("a", 1, "x"), ("b", 6, None), ("b", 2, "y")]
intercalar([velho, novo], [1], True) → [("a", 5, "z"), ("a", 1, "x")]
intercalar([[("a", 1, "x"), ("a", 2, "w"), ("a", 3, "z")]], [1], False) → [("a", 3, "z"), ("a", 1, "x")]
intercalar([[("a", 1, None), ("a", 4, "z")]], [2], True) → [("a", 4, "z")]
intercalar([[("a", 1, None), ("a", 4, "z")]], [2], False) → [("a", 4, "z"), ("a", 1, None)]
intercalar([[("a", 7, "x")]], [7, 7, 9], True) → [("a", 7, "x")]
intercalar([], [3], True) → []
```
- Agrupe por chave antes de decidir. A ordem dos arquivos não importa, só a versão.
- Para cada foto, ache a única versão que ela enxerga. Junte essas à maior de todas em um conjunto.
- Uma lápide com versão antiga embaixo ainda trabalha: sem ela, o leitor novo veria o dado apagado.

## [plano-robusto] O plano que não dá vexame
médio · Bancos de dados · fundamentos-16

O banco estimou `n` linhas, mas costuma errar. Escreva `escolher(planos, estimativa, fatores)`.

- `planos` é um dicionário de nome para uma função que recebe as linhas e devolve o custo.
- Os cenários são `estimativa * f`, para cada `f` em `fatores`.
- O **arrependimento** de um plano em um cenário é o custo dele dividido pelo do melhor plano naquele cenário.
- Escolha o plano cujo **maior** arrependimento é o menor. No empate, o mais barato na estimativa; se ainda empatar, o primeiro nome em ordem alfabética.

Devolva `(nome, maior arrependimento)`, com o número arredondado em duas casas.

```python inicio
def escolher(planos, estimativa, fatores):
    nome = min(planos, key=lambda p: planos[p](estimativa))
    return nome, 1.0
```
```python solucao
def escolher(planos, estimativa, fatores):
    cenarios = [estimativa * f for f in fatores]
    melhor = {n: min(custo(n) for custo in planos.values()) for n in cenarios}
    pior = {nome: max(custo(n) / melhor[n] for n in cenarios) for nome, custo in planos.items()}
    nome = min(planos, key=lambda p: (pior[p], planos[p](estimativa), p))
    return nome, round(pior[nome], 2)
```
```python testes
laco = lambda n: n * 1000
espalha = lambda n: n + 1000
indice = lambda n: 10 * n
planos = {"laco": laco, "espalha": espalha, "indice": indice}
escolher({"laco": laco, "espalha": espalha}, 1, [1]) → ("laco", 1.0)
escolher({"laco": laco, "espalha": espalha}, 1, [1, 100]) → ("espalha", 1.0)
escolher(planos, 1, [1, 10]) → ("indice", 1.0)
escolher(planos, 10, [1, 1000]) → ("indice", 9.09)
escolher(planos, 100, [1, 1000]) → ("espalha", 1.1)
escolher({"b": indice, "a": indice}, 5, [1, 10]) → ("a", 1.0)
escolher({"a": lambda n: n + 6, "b": lambda n: 2 * n}, 4, [1, 3]) → ("a", 1.25)
escolher({"a": lambda n: 2 if n == 1 else 4, "b": lambda n: 1 if n == 1 else 8}, 1, [1, 2]) → ("b", 2.0)
```
- Calcule primeiro o custo do melhor plano em cada cenário.
- O arrependimento é uma razão. Uma diferença grande em um cenário caro pode importar pouco.
- Use uma tupla como chave do `min` para resolver os empates.

## [quem-influenciou] Antes, depois ou ao mesmo tempo
médio · Sistemas · fundamentos-17

Um registro traz os eventos de vários processos. Escreva `relacao(eventos, a, b)`, que devolve `"antes"` se `a` pode ter influenciado `b`, `"depois"` se foi o contrário, e `"simultaneos"` nos demais casos.

Cada evento é `(id, processo, causa)`. Os eventos do **mesmo processo** aparecem na ordem em que ocorreram; entre processos diferentes, a ordem da lista não quer dizer nada, e um recebimento pode aparecer antes do envio. `causa` é o id do envio que este evento recebeu, ou `None`.

`a` e `b` são sempre diferentes. O registro pode ter dezenas de milhares de eventos, então evite recursão.

```python inicio
def relacao(eventos, a, b):
    ordem = [e[0] for e in eventos]
    return "antes" if ordem.index(a) < ordem.index(b) else "depois"
```
```python solucao
def relacao(eventos, a, b):
    anteriores, ultimo = {}, {}
    for id_, processo, causa in eventos:
        anteriores[id_] = [x for x in (ultimo.get(processo), causa) if x is not None]
        ultimo[processo] = id_

    def veio_antes(x, y):
        pilha, vistos = [y], set()
        while pilha:
            for p in anteriores[pilha.pop()]:
                if p == x:
                    return True
                if p not in vistos:
                    vistos.add(p)
                    pilha.append(p)
        return False

    if veio_antes(a, b):
        return "antes"
    return "depois" if veio_antes(b, a) else "simultaneos"
```
```python testes
reg = [("r2", "Q", "e1"), ("p0", "P", None), ("e1", "P", None), ("p2", "P", None), ("q3", "Q", None), ("s1", "R", None), ("s2", "R", "q3")]
longo = [(i, i % 2, i - 1 if i else None) for i in range(30000)]
relacao(reg, "p0", "e1") → "antes"
relacao(reg, "e1", "r2") → "antes"
relacao(reg, "r2", "e1") → "depois"
relacao(reg, "p0", "s2") → "antes"
relacao(reg, "p2", "q3") → "simultaneos"
relacao(reg, "p2", "s2") → "simultaneos"
relacao(reg, "s1", "r2") → "simultaneos"
relacao(reg, "s2", "s1") → "depois"
relacao(longo, 0, 29999) → "antes"
relacao(longo, 29999, 1) → "depois"
```
- Monte, para cada evento, a lista dos imediatamente anteriores: o último do mesmo processo e a causa.
- "Aconteceu antes" é existir um caminho. Parta de `b` e ande para trás procurando `a`.
- Guarde os já visitados. Sem isso, um registro com muitos caminhos demora para sempre.

## [reforco-com-teto] Quanto esperar antes de reforçar
médio · Sistemas · fundamentos-18

Você tem pares medidos: quanto a primeira cópia demorou e quanto a segunda demoraria. Escreva `melhor_espera(pares, esperas, teto, p)`.

- Com espera `e`, um pedido cuja primeira cópia passa de `e` ganha um reforço. A resposta sai em `min(primeira, e + segunda)`. Quem termina em até `e` não gera reforço.
- `teto` é a fração máxima de pedidos com reforço.
- O percentil `p` de uma lista ordenada de tamanho `n` é o elemento de posição `ceil(p * n) - 1`.

Entre as esperas que respeitam o teto, devolva `(espera, percentil)` com o menor percentil; no empate, a **maior** espera, que gera menos reforços. Se nenhuma respeita o teto, devolva `None`.

```python inicio
from math import ceil

def melhor_espera(pares, esperas, teto, p):
    def percentil(e):
        v = sorted(min(a, e + b) for a, b in pares)
        return v[ceil(p * len(v)) - 1]
    e = min(esperas)
    return e, percentil(e)
```
```python solucao
from math import ceil

def melhor_espera(pares, esperas, teto, p):
    opcoes = []
    for e in esperas:
        extras = sum(a > e for a, _ in pares)
        if extras > teto * len(pares):
            continue
        v = sorted(a if a <= e else min(a, e + b) for a, b in pares)
        opcoes.append((v[ceil(p * len(v)) - 1], -e))
    if not opcoes:
        return None
    valor, e = min(opcoes)
    return -e, valor
```
```python testes
pares = [(10, 10)] * 90 + [(30, 10)] * 6 + [(900, 12)] * 4
melhor_espera(pares, [5, 15, 40], 1.0, 0.99) → (5, 17)
melhor_espera(pares, [5, 15, 40], 0.10, 0.99) → (15, 27)
melhor_espera(pares, [5, 15, 40], 0.05, 0.99) → (40, 52)
melhor_espera(pares, [5, 15, 40], 0.01, 0.99) → None
melhor_espera(pares, [15, 40], 0.10, 0.90) → (40, 10)
melhor_espera(pares, [10], 0.10, 0.99) → (10, 22)
melhor_espera([(500, 500)] * 10, [20, 50], 1.0, 0.5) → (50, 500)
melhor_espera([(8, 1)], [8, 3], 1.0, 0.99) → (3, 4)
```
- Primeiro elimine as esperas que estouram o teto. Só depois compare os percentis.
- O reforço só existe quando a primeira cópia passa **estritamente** da espera.
- Quando as duas cópias são lentas juntas, o reforço não muda nada, e o empate escolhe a maior espera.

## [duas-escolhas] A fórmula do artigo ao contrário
difícil · Sistemas · fundamentos-19

O artigo das duas escolhas prevê o tempo médio com muitas filas, carga `x` por servidor e `d` opções sorteadas:

`T(x) = soma, para i = 1, 2, 3…, de x ** ((d**i - d) / (d - 1))`, com `d` maior que 1, e `1 / (1 - x)` com `d` igual a 1.

Escreva `tempo(x, d)` e `carga_maxima(alvo, d)`: a maior carga em que o tempo não passa de `alvo`. Devolva a carga com erro menor que 0,000001; se `alvo` for menor que 1, devolva `None`, porque ninguém sai antes do próprio atendimento. A carga vai de 0 até quase 1, e os testes usam cargas de até 0,9999.

Pare a soma quando a parcela for menor que `1e-12`. O expoente é sempre inteiro: use `//`.

```python inicio
def tempo(x, d):
    return 1 / (1 - x)

def carga_maxima(alvo, d):
    return 1 - 1 / alvo
```
```python solucao
def tempo(x, d):
    if d == 1:
        return 1 / (1 - x)
    total, i = 0.0, 1
    while True:
        parcela = float(x) ** ((d ** i - d) // (d - 1))
        if parcela < 1e-12:
            return total
        total += parcela
        i += 1

def carga_maxima(alvo, d):
    if alvo < 1:
        return None
    baixo, alto = 0.0, 1 - 1e-9
    for _ in range(60):
        meio = (baixo + alto) / 2
        if tempo(meio, d) <= alvo:
            baixo = meio
        else:
            alto = meio
    return baixo
```
```python testes
def ida_e_volta(x, d):
    return abs(carga_maxima(tempo(x, d), d) - x) < 1e-5
def carga(alvo, d):
    c = carga_maxima(alvo, d)
    return c if c is None else round(c, 4)
round(tempo(0.9, 1), 4) → 10.0
round(tempo(0.9, 2), 4) → 2.6141
round(tempo(0.99, 2), 4) → 5.432
round(tempo(0.9, 3), 4) → 2.0279
round(tempo(0.95, 5), 4) → 1.9888
tempo(0, 2) → 1.0
carga(2, 1) → 0.5
ida_e_volta(0.99, 2) → True
ida_e_volta(0.3, 3) → True
ida_e_volta(0.9999, 2) → True
carga(0.5, 2) → None
carga_maxima(3, 2) > carga_maxima(3, 1) → True
```
- Os valores de `tempo` são os da tabela publicada. Comece por eles.
- A primeira parcela tem expoente zero e vale 1: é o próprio atendimento.
- `tempo` cresce com a carga. Isso basta para procurar por bissecção.

## [soma-no-log] Somar sem estourar
médio · Matemática para IA · matematica-ia-9

Escreva duas funções que trabalham com logaritmos do começo ao fim.

- `log_soma(xs)` devolve o log da soma das exponenciais de `xs`. Deve funcionar com valores como 1000 e -1000, e com `-inf`, que representa probabilidade zero. Se todos forem `-inf`, ou a lista for vazia, devolva `-inf`.
- `perda(logits, certa)` devolve menos o log da probabilidade que o softmax dá à posição `certa`. Se o logit dela for `-inf`, a perda é `inf`. Nenhum resultado pode ser `nan`.

Em cada teste há ao menos um logit finito.

```python inicio
from math import exp, log, inf

def log_soma(xs):
    return log(sum(exp(x) for x in xs))

def perda(logits, certa):
    return -log(exp(logits[certa]) / sum(exp(z) for z in logits))
```
```python solucao
from math import exp, log, inf

def log_soma(xs):
    maior = max(xs, default=-inf)
    if maior == -inf:
        return -inf
    return maior + log(sum(exp(x - maior) for x in xs))

def perda(logits, certa):
    return log_soma(logits) - logits[certa]
```
```python testes
def tenta(f, *a):
    try:
        return round(f(*a), 6)
    except (OverflowError, ValueError, ZeroDivisionError) as e:
        return type(e).__name__
tenta(log_soma, [0, 0]) → 0.693147
tenta(log_soma, [1000, 1000]) → 1000.693147
tenta(log_soma, [-1000, -1000]) → -999.306853
tenta(log_soma, [3, -inf]) → 3.0
tenta(log_soma, [-inf, -inf]) → -inf
tenta(log_soma, []) → -inf
tenta(perda, [2, 2, 2, 2], 1) → 1.386294
tenta(perda, [1000, 0], 1) → 1000.0
tenta(perda, [1000, 0], 0) → 0.0
tenta(perda, [5, -inf], 1) → inf
tenta(perda, [-5000, -5001], 0) → 0.313262
```
- Tire o maior valor de dentro da soma e devolva-o do lado de fora.
- `-inf - (-inf)` é `nan`. Trate esse caso antes de subtrair.
- A perda é uma diferença entre dois logaritmos. Não é preciso calcular probabilidade nenhuma.

## [dimensoes-extremas] Quantas ficam de fora
médio · Matemática para IA · matematica-ia-10

Uma matriz será quantizada com **uma escala só**, mas algumas colunas podem ficar em precisão cheia, sem erro. Escreva `separar(colunas, bits, limite)`.

- `colunas` é uma lista de colunas, cada uma uma lista de números.
- As colunas saem por ordem de maior valor absoluto; no empate, sai primeiro a de menor índice.
- Com as que ficam, `topo = 2 ** (bits - 1) - 1` e `passo = maior valor absoluto / topo`. Cada valor vira `round(v / passo) * passo`. Se tudo for zero, não há erro.
- O erro é a soma dos quadrados das diferenças, dividida pela soma dos quadrados das colunas **que ficam**. Se essa soma for zero, o erro é zero.

Devolva a lista **ordenada** dos índices que precisam sair, com o menor número de saídas em que o erro não passa de `limite`. Tirar todas sempre serve.

```python inicio
def separar(colunas, bits, limite):
    topo = 2 ** (bits - 1) - 1
    maior = max(abs(v) for c in colunas for v in c)
    return [i for i, c in enumerate(colunas) if max(map(abs, c)) > maior / topo * 10]
```
```python solucao
def separar(colunas, bits, limite):
    topo = 2 ** (bits - 1) - 1
    maiores = [max(map(abs, c)) for c in colunas]
    ordem = sorted(range(len(colunas)), key=lambda i: -maiores[i])
    for fora in range(len(ordem) + 1):
        ficam = ordem[fora:]
        valores = [v for i in ficam for v in colunas[i]]
        energia = sum(v * v for v in valores)
        if energia == 0:
            return sorted(ordem[:fora])
        passo = maiores[ficam[0]] / topo
        erro = sum((v - round(v / passo) * passo) ** 2 for v in valores)
        if erro / energia <= limite:
            return sorted(ordem[:fora])
```
```python testes
comuns = [[1.0, -0.6], [0.3, 0.9], [-0.7, 0.2]]
separar(comuns, 8, 0.001) → []
separar(comuns + [[500.0, 480.0]], 8, 0.001) → []
separar(comuns + [[500.0, 0.0]], 4, 0.000001) → [0, 1, 3]
separar([[90.0, 0.4]] + comuns, 4, 0.01) → []
separar([[90.0, 40.0]] + comuns, 4, 0.0001) → [0, 1, 2]
separar([[90.0, 40.0]] + comuns, 8, 0.00002) → [0]
separar([[8.0, 3.3], [1.0, 0.5], [8.0, 3.3]], 3, 0.015) → []
separar([[8.0, 3.3], [1.0, 0.5], [8.0, 3.3]], 3, 0.01) → [0, 1, 2]
separar([[8.0, 3.3], [8.0, 0.0]], 3, 0.001) → [0]
separar([[0.0, 0.0]], 4, 0.0) → []
separar([[0.0], [5.0]], 4, 0.0) → []
```
- Teste primeiro sem tirar nenhuma, depois tirando uma, depois duas.
- A escala muda a cada saída: ela depende do maior valor entre as que ficaram.
- `sorted` mantém a ordem original nos empates, e isso resolve o desempate por índice.

## [sinal-previsto] O tamanho do sinal no fim
médio · Matemática para IA · matematica-ia-11

Preveja o tamanho do sinal em uma rede sorteada, sem sortear nada. Escreva `prever(camadas, q=1.0)`, em que `q` é a média dos quadrados do sinal de entrada. Devolva o valor na saída.

Cada camada é uma tupla:

- `("densa", g)`: pesos de variância `g / n`. Multiplica `q` por `g`.
- `("relu",)`: zera metade. Divide `q` por 2.
- `("norma",)`: leva `q` a 1. Se `q` for zero, continua zero.
- `("residual", escala, bloco)`: `bloco` é outra lista de camadas. A saída é a entrada mais `escala` vezes a saída do bloco. Como os pesos têm média zero, os quadrados se somam: `q + escala**2 * bloco(q)`.
- `("repete", vezes, bloco)`: aplica o bloco `vezes` vezes seguidas.

Os blocos podem conter outros blocos. Nome desconhecido deve causar `ValueError`.

```python inicio
def prever(camadas, q=1.0):
    for camada in camadas:
        if camada[0] == "densa":
            q *= camada[1]
        elif camada[0] == "relu":
            q /= 2
        elif camada[0] == "norma":
            q = 1.0
    return q
```
```python solucao
def prever(camadas, q=1.0):
    for nome, *a in camadas:
        if nome == "densa":
            q *= a[0]
        elif nome == "relu":
            q /= 2
        elif nome == "norma":
            q = 1.0 if q else 0.0
        elif nome == "residual":
            q += a[0] ** 2 * prever(a[1], q)
        elif nome == "repete":
            for _ in range(a[0]):
                q = prever(a[1], q)
        else:
            raise ValueError(nome)
    return q
```
```python testes
he, xavier = [("densa", 2), ("relu",)], [("densa", 1), ("relu",)]
def tenta(c):
    try:
        return prever(c)
    except ValueError:
        return "erro"
prever([]) → 1.0
prever([("repete", 30, he)]) → 1.0
prever([("repete", 30, xavier)]) == 2 ** -30 → True
prever([("repete", 10, [("residual", 1, he)])]) → 1024.0
round(prever([("repete", 100, [("residual", 0.1, he)])]), 3) → 2.705
prever([("repete", 50, [("residual", 1, [("norma",)] + he)])]) → 51.0
prever([("norma",)], 0.0) → 0.0
prever([("residual", 1, [("residual", 1, he)])], 3.0) → 9.0
prever([("repete", 0, xavier)], 7.0) → 7.0
tenta([("residual", 1, [("gelu",)])]) → "erro"
```
- `residual` e `repete` contêm listas de camadas: chame a própria função para elas.
- No residual, o bloco recebe o `q` da entrada, e o caminho direto soma esse mesmo `q`.
- Compare as respostas com a tabela da aula: a raiz de 51 é cerca de 7.

## [orcamento-de-treino] O melhor tamanho para o orçamento
difícil · Matemática para IA · matematica-ia-12

A perda segue `L = E + A / N**a + B / D**b`, com `N` parâmetros e `D` fichas. O orçamento é `C = 6 * N * D`, mas os dados acabam: `D` não pode passar de `dados`.

Escreva `planejar(lei, C, dados)`, em que `lei` é `(E, A, a, B, b)`. Devolva `(N, D, L)` com a menor perda que **cabe** no orçamento.

Gastar todo o orçamento em `N` é permitido mesmo quando os dados acabam, e mais parâmetros nunca aumentam a perda neste modelo. Substitua `D = C / (6 * N)`, derive e iguale a zero para achar o melhor `N` sem o limite de dados. Os testes comparam com tolerância de 0,01%.

```python inicio
def planejar(lei, C, dados):
    E, A, a, B, b = lei
    N = (C / 6 / 20) ** 0.5
    D = 20 * N
    return N, D, E + A / N ** a + B / D ** b
```
```python solucao
def planejar(lei, C, dados):
    E, A, a, B, b = lei
    N = (a * A / (b * B) * (C / 6) ** b) ** (1 / (a + b))
    D = min(C / (6 * N), dados)
    N = C / (6 * D)
    return N, D, E + A / N ** a + B / D ** b
```
```python testes
replica = (1.8172, 482.01, 0.3478, 2085.43, 0.3658)
artigo = (1.69, 406.4, 0.34, 410.7, 0.28)
simples = (0.0, 1.0, 0.5, 1.0, 0.5)
def perto(x, y):
    return abs(x / y - 1) < 1e-4
def razao(lei, C, dados=1e30):
    N, D, L = planejar(lei, C, dados)
    return round(D / N)
def ninguem_ganha(lei, C, dados):
    N, D, L = planejar(lei, C, dados)
    outros = [N * 1.01 ** k for k in range(-300, 301)]
    f = lambda n, d: lei[0] + lei[1] / n ** lei[2] + lei[3] / d ** lei[4]
    return perto(L, f(N, D)) and all(L <= f(n, min(C / 6 / n, dados)) + 1e-9 for n in outros)
razao(replica, 1e23) → 19
razao(artigo, 1e23) → 78
razao(simples, 6e20) → 1
perto(planejar(simples, 6e20, 1e30)[0], 1e10) → True
planejar(simples, 6e20, 1e9)[1] → 1000000000.0
perto(planejar(simples, 6e20, 1e9)[0], 1e11) → True
ninguem_ganha(replica, 1e24, 1e30) → True
ninguem_ganha(artigo, 1e22, 1e30) → True
perto(planejar(replica, 1e24, 1e11)[1], 1e11) → True
```
- Com `K = C / 6`, a perda vira `A * N**-a + B * K**-b * N**b`. Derive em `N`.
- O ponto ótimo sai de `N**(a + b) = a * A * K**b / (b * B)`.
- Se o `D` ótimo passar do que existe, use todos os dados e gaste o resto em `N`.

## [vantagem-sem-vies] A média das outras
médio · Matemática para IA · matematica-ia-13

Para cada pergunta foram sorteadas várias respostas, com nota. Escreva `gradiente(logits, grupos)`.

- A política é o softmax de `logits`, a mesma para todas as perguntas. Cada resposta é o índice de uma opção.
- `grupos` é uma lista de perguntas; cada pergunta é uma lista de `(opcao, nota)`.
- A **vantagem** de uma resposta é a nota menos a média das **outras** do mesmo grupo. Grupos com uma só resposta não têm linha de base: ignore-os.
- Cada resposta contribui com `vantagem * (1 se j for a opcao, senão 0, menos p[j])` na posição `j`.
- O resultado é a média das contribuições **dentro** de cada grupo e, depois, a média entre os grupos usados. Sem grupos usáveis, devolva zeros.

Arredonde cada posição em 6 casas.

```python inicio
def gradiente(logits, grupos):
    n = len(logits)
    p = [1 / n] * n
    g = [0.0] * n
    todas = [x for grupo in grupos for x in grupo]
    media = sum(nota for _, nota in todas) / len(todas)
    for opcao, nota in todas:
        for j in range(n):
            g[j] += (nota - media) * ((j == opcao) - p[j]) / len(todas)
    return [round(x, 6) for x in g]
```
```python solucao
from math import exp

def gradiente(logits, grupos):
    maior = max(logits)
    e = [exp(z - maior) for z in logits]
    p = [x / sum(e) for x in e]
    usados = [g for g in grupos if len(g) > 1]
    total = [0.0] * len(p)
    for grupo in usados:
        k, soma = len(grupo), sum(nota for _, nota in grupo)
        for opcao, nota in grupo:
            vantagem = nota - (soma - nota) / (k - 1)
            for j in range(len(p)):
                total[j] += vantagem * ((j == opcao) - p[j]) / k / len(usados)
    return [round(x, 6) + 0.0 for x in total]
```
```python testes
from math import log
gradiente([0, 0], [[(0, 1), (1, 0)]]) → [0.5, -0.5]
gradiente([0, 0], [[(0, 101), (1, 100)]]) → [0.5, -0.5]
gradiente([0, 0, 0], [[(0, 5), (1, 5), (2, 5)]]) → [0.0, 0.0, 0.0]
gradiente([0, 0], [[(0, 1), (1, 0)], [(0, 9)]]) → [0.5, -0.5]
gradiente([0, 0], [[(0, 9)]]) → [0.0, 0.0]
gradiente([0, 0], [[(0, 2), (1, 0)], [(0, 50), (1, 50), (1, 50), (0, 50)]]) → [0.5, -0.5]
gradiente([log(3), 0], [[(0, 1), (0, 0), (1, 2)]]) → [-0.5, 0.5]
gradiente([1000, 1000], [[(0, 0), (1, 1)]]) → [-0.5, 0.5]
```
- A média das outras é `(soma - nota) / (k - 1)`.
- As vantagens de um grupo sempre somam zero. Use isso para conferir.
- Divida pelo tamanho do grupo e pelo número de grupos usados, e não pelo total de respostas.

## [ganho-ou-sorteio] Quais avaliações melhoraram
difícil · Matemática para IA · matematica-ia-14

Dois modelos responderam às mesmas perguntas em várias avaliações. Escreva `melhoras(avaliacoes, alfa=0.05)`.

`avaliacoes` é um dicionário de nome para uma lista de pares `(atual, novo)`, com 1 para acerto e 0 para erro. Em cada uma:

- Conte só as discordâncias: `g`, em que o novo acertou e o atual errou, e `p`, o contrário.
- A chance sob empate é `2 * P(X >= max(g, p))`, com `X` binomial de `g + p` lances e chance 1/2, limitada a 1. Sem discordâncias, é 1.

Aplique a correção de **Holm** a **todas** as avaliações, inclusive às que pioraram: ordene as chances; a menor precisa ser no máximo `alfa / m`, a seguinte `alfa / (m - 1)`, e assim por diante. Pare na primeira que falhar.

Devolva dois conjuntos: `(melhoraram, pioraram)`, com os nomes aprovados na correção.

```python inicio
from math import comb

def melhoras(avaliacoes, alfa=0.05):
    melhor, pior = set(), set()
    for nome, pares in avaliacoes.items():
        ganho = sum(n - a for a, n in pares) / len(pares)
        if ganho > alfa:
            melhor.add(nome)
        elif ganho < -alfa:
            pior.add(nome)
    return melhor, pior
```
```python solucao
from math import comb

def melhoras(avaliacoes, alfa=0.05):
    chances = []
    for nome, pares in avaliacoes.items():
        g = sum(n > a for a, n in pares)
        p = sum(n < a for a, n in pares)
        n, k = g + p, max(g, p)
        chance = min(1, 2 * sum(comb(n, i) for i in range(k, n + 1)) / 2 ** n)
        chances.append((chance, nome, g > p))
    melhor, pior = set(), set()
    for i, (chance, nome, subiu) in enumerate(sorted(chances)):
        if chance > alfa / (len(chances) - i):
            break
        (melhor if subiu else pior).add(nome)
    return melhor, pior
```
```python testes
def caso(g, p, iguais=100):
    return [(0, 1)] * g + [(1, 0)] * p + [(1, 1)] * iguais
melhoras({"a": caso(62, 50, 888)}) → (set(), set())
melhoras({"a": caso(20, 5)}) → ({"a"}, set())
melhoras({"a": caso(5, 20)}) → (set(), {"a"})
melhoras({"a": caso(9, 3, 10)}) → (set(), set())
melhoras({"a": caso(20, 5, 1000)}) → ({"a"}, set())
melhoras({"a": caso(0, 0)}) → (set(), set())
melhoras({"a": caso(8, 1)}) → ({"a"}, set())
melhoras({"a": caso(8, 1), "b": caso(3, 3)}) → (set(), set())
melhoras({"a": caso(8, 1), "b": caso(30, 5)}) → ({"a", "b"}, set())
melhoras({"a": caso(8, 1), "b": caso(5, 30)}) → ({"a"}, {"b"})
melhoras({"a": caso(5, 0), "b": caso(9, 0), "c": caso(4, 4)}) → ({"b"}, set())
melhoras({"a": caso(20, 5, 100000)}) → ({"a"}, set())
melhoras({}) → (set(), set())
```
- As perguntas em que os dois empatam não entram na conta, por mais numerosas que sejam.
- Guarde o sentido da mudança junto da chance: a correção não olha para ele.
- Na ordem, a primeira que falha encerra tudo, mesmo que uma seguinte pareça passar.

## [mediana-das-medias] Uma média que não se assusta
médio · Matemática avançada · matematica-9

Escreva `estimar(valores, delta)`, a mediana das médias, com chance de falha pedida `delta`.

- O número de grupos é `k = ceil(8 * ln(1 / delta))`, limitado entre 1 e o tamanho da lista.
- Os grupos são trechos **seguidos** da lista. Todos os valores entram: se a divisão não for exata, os primeiros grupos têm um elemento a mais.
- Calcule a média de cada grupo e devolva a mediana delas. Com k par, é a média das duas do meio.

A lista nunca é vazia.

```python inicio
from math import ceil, log

def estimar(valores, delta):
    return sum(valores) / len(valores)
```
```python solucao
from math import ceil, log

def estimar(valores, delta):
    n = len(valores)
    k = min(n, max(1, ceil(8 * log(1 / delta))))
    medias, i = [], 0
    for g in range(k):
        t = n // k + (g < n % k)
        medias.append(sum(valores[i:i + t]) / t)
        i += t
    medias.sort()
    return (medias[(k - 1) // 2] + medias[k // 2]) / 2
```
```python testes
from math import exp
estimar([7], 0.01) → 7.0
estimar([1, 2, 3, 1000], 0.01) → 2.5
estimar([1, 2, 3, 4], 1.0) → 2.5
estimar([1, 1, 1, 1, 4, 4], exp(-0.45)) → 2.5
estimar([0, 0, 0, 10, 10, 1000, 6], exp(-0.3)) → 10.0
estimar([5] * 99 + [10 ** 6], 0.05) → 5.0
estimar(list(range(100)), 0.01) → 55.0
```
- `divmod(n, k)` dá o tamanho básico dos grupos e quantos ganham um a mais.
- As posições `(k - 1) // 2` e `k // 2` coincidem quando k é ímpar.
- Com `delta = 1`, o logaritmo é zero. Garanta ao menos um grupo.

## [certificado-dual] Conferir sem resolver
médio · Matemática avançada · matematica-10

Alguém resolveu `maximizar soma(c * x), com A x ≤ b e x ≥ 0`, e entregou um plano `x` e multiplicadores `u`. Você só precisa conferir. Escreva `conferir(A, b, c, x, u)`.

- `x` é viável se nenhum valor é negativo e toda linha cumpre `A x ≤ b`.
- `u` é viável se nenhum valor é negativo e, para cada coluna j, a soma de `A[i][j] * u[i]` é ao menos `c[j]`.

Devolva:

- `"plano invalido"` se `x` não é viável, mesmo que `u` também não seja;
- `"sem garantia"` se só `u` não é viável;
- `"otimo"` se os dois são viáveis e `soma(c * x)` é igual a `soma(b * u)`;
- senão, o número `soma(b * u) - soma(c * x)`: o máximo que ainda se pode ganhar.

Os dados vêm como inteiros ou `Fraction`, então compare com exatidão.

```python inicio
def conferir(A, b, c, x, u):
    ganho = sum(p * q for p, q in zip(c, x))
    teto = sum(p * q for p, q in zip(b, u))
    return "otimo" if ganho == teto else teto - ganho
```
```python solucao
def conferir(A, b, c, x, u):
    ponto = lambda p, q: sum(s * t for s, t in zip(p, q))
    if min(x) < 0 or any(ponto(linha, x) > limite for linha, limite in zip(A, b)):
        return "plano invalido"
    if min(u) < 0 or any(ponto(coluna, u) < ganho for coluna, ganho in zip(zip(*A), c)):
        return "sem garantia"
    folga = ponto(b, u) - ponto(c, x)
    return folga if folga else "otimo"
```
```python testes
from fractions import Fraction as F
A, b, c = [[6, 4], [1, 2]], [24, 6], [5, 4]
conferir(A, b, c, [3, F(3, 2)], [F(3, 4), F(1, 2)]) → "otimo"
conferir(A, b, c, [4, 0], [F(3, 4), F(1, 2)]) → 1
conferir(A, b, c, [4, 1], [F(3, 4), F(1, 2)]) → "plano invalido"
conferir(A, b, c, [3, F(3, 2)], [F(7, 8), 0]) → "sem garantia"
conferir(A, b, c, [3, F(3, 2)], [1, -1]) → "sem garantia"
conferir(A, b, c, [-1, 3], [0, 0]) → "plano invalido"
conferir(A, b, c, [0, 0], [1, 0]) → 24
conferir([[1, 1, 1]], [10], [2, 3, 1], [0, 10, 0], [3]) → "otimo"
conferir([[1, 1, 1]], [10], [2, 3, 1], [10, 0, 0], [3]) → 10
```
- São três perguntas, em ordem: o plano serve? O certificado serve? Os valores se encontram?
- `zip(*A)` percorre as colunas da matriz.
- Igualdade entre os valores não quer dizer nada se um dos dois for inviável.

## [passos-ate-esquecer] Quando o começo deixa de importar
médio · Matemática avançada · matematica-11

`P[i][j]` é a chance de uma cadeia de Markov ir do estado i para o j em um passo. Escreva `esquecer(P, alvo, maximo)`, que devolve o menor número de passos t, a partir de 0, em que **quaisquer dois** começos dão distribuições a uma distância de no máximo `alvo`.

A distância entre duas distribuições é metade da soma dos valores absolutos das diferenças. Se isso não acontecer em até `maximo` passos, devolva `None`.

Assim não é preciso conhecer a distribuição estacionária, e as cadeias que nunca esquecem aparecem sozinhas.

```python inicio
def esquecer(P, alvo, maximo):
    n = len(P)
    p = [1.0] + [0.0] * (n - 1)
    for t in range(1, maximo + 1):
        novo = [sum(p[i] * P[i][j] for i in range(n)) for j in range(n)]
        if sum(abs(a - b) for a, b in zip(p, novo)) / 2 <= alvo:
            return t
        p = novo
```
```python solucao
def esquecer(P, alvo, maximo):
    n = len(P)
    linhas = [[float(i == j) for j in range(n)] for i in range(n)]
    for t in range(maximo + 1):
        if all(sum(abs(a - b) for a, b in zip(p, q)) / 2 <= alvo + 1e-12 for p in linhas for q in linhas):
            return t
        linhas = [[sum(p[i] * P[i][j] for i in range(n)) for j in range(n)] for p in linhas]
```
```python testes
def ciclo(n):
    return [[.5 if i == j else .25 if (i - j) % n in (1, n - 1) else 0 for j in range(n)] for i in range(n)]
esquecer([[.5, .5], [.5, .5]], 0.01, 10) → 1
esquecer([[.75, .25], [.25, .75]], 0.1, 10) → 4
esquecer([[0, 1], [1, 0]], 0.25, 200) → None
esquecer([[1, 0], [0, 1]], 0.25, 200) → None
esquecer([[.5, .5], [.5, .5]], 1, 10) → 0
esquecer([[.99, .01], [.01, .99]], 0.5, 200) → 35
esquecer([[.99, .01], [.01, .99]], 0.5, 34) → None
3.5 < esquecer(ciclo(16), .25, 999) / esquecer(ciclo(8), .25, 999) < 4.5 → True
```
- Guarde uma distribuição para cada começo. No passo zero, elas são as linhas da identidade.
- Comparar um passo com o seguinte não serve: uma cadeia lenta muda pouco e ainda não esqueceu nada.
- No ciclo, dobrar o tamanho multiplica o tempo por quatro, como a aula prova.

## [varrer-o-corte] O melhor lugar para cortar
médio · Matemática avançada · matematica-12

O segundo autovetor deu uma nota a cada ponto do grafo. Falta percorrer a fila. Escreva `varrer(n, arestas, notas)`.

- Os pontos vão de 0 a n-1. `arestas` é uma lista de `(a, b, peso)`, sem direção e sem laços.
- Ordene os pontos pela nota; no empate, pelo número. Os cortes possíveis separam os k primeiros dos demais, com k de 1 a n-1.
- A **condutância** é a soma dos pesos que cruzam dividida pela menor das duas somas de graus. O grau de um ponto é a soma dos pesos das suas arestas.
- Se um lado tem soma de graus zero, esse corte não conta.

Devolva `(condutancia, lado)`: a menor condutância, arredondada em 6 casas, e a lista **ordenada** dos pontos do começo da fila. No empate, use o menor k. Se nenhum corte conta, devolva `None`.

Há um teste com 20 mil pontos: recalcular tudo a cada k não termina a tempo.

```python inicio
def varrer(n, arestas, notas):
    grau = [0] * n
    for a, b, p in arestas:
        grau[a] += p
        grau[b] += p
    ordem = sorted(range(n), key=lambda v: notas[v])
    cruza, melhor = 0, None
    for k in range(1, n):
        cruza += grau[ordem[k - 1]]
        c = cruza / min(k, n - k)
        if melhor is None or c < melhor[0]:
            melhor = c, k
    return melhor[0], sorted(ordem[:melhor[1]])
```
```python solucao
def varrer(n, arestas, notas):
    viz = [[] for _ in range(n)]
    for a, b, p in arestas:
        viz[a].append((b, p))
        viz[b].append((a, p))
    grau = [sum(p for _, p in v) for v in viz]
    ordem = sorted(range(n), key=lambda v: (notas[v], v))
    total, dentro, cruza, entrou, melhor = sum(grau), 0, 0, [False] * n, None
    for k, v in enumerate(ordem[:-1], 1):
        entrou[v] = True
        dentro += grau[v]
        cruza += sum(-p if entrou[u] else p for u, p in viz[v])
        menor = min(dentro, total - dentro)
        if menor > 0 and (melhor is None or cruza / menor < melhor[0]):
            melhor = cruza / menor, k
    return melhor and (round(melhor[0], 6), sorted(ordem[:melhor[1]]))
```
```python testes
def ponte(m):
    tri = [(0, 1, 1), (1, 2, 1), (0, 2, 1)]
    return tri + [(a + 3, b + 3, p) for a, b, p in tri] + [(2, 3, m)]
def trilho(n):
    c, lado = varrer(n, [(i, i + 1, 1) for i in range(n - 1)], list(range(n)))
    return c, len(lado)
varrer(6, ponte(1), [0, 1, 2, 3, 4, 5]) → (0.142857, [0, 1, 2])
varrer(6, ponte(1), [9, 8, 7, 1, 2, 3]) → (0.142857, [3, 4, 5])
varrer(6, ponte(1), [0, 0, 0, 0, 0, 0]) → (0.142857, [0, 1, 2])
varrer(6, ponte(100), [0, 1, 2, 3, 4, 5]) → (0.5, [0, 1])
varrer(4, [(0, 1, 1), (1, 2, 1), (1, 3, 1)], [0, 1, 2, 3]) → (1.0, [0])
varrer(3, [], [1, 2, 3]) → None
varrer(3, [(0, 1, 2)], [0, 1, 2]) → (1.0, [0])
trilho(20001) → (5e-05, 10000)
```
- Ao passar um ponto para o lado de dentro, só as arestas dele mudam de situação.
- Uma aresta para quem já está dentro deixa de cruzar; as outras passam a cruzar.
- Guarde só o melhor k e monte a lista no fim.

## [corte-sem-sorte] O sorteio que virou regra
médio · Matemática avançada · matematica-13

O argumento do sorteio garante um corte com ao menos metade do peso. Escreva `cortar(n, arestas)`, que o acha sem sortear.

- Os pontos vão de 0 a n-1, e são decididos nessa ordem. `arestas` é uma lista de `(a, b, peso)`, sem direção, com pesos que **podem ser negativos**. Pode haver várias entre o mesmo par, e laços, com `a == b`, que nunca cruzam.
- Cada ponto vai para o lado que deixa **maior** a esperança do peso que cruza, supondo que os pontos ainda não decididos sejam sorteados. No empate, vai para o lado 0.

Devolva `(lados, peso)`: a lista com 0 ou 1 para cada ponto e o peso total que cruza.

```python inicio
def cortar(n, arestas):
    lados = [v % 2 for v in range(n)]
    return lados, sum(p for a, b, p in arestas if lados[a] != lados[b])
```
```python solucao
def cortar(n, arestas):
    antes = [[] for _ in range(n)]
    for a, b, p in arestas:
        if a != b:
            antes[max(a, b)].append((min(a, b), p))
    lados = []
    for v in range(n):
        em = [0, 0]
        for u, p in antes[v]:
            em[lados[u]] += p
        lados.append(int(em[0] > em[1]))
    return lados, sum(p for a, b, p in arestas if lados[a] != lados[b])
```
```python testes
from random import Random
def metade(semente):
    r = Random(semente)
    ar = [(a, b, r.randint(1, 9)) for a in range(30) for b in range(a) if r.random() < .3]
    lados, peso = cortar(30, ar)
    return 2 * peso >= sum(p for _, _, p in ar)
cortar(3, [(0, 1, 1), (1, 2, 1), (0, 2, 1)]) → ([0, 1, 0], 2)
cortar(4, [(0, 2, 1), (1, 3, 1)]) → ([0, 0, 1, 1], 2)
cortar(3, [(0, 1, 1), (0, 2, 5), (1, 2, 3)]) → ([0, 1, 1], 6)
cortar(2, [(0, 1, -4)]) → ([0, 0], 0)
cortar(2, [(0, 0, 7), (1, 0, 2), (0, 1, 1)]) → ([0, 1], 3)
cortar(3, []) → ([0, 0, 0], 0)
all(metade(s) for s in range(20)) → True
```
- Uma aresta para um ponto ainda não decidido vale metade do peso, qualquer que seja a escolha. Ela não influi.
- Sobram as arestas para os já decididos. Some o peso delas em cada lado.
- O ponto vai para o lado oposto ao de maior soma.

## [todos-contentes] Trocar até ninguém reclamar
médio · Matemática avançada · matematica-14

Implemente o procedimento do caso resolvido. Um ponto está **contente** se ao menos metade dos seus vizinhos está do outro lado.

Escreva `acomodar(n, arestas, lados)`. Os pontos vão de 0 a n-1, `arestas` é uma lista de pares sem direção nem repetição, e `lados` é a divisão inicial, com 0 e 1.

Enquanto houver descontentes, mude de lado o de **menor número**, um por vez. Devolva `(lados finais, historico)`, em que `historico` é a lista com o total de arestas que cruzam: o valor inicial e o valor após cada mudança. Não altere a lista recebida.

```python inicio
def acomodar(n, arestas, lados):
    viz = [[] for _ in range(n)]
    for a, b in arestas:
        viz[a].append(b)
        viz[b].append(a)
    cruzam = lambda: sum(lados[a] != lados[b] for a, b in arestas)
    historico = [cruzam()]
    ruins = [v for v in range(n) if 2 * sum(lados[u] != lados[v] for u in viz[v]) < len(viz[v])]
    for v in ruins:
        lados[v] = 1 - lados[v]
        historico.append(cruzam())
    return lados, historico
```
```python solucao
def acomodar(n, arestas, lados):
    lados, viz = list(lados), [[] for _ in range(n)]
    for a, b in arestas:
        viz[a].append(b)
        viz[b].append(a)
    historico = [sum(lados[a] != lados[b] for a, b in arestas)]
    v = 0
    while v < n:
        ganho = sum(1 if lados[u] == lados[v] else -1 for u in viz[v])
        if ganho > 0:
            lados[v] = 1 - lados[v]
            historico.append(historico[-1] + ganho)
            v = 0
        else:
            v += 1
    return lados, historico
```
```python testes
from random import Random
def confere(semente):
    r = Random(semente)
    ar = [(a, b) for a in range(40) for b in range(a) if r.random() < .2]
    fim, h = acomodar(40, ar, [0] * 40)
    viz = [[a + b - v for a, b in ar if v in (a, b)] for v in range(40)]
    bem = all(2 * sum(fim[u] != fim[v] for u in viz[v]) >= len(viz[v]) for v in range(40))
    return bem and all(x < y for x, y in zip(h, h[1:])) and h[-1] == sum(fim[a] != fim[b] for a, b in ar)
def intacta():
    l = [0, 0]
    acomodar(2, [(0, 1)], l)
    return l
acomodar(2, [(0, 1)], [0, 0]) → ([1, 0], [0, 1])
acomodar(3, [(0, 1), (1, 2), (0, 2)], [0, 0, 0]) → ([1, 0, 0], [0, 2])
acomodar(4, [(0, 1), (0, 2), (0, 3)], [0, 0, 0, 0]) → ([1, 0, 0, 0], [0, 3])
acomodar(4, [(0, 1), (1, 2), (2, 3)], [0, 0, 0, 0]) → ([1, 0, 1, 0], [0, 1, 3])
acomodar(3, [], [1, 0, 1]) → ([1, 0, 1], [0])
acomodar(3, [(0, 1), (1, 2)], [0, 1, 0]) → ([0, 1, 0], [2])
intacta() → [0, 0]
all(confere(s) for s in range(10)) → True
```
- Depois de cada mudança, recomece a procura do ponto 0: um vizinho de número menor pode ter ficado descontente.
- O ganho de mudar v é o número de vizinhos do mesmo lado menos os do outro.
- Confira que o histórico sempre cresce. Se não crescer, a mudança foi feita em quem estava contente.

## [poda-ou-reescrita] Quanto a poda explicaria
médio · Pesquisa matemática com IA · pesquisa-matematica-13

Duas versões de uma prova formal. Cada uma é um dicionário de nome para `(enunciado, linhas, usa)`, em que `usa` é a lista de nomes de que a declaração depende.

Escreva `comparar(antiga, nova, finais)`, que devolve `(total, podada, iguais)`:

- `total`: as linhas da versão antiga;
- `podada`: as linhas da antiga que restam se ficar só o que os teoremas em `finais` alcançam, contando os próprios;
- `iguais`: quantas declarações da nova têm, na antiga, o **mesmo nome e o mesmo enunciado**.

As cadeias de dependência podem ter dezenas de milhares de passos.

```python inicio
def comparar(antiga, nova, finais):
    total = sum(linhas for _, linhas, _ in antiga.values())
    usados = {u for _, _, usa in antiga.values() for u in usa} | set(finais)
    podada = sum(antiga[x][1] for x in usados)
    return total, podada, len(set(antiga) & set(nova))
```
```python solucao
def comparar(antiga, nova, finais):
    vistos, pilha = set(), list(finais)
    while pilha:
        x = pilha.pop()
        if x not in vistos:
            vistos.add(x)
            pilha += antiga[x][2]
    total = sum(d[1] for d in antiga.values())
    podada = sum(antiga[x][1] for x in vistos)
    return total, podada, sum(n in antiga and antiga[n][0] == d[0] for n, d in nova.items())
```
```python testes
A = {"T": ("fim", 10, ["a", "b"]), "a": ("A", 5, ["c"]), "b": ("B", 7, ["c"]), "c": ("C", 1, []), "x": ("X", 100, ["y"]), "y": ("Y", 50, [])}
B = {"T": ("fim", 3, ["a"]), "a": ("outro", 4, []), "z": ("C", 1, [])}
longa = {i: (str(i), 1, [i + 1] if i < 50000 else []) for i in range(50001)}
comparar(A, B, ["T"]) → (173, 23, 1)
comparar(A, B, ["b"]) → (173, 8, 1)
comparar(A, A, ["T", "x"]) → (173, 173, 6)
comparar(A, {}, []) → (173, 0, 0)
comparar(longa, {}, [0]) → (50001, 50001, 0)
comparar(longa, {}, [49999]) → (50001, 2, 0)
```
- Ser usado por alguém não basta: quem usa também precisa ser alcançado. É o caso de `y`.
- Percorra a partir dos finais com uma pilha própria. A recursão estoura em cadeias longas.
- Um mesmo nome com enunciado diferente é outra declaração.

## [comparador-em-miniatura] O que foi provado é o que pedi?
difícil · Pesquisa matemática com IA · pesquisa-matematica-14

Faça um comparador simplificado. `desafio` e `solucao` são dicionários de nome para `(tipo, texto, usa_no_texto, usa_na_prova)`. O tipo é `"axioma"`, `"definicao"` ou `"teorema"`. Em uma definição, o texto é o conteúdo dela.

Escreva `auditar(desafio, solucao, alvo, permitidos)`, com as conferências nesta ordem:

1. Se o alvo não está na solução, ou se o tipo ou o texto dele difere do desafio, devolva `"enunciado diferente"`.
2. Siga, **no desafio**, tudo o que o texto do alvo cita, e o que os textos citados citam. Cada nome deve estar na solução com o mesmo tipo e o mesmo texto. Se não, devolva `"mudou: NOME"`, com o primeiro em ordem alfabética.
3. Siga, **na solução**, tudo o que o alvo alcança, por textos e por provas. Se houver um axioma fora de `permitidos`, devolva `"axioma: NOME"`, com o primeiro em ordem alfabética.
4. Senão, devolva `"aceita"`.

```python inicio
def auditar(desafio, solucao, alvo, permitidos):
    if alvo not in solucao or solucao[alvo][1] != desafio[alvo][1]:
        return "enunciado diferente"
    for nome in solucao[alvo][3]:
        if solucao[nome][0] == "axioma" and nome not in permitidos:
            return "axioma: " + nome
    return "aceita"
```
```python solucao
def auditar(desafio, solucao, alvo, permitidos):
    def alcanca(mundo, vizinhos):
        vistos, pilha = set(), [alvo]
        while pilha:
            x = pilha.pop()
            if x not in vistos:
                vistos.add(x)
                pilha += vizinhos(mundo[x])
        return sorted(vistos)
    if alvo not in solucao or solucao[alvo][:2] != desafio[alvo][:2]:
        return "enunciado diferente"
    for nome in alcanca(desafio, lambda d: d[2]):
        if nome not in solucao or solucao[nome][:2] != desafio[nome][:2]:
            return "mudou: " + nome
    for nome in alcanca(solucao, lambda d: d[2] + d[3]):
        if solucao[nome][0] == "axioma" and nome not in permitidos:
            return "axioma: " + nome
    return "aceita"
```
```python testes
D = {"T": ("teorema", "todo n tem primo maior", ["primo", "menor"], ["lacuna"]), "lacuna": ("axioma", "falso", [], []), "primo": ("definicao", "sem divisores", ["divide"], []), "divide": ("definicao", "resto zero", [], []), "menor": ("definicao", "a antes de b", [], [])}
def S(**troca):
    s = {**D, "T": ("teorema", "todo n tem primo maior", ["primo", "menor"], ["lema"]), "lema": ("teorema", "L", ["divide"], ["escolha"]), "escolha": ("axioma", "E", [], [])}
    return {k: v for k, v in {**s, **troca}.items() if v}
auditar(D, S(), "T", {"escolha"}) → "aceita"
auditar(D, S(), "T", set()) → "axioma: escolha"
auditar(D, S(menor=("definicao", "verdadeiro", [], [])), "T", {"escolha"}) → "mudou: menor"
auditar(D, S(divide=("definicao", "nunca", [], [])), "T", {"escolha"}) → "mudou: divide"
auditar(D, S(menor=None), "T", {"escolha"}) → "mudou: menor"
auditar(D, S(T=("teorema", "3 é primo", [], [])), "T", {"escolha"}) → "enunciado diferente"
auditar(D, S(T=("axioma", "todo n tem primo maior", [], [])), "T", {"escolha"}) → "enunciado diferente"
auditar(D, S(lema=("teorema", "L", [], ["lacuna"])), "T", {"escolha"}) → "axioma: lacuna"
auditar(D, S(extra=("axioma", "X", [], [])), "T", {"escolha"}) → "aceita"
```
- São dois percursos diferentes: o primeiro no desafio, só pelos textos; o segundo na solução, por tudo.
- Uma definição trocada pode estar a dois passos do enunciado, como `divide`.
- Um axioma que o alvo não alcança não importa.

## [caminho-critico] O que segura o prazo
médio · Pesquisa matemática com IA · pesquisa-matematica-15

`lemas` é um dicionário de nome para `(dias, usa)`. Um lema só começa quando todos os que ele usa terminaram, e há gente para fazer quantos forem ao mesmo tempo.

Escreva `caminho(lemas)`, que devolve `(prazo, criticos)`: o total de dias e a lista, em ordem alfabética, dos lemas em que **qualquer** atraso atrasa o projeto.

Todo lema tem ao menos 1 dia, e não há ciclos. Sem lemas, devolva `(0, [])`.

```python inicio
def caminho(lemas):
    prazo = sum(dias for dias, _ in lemas.values())
    maior = max((dias for dias, _ in lemas.values()), default=0)
    return prazo, sorted(x for x, (dias, _) in lemas.items() if dias == maior)
```
```python solucao
def caminho(lemas):
    from graphlib import TopologicalSorter
    ordem = list(TopologicalSorter({x: usa for x, (_, usa) in lemas.items()}).static_order())
    fim, depois = {}, {x: 0 for x in lemas}
    for x in ordem:
        dias, usa = lemas[x]
        fim[x] = dias + max((fim[u] for u in usa), default=0)
    for x in reversed(ordem):
        dias, usa = lemas[x]
        for u in usa:
            depois[u] = max(depois[u], dias + depois[x])
    prazo = max(fim.values(), default=0)
    return prazo, sorted(x for x in lemas if fim[x] + depois[x] == prazo)
```
```python testes
caminho({"a": (2, []), "b": (3, ["a"]), "c": (1, ["a"]), "fim": (1, ["b", "c"])}) → (6, ["a", "b", "fim"])
caminho({"a": (2, []), "b": (3, ["a"]), "c": (3, ["a"]), "fim": (1, ["b", "c"])}) → (6, ["a", "b", "c", "fim"])
caminho({"x": (5, []), "y": (2, []), "z": (2, ["y"])}) → (5, ["x"])
caminho({"fim": (1, ["a"]), "a": (4, [])}) → (5, ["a", "fim"])
caminho({"x": (3, []), "y": (3, [])}) → (3, ["x", "y"])
caminho({}) → (0, [])
caminho({i: (1, [i - 1] if i else []) for i in range(3000)})[0] → 3000
```
- Faça duas passagens: quando cada lema termina, e quanto ainda falta depois dele.
- Um lema é crítico quando as duas partes somam exatamente o prazo.
- `graphlib.TopologicalSorter` dá a ordem, sem recursão.

## [gargalos-da-prova] Onde mora a ideia
médio · Pesquisa matemática com IA · pesquisa-matematica-16

`usa` é um dicionário de cada lema para a lista dos que ele usa. Um lema está **vivo** se o teorema o alcança.

Escreva `gargalos(usa, teorema, minimo)`. Para cada lema vivo, menos o teorema, conte quantos **outros** lemas vivos deixariam de ser alcançados se ele saísse. Devolva a lista de `(lema, quantos)` com ao menos `minimo`, da maior contagem para a menor e, no empate, em ordem alfabética.

```python inicio
def gargalos(usa, teorema, minimo):
    vezes = {x: sum(x in v for v in usa.values()) for x in usa if x != teorema}
    return sorted([(x, n) for x, n in vezes.items() if n >= minimo], key=lambda p: (-p[1], p[0]))
```
```python solucao
def gargalos(usa, teorema, minimo):
    def alcanca(sem=None):
        vistos, pilha = set(), [teorema]
        while pilha:
            x = pilha.pop()
            if x != sem and x not in vistos:
                vistos.add(x)
                pilha += usa[x]
        return vistos
    vivos = alcanca()
    perde = [(x, len(vivos) - len(alcanca(x)) - 1) for x in vivos if x != teorema]
    return sorted([p for p in perde if p[1] >= minimo], key=lambda p: (-p[1], p[0]))
```
```python testes
G = {"T": ["a", "b"], "a": ["p"], "b": ["p"], "p": ["q", "r"], "q": ["s"], "r": ["s"], "s": [], "velho": ["s", "q"]}
gargalos(G, "T", 1) → [("p", 3)]
gargalos(G, "T", 0) → [("p", 3), ("a", 0), ("b", 0), ("q", 0), ("r", 0), ("s", 0)]
gargalos(G, "p", 0) → [("q", 0), ("r", 0), ("s", 0)]
gargalos({"T": ["a"], "a": ["b"], "b": ["c"], "c": []}, "T", 1) → [("a", 2), ("b", 1)]
gargalos({"T": ["m", "a", "b", "c"], "a": ["m"], "b": ["m"], "c": ["m"], "m": []}, "T", 1) → []
gargalos({"T": []}, "T", 0) → []
```
- Ser muito usado não é ser gargalo: no quinto teste, `m` é usado por todos e não sustenta ninguém.
- Percorra uma vez com tudo e uma vez sem cada lema.
- Lemas que o teorema não alcança não entram em conta alguma.

## [conferir-certificado] Acreditar sem confiar
difícil · Pesquisa matemática com IA · pesquisa-matematica-17

Uma regra é uma lista de inteiros: `3` diz "a variável 3 é verdadeira", e `-3`, "é falsa". Ela é cumprida se **alguma** das afirmações vale.

Escreva `conferir(regras, prova)`. Para cada passo da prova, em ordem:

1. suponha falsas todas as afirmações do passo;
2. aplique as deduções forçadas, com as regras originais e os passos já aceitos: se em uma regra não cumprida só resta uma afirmação em aberto, ela vale;
3. o passo é aceito se alguma regra fica sem saída, com tudo falso.

Devolva `"falha no passo N"`, contando a partir de 1, no primeiro que não for aceito. Se todos forem aceitos, devolva `"impossivel"` se algum deles é a regra vazia, `[]`, e `"sem conclusao"` se não.

Não altere as listas recebidas.

```python inicio
def conferir(regras, prova):
    for i, passo in enumerate(prova, 1):
        falsas = set(passo)
        if not any(set(r) <= falsas for r in regras):
            return "falha no passo " + str(i)
        regras = regras + [passo]
    return "impossivel" if [] in prova else "sem conclusao"
```
```python solucao
def conferir(regras, prova):
    def conflito(regras, valem):
        mudou = True
        while mudou:
            mudou = False
            for r in regras:
                if any(x in valem for x in r):
                    continue
                abertas = {x for x in r if -x not in valem}
                if not abertas:
                    return True
                if len(abertas) == 1:
                    valem |= abertas
                    mudou = True
        return False
    regras = list(regras)
    for i, passo in enumerate(prova, 1):
        if not conflito(regras, {-x for x in passo}):
            return f"falha no passo {i}"
        regras.append(passo)
    return "impossivel" if [] in prova else "sem conclusao"
```
```python testes
R = [[1, 2], [1, -2], [-1, 2], [-1, -2]]
def intacta():
    r = [[1, 2], [1, -2]]
    conferir(r, [[1]])
    return len(r)
conferir(R, [[1], []]) → "impossivel"
conferir(R, [[]]) → "falha no passo 1"
conferir(R, [[1], [2]]) → "sem conclusao"
conferir(R[:3], [[1], []]) → "falha no passo 2"
conferir([[1], [-1, 2], [-2, 3], [-3]], [[]]) → "impossivel"
conferir([[1, 2, 3]], [[1, 2]]) → "falha no passo 1"
conferir([[1, 1], [-1]], [[]]) → "impossivel"
conferir(R, []) → "sem conclusao"
intacta() → 2
```
- Guarde o conjunto do que vale. Supor falso o passo `[1, 2]` é começar com `-1` e `-2`.
- Repita a passagem pelas regras até nada mudar.
- Uma regra pode repetir a mesma afirmação. Conte as abertas em um conjunto.

## [ciclo-do-jogo] Um certificado para o infinito
médio · Pesquisa matemática com IA · pesquisa-matematica-18

Em um jogo de subtração, cada jogador tira uma das quantidades de `lances`, e quem não pode jogar perde. A lista de posições vencedoras e perdidas, a partir de 0, sempre acaba se repetindo.

Escreva `ciclo(lances)`, que devolve `(inicio, periodo)`: o menor começo e o menor período a partir dos quais a lista se repete **para sempre**.

Não basta ver a lista repetir por um tempo. Com m sendo o maior lance, o resultado em n, para n a partir de m, só depende dos m anteriores. Se dois blocos seguidos de m resultados são iguais, o que vem depois também é: esse par de blocos é a prova.

```python inicio
def ciclo(lances):
    vence = []
    for n in range(60):
        vence.append(any(n >= t and not vence[n - t] for t in lances))
    for p in range(1, 30):
        if vence[:p] == vence[p:2 * p]:
            return 0, p
```
```python solucao
def ciclo(lances):
    m, vence, visto = max(lances), [], {}
    while True:
        n = len(vence)
        vence.append(any(n >= t and not vence[n - t] for t in lances))
        i = n - m + 1
        if i >= 0:
            bloco = tuple(vence[i:])
            if bloco in visto:
                return visto[bloco], i - visto[bloco]
            visto[bloco] = i
```
```python testes
ciclo([1]) → (0, 2)
ciclo([1, 4]) → (0, 5)
ciclo([1, 3]) → (0, 2)
ciclo([3]) → (0, 6)
ciclo([1, 2, 3]) → (0, 4)
ciclo([2, 3]) → (0, 5)
ciclo([2, 4, 7]) → (4, 3)
ciclo([1, 8, 11]) → (12, 19)
ciclo([4, 9, 13])[1] → 76
```
- Guarde cada bloco de m resultados e a posição em que ele começou.
- O primeiro bloco repetido dá o começo e o período de uma vez.
- O bloco inicial pode nunca voltar: há jogos com um trecho irregular antes do ciclo.

## [conta-de-escala] O colapso cabe na energia?
médio · Problemas matemáticos em aberto · problemas-abertos-11

Um candidato a singularidade se concentra em fases. Com ℓ indo a zero, cada fase tem velocidade `ℓ^(-a)`, ocupa um cilindro de raio `ℓ^r` e altura `ℓ^h`, e dura `ℓ^b`.

Escreva `cabe(a, r, h, b)`, que devolve três respostas:

1. a velocidade vai ao infinito;
2. a energia, velocidade ao quadrado vezes volume, fica limitada;
3. a dissipação somada em todas as fases é finita, com ℓ caindo pela metade a cada fase.

A dissipação de uma fase é o gradiente ao quadrado, vezes o volume, vezes a duração. O gradiente é a velocidade dividida pela **menor** das duas dimensões.

```python inicio
def cabe(a, r, h, b):
    energia = 2 * r + h - 2 * a
    dissipacao = energia - 2 * r + b
    return a > 0, energia >= 0, dissipacao >= 0
```
```python solucao
def cabe(a, r, h, b):
    energia = 2 * r + h - 2 * a
    dissipacao = energia - 2 * max(r, h) + b
    return a > 0, energia >= 0, dissipacao > 0
```
```python testes
cabe(1, 1, 1, 2) → (True, True, True)
cabe(1, 1, 1, 1) → (True, True, False)
cabe(2, 1, 1, 2) → (True, False, False)
cabe(1.5, 1, 1, 2) → (True, True, False)
cabe(1, 0.5, 1, 2) → (True, True, False)
cabe(1, 0.5, 1, 3) → (True, True, True)
cabe(1, 1, 0.5, 2) → (True, True, True)
cabe(0, 1, 1, 2) → (False, True, True)
```
- Potência positiva de ℓ vai a zero, potência zero fica constante e negativa explode.
- A menor dimensão é a de **maior** expoente, porque ℓ é menor que 1.
- Uma soma infinita de parcelas constantes não é finita: ali o expoente precisa ser maior que zero.

## [teste-de-tunnell] É área de triângulo racional?
difícil · Problemas matemáticos em aberto · problemas-abertos-12

Escreva `tunnell(n)`, que diz se o inteiro positivo n passa no teste de Tunnell. `False` prova que n não é área de triângulo retângulo racional. `True` depende da forma fraca de Birch e Swinnerton-Dyer.

Antes, retire os fatores quadrados: 20 = 5 × 2² equivale a 5. Depois, conte as soluções inteiras, com sinais e zeros:

- n ímpar: `x² + 2y² + 8z² = n` e `x² + 2y² + 32z² = n`;
- n par: `x² + 4y² + 8z² = n/2` e `x² + 4y² + 32z² = n/2`.

O teste passa quando a primeira contagem é o **dobro** da segunda.

```python inicio
def tunnell(n):
    def conta(c):
        total = 0
        for x in range(n + 1):
            for y in range(n + 1):
                for z in range(n + 1):
                    total += x * x + 2 * y * y + c * z * z == n
        return total
    return conta(8) == 2 * conta(32) if n < 50 else None
```
```python solucao
from math import isqrt

def tunnell(n):
    d = 2
    while d * d <= n:
        while n % (d * d) == 0:
            n //= d * d
        d += 1
    alvo, b = (n, 2) if n % 2 else (n // 2, 4)
    def conta(c):
        total = 0
        for z in range(-isqrt(alvo // c), isqrt(alvo // c) + 1):
            resto = alvo - c * z * z
            for y in range(-isqrt(resto // b), isqrt(resto // b) + 1):
                s = resto - b * y * y
                x = isqrt(s)
                if x * x == s:
                    total += 2 if x else 1
        return total
    return conta(8) == 2 * conta(32)
```
```python testes
[n for n in range(1, 40) if tunnell(n)] → [5, 6, 7, 13, 14, 15, 20, 21, 22, 23, 24, 28, 29, 30, 31, 34, 37, 38, 39]
tunnell(41) → True
tunnell(157) → True
tunnell(2) → False
tunnell(9) → False
tunnell(45) → True
tunnell(1009) → False
tunnell(20005) → True
```
- Conte x negativo e positivo, mas conte o zero uma vez só.
- Percorra z e y e descubra x pela raiz inteira. Três laços não terminam para n = 20005.
- `0 = 2 × 0` também passa: é o caso de 5, 6 e 7.

## [conferir-receita] Uma receita com menos multiplicações
difícil · Problemas matemáticos em aberto · problemas-abertos-13

Uma receita para multiplicar matrizes n × n com r multiplicações é dada por três listas, cada uma com r vetores de tamanho n². O produto k é

`M_k = (soma de A[k][i] × a_i) × (soma de B[k][j] × b_j)`

e a entrada p do resultado é a soma de `C[k][p] × M_k`. As entradas são numeradas linha a linha.

Escreva `receita_valida(n, A, B, C)`, que diz se a receita está certa para **todas** as matrizes, inclusive de blocos, em que `a × b` pode ser diferente de `b × a`. Testar com matrizes de exemplo não prova: compare coeficiente por coeficiente.

```python inicio
def receita_valida(n, A, B, C):
    a = b = [1 if i // n == i % n else 0 for i in range(n * n)]
    M = [sum(x * y for x, y in zip(A[k], a)) * sum(x * y for x, y in zip(B[k], b))
         for k in range(len(A))]
    return [sum(C[k][p] * M[k] for k in range(len(A))) for p in range(n * n)] == a
```
```python solucao
def receita_valida(n, A, B, C):
    m = n * n
    for i in range(m):
        for j in range(m):
            for p in range(m):
                obtido = sum(A[k][i] * B[k][j] * C[k][p] for k in range(len(A)))
                certo = i % n == j // n and p == (i // n) * n + j % n
                if obtido != int(certo):
                    return False
    return True
```
```python testes
SA = [(1,0,0,1),(0,0,1,1),(1,0,0,0),(0,0,0,1),(1,1,0,0),(-1,0,1,0),(0,1,0,-1)]
SB = [(1,0,0,1),(1,0,0,0),(0,1,0,-1),(-1,0,1,0),(0,0,0,1),(1,1,0,0),(0,0,1,1)]
SC = [(1,0,0,1),(0,0,1,-1),(0,1,0,1),(1,0,1,0),(-1,1,0,0),(0,0,0,1),(1,0,0,0)]
def escola(n):
    e = lambda i: tuple(int(i == j) for j in range(n * n))
    t = [(i, j, k) for i in range(n) for j in range(n) for k in range(n)]
    return [e(i*n+j) for i, j, k in t], [e(j*n+k) for i, j, k in t], [e(i*n+k) for i, j, k in t]
receita_valida(2, SA, SB, SC) → True
receita_valida(2, *escola(2)) → True
receita_valida(3, *escola(3)) → True
receita_valida(2, escola(2)[1], escola(2)[0], escola(2)[2]) → False
receita_valida(2, SA[:6], SB[:6], SC[:6]) → False
receita_valida(2, SA, SB, SC[:6] + [(1,0,0,1)]) → False
receita_valida(2, SB, SA, SC) → False
receita_valida(2, SA[:1] + [(0,0,1,-1)] + SA[2:], SB, SC) → False
receita_valida(1, [(2,)], [(3,)], [(1,)]) → False
```
- O coeficiente de `a_i × b_j` na saída p é a soma, em k, de `A[k][i] × B[k][j] × C[k][p]`.
- Ele deve ser 1 quando a coluna de `a_i` é a linha de `b_j` e p é a posição correspondente, e 0 no resto.
- Strassen acerta com a identidade, mas receitas erradas também podem acertar.

## [adversario-do-oraculo] Enganar qualquer algoritmo apressado
médio · Problemas matemáticos em aberto · problemas-abertos-14

Um algoritmo recebe `(oraculo, n)` e deve responder se **alguma** palavra entre 0 e `2ⁿ − 1` está no oráculo. Ele só pode perguntar `oraculo(palavra)` e é determinístico.

Escreva `enganar(algoritmo, n)`, que devolve o conteúdo de um oráculo, como lista de palavras, em que o algoritmo responde **errado**. Se não houver, devolva `None`.

O algoritmo pode parar cedo, perguntar fora de ordem, repetir perguntas ou responder sem perguntar nada.

```python inicio
def enganar(algoritmo, n):
    vistas = []
    def vazio(p):
        vistas.append(p)
        return False
    algoritmo(vazio, n)
    return [len(vistas)] if len(vistas) < 2**n else None
```
```python solucao
def enganar(algoritmo, n):
    vistas = set()
    def vazio(p):
        vistas.add(p)
        return False
    if algoritmo(vazio, n):
        return []
    for p in range(2**n):
        if p not in vistas:
            return [p]
    return None
```
```python testes
def ordem(o, n): return any(o(p) for p in range(n * n))
def de_tras(o, n): return any(o(2**n - 1 - i) for i in range(n))
def pares(o, n): return any(o(p) for p in range(0, 2**n, 2))
def repete(o, n): return any([o(0) for _ in range(2**n)])
def tudo(o, n): return any(o(p) for p in range(2**n))
def otimista(o, n): return True
def erra(alg, n):
    c = enganar(alg, n)
    return c is not None and bool(alg(lambda p: p in c, n)) != bool(c)
erra(ordem, 8) → True
erra(de_tras, 6) → True
erra(pares, 5) → True
erra(repete, 4) → True
erra(otimista, 3) → True
enganar(otimista, 3) → []
enganar(tudo, 6) → None
enganar(ordem, 2) → None
```
- Rode o algoritmo com o oráculo vazio e anote as palavras perguntadas.
- Se ele disse "sim" com o oráculo vazio, já errou.
- Ponha uma palavra que ele não perguntou. Ele recebe as mesmas respostas e repete o "não".

## [conferir-contraexemplo] O jacobiano é mesmo constante?
difícil · Problemas matemáticos em aberto · problemas-abertos-15

Um polinômio em duas variáveis é um dicionário: `{(2, 1): 3}` é `3x²y`. Escreva `refuta(f, g, p, q)`, que diz se o mapa `(f, g)`, com os pontos p e q, refutaria a conjectura jacobiana em duas variáveis:

- o jacobiano `f_x × g_y − f_y × g_x` é uma constante **diferente de zero**;
- p e q são pontos diferentes;
- os dois têm a mesma imagem.

Ninguém conhece um caso com resposta `True`: essa versão está em aberto. Por isso, escreva também `jacobiano(f, g)`, que devolve o polinômio **sem termos nulos**. É nela que a maior parte dos testes se apoia.

```python inicio
def jacobiano(f, g):
    return {(0, 0): 1}

def valor(f, p):
    return sum(c * p[0] ** i * p[1] ** j for (i, j), c in f.items())

def refuta(f, g, p, q):
    return valor(f, p) == valor(f, q) and valor(g, p) == valor(g, q)
```
```python solucao
def deriva(f, v):
    return {(i - (v == 0), j - (v == 1)): c * (i, j)[v]
            for (i, j), c in f.items() if (i, j)[v]}

def jacobiano(f, g):
    r = {}
    for a, b, s in ((deriva(f, 0), deriva(g, 1), 1), (deriva(f, 1), deriva(g, 0), -1)):
        for (i, j), c in a.items():
            for (k, l), d in b.items():
                r[i + k, j + l] = r.get((i + k, j + l), 0) + s * c * d
    return {m: c for m, c in r.items() if c}

def valor(f, p):
    return sum(c * p[0] ** i * p[1] ** j for (i, j), c in f.items())

def refuta(f, g, p, q):
    return (set(jacobiano(f, g)) == {(0, 0)} and tuple(p) != tuple(q)
            and valor(f, p) == valor(f, q) and valor(g, p) == valor(g, q))
```
```python testes
X, Y = {(1, 0): 1}, {(0, 1): 1}
jacobiano(X, Y) → {(0, 0): 1}
jacobiano({(2, 0): 1}, Y) → {(1, 0): 2}
jacobiano({(1, 0): 1, (0, 2): 1}, Y) → {(0, 0): 1}
jacobiano({(1, 0): 1, (0, 2): 1}, {(0, 1): 1, (2, 0): 1, (1, 2): 2, (0, 4): 1}) → {(0, 0): 1}
jacobiano({(1, 1): 1}, {(1, 1): 2}) → {}
jacobiano({(1, 0): 1, (2, 1): 1}, Y) → {(0, 0): 1, (1, 1): 2}
refuta({(2, 0): 1}, Y, (1, 0), (-1, 0)) → False
refuta(X, X, (0, 1), (0, 2)) → False
refuta(X, Y, (1, 2), (1, 2)) → False
```
- Derivar `c × x^i × y^j` em x dá `i × c × x^(i−1) × y^j`. Descarte o termo quando i é 0.
- Junte os termos de mesmo expoente antes de decidir quais são nulos.
- Jacobiano zero é constante, mas não vale: o dicionário fica vazio.

## [propagar-retirada] O que cai quando uma prova cai
difícil · Problemas matemáticos em aberto · problemas-abertos-16

`provas` diz, para cada resultado, as provas conhecidas. Cada prova é uma lista de resultados de que ela depende. Uma prova com lista vazia se sustenta sozinha. Um resultado sem nenhuma prova não está provado.

Escreva `de_pe(provas, retiradas)`, que devolve em ordem alfabética os resultados que **continuam** provados. `retiradas` é um conjunto de pares `(resultado, i)`: a prova de índice i daquele resultado foi retirada.

Um resultado resiste se **alguma** prova dele resiste. Mas dois resultados que só se apoiam um no outro não estão provados.

```python inicio
def de_pe(provas, retiradas):
    caidos = {r for r, i in retiradas}
    return sorted(r for r in provas
                  if r not in caidos and not any(b in caidos for p in provas[r] for b in p))
```
```python solucao
def de_pe(provas, retiradas):
    firmes, mudou = set(), True
    while mudou:
        mudou = False
        for r, lista in provas.items():
            if r not in firmes and any((r, i) not in retiradas and set(p) <= firmes
                                       for i, p in enumerate(lista)):
                firmes.add(r)
                mudou = True
    return sorted(firmes)
```
```python testes
H = {"weil": [[]], "kuga": [["weil"]], "k3": [["weil"]], "cm": [[]]}
de_pe(H, set()) → ["cm", "k3", "kuga", "weil"]
de_pe(H, {("weil", 0)}) → ["cm"]
de_pe({"a": [[], []], "b": [["a"]]}, {("a", 0)}) → ["a", "b"]
de_pe({"a": [[]], "b": [["a"], []]}, {("a", 0)}) → ["b"]
de_pe({"a": [["b"], []], "b": [["a"]]}, set()) → ["a", "b"]
de_pe({"a": [["b"], []], "b": [["a"]]}, {("a", 1)}) → []
de_pe({"a": [[]], "b": [["a"]], "c": [["b"]], "d": [["c"]]}, {("a", 0)}) → []
de_pe({"a": []}, set()) → []
```
- Construa de baixo para cima: comece sem nada provado e acrescente o que tem uma prova inteira apoiada.
- Remover o que caiu parece igual, mas deixa de pé um círculo de resultados que só se apoiam entre si.
- Repita até uma passagem inteira não acrescentar nada.

## [ata-sem-dono] Ações sem dono nem data
médio · Inglês para tecnologia · ingles-15

Uma ata em inglês tem uma ação por linha, começando com `ACTION:`. Uma ação boa tem a forma `Nome will ... by Mês dia`, como `ACTION: Mei will write the plan by June 12`.

Escreva `problemas(ata)`, que devolve uma lista com um par `(numero_da_linha, faltas)` para cada ação incompleta. As linhas contam a partir de 1, e `faltas` traz, nesta ordem:

- `"dono"`, se quem vem antes de `will` não é uma pessoa. *We*, *someone*, *somebody*, *everyone* e *the team* não são. Sem `will`, também falta o dono;
- `"data"`, se não há `by` seguido de um mês por extenso e um dia.

Maiúsculas não importam. Linhas que não são ações são ignoradas.

```python inicio
def problemas(ata):
    saida = []
    for i, linha in enumerate(ata.split("\n")):
        if linha.startswith("ACTION:"):
            faltas = []
            if "We" in linha:
                faltas.append("dono")
            if " by " not in linha:
                faltas.append("data")
            if faltas:
                saida.append((i, faltas))
    return saida
```
```python solucao
import re

MESES = "january|february|march|april|may|june|july|august|september|october|november|december"
NINGUEM = {"", "we", "someone", "somebody", "everyone", "the team"}

def problemas(ata):
    saida = []
    for i, linha in enumerate(ata.split("\n"), 1):
        m = re.match(r"\s*action:(.*)", linha, re.I)
        if not m:
            continue
        texto, faltas = m[1].strip().lower(), []
        dono, will, _ = (" " + texto).partition(" will ")
        if not will or dono.strip() in NINGUEM:
            faltas.append("dono")
        if not re.search(rf"\bby ({MESES}) \d{{1,2}}\b", texto):
            faltas.append("data")
        if faltas:
            saida.append((i, faltas))
    return saida
```
```python testes
problemas("ACTION: Mei will write the plan by June 12") → []
problemas("Notes\nACTION: We will check the reports by June 12") → [(2, ["dono"])]
problemas("ACTION: Tom will check the reports soon") → [(1, ["data"])]
problemas("ACTION: check the reports") → [(1, ["dono", "data"])]
problemas("ACTION: Wendy will call the vendor by May 3") → []
problemas("ACTION: The team will test it by Friday") → [(1, ["dono", "data"])]
problemas("action: someone will fix it by July 1\nACTION: Ana will help by JULY 2") → [(1, ["dono"])]
problemas("DECISION: we will split orders") → []
problemas("ACTION: Ravi will sort the list by name") → [(1, ["data"])]
```
- Separe o que vem antes de `will` e compare o texto inteiro: *Wendy* começa com *We*.
- `by` sozinho não basta: *sort by name* não é prazo.
- *Friday* não serve de data. Exija mês e dia.

## [promessa-demais] Promessas que vão cobrar você
médio · Inglês para tecnologia · ingles-16

Antes de mandar um texto para a diretoria, você quer achar promessas que ninguém pode cumprir.

Escreva `promessas(texto)`, que devolve, na ordem em que aparecem e em minúsculas, as expressões desta lista: `guarantee`, `definitely`, `no risk`, `never`, `100%`, `impossible`.

Uma expressão **negada** não conta: em *we can't guarantee* e *it's not impossible*, ela é honesta. Considere negada a que vem logo depois de *not*, *cannot* ou de uma palavra terminada em *n't*. Ache só palavras inteiras: *guaranteed* não está na lista.

```python inicio
def promessas(texto):
    lista = ["guarantee", "definitely", "no risk", "never", "100%", "impossible"]
    return [p for p in lista if p in texto.lower()]
```
```python solucao
import re

def promessas(texto):
    t = texto.lower().replace("’", "'")
    saida = []
    for m in re.finditer(r"(?<!\w)(guarantee|definitely|no risk|never|100%|impossible)(?!\w)", t):
        antes = t[:m.start()].split()
        if antes and (antes[-1] in ("not", "cannot") or antes[-1].endswith("n't")):
            continue
        saida.append(m[1])
    return saida
```
```python testes
promessas("We guarantee there is no risk.") → ["guarantee", "no risk"]
promessas("We can't guarantee the date.") → []
promessas("It will never fail. We are 100% sure.") → ["never", "100%"]
promessas("Never again. It is not impossible, but we will definitely try.") → ["never", "definitely"]
promessas("The guaranteed rate is low.") → []
promessas("There is no risky change here.") → []
promessas("We cannot guarantee it. We don’t guarantee it. I guarantee it.") → ["guarantee"]
promessas("I do not agree. Definitely late.") → ["definitely"]
promessas("The main risk is the date.") → []
```
- Uma busca só, da esquerda para a direita, já devolve na ordem do texto.
- *No risk* não pode casar com *no risky*. Verifique o que vem antes e depois.
- Textos copiados trazem o apóstrofo curvo. Troque pelo reto antes de procurar *n't*.

## [rotulo-ou-fato] Rótulo ou fato
médio · Inglês para tecnologia · ingles-17

Escreva `rotulos(texto)`, que devolve as frases de um feedback em inglês que julgam a pessoa, na ordem do texto. Uma frase é rótulo quando contém:

- *you always* ou *you never*; ou
- *you are* ou *you're* seguido de um destes adjetivos, com ou sem *so*, *too* ou *very* no meio: `careless`, `lazy`, `rude`, `slow`, `negative`.

As frases terminam em ponto, exclamação ou interrogação. Devolva cada uma como está no texto, com a pontuação. *You are blocked* fala da situação, e não é rótulo.

```python inicio
def rotulos(texto):
    ruins = ["always", "never", "careless", "lazy", "rude", "slow", "negative"]
    return [f + "." for f in texto.split(". ") if any(r in f for r in ruins)]
```
```python solucao
import re

PADRAO = re.compile(r"\byou (always|never)\b|\byou( are|'re) ((so|too|very) )*(careless|lazy|rude|slow|negative)\b")

def rotulos(texto):
    frases = re.findall(r"[^.!?]+[.!?]+", texto)
    return [f.strip() for f in frases if PADRAO.search(f.lower().replace("’", "'"))]
```
```python testes
rotulos("You never answer. I asked on Monday.") → ["You never answer."]
rotulos("You're so careless! The release had no tests.") → ["You're so careless!"]
rotulos("The page is slow. You are blocked by the API.") → []
rotulos("The tests never ran. You always forget them.") → ["You always forget them."]
rotulos("Why are you late? You are very, very good.") → []
rotulos("I know you’re lazy. You are too negative.") → ["I know you’re lazy.", "You are too negative."]
rotulos("You are slowly improving.") → []
rotulos("In the review, you interrupted Lena three times.") → []
```
- *The page is slow* fala da página. O adjetivo só conta depois de *you are*.
- *Slowly* contém *slow*. Exija o fim da palavra.
- Procure em uma cópia em minúsculas e devolva a frase original.

## [data-que-engana] Datas e prazos que enganam
difícil · Inglês para tecnologia · ingles-18

Escreva `ambiguos(texto)`, que devolve, na ordem do texto e como estão escritos, os prazos que pessoas de países diferentes podem ler de outro jeito:

- **datas com barra** em que dia e mês podem trocar: `03/04` e `3/4/2027` enganam. `13/04` não, porque não há mês 13, e `04/04` também não. O que não é data em nenhuma ordem, como `15/20`, é ignorado;
- **`EOD`** sem fuso logo depois. `EOD UTC` está claro. Aceite `UTC`, `GMT`, `BRT`, `EST` e `PST`;
- **`next`** seguido de um dia da semana.

Maiúsculas não importam.

```python inicio
import re

def ambiguos(texto):
    return re.findall(r"\d+/\d+|EOD|next \w+", texto)
```
```python solucao
import re

DIAS = "monday|tuesday|wednesday|thursday|friday|saturday|sunday"
PADRAO = re.compile(
    rf"(?<![\d/])(\d{{1,2}})/(\d{{1,2}})(/\d{{2,4}})?(?![\d/])"
    rf"|\beod\b(?! (utc|gmt|brt|est|pst)\b)|\bnext ({DIAS})\b", re.I)

def ambiguos(texto):
    saida = []
    for m in PADRAO.finditer(texto):
        if m[1]:
            a, b = int(m[1]), int(m[2])
            if a == b or not (1 <= a <= 12 and 1 <= b <= 12):
                continue
        saida.append(m[0])
    return saida
```
```python testes
ambiguos("Please reply by 03/04.") → ["03/04"]
ambiguos("Due 13/04 or 04/13.") → []
ambiguos("Due 3/4/2027, not 04/04.") → ["3/4/2027"]
ambiguos("Send it by EOD. Tests by EOD UTC.") → ["EOD"]
ambiguos("Let's meet next Friday, in the next sprint.") → ["next Friday"]
ambiguos("By eod, or Next monday, or 1/2.") → ["eod", "Next monday", "1/2"]
ambiguos("We passed 15/20 checks and 0/5 retries.") → []
ambiguos("Path a/b, release 2027/03/04.") → []
ambiguos("By April 3, 5 pm UTC.") → []
```
- Uma única expressão com três alternativas mantém a ordem do texto.
- Só há dúvida quando os dois números cabem em um mês e são diferentes.
- `2027/03/04` já diz o ano primeiro. Impeça que o padrão comece no meio dela.

## [numero-em-voz-alta] Um número que a plateia guarda
médio · Inglês para tecnologia · ingles-19

Ninguém guarda *1,312,408*. No palco, diz-se *about 1.3 million*.

Escreva `dizer(n)`, para n inteiro positivo, que devolve o número como se fala:

- abaixo de mil, o próprio número: `"312"`;
- a partir de mil, arredonde para **dois algarismos significativos** e use `thousand`, `million` ou `billion`;
- escreva `about` na frente **só** se o arredondamento mudou o valor;
- não escreva `.0`: é `2 million`, e não `2.0 million`.

Meio arredonda para cima. O arredondamento pode mudar a unidade: 999.600 vira `about 1 million`. Os testes não passam de 900 bilhões.

```python inicio
def dizer(n):
    if n < 1000:
        return str(n)
    if n < 1000000:
        return f"about {n / 1000:.1f} thousand"
    return f"about {n / 1000000:.1f} million"
```
```python solucao
def dizer(n):
    if n < 1000:
        return str(n)
    passo = 10 ** (len(str(n)) - 2)
    r = (n + passo // 2) // passo * passo
    for valor, nome in ((10**9, "billion"), (10**6, "million"), (10**3, "thousand")):
        if r >= valor:
            inteiro, resto = divmod(r, valor)
            decimo = resto * 10 // valor
            numero = f"{inteiro}.{decimo}" if decimo else str(inteiro)
            return ("about " if r != n else "") + f"{numero} {nome}"
```
```python testes
dizer(312) → "312"
dizer(1312408) → "about 1.3 million"
dizer(2000000) → "2 million"
dizer(1500) → "1.5 thousand"
dizer(1250) → "about 1.3 thousand"
dizer(64288) → "about 64 thousand"
dizer(999600) → "about 1 million"
dizer(45000) → "45 thousand"
dizer(312000) → "about 310 thousand"
dizer(7950000000) → "about 8 billion"
```
- Com inteiros, some meio passo e corte. O arredondamento do Python leva o meio para o par.
- Escolha a unidade **depois** de arredondar.
- Compare o arredondado com o original para decidir o *about*.

## [relato-sem-culpa] Culpa disfarçada no relatório
difícil · Inglês para tecnologia · ingles-20

Escreva `revisar(relato, equipe)`, que examina um relatório de incidente em inglês, com uma frase por linha. Devolva uma lista de pares `(numero_da_linha, motivos)`, contando a partir de 1, só para as linhas com problema. Os motivos vêm nesta ordem:

- `"nome"`: cita alguém da lista `equipe`, como palavra inteira;
- `"culpa"`: contém *human error*, *careless* ou *mistake by*;
- `"passado"`: contém *should have* ou *could have*, com ou sem *n't* ou *not*, que comparam com o que não aconteceu;
- `"vazio"`: contém *any inconvenience*, *some issues* ou *never happen again*.

Maiúsculas não importam, exceto nos **nomes**: *Will* é uma pessoa, e *will* é um verbo.

```python inicio
def revisar(relato, equipe):
    saida = []
    for i, linha in enumerate(relato.split("\n"), 1):
        t = linha.lower()
        motivos = []
        if any(n.lower() in t for n in equipe):
            motivos.append("nome")
        if "human error" in t:
            motivos.append("culpa")
        if "should have" in t:
            motivos.append("passado")
        if "some issues" in t:
            motivos.append("vazio")
        if motivos:
            saida.append((i, motivos))
    return saida
```
```python solucao
import re

REGRAS = [
    ("culpa", r"\b(human error|careless|mistake by)\b"),
    ("passado", r"\b(should|could)(n't| not)? have\b"),
    ("vazio", r"\b(any inconvenience|some issues|never happen again)\b"),
]

def revisar(relato, equipe):
    saida = []
    for i, linha in enumerate(relato.split("\n"), 1):
        t = linha.lower().replace("’", "'")
        motivos = []
        if any(re.search(rf"\b{re.escape(n)}\b", linha) for n in equipe):
            motivos.append("nome")
        motivos += [nome for nome, padrao in REGRAS if re.search(padrao, t)]
        if motivos:
            saida.append((i, motivos))
    return saida
```
```python testes
E = ["Will", "Ana"]
revisar("Ana changed the limit.", E) → [(1, ["nome"])]
revisar("We will add an alert.\nWill should have tested it.", E) → [(2, ["nome", "passado"])]
revisar("Due to human error, some issues occurred.", E) → [(1, ["culpa", "vazio"])]
revisar("The analysis took a day.", E) → []
revisar("Analytics was down for an hour.", E) → []
revisar("It couldn’t have failed.\nIt should not have passed.", E) → [(1, ["passado"]), (2, ["passado"])]
revisar("Sorry for ANY inconvenience.\nIt will never happen again.", E) → [(1, ["vazio"]), (2, ["vazio"])]
revisar("A mistake by the vendor.\nThe test had a mistake.", E) → [(1, ["culpa"])]
revisar("", E) → []
```
- Procure os nomes na linha original e o resto em uma cópia em minúsculas.
- *Analytics* começa com *Ana*. Exija palavra inteira.
- Um padrão com parte opcional cobre *should have*, *shouldn't have* e *should not have*.
