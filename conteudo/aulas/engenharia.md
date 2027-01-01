# Engenharia de software

## Programar é uma coisa, manter é outra

Engenharia de software é programação somada a **tempo**, **pessoas** e **trocas**. Um script que roda uma vez só precisa funcionar hoje. Um sistema que vive dez anos precisa aceitar mudanças feitas por gente que nunca falou com você.

### A pergunta do tempo de vida

Antes de escolher uma técnica, pergunte: *por quanto tempo este código vai existir?*

| Tempo de vida | O que vale a pena |
|---|---|
| Horas | Fazer funcionar e apagar |
| Meses | Testes nos caminhos principais, dependências fixadas |
| Anos | Atualização contínua, contratos claros, documentação de decisões |

Aplicar o rigor da última linha à primeira desperdiça dinheiro. O contrário cria legado.

### Todo comportamento visível vira contrato

Com usuários suficientes, alguém depende de cada detalhe observável do sistema, prometido ou não: a ordem de uma lista, o texto de um erro, a lentidão de uma chamada. A observação é conhecida como **lei de Hyrum**. Consequências:

- Exponha pouco. O que não aparece pode mudar.
- Embaralhe de propósito o que você não garante, como a ordem de um conjunto.
- Troque o texto de um erro com o mesmo cuidado de um campo.

### Git como ferramenta de raciocínio

Um commit guarda uma **fotografia** do projeto e aponta para o anterior. Branch é só um nome móvel que aponta para um commit. Com isso em mente, os comandos fazem sentido:

| Quero | Comando |
|---|---|
| Ver o que vai entrar no commit | `git diff --staged` |
| Separar mudanças misturadas | `git add -p` |
| Desfazer algo já publicado | `git revert <commit>` |
| Achar um commit "perdido" | `git reflog` |
| Descobrir qual commit quebrou | `git bisect start`, depois `bad` e `good` |

O `bisect` faz busca binária: em 1.000 commits, cerca de **10** testes bastam. Só funciona bem se cada commit compila e faz uma coisa.

### O terminal que rende

```bash
# as 5 rotas com mais erros 500 em um log cujo 7º campo é a rota e o 9º é o status
awk '$9 == 500 {print $7}' acesso.log | sort | uniq -c | sort -rn | head -5
```

Cada programa faz uma tarefa e passa texto ao próximo. Em scripts, comece com `set -euo pipefail`: ele para no primeiro erro, em variável não definida e em falha no meio de um cano. Coloque variáveis entre aspas, porque nomes de arquivo têm espaços.

### Revisão de código

A revisão serve para espalhar conhecimento e manter o código compreensível; achar defeitos vem depois. O que funciona:

1. **Mudanças pequenas.** Acima de algumas centenas de linhas, a atenção cai e a aprovação vira formalidade.
2. **Descrição com o porquê.** O código já mostra o quê.
3. **Resposta em até um dia útil.** Revisão lenta incentiva mudanças enormes.
4. **Separe gosto de defeito.** Marque preferências como opcionais. Estilo é trabalho do formatador automático.

A pergunta para aprovar não é "está perfeito?", e sim "o código fica **melhor** do que estava?".

### Pratique

Uma função interna devolve clientes em ordem de cadastro, por acaso. Você vai trocar o banco, e a ordem vai mudar. A documentação nunca prometeu ordem. O que faz?

<details><summary>Resposta comentada</summary>

A documentação protege você na discussão, não na produção. Procure os usos e veja quem depende da ordem. Se forem poucos, corrija-os para ordenar de forma explícita e depois troque o banco. Se forem muitos ou desconhecidos, mantenha a ordem com um `ORDER BY` na nova versão e avise a retirada com prazo. Em ambiente de teste, embaralhe a resposta: quem depende da ordem aparece logo, e o problema não volta.

</details>

### Cartões

**P:** O que diz a lei de Hyrum?
**R:** Com usuários suficientes, alguém dependerá de todo comportamento observável, prometido ou não.

**P:** Quantos testes o git bisect precisa para achar o defeito em 1.000 commits?
**R:** Cerca de 10, porque faz busca binária.

**P:** Qual a pergunta certa para aprovar uma revisão?
**R:** Se o código fica melhor do que estava, e não se está perfeito.

## Testes que dão coragem

O valor de um teste não está em provar que o código funciona hoje. Está em permitir que você **mude** amanhã sem medo.

### O que torna um teste bom

- **Falha quando o comportamento quebra**, e só nesse caso.
- **Não muda quando você refatora.** Se renomear um método privado quebra dez testes, eles testam a implementação.
- **Diz o que houve** sem depurador.

```python trecho
# Frágil: repete a implementação
def test_desconto_chama_repositorio():
    repo = Mock()
    Servico(repo).aplicar_desconto(1)
    repo.buscar.assert_called_once_with(1)

# Útil: descreve a regra
def test_pedido_acima_de_500_ganha_dez_por_cento():
    pedido = Pedido(itens=[Item(preco=600)])
    assert pedido.total() == 540
```

### Tamanhos

| Tipo | Alcance | Quantidade |
|---|---|---|
| Pequeno | Uma regra, sem rede nem disco | A maioria |
| Médio | Seu código com banco de verdade em contêiner | Uma parte |
| Grande | O sistema inteiro | Poucos, nos fluxos que pagam a conta |

A proporção varia. Um serviço que só monta consultas SQL ganha mais com testes médios, porque o risco está no banco.

### Substitutos

Prefira o objeto **real**. Se for lento ou perigoso, use um **falso**: implementação simples e funcional, como um repositório em memória. Deixe *mocks*, que verificam chamadas, para efeitos que não têm outro sinal, como "um e-mail foi enviado". Excesso de mocks produz testes verdes e sistema quebrado.

### Testes por propriedade

Em vez de exemplos, descreva uma verdade geral e deixe a máquina procurar o contraexemplo:

```python
import random

def codificar(s):
    saida, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        saida.append((s[i], j - i))
        i = j
    return saida

def decodificar(pares):
    return "".join(c * n for c, n in pares)

for semente in range(1000):
    r = random.Random(semente)
    texto = "".join(r.choice("ab") for _ in range(r.randint(0, 20)))
    assert decodificar(codificar(texto)) == texto, semente
```

```python saida
print("1000 textos sorteados voltaram iguais")
print(codificar("aaabba"), "->", decodificar(codificar("aaabba")))
```

Propriedades comuns: ida e volta, resultado igual ao de uma versão lenta e óbvia, repetir não altera, a soma se conserva.

### Testes instáveis

Um teste que falha às vezes ensina o time a **ignorar falhas**. Com 1.000 testes que falham sozinhos uma vez em 10.000 execuções, quase 10% das rodadas dão vermelho sem motivo. Causas comuns: relógio real, ordem entre testes, `sleep` no lugar de esperar uma condição, dado compartilhado. Isole o teste no mesmo dia, com dono e prazo.

### Cobertura

Mostra o que **não** foi testado. Não mostra o que foi bem testado: um teste sem verificação cobre linhas. Para medir a qualidade, introduza defeitos de propósito e veja se algum teste percebe. Isso se chama **teste de mutação**.

### Pratique

Você herdou uma função de cálculo de frete com 400 linhas, sem testes, e precisa mudar uma regra. Por onde começa?

<details><summary>Resposta comentada</summary>

Por **testes de caracterização**: registre o que ela faz hoje, certo ou errado. Colete algumas centenas de entradas reais sem dados pessoais, rode, salve as saídas e transforme em teste. Depois extraia só a parte que vai mudar, com a rede de segurança verde a cada passo. Por fim, mude a regra e veja falhar **apenas** os casos esperados. Se encontrar um defeito antigo no caminho, não corrija junto: alguém pode depender dele. Registre e trate em outra mudança.

</details>

### Cartões

**P:** Que sinal mostra que um teste está preso à implementação?
**R:** Ele quebra em uma refatoração que não mudou o comportamento.

**P:** O que é teste de caracterização?
**R:** Um teste que registra o comportamento atual de código legado, para permitir mudanças seguras.

**P:** O que a cobertura de testes mostra de confiável?
**R:** O que não foi testado. Cobertura alta não garante boas verificações.

## Design de código e refatoração

### O inimigo é a complexidade

Código é complexo quando uma mudança simples exige tocar em muitos lugares, saber muitas coisas ou adivinhar o que pode quebrar. Duas forças ajudam:

- **Coesão**: o que muda junto fica junto.
- **Baixo acoplamento**: o que muda separado não se conhece.

### Módulos profundos

Um bom módulo esconde muito atrás de pouco. `arquivo.ler()` esconde blocos, cache e permissões. Já uma classe que só repassa chamadas acrescenta interface sem esconder nada. Pergunta útil: *o que quem usa deixa de precisar saber?*

### Padrões que resolvem problemas reais

| Problema | Padrão | Forma simples hoje |
|---|---|---|
| Vários algoritmos para a mesma tarefa | Estratégia | Passar uma função |
| Biblioteca externa com interface ruim | Adaptador | Uma classe sua na borda |
| Avisar interessados sem conhecê-los | Observador | Evento |
| Acrescentar comportamento sem alterar | Decorador | Função que envolve função |
| Montagem complexa de objetos | Fábrica | Uma função com nome claro |
| Regras diferentes por situação | Estado | Tabela de transições |

O padrão é um nome para uma conversa, não uma meta. Se você ainda não tem o problema, não precisa da solução.

### Duplicação e abstração errada

Código igual por **acaso** não é duplicação. Duas validações idênticas para cliente e fornecedor vão divergir quando a regra de um deles mudar. Unir cedo cria uma função cheia de parâmetros booleanos. Regra prática: na terceira repetição, e somente se as três mudam pelo **mesmo motivo**.

### Refatorar é mudar a forma sem mudar o comportamento

Passos pequenos, com testes verdes entre eles. As transformações mais usadas:

1. **Extrair função**, quando um comentário explica um bloco. O comentário vira o nome.
2. **Trocar condicional aninhado por saídas antecipadas.**
3. **Criar um objeto** para parâmetros que sempre andam juntos.
4. **Mover função** para perto dos dados que ela usa.
5. **Separar consulta de alteração**: quem responde não modifica.

```python
# Antes
def frete(p):
    if p is not None:
        if p.itens:
            if p.total > 200:
                return 0
            else:
                return 20
        else:
            raise ValueError("vazio")
    else:
        raise ValueError("sem pedido")

# Depois
def frete(pedido):
    if pedido is None:
        raise ValueError("sem pedido")
    if not pedido.itens:
        raise ValueError("vazio")
    return 0 if pedido.total > 200 else 20
```

```python saida
from types import SimpleNamespace as Pedido

for pedido in (Pedido(itens=["livro"], total=250), Pedido(itens=["livro"], total=80), Pedido(itens=[], total=0), None):
    try:
        print(pedido, "-> frete", frete(pedido))
    except ValueError as e:
        print(pedido, "-> erro:", e)
```

Refatoração e mudança de regra vão em **commits separados**. Misturadas, ninguém consegue revisar.

### Torne o errado impossível

O melhor tratamento de erro é não haver erro. Em vez de um pedido com `pago: bool` e `data_pagamento` opcional, que permite "pago sem data", use dois tipos: `PedidoAberto` e `PedidoPago(data)`. O estado inválido deixa de existir.

### Pratique

Uma função `enviar(msg, urgente, por_email, por_sms, silencioso)` tem quatro booleanos. Quantas combinações ela aceita, e como você a redesenha?

<details><summary>Resposta comentada</summary>

São **16** combinações, e várias não fazem sentido: silencioso e urgente, ou nenhum canal. Liste primeiro as que aparecem no código; em geral são três ou quatro. Crie funções com nomes para elas, como `alertar(msg)` e `notificar(msg, canais)`, em que `canais` é uma lista não vazia. Migre os usos um a um e apague a antiga. O ganho não é estético: quem lê `enviar(m, True, False, True, False)` não sabe o que acontece.

</details>

### Cartões

**P:** O que é um módulo profundo?
**R:** O que esconde muita complexidade atrás de uma interface pequena.

**P:** Quando código igual não é duplicação?
**R:** Quando as cópias mudam por motivos diferentes. A igualdade é coincidência.

**P:** Por que separar refatoração de mudança de regra?
**R:** Misturadas, fica impossível conferir se o comportamento mudou só onde devia.

## Algoritmos para o dia a dia

Você raramente vai escrever uma árvore balanceada. Vai, sim, escolher a estrutura errada e derrubar um serviço quando os dados crescerem.

### Crescimento

Com um milhão de itens, a cerca de 100 milhões de passos simples por segundo:

| Custo | Passos | Tempo |
|---|---|---|
| log n | 20 | Instantâneo |
| n | 10⁶ | 10 ms |
| n log n | 2 × 10⁷ | 0,2 s |
| n² | 10¹² | Quase 3 horas |

A tabela de ordem de grandeza evita a maioria dos desastres. O caso clássico é `if x in lista` dentro de um laço: parece uma linha, é n².

### Escolher a estrutura

| Preciso | Use | Custo |
|---|---|---|
| Saber se existe, buscar por chave | Tabela de espalhamento | Constante, em média |
| Percorrer em ordem, buscar por faixa | Árvore ou vetor ordenado | log n |
| Sempre o menor | Heap | log n para inserir e retirar |
| Primeiro a entrar, primeiro a sair | Fila (`deque`) | Constante |
| Relações entre coisas | Grafo em listas de vizinhos | Depende da busca |

### Cinco técnicas que cobrem muito

1. **Espalhamento**: guarde o que já viu para não procurar de novo.
2. **Dois ponteiros e janela deslizante**: percorra uma sequência uma vez, com início e fim que só avançam.
3. **Busca binária**, inclusive na **resposta**: "qual a menor capacidade que atende?" funciona sempre que, se x serve, x + 1 também serve.
4. **Busca em grafo**: em largura para o menor número de passos; em profundidade para ciclos e ordem de dependências.
5. **Programação dinâmica**: se subproblemas se repetem, guarde as respostas.

```python
def menor_capacidade(pesos, dias):
    """Menor carga diária que transporta tudo, em ordem, em até `dias`."""
    def cabe(cap):
        usados, carga = 1, 0
        for p in pesos:
            if carga + p > cap:
                usados, carga = usados + 1, 0
            carga += p
        return usados <= dias

    baixo, alto = max(pesos), sum(pesos)
    while baixo < alto:
        meio = (baixo + alto) // 2
        if cabe(meio):
            alto = meio
        else:
            baixo = meio + 1
    return baixo

assert menor_capacidade([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5) == 15
```

```python saida
pesos = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
for dias in (1, 2, 5, 10):
    print(dias, "dias -> capacidade", menor_capacidade(pesos, dias))
```

### Método para resolver

1. Refaça o enunciado com um exemplo pequeno, à mão.
2. Escreva a solução óbvia e seu custo. Ela também serve para testar a boa.
3. Pergunte: *que trabalho estou repetindo?* A resposta costuma apontar a técnica.
4. Escreva a **invariante** do laço em uma frase.
5. Teste vazio, um elemento, repetidos e extremos.

