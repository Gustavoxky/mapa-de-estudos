# Artigos e fundamentos explicados

## Dynamo e DynamoDB: quinze anos de lições

Dois artigos da Amazon, de 2007 e 2022, contam a mesma história com finais diferentes. Lidos juntos, mostram como um projeto amadurece.

### Dynamo, 2007

**Problema.** O carrinho de compras precisava aceitar escritas *sempre*, mesmo com máquinas e centros de dados falhando. Recusar um "adicionar ao carrinho" custava vendas.

**Decisão central.** Em vez de impedir conflitos na escrita, aceitá-los e resolvê-los **na leitura**. A responsabilidade pela fusão vai para a aplicação, que conhece o significado do dado.

As peças:

- **Quórum frouxo**: se um nó responsável está fora, outro recebe a escrita em seu lugar, com um bilhete indicando o dono. Quando o dono volta, a escrita é entregue. O nome é *hinted handoff*.
- **Relógios vetoriais**: cada versão leva contadores por nó. Se todos os contadores de A são menores ou iguais aos de B, B substitui A. Se nenhum domina, houve escritas simultâneas, e as duas versões são devolvidas.

```
D1 [X:1]
D2 [X:2]                 sucede D1
D3 [X:2, Y:1]            sucede D2
D4 [X:2, Z:1]            sucede D2
D3 e D4: nenhuma domina → a aplicação funde → D5 [X:3, Y:1, Z:1]
```

- **Árvores de Merkle**: réplicas comparam o resumo da raiz e descem só pelos ramos diferentes, transferindo o mínimo.
- **Fofoca**: a lista de membros se espalha entre pares, sem coordenador.

**O detalhe esquecido.** As metas usavam o percentil **99,9**, não a média, porque os clientes com mais histórico eram os mais lentos e os mais valiosos.

**O preço.** Fundir carrinhos por união faz itens removidos **reaparecerem**. O artigo admite isso. A disponibilidade foi comprada com uma anomalia visível.

### O que mudou até 2022

O DynamoDB guarda o nome e quase nada da arquitetura. Cada partição tem um grupo de réplicas com **líder eleito por Multi-Paxos**. Escritas passam pelo líder, leituras fortes também. Os conflitos expostos à aplicação desapareceram.

Por quê? A maioria das equipes não queria escrever código de fusão. Também não queria operar o próprio cluster. **Simplicidade para quem usa venceu flexibilidade.**

Lições de operação do artigo de 2022:

1. **Capacidade por partição era uma armadilha.** Dividir a cota igualmente entre partições falha, porque o tráfego é desigual. A solução evoluiu até um controle de admissão **global**, por tabela, com fichas distribuídas.
2. **Réplicas só de log.** Quando uma réplica morre, copiar os dados leva minutos. Acrescentar uma que guarda só o log recente leva segundos e devolve a durabilidade.
3. **Falha cinza.** Um nó que perde contato com o líder pergunta aos outros se eles também perderam, antes de iniciar uma eleição desnecessária.
4. **Cache que não esconde carga.** O cache de metadados consulta a origem mesmo quando acerta, de modo que a carga na origem seja constante e uma perda do cache não derrube nada.

### A suposição que não vale para você

Dynamo supunha engenheiros capazes de definir a fusão de cada tipo de dado, dentro de uma empresa. Se o seu dado é um saldo, união não faz sentido, e a arquitetura não serve.

### Pratique

Defina a fusão correta para: conjunto de etiquetas com remoção, texto de um campo, contador de curtidas.

<details><summary>Resposta comentada</summary>

**Etiquetas**: união ressuscita removidas. Guarde as remoções como registros, associadas às adições que elas viram; uma adição simultânea sobrevive. **Texto**: não há fusão automática correta em geral; mostre as duas versões ou use edição colaborativa por operações. **Contador**: um total por réplica, e a fusão toma o maior valor *de cada réplica*; o resultado é a soma. Tomar o maior total perderia curtidas. O padrão: a fusão precisa dar o mesmo resultado em qualquer ordem e com repetições.

</details>

### Cartões

**P:** Onde o Dynamo de 2007 resolvia conflitos?
**R:** Na leitura, com fusão feita pela aplicação, para que escritas fossem sempre aceitas.

**P:** O que dois relógios vetoriais sem dominância indicam?
**R:** Escritas simultâneas: nenhuma versão conhecia a outra.

**P:** Por que o cache de metadados do DynamoDB consulta a origem mesmo quando acerta?
**R:** Para manter a carga da origem constante e sobreviver à perda do cache.

## Spanner: usar o tempo como prova

### O problema

Um banco espalhado pelo mundo quer que a ordem das transações respeite a realidade: se T1 terminou **antes** de T2 começar, ninguém pode ver T2 sem T1. Isso se chama **consistência externa**. Relógios de máquinas diferentes divergem, então carimbar com a hora local não garante nada.

### A ideia

Não fingir que o relógio é exato. **Expor o erro.** A interface TrueTime não devolve um instante, e sim um intervalo que contém a hora verdadeira:

```
TT.now() → [cedo, tarde]
```

GPS e relógios atômicos em cada centro de dados mantinham a incerteza em poucos milissegundos.

### A espera

Ao confirmar, o líder escolhe o carimbo `s = TT.now().tarde` e **espera** até que `TT.now().cedo > s`. Só então libera o resultado. A incerteza vira latência.

### Por que funciona

Quatro passos bastam para a prova:

1. T1 só termina depois da espera, então a hora real do fim de T1 é maior que `s1`.
2. T2 começa depois do fim de T1.
3. T2 escolhe `s2 = tarde`, que nunca é menor que a hora real daquele momento.
4. Logo `s1 < fim de T1 ≤ início de T2 ≤ s2`. A ordem dos carimbos segue a ordem real.

Repare onde a prova usa cada peça: o passo 1 usa a espera, e o 3 usa a garantia do intervalo. Se um relógio mentir sobre a própria incerteza, tudo cai em silêncio.

### O que se ganha

Leituras de uma fotografia global, sem travas, em qualquer réplica atualizada até o carimbo escolhido. Transações entre partições usam confirmação em duas fases, mas cada participante é um **grupo Paxos**, e não uma máquina. O defeito clássico das duas fases, a queda do coordenador, deixa de ser fatal.

### A lição de projeto

Quase todo sistema esconde a incerteza. O Spanner a colocou no **tipo de retorno**, e com isso ela pôde ser usada em uma prova. Procure outras incertezas escondidas: a idade de um cache, a confiança de um modelo, o atraso de uma réplica.

### A suposição que não vale para você

Relógios com erro garantido e pequeno. Sem essa infraestrutura, bancos como o CockroachDB usam relógios híbridos e limites de desvio configurados, com garantias um pouco diferentes. Serviços de tempo dos provedores de nuvem vêm reduzindo essa distância.

### Pratique

Se a incerteza média for de 4 ms, qual o limite de transações por segundo que alteram **a mesma linha**?

<details><summary>Resposta comentada</summary>

O carimbo fica no fim do intervalo, e é preciso que o começo o ultrapasse: a espera é de cerca de **duas vezes** a incerteza, 8 ms. Se a trava é mantida durante a espera, são no máximo por volta de 125 transações por segundo naquela linha. Na prática, parte da espera se sobrepõe à comunicação do Paxos. A vazão **total** não sofre o mesmo limite, porque linhas diferentes esperam em paralelo. Uma linha muito disputada é um problema de modelagem, não de máquina.

</details>

### Cartões

**P:** O que o TrueTime devolve?
**R:** Um intervalo que contém a hora verdadeira, com a incerteza explícita.

**P:** Por que o Spanner espera antes de liberar uma transação?
**R:** Para garantir que o carimbo já esteja no passado para todos, fazendo a ordem dos carimbos seguir a ordem real.

**P:** Por que a queda do coordenador não é fatal no Spanner?
**R:** Coordenador e participantes são grupos Paxos replicados, não máquinas isoladas.

## Por que o Raft é seguro

Esta aula acompanha o laboratório 3. Saber as regras permite implementar; saber a **prova** permite modificar sem quebrar.

### A propriedade

Se uma entrada foi confirmada, ela estará no log de todo líder futuro. Daí decorre o resto: nenhum nó aplica comandos diferentes na mesma posição.

### Ingrediente 1: maiorias se cruzam

Duas maiorias quaisquer do mesmo grupo têm ao menos um membro em comum. Confirmação exige maioria, eleição também. Portanto, existe sempre uma **testemunha**: um nó que guardou a entrada *e* votou no novo líder.

```mermaid
%% Cinco nós: a maioria que confirmou a entrada e a que elegeu o líder se cruzam no nó 3, a testemunha.
flowchart TD
  E([Entrada confirmada]) --> N1[Nó 1]
  E --> N2[Nó 2]
  E --> N3[Nó 3: testemunha]
  N3 <--- V([Voto no novo líder])
  N4[Nó 4] <--- V
  N5[Nó 5] <--- V
```

### Ingrediente 2: logs que coincidem uma vez coincidem para trás

Se dois logs têm uma entrada com o mesmo índice e termo, todo o prefixo é igual. Prova por indução: um líder cria só uma entrada por índice em seu termo, e o seguidor só aceita entradas novas se a anterior conferir.

### Ingrediente 3: o voto exige log em dia

O nó recusa candidatos com log menos atualizado que o seu. Compara-se primeiro o **termo da última entrada** e só depois o tamanho.

### O argumento

Suponha que a entrada E, criada e confirmada no termo T, falte no log de um líder posterior. Tome o **primeiro** termo U em que isso ocorre.

1. A testemunha guardou E e depois votou no líder de U. Ela ainda tinha E ao votar, pois todos os líderes intermediários tinham E e não a apagariam.
2. Como votou, o log do candidato era ao menos tão atual quanto o dela.
3. *Se os últimos termos são iguais*, o log do candidato é ao menos tão longo; pelo ingrediente 2, contém E. Contradição.
4. *Se o último termo do candidato é maior*, essa entrada foi criada por um líder entre T e U, que tinha E, já que U é o primeiro sem ela. Pelo ingrediente 2, o candidato também tem E. Contradição.

### A regra que parece exagero

Um líder só confirma **por contagem** entradas do próprio termo. O argumento acima começa com "E criada e confirmada no termo T". Se uma entrada antiga pudesse ser confirmada por contagem em um termo posterior, um nó com última entrada de termo intermediário ainda poderia vencer a eleição e apagá-la. É a figura 8 do artigo. Ao confirmar uma entrada do termo atual, as anteriores vão junto, com segurança.

### Segurança e progresso

A segurança **não** depende de tempo: relógios podem ser péssimos. O progresso depende: sem algum período de rede estável, eleições podem se repetir para sempre. Um resultado de 1985, de Fischer, Lynch e Paterson, mostra que nenhum algoritmo determinístico garante consenso em um sistema totalmente assíncrono com sequer uma falha. O Raft não contorna isso; ele abre mão da garantia de progresso nos períodos ruins, nunca da segurança.

### Pratique

Alguém propõe: "para acelerar, o voto não precisa ir ao disco antes da resposta". Construa a sequência que quebra o sistema com três nós.

<details><summary>Resposta comentada</summary>

A pede voto a C no termo 5; C concede, responde e cai antes de gravar. A tem maioria com A e C, e vira líder. C reinicia sem lembrar do voto. B, que não ouviu falar de A, pede voto no termo 5; C concede. B também tem maioria: **dois líderes no termo 5**. Cada um pode confirmar uma entrada diferente na mesma posição. Note que o ingrediente 1 falhou: a testemunha existe, mas perdeu a memória.

</details>

### Cartões

**P:** Por que duas maiorias são centrais na prova do Raft?
**R:** Sempre têm um membro em comum: uma testemunha que guardou a entrada confirmada e votou no novo líder.

**P:** Como o Raft compara dois logs na eleição?
**R:** Primeiro o termo da última entrada; em caso de empate, o tamanho.

**P:** O Raft depende de relógios para ser seguro?
**R:** Não. O tempo afeta só o progresso, nunca a segurança.

