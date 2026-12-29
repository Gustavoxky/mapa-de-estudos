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