Prefira refazer o mesmo problema depois de três dias a resolver três novos no mesmo dia.

### Pratique

Resolva sem consultar: dada uma lista de inteiros e um alvo, devolva os índices de dois números que somem o alvo, percorrendo a lista **uma vez**. Depois: a maior sequência de um texto sem caracteres repetidos.

<details><summary>Resposta comentada</summary>

```python
def dois_que_somam(nums, alvo):
    vistos = {}
    for i, n in enumerate(nums):
        if alvo - n in vistos:
            return vistos[alvo - n], i
        vistos[n] = i

def maior_sem_repetir(s):
    ultimo, inicio, melhor = {}, 0, 0
    for i, c in enumerate(s):
        if ultimo.get(c, -1) >= inicio:
            inicio = ultimo[c] + 1
        ultimo[c] = i
        melhor = max(melhor, i - inicio + 1)
    return melhor
```

```python saida
print("posições que somam 9:", dois_que_somam([2, 7, 11, 15], 9))
print("maior trecho sem repetir em 'abcabcbb':", maior_sem_repetir("abcabcbb"))
```

No primeiro, a consulta vem **antes** de guardar, para não usar o mesmo número duas vezes. No segundo, a invariante é "o trecho de `inicio` a `i` não tem repetidos". O início nunca volta: por isso é linear, mesmo parecendo ter dois laços.

</details>

### Cartões

**P:** Quando dá para fazer busca binária na resposta?
**R:** Quando a condição é monótona: se um valor serve, todos os maiores também servem.

**P:** Que busca encontra o menor número de passos em um grafo sem pesos?
**R:** A busca em largura.

**P:** Qual o custo de testar `x in lista` dentro de um laço sobre n itens?
**R:** Quadrático. Um conjunto reduz para linear, em média.

## Bancos de dados e índices

### O índice é uma lista ordenada

A maioria dos índices é uma **árvore B**: chaves em ordem, em blocos, com três ou quatro níveis mesmo para centenas de milhões de linhas. Quase tudo sobre índices decorre de uma imagem: uma **lista telefônica** ordenada por sobrenome e depois por nome.

- Achar todos os "Silva": rápido.
- Achar "Silva, Ana": rápido.
- Achar todas as "Ana": é preciso ler a lista inteira.

### Ordem das colunas

Para `WHERE cliente_id = 7 AND criado_em >= '2026-01-01'`, o índice `(cliente_id, criado_em)` vai direto ao trecho. O inverso, `(criado_em, cliente_id)`, percorre todos os clientes do período. Regra: **igualdade primeiro, faixa depois**.

Se a consulta também ordena, a ordem pode vir pronta:

```sql
CREATE INDEX pedidos_cliente_data ON pedidos (cliente_id, criado_em DESC);

SELECT id, total FROM pedidos
WHERE cliente_id = 7
ORDER BY criado_em DESC
LIMIT 20;            -- lê cerca de 20 entradas, não importa quantos pedidos haja
```

```sql saida
-- O cliente 7 ainda não tem pedidos. Cria 5 mil, de vários clientes, e olha o plano:
INSERT INTO pedidos (id, cliente_id, total, criado_em)
SELECT n, n % 100, n % 300, now() - n * interval '1 hour' FROM generate_series(100, 5099) AS n;
ANALYZE pedidos;
SELECT id, total FROM pedidos WHERE cliente_id = 7 ORDER BY criado_em DESC LIMIT 5;
EXPLAIN SELECT id, total FROM pedidos WHERE cliente_id = 7 ORDER BY criado_em DESC LIMIT 20;
```

### O que impede o uso do índice

| Escrita | Motivo | Correção |
|---|---|---|
| `WHERE lower(email) = 'a@b.c'` | O índice guarda `email`, não `lower(email)` | Índice sobre a expressão |
| `WHERE nome LIKE '%silva'` | Não há começo para procurar | Busca textual ou por trigramas |
| `WHERE date(criado_em) = '2026-03-01'` | Função na coluna | Faixa: `>= '2026-03-01' AND < '2026-03-02'` |
| Coluna com poucos valores | Ler a tabela é mais barato | Índice parcial, se o valor buscado for raro |

### Ler um plano de execução

```sql trecho
EXPLAIN (ANALYZE, BUFFERS) SELECT ...;
```

Procure, nesta ordem: linhas **estimadas** muito diferentes das reais, o que indica estatística ruim; leitura completa de tabela grande para devolver pouco; laço aninhado repetido milhares de vezes; ordenação que foi para o disco. `ANALYZE` **executa** a consulta: cuidado com alterações.

### Paginação

`OFFSET 100000 LIMIT 20` lê e joga fora cem mil linhas. Use a última chave vista:

```sql trecho
WHERE (criado_em, id) < ('2026-03-01 10:00', 991)
ORDER BY criado_em DESC, id DESC LIMIT 20
```

É constante e não repete itens quando chegam novos. Em troca, não permite pular para a página 57.

### O problema N+1

Uma consulta traz 100 pedidos e o ORM faz mais 100 para buscar cada cliente. Em desenvolvimento ninguém percebe; em produção, cada uma paga a viagem de rede. Conte as consultas por requisição e falhe o teste se passarem de um limite.

### O preço

Todo índice deixa as escritas mais lentas e ocupa espaço. Liste os que nunca são usados e remova, depois de cobrir um ciclo completo, inclusive o fechamento do mês.

### Pratique

A consulta filtra `status = 'pendente'`, ordena por `criado_em` e pega 50. A tabela tem 80 milhões de linhas e só 3 mil pendentes. Que índice você cria?

<details><summary>Resposta comentada</summary>

Um índice **parcial**: `CREATE INDEX ON pedidos (criado_em) WHERE status = 'pendente'`. Ele guarda cerca de 3 mil entradas, já em ordem, e quase não pesa nas escritas de linhas que não são pendentes. `(status, criado_em)` também funciona, mas guarda 80 milhões de entradas. Só `(status)` obrigaria a ordenar depois. No PostgreSQL, crie com `CONCURRENTLY` em produção, para não bloquear escritas.

</details>

### Cartões

**P:** Em um índice composto, que colunas vêm primeiro?
**R:** As comparadas por igualdade; depois a de faixa ou ordenação.

**P:** Por que paginar com OFFSET alto é lento?
**R:** O banco lê e descarta todas as linhas anteriores. Continue a partir da última chave vista.

**P:** O que é o problema N+1?
**R:** Uma consulta para a lista e mais uma para cada item, em geral escondida pelo ORM.

## Entregar e operar

Software só vale quando está em uso e funcionando. Esta aula junta entrega contínua, metas de confiabilidade e observação.

### Medir a entrega

Quatro medidas clássicas, popularizadas pelas pesquisas do programa DORA:

| Medida | Pergunta |
|---|---|
| Frequência de deploy | Com que frequência publicamos? |
| Tempo até produção | Quanto leva do commit ao usuário? |
| Taxa de falha | Que parte das mudanças causa problema? |
| Tempo de recuperação | Quanto leva para restaurar? |

A descoberta importante: **velocidade e estabilidade andam juntas**. Times que publicam mudanças pequenas falham menos e voltam mais rápido. Use as medidas para o time se comparar com ele mesmo; como meta individual ou placar entre times, elas são manipuladas.

### Um caminho até a produção

```mermaid
%% Um pacote só, da CI ao público inteiro, com volta ensaiada em cada etapa.
flowchart TD
  A([Commit]) --> B[Formatação, tipos e testes rápidos]
  B --> D[Pacote único]
  D --> E[Testes médios]
  E --> F[1% do tráfego]
  F --> G[25%]
  G --> H([100%])
  F -.->|métricas ruins| R[Voltar à versão anterior]
  G -.->|métricas ruins| R
```

- O **mesmo pacote** passa por todos os ambientes. Só a configuração muda.
- **Publicar não é lançar**: chaves de funcionalidade deixam o código em produção desligado.
- **Voltar atrás** deve ser um comando ensaiado, mais rápido que investigar.

### Mudança de banco sem parar

Durante o deploy, versões velha e nova rodam juntas. Renomear uma coluna de uma vez quebra a velha. Faça em etapas: criar a nova coluna; gravar nas duas; copiar o passado em lotes; ler da nova; parar de gravar na antiga; remover. É a técnica **expandir e contrair**.

### Metas de confiabilidade

- **Indicador (SLI)**: proporção de eventos bons. Exemplo: requisições respondidas com sucesso em até 300 ms.
- **Meta (SLO)**: o alvo, como 99,9% em 30 dias.
- **Orçamento de erro**: o que sobra. Com 99,9%, são **43 minutos** em 30 dias.

O orçamento encerra a briga entre lançar e estabilizar. Se sobra, arrisque mais. Se acabou, a prioridade é confiabilidade. Uma meta de 100% proíbe qualquer mudança, e ninguém percebe a diferença, porque a rede do usuário falha mais do que isso.

### Alertas

Acorde alguém só quando o **usuário** sofre e há algo a fazer agora. Alerte pela velocidade com que o orçamento é gasto: consumir 2% dele em uma hora equivale a gastar 14 vezes mais rápido que o permitido. CPU alta é pista para investigar, não motivo para acordar.

### Observar

- **Métricas**: baratas e agregadas. Mostram *que* há um problema.
- **Rastros**: o caminho de uma requisição. Mostram *onde*.
- **Registros**: detalhes estruturados, com o identificador do rastro. Mostram *por quê*.

Olhe percentis, não médias. Se uma tela faz 50 chamadas, a chance de ao menos uma cair no 1% mais lento é `1 − 0,99⁵⁰`, cerca de **40%**.

### Pratique

Escolha um serviço seu. Escreva um indicador, uma meta e o que o time fará quando o orçamento acabar. Depois calcule: com 2 milhões de requisições por mês e meta de 99,9%, quantas podem falhar?

<details><summary>Resposta comentada</summary>

Podem falhar **2.000**. Um bom indicador mede no ponto mais próximo do usuário, como o balanceador, e define o que conta: erros causados pelo cliente ficam fora, lentidão excessiva entra. A meta deve partir do que já acontece hoje, um pouco acima, e não de um número bonito. A parte mais difícil é a terceira: se ninguém aceita parar funcionalidades quando o orçamento acaba, você tem um gráfico, não uma meta.

</details>

### Cartões

**P:** Quanto tempo de falha permite uma meta de 99,9% em 30 dias?
**R:** Cerca de 43 minutos.

**P:** O que é a técnica expandir e contrair?
**R:** Mudar o banco em etapas compatíveis com a versão velha e a nova: adicionar, gravar nas duas, migrar, trocar a leitura e remover.

**P:** Qual a diferença entre publicar e lançar?
**R:** Publicar põe o código em produção. Lançar o ativa para usuários, por exemplo com uma chave de funcionalidade.

## Depurar com método

Depurar não é talento. É aplicar o método científico com pressa: observar, supor, testar **uma** coisa, anotar. Quem parece adivinhar só tem mais hipóteses guardadas.

### O roteiro

1. **Reproduza.** Sem isso, você não saberá se corrigiu. Se só acontece às vezes, aumente a frequência: repita mil vezes, reduza a memória, atrase a rede.
2. **Descreva a diferença.** "Não funciona" não serve. "Esperava 250, veio 500, só para a Ana."
3. **Pergunte o que a torna especial.** O que a Ana tem que os outros não têm? Quando começou? O que mudou naquele dia?
4. **Corte o espaço pela metade.** Veja o valor no meio do caminho. Está certo ali? O defeito está depois. Errado? Antes.
5. **Escreva a hipótese antes de testar**, com o resultado que a derrubaria.
6. **Mude uma coisa por vez**, e desfaça o que não ajudou.
7. **Explique tudo.** Se a correção funciona e você não sabe por quê, o defeito ainda está lá.
8. **Deixe um teste** que falhava antes.

### Reduzir o caso

Um arquivo de 10 mil linhas faz o sistema falhar. Qual linha? Deixe a máquina cortar:

```python
def reduzir(itens, falha):
    """Menor lista que ainda falha, removendo blocos cada vez menores."""
    bloco = len(itens) // 2
    while bloco:
        i = 0
        while i < len(itens):
            menor = itens[:i] + itens[i + bloco:]
            if falha(menor):
                itens = menor          # o bloco não era necessário
            else:
                i += bloco
        bloco //= 2
    return itens

# falha quando há um negativo E um valor repetido
falha = lambda l: any(x < 0 for x in l) and len(set(l)) < len(l)
print(reduzir(list(range(50)) + [7, -3] + list(range(60, 90)), falha))    # [7, 7, -3]
```

O caso mínimo quase sempre já é a explicação.

### Ler a pilha de erro

Leia a **última** linha primeiro: tipo e mensagem. Depois suba até o primeiro arquivo que é **seu**. O erro aparece onde o valor ruim foi usado, e não onde nasceu. A pergunta seguinte é sempre: *de onde veio esse valor?*

### Pistas que apontam a causa

| Sintoma | Suspeite de |
|---|---|
| Só com alguns clientes | Dados: nulo, acento, repetição, dois registros onde se espera um |
| Só à noite, ou no dia 1º | Fuso, virada de mês, tarefa agendada |
| Só na primeira vez, ou nunca na primeira | Cache, inicialização, estado que sobra |
| Só com muita gente | Disputa, limite de conexões |
| Some ao depurar | Disputa: o depurador muda o tempo |
| Volta ao normal quando reinicia | Vazamento, cache velho, conexão presa |
| Funciona na minha máquina | Versão, configuração, dados, maiúsculas no nome do arquivo |
| Falha a partir do 10º ou do 100º | Texto comparado como número |

### Ferramentas

- `breakpoint()` no Python abre o depurador na linha. `p valor` mostra, `n` avança, `up` sobe na pilha.
- **Registro** é melhor que depurador quando o problema depende de tempo ou está em produção.
- `git bisect run ./teste.sh` acha sozinho o commit culpado, se o script devolver 0 para bom e 1 para ruim.

### Quando travar

Após 30 minutos sem hipótese nova: explique o problema em voz alta, para alguém ou para ninguém. Liste o que você **supõe** e confira o mais óbvio: é este arquivo que está rodando? É este banco? Depois, descanse. E desconfie nesta ordem: do seu código, da sua configuração, da biblioteca e, só no fim, do compilador.

O **laboratório 14** é um sistema pronto, com doze reclamações de clientes. Cada uma tem uma causa clássica.

### Pratique

"O relatório de ontem está certo quando rodo de manhã e errado quando rodo depois das 21 h." A loja fica em São Paulo. Qual é a sua hipótese, e que teste a derrubaria?

<details><summary>Resposta comentada</summary>