## Serializabilidade sem bloquear leitores

Esta aula aprofunda o laboratório 2 e explica as ideias usadas pelo nível `SERIALIZABLE` do PostgreSQL desde a versão 9.1.

### Dependências formam um grafo

Entre duas transações podem existir três tipos de aresta:

| Aresta | Significado |
|---|---|
| T1 → T2 por escrita-leitura | T2 leu o que T1 escreveu |
| T1 → T2 por escrita-escrita | T2 sobrescreveu T1 |
| T1 → T2 por **leitura-escrita** | T1 leu uma versão **anterior** à que T2 escreveu |

Uma história é serializável quando esse grafo **não tem ciclo**. Qualquer ordenação do grafo é uma ordem serial válida.

### O que a fotografia já impede

Com leitura por fotografia, as duas primeiras arestas sempre apontam de quem confirmou antes para quem começou depois. Só a terceira pode ligar transações **simultâneas** e, em certo sentido, "voltar no tempo". Todo ciclo precisa dela.

### A estrutura perigosa

O resultado que tornou a técnica prática: em isolamento por fotografia, todo ciclo contém duas arestas leitura-escrita **seguidas**, entre transações simultâneas:

```
T1 ──leitura-escrita──► T2 ──leitura-escrita──► T3
```

e T3 é a primeira das três a confirmar. T2 é o **pivô**. Em vez de procurar ciclos completos, basta vigiar pivôs e cancelar alguém.

Isso gera falsos alarmes: a estrutura pode existir sem ciclo. É a troca feita de propósito: verificação barata, alguns cancelamentos a mais, nunca uma anomalia.

### Na prática

- O banco registra o que foi **lido**, inclusive faixas de índice, para perceber inserções que mudariam a resposta.
- Se a memória aperta, junta registros finos em grossos, da linha para a página e da página para a tabela. Continua correto, com mais falsos alarmes.
- Marque transações de leitura como `READ ONLY`; elas exigem bem menos controle.
- A aplicação **precisa** repetir a transação inteira ao receber o erro `40001`, incluindo as leituras e as decisões.

### A validação do laboratório

A solução de referência cancela quando algo lido mudou. É mais simples e mais severa: uma única aresta já causa cancelamento. Funciona bem com pouca disputa e desperdiça trabalho com muita.

### Pratique

T1 lê X e escreve Y. T2 lê Y e escreve Z. São simultâneas, e nenhuma outra existe. A história é serializável? A referência do laboratório cancela alguém?

<details><summary>Resposta comentada</summary>

T2 leu Y antes da escrita de T1: há a aresta T2 → T1 e nenhuma outra. Sem ciclo, é serializável na ordem **T2, T1**. Na referência, depende de quem confirma primeiro. Se T2 confirma antes, nada que T1 leu mudou, e as duas passam. Se T1 confirma antes, Y mudou depois da leitura de T2, e T2 é cancelada **sem necessidade**. A técnica do PostgreSQL deixaria passar, porque só existe uma aresta desse tipo. Esse é o ganho que a primeira extensão do laboratório pede para medir.

</details>

### Cartões

**P:** Quando uma história de transações é serializável?
**R:** Quando o grafo de dependências entre as transações não tem ciclo.

**P:** O que é a estrutura perigosa no isolamento por fotografia?
**R:** Duas arestas leitura-escrita seguidas entre transações simultâneas, com a do fim confirmando primeiro.

**P:** O que a aplicação deve repetir após um erro 40001?
**R:** A transação inteira, com leituras e decisões, e não só o último comando.

## O log como estrutura de dados

### A virada de 1991

Rosenblum e Ousterhout notaram uma mudança: com mais memória, as leituras seriam atendidas pelo cache, e o disco passaria a receber sobretudo **escritas**. Escritas pequenas e espalhadas desperdiçavam quase todo o tempo movendo a cabeça de leitura. A proposta: gravar tudo, dados e metadados, em sequência, em segmentos grandes. O log deixa de ser um auxiliar e passa a **ser** o armazenamento.

### O problema que sobra: limpeza

Segmentos antigos acumulam dados mortos. Para recuperar um segmento com fração `u` de dados vivos, é preciso ler tudo, regravar `u` e só então ganhar `1 − u` de espaço. O custo por byte novo:

```
custo = (1 + u + (1 − u)) / (1 − u) = 2 / (1 − u)

u = 0,2 → 2,5
u = 0,5 → 4
u = 0,8 → 10
```

A 80% de ocupação, cada byte novo custa dez de tráfego. Essa curva reaparece em **SSDs**, em bancos do tipo LSM e na coleta de lixo por cópia. É um dos gráficos mais úteis da computação.

### Quente e frio

Limpar sempre o segmento mais vazio parece ótimo e não é. Dados **frios** mudam pouco: espaço liberado ali dura muito. Dados **quentes** morrem sozinhos: vale esperar. O artigo escolhe pela relação:

```
benefício / custo = (1 − u) × idade / (1 + u)
```

O resultado é uma separação em dois grupos: segmentos frios bem cheios e quentes quase vazios. **Separar por tempo de vida** é o princípio, e também explica a coleta de lixo por gerações.

### As três amplificações

Estruturas LSM herdam o log e ordenam os dados em níveis. Todo projeto escolhe entre:

- **Escrita**: bytes gravados por byte recebido.
- **Leitura**: quantos lugares consultar por busca.
- **Espaço**: bytes ocupados por byte útil.

Não é possível minimizar as três. Compactar mais melhora leitura e espaço e piora escrita. Pergunte de um banco: *qual das três ele sacrifica, e isso combina com a minha carga?*

### Pratique

Um SSD quase cheio ficou muito mais lento em escritas aleatórias, sem defeito algum. Explique com a fórmula e proponha duas correções.

<details><summary>Resposta comentada</summary>

O SSD não sobrescreve no lugar: grava em páginas livres e limpa blocos inteiros. Quase cheio, os blocos têm `u` alto, e o custo de limpeza dispara. Correções: deixar espaço livre, fisicamente reservado, o que baixa `u`; e avisar o que foi apagado, com TRIM, para que dados mortos não contem como vivos. Uma terceira: gravar em sequência e apagar em grandes blocos, de modo que os dados morram juntos. É por isso que estruturas em log combinam bem com SSDs, desde que as duas camadas não façam a mesma limpeza em dobro.

</details>

### Cartões

**P:** Qual o custo de limpeza de um log com fração u de dados vivos?
**R:** 2 / (1 − u). A 80% de ocupação, dez vezes.

**P:** Quais são as três amplificações de um armazenamento?
**R:** De escrita, de leitura e de espaço. Não dá para minimizar todas.

**P:** Por que separar dados quentes e frios?
**R:** Dados com tempo de vida parecido morrem juntos, e a limpeza encontra segmentos quase vazios.

## A máquina por baixo do código

Dois programas com a mesma complexidade podem diferir dez vezes em velocidade. A explicação quase sempre é **memória**.

### A hierarquia

Valores aproximados, que variam por processador:

| Nível | Tamanho | Acesso |
|---|---|---|
| Registrador | Centenas de bytes | Menos de 1 ciclo |
| L1 | 32 a 192 KB | 3 a 5 ciclos |
| L2 | 0,5 a 16 MB | 12 a 20 ciclos |
| L3 | Dezenas de MB | 40 a 80 ciclos |
| Memória | GB | 200 a 400 ciclos |

Uma falha até a memória custa o tempo de centenas de operações simples.

### Linhas de cache

A memória é trazida em blocos, em geral de **64 bytes** (128 nos processadores da Apple). Ler um inteiro traz os vizinhos de graça. Por isso:

```c
// matriz n × n guardada por linhas
for (i = 0; i < n; i++)
    for (j = 0; j < n; j++)
        soma += m[i][j];    // vizinhos: uma falha a cada 16 inteiros

for (j = 0; j < n; j++)
    for (i = 0; i < n; i++)
        soma += m[i][j];    // salta uma linha inteira: até uma falha por acesso
```

A mesma soma, com grande diferença em matrizes que não cabem no cache.

### Três consequências de projeto

1. **Vetor contíguo vence lista encadeada** quase sempre. Além da vizinhança, o processador prevê acessos em sequência e busca antes. Em uma lista, cada endereço só é conhecido depois de ler o anterior.
2. **Separe campos quentes de frios.** Se o laço usa só o preço, um vetor de preços traz 16 por linha de cache; um vetor de objetos de 200 bytes traz menos de um.
3. **Falso compartilhamento.** Duas threads alteram variáveis diferentes na *mesma linha*. Os núcleos disputam a linha, e o programa paralelo fica mais lento que o sequencial. Alinhe os dados de cada thread em linhas próprias.

### Desvios

O processador aposta no resultado de cada `if` e segue adiante. Errar custa de 10 a 20 ciclos. Desvio previsível é quase gratuito; aleatório é caro. Daí o caso famoso em que **ordenar** os dados antes acelera um filtro.

### Paralelismo dentro de um núcleo

Instruções independentes correm juntas. Uma cadeia de dependência, como `x = f(x)`, é o que limita. Quebrar uma soma em quatro acumuladores permite que o hardware avance em paralelo; em ponto flutuante, muda a ordem das somas e, com ela, o último dígito. Por isso o compilador não faz isso sozinho.

### Pratique

Dois contadores, um por thread, em `long c[2]`. Com duas threads ficou mais lento que com uma. Confirme e corrija.

<details><summary>Resposta comentada</summary>

Os dois ocupam 16 bytes vizinhos, na mesma linha. **Confirmar**: meça falhas de cache com `perf c2c` no Linux, ou afaste os contadores e compare. **Corrigir**: conte em uma variável local e grave uma vez no fim; é melhor do que alinhar, porque elimina quase todas as escritas compartilhadas. Se o valor precisa ser visível durante a execução, alinhe cada contador ao tamanho da linha. O princípio vale para sistemas distribuídos: **some localmente e combine raramente**.

</details>

### Cartões

**P:** Por que percorrer uma matriz por colunas pode ser muito mais lento?
**R:** Em armazenamento por linhas, cada acesso cai em outra linha de cache e desperdiça os vizinhos carregados.

**P:** O que é falso compartilhamento?
**R:** Threads alterando variáveis diferentes na mesma linha de cache, o que obriga os núcleos a disputá-la.

**P:** Por que ordenar dados pode acelerar um filtro?
**R:** O desvio se torna previsível, e o processador erra menos apostas.

## A matemática que move o aprendizado

Esta aula acompanha o laboratório 4. Três ideias sustentam quase todo o treinamento de modelos.

### 1. Aprender é tornar os dados prováveis

O modelo dá probabilidades. Queremos parâmetros que deem **alta probabilidade ao que aconteceu**. Multiplicar milhões de números pequenos zera no computador; o logaritmo transforma produto em soma, e o sinal negativo transforma maximizar em minimizar:

```
perda = − média de log p(resposta correta)
```

É a **entropia cruzada**. Não é uma escolha arbitrária: surge da máxima verossimilhança. Do mesmo modo, supor ruído gaussiano leva ao **erro quadrático**. Toda função de perda esconde uma hipótese sobre o ruído.

### 2. Um gradiente bonito

Um classificador produz notas `z`; o softmax as transforma em probabilidades:

```
p_i = exp(z_i) / Σ exp(z_j)
```

Com a resposta correta `c`, a perda é `−z_c + log Σ exp(z_j)`. Derivando em relação a `z_i`, a primeira parte dá −1 quando i = c, e a segunda dá exatamente `p_i`:

```
∂perda/∂z_i = p_i − y_i        y_i = 1 se i = c, senão 0
```

**O erro é a diferença entre o previsto e o real.** Exemplo com z = (2, 1, 0) e resposta 0:

```
p         = (0,665  0,245  0,090)
perda     = −ln 0,665 = 0,408
gradiente = (−0,335  0,245  0,090)     soma zero
```

A nota certa sobe, as outras descem, em proporção à confiança indevida.

### 3. Descer sem cair

`θ ← θ − η × gradiente`. Em uma tigela de curvatura `λ`, cada passo multiplica a distância ao mínimo por `(1 − ηλ)`:

