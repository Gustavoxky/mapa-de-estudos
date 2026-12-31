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