O horário é a pista: 21 h em São Paulo é meia-noite em UTC. **Hipótese**: o programa calcula "ontem" pelo relógio em UTC, então, depois das 21 h, "ontem" vira hoje. **Teste**: rodar com o relógio fixo em 20:59 e 21:01; se os dois derem o mesmo dia, a hipótese cai. Repare que a hora entra como **parâmetro** no teste. Se o código lê o relógio lá dentro, a primeira mudança é recebê-lo de fora. **Correção**: calcular o dia no fuso da loja e converter os limites para UTC na consulta. Depois procure o mesmo padrão no resto do sistema, porque ele raramente aparece uma vez só.

</details>

### Cartões

**P:** Qual o primeiro passo para depurar?
**R:** Reproduzir. Sem isso, não dá para saber se foi corrigido.

**P:** O que sugere um defeito que some quando se usa o depurador?
**R:** Uma disputa entre execuções: o depurador muda o tempo.

**P:** Por que não aceitar uma correção que você não entende?
**R:** Porque a causa pode continuar lá, e o sintoma voltar em outra forma.

## Concorrência sem susto

Dois trechos corretos sozinhos podem estar errados juntos. O problema não aparece no teste, e aparece na sexta-feira de promoção.

### A disputa

```python
def comprar_errado(estoque, espiar=lambda: None):
    if estoque["n"] >= 1:          # 1. confere
        espiar()                   # ...outra pessoa passa aqui
        estoque["n"] -= 1          # 2. grava
        return True
    return False

estoque = {"n": 1}
segundo = []
primeiro = comprar_errado(estoque, lambda: segundo.append(comprar_errado(estoque)))
print(primeiro, segundo, estoque)      # True [True] {'n': -1}
```

O formato é sempre o mesmo: **conferir e depois agir**, com um espaço no meio. Repare no truque: o teste coloca a outra execução exatamente no espaço, em vez de torcer por ela.

### Defesas, da mais simples à mais trabalhosa

1. **Não compartilhar.** Cada tarefa com seus dados. É a melhor.
2. **Não mudar.** Dados imutáveis podem ser lidos por todos.
3. **Um só dono.** Uma tarefa cuida do dado, e as outras mandam mensagens por uma fila.
4. **Uma operação indivisível.** No banco, `UPDATE ... SET n = n - 1 WHERE n >= 1` e conferir quantas linhas mudaram.
5. **Trava**, em volta de conferir **e** agir.

```python trecho
import threading

class Estoque:
    def __init__(self, n):
        self._n, self._trava = n, threading.Lock()

    def comprar(self):
        with self._trava:
            if self._n < 1:
                return False
            self._n -= 1
            return True

e, oks = Estoque(100), []
ts = [threading.Thread(target=lambda: oks.extend(e.comprar() for _ in range(30))) for _ in range(8)]
[t.start() for t in ts]; [t.join() for t in ts]
assert sum(oks) == 100
```

A trava só vale dentro do **processo**. Com dois servidores, a defesa precisa estar no banco. É o erro mais comum de quem testa com uma cópia só.

### O abraço mortal

A tarefa 1 segura A e quer B; a 2 segura B e quer A. As duas esperam para sempre. Remédios: pegar travas sempre na **mesma ordem**, por exemplo pelo menor identificador de conta; segurar uma por vez; ter limite de espera. Nunca chame rede nem código de terceiros segurando uma trava.

```mermaid
%% O abraço mortal é um ciclo: cada tarefa segura o que a outra espera.
flowchart TD
  T1[Tarefa 1] -->|espera| B[Trava B]
  B -->|está com| T2[Tarefa 2]
  T2 -->|espera| A[Trava A]
  T1 <---|está com| A
```

### Threads, processos ou assíncrono?

| Trabalho | Escolha em Python | Motivo |
|---|---|---|
| Esperar rede ou disco, dezenas de tarefas | Threads | Enquanto uma espera, outra anda |
| Esperar rede, milhares de conexões | `asyncio` | Tarefas muito leves |
| Calcular | Processos | No Python tradicional, só uma thread executa código Python por vez |

Há versões do Python sem essa última limitação, mas confira se as suas bibliotecas as suportam. E o fato de só uma thread executar por vez **não** protege você: a troca pode ocorrer entre conferir e agir.

Em `asyncio`, a troca só ocorre em um `await`. Isso reduz as disputas, mas não as elimina: há um `await` entre a leitura e a gravação? Então há espaço. E uma conta pesada, ou uma chamada comum de rede, **trava todas** as tarefas.

### Limite tudo

Abrir mil tarefas para mil itens derruba o serviço do outro lado. Use um número fixo de trabalhadores:

```python trecho
from concurrent.futures import ThreadPoolExecutor

def buscar(i):
    if i == 7:
        raise ValueError("falhou")
    return i * i

with ThreadPoolExecutor(max_workers=4) as grupo:
    futuros = {i: grupo.submit(buscar, i) for i in range(10)}
certos = {i: f.result() for i, f in futuros.items() if f.exception() is None}
errados = [i for i, f in futuros.items() if f.exception()]
print(len(certos), errados)      # 9 [7]
```

Sem olhar o `exception()`, a falha some em silêncio. E toda fila precisa de tamanho **máximo**: sem ele, quando a saída é mais lenta que a entrada, a memória acaba. Cheia, ela deve fazer quem envia esperar ou receber uma recusa.

### Pratique

Uma tarefa agendada envia a fatura do mês. Com dois servidores, os clientes receberam duas. Alguém propõe rodar só em um. Avalie e dê uma solução melhor.

<details><summary>Resposta comentada</summary>

Rodar em um só troca duplicidade por **ausência**: se ele estiver fora no dia 1º, ninguém recebe. Deixe os dois tentarem, e faça o banco decidir: tabela `faturas_enviadas` com chave única `(cliente, mês)`. Quem inserir a linha, envia. Resta a queda **entre** inserir e enviar. Grave a situação "enviando", com horário, e retome as que ficarem velhas, passando ao provedor de e-mail a mesma chave de idempotência, se ele aceitar. Se não aceitar, escolha: nesse caso raro, é melhor duas faturas ou nenhuma? Para fatura, duas. Para cobrança no cartão, **nenhuma**, com conferência manual.

</details>

### Cartões

**P:** Qual o formato mais comum de uma disputa?
**R:** Conferir e depois agir, com espaço para outra execução no meio.

**P:** Por que uma trava em memória não basta com dois servidores?
**R:** Ela só vale dentro de um processo. A proteção precisa estar no banco.

**P:** Como evitar que duas tarefas se bloqueiem para sempre?
**R:** Pegar as travas sempre na mesma ordem, uma por vez se possível, e com limite de espera.

## SQL que responde perguntas

Uma consulta bem escrita substitui cem linhas de código e traz menos dados pela rede. E uma mal escrita devolve um número **errado**, sem nenhum aviso.

Rode tudo aqui com a biblioteca padrão:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT);
CREATE TABLE telefones (cliente_id INTEGER, numero TEXT);
CREATE TABLE pedidos (id INTEGER PRIMARY KEY, cliente_id INTEGER, dia TEXT, total INTEGER, pago INTEGER);
INSERT INTO clientes VALUES (1,'Ana'), (2,'Bia'), (3,'Caio');
INSERT INTO telefones VALUES (1,'11'), (1,'22'), (3,'33');
INSERT INTO pedidos VALUES (1,1,'2026-03-01',100,1), (2,1,'2026-03-05',50,1),
                           (3,2,'2026-03-05',70,0), (4,NULL,'2026-03-06',30,1);
""")
def ver(sql):
    for linha in db.execute(sql):
        print(linha)
```

```python saida
ver("SELECT c.nome, p.dia, p.total FROM clientes c JOIN pedidos p ON p.cliente_id = c.id ORDER BY p.id")
```

### Quatro armadilhas

**1. Junção que multiplica.** A Ana gastou 150, mas tem dois telefones:

```sql
SELECT c.nome, SUM(p.total) FROM clientes c
JOIN pedidos p ON p.cliente_id = c.id
JOIN telefones t ON t.cliente_id = c.id
GROUP BY c.id;                          -- Ana: 300
```

Cada pedido aparece uma vez por telefone. `SUM(DISTINCT ...)` não corrige: descartaria dois pedidos de mesmo valor. Resuma **antes** de juntar, em uma subconsulta. Sempre pergunte: *o que representa uma linha deste resultado?*

**2. Filtro que desfaz o LEFT JOIN.** Você quer todos, inclusive quem não pagou:

```sql
SELECT c.nome, COALESCE(SUM(p.total), 0) FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.pago = 1     -- aqui, e não no WHERE
GROUP BY c.id;                          -- Ana 150, Bia 0, Caio 0
```

No `WHERE`, `pago = 1` eliminaria as linhas em que não houve pedido, porque nelas `pago` é nulo.

**3. NULL não é valor, é "não sei".** `NULL = NULL` não é verdadeiro. E `NOT IN` com um nulo na lista não devolve **nada**:

```sql
SELECT nome FROM clientes WHERE id NOT IN (SELECT cliente_id FROM pedidos);    -- vazio

SELECT nome FROM clientes c
WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id);          -- Caio
```

**4. Datas como texto com hora.** `BETWEEN '2026-03-01' AND '2026-03-31'` perde quase todo o dia 31. Use `>= '2026-03-01' AND < '2026-04-01'`.

### Funções de janela

`GROUP BY` junta linhas. Uma **janela** calcula sobre um grupo e **mantém** cada linha:

```sql
SELECT cliente_id, dia, total,
       SUM(total)   OVER (PARTITION BY cliente_id ORDER BY dia, id) AS acumulado,
       LAG(dia)     OVER (PARTITION BY cliente_id ORDER BY dia, id) AS anterior,
       ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY dia DESC, id DESC) AS ordem
FROM pedidos WHERE cliente_id IS NOT NULL;
```

| Pergunta | Ferramenta |
|---|---|
| Último pedido de cada cliente | `ROW_NUMBER()` e filtrar `= 1` por fora |
| Acumulado, média móvel | `SUM` ou `AVG` com `ORDER BY` na janela |
| Comparar com o anterior | `LAG` |
| Participação no total | `total * 1.0 / SUM(total) OVER ()` |

Inclua sempre um desempate, como o `id`. Sem ele, dois pedidos no mesmo dia trocam de lugar de uma execução para outra.

### Consultas em etapas

`WITH` dá nome às partes, e a consulta passa a ser lida de cima para baixo:

```sql
WITH pagos AS (
  SELECT cliente_id, SUM(total) AS gasto FROM pedidos WHERE pago = 1 GROUP BY cliente_id
), fones AS (
  SELECT cliente_id, COUNT(*) AS n FROM telefones GROUP BY cliente_id
)
SELECT c.nome, COALESCE(p.gasto, 0) AS gasto, COALESCE(f.n, 0) AS telefones
FROM clientes c
LEFT JOIN pagos p ON p.cliente_id = c.id
LEFT JOIN fones f ON f.cliente_id = c.id
ORDER BY c.id;                          -- Ana 150 2 · Bia 0 0 · Caio 0 1
```

Cada etapa tem **uma linha por cliente**. Por isso, nada se multiplica.

### Deixe o banco proteger os dados

`NOT NULL`, `UNIQUE`, `CHECK (total >= 0)` e chaves estrangeiras valem para todos: a aplicação, o script de sábado e o estagiário. A validação no código melhora a mensagem; a do banco **garante**.

### Conferir uma consulta

1. Rode em dados pequenos, dos quais você sabe a resposta de cabeça.
2. Inclua de propósito: alguém sem nada, alguém com dois de tudo, um nulo.
3. Compare o total com uma consulta simples: `SELECT SUM(total) FROM pedidos WHERE pago = 1`. A diferença deve ter explicação: aqui são 30, do pedido sem cliente.

### Pratique

Liste, para cada cliente com pedidos, o dia e o valor do mais recente. Depois, diga por que `SELECT cliente_id, MAX(dia), total ... GROUP BY cliente_id` é uma resposta ruim.

<details><summary>Resposta comentada</summary>

```sql
SELECT cliente_id, dia, total FROM (
  SELECT cliente_id, dia, total,
         ROW_NUMBER() OVER (PARTITION BY cliente_id ORDER BY dia DESC, id DESC) AS n
  FROM pedidos WHERE cliente_id IS NOT NULL
) AS x WHERE n = 1;
```

A segunda forma pede uma coluna, `total`, que não está agrupada nem resumida. PostgreSQL a **recusa**. O SQLite aceita e, por uma regra própria dele, com um único `MAX` devolve o `total` da mesma linha. MySQL, em configurações antigas, devolvia um valor qualquer. O mesmo texto tem três comportamentos: funciona no teste e erra ou falha na produção. Mais um motivo para testar no **mesmo** banco que será usado.

</details>

### Cartões

**P:** Por que uma soma pode dobrar ao juntar outra tabela?
**R:** A junção repete a linha para cada correspondência. Resuma cada tabela antes de juntar.

**P:** O que NOT IN devolve se a lista contém NULL?
**R:** Nenhuma linha. Use NOT EXISTS.

**P:** Em um LEFT JOIN, onde filtrar a tabela da direita sem perder linhas da esquerda?
**R:** Na condição do ON, e não no WHERE.

## Revisar código de verdade

Esta aula é um treino. Hoje, com assistentes escrevendo boa parte do código, **ler** com cuidado virou o gargalo e a habilidade mais valiosa.

### A ordem de leitura

1. **O pedido.** Que problema resolve? Se a descrição não diz, pergunte antes de ler.
2. **Os testes.** O que eles afirmam? O que falta?
3. **O desenho.** Está no lugar certo? Há jeito mais simples? Se a resposta for "não devia existir", diga já, e não depois de 30 comentários de detalhe.
4. **O caminho do dado**, da entrada até o banco.
5. **O que não está ali**: erro, nulo, repetição, dois ao mesmo tempo, volta atrás.

### Um exemplo

A descrição diz: "Adiciona resgate de cupom".

```python
def resgatar(db, usuario_id, codigo):
    try:
        cupom = db.query(f"SELECT * FROM cupons WHERE codigo = '{codigo}'")[0]
        if cupom["usos"] < cupom["limite"]:
            db.execute("UPDATE cupons SET usos = usos + 1 WHERE id = ?", cupom["id"])
            db.execute("UPDATE contas SET saldo = saldo + ? WHERE usuario = ?",
                       cupom["valor"], usuario_id)
            enviar_email(usuario_id, "Cupom resgatado!")
            return True
    except Exception:
        return False
```

```python saida
class BancoFalso:                     # mostra o comando que chegaria ao banco
    def query(self, sql):
        print("consulta:", sql)
        return [{"id": 1, "usos": 0, "limite": 1, "valor": 50}]
    def execute(self, sql, *valores):
        print("executa: ", sql, valores)
def enviar_email(usuario, texto): print("e-mail:  ", usuario, texto)

print(resgatar(BancoFalso(), 7, "PROMO"))
print("\nCom um código malicioso:")
print(resgatar(BancoFalso(), 7, "x' OR '1'='1"))
```

Pare e faça a sua lista antes de continuar.

| Gravidade | Problema |
|---|---|
| Impede | O código do cupom entra direto no SQL. Use parâmetro |
| Impede | Conferir e depois agir: dois pedidos passam do limite |
| Impede | O mesmo usuário resgata quantas vezes quiser |
| Impede | Uma queda entre os dois `UPDATE` gasta o cupom sem dar o saldo |
| Importante | `except Exception` esconde tudo: banco fora do ar vira "cupom inválido" |
| Importante | Falha no e-mail devolve `False` **depois** de creditar, e o usuário tenta de novo |
| Importante | Validade do cupom não aparece. Não existe ou foi esquecida? |
| Importante | Nenhum teste |
| Menor | Devolve `None` quando esgotado e `False` no erro |

A terceira linha é a mais fácil de perder, porque nenhum trecho está errado: **falta** uma regra. Encontrar ausências exige pensar no negócio, e não só no texto.

### Escrever o comentário

- Diga o efeito, e não só a regra: "com dois pedidos simultâneos, os dois passam do limite; veja o teste abaixo".
- **Pergunte** quando não tem certeza: "o que acontece se o e-mail falhar aqui?".
- Marque o peso: *impede*, *sugestão*, *curiosidade*.
- Fale do código, nunca da pessoa.
- Elogie o que ensinou algo. É informação também.
- Depois de duas idas e voltas, converse. Registre a conclusão no texto.

### Código escrito por IA

Ele parece bom: nomes claros, comentários, formato impecável. Os sinais visuais de descuido, em que confiamos sem perceber, desapareceram. Redobre a atenção em:

- Funções ou bibliotecas que **não existem**, ou existem com outro comportamento.
- Testes que repetem a implementação e aprovam o erro.
- Tratamento de erro que engole a falha para "não quebrar".
- Código novo que refaz algo que o projeto já tem.
- Mudanças além do pedido.

Quem envia responde pelo código, tenha digitado ou não. Uma boa regra de time: não peça revisão do que você mesmo não leu.

### Receber revisão

Se o revisor não entendeu, o próximo leitor também não vai entender: melhore o código, e não só a resposta. Não precisa concordar com tudo, mas responda a tudo.

### Pratique

Reescreva `resgatar` corrigindo os itens que impedem a aprovação.

<details><summary>Resposta comentada</summary>

```python
import sqlite3

def resgatar(db, usuario_id, codigo):
    """Devolve 'ok', 'invalido', 'repetido' ou 'esgotado'. Outras falhas aparecem como exceção."""
    with db:                                     # tudo ou nada
        cupom = db.execute("SELECT id, valor FROM cupons WHERE codigo = ?", (codigo,)).fetchone()
        if cupom is None:
            return "invalido"
        novo = db.execute("INSERT OR IGNORE INTO resgates (cupom_id, usuario_id) VALUES (?, ?)",
                          (cupom[0], usuario_id))
        if novo.rowcount == 0:
            return "repetido"
        usado = db.execute("UPDATE cupons SET usos = usos + 1 WHERE id = ? AND usos < limite", (cupom[0],))
        if usado.rowcount == 0:
            db.rollback()                        # desfaz o registro do resgate
            return "esgotado"
        db.execute("UPDATE contas SET saldo = saldo + ? WHERE usuario = ?", (cupom[1], usuario_id))
        db.execute("INSERT INTO emails_a_enviar (usuario, texto) VALUES (?, 'Cupom resgatado!')", (usuario_id,))
        return "ok"

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE cupons (id INTEGER PRIMARY KEY, codigo TEXT UNIQUE, valor INTEGER, usos INTEGER, limite INTEGER);
CREATE TABLE contas (usuario INTEGER PRIMARY KEY, saldo INTEGER);
CREATE TABLE resgates (cupom_id INTEGER, usuario_id INTEGER, UNIQUE (cupom_id, usuario_id));
CREATE TABLE emails_a_enviar (usuario INTEGER, texto TEXT);
INSERT INTO cupons VALUES (1, 'BEMVINDO', 500, 0, 1);
INSERT INTO contas VALUES (1, 0), (2, 0);
""")
print([resgatar(db, 1, "BEMVINDO"), resgatar(db, 1, "BEMVINDO"), resgatar(db, 2, "BEMVINDO"), resgatar(db, 2, "x")])
# ['ok', 'repetido', 'esgotado', 'invalido']
```

A regra "uma vez por pessoa" virou uma **chave única**: nem um defeito futuro a viola. O limite é conferido e gravado em um só comando. O e-mail vai para uma tabela, na mesma transação, e outro processo o envia. Falta a validade: essa é uma pergunta para quem pediu, e não algo a inventar na revisão.

</details>

### Cartões

**P:** Em uma revisão, o que ler antes do código?
**R:** O problema que ele resolve e os testes.

**P:** Que tipo de defeito é o mais difícil de ver em uma revisão?
**R:** A ausência: uma regra ou um caso que ninguém escreveu.

**P:** Por que código gerado por IA pede atenção extra?
**R:** Ele tem aparência cuidada mesmo quando está errado, então os sinais visuais de descuido somem.

## Segurança no dia a dia

Você não precisa ser especialista para evitar a maioria das falhas. Precisa de alguns hábitos e de padrões seguros que valham mesmo quando alguém esquece.

### Uma ideia que resolve muita coisa

**Dado não é código.** Quase toda injeção nasce de montar uma instrução colando texto de fora. A solução é a mesma em todo lugar: usar a forma que **separa** os dois.

| Destino | Colar (errado) | Separar |
|---|---|---|
| SQL | `f"... = '{x}'"` | Parâmetros: `execute(sql, (x,))` |
| Terminal | `os.system("convert " + nome)` | `subprocess.run(["convert", "--", nome])` |
| HTML | Concatenar em uma página | Modelo que escapa por padrão |
| Arquivos | `pasta + "/" + nome` | Resolver o caminho e conferir se continua na pasta |
| Modelo de IA | Texto de fora junto da instrução | Nenhuma separação é garantida: limite o que ele **pode fazer** |

A última linha é diferente das outras, e por isso merece mais cuidado.

### Validar na entrada

Transforme texto em um tipo **uma vez**, na borda, com uma lista do que é permitido:

```python
import re