- entre 0 e 1: aproxima-se suavemente;
- entre −1 e 0: oscila e converge;
- além de −1, quando `η > 2/λ`: **diverge**.

Com várias direções, a de maior curvatura limita o passo e a de menor fica lenta. A razão entre elas é o **número de condição**. Normalização, inércia e métodos adaptativos são respostas a esse mesmo desequilíbrio.

### Por que o ruído ajuda

Calcular o gradiente em um pequeno lote dá uma estimativa sem viés, com ruído. O desvio cai com a **raiz** do tamanho do lote: quatro vezes mais dados reduzem o ruído só à metade. Por isso, muitos passos baratos costumam vencer poucos passos exatos.

### Pratique

Um classificador de mil classes começa com pesos aleatórios pequenos. Que perda você espera no primeiro passo? E se aparecer 25?

<details><summary>Resposta comentada</summary>

Sem saber nada, as probabilidades ficam próximas de 1/1000: a perda é ln(1000) ≈ **6,9**. Se aparece 25, o modelo está muito confiante *e errado* antes de aprender: notas iniciais grandes demais, por escala ruim da última camada ou entradas sem normalização. Conferir a perda inicial contra o valor teórico leva dez segundos e pega muitos erros. É a mesma regra da pesquisa: tenha sempre um caso com resposta conhecida.

</details>

### Cartões

**P:** De onde vem a entropia cruzada?
**R:** Da máxima verossimilhança: minimizar o log negativo da probabilidade dada à resposta correta.

**P:** Qual o gradiente da entropia cruzada em relação às notas do softmax?
**R:** Probabilidade prevista menos o alvo: p − y.

**P:** Qual a perda inicial esperada com mil classes?
**R:** ln(1000), cerca de 6,9.

**P:** Quando a descida do gradiente diverge em uma tigela de curvatura λ?
**R:** Quando o passo passa de 2/λ.

## Criptografia aplicada

Os algoritmos modernos quase nunca são quebrados. O **uso** deles é. Esta aula trata dos erros de uso. Para os algoritmos em si, e para o que mudou em dezembro de 2026, siga para a trilha Pesquisa e criação, da aula 11 em diante.

### Que propriedade você quer?

| Necessidade | Ferramenta | Erro comum |
|---|---|---|
| Ninguém lê | Cifra | Achar que ela também impede alteração |
| Ninguém altera sem ser notado | MAC ou assinatura | Usar um hash sem chave |
| Ler **e** alterar | Cifra autenticada (AES-GCM, ChaCha20-Poly1305) | Repetir o nonce |
| Provar autoria a terceiros | Assinatura | Usar MAC: quem verifica também pode criar |
| Guardar senha | Argon2id | Hash rápido |
| Derivar chaves | HKDF | Reusar a mesma chave para tudo |

### Por que cifrar não basta

Cifras de fluxo combinam a mensagem com uma sequência secreta por XOR. Trocar um bit do texto cifrado troca **o mesmo bit** do original. Quem conhece o formato altera um valor sem saber a chave. A cifra autenticada recusa qualquer alteração antes de devolver dados.

### O nonce

Nonce é um número usado **uma única vez** com a mesma chave. Se ele se repete, a sequência secreta se repete:

```
c1 = m1 ⊕ s
c2 = m2 ⊕ s
c1 ⊕ c2 = m1 ⊕ m2      a chave desapareceu
```

Em AES-GCM é pior: a repetição também permite forjar mensagens. Com nonce **aleatório** de 96 bits, a recomendação é não passar de 2³² mensagens por chave. Alternativas: contador persistente, ou XChaCha20, com nonce de 192 bits. Máquinas virtuais restauradas de uma cópia podem repetir contadores.

### Dados associados

A cifra autenticada aceita dados que não são cifrados, mas ficam **vinculados**. Inclua neles o contexto, como `cliente=42;campo=cpf`. Sem isso, alguém com acesso ao banco copia o valor cifrado de uma linha para outra, e ele decifra sem erro.

### Troca de chaves

Diffie-Hellman permite combinar um segredo em canal aberto, mas não diz **com quem**. Sem autenticação, alguém no meio faz duas trocas. O TLS resolve com certificados. Chaves temporárias por sessão dão **sigilo futuro**: roubar a chave do servidor amanhã não abre as conversas gravadas hoje.

### Cifra em envelope

Cada objeto tem sua chave de dados; ela é cifrada por uma chave mestra, que nunca sai do serviço de chaves. Rotacionar a mestra exige recifrar só chaves pequenas. Apagar a chave de um objeto equivale a apagá-lo, mesmo em cópias antigas.

```mermaid
%% Duas camadas de chave: a mestra nunca sai do serviço, e trocá-la não exige recifrar os objetos.
flowchart TD
  M[Chave mestra: não sai do serviço] -->|cifra| K1[Chave do objeto 1]
  M -->|cifra| K2[Chave do objeto 2]
  K1 -->|cifra| O1[(Objeto 1)]
  K2 -->|cifra| O2[(Objeto 2)]
```

### Regra de ouro

Use bibliotecas de alto nível, como libsodium ou Tink. Se você precisa escolher modo, preenchimento e nonce, está em um nível baixo demais. Compare códigos de autenticação em **tempo constante**.

### Pratique

Um sistema cifra o papel do usuário em um cookie com AES-CTR, sem mais nada. O que está errado, e qual a correção?

<details><summary>Resposta comentada</summary>

Cifrou para obter **integridade**, e a cifra dá sigilo. Quem sabe onde está o texto pode alterá-lo mudando bits. Correção mínima: cifra autenticada, com o id do usuário e a validade nos dados associados. Correção melhor: não colocar o papel no cookie. Guarde só um identificador de sessão aleatório e consulte o papel no servidor, o que também permite revogar na hora. A boa pergunta de criptografia muitas vezes é *por que este dado está nas mãos do cliente?*

</details>

### Cartões

**P:** O que acontece ao repetir o nonce em uma cifra de fluxo?
**R:** O XOR dos textos cifrados revela o XOR das mensagens, sem a chave.

**P:** Para que servem dados associados em cifra autenticada?
**R:** Vincular o contexto ao texto cifrado, impedindo que ele seja movido para outro lugar.

**P:** Por que um MAC não prova autoria a terceiros?
**R:** Quem verifica tem a mesma chave e também poderia tê-lo criado.

**P:** O que é sigilo futuro?
**R:** Roubar a chave de longo prazo não permite decifrar sessões antigas gravadas.

## Segurança de memória

Uma parte grande das falhas graves em navegadores, kernels e bibliotecas em C e C++ vem de erros de memória. Entender o mecanismo ajuda a defender, a priorizar e a escolher tecnologia.

### Dois tipos de erro

- **Espacial**: acessar fora dos limites do objeto.
- **Temporal**: acessar um objeto já liberado, o *use-after-free*.

```c
void copiar(const char *entrada) {
    char nome[16];
    strcpy(nome, entrada);              // sem limite: erro espacial
}

int copiar_seguro(const char *entrada) {
    char nome[16];
    int n = snprintf(nome, sizeof nome, "%s", entrada);
    if (n < 0 || (size_t)n >= sizeof nome) return -1;   // truncou: recuse
    return 0;
}
```

Na pilha, perto das variáveis locais, ficam dados de controle, como o endereço de retorno. No heap, o espaço liberado é reaproveitado por **outro** objeto, e o ponteiro antigo passa a enxergá-lo com o tipo errado. A causa profunda é a mesma: em C, um ponteiro é só um número, sem tamanho nem prazo de validade.

### Camadas de proteção

| Proteção | Encarece | Limite |
|---|---|---|
| Canário na pilha | Sobrescrever o retorno em sequência | Vazamento do valor; escritas pontuais |
| Memória sem execução | Injetar código | Reuso de código já existente |
| Endereços aleatórios (ASLR) | Saber onde as coisas estão | Um vazamento de endereço |
| Integridade de fluxo (CFI) | Desviar para locais arbitrários | Destinos ainda permitidos; ataques só a dados |
| Marcação de memória (MTE) | Erros espaciais e temporais | Detecção probabilística |

Nenhuma corrige o defeito: elas **aumentam o custo**. Por isso, em avaliações modernas, um vazamento de informação "de baixo impacto" merece atenção: ele costuma ser a peça que desfaz outra proteção.

### Encontrar

1. **Sanitizadores**: compile testes com `-fsanitize=address,undefined`. O erro silencioso vira uma parada com diagnóstico.
2. **Fuzzing guiado por cobertura**: gera entradas e guarda as que alcançam código novo. Comece por quem **interpreta dados externos**: imagens, protocolos, arquivos.
3. **Análise estática** para padrões conhecidos.

Fuzzing sem sanitizador perde a maioria dos achados, porque corromper memória nem sempre derruba o programa.

### Eliminar

Linguagens com segurança de memória removem a classe quase toda. Em Rust, cada valor tem um dono, e o compilador recusa referências que sobrevivam a ele; o risco se concentra em blocos `unsafe`, pequenos e revisáveis. Dados publicados pelo Google sobre o Android mostram que escrever só o código **novo** em linguagens seguras já reduz a proporção de falhas de memória, porque defeitos se concentram em código recente. Não é preciso reescrever tudo.

### Pratique

Sua empresa mantém uma biblioteca em C de 200 mil linhas que lê arquivos de clientes. Você tem um trimestre e duas pessoas. Qual o plano?

<details><summary>Resposta comentada</summary>

**Semana 1**: isolar. Rode a leitura em processo separado, sem rede e com o mínimo de permissões; isso limita o dano de falhas ainda desconhecidas. **Semanas 2 a 5**: sanitizadores na CI e fuzzing contínuo das três entradas mais expostas, com arquivos reais como semente. **Semanas 6 a 12**: corrigir o que aparecer e reescrever em linguagem segura **um** interpretador, o que mais falhou. **Regra permanente**: código novo que lê dados externos não nasce em C. Reescrever as 200 mil linhas consumiria o trimestre e não entregaria proteção nesse prazo.

</details>

### Cartões

**P:** Diferença entre erro de memória espacial e temporal?
**R:** Espacial: acesso fora dos limites do objeto. Temporal: acesso depois que ele foi liberado.

**P:** Por que usar sanitizadores junto com fuzzing?
**R:** Corrupção de memória nem sempre derruba o programa; o sanitizador a torna visível.

**P:** Por que priorizar linguagens seguras no código novo?
**R:** Falhas de memória se concentram em código recente, então há ganho sem reescrever o antigo.

## CaMeL: segurança de agentes por projeto

O artigo "Defeating Prompt Injections by Design", de 2025, é um bom exemplo do que a trilha de pesquisa chama de mudar a pergunta.

### A pergunta trocada

A maioria das defesas pergunta: *como fazer o modelo reconhecer instruções maliciosas?* O artigo pergunta: *como montar o sistema para que não importe se ele reconhece?*

### A arquitetura

Dois papéis para modelos e um interpretador comum entre eles:

1. O modelo **privilegiado** vê só o pedido do usuário e escreve um programa com os passos. Nunca lê conteúdo externo.
2. O modelo em **quarentena** lê conteúdo externo e extrai dados em um formato definido. Não tem ferramentas.
3. O **interpretador** executa o programa e anota, em cada valor, **de onde veio** e **quem pode vê-lo**.
4. Antes de cada ação, uma **política** em código examina essas anotações.

```
Pedido: "envie ao Bruno o documento citado na última ata"

ata   = buscar_ata()                      origem: arquivo compartilhado
email = extrair(ata, "e-mail do Bruno")   origem: ata, não confiável
doc   = extrair(ata, "nome do documento") origem: ata, não confiável
enviar(email, abrir(doc))                 política: este destinatário pode ler doc?
```