class Cep:
    def __init__(self, texto):
        digitos = re.sub(r"[.\-\s]", "", texto)
        if not re.fullmatch(r"[0-9]{8}", digitos):
            raise ValueError("CEP inválido")
        self.valor = digitos

assert Cep("01310-100").valor == "01310100"
```

```python saida
for texto in ("01310-100", "01.310-100", "1310-100", "abcde-fgh"):
    try:
        print(texto, "->", Cep(texto).valor)
    except ValueError as e:
        print(texto, "->", e)
```

Daqui em diante, quem recebe um `Cep` não precisa conferir de novo. Use `fullmatch`: com `match`, um `01310100<script>` passaria.

### Permissão

A falha mais comum em sistemas reais é simples: `GET /pedidos/43` devolve o pedido de outra pessoa. Estar logado não basta. Ponha o dono **na consulta**:

```sql trecho
SELECT * FROM pedidos WHERE id = ? AND cliente_id = ?
```

E negue por padrão: uma rota nova sem regra declarada deve **recusar**, e um teste deve listar as rotas sem regra.

### Segredos

- Nunca no código, nem em repositório privado, nem "só por enquanto". O histórico do Git guarda.
- Em um cofre ou no ambiente, diferentes para cada ambiente.
- Vazou? **Troque** primeiro. Apagar o commit não adianta: já pode ter sido copiado.
- Prefira credenciais curtas, emitidas na hora, às que duram anos.
- Ligue a verificação automática de segredos antes do envio.

### Senhas

Não guarde nem cifre senhas: guarde o resultado de uma função **lenta**, própria para isso, com sal. Prefira Argon2id, por uma biblioteca mantida. Só com a biblioteca padrão do Python, há o PBKDF2, mais antigo e aceitável com muitas repetições:

```python trecho
import hashlib, hmac, os

REPETICOES = 600_000

def gerar(senha):
    sal = os.urandom(16)
    return sal, hashlib.pbkdf2_hmac("sha256", senha.encode(), sal, REPETICOES)

def confere(senha, sal, guardado):
    calculado = hashlib.pbkdf2_hmac("sha256", senha.encode(), sal, REPETICOES)
    return hmac.compare_digest(calculado, guardado)

sal, guardado = gerar("cavalo bateria")
assert confere("cavalo bateria", sal, guardado) and not confere("outra", sal, guardado)
```

Guarde também o número de repetições, para poder aumentá-lo depois. Melhor ainda: use um provedor de identidade e não guarde senha nenhuma.

### Dependências

Cada biblioteca roda com as permissões do seu programa. Fixe versões com arquivo de trava, atualize toda semana em lotes pequenos, remova o que não usa. Antes de adicionar, veja: quem mantém, quando foi a última versão, quantas outras ela traz, e se o nome está **escrito certo**.

### Registros

Nunca registre senhas, tokens, cartões ou o corpo inteiro de um pedido. Mas registre o que importa para investigar: quem, o quê, quando, de onde e se foi permitido. Uma mensagem de erro ao usuário não revela detalhes internos; o identificador do rastro basta.

### Cinco perguntas por funcionalidade

1. O que alguém mal-intencionado **ganharia** aqui?
2. O que vem de fora, e onde é validado?
3. Quem pode fazer isso, e onde é conferido?
4. O que acontece se for repetido mil vezes?
5. Se der errado, como ficaremos sabendo?

Cinco minutos no começo custam menos que uma semana no fim.

### Pratique

Um colega propõe: "o usuário envia uma foto de perfil, salvamos com o nome original em `/site/fotos` e mostramos na página". Liste os riscos e o desenho seguro.

<details><summary>Resposta comentada</summary>

**Riscos**: nome com `../` grava fora da pasta; nome repetido substitui a foto de outro; o arquivo pode não ser imagem, e sim uma página com script servida pelo seu domínio; tamanho enorme enche o disco; a foto pode levar a localização de quem a tirou. **Desenho**: limite de tamanho antes de ler tudo; decodificar e **gravar de novo** como imagem, em um processo isolado, o que elimina o conteúdo escondido e os metadados; nome sorteado por você; guardar em armazenamento separado, servido por **outro domínio**, com o tipo fixado. O nome original, se for útil, é só um texto no banco. Repare: conferir a extensão não aparece na lista, porque não prova nada.

</details>

### Cartões

**P:** Qual a ideia comum às defesas contra injeção?
**R:** Separar dado de código, em vez de montar instruções colando texto.

**P:** O que fazer primeiro quando um segredo vaza no Git?
**R:** Trocá-lo. Apagar o commit não desfaz as cópias.

**P:** Como evitar que um usuário leia o pedido de outro?
**R:** Incluir o dono na própria consulta e negar por padrão as rotas sem regra.

## Observar o que você construiu

Às 3 da manhã, o alerta toca. O que você consegue descobrir **sem publicar código novo**? Essa é a medida da observabilidade.

### Registros que respondem perguntas

`print("erro no pedido")` não responde nada. Escreva **eventos com campos**:

```python
import json, contextvars, time, uuid
from contextlib import contextmanager

contexto = contextvars.ContextVar("contexto", default={})
SEGREDOS = {"senha", "token", "cartao"}
saida = []

def registrar(evento, **campos):
    dados = {"evento": evento, **contexto.get(), **campos}
    saida.append(json.dumps({k: "***" if k in SEGREDOS else v for k, v in dados.items()}, ensure_ascii=False))

@contextmanager
def operacao(nome, **campos):
    """Um evento por operação, com duração e resultado, dê certo ou não."""
    ficha = contexto.set({**contexto.get(), "rastro": contexto.get().get("rastro") or uuid.uuid4().hex[:8], **campos})
    inicio, resultado = time.perf_counter(), "ok"
    try:
        yield
    except Exception as e:
        resultado = type(e).__name__
        raise
    finally:
        registrar(nome, resultado=resultado, ms=round((time.perf_counter() - inicio) * 1000, 1))
        contexto.reset(ficha)

with operacao("requisicao", rota="/pedidos", cliente=7):
    with operacao("consulta_banco"):
        pass
    registrar("pagamento", token="abc", valor=300)

eventos = [json.loads(s) for s in saida]
assert len({e["rastro"] for e in eventos}) == 1 and eventos[1]["token"] == "***"
```

```python saida
print("\n".join(saida))
```

O que faz diferença aqui:

- O **rastro** aparece em todos os eventos, sem ninguém passá-lo à mão. Entre serviços, ele viaja em um cabeçalho; há um padrão, o `traceparent`.
- Uma linha **rica** por operação vale mais que vinte linhas soltas.
- Segredos são removidos em **um** lugar.

### Métricas

Para todo serviço, três medidas: **taxa** de pedidos, **erros** e **duração**. Para todo recurso, como disco ou conexões: **uso**, **fila** e erros. A fila é a que avisa antes.

Duas regras evitam contas enormes e números falsos:

- Nada de valores sem limite nos rótulos. Um rótulo com o identificador do cliente cria uma série por cliente. Isso vai no registro, e não na métrica.
- **Não tire média de percentis.** Some os histogramas e calcule depois:

```python
def percentil(valores, p):
    v = sorted(valores)
    return v[min(len(v) - 1, int(len(v) * p))]

a = [10] * 990 + [2000] * 10       # servidor movimentado
b = [900] * 10                     # servidor quase parado
print((percentil(a, .95) + percentil(b, .95)) / 2, percentil(a + b, .95))    # 455.0 10
```

O p95 real é 10 ms. A média dos percentis inventou 455.

### Painel

Um por serviço, legível em dez segundos: em cima, o que o usuário sente; no meio, dependências; embaixo, recursos. Marque as **publicações** no gráfico: é a primeira pergunta em qualquer incidente. Painel que ninguém abriu em três meses pode ser apagado.

### Alerta que presta

Cada alerta diz: o que o usuário está sentindo, desde quando, um link para o painel e o **primeiro passo**. Se a pessoa acordada não tem nada a fazer, não era um alerta. Revise todo mês: quais tocaram sem necessidade?

### Investigar

1. Quem é afetado? Todos, uma região, uma versão, um cliente?
2. Quando começou, e o que mudou? Publicação, configuração, tráfego, dependência.
3. **Restaure primeiro**: volte a versão, desligue a chave. A causa espera.
4. Compare os pedidos ruins com os bons. Que campo aparece só nos ruins?

O passo 4 é a razão de registrar muitos campos: você não sabe hoje qual vai importar.

### Quanto guardar

Guardar tudo custa caro. Guarde **todos** os erros e os lentos, e uma amostra do resto, anotando a taxa para corrigir as contas. Defina o prazo de cada tipo, também por privacidade.

### Pratique

O painel mostra erros em 0%, latência normal e taxa de pedidos **caindo pela metade** desde as 14h. O alerta não tocou. O que pode ser, e o que muda no monitoramento?

<details><summary>Resposta comentada</summary>

Quem não consegue chegar não gera erro. Hipóteses: DNS ou certificado; o balanceador recusando antes do serviço; o site com um erro de JavaScript que impede o envio; um grande cliente fora do ar; ou é feriado. Verifique de **fora**: a página abre no celular, sem a rede da empresa? O botão envia? Compare com a mesma hora da semana passada. Mudanças: alerta por **queda** de tráfego em relação ao esperado; um robô que faça o fluxo principal a cada minuto, de fora; erros do navegador coletados; e uma métrica de **negócio**, pedidos concluídos por minuto, que cai em qualquer uma dessas causas. Medir só dentro do serviço é perguntar a quem chegou se a estrada está boa.

</details>

### Cartões

**P:** Por que não tirar a média de percentis de vários servidores?
**R:** O resultado não corresponde a nenhum percentil real. Junte os histogramas e calcule depois.

**P:** Que campo liga os eventos de uma mesma requisição?
**R:** O identificador de rastro, propagado entre funções e serviços.

**P:** Que falha não aparece como erro nas métricas do serviço?
**R:** A que impede o usuário de chegar. É preciso alertar pela queda de tráfego e testar de fora.

## Caso resolvido: do pedido à produção

Uma mudança pequena, do começo ao fim, com o raciocínio de cada etapa. A empresa é **fictícia**.

### O pedido

"Os clientes esquecem de pagar o boleto. Precisamos mandar um lembrete."

### Perguntas, antes do código

| Pergunta | Resposta obtida |
|---|---|
| Como saberemos que funcionou? | Hoje 18% pagam com atraso; a meta é 14% |
| Quando enviar? | Dois dias antes do vencimento |
| E se já pagou? | Não enviar. O banco confirma em até um dia útil |
| Por onde? | E-mail. 97% dos clientes têm |
| Pode desligar? | Sim, e guardamos a escolha |
| Quantos por dia? | Uns 3 mil; 20 mil no dia 8 |

A terceira resposta esconde um caso feio: quem pagou ontem pode receber o lembrete. A solução é de **texto**, e não de código: "Se você já pagou, desconsidere".

### A menor versão útil

Fora da primeira entrega: SMS, horário preferido, modelos editáveis. Dentro: um e-mail, uma vez, com opção de sair. Estimativa: quatro dias, com publicação no segundo.

### A regra, separada do resto

A decisão é uma função pura: recebe tudo, inclusive a data de hoje, e não toca em nada.

```python
from datetime import date, timedelta

def deve_lembrar(boleto, hoje):
    return (not boleto["pago"]
            and not boleto["sem_lembrete"]
            and hoje <= boleto["vence"] <= hoje + timedelta(days=2))

base = {"pago": False, "sem_lembrete": False, "vence": date(2026, 3, 10)}
casos = [
    (base, date(2026, 3, 7), False),                              # cedo
    (base, date(2026, 3, 8), True),                               # no dia certo
    (base, date(2026, 3, 9), True),                               # a tarefa não rodou ontem
    (base, date(2026, 3, 10), True),
    (base, date(2026, 3, 11), False),                             # já venceu
    ({**base, "pago": True}, date(2026, 3, 8), False),
    ({**base, "sem_lembrete": True}, date(2026, 3, 8), False),
]
for boleto, hoje, esperado in casos:
    assert deve_lembrar(boleto, hoje) == esperado
```

```python saida
for boleto, hoje, _ in casos:
    print(hoje, "lembra" if deve_lembrar(boleto, hoje) else "não lembra",
          "| pago" if boleto["pago"] else "", "| pediu para não receber" if boleto["sem_lembrete"] else "")
```

Por que uma **faixa**, e não `vence == hoje + 2`? Se a tarefa falhar um dia, a igualdade perde aqueles clientes para sempre. A faixa se recupera sozinha, mas pode repetir. Por isso, o próximo passo.

### Enviar uma vez só

```sql
CREATE TABLE lembretes (
  boleto_id  bigint PRIMARY KEY,        -- um por boleto, garantido pelo banco
  situacao   text NOT NULL,             -- pendente, enviado, falhou
  tentativas int  NOT NULL DEFAULT 0,
  criado_em  timestamptz NOT NULL DEFAULT now()
);
```

```sql saida
INSERT INTO lembretes (boleto_id, situacao) VALUES (10, 'pendente'), (11, 'pendente');
INSERT INTO lembretes (boleto_id, situacao) VALUES (10, 'pendente') ON CONFLICT DO NOTHING;   -- repetido
SELECT boleto_id, situacao, tentativas FROM lembretes;
```

Uma tarefa **decide** e insere, ignorando os que já existem. Outra **envia** os pendentes, com limite de velocidade, e repete as falhas passageiras. Separadas, a lentidão do e-mail não atrapalha a decisão, e dá para ver quantos estão parados.

### A lista de envio

Três mudanças, revisadas em separado:

1. A tabela, sozinha.
2. Decisão e envio, **desligados** por chave.
3. O link para sair da lista.

### A publicação

| Dia | Passo | Conferir |
|---|---|---|
| 2 | Decidir ligado, enviar desligado | A quantidade bate com a conta feita à mão? |
| 3 | Enviar só para a equipe | Texto, link, celular |
| 3 | 5% dos clientes | Falhas, reclamações, pedidos de saída |
| 4 | Todos | |

No dia 2, a quantidade veio **maior**: 4.100, e não 3 mil. Eram boletos cancelados, que ninguém citou. O modo "decide mas não envia" revelou o erro sem que cliente algum notasse.

### Operar

- **Alerta**: pendentes há mais de 6 horas; ou **nenhum** lembrete criado em um dia útil.
- **Como parar**: a chave, em segundos.
- **Dono**: o time de cobrança.

### O resultado

O grupo com lembrete caiu de 18% para 15,1% de atraso. Os 10% mantidos **sem** lembrete durante um mês ficaram em 17,6%. A diferença verdadeira é de 2,5 pontos, e não de 2,9: parte da queda aconteceria de qualquer jeito. Ficou aquém da meta, e o time decidiu com esse número o que tentar depois.

### O que levar

- A pergunta "como saberemos?" mudou o projeto: criou o grupo de comparação.
- A regra pura coube em uma tabela de testes que a área de cobrança **leu e corrigiu**.
- O banco garante o "uma vez só".
- Cada etapa podia parar sem prejuízo.

### Pratique

Um mês depois, pedem: "mandar também por SMS, com texto diferente para quem já atrasou antes". Que partes mudam, e o que você pergunta primeiro?

<details><summary>Resposta comentada</summary>

**Pergunte**: qual problema isso resolve que o e-mail não resolveu? Veja os números: quem atrasa **abre** o e-mail? Se abre e não paga, o canal não é o problema. SMS custa por envio, e o texto para "quem já atrasou" pode soar como ameaça; envolva o jurídico, porque há regras sobre cobrança. **Se for adiante**: a regra pura passa a devolver **quais** lembretes, e não sim ou não; a chave da tabela vira `(boleto_id, canal)`, em etapas, por expandir e contrair; o envio ganha uma implementação por canal; a opção de sair passa a ser por canal. E repita o método: grupo de comparação, modo sem enviar, 5%. O desenho aguenta a mudança porque decidir e enviar já estavam separados, e não porque alguém previu o SMS.

</details>

### Cartões

**P:** Por que a regra recebe a data de hoje como parâmetro?
**R:** Ela fica pura: dá para testar qualquer dia sem mexer no relógio.

**P:** Para que serve publicar no modo "decide mas não age"?
**R:** Conferir com dados reais se a regra seleciona o esperado, sem afetar ninguém.

**P:** Por que manter um grupo sem a novidade por um tempo?
**R:** Para saber quanto da melhora veio dela, e não de outras causas.

## Quando o planejador erra

Daqui até o fim da trilha, o nível é **avançado**, e as aulas supõem que você já opera um sistema com dados de verdade. Esta parte de onde a aula de índices parou: o índice existe, a consulta está bem escrita, e mesmo assim o banco escolhe mal.

O planejador não mede: ele **estima**. Quase todo plano ruim é uma boa decisão tomada sobre um número errado de linhas.

### Colunas que não são independentes

O banco guarda estatísticas de cada coluna separada. Com duas condições, ele multiplica as chances, como se uma não dissesse nada sobre a outra. Cidade e estado desmentem isso:

```sql
CREATE TABLE entregas (id int PRIMARY KEY, cidade text, uf text);
INSERT INTO entregas
SELECT n, 'cidade ' || n % 200, 'uf ' || n % 200 % 20 FROM generate_series(1, 100000) AS n;
CREATE INDEX entregas_cidade ON entregas (cidade);
ANALYZE entregas;

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT * FROM entregas WHERE cidade = 'cidade 7' AND uf = 'uf 7';   -- estima umas 25; são 500

CREATE STATISTICS entregas_lugar (dependencies) ON cidade, uf FROM entregas;
ANALYZE entregas;

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT * FROM entregas WHERE cidade = 'cidade 7' AND uf = 'uf 7';   -- agora estima perto de 500
```

O erro foi de 20 vezes em uma tabela só. Em uma junção de cinco tabelas, os erros se **multiplicam**, e o banco escolhe um laço aninhado para "25 linhas" que são meio milhão.

A correção tem limite. Peça `cidade 7` com `uf 8`, uma combinação que não existe, e a estimativa continua perto de 500: a dependência diz que a cidade determina o estado, e não quais pares são válidos. Para isso há o tipo MCV, que guarda as combinações mais comuns.

### A armadilha do LIMIT

Com `ORDER BY` e `LIMIT 10`, o banco pode percorrer o índice da ordenação e parar no décimo acerto. A aposta é que os acertos estão **espalhados**. Aqui a loja 42 é antiga e só tem vendas no começo:

```sql
CREATE TABLE vendas (id int PRIMARY KEY, loja int, criado_em timestamptz, total int);
INSERT INTO vendas
SELECT n, CASE WHEN n <= 5000 THEN 42 ELSE n % 40 END, timestamptz '2026-01-01' + n * interval '1 minute', n % 300
FROM generate_series(1, 200000) AS n;
CREATE INDEX vendas_data ON vendas (criado_em);
ANALYZE vendas;

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)
SELECT id, total FROM vendas WHERE loja = 7 ORDER BY criado_em DESC LIMIT 10;

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)
SELECT id, total FROM vendas WHERE loja = 42 ORDER BY criado_em DESC LIMIT 10;

CREATE INDEX vendas_loja_data ON vendas (loja, criado_em DESC);

EXPLAIN (ANALYZE, BUFFERS, TIMING OFF, SUMMARY OFF)
SELECT id, total FROM vendas WHERE loja = 42 ORDER BY criado_em DESC LIMIT 10;
```

As duas primeiras têm o mesmo plano e quase o mesmo custo estimado. A primeira descarta 384 linhas; a segunda descarta **195.000** e lê cerca de 3 mil blocos. Com o índice certo, são 4 blocos.

O sintoma em produção é conhecido: "a tela é rápida para todos, menos para um cliente". E, curiosamente, `LIMIT 10` pode ser mais lento que `LIMIT 1000`, porque o limite pequeno torna a aposta atraente.

### Um plano para todos os valores

Uma consulta preparada pode ser planejada para **cada** valor ou uma vez para **qualquer** valor. O PostgreSQL faz as cinco primeiras execuções do primeiro modo e depois passa ao plano genérico, se o custo médio não parecer pior.

```sql
CREATE TABLE remessas (id int PRIMARY KEY, situacao text);
INSERT INTO remessas
SELECT n, CASE WHEN n % 1000 = 0 THEN 'parada' ELSE 'entregue' END FROM generate_series(1, 100000) AS n;
CREATE INDEX remessas_situacao ON remessas (situacao);
ANALYZE remessas;
PREPARE contar(text) AS SELECT count(id) FROM remessas WHERE situacao = $1;

SET plan_cache_mode = force_custom_plan;
EXPLAIN EXECUTE contar('parada');       -- poucas linhas: usa o índice
EXPLAIN EXECUTE contar('entregue');     -- quase todas: lê a tabela
SET plan_cache_mode = force_generic_plan;
EXPLAIN EXECUTE contar('parada');       -- "metade da tabela": não serve bem a ninguém
```

Com dois valores distintos, o plano genérico supõe 50.000 linhas para qualquer um: o verdadeiro é 100 ou 99.900. É a explicação de "no meu terminal é rápido, na aplicação é lento": no terminal você escreveu o valor, e a aplicação usa parâmetro. Para reproduzir, prepare a consulta e force o modo genérico.

### Que consulta atacar

A mais lenta raramente é a mais cara. O que pesa no banco é **chamadas × tempo médio**, e a extensão `pg_stat_statements` guarda os dois:

| Consulta | Chamadas por segundo | Média | Tempo de banco por segundo |
|---|---|---|---|
| Relatório mensal | 0,001 | 40 s | 0,04 s |
| Buscar sessão | 3.000 | 0,8 ms | **2,4 s** |
| Listar pedidos | 50 | 12 ms | 0,6 s |

A segunda mantém mais de dois núcleos ocupados e nunca apareceria em um registro de "consultas acima de 1 segundo". Ela talvez nem precise ficar mais rápida: precisa ser **chamada menos**.

Compare **diferenças** entre dois instantes, e não os totais desde o último reinício, que escondem o que mudou hoje.

### Por que um plano muda sozinho

Ninguém publicou nada, e a consulta passou de 5 milissegundos para 5 segundos. As causas usuais:

- A tabela cresceu e cruzou o ponto em que outra estratégia **parece** mais barata.
- As estatísticas foram refeitas com outra amostra ou, ao contrário, estão velhas: depois de uma carga grande, rode `ANALYZE` na própria rotina.
- Valores novos. Um filtro por "hoje" pede datas maiores que o máximo conhecido nas estatísticas.
- O banco mudou de versão, ou a consulta passou ao plano genérico.

Guarde os planos lentos automaticamente, com `auto_explain`. Sem o plano **ruim** em mãos, você chega depois, roda a consulta, vê 5 ms e não aprende nada.

### O método

1. Pegue o plano real, com os valores que doem.
2. Leia de **dentro para fora** e ache o primeiro nó em que o estimado difere do real por dez vezes ou mais. Os erros acima dele são consequência.
3. Pergunte por que ele errou: colunas ligadas, valor raro, função na coluna, estatística velha.
4. Corrija a **informação** ou ofereça um índice melhor. Forçar o plano é o último recurso, porque ele congela uma decisão que os dados vão desmentir.

### Pratique

Neste trecho de um plano, onde estão os 2,4 segundos, e qual foi o erro?

```
Nested Loop  (rows=1) (actual rows=48000 loops=1)
  ->  Index Scan on pedidos  (rows=1) (actual rows=48000 loops=1)
  ->  Index Scan on clientes (rows=1) (actual time=0.040..0.050 rows=1 loops=48000)