```mermaid
%% Quem lê conteúdo externo não tem ferramentas, e quem planeja não lê conteúdo externo.
flowchart TD
  U([Pedido do usuário]) --> P[Modelo privilegiado: escreve o programa]
  P --> I[Interpretador: anota a origem de cada valor]
  I <-->|pede e recebe dados| Q[Modelo em quarentena: só extrai dados]
  Q <--- X([Conteúdo externo])
  I --> G{{Política permite?}}
  G -->|sim| A[Ação]
  G -->|não| N([Bloqueada])
```

### O que isso garante

Um texto na ata não consegue **acrescentar passos**: o programa já existe. Ainda pode trocar o *valor* do e-mail, e por isso separar plano e leitura não basta. É a anotação de origem que permite barrar o envio a um destinatário sem permissão.

As ideias são antigas: controle de fluxo de informação e capacidades, dos anos 1960 e 1970. A contribuição está em perceber que elas se aplicam aqui e mostrar o custo.

### O preço

No conjunto de testes AgentDojo, o sistema resolveu **77%** das tarefas com segurança demonstrável, contra **84%** de um agente sem defesa. O usuário ou a empresa precisa escrever políticas, e tarefas cujo **próximo passo** depende do conteúdo lido se ajustam mal ao modelo. Também resta o dano em texto: um resumo pode ser manipulado sem que nenhuma ação proibida ocorra.

### Usar a ideia hoje

Mesmo sem o sistema completo:

- Fixe a lista de ferramentas da tarefa **antes** de ler conteúdo externo.
- Extraia dados externos para um formato rígido, com um modelo sem ferramentas.
- Guarde a origem de cada valor até o ponto da ação.
- Decida em código: destinatário vindo de conteúdo externo exige confirmação.

### Pratique

Um agente de compras lê páginas de lojas e conclui o pedido. Que valores vêm de fonte não confiável, e que política você escreveria?

<details><summary>Resposta comentada</summary>

Não confiáveis: preço, nome do produto, loja, conta de pagamento, prazo. Confiáveis: o pedido do usuário, o endereço cadastrado e o limite de gasto. Política: endereço **sempre** do cadastro; pagamento só pelo meio salvo, nunca para dados extraídos da página; valor até o limite; loja em lista aprovada ou confirmação da pessoa, mostrando loja e valor obtidos pelo sistema. Sobra um dano que a política não vê: a página pode mentir sobre a qualidade do produto. Isso é fraude comum, e pede outra defesa.

</details>

### Cartões

**P:** Que modelo decide os passos no CaMeL, e o que ele não vê?
**R:** O privilegiado, que nunca vê conteúdo externo não confiável.

**P:** Por que separar plano e leitura não basta?
**R:** O conteúdo externo ainda controla valores, como o destinatário. É preciso rastrear a origem.

**P:** De onde vêm as ideias usadas no CaMeL?
**R:** Do controle de fluxo de informação e das capacidades, temas clássicos de segurança.

## Modelos de consistência

"É consistente?" não é uma pergunta completa. Um modelo de consistência é um **contrato**: quais histórias o sistema pode mostrar.

### Duas famílias

- Para **um objeto** visto por muitos clientes: em que ordem as operações parecem ocorrer?
- Para **transações** com vários objetos: elas parecem ocorrer uma de cada vez?

### Um objeto, do mais forte ao mais fraco

| Modelo | Promessa |
|---|---|
| Linearizável | Cada operação ocorre em um instante entre o início e o fim dela, para todos |
| Sequencial | Existe uma ordem única que respeita a de cada cliente, mas não o relógio |
| Causal | Quem vê a resposta já viu a pergunta |
| Eventual | Se as escritas pararem, as cópias um dia concordam |

A última não diz **quando**, nem o que se vê até lá.

### Verificar uma história

```
A:  |--- grava 1 ---|
B:                      |- lê 1 -|
C:                                  |- lê 0 -|
```

É linearizável? Não: a leitura de C começou depois que B já viu 1. O valor "voltou no tempo". É **sequencial**? Sim, com a ordem: C lê 0, A grava 1, B lê 1. Cada cliente fez uma só operação, então nenhuma ordem interna foi violada.

### Garantias de sessão

Muito produto não precisa de linearizabilidade, e sim que **cada pessoa** não estranhe:

- **Ler o que escreveu**: editei o perfil e vejo a edição.
- **Leituras que não voltam**: atualizei a página e o comentário não sumiu.
- **Escritas em ordem**: minhas duas alterações se aplicam na ordem em que as fiz.

São baratas: basta lembrar a última versão que o cliente viu e só ler de cópias que já a alcançaram.

### Transações

| Nível | Ainda permite |
|---|---|
| Leitura confirmada | Ler dois valores diferentes na mesma transação |
| Fotografia | Duas transações que leem o mesmo e escrevem em lugares diferentes, quebrando uma regra conjunta |
| Serializável | Nada disso, mas a ordem pode contrariar o relógio |
| Serializável estrito | Nem isso: serializável e linearizável juntos |

Repare no terceiro: um banco serializável pode, em tese, responder com um passado coerente. O nome igual em bancos diferentes também esconde promessas diferentes: no PostgreSQL, `REPEATABLE READ` é fotografia; no MySQL, tem outras regras.

### Falha de isolamento é falha de segurança

Um cupom de uso único: a loja lê "não usado", dá o desconto e marca como usado. Vinte pedidos simultâneos leem "não usado" juntos. Não é um caso raro, é um ataque fácil de repetir. Pesquisas acharam falhas desse tipo em plataformas de comércio muito usadas. Teste o **mesmo pedido em paralelo** em tudo que tem limite: saldo, cupom, convite, estoque.

### Pratique

Para cada caso, escolha o modelo mais fraco que serve: (a) contador de curtidas; (b) nome de usuário único; (c) conversa em grupo; (d) saldo para saque.

<details><summary>Resposta comentada</summary>

(a) **Eventual**, com fusão que não perca contagens e leituras que não voltem, para o número não oscilar. (b) **Linearizável** na criação, ou uma chave única em um só lugar: dois não podem ganhar. (c) **Causal**: a resposta não pode aparecer antes da pergunta, mas mensagens independentes podem variar de ordem. (d) A regra "saldo não fica negativo" exige **serializável** ou uma atualização condicional em uma única linha. Se há consulta por outro canal logo depois, o cliente também espera ordem de tempo real. Escolher o mais fraco que serve é economia; escolher por desconhecimento é defeito.

</details>

### Cartões

**P:** O que é linearizabilidade?
**R:** Cada operação parece ocorrer em um único instante entre seu início e seu fim, na mesma ordem para todos.

**P:** O que a consistência eventual não promete?
**R:** Quando as cópias vão concordar, nem o que será visto até lá.

**P:** Como testar falha de isolamento em um limite, como um cupom?
**R:** Enviando o mesmo pedido várias vezes em paralelo e vendo se o limite é ultrapassado.

## O sistema operacional que você usa sem ver

O sistema operacional faz três mágicas: finge que cada programa tem a CPU, finge que cada um tem a memória inteira e finge que o disco é um conjunto de arquivos.

### Dividir a CPU

Um **processo** é um programa em execução, com memória própria. **Threads** dividem a memória de um processo. O núcleo troca quem executa muitas vezes por segundo. A troca custa alguns microssegundos, mais o preço de aquecer os caches de novo.

Entrar no núcleo, por uma **chamada de sistema**, custa em torno de cem nanossegundos ou mais. Por isso se lê e grava em blocos, com buffer, e não byte a byte.

Para um servidor com dez mil conexões, uma thread para cada uma desperdiça memória e trocas. O caminho usual é perguntar ao núcleo *quais estão prontas?* (`epoll` no Linux, `kqueue` no macOS) e atender só essas. É o que há por baixo de `async`. Consequência: um cálculo longo dentro de `async` **para todo mundo**.

### Memória virtual

Cada processo vê endereços próprios, traduzidos por tabelas em páginas, em geral de 4 KB (16 KB nos Macs com Apple Silicon). Isso explica muito:

- Um processo não lê a memória do outro.
- Pedir memória é barato; ela só é entregue no **primeiro uso** de cada página.
- `fork` copia só as tabelas; as páginas são duplicadas quando alguém escreve.
- Memória "livre" baixa é normal: o núcleo usa a sobra como cache de arquivos.
- Se falta de verdade, o Linux escolhe um processo e o mata. Ele some sem registro no próprio log.

### Concorrência

```python
saldo = 100
def sacar(v):
    global saldo
    if saldo >= v:        # duas threads passam aqui juntas
        saldo = saldo - v
```

```python saida
sacar(70)
print("depois de sacar 70:", saldo)
sacar(70)
print("segundo saque de 70:", saldo, "(recusado)")

# A mesma disputa, passo a passo: as duas conferem antes de qualquer uma gravar
saldo = 100
a_pode, b_pode = saldo >= 70, saldo >= 70
if a_pode: saldo -= 70
if b_pode: saldo -= 70
print("com as duas juntas:", saldo)
```

Uma **trava** torna o trecho exclusivo. Um **impasse** surge quando A tem a trava 1 e espera a 2, e B tem a 2 e espera a 1. A defesa mais simples: todos pegam as travas **na mesma ordem**. Nunca chame a rede segurando uma trava.

### Arquivos

`write` devolve sucesso quando os dados estão na memória do núcleo, **não no disco**. Para sobreviver a uma queda de energia, é preciso `fsync`. Para trocar um arquivo sem risco de ficar pela metade:

```python
import os

def gravar_inteiro(caminho, dados):
    temporario = caminho + ".tmp"
    with open(temporario, "wb") as f:
        f.write(dados)
        f.flush()
        os.fsync(f.fileno())
    os.replace(temporario, caminho)              # troca atômica
    pasta = os.open(os.path.dirname(caminho) or ".", os.O_RDONLY)
    try:
        os.fsync(pasta)                          # torna a troca durável
    finally:
        os.close(pasta)
```

```python saida
gravar_inteiro("config.json", b'{"versao": 1}')
gravar_inteiro("config.json", b'{"versao": 2}')
print(open("config.json").read())
print("sobrou temporário?", os.path.exists("config.json.tmp"))
```

Quem lê vê o velho ou o novo, nunca um pedaço. No macOS, o `fsync` comum não garante que o próprio disco esvaziou o cache; existe uma opção específica, `F_FULLFSYNC`. O laboratório 1 parte daqui.

### Um arquivo apagado que ocupa espaço

O nome é só uma ligação para o arquivo. Se um processo ainda o tem aberto, apagar o nome não libera o espaço. É o mistério do disco cheio sem arquivos grandes: `lsof +L1` mostra os culpados.

### Pratique

Um serviço em Python com `async` atende bem 2 mil conexões. Após acrescentar a geração de um PDF que leva 800 ms de CPU, **todas** as respostas ficaram lentas. Explique e corrija.

<details><summary>Resposta comentada</summary>

Há uma thread atendendo todas as conexões. Enquanto calcula o PDF, ela não pergunta ao núcleo quem está pronto, e todos esperam 800 ms. Mudar a função para `async` não ajuda, porque ela não espera nada, ela **calcula**. Uma thread separada pode ajudar pouco, pois na versão padrão do Python só uma executa código Python por vez. Corrija com um **processo** separado, ou melhor, uma fila: responda "em preparo" e avise quando estiver pronto. Limite quantos são gerados ao mesmo tempo ao número de núcleos disponíveis.

</details>

### Cartões

**P:** Um write com sucesso garante o dado no disco?
**R:** Não. Ele pode estar só na memória do núcleo. É preciso fsync.

**P:** Qual a defesa mais simples contra impasses?
**R:** Pegar as travas sempre na mesma ordem.

**P:** Por que um cálculo longo prejudica um servidor assíncrono?
**R:** Uma única thread atende todas as conexões, e ela fica ocupada calculando.

## Investigar desempenho com método

Sem método, investigar lentidão é olhar as ferramentas que você conhece até achar algo estranho. Quase sempre se acha, e quase nunca é a causa.

### Primeiro, o problema

O que está lento, para quem, desde quando, comparado a quê? Mudou algo? "Está lento" costuma virar "a exportação dos clientes grandes, desde terça".

### Recursos: uso, saturação e erros

Para **cada** recurso, faça três perguntas, na forma do método USE, de Brendan Gregg:

| Recurso | Uso | Saturação | Erros |
|---|---|---|---|
| CPU | % ocupada por núcleo | Fila de execução | Raros |
| Memória | % em uso | Troca com disco, processos mortos | Falhas de alocação |
| Disco | % do tempo ocupado | Fila de pedidos | Erros de leitura |
| Rede | Banda usada | Retransmissões, descartes | Erros da placa |
| Conexões do banco | Em uso / máximo | Esperando uma livre | Prazos estourados |

O valor está em ser **completo**: você sabe o que descartou. A última linha é a mais esquecida e a mais frequente em sistemas web.

### Serviços: taxa, erros e duração

Para cada serviço, veja pedidos por segundo, proporção de erros e distribuição da duração. As duas visões se completam: a do serviço diz **onde** dói; a dos recursos, **por quê**.

### Onde o tempo passa

Uma requisição está **executando** ou **esperando**. São investigações diferentes:

- Muita CPU: use um **perfil por amostragem**.
- Pouca CPU e muita demora: ela espera por disco, rede, trava ou conexão. O perfil de CPU não mostra nada; use rastros.

### Ler um gráfico de chamas

O perfilador olha a pilha de chamadas, por exemplo, 99 vezes por segundo e conta. No gráfico:

```
          [ comprimir 45% ]
[ ler 10% ][ converter 70%             ]
[ exportar 100%                              ]
```

- **Largura** é a proporção de amostras. É o que importa.
- **Altura** é a profundidade das chamadas, não o custo.
- A ordem da esquerda para a direita **não é tempo**.
- Procure os **topos largos**: são eles que gastam CPU.

Aqui, `comprimir` usa 45%. Mesmo que ficasse instantânea, o total cairia para 55%: ganho máximo de **1,8 vez**. É a lei de Amdahl, e serve para decidir se vale a pena **antes** de otimizar.

### Perguntar ao núcleo

No Linux, **eBPF** permite rodar pequenos programas verificados dentro do núcleo, sem alterá-lo. Dá para medir em produção, com baixo custo, coisas que nenhum log mostra:

```bash
# distribuição da latência de leitura, por programa
sudo bpftrace -e '
  tracepoint:syscalls:sys_enter_read { @i[tid] = nsecs; }
  tracepoint:syscalls:sys_exit_read /@i[tid]/ {
    @us[comm] = hist((nsecs - @i[tid]) / 1000); delete(@i[tid]); }'
```

O resultado é um histograma. Duas corcovas costumam significar dois caminhos: cache e disco. A média ficaria no meio, onde **não acontece nada**.

### Mudar uma coisa

Escreva a hipótese e a previsão, mude uma coisa e meça de novo nas mesmas condições. Se melhorou sem você saber por quê, ainda não terminou.

### Pratique

Uma API tem p50 de 40 ms e p99 de 3 s. CPU em 30%, memória estável, banco responde em 5 ms. O conjunto tem 10 conexões, e cada requisição segura uma por 40 ms. Chegam 230 por segundo. O que houve?

<details><summary>Resposta comentada</summary>

Pela lei de Little, as conexões ocupadas são 230 × 0,04 = **9,2** de 10, um uso de 92%. Perto do limite, qualquer rajada forma fila, e o tempo aparece no p99, longe do banco. A CPU baixa era a pista: a requisição estava **esperando**. O dado estranho é segurar a conexão por 40 ms quando a consulta leva 5: ela provavelmente fica presa durante uma chamada externa ou montagem da resposta. Devolver a conexão logo após a consulta baixa a ocupação para cerca de 1,2. Aumentar o conjunto também aliviaria, mas esconderia o defeito e levaria a disputa para o banco.

</details>

### Cartões

**P:** Que três perguntas fazer sobre cada recurso?
**R:** Uso, saturação e erros.

**P:** O que a largura mostra em um gráfico de chamas?
**R:** A proporção de amostras em que a função estava na pilha. A posição horizontal não é tempo.

**P:** CPU baixa e resposta lenta indicam o quê?
**R:** A requisição está esperando: disco, rede, trava ou conexão. O perfil de CPU não mostrará a causa.

**P:** Se uma função usa 45% do tempo, qual o ganho máximo ao otimizá-la?
**R:** Cerca de 1,8 vez, pela lei de Amdahl.

## Ler um artigo de sistemas em três passadas

Daqui até o fim da trilha, o nível é **avançado**: as aulas partem de artigos originais e refazem parte da conta. Esta mostra o método, com um artigo de 2014 lido do começo ao fim.

O método é de S. Keshav, em *How to Read a Paper*: três passadas, cada uma com um objetivo, e a permissão de parar depois de qualquer uma.

| Passada | Tempo | Você sai sabendo |
|---|---|---|
| 1. Voo de pássaro | 5 a 10 minutos | Se vale continuar |
| 2. Conteúdo | até 1 hora | Explicar a ideia e as evidências a alguém |
| 3. Reconstrução | 1 hora, com experiência; 4 ou 5, sem | O que os autores supuseram sem dizer |

### Primeira passada: cinco perguntas

O artigo é *Logical Physical Clocks*, de Kulkarni e outros. Leia título, resumo, introdução, títulos das seções, conclusão e referências, e responda:

1. **Categoria.** Um algoritmo, com prova e medição.
2. **Contexto.** Fica entre os relógios lógicos de Lamport e o TrueTime do Spanner.
3. **Correção.** As suposições parecem razoáveis? Ele supõe relógios sincronizados dentro de um limite ε. Anote: é daí que virá o problema.
4. **Contribuição.** Um carimbo que respeita causa e efeito, fica perto da hora real e cabe em 64 bits.
5. **Clareza.** Boa: há um contraexemplo antes da solução.

### Segunda passada: a ideia

Queremos um número `l` tal que, se um evento influenciou outro, o carimbo do segundo é maior. E queremos `l` perto da hora física `pt`.

A tentativa ingênua soma 1 a cada evento e nunca fica atrás do relógio físico: `l = max(l + 1, pt)`. O artigo mostra que ela **dispara**: um grupo de máquinas trocando mensagens depressa soma mais rápido do que o tempo passa, e nada a traz de volta.

A solução separa duas informações que estavam no mesmo número: `l` guarda a maior hora física de que se ouviu falar, e um contador `c` desempata. Quando a hora física alcança `l`, o contador volta a zero.

### Terceira passada: refazer

Keshav resume a terceira passada como *reimplementar virtualmente* o artigo. Aqui dá para fazer de verdade. Três máquinas em roda, e a primeira mensagem vem de uma com o relógio adiantado em 10:

```python
def ingenuo(l, c, pt, msg=None):
    return max(l + 1, pt, msg[0] + 1 if msg else 0), 0

def hibrido(l, c, pt, msg=None):
    ml, mc = msg or (-1, -1)
    novo = max(l, ml, pt)
    if novo == l == ml:
        return novo, max(c, mc) + 1
    if novo == l:
        return novo, c + 1
    if novo == ml:
        return novo, mc + 1
    return novo, 0                                # a hora física alcançou: zera

def girar(regra, voltas):
    pt, relogio, msg, maior_c = [0] * 3, [(0, 0)] * 3, (10, 0), 0
    for passo in range(voltas * 3):
        n = passo % 3
        for chegada in (msg, None):               # recebe e depois envia
            pt[n] += 1
            relogio[n] = regra(*relogio[n], pt[n], chegada)
            maior_c = max(maior_c, relogio[n][1])
        msg = relogio[n]
    return relogio[n][0] - pt[n], maior_c

for voltas in (1, 10, 100, 1000):
    print(f"{voltas:4} voltas: ingênuo {girar(ingenuo, voltas)[0]:4} à frente; híbrido {girar(hibrido, voltas)}")
```

O ingênuo se afasta 4 unidades por volta, para sempre. O híbrido volta a zero, e o contador nunca passa de 30.

### O que a terceira passada encontra

**A garantia depende de um número que o artigo não mede.** A prova diz que `l` nunca se afasta de `pt` mais do que ε, o maior desvio entre relógios. Os experimentos informam o desvio **médio**. Com média de 9 ms em oito máquinas, o maior afastamento foi de **107,9 ms**; com média de 16 ms em dezesseis, 90,5 ms. A média não prevê o pior caso. Quem configurar o limite do banco por ela vai recusar mensagens legítimas.

**O limite do contador supõe que o relógio anda.** A prova exige que a hora física avance ao menos uma unidade entre dois eventos da mesma máquina. Com unidade grossa e máquina rápida, isso falha. O algoritmo continua ordenando certo; o que se perde é o tamanho garantido do contador.

**A carga do teste é a pior, e isso é bom.** As máquinas mandam mensagens sem parar. Em regiões distantes, o contador ficou em zero em cerca de 95% dos casos, porque a mensagem demora mais que o desvio.

Nenhum desses pontos derruba o artigo. Eles dizem **onde** usá-lo.

### A ficha de uma página

Depois da leitura, escreva só isto:

- **Alega:** uma frase.
- **Supõe:** cada condição de que a prova ou o teste depende.
- **Mostra:** o número principal, com a carga em que foi medido.
- **Não mostra:** o que você esperava ver e não viu.
- **Para nós:** qual suposição nosso sistema quebra.

A quarta linha é a mais valiosa e a que ninguém escreve.

### Pratique

O artigo propõe caber em 64 bits: 48 para `l` e 16 para `c`. O formato NTP usa 32 bits para os segundos, e os 32 restantes para a fração. O texto diz que 48 bits ainda dão "granularidade de microssegundos". Confira.

<details><summary>Resposta comentada</summary>

De 48 bits, 32 são os segundos, e sobram **16** para a fração: `1 / 65.536` de segundo, ou cerca de **15 µs**. É da ordem de microssegundos, mas não é um microssegundo. Para relógios com desvio de milissegundos, não faz diferença, que é o argumento dos autores. Faz para quem ler a frase e supuser que dois eventos a 5 µs de distância terão `l` diferente: em geral não terão, e quem desempata é o contador. O hábito é este: quando um número do texto puder ser refeito em uma linha, refaça.

</details>

### Cartões

**P:** Qual o objetivo da terceira passada em um artigo?
**R:** Refazer o trabalho com as mesmas suposições, para achar as que não foram ditas.

**P:** Por que o relógio híbrido separa `l` e `c`?
**R:** Para distinguir hora física ouvida de contagem de eventos, e poder zerar a contagem sem perder a ordem.

**P:** O que escrever em "não mostra" na ficha de um artigo?
**R:** A medição ou condição que você esperava encontrar e não encontrou.

## Árvores B e árvores LSM: medir a troca

A aula sobre o log apresentou as três amplificações. Esta mede as três, na mesma carga, para as duas estruturas que sustentam quase todo banco de dados.

### Dois jeitos de não perder uma escrita

**Árvore B.** Cada chave tem um lugar. Alterar é achar a página, mudar e regravar a **página inteira**. Se as chaves são aleatórias, cada alteração suja uma página diferente: 100 bytes alterados custam milhares gravados.

**Árvore LSM.** Nada é alterado no lugar. As escritas se juntam na memória; quando ela enche, vira um arquivo ordenado, que nunca mais muda. De tempos em tempos, arquivos são intercalados em outros maiores, e as versões antigas somem.

O artigo de 1996, de O'Neil e outros, parte de uma conta. Um sistema faz 1.000 transações por segundo, e cada uma insere uma linha no histórico. Manter um índice por conta em árvore B exige ler e gravar uma página aleatória por transação: 2.000 operações de disco a mais, o que **dobrava** o número de discos.

### Duas formas de intercalar

```mermaid
%% A mesma escrita desce por arquivos cada vez maiores. O que muda é quantos arquivos cada nível aceita.
flowchart TD
  E([Escritas]) --> M[Memória]
  M -->|enche| A[Arquivo ordenado]
  A --> N{Quantos por nível?}
  N -->|Um só| L[Nivelada: intercala a cada chegada]
  N -->|Vários| C[Em camadas: espera juntar e intercala de uma vez]
  L --> R1[Lê pouco, regrava muito]
  C --> R2[Regrava pouco, lê e ocupa mais]
```