```

<details><summary>Resposta comentada</summary>

O tempo e as linhas são **por volta**. O nó de baixo parece inocente, com 0,05 ms, mas rodou 48 mil vezes: 48.000 × 0,05 ms dá 2,4 segundos. O erro, porém, não está nele, que estimou 1 e recebeu 1. Está na leitura de `pedidos`, em que se esperava 1 linha e vieram 48 mil. Com a estimativa certa, o banco faria uma junção por hash: leria `clientes` uma vez só. Então a pergunta é por que o filtro de `pedidos` pareceu tão raro. Procure duas condições ligadas entre si, como situação e data de envio. Criar mais um índice em `clientes` não ajudaria: ele já é usado, 48 mil vezes.

</details>

### Cartões

**P:** Por que o banco subestima duas condições ligadas, como cidade e estado?
**R:** Ele multiplica as chances como se fossem independentes. Estatísticas estendidas informam a ligação.

**P:** Quando ORDER BY com LIMIT pequeno pode ser muito lento?
**R:** Quando o banco percorre o índice da ordenação e os acertos não estão espalhados, mas concentrados no fim do caminho.

**P:** Por que uma consulta é rápida no terminal e lenta na aplicação?
**R:** A aplicação pode usar um plano genérico, feito para qualquer valor. Reproduza forçando esse modo.

**P:** Em um plano com laço aninhado, como achar o tempo total de um nó?
**R:** Multiplicando o tempo por volta pelo número de voltas.

**P:** Que consulta otimizar primeiro?
**R:** A de maior produto entre chamadas e tempo médio, e não a mais lenta.

## Versões, travas e filas no banco

"O banco está travado" pode ser três coisas: alguém segura uma trava, as versões antigas não estão sendo limpas ou duas tarefas brigam pela mesma linha. Os sintomas se parecem; os remédios, não.

### Atualizar é escrever de novo

No PostgreSQL, um `UPDATE` não altera a linha. Ele grava outra **versão** e marca a antiga. Assim, quem está lendo não bloqueia quem grava. O endereço físico, `ctid`, mostra isso:

```sql
SELECT ctid, id, total FROM pedidos ORDER BY id;
UPDATE pedidos SET total = 101 WHERE id = 1;
SELECT ctid, id, total FROM pedidos ORDER BY id;

CREATE TABLE contadores (id int PRIMARY KEY, n int NOT NULL);
INSERT INTO contadores SELECT n, 0 FROM generate_series(1, 10000) AS n;
SELECT pg_relation_size('contadores') / 8192 AS blocos;
UPDATE contadores SET n = 1;
UPDATE contadores SET n = 2;
UPDATE contadores SET n = 3;
SELECT pg_relation_size('contadores') / 8192 AS blocos_depois_de_3_atualizacoes;
VACUUM contadores;
SELECT pg_relation_size('contadores') / 8192 AS blocos_depois_da_faxina;
```

As mesmas 10 mil linhas ocupam cerca de quatro vezes mais. A faxina, `VACUUM`, não encolhe o arquivo: ela libera o espaço para **reuso**. Por isso o tamanho deve estabilizar, e não voltar ao mínimo.

### A transação que ninguém vê

A faxina só remove versões que **nenhuma** transação aberta possa precisar. Basta uma, esquecida desde a manhã, para que nada morto depois dela seja removido, em **nenhuma** tabela do banco. Ela pode não travar nem gastar CPU, e não aparece entre as lentas.

Nem toda transação aberta faz isso. No isolamento padrão, a que só leu e está parada não segura a faxina. Seguram a que está com um comando em andamento, a que já **gravou** algo e a que pediu uma fotografia única dos dados, com `REPEATABLE READ`.

```sql trecho
SELECT pid, application_name, state, now() - xact_start AS idade, left(query, 60)
FROM pg_stat_activity
WHERE backend_xmin IS NOT NULL OR backend_xid IS NOT NULL
ORDER BY greatest(age(backend_xmin), age(backend_xid)) DESC LIMIT 5;
```

As fontes comuns: relatório longo, conexão que gravou algo e foi chamar uma API antes de confirmar, terminal de alguém que saiu para almoçar, réplica que avisa a principal do que ainda lê e posição de replicação abandonada. As duas últimas têm visões próprias; olhe-as quando a lista acima vier vazia.

Alerte pela **idade** da transação mais antiga. Configure `idle_in_transaction_session_timeout` e, a partir da versão 17, `transaction_timeout`.

### Ler, calcular, gravar

No isolamento padrão, um `UPDATE` que espera por outro **relê** a linha quando a trava se solta e confere o `WHERE` de novo. Então isto é seguro: `SET n = n - 1 WHERE n >= 1`. E isto não é: ler `n` na aplicação, calcular e gravar o resultado. As saídas:

| Situação | Solução |
|---|---|
| A conta cabe em um comando | Um `UPDATE` com a condição |
| A regra precisa de código, com pouca disputa | Coluna de versão: grave só se ela não mudou, ou refaça |
| A regra precisa de código, com muita disputa | `SELECT ... FOR UPDATE`, com transação curta |
| A regra envolve linhas que ainda não existem | Isolamento serializável, com repetição, ou uma restrição no banco |

A última linha é a que mais escapa: não há como travar o que não existe. "No máximo três reservas por sala" não se resolve com `FOR UPDATE` nas reservas; trave a linha da **sala**.

### Achar quem trava

```sql trecho
SELECT pid, pg_blocking_pids(pid) AS esperando_por, wait_event_type, left(query, 60)
FROM pg_stat_activity
WHERE cardinality(pg_blocking_pids(pid)) > 0;
```

Cinquenta processos esperam uns pelos outros em cadeia. Encerrar os que esperam não resolve: ache a **raiz**, quem bloqueia e não espera ninguém. Muitas vezes ela está parada, no meio de uma transação, sem executar nada.

```mermaid
%% Cem consultas esperam, mas a raiz é uma só: a transação parada no topo.
flowchart TD
  R[Transação parada, sem executar nada] -->|bloqueia| A[Alteração de tabela]
  A -->|bloqueia| C1[Consulta da API]
  A -->|bloqueia| C2[Consulta do painel]
  A -->|bloqueia| C3[Mais 98 consultas]
```

### Uma fila em uma tabela

Uma fila no próprio banco evita um componente a mais e entra na **mesma transação** do pedido. O que a torna viável é `SKIP LOCKED`: cada trabalhador pula o que outro já pegou, em vez de esperar.

```sql
CREATE TABLE envios (
  id int PRIMARY KEY, situacao text NOT NULL DEFAULT 'pendente',
  dono text, vence timestamptz, tentativas int NOT NULL DEFAULT 0);
INSERT INTO envios (id) SELECT generate_series(1, 5);
UPDATE envios SET situacao = 'fazendo', dono = 'w8', vence = now() + interval '1 minute', tentativas = 1 WHERE id = 1;
UPDATE envios SET situacao = 'fazendo', dono = 'w9', vence = now() - interval '1 minute', tentativas = 1 WHERE id = 2;

WITH escolhidos AS (
  SELECT id FROM envios
  WHERE situacao = 'pendente' OR (situacao = 'fazendo' AND vence < now())
  ORDER BY id LIMIT 2
  FOR UPDATE SKIP LOCKED
)
UPDATE envios e
SET situacao = 'fazendo', dono = 'w1', vence = now() + interval '30 seconds', tentativas = tentativas + 1
FROM escolhidos WHERE e.id = escolhidos.id
RETURNING e.id, e.dono, e.tentativas;
```

O envio 2 voltou: `w9` caiu, e o prazo venceu. A transação é curta, e o trabalho acontece **fora** dela. Segurar a trava durante o envio também funcionaria, mas criaria transações longas, o problema da seção anterior.

Três cuidados: um limite de tentativas, para a tarefa que sempre derruba quem a pega; um índice parcial só dos que ainda não terminaram; e faxina mais agressiva nessa tabela, que muda o tempo todo.

### Quando a trava vence

Todo prazo cria uma dúvida: `w9` caiu ou só está **lento**? Se estava lento, volta e grava por cima de quem o substituiu. Ele não tem como saber: a pausa pode ocorrer entre conferir o prazo e gravar. Quem precisa recusar é o **destino**, com um número que só cresce:

```python
class Trava:
    def __init__(self, prazo):
        self.prazo, self.vence, self.ficha = prazo, 0, 0

    def pegar(self, agora):
        if agora < self.vence:
            return None
        self.vence, self.ficha = agora + self.prazo, self.ficha + 1
        return self.ficha

class Destino:
    def __init__(self):
        self.maior, self.valor = 0, None

    def gravar(self, ficha, valor):
        if ficha < self.maior:
            return False                      # quem chega com ficha velha perdeu a vez
        self.maior, self.valor = ficha, valor
        return True

trava, destino = Trava(prazo=30), Destino()
a = trava.pegar(agora=0)                      # A pega e congela por 40 segundos
b = trava.pegar(agora=35)                     # venceu: B pega
print("B grava:", destino.gravar(b, "de B"))
print("A volta e tenta:", destino.gravar(a, "de A"), "| ficou", destino.valor)
```

A ficha só protege se o destino a confere. Ao chamar uma API de terceiros que não aceita ficha, use chave de idempotência; se também não houver, admita que o prazo reduz a chance de duplicar, e não a elimina.

### Pratique

Duas rotinas atualizam saldos em lote, `UPDATE contas SET ... WHERE id IN (...)`, com 500 contas cada. Uma vez por semana, uma delas morre com "deadlock detected". Todas as listas são ordenadas na aplicação. Por que ainda acontece?

<details><summary>Resposta comentada</summary>

Porque a ordem da lista no `IN` não define a ordem em que o banco **trava** as linhas. Ela depende do plano, que pode ler a tabela em sequência em uma rotina e pelo índice na outra. Trave antes, em ordem explícita: `SELECT id FROM contas WHERE id IN (...) ORDER BY id FOR UPDATE`, e só então atualize, na mesma transação. Procure também travas indiretas: gatilhos e chaves estrangeiras tocam outras tabelas. E trate o erro como **normal**: o banco desfez uma das transações para salvar a outra, e a resposta correta é repetir a transação inteira, com uma pequena espera. Lotes menores reduzem a frequência. Aumentar o tempo de detecção só faz as duas esperarem mais.

</details>

### Cartões

**P:** Por que uma transação aberta há horas prejudica o banco, mesmo sem travar nada?
**R:** Se já gravou ou usa uma fotografia única, ela impede a faxina de remover o que morreu depois do seu início, em todas as tabelas.

**P:** O que VACUUM faz com o espaço das versões mortas?
**R:** Libera para reuso dentro da tabela. Em geral, o arquivo não encolhe.

**P:** Para que serve SKIP LOCKED em uma fila?
**R:** Para cada trabalhador pular as tarefas já tomadas, sem esperar por elas.

**P:** Como impedir que um dono de trava vencida grave por cima do novo?
**R:** Com uma ficha crescente, que o destino confere e recusa se for menor que a maior já vista.

**P:** Em uma cadeia de esperas, qual processo importa?
**R:** A raiz: o que bloqueia outros e não espera por ninguém.

## Testes que inventam os casos

A aula de testes mostrou propriedades de uma função. Os defeitos caros, porém, moram em **sequências**: gravar, regravar e só então ler. Ninguém escreve à mão o quarto passo que revela a falha. Dá para fazer a máquina escrever.

### Comparar com um modelo

A receita para qualquer coisa com estado:

1. Escreva um **modelo**: a mesma regra, lenta e óbvia.
2. Sorteie sequências de operações.
3. Aplique cada uma aos dois e compare as respostas.

O cache abaixo parece correto e passaria em uma revisão apressada:

```python
import random
from collections import OrderedDict

class Cache:
    """Guarda os `limite` valores usados por último."""
    def __init__(self, limite):
        self.limite, self.dados = limite, OrderedDict()

    def ler(self, k):
        if k in self.dados:
            self.dados.move_to_end(k)
        return self.dados.get(k)

    def gravar(self, k, v):
        if len(self.dados) >= self.limite:
            self.dados.popitem(last=False)
        self.dados[k] = v

class Modelo:
    """Uma lista, do mais antigo ao mais recente."""
    def __init__(self, limite):
        self.limite, self.lista = limite, []

    def ler(self, k):
        for par in self.lista:
            if par[0] == k:
                self.lista.remove(par)
                self.lista.append(par)
                return par[1]

    def gravar(self, k, v):
        self.lista = [p for p in self.lista if p[0] != k] + [(k, v)]
        self.lista = self.lista[-self.limite:]

def falha(ops):
    a, b = Cache(2), Modelo(2)
    return any(getattr(a, nome)(*args) != getattr(b, nome)(*args) for nome, *args in ops)

def sortear(r):
    return [("ler", r.choice("abc")) if r.random() < .5 else ("gravar", r.choice("abc"), r.randint(0, 9))
            for _ in range(40)]

def encolher(ops):
    i = 0
    while i < len(ops):
        menor = ops[:i] + ops[i + 1:]
        if falha(menor):
            ops, i = menor, 0
        else:
            i += 1
    return ops

semente = next(s for s in range(1000) if falha(sortear(random.Random(s))))
ops = sortear(random.Random(semente))
print("semente", semente, "com", len(ops), "operações")
print(*encolher(ops), sep="\n")
```

Quarenta operações viram **quatro**: grava `c`, grava `b`, grava `b` de novo e lê `c`. Regravar uma chave que já existe expulsa outra sem necessidade. Repare nas escolhas: só três chaves e limite 2. Chaves demais nunca colidem, e é na colisão que o defeito aparece.

### Encolher é metade do valor

Uma falha com 40 passos vai para o fim da lista de tarefas. Com 4, é corrigida no mesmo dia. Bibliotecas como a Hypothesis, em Python, encolhem sozinhas; a ideia vem do QuickCheck, do Haskell. O mesmo princípio serve fora dos testes: reduzir uma consulta, um arquivo de entrada ou uma lista de commits que provoca um erro.

Quando achar uma falha, guarde o caso **encolhido** como teste comum. A semente deixa de servir assim que o gerador muda.

### Explorar a ordem

Em concorrência, a entrada que varia é a **ordem**. Em vez de rodar mil vezes torcendo pela disputa, faça o programa ceder a vez em pontos marcados e percorra todas as ordens:

```python
def historias(passos):
    """Todas as ordens possíveis; passos diz quantos trechos cada tarefa tem."""
    if not any(passos):
        yield ()
    for i, n in enumerate(passos):
        if n:
            for resto in historias(passos[:i] + (n - 1,) + passos[i + 1:]):
                yield (i,) + resto

def sacar(conta, valor):              # em cada yield, outra tarefa pode entrar
    saldo = conta["saldo"]
    yield
    if saldo >= valor:
        conta["saldo"] = saldo - valor
        conta["pago"] += valor
    yield

def rodar(ordem):
    conta = {"saldo": 100, "pago": 0}
    tarefas = [sacar(conta, 80), sacar(conta, 80)]
    for i in ordem:
        next(tarefas[i])
    return conta