### Medir

```python
import random

def lsm(politica, chaves, escritas=200_000, memoria=1_000, fator=5):
    r, niveis, gravadas, buffer = random.Random(1), [], 0, set()
    for _ in range(escritas):
        buffer.add(r.randrange(chaves))
        if len(buffer) < memoria:
            continue
        nova, i, buffer = buffer, 0, set()
        while True:                                       # desce até um nível em que caiba
            if i == len(niveis):
                niveis.append([])
            if politica == "nivelada":
                nova = nova.union(*niveis[i])
                cabe = len(nova) <= memoria * fator ** (i + 1)
                niveis[i] = [nova] if cabe else []
            else:
                niveis[i].append(nova)
                cabe = len(niveis[i]) < fator
            gravadas += len(nova)
            if cabe:
                break
            if politica == "em camadas":
                nova, niveis[i] = set().union(*niveis[i]), []
            i += 1
    arquivos = [a for n in niveis for a in n]
    vivas = len(set().union(*arquivos))
    return gravadas / escritas, len(arquivos), sum(map(len, arquivos)) / vivas

def arvore_b(chaves, escritas=200_000, memoria=1_000, por_pagina=100):
    r, gravadas = random.Random(1), 0
    for _ in range(escritas // memoria):                  # a cada mil escritas, grava as páginas sujas
        gravadas += por_pagina * len({r.randrange(chaves) // por_pagina for _ in range(memoria)})
    return gravadas / escritas, 1, 1.0

print("chaves     estrutura    escrita  arquivos  espaço")
for chaves in (50_000, 1_000_000):
    for nome, (e, a, s) in {"árvore B": arvore_b(chaves), "nivelada": lsm("nivelada", chaves),
                            "em camadas": lsm("em camadas", chaves)}.items():
        print(f"{chaves:<10} {nome:<11} {e:7.1f}x {a:9} {s:6.2f}x")
```

Com um milhão de chaves, a árvore B grava 95 vezes o que recebeu; a nivelada, 9; a em camadas, 3. Em troca, uma busca pode ter de olhar 1, 4 ou 11 arquivos. Com poucas chaves e muita repetição, a em camadas guarda mais de duas cópias de cada dado.

O modelo simplifica. Ele não conta o log de recuperação, que as duas estruturas têm, nem o espaço vazio das páginas da árvore B. E intercala níveis inteiros, enquanto bancos reais intercalam pedaços.

### Por que onze arquivos não custam onze leituras

Cada arquivo leva um **filtro de Bloom**, um resumo em memória que responde "com certeza não está" ou "talvez esteja". O guia do RocksDB usa 10 bits por chave, com cerca de 1% de alarmes falsos. Procurar uma chave que não existe em 11 arquivos custa, em média, 0,11 leitura.

O filtro não ajuda em **intervalos**. "Pedidos entre 1º e 5 de março" precisa abrir todos os arquivos e intercalar. É aí que a árvore B continua imbatível.

### Apagar também é escrever

Na LSM, apagar grava uma **lápide**: "esta chave morreu". O dado antigo segue em um arquivo de baixo até a intercalação alcançá-lo. Três consequências que aparecem em produção:

- **Apagar não libera espaço agora**, e pode até aumentar o uso.
- **A lápide só some no último nível.** Descartada antes, a versão antiga lá embaixo volta à vida.
- **Filas em tabela ficam lentas.** Quem lê do começo atravessa todas as lápides dos itens consumidos até achar um vivo.

### A conjectura e a decisão

Em 2016, Athanassoulis e outros enunciaram a **conjectura RUM**: limitar dois dos custos de leitura, atualização e memória impõe um piso ao terceiro. É uma conjectura, e os autores a apresentam assim. Como guia, funciona:

| Sua carga | Tende a |
|---|---|
| Muitas escritas em chaves espalhadas, buscas por chave | LSM nivelada |
| Ingestão pesada, leitura rara ou recente | LSM em camadas |
| Leituras por intervalo, transações, latência estável | Árvore B |
| Dados apagados por idade | Partições por data, descartadas inteiras |

A última linha evita a escolha: jogar fora um arquivo custa quase nada em qualquer estrutura.

### O que vigiar em uma LSM

A intercalação roda por trás e disputa disco com você. Se as escritas chegam mais rápido do que ela trabalha, os arquivos se acumulam, as leituras pioram, e o banco por fim **freia as escritas**. O teste de carga de dez minutos não mostra isso. Rode por horas, até a amplificação de escrita se estabilizar, e vigie a **dívida de intercalação**.

### Pratique

Um time troca árvore B por LSM nivelada em uma tabela de sessões: 20 mil atualizações por segundo, 5 milhões de sessões, leitura por chave, e cada sessão expira em 30 minutos. O disco melhora, mas o espaço usado cresce por dias. O que acontece e o que você faria?

<details><summary>Resposta comentada</summary>

As sessões expiradas viram lápides, ou ficam lá se ninguém as apaga, e o nível de baixo é intercalado raramente. Como chaves de sessão são novas a cada vez, quase nada é **sobrescrito**: as versões mortas só somem quando a intercalação chega ao último nível.

Há três saídas, da melhor para a pior. **Particionar por hora de criação** e descartar partições inteiras: expiração sem lápide, mas a chave precisa levar a hora. **Expiração por tempo no próprio banco**, que descarta durante a intercalação, com um prazo máximo para que todo arquivo passe por ela. **Intercalar à mão** de madrugada, que resolve hoje e volta amanhã. E pergunte antes se isso precisa de disco: 5 milhões de sessões de 1 KB são 5 GB, e cabem em memória com réplica.

</details>

### Cartões

**P:** Por que a árvore B tem amplificação de escrita alta com chaves aleatórias?
**R:** Cada alteração suja uma página diferente, e a página inteira é regravada.

**P:** O que muda entre LSM nivelada e em camadas?
**R:** A nivelada mantém um arquivo por nível e regrava mais; a em camadas junta vários e lê e ocupa mais.

**P:** Quando uma lápide pode ser descartada?
**R:** Só ao intercalar o último nível, quando não há versão mais antiga embaixo.

**P:** Em que consulta o filtro de Bloom não ajuda?
**R:** Em intervalos: ele só responde sobre uma chave exata.

## O otimizador e o erro que se multiplica

A aula "Quando o planejador erra", em Engenharia, corrige colunas dependentes dentro de **uma** tabela. O caso difícil é a dependência entre tabelas, para a qual essa correção não existe.

### O que o artigo mediu

Em *How Good Are Query Optimizers, Really?*, de 2015, Leis e outros rodaram 113 consultas sobre uma base real de filmes, com 3 a 16 junções cada, em cinco bancos. O truque do experimento é separar as peças: eles **injetam** no PostgreSQL as contagens verdadeiras e veem quanto o plano melhora.

- **O erro cresce com as junções.** No PostgreSQL, 16% das estimativas erram por 10 vezes ou mais com uma junção; com duas, 32%; com três, **52%**.
- **O erro tem lado.** Todos os bancos tendem a estimar de **menos**.
- **A contagem importa mais que o custo.** Com as contagens verdadeiras, uma fórmula que só soma linhas deu consultas 34% mais rápidas que a do PostgreSQL. É um ganho real, e pequeno perto do que se perde com contagem errada.
- **Corrigir um erro pode piorar.** Com o número exato de valores distintos, as estimativas ficaram ainda mais baixas. Um erro escondia o outro.

### Ver acontecer

Filmes musicais são feitos na Índia e premiados em Mumbai. Nenhuma tabela sozinha sabe disso:

```sql
CREATE TABLE filmes (id int PRIMARY KEY, genero text);
CREATE TABLE produtoras (filme int, pais text);
CREATE TABLE premios (filme int, festival text);
INSERT INTO filmes     SELECT n, CASE WHEN n % 50 = 0 THEN 'musical' ELSE 'outro' END FROM generate_series(1, 50000) AS n;
INSERT INTO produtoras SELECT n, CASE WHEN n % 50 = 0 THEN 'India' ELSE 'pais ' || n % 40 END FROM generate_series(1, 50000) AS n;
INSERT INTO premios    SELECT n, CASE WHEN n % 50 = 0 THEN 'Mumbai' ELSE 'festival ' || n % 45 END FROM generate_series(1, 50000) AS n;
CREATE INDEX ON produtoras (filme);
CREATE INDEX ON premios (filme);
ANALYZE;

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)       -- uma tabela: estima perto de 1.000
SELECT * FROM filmes WHERE genero = 'musical';

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)       -- duas: estima umas 20
SELECT * FROM filmes f JOIN produtoras p ON p.filme = f.id
WHERE f.genero = 'musical' AND p.pais = 'India';

EXPLAIN (ANALYZE, TIMING OFF, SUMMARY OFF, BUFFERS OFF)       -- três: estima 1
SELECT * FROM filmes f JOIN produtoras p ON p.filme = f.id JOIN premios r ON r.filme = f.id
WHERE f.genero = 'musical' AND p.pais = 'India' AND r.festival = 'Mumbai';
```

As três devolvem **1.000 linhas**. Sozinha, cada tabela é estimada quase com perfeição. A junção de duas erra 50 vezes, e a de três, mil. O banco não está com estatística velha: ele supõe independência, e ela é falsa.

Repare no último plano: com "1 linha" prevista, entra um **laço aninhado**. Aqui, ele repete mil buscas baratas. Se cada volta relesse uma tabela, seriam mil leituras completas.

### Risco sem prêmio

Este é o argumento mais útil do artigo. Compare três algoritmos de junção quando a previsão é de 1 linha:

```python
from math import log2

M = 50_000                                                   # linhas da tabela de dentro
planos = {
    "laço sem índice": lambda n: n * M,                      # relê a tabela a cada linha
    "laço com índice": lambda n: n * 4 * log2(M),            # uma busca por linha
    "tabela de espalhamento": lambda n: n + M,               # lê uma vez e guarda
}
print(f"{'vezes pior que o melhor':24} {'n = 1':>9} {'n = 1.000':>10} {'n = 50.000':>11}")
for nome, custo in planos.items():
    vezes = [custo(n) / min(p(n) for p in planos.values()) for n in (1, 1_000, 50_000)]
    print(f"{nome:24} {vezes[0]:9.1f} {vezes[1]:10.1f} {vezes[2]:11.1f}")
```

Com 1 linha, o laço **sem** índice empata com o espalhamento: o prêmio é nenhum. Com 50 mil, ele é 25 mil vezes pior. Quem escolhe só pelo custo previsto aceita esse risco por uma diferença de centavos. Já o laço **com** índice tem prêmio de verdade: com 1 linha, ganha por centenas de vezes.

Os autores desligaram o laço sem índice e deixaram a tabela de espalhamento crescer durante a execução, o que o PostgreSQL faz desde a versão 9.5. Com as **mesmas estimativas ruins**, menos de 4% das consultas ficaram mais de 2 vezes piores que com as contagens verdadeiras.

Há uma condição, fácil de perder na leitura: isso foi só com índices de chave primária. Com índices também nas chaves estrangeiras, **40%** das consultas voltaram a passar de 2 vezes. O sistema fica mais rápido no geral, mas cada índice é mais um caminho em que errar.

A lição vale fora de bancos: quando a previsão é ruim, prefira a opção cujo **pior caso** é aceitável, e só arrisque quando houver prêmio.

### O que fazer com a sua consulta

Em ordem:

1. **Ache a primeira junção errada.** No `EXPLAIN ANALYZE`, leia de dentro para fora e compare `rows` previsto e real. Os erros de cima são herança.
2. **Dê ao banco um fato, e não uma ordem.** Grave o resultado da parte correlacionada em uma tabela temporária e rode `ANALYZE` nela. Dali em diante, ele parte do número certo.
3. **Leve a correlação para uma tabela só.** Uma coluna copiada no lugar certo devolve o caso à estatística estendida, ao preço de mantê-la em dia.
4. **Tire o risco, na sessão.** `SET LOCAL enable_nestloop = off` dentro da transação serve para confirmar o diagnóstico. No servidor inteiro, pune também os laços que têm prêmio.
5. **Guarde o plano bom e alerte na mudança.**