ordens = list(historias((2, 2)))
ruins = [o for o in ordens if rodar(o)["pago"] > 100]
print(len(ordens), "ordens;", len(ruins), "pagam mais do que havia")
print(ruins[0], rodar(ruins[0]))
```

Quatro das seis ordens pagam R$ 160 com R$ 100 em conta. O teste não é instável: ou existe uma ordem ruim, ou não existe.

O número de ordens explode. Duas tarefas de 10 passos têm 184.756. Por isso, marque só os pontos que importam, em geral cada acesso a dado compartilhado, e use poucas tarefas: muitas disputas aparecem com duas ou três.

### Simular o mundo inteiro

Leve a ideia adiante: relógio, rede, disco e sorteio passam por interfaces suas, e no teste todos obedecem a **uma semente**. Uma hora de prazos e quedas roda em milissegundos, e qualquer falha se repete exatamente. O FoundationDB ficou conhecido por ser construído assim, desde o começo.

O preço é a disciplina: um único `time.now()` direto, ou uma biblioteca com threads próprias, quebra a repetição. Em um sistema existente, comece pela parte que decide, como a máquina de estados de pagamentos, e deixe a borda de fora.

### Sem saber a resposta certa

Como testar uma busca, um relatório ou um modelo, se ninguém sabe a saída correta? Teste **relações** entre saídas:

- Acrescentar um filtro nunca aumenta o número de resultados.
- O total do ano é a soma dos meses.
- Trocar a ordem das linhas de entrada não muda o relatório.
- Converter o fuso de todos os horários, juntos, não muda as durações.
- A versão nova e a antiga concordam, salvo nas diferenças que você listou.

São os **testes metamórficos**. Cada relação violada é um defeito em algum lugar, mesmo sem saber em qual das duas saídas.

### Conferir uma história

Para dados replicados, a pergunta é outra: a sequência de respostas que os clientes viram **poderia** ter vindo de uma cópia só? Registre o início, o fim e o resultado de cada operação e procure uma ordem que explique tudo, em que cada operação aconteça em algum instante entre seu início e seu fim. Se não existir, o sistema não é linearizável. É o que ferramentas como a Jepsen fazem, provocando falhas de rede enquanto gravam a história. Um dos exercícios desta aula pede esse verificador.

### Onde vale a pena

| Código | Técnica |
|---|---|
| Interpretar formato, cálculo com regras | Propriedades e entradas sorteadas |
| Cache, carrinho, máquina de estados | Modelo com sequências |
| Trava, fila, saldo | Exploração de ordens |
| Consenso, replicação | Simulação e conferência da história |
| Tela que só repassa dados | Nenhuma destas: um teste de exemplo basta |

Na CI, rode pouco a cada mudança, com semente **fixa**, para ninguém ser bloqueado por um defeito que não criou. À noite, rode muito, com sementes novas, e abra uma tarefa a cada falha.

### Pratique

Um carrinho aceita adicionar, remover, aplicar cupom e finalizar. Escreva três propriedades que valham para **qualquer** sequência, e diga que operação você acrescentaria ao sorteio.

<details><summary>Resposta comentada</summary>

(1) O total nunca é negativo, nem com cupom maior que a compra. (2) Adicionar e remover o mesmo item, em seguida, devolve o total anterior, **inclusive o desconto**; muitos carrinhos falham aqui, porque o cupom exigia um valor mínimo e não é reavaliado. (3) Depois de finalizar, nenhuma operação muda o valor cobrado. Repare que nenhuma repete a fórmula do total: uma propriedade que copia a implementação copia os defeitos. Ao sorteio, acrescente o que o usuário não faz, mas o mundo faz: o preço do produto muda, o cupom vence, o estoque acaba e a **mesma** requisição chega duas vezes. É nelas que o carrinho quebra.

</details>

### Cartões

**P:** Como testar algo com estado sem escrever as sequências à mão?
**R:** Sorteando operações e comparando as respostas com um modelo lento e óbvio da mesma regra.

**P:** Por que sortear poucas chaves diferentes?
**R:** Para que as operações colidam. Os defeitos aparecem quando duas delas tocam o mesmo dado.

**P:** Por que explorar as ordens é melhor que repetir o teste mil vezes?
**R:** O resultado não depende de sorte: ou existe uma ordem ruim, e ela é mostrada, ou não existe.

**P:** O que é um teste metamórfico?
**R:** O que verifica relações entre saídas, quando não se sabe a resposta certa de cada uma.

**P:** Que semente usar na CI de cada mudança?
**R:** Uma fixa. As novas rodam à noite, para não bloquear quem não criou o defeito.

## Latência sob carga

Todo serviço é rápido quando está vazio. As decisões importantes aparecem perto do limite, e é lá que a intuição e as ferramentas mais enganam. O método para achar o recurso saturado está na aula de desempenho, em Artigos e fundamentos; aqui, o assunto é **medir e projetar** para a carga.

### A medição que mente

Muitos testes de carga mandam um pedido, esperam a resposta e só então mandam o próximo. Se o servidor congela por 2 segundos, o testador **também para**, e registra um único pedido lento. Os usuários de verdade continuariam chegando.

```python
def percentil(valores, p):
    v = sorted(valores)
    return v[min(len(v) - 1, int(len(v) * p))]

def servico(inicio):
    """1 ms por pedido, mas o servidor congela entre 10 s e 12 s."""
    pronto = inicio + 1
    return max(pronto, 12_001) if 10_000 <= inicio < 12_000 else pronto

def medir(ingenuo, total=20_000, intervalo=10):
    tempos, livre = [], 0
    for previsto in range(0, total, intervalo):
        envio = max(previsto, livre)
        fim = servico(envio)
        tempos.append(fim - (envio if ingenuo else previsto))   # desde quando se conta?
        livre = fim
    return tempos

for nome, ingenuo in (("desde o envio", True), ("desde a hora prevista", False)):
    t = medir(ingenuo)
    print(f"{nome}: p50 {percentil(t, .5)} ms, p99 {percentil(t, .99)} ms, acima de 100 ms: {sum(x > 100 for x in t)}")
```

O mesmo servidor, a mesma pausa: p99 de **1 ms** ou de **1.830 ms**. A diferença se chama **omissão coordenada**. Antes de acreditar em um resultado, pergunte: a ferramenta mantém a taxa de chegada quando o servidor atrasa? O tempo é contado desde a hora em que o pedido **deveria** ter saído?

### A curva que ninguém desenha

Quando as chegadas são irregulares, a espera na fila não cresce em linha reta com o uso. Para um atendente e serviço de 10 ms:

| Uso | Espera média, serviço variável | Espera média, serviço sempre igual |
|---|---|---|
| 50% | 10 ms | 5 ms |
| 80% | 40 ms | 20 ms |
| 90% | 90 ms | 45 ms |
| 95% | 190 ms | 95 ms |

Duas leituras. De 80% para 95%, a carga cresce menos de 20% e a espera quase **quintuplica**. E, com o mesmo uso, tirar a variação do serviço corta a espera pela metade: separar os pedidos pesados dos leves melhora a fila sem comprar nada.

```python
import random

def espera_media(uso, constante, n=100_000):
    r, relogio, livre, soma = random.Random(1), 0.0, 0.0, 0.0
    for _ in range(n):
        relogio += r.expovariate(uso / 10)
        soma += max(0, livre - relogio)
        livre = max(livre, relogio) + (10 if constante else r.expovariate(1 / 10))
    return soma / n

for uso in (.5, .7, .8, .9):
    print(f"uso {uso:.0%}: variável {espera_media(uso, False):.0f} ms, constante {espera_media(uso, True):.0f} ms")
```

Com muitos atendentes em **uma** fila, a curva fica plana por mais tempo e sobe de repente. Por isso uma fila única para dez trabalhadores é melhor que dez filas, e um serviço grande parece ótimo até o minuto em que não está.

### Trabalho que ninguém mais quer

Um pico de dez segundos enche a fila. Atendendo em ordem, cada pedido sai com mais de um segundo de atraso, e o cliente já desistiu. O servidor trabalha a 100% e entrega quase nada:

```python
from collections import deque

def simular(politica, segundos=60):
    """Capacidade de 100 por segundo. Chegam 90; entre 10 s e 20 s, 150. O cliente espera 1 s."""
    fila, uteis = deque(), 0
    for t in range(segundos * 100):                    # um passo = 10 ms = um atendimento
        chegam = 1.5 if 1000 <= t < 2000 else 0.9
        for _ in range(int((t + 1) * chegam) - int(t * chegam)):
            fila.append(t)
        if politica == "descartar vencidos":
            while fila and t - fila[0] >= 100:
                fila.popleft()
        if fila:
            nasceu = fila.pop() if politica == "mais novo primeiro" else fila.popleft()
            uteis += t - nasceu < 100
    return uteis

for politica in ("em ordem", "descartar vencidos", "mais novo primeiro"):
    print(f"{politica}: {simular(politica)} de 6000 respondidos a tempo")
```

Em ordem, só 1.199 de 6.000 servem para alguém, e **40 segundos depois do pico** ainda não se recuperou. Descartando os vencidos, são 5.599. É a mesma máquina.

Então toda fila precisa de tamanho máximo, de prazo e de uma decisão sobre o que descartar. Atender o mais novo primeiro parece injusto, mas em sobrecarga a fila justa é justa com quem já foi embora.

### O prazo viaja junto

Se a tela espera 2 segundos, não faz sentido que o terceiro serviço da cadeia tenha 5. Passe adiante o **tempo que resta**, e não um limite fixo por chamada:

- Cada serviço recebe o prazo, desconta o que gastou e repassa o restante.
- Antes de começar algo caro, confira se ainda há tempo. Se não houver, falhe já.
- Quem cancela avisa os de baixo. A consulta no banco também precisa parar: `statement_timeout`.
- Repetir só se couber no prazo, e em **um** nível da cadeia. Três níveis com três tentativas cada produzem 27 chamadas.

### Atacar a cauda

Uma página que consulta 100 servidores espera pelo mais lento. Se cada um demora 1% das vezes, 63% das páginas demoram. Melhorar a média não ajuda. Uma saída é mandar um **segundo pedido**, a outra cópia, quando o primeiro passa do tempo usual, e ficar com a resposta que chegar antes:

```python
import random

def resposta(r):
    return r.uniform(5, 15) if r.random() < .98 else r.uniform(200, 1000)

def percentil(valores, p):
    v = sorted(valores)
    return v[int(len(v) * p)]

r, n, extras = random.Random(2), 50_000, 0
simples = [resposta(r) for _ in range(n)]
duplo = []
for _ in range(n):
    t = resposta(r)
    if t > 20:                                # demorou mais que o normal: pede a outra cópia
        extras += 1
        t = min(t, 20 + resposta(r))
    duplo.append(t)

for nome, t in (("um pedido", simples), ("com reforço", duplo)):
    print(f"{nome}: p50 {percentil(t, .5):.0f} ms, p99 {percentil(t, .99):.0f} ms")