### Onde o artigo deixa de valer

A base inteira cabia em memória, os dados não mudavam e as consultas eram analíticas. Com disco lento, a fórmula de custo volta a pesar. E faz mais de dez anos: confira na **sua** versão antes de citar os números em uma discussão.

### Pratique

Depois de um `ANALYZE` com amostra maior, uma consulta de 2 segundos passou a levar 4 minutos. As estimativas de cada tabela **melhoraram**. Explique e diga o que fazer agora e depois.

<details><summary>Resposta comentada</summary>

Dois erros se cancelavam. A contagem antiga de valores distintos era baixa, o que inflava a estimativa da junção e, por acaso, a aproximava da verdade. Corrigida a contagem, sobrou só o erro da independência, que puxa para baixo; o banco passou a prever poucas linhas e escolheu um laço. É o caso que o artigo descreve.

**Agora:** confirme com `SET LOCAL enable_nestloop = off`. Se voltar aos 2 segundos, materialize a parte correlacionada ou, como paliativo com data para sair, volte a amostra daquela coluna. **Depois:** não desista de estatísticas melhores. Trate mudança de estatística como mudança de código, com as consultas importantes comparadas antes e depois, e o plano anterior guardado.

</details>

### Cartões

**P:** Por que as estimativas pioram a cada junção?
**R:** O banco supõe independência entre as condições; se há correlação, os erros se multiplicam.

**P:** Estatística estendida corrige correlação entre tabelas?
**R:** Não. Ela vale para colunas da mesma tabela.

**P:** Por que evitar laço aninhado sem índice, mesmo com 1 linha prevista?
**R:** O ganho é quase nulo se a previsão estiver certa, e o custo explode se estiver errada.

**P:** Como dar ao banco a contagem certa de uma parte correlacionada?
**R:** Gravar essa parte em tabela temporária e rodar ANALYZE nela.

## Relógios: o que um carimbo prova

A primeira aula desta parte refez o relógio híbrido. Agora, a pergunta de quem projeta: dado um par de carimbos, o que posso **concluir**?

### Lamport, 1978

A relação "aconteceu antes" tem três regras: a ordem dentro de um processo, o envio antes do recebimento e a transitividade. Dois eventos sem caminho entre si são **simultâneos**, por mais distantes que estejam no relógio da parede.

A condição do relógio diz: se `a` aconteceu antes de `b`, então `C(a) < C(b)`. A volta **não vale**, e Lamport avisa no próprio artigo. Ver `C(a) < C(b)` permite concluir apenas que `b` não veio antes de `a`.

| Carimbo | Custo | Se `a` influenciou `b` | Detecta simultaneidade? | Perto da hora? |
|---|---|---|---|---|
| Hora local | 1 número | Nada garante | Não | Sim |
| Lamport | 1 número | `a < b` | Não | Não |
| Vetorial | 1 por participante | `a < b` | **Sim** | Não |
| Híbrido | 2 números | `a < b` | Não | Sim |
| Intervalo, com espera | espera por escrita | `a < b` | Não | Sim |

### A correção que some

"A última escrita vence" é a regra de muitos bancos e caches. Com a hora local, ela perde dados mesmo sem disputa. Beto lê o que Ana gravou e corrige, mas o relógio da máquina de Beto está atrasado:

```python
class Relogio:
    def __init__(self, limite=None):
        self.l, self.c, self.limite = 0, 0, limite

    def marcar(self, pt, msg=(-1, -1)):
        if self.limite is not None and msg[0] - pt > self.limite:
            raise ValueError(f"mensagem {msg[0] - pt} ms no futuro: recusada")
        l = max(self.l, msg[0], pt)
        iguais = [c for a, c in ((self.l, self.c), msg) if a == l]
        self.l, self.c = l, max(iguais) + 1 if iguais else 0
        return self.l, self.c

ana = Relogio().marcar(1_000)
beto = Relogio().marcar(965, ana)                 # 5 ms depois, com o relógio 40 ms atrasado
vence = lambda *escritas: max(escritas)[1]

print("hora local:       ", vence((1_000, "errado"), (965, "corrigido")))
print("híbrido:          ", vence((ana, "errado"), (beto, "corrigido")))

por_telefone = Relogio().marcar(965)              # Beto soube por fora: nenhum carimbo chegou
print("aviso por telefone:", vence((ana, "errado"), (por_telefone, "corrigido")))

doente = Relogio().marcar(1_000 + 3_600_000)      # um relógio uma hora adiantado
sao = Relogio()
sao.marcar(1_000, doente)
for ms in range(1_000):
    sao.marcar(1_001 + ms)
print(f"contaminado: {sao.l - 2_000} ms à frente, contador em {sao.c}")
try:
    Relogio(limite=500).marcar(1_000, doente)
except ValueError as e:
    print(e)
```

O híbrido salva a correção, desde que o carimbo **viaje junto** com o dado. As duas outras saídas são os limites dele.

### Limite 1: o que passa por fora

É o "comportamento anômalo" do artigo de 1978: alguém faz um pedido em um computador, **telefona** para um amigo em outra cidade, e o pedido do amigo recebe carimbo menor. O sistema não viu o telefonema.

Hoje o telefonema é um webhook, uma aba do navegador, um arquivo no armazenamento ou uma mensagem de chat. Há duas saídas: fazer o carimbo atravessar também esse caminho, ou usar relógios com erro garantido e **esperar** a incerteza passar, como o Spanner.

### Limite 2: um relógio doente contamina todos

O híbrido adota a maior hora de que ouviu falar. Um servidor uma hora adiantado puxa todos os que falarem com ele, e os que falarem com esses. Enquanto a hora real não alcança, o contador só cresce. Com os 16 bits do formato compacto, ele estoura em 65.536 eventos: a mil por segundo, pouco mais de um minuto.

Por isso o artigo manda **recusar** mensagens fora de um limite e avisar alguém. O limite vira uma decisão de operação: pequeno demais, recusa máquinas sãs; grande demais, aceita a doente.

### O que se ganha: uma fotografia sem combinar

Ler todas as máquinas "no instante `t`" com a hora local pode mostrar o efeito sem a causa. Com o híbrido, a leitura em `t` é sempre um corte consistente, e corresponde a um momento real entre `t − ε` e `t`. Três cuidados:

- Cada máquina precisa ter **passado** de `t` antes de responder, ou uma escrita atrasada entra na foto já tirada.
- As versões antigas precisam existir: o prazo de retenção é o quanto se pode voltar.
- "Consistente" não é "mais recente". Se o cliente acabou de gravar, leve o carimbo dele e leia dali em diante.

### Escolher

- **Só ordenar eventos que se influenciam:** Lamport basta.
- **Descobrir conflitos** para fundir ou perguntar: vetorial. Nenhum dos outros sabe que houve disputa; eles escolhem um vencedor em silêncio.
- **Fotografia, retenção e depuração por hora:** híbrido.
- **Respeitar o que o mundo de fora viu:** intervalo com espera, ou um único ponto que ordene tudo.

A última opção é subestimada. Um líder que numera as escritas resolve a ordem sem relógio nenhum, até virar o gargalo.

### Pratique

Um cache é preenchido a partir do banco, e cada entrada leva o carimbo híbrido de quem a gravou no cache. A regra é "maior carimbo vence". Às vezes, um valor antigo substitui o novo e fica. Os relógios estão ótimos. Onde está o erro?

<details><summary>Resposta comentada</summary>

O carimbo é do evento errado. O leitor A lê a versão 1 do banco e trava por um instante. Alguém grava a versão 2, e o leitor B a põe no cache. A volta e grava a versão 1 com carimbo **de agora**, maior que o de B. O carimbo diz corretamente que a gravação de A veio depois; ele não diz que o **dado** é mais novo.

Use a versão do dado: o número da linha, a posição no log do banco ou o carimbo da transação que o criou. O cache recusa versão menor que a atual. O princípio: carimbe o **fato**, e não a entrega. É o mesmo erro de ordenar eventos pela hora em que chegaram.

</details>

### Cartões

**P:** O que se conclui de C(a) < C(b) em um relógio de Lamport?
**R:** Só que b não aconteceu antes de a. Podem ser simultâneos.

**P:** Qual carimbo detecta que duas escritas foram simultâneas?
**R:** O vetorial. Os de um ou dois números escolhem um vencedor em silêncio.

**P:** O que é o comportamento anômalo descrito por Lamport?
**R:** A ordem do sistema contradiz a do mundo, porque a influência passou por fora dele.

**P:** Por que recusar mensagens com carimbo muito no futuro?
**R:** Um relógio adiantado contamina todos os que ouvem dele, e o contador cresce até estourar.

## Latência de cauda: quando o remédio derruba

A aula "Latência sob carga", em Engenharia, mostra o pedido de reforço cortando o p99. Ele também derruba serviços. Aqui está a fronteira.

### A conta da largura

Em *The Tail at Scale*, de 2013, Dean e Barroso partem deste fato: se um servidor em cada chamada demora 1% das vezes e a página espera por 100, 63% das páginas demoram. Vire a conta: que folha você precisa para a **página** ter um p99 bom?

```
folha ≥ 0,99^(1/100) = 0,9999
```

O p99 da página é o **p99,99** da folha. Um painel que mostra o p99 de cada serviço esconde exatamente o que decide.

O artigo traz a medição de um serviço real do Google, vista da raiz:

| Quando termina | p50 | p95 | p99 |
|---|---|---|---|
| Uma folha qualquer | 1 ms | 5 ms | 10 ms |
| 95% das folhas | 12 ms | 32 ms | 70 ms |
| Todas as folhas | 40 ms | 87 ms | 140 ms |

Compare as duas últimas linhas: esperar os 5% finais custa **metade** do p99. Se a resposta puder sair incompleta, essa é a otimização mais barata que existe. O Google a usa na busca, com o cuidado de mantê-la rara.

### A suposição escondida

Os 63% supõem lentidões **independentes**. Se todas as folhas ficam lentas juntas, por uma pausa no banco comum ou uma tarefa agendada no mesmo minuto, a conta muda:

```python
import random

r, paginas, folhas = random.Random(1), 20_000, 100
separadas = sum(any(r.random() < .01 for _ in range(folhas)) for _ in range(paginas))
juntas = sum(r.random() < .01 for _ in range(paginas))
print(f"cada folha lenta por conta própria: {separadas / paginas:.0%} das páginas lentas")
print(f"todas lentas ao mesmo tempo:        {juntas / paginas:.0%} das páginas lentas")
```

Daí sai um conselho estranho do ponto de vista de um só servidor: **sincronize** as tarefas de fundo. Um tranco curto e simultâneo estraga poucas páginas; trancos espalhados estragam quase todas. E sai um diagnóstico: se a lentidão é conjunta, o reforço não ajuda, porque a outra cópia está lenta também.

### O reforço sob carga

No artigo, reforçar depois de 10 ms uma leitura de mil chaves em 100 servidores baixou o p99,9 de **1.800 ms para 74 ms**, com 2% de pedidos a mais. A simulação abaixo muda a causa da lentidão: aqui ela é **fila**.

```python
import heapq, random

def simular(uso, espera=None, teto=1.0, servidores=20, pedidos=40_000):
    r, t, eventos = random.Random(1), 0, []
    for i in range(pedidos):
        t += r.expovariate(uso * servidores)
        eventos.append((t, i, None))
    livre, inicio, fim, extras = [0.0] * servidores, {}, {}, 0
    while eventos:                                       # em ordem de tempo
        t, i, primeiro = heapq.heappop(eventos)
        reforco = primeiro is not None
        if reforco and (fim[i] <= t or extras >= teto * (i + 1)):
            continue                                     # já respondeu, ou o teto acabou
        s = r.choice([x for x in range(servidores) if x != primeiro])
        livre[s] = max(livre[s], t) + r.expovariate(1)   # entra na fila; ninguém cancela
        if reforco:
            extras += 1
            fim[i] = min(fim[i], livre[s])
        else:
            inicio[i], fim[i] = t, livre[s]
            if espera:
                heapq.heappush(eventos, (t + espera, i, s))
    v = sorted(fim[i] - inicio[i] for i in fim)
    return v[int(len(v) * .99)], extras / pedidos

print("uso   sem reforço   com reforço           com teto de 2%")
for uso in (.3, .5, .6, .7):
    a, b, c = simular(uso), simular(uso, 3), simular(uso, 3, .02)
    print(f"{uso:.0%}   p99 {a[0]:5.1f}     p99 {b[0]:7.1f} (+{b[1]:3.0%})     p99 {c[0]:5.1f} (+{c[1]:.0%})")
```

Leia a coluna do meio de cima para baixo. A 30% de uso, o reforço melhora o p99. A 50%, já piora. A 60%, **o sistema não volta mais**: a fila faz os pedidos demorarem, a demora dispara reforços, e os reforços fazem fila. Sem reforço, a mesma carga era tranquila.

O teto não produz milagre. Ele troca a queda por um ganho pequeno ou nenhum, e é por isso que ele é **obrigatório**, e não um ajuste fino.

### As regras

1. **Descubra a causa antes.** Tranco de uma máquina: reforço ajuda. Fila por excesso de uso: reforço é combustível.
2. **Espere o p95** daquela classe de pedido. O artigo aponta que isso limita os extras a cerca de 5%.
3. **Ponha teto por orçamento**, e não só por tempo. Quando tudo fica lento, todos os pedidos passam do p95 antigo.
4. **Cancele.** No artigo, os pedidos *amarrados* vão a dois servidores, e o primeiro a começar avisa o outro.
5. **Só para o que pode repetir** sem dano.
6. **Mande antes a um só.** Um pedido que derruba a folha, enviado a mil delas, derruba mil. O artigo o chama de *canário*.

```mermaid
%% Antes de ligar o reforço: de onde vem a cauda e quem paga pelos pedidos a mais.
flowchart TD
  C([p99 alto]) --> F{Há fila nas folhas?}
  F -->|Sim| U[Reduza o uso]
  F -->|Não| J{Lentas juntas?}
  J -->|Sim| D[Ataque a causa comum]
  J -->|Não| P{Pode repetir?}
  P -->|Não| I[Torne idempotente]
  P -->|Sim| R[Reforço com teto]
```

### Pratique

Uma página chama 40 serviços e tem meta de p99 de 300 ms. Todos os times cumprem a própria meta: p99 de 250 ms. A página tem p99 de 900 ms. O diretor quer saber qual time está falhando. O que você responde e o que propõe?

<details><summary>Resposta comentada</summary>

**Nenhum.** Se as lentidões forem independentes, 1 − 0,99^40 = 33% das páginas têm ao menos uma chamada acima de 250 ms. A meta por time não implica a meta da página; ela exigiria cerca de p99,975 em cada um.

Subir 40 times a esse nível é caro e lento. Antes, mexa na página. **Classifique:** quais das 40 são indispensáveis? Se forem 6, as outras 34 ganham um prazo de 200 ms e um valor padrão. **Junte** chamadas ao mesmo serviço. **Meça a correlação:** se os 40 dependem do mesmo banco, o problema é um só. Só então peça p99,9 aos seis indispensáveis, com prazo repassado e reforço com teto onde a lentidão for de uma máquina. E troque a meta dos times: cada um responde pela sua contribuição na página, medida no rastro, e não por um percentil isolado.

</details>

### Cartões

**P:** Que percentil da folha decide o p99 de uma página com 100 chamadas?
**R:** O p99,99, porque 0,99^(1/100) é 0,9999.

**P:** Quando o pedido de reforço piora o sistema?
**R:** Quando a lentidão é fila: os extras aumentam a carga, que aumenta a fila e os extras.

**P:** Por que sincronizar tarefas de fundo em um serviço com muitas folhas?
**R:** Trancos simultâneos estragam poucas páginas; espalhados, estragam quase todas.

**P:** Por que o reforço precisa de teto, além de tempo de espera?
**R:** Quando tudo fica lento, todos os pedidos passam da espera e a carga dobra.

## Caso resolvido: reproduzir um artigo e achar onde ele quebra

Um colega propõe trocar o balanceador: "sorteie dois servidores e mande para o de fila menor. Há um artigo que prova melhora **exponencial**". Você tem uma tarde para dizer sim ou não.

### 1. A alegação, sem adjetivo

O artigo é *The Power of Two Choices in Randomized Load Balancing*, de Michael Mitzenmacher, publicado em 2001. O modelo: `n` filas; chegadas ao acaso, com carga λ por servidor; cada cliente olha `d` filas sorteadas e entra na menor; atendimento exponencial de média 1.

"Exponencial" aqui tem sentido preciso, e estreito: quando λ se aproxima de 1, o tempo com duas escolhas cresce como o **logaritmo** do tempo com uma. Não quer dizer "muito mais rápido" em qualquer carga. O tempo previsto, com muitas filas, é

```
T(λ) = soma, para i = 1, 2, 3…, de λ elevado a (d^i − d) / (d − 1)
```

Com `d = 1`, o tempo é o clássico `1 / (1 − λ)`. E de duas para três escolhas o ganho é só um fator constante.

### 2. Reproduzir o número publicado

Antes de confiar no **seu** simulador, faça-o acertar uma linha da tabela dos autores. Para 100 filas, a 90% de carga, a tabela 1 traz 2,6454 na simulação e 2,6141 na fórmula com duas escolhas; com três, 2,0614 e 2,0279.

```python
import random

def previsto(carga, d):
    if d == 1:
        return 1 / (1 - carga)
    return sum(carga ** ((d ** i - d) // (d - 1)) for i in range(1, 12))

def simular(carga, d, n=100, ate=2_000, atraso=0):
    r, fila, t, soma, medido, total, foto = random.Random(1), [0] * n, 0, 0, 0, 0, 0
    visto = fila if not atraso else fila[:]
    while t < ate:
        dt = r.expovariate(n * (carga + 1))
        if t > ate / 10:                                  # descarta o começo, com filas vazias
            soma, medido = soma + total * dt, medido + dt
        t += dt
        if atraso and t >= foto:                          # o balanceador só atualiza de vez em quando
            visto, foto = fila[:], t + atraso
        if r.random() < carga / (1 + carga):
            s = min(r.sample(range(n), d), key=visto.__getitem__)
            fila[s] += 1
            total += 1
        else:
            s = r.randrange(n)
            if fila[s]:
                fila[s] -= 1
                total -= 1
    return soma / medido / (carga * n)                    # lei de Little: tempo = quantos / chegada

for d in (1, 2, 3):
    print(f"d = {d}: fórmula {previsto(.9, d):7.4f}   simulação {simular(.9, d):6.3f}")

print("\natraso   d = 1   d = 2   d = 3   a menor de todas")
for atraso in (0, 1, 5, 20):
    print(f"{atraso:6}", *(f"{simular(.9, d, ate=700, atraso=atraso):7.1f}" for d in (1, 2, 3, 100)))
```

A fórmula bate com a publicada nas quatro casas. A simulação fica a poucos por cento, com uma execução curta; o artigo usa a média de dez, com 100 mil unidades de tempo cada. **Reproduzido.** De 10 para 2,6: o colega leu direito.

### 3. Listar as suposições

Agora a parte que decide. O modelo supõe:

| Suposição | No nosso sistema |
|---|---|
| Quem escolhe vê a fila **de agora** | O balanceador recebe contagens a cada poucos segundos |
| Servidores iguais | Há duas gerações de máquina |
| Atendimento exponencial | Alguns relatórios levam 100 vezes mais |
| Qualquer servidor atende qualquer pedido | Há cache por cliente |

A primeira é a mais suspeita, e a mais barata de testar.

### 4. Quebrar uma por vez

A segunda tabela do programa usa a mesma carga, mas o balanceador vê uma **foto** das filas, tirada a cada `atraso`. A unidade é o tempo médio de um atendimento:

```
atraso   d = 1   d = 2   d = 3   a menor de todas
     0     9.2     2.5     2.1     1.1
     1     9.2     2.9     2.6     4.2
     5     9.2     3.9     4.4    12.2
    20     9.2     6.8    10.1    66.1
```

A última coluna é a surpresa. Com informação perfeita, olhar **todas** as filas é o melhor possível. Com um atraso de 5 atendimentos, é pior do que sortear: todos veem a mesma fila curta, e todos correm para ela. É o **efeito manada**.

A ordem também se inverte entre duas e três escolhas. Mais informação velha não é melhor que menos. Duas escolhas resistem porque o sorteio espalha as pessoas, e a comparação só evita os piores casos.

Isto **não** está no artigo de 2001, que supõe a fila de agora. É um resultado nosso, de uma simulação com 100 servidores iguais. Mitzenmacher tratou do tema em outro trabalho, sobre o valor de informação antiga; leia-o antes de generalizar.

### 5. Trazer para a nossa escala

Nosso atendimento médio é de 50 ms, e as contagens chegam a cada 2 segundos. O atraso é de `2.000 / 50 = 40` atendimentos, fora da tabela, no lado ruim. Nessa condição, a simulação dá cerca de 11 para duas escolhas e 10 para o sorteio puro: **o ganho some**.

O problema não é a ideia. É de onde vem o número. O balanceador já sabe, sem atraso nenhum, quantos pedidos **ele mesmo** mandou e ainda não voltaram.

### 6. A resposta

> **Sim, com a contagem local.** Duas escolhas, comparando os pedidos em andamento de cada balanceador, e não a métrica central. Reproduzimos o resultado do artigo; com a nossa métrica de 2 segundos, ele desaparece.
>
> **Ainda não sabemos:** com 12 balanceadores, cada um vê só a própria parte. Também não testamos relatórios longos nem as duas gerações de máquina.
>
> **Teste:** 5% do tráfego por uma semana. Seguimos se o p99 cair 20% ou mais a 70% de uso. Voltamos se a taxa de acerto do cache por cliente cair mais de 3 pontos.

Repare no que a resposta contém: uma decisão, a condição que a sustenta, o que falta saber e um critério para desistir. O artigo ocupa meia linha.

### O que levar

1. **Traduza os adjetivos** da alegação em uma fórmula ou um número.
2. **Reproduza uma linha publicada** antes de usar o seu programa para discordar.
3. **Quebre uma suposição por vez**, começando pela que o seu sistema com certeza viola.
4. **Separe na escrita** o que o artigo mostra do que você mostrou.

### Pratique

Outra proposta chega: "o artigo mostra que três escolhas são melhores que duas; vamos usar cinco". Responda com os dados desta aula e diga qual custo a tabela não mostra.

<details><summary>Resposta comentada</summary>

O artigo diz outra coisa. De uma para duas, a melhora é exponencial; de duas em diante, é um fator constante. A 90% de carga, com fila de agora: 10, depois 2,6, depois 2,0. O primeiro passo tira 7,4 unidades; o segundo, 0,6.

E esse 0,6 supõe informação perfeita. Com atraso de 5 atendimentos, três já perdem de duas; quanto mais escolhas, mais perto da manada. O custo ausente é o de **perguntar**: se cada escolha exige consultar um servidor, cinco escolhas são cinco mensagens por pedido, e a mais lenta delas atrasa a decisão. Fique em duas, e gaste o esforço em melhorar a informação.

</details>

### Cartões

**P:** O que "melhora exponencial" quer dizer no artigo das duas escolhas?
**R:** Perto da carga máxima, o tempo com duas escolhas cresce como o logaritmo do tempo com uma.

**P:** Por que escolher a menor fila pode ser pior que sortear?
**R:** Com informação atrasada, todos veem a mesma fila curta e correm para ela.

**P:** O que fazer antes de usar o seu simulador contra um artigo?
**R:** Reproduzir com ele um número publicado.

**P:** Que contagem um balanceador tem sem atraso?
**R:** A dos pedidos que ele mesmo enviou e ainda não voltaram.