print(f"pedidos a mais: {extras / n:.1%}")
```

O p99 cai de cerca de 600 ms para 30 ms, com 2% de pedidos a mais. As condições são estritas: a operação pode ser repetida sem dano, a lentidão é de **uma** cópia, e há um teto para os extras. Se todos estão lentos por excesso de carga, o reforço dobra a carga e derruba o que restava.

### Quanto comprar

1. Meça a capacidade de **uma** cópia, com carga realista e taxa fixa, até a latência passar do aceitável. Esse é o limite útil, e não o ponto em que ela cai.
2. Divida o pico previsto por esse limite.
3. Some a folga para perder uma zona inteira. Com três zonas, cada uma deve aguentar metade do total: em dias normais, elas não passam de 67% do limite.
4. Repita a cada trimestre. O código muda, e a capacidade muda junto.

Escalar automaticamente não substitui a folga: máquina nova leva minutos, e o pico leva segundos.

### Pratique

Um serviço usa 60% de CPU, tem p99 de 80 ms e acaba de receber um cliente que aumentará a carga em 50%. O time diz: "vai a 90%, ainda sobra 10%". Responda.

<details><summary>Resposta comentada</summary>

A CPU irá a cerca de 90%, mas a **latência** não cresce na mesma proporção. Pela conta de um atendente, a espera é o uso dividido pela folga: em 60%, 1,5 vez o tempo de serviço; em 90%, 9 vezes, ou seis vezes mais. Com muitos núcleos, a subida vem mais tarde e é mais brusca, então a fórmula serve de alerta, e não de previsão. Há mais dois problemas. Os 60% são uma **média**, talvez de um minuto, e escondem segundos a 95%. E, com 90%, perder uma cópia de cinco leva as outras a 112%: o serviço cai inteiro. Proponha um teste com taxa fixa a 150% do tráfego atual, em uma cópia, e decida pelo p99. Se a resposta tiver de sair hoje, acrescente cópias antes de o cliente entrar.

</details>

### Cartões

**P:** O que é omissão coordenada?
**R:** O testador espera a resposta antes de enviar o próximo pedido e deixa de registrar os que chegariam durante a pausa.

**P:** Por que atender a fila em ordem pode ser péssimo em sobrecarga?
**R:** Os pedidos atendidos já venceram. O servidor trabalha no limite e não entrega nada útil.

**P:** O que passar adiante em uma cadeia de serviços: limite fixo ou tempo restante?
**R:** O tempo restante, descontado o que cada um já gastou.

**P:** Quando mandar um segundo pedido a outra cópia piora tudo?
**R:** Quando todas estão lentas por excesso de carga: o reforço aumenta a carga.

**P:** Com três zonas, até que uso cada uma pode ir em dias normais?
**R:** Até cerca de 67% do limite útil, para que duas absorvam a perda da terceira.

## Mudanças em larga escala

Trocar uma função usada em 3 lugares é refatoração. Trocá-la em 3 mil é um **projeto**, com outra técnica: a mudança não cabe em uma revisão, o código continua mudando enquanto você trabalha, e o risco é parar em 80% para sempre.

Onde mexer primeiro e como trocar um sistema aos poucos estão em Medir a arquitetura que existe e em Integrar com legado. Aqui, o assunto é a execução.

### Abrir uma costura

Código sem testes não se deixa testar, e sem testes ninguém ousa mudá-lo. A saída é a **costura**: o menor ponto em que dá para trocar um comportamento sem editar o resto. Uma função que chama `datetime.now()` ganha um parâmetro com esse valor padrão. Quem já a usa não percebe, e o teste escolhe a data.

Se nem isso for seguro, não altere o bloco: escreva a regra nova em uma função **separada**, testada, e acrescente só a chamada. O arquivo de 4 mil linhas ganha uma linha, e a parte nova nasce limpa.

### Deixar o programa editar

Buscar e substituir confunde `enviar(` com `reenviar(` e se perde em chamadas de várias linhas. Trabalhe sobre a **árvore sintática**, e altere só os trechos necessários, para manter comentários e formatação:

```python
import ast

fonte = '''
enviar(aviso, True, False)      # cobrança
reenviar(aviso, True)
enviar(
    "olá, José", False,
    True,
)
enviar(*argumentos)
'''
PARAMETROS = ["msg", "urgente", "silencioso"]

linhas = [l.encode() for l in fonte.split("\n")]      # as colunas da árvore contam bytes, e não letras
trocas, revisar = [], []
for no in ast.walk(ast.parse(fonte)):
    if isinstance(no, ast.Call) and getattr(no.func, "id", None) == "enviar":
        if any(isinstance(a, ast.Starred) for a in no.args):
            revisar.append(no.lineno)                 # não dá para saber: fica para uma pessoa
            continue
        for nome, arg in list(zip(PARAMETROS, no.args))[1:]:
            trocas.append((arg.lineno - 1, arg.col_offset, nome))

for linha, coluna, nome in sorted(trocas, reverse=True):      # de trás para a frente
    linhas[linha] = linhas[linha][:coluna] + f"{nome}=".encode() + linhas[linha][coluna:]
print(b"\n".join(linhas).decode())
print("revisar à mão, linhas:", revisar)
```

O programa não precisa resolver tudo. Se resolve 95% com certeza e **lista** o resto, 3 mil casos viram 150. O erro grave é o oposto: adivinhar em silêncio.

Publique o programa junto com a mudança. Quem revisa lê o programa e uma amostra do resultado; e, quando aparecer conflito, você **roda de novo** em vez de resolver à mão. Um pedido por dono ou por pasta, cada um válido sozinho.

### Impedir que volte

Enquanto você remove cem usos, os colegas criam vinte. Antes de começar, instale uma **catraca**: um arquivo com a contagem atual por pasta, e uma verificação na CI que recusa aumento e **abaixa o limite** quando o número cai. A regra só anda em um sentido, e o gráfico da contagem vira o acompanhamento do projeto.

A mensagem da catraca precisa dizer o que usar no lugar. Um erro que só proíbe ensina a contornar.

### Comparar com o antigo, a sério

Rodar as duas versões e comparar parece simples até chegarem 40 mil diferenças por dia. O trabalho é **classificar**:

```python
from collections import Counter

def classificar(antigo, novo):
    if antigo == novo:
        return "igual"
    if antigo is None or novo is None:
        return "só um respondeu"
    if {**antigo, "itens": sorted(antigo["itens"])} == {**novo, "itens": sorted(novo["itens"])}:
        return "ordem dos itens"
    if antigo["itens"] == novo["itens"] and abs(antigo["centavos"] - novo["centavos"]) == 1:
        return "arredondamento"
    return "INVESTIGAR"

pares = [
    ({"centavos": 1000, "itens": [1, 2]}, {"centavos": 1000, "itens": [1, 2]}),
    ({"centavos": 1000, "itens": [1, 2]}, {"centavos": 1000, "itens": [2, 1]}),
    ({"centavos": 3333, "itens": [3]}, {"centavos": 3334, "itens": [3]}),
    ({"centavos": 9000, "itens": [4]}, {"centavos": 8100, "itens": [4]}),
    ({"centavos": 500, "itens": [5]}, None),
]
print(*Counter(classificar(a, n) for a, n in pares).items(), sep="\n")
```

Cada classe recebe uma decisão escrita: corrigir o novo, aceitar com o aval do negócio ou **reproduzir** o defeito antigo. A meta não é zero diferença, e sim zero diferença **sem explicação**.

Três armadilhas:

- **Efeitos**: a versão em teste não pode cobrar, enviar nem gravar. Troque as saídas por registros.
- **Tempo**: se as duas leem o banco em instantes diferentes, parte das diferenças é ruído. Dê às duas os **mesmos** dados de entrada.
- **Amostra**: uma semana de março não contém o fechamento do ano nem a nota de devolução. Conte quantos casos de cada tipo raro já passaram.

### Reescrever do zero?

A reescrita completa seduz porque o sistema antigo é visível em seus defeitos, e o novo, só em suas promessas. Ela tende a dar certo quando o sistema é pequeno, tem comportamento bem conhecido e pode ficar congelado. Fora disso, por meses você paga dois sistemas, corre atrás de um alvo que se move e não entrega valor. Prefira fatias que **entram em uso** sozinhas.

Um teste honesto: se o projeto for cancelado na metade, o que sobra é melhor do que o que havia? Se a resposta é não, a ordem das fatias está errada.

### Terminar

A última parte é a mais difícil e a mais adiada: o cliente que não atualiza, o relatório de 2014, o módulo sem dono. Planeje desde o começo:

1. **Defina "pronto" como "apagado"**, e não como "o novo funciona".
2. Faça primeiro uma fatia **até o fim**, com remoção. Ela revela os casos feios enquanto ainda há energia.
3. Desligue por algumas horas, com aviso, antes de remover. Quem depende e não respondeu vai aparecer, e basta religar.
4. Faça você a mudança nos casos dos outros. Pedir a 40 times que migrem custa mais que migrar 40 times.

### Pratique

Uma biblioteca interna de datas precisa sair, porque ignora fuso horário. Há 1.400 usos em 30 repositórios, de 12 times. Monte o plano.

<details><summary>Resposta comentada</summary>

(1) **Pare o crescimento**: catraca nos 30 repositórios, com mensagem apontando a substituta. (2) **Classifique os usos** por programa. É provável que 80% sejam três funções de formatação, em que a troca não muda resultado. (3) O resto é a parte séria: trocar pode **mudar valores**, porque o defeito de fuso já está nos dados gravados. Para esses, rode as duas e classifique as diferenças; talvez a função nova precise de um modo que reproduza o erro, com nome feio, como `ler_data_legada`, para isolar o passado. (4) Leve um repositório pequeno e um difícil até o fim, inclusive removendo a dependência. (5) Gere as mudanças mecânicas você mesmo, um pedido por repositório, e deixe aos times só a revisão. (6) Acompanhe pela contagem, por repositório. O aviso "migrem até junho" por e-mail, sozinho, costuma resultar em 70% e duas bibliotecas para sempre.

</details>

### Cartões

**P:** O que é uma costura em código legado?
**R:** O menor ponto em que se troca um comportamento sem editar o resto, como um parâmetro com valor padrão.

**P:** Por que editar pela árvore sintática, e não por busca de texto?
**R:** Ela distingue nomes parecidos e chamadas de várias linhas, e permite listar os casos que o programa não sabe resolver.

**P:** O que faz uma catraca na CI?
**R:** Recusa aumento do que se quer eliminar e abaixa o limite sempre que o número cai.

**P:** Qual a meta ao comparar a versão antiga com a nova?
**R:** Nenhuma diferença sem explicação. Algumas são aceitas ou reproduzidas de propósito.

**P:** Como definir que uma migração terminou?
**R:** O antigo foi apagado. "O novo funciona" é só o meio.

## Caso resolvido: a lentidão sem culpado

Um incidente de ponta a ponta, em que nenhuma equipe mudou o sistema que caiu. A empresa e os números são **fictícios**; o mecanismo é real, e você pode reproduzi-lo no fim. Antes de cada seção, pare e diga o que faria.

### 14h05: o alerta

O p99 de fechar pedido passou de 180 ms para 2,4 segundos, e 3% das tentativas estouram o prazo. Não houve publicação hoje. O tráfego é o de uma terça comum, perto do pico das 14h.

| Medida | Ontem, 14h | Agora |
|---|---|---|
| Pedidos por segundo | 310 | 305 |
| CPU da aplicação | 40% | 38% |
| CPU do banco, 12 núcleos | 35% | **95%** |
| Conexões em uso, de 100 | 30 | **100** |

A aplicação está esperando, e o banco está ocupado. Não há versão para voltar.

### 14h12: aliviar antes de entender

O time desliga por chave as recomendações e o painel interno, que usam o mesmo banco. A CPU cai para 88%, e os erros, para 0,5%. Ainda está ruim, mas ganharam tempo. Alguém propõe aumentar as conexões de 100 para 300. **Recusado**: o banco já está sem CPU, e mais conexões só trariam mais disputa.

### 14h20: três hipóteses

- **Uma trava.** Descartada em um minuto: ninguém bloqueia ninguém.
- **Um plano que mudou.** É preciso saber qual consulta. Eles comparam dois instantes de `pg_stat_statements`, com um minuto entre eles, e a primeira da lista não é de pedidos. É a que **pega tarefas** na fila de notificações: 200 chamadas por segundo, a 36 ms. Ontem eram 0,3 ms.
- **Mais tráfego.** Descartada: o número de chamadas é o mesmo.

A conta fecha: 200 chamadas de 0,036 segundo, a cada segundo, ocupam **7,2 núcleos**. Somados aos 4,2 de um dia normal, são 11,4 de 12, ou 95%.

### 14h31: o mesmo plano, outro custo

O plano é idêntico ao de ontem: mesmo índice parcial, as mesmas poucas tarefas devolvidas. Então por que cem vezes mais lento? A resposta está nos **blocos lidos**: de 3 para milhares. O índice está cheio de entradas de tarefas já concluídas, que a consulta visita e descarta, uma por uma.

A faxina devia removê-las. Ela **rodou**, há cinco minutos, e o registro diz: 260 mil versões mortas, nenhuma removida, ainda podem ser necessárias.

### 14h36: quem precisa delas?

A consulta das transações mais antigas devolve uma linha que ninguém esperava:

| Aplicação | Aberta desde | Estado |
|---|---|---|
| `exportador-financeiro` | 05h02 | parada, no meio de uma transação |

Nove horas. O exportador não toca na fila, não trava nada e não usa CPU. Mas, enquanto a transação dele existir, nenhuma versão morta depois das 5h02 pode sair, de **nenhuma** tabela. A fila processa só 4 tarefas por segundo. Em nove horas, são 130 mil, com duas versões mortas cada: 260 mil.

```mermaid
%% A cadeia, de cima para baixo. Cada parte funcionava como projetada.
flowchart TD
  E[Exportação aberta desde as 5h] --> F[Faxina não remove versões mortas]
  F --> I[Índice da fila cheio de tarefas concluídas]
  I --> C[Pegar uma tarefa custa cem vezes mais]
  C --> B[CPU do banco no limite]
  B --> P[Conexões presas por mais tempo]
  P --> U([Fechar pedido estoura o prazo])
```

### 14h40: agir

Encerrar a transação perde nove horas de exportação. Eles falam com o financeiro, que confirma: pode refazer à noite. Encerram **aquela** sessão e rodam a faxina na fila. Em dois minutos, pegar uma tarefa volta a 0,3 ms, e o p99, a 180 ms. Às 14h50, religam o que foi desligado, uma coisa por vez.

### Por que hoje, e por que às 14h?

A mudança existiu, em **outro repositório**, na véspera. O exportador lia tudo em uma transação `REPEATABLE READ`, para ter uma fotografia coerente, e levava 40 minutos. Ontem passou a enviar cada lote ao fornecedor **dentro** da mesma transação, e o fornecedor é lento.

E o custo de pegar tarefas subiu cerca de 4 ms por hora, desde as 5h. Às 9h já estava 50 vezes acima do normal, sem ninguém sentir. O problema só apareceu quando o crescimento encontrou o pico do dia, na parte íngreme da curva de espera. O gatilho visível, às 14h, não tinha relação com a causa.

### Reproduzir

Uma transação aberta tem o mesmo efeito sobre as próprias alterações: enquanto ela não termina, nada pode ser limpo.

```sql
CREATE TABLE fila (id int PRIMARY KEY, situacao text NOT NULL, corpo text);
CREATE INDEX fila_pendentes ON fila (id) WHERE situacao = 'pendente';
INSERT INTO fila SELECT n, 'pendente', repeat('x', 100) FROM generate_series(1, 30000) AS n;
VACUUM ANALYZE fila;

EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM fila WHERE situacao = 'pendente' ORDER BY id LIMIT 10;      -- 3 blocos

BEGIN;
UPDATE fila SET situacao = 'feita' WHERE id <= 29000;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM fila WHERE situacao = 'pendente' ORDER BY id LIMIT 10;      -- centenas, para as mesmas 10 linhas
COMMIT;

VACUUM fila;
EXPLAIN (ANALYZE, BUFFERS, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM fila WHERE situacao = 'pendente' ORDER BY id LIMIT 10;      -- 3 de novo
```

O plano é o mesmo nas três vezes. Só `BUFFERS` conta a história.

### O que mudou depois

1. O exportador grava tudo em um arquivo e só depois envia ao fornecedor. Resolve **esta** causa.
2. Um alerta avisa quando uma transação passa de 30 minutos aberta. Pega **qualquer** causa com este mecanismo.
3. Cada usuário do banco tem um limite de duração de transação, maior só para quem justificar. Assim, ninguém depende de alguém ver o alerta.
4. O trabalhador que não acha tarefa espera cada vez mais antes de perguntar de novo. Não fazia sentido haver 200 perguntas por segundo para 4 tarefas.

A primeira ação sozinha seria a resposta fraca: conserta o exportador, e no mês que vem outra transação longa repete o dia. Mover o exportador para uma réplica foi discutido. Ajuda, mas com `hot_standby_feedback` ligado, a réplica **também** segura a faxina da principal.

### O que levar

- "Nada foi publicado" quer dizer "nada **neste** repositório". Um banco compartilhado liga times que não se conhecem.
- Aliviar veio antes de entender, e recusar a solução intuitiva evitou piorar.
- O plano igual não encerrou a investigação: a pergunta seguinte foi **quanto** ele lia.
- A conta de 7,2 núcleos confirmou a causa. Uma explicação que não fecha em números é só uma história.

### Pratique

Na reunião, alguém conclui: "a causa raiz foi o erro de quem mudou o exportador". Outro propõe trocar a fila por um serviço de mensagens. Responda aos dois.

<details><summary>Resposta comentada</summary>

**Ao primeiro**: a mudança foi revisada e aprovada, e nada no repositório avisava que uma transação longa derruba o fechamento de pedidos. Se uma pessoa atenta podia cometer o erro, o sistema permitia o erro. Pergunte por que era possível manter uma transação aberta por nove horas e por que ninguém soube nas primeiras oito. Essas respostas geram ações; a culpa gera silêncio no próximo incidente. **Ao segundo**: a fila foi onde a dor apareceu, mas qualquer tabela muito alterada, como sessões ou estoque, sofreria igual. Trocar a fila custa meses, perde a gravação na mesma transação do pedido e deixa o mecanismo intacto. Pode ser uma boa ideia por outros motivos, com outra análise. Um incidente recente é um péssimo argumento para um projeto que já se queria fazer.

</details>

### Cartões

**P:** O plano é o mesmo, mas a consulta ficou cem vezes mais lenta. O que olhar?
**R:** Os blocos lidos. O índice pode estar cheio de versões mortas, visitadas e descartadas.

**P:** Como uma transação parada em um sistema derruba outro?
**R:** Ela impede a faxina em todo o banco. Versões mortas se acumulam nas tabelas mais alteradas de todos.

**P:** Por que não aumentar as conexões quando o banco está sem CPU?
**R:** O recurso escasso é a CPU. Mais conexões só aumentam a disputa por ela.

**P:** Como confirmar que a causa encontrada explica o incidente?
**R:** Fazendo a conta: chamadas vezes duração deve dar a carga observada.
