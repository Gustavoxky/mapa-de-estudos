# Matemática para IA

## Derivar com matrizes

Treinar um modelo é calcular uma derivada com bilhões de entradas. Isso só é viável por causa da **ordem** em que se multiplicam as matrizes. Esta aula completa o laboratório 4, que faz o mesmo com números soltos.

### A derivada é a melhor aproximação linear

Para `f: ℝⁿ → ℝᵐ`, a derivada em x é a matriz J, a **jacobiana**, tal que:

```
f(x + h) = f(x) + J h + erro muito menor que h        J tem m linhas e n colunas
```

A regra da cadeia é só o produto: `J de g∘f = J_g × J_f`. Compor funções é multiplicar aproximações lineares.

### Direta ou reversa

Uma rede com L camadas tem `J = J_L … J₂ J₁`. O produto é associativo, mas o custo depende dos parênteses. Com perda escalar, `J_L` tem **uma linha**:

| Modo | Multiplica a partir de | Uma passada dá |
|---|---|---|
| Direto | Entrada: `J₁v` | A derivada em **uma** direção de entrada |
| Reverso | Saída: `uᵀJ_L` | O gradiente em **todas** as entradas |

Com bilhões de parâmetros e uma saída, o reverso vence por um fator de bilhões. O preço é memória: é preciso guardar os valores intermediários até a volta.

Ninguém monta J. Cada operação só precisa saber calcular `uᵀJ`, o **produto vetor-jacobiana**.

### Uma camada linear

Seja `Y = XW`, com X de forma (lote, n) e W de forma (n, m). Chame de G o gradiente da perda em relação a Y. Então:

```
∂perda/∂W = Xᵀ G        forma (n, m), igual à de W
∂perda/∂X = G Wᵀ        forma (lote, n), igual à de X
```

De onde vem: a variação da perda é `soma(G ∘ dY)`, com `dY = X dW`. Escrita como traço, `tr(Gᵀ X dW) = tr((XᵀG)ᵀ dW)`. O que multiplica `dW` é o gradiente.

**As formas quase decidem sozinhas.** O gradiente tem sempre a forma da variável. Se não tiver, a conta está errada.

### A jacobiana do softmax

```
J = diag(p) − p pᵀ
```

Quando p está quase toda em uma posição, `J ≈ 0`: o softmax **satura** e o gradiente some. Repare que `J` vezes o vetor de uns dá zero, porque somar uma constante às notas não muda as probabilidades.

### Conferir sempre

```python
import numpy as np

rng = np.random.default_rng(0)
X, W, T = rng.normal(size=(5, 3)), rng.normal(size=(3, 2)), rng.normal(size=(5, 2))
perda = lambda W: 0.5 * ((X @ W - T) ** 2).sum()

analitico = X.T @ (X @ W - T)
numerico = np.zeros_like(W)
for i in np.ndindex(W.shape):
    d = np.zeros_like(W); d[i] = 1e-6
    numerico[i] = (perda(W + d) - perda(W - d)) / 2e-6
print(np.abs(analitico - numerico).max() < 1e-6)   # True
```

A diferença **centrada** tem erro proporcional a `h²`; a de um lado só, a `h`. Um h pequeno demais piora tudo, por arredondamento.

### Pratique

Uma rede tem 100 camadas e cada jacobiana encolhe vetores por um fator médio de 0,9. O que acontece com o gradiente na primeira camada? Como as conexões residuais, `y = x + f(x)`, mudam a conta?

<details><summary>Resposta comentada</summary>

O gradiente chega multiplicado por cerca de `0,9¹⁰⁰ ≈ 0,000027`: a primeira camada quase não aprende. Com fator 1,1 seria o oposto, cerca de 13.781 vezes maior, e o treino explodiria. Na conexão residual, a jacobiana é `I + J_f`. Expandindo o produto, há sempre um termo **identidade**, que leva o gradiente intacto da saída à entrada. O caminho direto não impede que os outros termos cresçam, e por isso se usam também normalização e inicialização pequena no fim de cada bloco.

</details>

### Cartões

**P:** Por que o modo reverso é o usado para treinar redes?
**R:** Porque há uma saída escalar e muitos parâmetros: uma passada dá o gradiente em todos.

**P:** Para Y = XW, qual o gradiente em relação a W?
**R:** Xᵀ G, em que G é o gradiente em relação a Y.

**P:** Qual a jacobiana do softmax?
**R:** diag(p) − p pᵀ. Ela se aproxima de zero quando a distribuição se concentra em uma posição.

## Posto baixo: SVD, PCA e LoRA

Matrizes enormes costumam conter pouca informação. O **posto** mede quanta, e a decomposição em valores singulares diz como aproveitá-la.

### A soma de pedaços simples

```
A = U Σ Vᵀ = σ₁u₁v₁ᵀ + σ₂u₂v₂ᵀ + …        σ₁ ≥ σ₂ ≥ … ≥ 0
```

Cada termo é uma matriz de posto 1: uma direção de entrada `v`, uma de saída `u` e uma intensidade `σ`. O teorema de **Eckart e Young** garante que parar no k-ésimo termo dá a melhor aproximação de posto k. O erro, na norma de Frobenius, é a raiz da soma dos `σ²` descartados.

### PCA é SVD com os dados centralizados

Se X tem uma amostra por linha e média zero em cada coluna, os `vᵢ` são as **componentes principais**, e `σᵢ²/(n−1)` é a variância em cada uma.

Dois erros comuns: esquecer de subtrair a média, o que faz a primeira componente apontar para ela, e misturar escalas. Uma coluna em centavos domina outra em anos.

PCA mantém as direções de maior **variância**, que não são sempre as mais **úteis**. O sinal que separa duas classes pode estar em uma direção de variância pequena.

### LoRA: ajustar com posto pequeno

No ajuste fino, em vez de alterar a matriz W inteira, aprende-se uma correção de posto r:

```
W' = W + B A        W: 4096 × 4096      B: 4096 × r      A: r × 4096
```

| | Parâmetros |
|---|---|
| Matriz completa | 16.777.216 |
| LoRA com r = 16 | 131.072, ou 0,78% |

Começa-se com B = 0, de modo que o modelo parte exatamente do original. Se A também fosse zero, nada aprenderia: o gradiente de cada uma é proporcional à outra.

A aposta é que a **mudança** necessária tenha posto baixo, e não que W tenha. Costuma valer para adaptar estilo ou formato e falhar quando há muito conhecimento novo.

### O condicionamento

A razão `σ₁/σₙ` é o **número de condição**: quanto um erro relativo na entrada pode ser ampliado ao resolver `Ax = b`. Com condição `10⁸` e 16 dígitos de precisão, restam cerca de 8 confiáveis. Formar `XᵀX` **eleva ao quadrado** a condição, e por isso boas bibliotecas resolvem mínimos quadrados por QR ou SVD.

### Pratique

Os valores singulares de uma matriz 1000 × 1000 são 10, 5, 1 e 997 valores iguais a 0,1. Vale guardar só três componentes?

<details><summary>Resposta comentada</summary>

A energia total é `100 + 25 + 1 + 997 × 0,01 = 135,97`. As três primeiras têm 126, ou **92,7%**. O erro relativo na norma de Frobenius é `√(9,97/135,97) ≈ 27%`, e não 7%: a energia usa quadrados, e a porcentagem engana. Mas a norma **espectral**, o pior caso para um vetor, tem erro de só 0,1 sobre 10, isto é, 1%. A decisão depende do uso. Se os valores de 0,1 forem ruído, removê-los até ajuda; se forem 997 fatos raros que o modelo aprendeu, cortá-los apaga a cauda. Meça na tarefa, e não na matriz.

</details>

### Cartões

**P:** O que o teorema de Eckart e Young garante?
**R:** Truncar a SVD nos k maiores valores singulares dá a melhor aproximação de posto k.

**P:** Por que a LoRA começa com B = 0 e A diferente de zero?
**R:** Com B = 0 o modelo parte do original; com A diferente de zero, B recebe gradiente e o treino anda.

**P:** Quantos parâmetros tem uma LoRA de posto r em uma matriz m × n?
**R:** r × (m + n).

## Informação: entropia e divergência

A função de perda dos modelos de linguagem vem da teoria da informação. Conhecê-la explica o que o treino pode e o que não pode alcançar.

### Surpresa e entropia

Um evento de probabilidade p traz `−log p` de informação. O logaritmo é o que faz a informação de eventos independentes **somar**. A entropia é a surpresa média:

```
H(p) = −Σ p(x) log p(x)
moeda justa: 1 bit          moeda 90/10: 0,469 bit
```

É também um limite físico: nenhum código sem perda usa, em média, menos bits por símbolo que a entropia da fonte.

### Entropia cruzada e KL

Se os dados vêm de p e o modelo acredita em q, a surpresa média é a entropia cruzada:

```
H(p, q) = H(p) + KL(p‖q)        KL(p‖q) = Σ p(x) log [p(x)/q(x)] ≥ 0
```

O primeiro termo não depende do modelo. Treinar só reduz a KL, e **a perda nunca chega a zero** se o texto tiver incerteza própria: há várias continuações boas para "bom dia,".

Que a KL não é negativa segue da desigualdade de Jensen, porque o logaritmo é côncavo. Ela vale zero só quando p = q.

### A ordem dos argumentos importa

KL não é distância: não é simétrica. Ao ajustar um q simples a um p com dois picos:

| Minimizar | Castiga | Resultado |
|---|---|---|
| `KL(p‖q)` | q ≈ 0 onde p > 0 | q **cobre** os dois picos, e o vale entre eles |
| `KL(q‖p)` | q > 0 onde p ≈ 0 | q escolhe **um** pico |

A máxima verossimilhança é a primeira. O aprendizado por reforço com penalidade de KL em relação ao modelo de referência usa a segunda, o que ajuda a explicar respostas mais uniformes depois do ajuste por preferências.

### Perplexidade

É a exponencial da perda média por token. Perda de 2 nats dá `e² ≈ 7,4`: o modelo está tão indeciso quanto se escolhesse entre 7,4 opções iguais. Só se comparam perplexidades com o **mesmo tokenizador** e o mesmo texto, porque a média é por token.

### O limite inferior variacional

Quando o modelo tem variáveis ocultas z, `log p(x)` é intratável. Escolhe-se uma aproximação q(z|x) e maximiza-se um limite:

```
log p(x)  ≥  E_q[log p(x|z)] − KL(q(z|x)‖p(z))
             reconstruir bem     não se afastar do prior
```

A folga é exatamente `KL(q(z|x)‖p(z|x))`. Autocodificadores variacionais e modelos de difusão podem ser derivados desse mesmo limite.

### Pratique

Um colega propõe avaliar um modelo por `KL(p‖q)` entre a distribuição de palavras do texto real e a do modelo, estimada por contagem em mil palavras geradas. O resultado deu infinito. O modelo é péssimo?

<details><summary>Resposta comentada</summary>

Não dá para concluir. Basta **uma** palavra presente no texto real e ausente da amostra gerada para q ser zero ali e a KL, infinita. Com mil palavras, muitas palavras raras faltam por acaso. O problema é o estimador. Alternativas: usar as probabilidades que o modelo **atribui**, que nunca são exatamente zero com softmax, e calcular a entropia cruzada no texto real; ou usar a divergência de Jensen e Shannon, sempre finita. E mesmo com q certo, a distribuição de palavras soltas ignora a ordem: um texto embaralhado teria nota perfeita.

</details>

### Cartões

**P:** Como a entropia cruzada se decompõe?
**R:** Entropia dos dados mais KL(p‖q). Só a segunda parte depende do modelo.

**P:** O que faz a KL(q‖p) ao ajustar q simples a p com vários picos?
**R:** Tende a escolher um pico, porque castiga pôr massa onde p é quase zero.

**P:** O que é a perplexidade?
**R:** A exponencial da perda média por token: o número efetivo de opções equiprováveis.

## Otimização: por que o treino converge

A trilha de fundamentos mostra a descida em uma tigela. Aqui estão os teoremas, o que eles supõem e onde a prática os contraria.

### Três hipóteses

- **L-suave**: o gradiente não muda mais rápido que L vezes a distância. Permite confiar no passo.
- **Convexa**: a função fica acima de suas tangentes. Todo mínimo local é global.
- **μ-fortemente convexa**: há curvatura de pelo menos μ em toda direção. O mínimo é único.

### O lema da descida

Com passo `1/L`, cada iteração garante:

```
f(x_novo) ≤ f(x) − ‖∇f(x)‖² / (2L)
```

Só usa a suavidade. Some sobre T passos e obtenha, **mesmo sem convexidade**, que algum gradiente visitado é pequeno: o menor `‖∇f‖²` é no máximo `2L(f(x₀) − f*)/T`. Isso garante aproximar-se de um ponto **estacionário**, e não de um mínimo.

### As taxas

| Hipótese | Método | Erro após k passos |
|---|---|---|
| Convexa e suave | Gradiente | Da ordem de 1/k |
| Convexa e suave | Nesterov | Da ordem de 1/k² |
| Fortemente convexa | Gradiente | `(1 − μ/L)ᵏ` |
| Fortemente convexa | Acelerado | Cerca de `(1 − √(μ/L))ᵏ` |

Com `L/μ = 100`, reduzir o erro um milhão de vezes leva cerca de 1.375 passos pela terceira linha e 131 pela quarta. A inércia troca a condição pela **raiz** dela. Entre métodos que só usam gradientes, não se melhora a ordem: há limites inferiores provados.

### Com ruído

O SGD usa um gradiente sem viés, com variância σ². Com passo fixo η, ele não converge ao mínimo: fica vagando em uma região de tamanho proporcional a `ησ²`. Daí o **decaimento** do passo no fim do treino. As condições clássicas de Robbins e Monro pedem passos que somem infinito, para chegar a qualquer lugar, com quadrados de soma finita, para o ruído se calar.

### Adam em duas linhas

```
m ← β₁m + (1−β₁)g          v ← β₂v + (1−β₂)g²
θ ← θ − η · m̂ / (√v̂ + ε)          m̂, v̂ corrigem o início em zero
```

Cada parâmetro recebe um passo de tamanho próximo de η, qualquer que seja a escala do gradiente. Há funções convexas em que o Adam original não converge; variantes corrigem isso, e na prática o decaimento do passo costuma bastar. No **AdamW**, o decaimento dos pesos é aplicado fora da divisão, para que todos encolham por igual.

### O que a teoria não previa

Pela teoria clássica, o passo deve ficar abaixo de `2/curvatura`. Medições em redes treinadas com lote completo mostram a curvatura **subindo** até perto de `2/η` e parando ali, com a perda oscilando e ainda assim caindo. É a *borda da estabilidade*. As hipóteses do lema falham, e o treino funciona. As explicações existentes cobrem parte dos casos.

### Pratique

A perda cai bem e estaciona. Reduzir η dez vezes a faz cair de novo, de repente. O que isso revela? Por que não começar já com o η menor?

<details><summary>Resposta comentada</summary>

O treino estava no **piso de ruído**: o passo fixo mantinha os parâmetros vagando a uma distância proporcional a `ησ²`. Diminuir η encolhe a região, e a perda cai logo. Se o platô fosse um ponto de sela ou um vale plano, um passo menor deixaria tudo mais lento. Começar com η pequeno levaria muito mais passos para percorrer a distância inicial e, em redes, muitas vezes termina em soluções piores. Aumentar o lote dez vezes tem efeito parecido, porque reduz σ²: é um bom teste para confirmar o diagnóstico.

</details>

### Cartões

**P:** O que o lema da descida garante sem convexidade?
**R:** Que algum gradiente visitado fica pequeno: aproximação de um ponto estacionário, e não de um mínimo.

**P:** Como a aceleração muda a dependência do número de condição?
**R:** Troca L/μ pela raiz de L/μ no número de passos.

**P:** Por que o SGD com passo fixo não chega ao mínimo?
**R:** O ruído do gradiente o mantém vagando em uma região proporcional ao passo e à variância.

## A geometria das altas dimensões

Representações de texto vivem em centenas ou milhares de dimensões. A intuição de três dimensões falha ali, e falha de modo previsível.

### Quase tudo é perpendicular

Sorteie duas direções independentes em dimensão d. O cosseno entre elas tem média 0 e desvio `1/√d`:

| d | Desvio do cosseno |
|---|---|
| 3 | 0,577 |
| 768 | 0,036 |
| 4096 | 0,016 |

Em 768 dimensões, um cosseno de 0,2 está a mais de cinco desvios do acaso. Mas **isso supõe direções uniformes**. Representações reais se concentram em um cone, e textos sem relação podem ter cosseno 0,7. Compare com a distribuição do seu modelo, e nunca com um limiar fixo.

### O volume mora na casca

A fração do volume de uma bola a menos de 1% da superfície é `1 − 0,99ᵈ`. Em três dimensões, 3%. Em 768, **99,96%**. Do mesmo modo, uma normal padrão em dimensão d fica quase toda perto do raio `√d`, e não na origem, embora a densidade seja máxima lá. Por isso a interpolação reta entre dois ruídos passa por uma região que o modelo gerador quase nunca viu.

### Espremer sem estragar

> **Johnson e Lindenstrauss.** n pontos em qualquer dimensão podem ser levados a cerca de `8 ln(n)/ε²` dimensões mantendo todas as distâncias ao quadrado dentro de um fator `1 ± ε`.

E basta uma matriz **aleatória**. A dimensão original não aparece na fórmula. O logaritmo vem da soma de probabilidades de falha sobre os pares, cada uma exponencialmente pequena.

A letra miúda: com um milhão de pontos e ε = 0,1, a conta dá cerca de 11 mil dimensões, mais do que a maioria das representações tem. Com ε = 0,5, cerca de 440. O teorema protege **todos** os pares no pior caso; para busca aproximada costuma bastar menos.

### Mais conceitos que dimensões

Em dimensão d cabem só d direções perpendiculares, mas um número **exponencial** em d de direções quase perpendiculares. A hipótese da *superposição* propõe que as redes aproveitam isso: guardam mais conceitos que neurônios e pagam com um pouco de interferência. Isso ajuda a explicar por que um neurônio responde a coisas sem relação, e motiva os autocodificadores esparsos usados para interpretar modelos.

### Vizinhos que deixam de ser próximos

Com coordenadas independentes, a razão entre a distância ao ponto mais próximo e ao mais distante **tende a 1** quando d cresce. A busca por vizinhos perderia o sentido. Ela funciona porque dados reais têm **dimensão intrínseca** baixa: ficam perto de superfícies com poucas direções livres.

### Pratique

Você tem 10 milhões de vetores de dimensão 1536 em 32 bits e quer reduzir memória. Compare: guardar só as primeiras 256 coordenadas, projetar ao acaso para 256 ou usar PCA com 256.

<details><summary>Resposta comentada</summary>

Os originais ocupam `10⁷ × 1536 × 4 ≈ 61 GB`; todas as opções caem para cerca de 10 GB. **Truncar** só é seguro se o modelo foi treinado para isso, com a informação ordenada nas primeiras coordenadas; caso contrário, é uma escolha arbitrária. A **projeção aleatória** tem garantia para quaisquer dados, mas, com 256 dimensões e esse n, o ε do teorema passa de 0,7: garantia fraca. A **PCA** aproveita a estrutura dos seus dados e costuma vencer se a variância estiver concentrada, mas precisa ser refeita quando os dados mudam. Decida medindo, em consultas reais, quantos dos 10 vizinhos verdadeiros continuam entre os 10 encontrados. Compare também com **reduzir a precisão** para 8 bits, que dá quatro vezes menos memória e em geral perde pouco.

</details>

### Cartões

**P:** Qual o desvio do cosseno entre duas direções aleatórias em dimensão d?
**R:** 1/√d.

**P:** De que depende a dimensão no lema de Johnson e Lindenstrauss?
**R:** Do logaritmo do número de pontos e de 1/ε². Não depende da dimensão original.

**P:** Por que a busca por vizinhos funciona em dimensão alta, apesar da teoria?
**R:** Porque dados reais têm dimensão intrínseca baixa.

## A matemática da atenção

A atenção cabe em uma linha. Cada símbolo dela resolve um problema matemático específico.

```
Atenção(Q, K, V) = softmax(Q Kᵀ / √d) V
```

### Por que dividir por √d

Se as coordenadas de q e k são independentes, com média 0 e variância 1, então `q·k` soma d termos de variância 1. A variância é **d**, e o desvio, √d. Com d = 1024, as notas teriam desvio 32: o softmax ficaria quase todo em uma posição, a jacobiana `diag(p) − ppᵀ` iria a zero, e o gradiente sumiria. Dividir por √d devolve a variância a 1, **no início do treino**.

### Uma média ponderada pelo parecido

Cada saída é uma média dos valores, com pesos positivos de soma 1. Logo ela fica dentro da **envoltória convexa** dos valores. A forma é a do estimador de Nadaraya e Watson, de 1964, com o núcleo `exp(q·k/√d)`: uma regressão em que a noção de semelhança é aprendida.

### Simetria e posição

Sem codificar posições, permutar os tokens permuta as saídas do mesmo jeito: `f(PX) = P f(X)`. É **equivariância**. "O cão mordeu o homem" e "o homem mordeu o cão" dariam as mesmas representações por palavra. A posição tem de entrar de fora.

A codificação **rotatória** (RoPE) gira pares de coordenadas por um ângulo proporcional à posição. Como rotações preservam o produto interno,

```
⟨R(aθ)q, R(bθ)k⟩ = ⟨q, R((b−a)θ)k⟩
```

a nota depende só da **distância** `b − a`. É teoria de grupos em produção: `R(a)` é uma representação do grupo das translações.

### O custo e as saídas

Com n tokens, há `n²` notas. Dobrar o contexto quadruplica essa conta. Famílias de solução:

| Ideia | Troca |
|---|---|
| Atenção esparsa ou em janela | Menos pares, informação distante em mais saltos |
| Núcleo aproximado por `φ(q)·φ(k)` | Custo linear em n, aproximação com erro |
| Cálculo exato em blocos | Mesma conta, muito menos tráfego de memória |

A segunda usa associatividade: `(φ(Q)φ(K)ᵀ)V = φ(Q)(φ(K)ᵀV)`. O mesmo produto, com outros parênteses, deixa de formar a matriz n × n.

### O que ela consegue calcular

Transformers de profundidade fixa e precisão logarítmica cabem na classe de circuitos **TC⁰**. Acredita-se que certos problemas sequenciais, como avaliar fórmulas aninhadas quaisquer, estejam fora dela. Escrever passos intermediários aumenta o poder: cada token gerado é mais uma rodada de cálculo. É uma razão formal para o raciocínio por extenso ajudar.

### Pratique

Uma cabeça de atenção precisa copiar exatamente o valor de um token entre 1000, com peso de pelo menos 0,99. Quanto a nota dele precisa superar as demais, supostas iguais?

<details><summary>Resposta comentada</summary>

Com vantagem `Δ`, o peso é `e^Δ / (e^Δ + 999)`. Exigir 0,99 dá `e^Δ ≥ 99 × 999 = 98.901`, ou `Δ ≥ 11,5`. Com um milhão de tokens, sobe para cerca de 18,4. A vantagem necessária cresce com o **logaritmo** do contexto, o que é administrável, mas mostra por que contextos longos diluem a atenção: uma cabeça calibrada em mil tokens com Δ = 11,5 daria, em um milhão, só cerca de 9% ao token certo. Notas maiores também empurram o softmax para a saturação, onde o gradiente é pequeno.

</details>

### Cartões

**P:** Por que a atenção divide por √d?
**R:** Porque o produto de vetores com coordenadas de variância 1 tem desvio √d, o que saturaria o softmax.

**P:** O que acontece com a atenção sem codificação de posição ao permutar os tokens?
**R:** As saídas são permutadas do mesmo jeito: ela é equivariante e não distingue a ordem.

**P:** Que propriedade o RoPE obtém ao girar consultas e chaves?
**R:** A nota passa a depender só da diferença entre as posições.

## Difusão: gerar invertendo o ruído

Destruir uma imagem com ruído é fácil. A surpresa é que o caminho de volta também é uma equação, e só lhe falta uma função, que uma rede pode aprender.

### A ida

Misture dado e ruído, com `ᾱ` indo de 1 a quase 0:

```
x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε        ε ~ N(0, I)
```

Os coeficientes têm quadrados que somam 1, para manter a variância. Não é preciso simular passo a passo: soma de normais é normal, e salta-se direto a qualquer t. É isso que torna o treino barato.

### O que a rede aprende

Ela recebe `x_t` e t e prevê o ruído, com erro quadrático:

```
perda = E ‖ε − ε_θ(x_t, t)‖²
```

O minimizador do erro quadrático é a esperança condicional, `E[ε | x_t]`. E ela tem outro nome. O **escore** é o gradiente do log da densidade, a direção em que os dados ficam mais prováveis, e vale:

```
∇ log p_t(x) = −E[ε | x_t = x] / √(1 − ᾱ_t)
```

Prever o ruído **é** aprender o escore. O ganho é grande: a densidade exige uma constante de normalização intratável, e o gradiente do log a elimina.

### A volta

Um resultado de Anderson, de 1982, diz que um processo de difusão tem um reverso, também de difusão, cuja única parte desconhecida é o escore:

```
ida:    dx = f(x,t) dt + g(t) dW
volta:  dx = [f(x,t) − g(t)² ∇log p_t(x)] dt + g(t) dW̄        com o tempo correndo para trás
```

Há ainda uma equação **sem ruído** com as mesmas distribuições em cada instante, trocando `g²` por `g²/2` e removendo o último termo. Ela é determinística, permite passos maiores e dá a verossimilhança exata do modelo.

*Flow matching* chega ao mesmo tipo de equação por outro lado: escolhe caminhos de ruído a dado, por exemplo retas, e treina a rede para prever a **velocidade**.

### Orientar

Por Bayes, `∇log p(x|c) = ∇log p(x) + ∇log p(c|x)`. A orientação sem classificador exagera a diferença:

```
ε̂ = ε(x, ∅) + w · [ε(x, c) − ε(x, ∅)]        w > 1 reforça a condição c
```

Com w alto, as imagens obedecem mais ao texto e variam menos. Para w diferente de 1, o resultado não corresponde, em geral, a uma amostra exata de alguma distribuição simples: é um ajuste que funciona.

### Pratique

Os dados são só dois pontos, −1 e +1, igualmente prováveis. Partindo de puro ruído, qual a melhor previsão de x₀ em um único passo? Por que a difusão usa muitos?

<details><summary>Resposta comentada</summary>

A previsão ótima é `E[x₀ | x_t] = tanh(√ᾱ · x_t / (1 − ᾱ))`. Com `ᾱ ≈ 0`, ela é quase **zero**: a média dos dois pontos, um valor que nunca ocorre nos dados. Em imagens, é o borrão médio. Dando um passo pequeno nessa direção e perguntando de novo, `x_t` já pende um pouco para um lado, a tangente hiperbólica cresce, e a trajetória **se decide** por −1 ou +1. Vários passos transformam uma média em uma escolha. Métodos que geram em um ou poucos passos precisam aprender o destino da trajetória inteira, e não a média.

</details>

### Cartões

**P:** O que é o escore de uma distribuição?
**R:** O gradiente do log da densidade em relação ao dado. Não depende da constante de normalização.

**P:** Qual a relação entre prever o ruído e o escore?
**R:** O escore é menos a esperança do ruído dado x_t, dividida por √(1 − ᾱ_t).

**P:** Por que gerar em um só passo com o preditor de erro quadrático dá um borrão?
**R:** Porque ele prevê a média condicional, que mistura todos os dados possíveis.

## Generalizar: o que se pode garantir

O modelo acerta nos dados que viu. O que isso diz sobre os que não viu? Há respostas exatas, e elas servem tanto para escolher modelos quanto para ler avaliações.

### Um modelo fixo

Se o modelo foi escolhido **antes** de ver os n exemplos independentes de teste, a desigualdade de Hoeffding limita o erro da taxa de acerto:

```
P(|medida − real| ≥ ε) ≤ 2 e^(−2nε²)        ε = √( ln(2/δ) / (2n) )
```

Com 1.000 perguntas e 95% de confiança, ε = **4,3 pontos**. Para 2 pontos são precisas 4.612 perguntas. Reduzir a margem à metade custa quatro vezes mais. Dois modelos com 81% e 83% em mil perguntas estão, por esse limite, empatados. Comparar **por pergunta**, nas mesmas questões, distingue melhor.

### Escolher o melhor de vários

Testar muitos e ficar com o melhor muda a conta. Somando as chances de falha de M modelos:

```
ε = √( ln(2M/δ) / (2n) )
```

Com M = 20 e n = 1.000, a margem vai a 5,8 pontos. O custo é só logarítmico em M, mas vale para escolhas fixadas **de antemão**. Ajustar repetidamente olhando o mesmo teste consome a garantia mais depressa. Daí o conjunto final, usado uma vez.

### Classes infinitas

Redes têm infinitos parâmetros possíveis. A **dimensão VC** substitui o número de modelos: é o maior número de pontos que a classe consegue rotular de todas as formas. Retas no plano têm dimensão 3. A folga entre treino e teste fica da ordem de `√(VC/n)`, a menos de logaritmos.

### Onde a teoria clássica falha

Redes grandes decoram até **rótulos sorteados**. A mesma classe que generaliza com rótulos reais memoriza lixo. Logo, nenhum limite que dependa só da classe explica o sucesso: com capacidade tão grande, ele diz apenas que o erro está abaixo de 100%.

Outro fenômeno é a **descida dupla**. Aumentando o modelo, o erro de teste cai, sobe até o ponto em que ele mal consegue interpolar os dados e depois **cai de novo**. Na regressão linear, há explicação: perto de p = n, existe só uma solução, com norma enorme; com p muito maior, há muitas, e o gradiente partindo do zero encontra a de **menor norma**. A preferência embutida no algoritmo faz o papel da regularização.

### O que não se garante

Todos esses teoremas supõem que treino, teste e uso venham da **mesma distribuição**. Usuários novos, outro idioma ou um ataque ficam fora. E o teorema *no free lunch* lembra: na média sobre todos os problemas possíveis, nenhum método vence. Aprender exige uma aposta sobre o mundo.

### Pratique

Uma equipe testou 200 variações de instrução nas mesmas 500 perguntas e anunciou a melhor, com 88%, contra 84% da original. O ganho é real?

<details><summary>Resposta comentada</summary>

Não dá para afirmar. O limite com M = 200, n = 500 e δ = 0,05 dá `ε = √(ln(8000)/1000) ≈ 9,5` pontos. Hoeffding é pessimista, então vale uma segunda conta: o desvio de uma taxa de 84% em 500 perguntas é `√(0,84 × 0,16/500) ≈ 1,6` ponto. O máximo de 200 variações **igualmente boas** e independentes ficaria uns 2,7 desvios acima da média, ou 4,5 pontos: 88% é o que se esperaria **sem melhora alguma**. Como as variações respondem às mesmas perguntas, seus erros se correlacionam e o efeito real é menor, mas a suspeita fica. Solução: pegue a vencedora e a original, rode ambas em perguntas **novas** e compare questão por questão.

</details>

### Cartões

**P:** Como a margem de uma avaliação depende do número de perguntas?
**R:** Cai com a raiz: metade da margem exige quatro vezes mais perguntas.

**P:** Qual o custo de escolher o melhor entre M modelos fixados de antemão?
**R:** A margem passa a usar ln(2M/δ): cresce com a raiz do logaritmo de M.

**P:** Que experimento mostra que a capacidade da classe não explica a generalização das redes?
**R:** Redes que generalizam com rótulos reais também decoram rótulos sorteados.

## Por que o treino vira NaN

Daqui até o fim da trilha, o nível é **avançado**: cada aula parte de uma decisão de projeto e chega à conta que a sustenta. A primeira trata de fórmulas certas no papel que falham no processador.

### O que cabe em cada formato

| Formato | Maior valor | Menor valor acima de zero | Próximo número depois de 1 |
|---|---|---|---|
| fp32 | cerca de 3 × 10³⁸ | cerca de 10⁻⁴⁵ | 1 + 10⁻⁷ |
| fp16 | **65.504** | 6 × 10⁻⁸ | 1 + 0,001 |
| bf16 | cerca de 3 × 10³⁸ | cerca de 10⁻⁴⁰ | 1 + **0,008** |

O fp16 perde nos extremos. O bf16 tem o alcance do fp32 e perde na precisão. Cada um quebra de um jeito, e o `NaN` quase sempre é o **segundo** defeito: antes dele houve um infinito, ou um zero onde não devia.

### Quatro quebras em vinte linhas

```python
import numpy as np
np.seterr(all="ignore")
meia = np.float16

def ingenuo(z):
    e = np.exp(z)
    return e / e.sum()

def log_softmax(z):
    z = z - z.max()                          # não muda o resultado; o maior expoente vira zero
    return z - np.log(np.exp(z).sum())

z = np.array([12, 10, -8], dtype=meia)
print("softmax ingênuo:      ", ingenuo(z))
print("log depois do softmax:", np.log(ingenuo(z - z.max())))
print("log_softmax direto:   ", log_softmax(z))

print("1e-8 em fp16:", meia(1e-8), "  0 / (0 + 1e-8):", meia(0) / (meia(0) + meia(1e-8)))

peso = meia(1)
for _ in range(1_000):
    peso = peso + meia(0.0004)
print("1 mais mil passos de 0,0004:", peso)

x = np.random.default_rng(0).normal(10_000, 1, 100_000).astype(np.float32)
print("variância por E[x²] − E[x]²:", (x * x).mean() - x.mean() ** 2, "  pela diferença:", ((x - x.mean()) ** 2).mean())
```

1. **Estouro.** `e¹²` passa de 65.504 e vira infinito; infinito dividido por infinito é `NaN`. Um logit de 12 é comum.
2. **Sumiço.** A probabilidade pequena vira zero, e o log dela, menos infinito. Basta essa classe ser a certa para a perda ser infinita.
3. **Proteção que não protege.** O `1e-8` do Adam **é zero** em fp16. A divisão que ele deveria salvar vira `NaN`.
4. **Passo engolido.** Cada soma arredonda de volta para 1. Depois de mil passos, o peso não andou, e nada avisa.

A variância em fp32 mostra a quinta, o **cancelamento**: subtrair dois números enormes e quase iguais apaga os dígitos que interessavam. Saiu até negativa, e a raiz disso é `NaN`.

### A regra do deslocamento

Para qualquer constante `m`:

```
log Σ e^(zᵢ) = m + log Σ e^(zᵢ − m)
```

Com `m` igual ao maior `z`, todo expoente fica em zero ou abaixo, e a soma fica entre 1 e n. Não há estouro possível. Blanchard e Higham analisaram o arredondamento: a versão deslocada é tão exata quanto a original. E mostram um detalhe útil: para obter o **softmax**, dividir pela soma deslocada costuma ser mais exato que calcular `exp(z − logsoma)`.

O princípio vale além dela: **fique no logaritmo até o fim**. Funções que recebem logits existem por isso. Aplicar softmax e depois log é jogar fora a informação e pedi-la de volta.

### Escalar a perda

Gradientes pequenos somem em fp16: abaixo de 2⁻²⁴, viram zero. Como o gradiente é linear na perda, multiplique a perda por S, calcule, e divida o gradiente por S **já em fp32**. O artigo *Mixed Precision Training* mostra um detector de objetos que diverge sem isso e treina com S = 8.

A receita tem três peças, cada uma para uma quebra:

- Contas da rede em meia precisão.
- Pesos e somas do otimizador em fp32, contra o passo engolido.
- Escala da perda, contra o sumiço. A versão dinâmica dobra S de tempos em tempos e, ao ver infinito, pula o passo e divide S por dois.

Com bf16, a terceira é quase sempre dispensável. A segunda, **não**: com degraus de 0,008 perto de 1, ele engole passos ainda maiores.

### Cortar o gradiente não cura

Cortar pela norma limita um gradiente grande. Se um valor já é infinito, a norma é infinita, e o corte produz `inf / inf`. Todos os pesos viram `NaN` de uma vez. Verifique se a norma é finita **antes** de cortar.

### Achar a primeira quebra

1. Guarde a semente, o lote e os pesos do passo anterior. Sem reproduzir, não há diagnóstico.
2. Rode só esse passo em fp32. Se passar, é representação; se falhar, é a conta ou o dado.
3. Procure o primeiro tensor não finito **na ida**. Se a ida estiver limpa, procure na volta.
4. Suspeite de `log`, `sqrt`, `exp`, divisão e de máscaras com linha inteira vazia: o softmax de só menos infinitos é `0/0`.
5. Olhe a semana anterior: a maior ativação e a escala S costumam mudar horas antes.

### Pratique

Para evitar a raiz de negativos, alguém escreve `onde(x > 0, raiz(x), 0)`. A saída está sempre certa, mas o gradiente vira `NaN` quando algum `x` é zero. Por quê, e como corrigir?

<details><summary>Resposta comentada</summary>

A derivação automática percorre **os dois ramos**. Em `x = 0`, a derivada da raiz é infinita, e a máscara multiplica esse ramo por zero: `0 × ∞ = NaN`. O valor escolhido na ida não apaga a conta da volta.

A correção é tornar a **entrada** segura antes da função: `seguro = onde(x > 0, x, 1)` e depois `onde(x > 0, raiz(seguro), 0)`. Agora o ramo descartado tem derivada finita, e zero vezes finito é zero. Somar um épsilon dentro da raiz também evita o `NaN`, mas muda o resultado de todos os valores pequenos, e perto de zero produz um gradiente enorme, em vez de nenhum.

</details>

### Cartões

**P:** Por que subtrair o maior logit antes do softmax?
**R:** O resultado não muda, e todo expoente fica em zero ou abaixo, sem estouro.

**P:** O que acontece com o épsilon de 1e-8 em fp16?
**R:** Vira zero, e deixa de proteger a divisão.

**P:** Por que manter os pesos em fp32 mesmo usando bf16?
**R:** Passos pequenos somem no arredondamento da soma, e o peso para de andar sem aviso.

**P:** Por que cortar o gradiente pela norma não resolve infinitos?
**R:** A norma também é infinita, e a divisão espalha NaN por todos os pesos.

## Quantizar: quanto custa cada bit

Guardar pesos em 4 bits em vez de 16 divide a memória por quatro. A pergunta não é se há erro, e sim **onde** ele cai.

### O erro de arredondar

Com degraus de tamanho Δ, o erro de cada valor se espalha por igual entre `−Δ/2` e `Δ/2`. A média do quadrado é

```
erro² = Δ² / 12
```

Um bit a mais corta Δ pela metade e divide o erro quadrático por **quatro**. E Δ depende do **maior** valor, não do típico. Toda a dificuldade está nessa segunda frase.

```python
import numpy as np
r = np.random.default_rng(0)

def arredondar(w, bits, maior):
    topo = 2 ** (bits - 1) - 1
    return np.clip(np.round(w / maior * topo), -topo, topo) / topo * maior

erro = lambda w, q: ((w - q) ** 2).sum() / (w ** 2).sum()

W = r.normal(size=(256, 256))
for bits in (8, 6, 4, 3, 2):
    print(f"{bits} bits: erro relativo {erro(W, arredondar(W, bits, abs(W).max())):.2%}")

X = r.normal(size=(1000, 256))
X[:, 7] *= 60                                   # uma dimensão muito maior que as outras
resto = np.arange(256) != 7
for nome, maior in (("uma escala só", abs(X).max()), ("uma por dimensão", abs(X).max(axis=0))):
    q = arredondar(X, 8, maior)[:, resto]
    print(f"{nome}: erro {erro(X[:, resto], q):.3%} nas outras 255; a dimensão 0 usa {len(np.unique(q[:, 0]))} valores")
```

Uma dimensão entre 256 estraga todas as outras: 8 bits oferecem 255 valores, e as dimensões comuns usam **meia dúzia**. Você pagou por 8 bits e recebeu menos de 3.

### Os valores extremos existem mesmo

Em *LLM.int8()*, Dettmers e outros acharam nos modelos de linguagem dimensões que são enormes sempre, em quase todas as camadas, a partir de uns 6,7 bilhões de parâmetros. São cerca de 0,1% das dimensões, e não são lixo: zerá-las piora a perplexidade em 600 a 1.000%. Zerar a mesma quantidade ao acaso piora 0,1%.

Daí as três saídas, que são a mesma ideia em lugares diferentes:

- **Separar**: as poucas dimensões extremas ficam em 16 bits, o resto em 8. É a do *LLM.int8()*.
- **Uma escala por canal ou por grupo**: nos **pesos** é barato, porque eles não mudam.
- **Mudar a dificuldade de lugar**: dividir a ativação por `s` e multiplicar a coluna do peso por `s` não altera o produto. O *SmoothQuant* escolhe `s` para que as ativações, difíceis, fiquem mais iguais, à custa dos pesos, fáceis.

### O erro que importa é o da saída

Ninguém usa os pesos; usa-se `X·w`. Com δ sendo o erro nos pesos:

```
erro da saída = ‖X δ‖² = δᵀ (XᵀX) δ
```

Errar em uma direção que as entradas quase não usam é de graça. O *GPTQ* explora isso: arredonda um peso por vez e deixa os que faltam **absorverem** o erro. A versão abaixo refaz a conta inteira a cada passo; o artigo chega ao mesmo lugar com muito menos trabalho.

```python
import numpy as np
r, d = np.random.default_rng(0), 48
mistura = r.normal(size=(d, d)) * np.logspace(0, -1.5, d)     # entradas correlacionadas
X = r.normal(size=(2_000, d)) @ mistura.T
w = r.normal(size=d)
alvo = X @ w

def quantizar(bits, compensar):
    q, topo = w.copy(), 2 ** (bits - 1) - 1
    passo = abs(w).max() / topo
    for i in range(d):
        q[i] = np.clip(np.round(q[i] / passo), -topo, topo) * passo
        if compensar and i + 1 < d:                          # os que faltam se ajustam ao que sobrou
            falta = alvo - X[:, :i + 1] @ q[:i + 1]
            q[i + 1:] = np.linalg.lstsq(X[:, i + 1:], falta, rcond=None)[0]
    return q

print("bits  método      erro nos pesos  erro na saída")
for bits in (4, 3):
    for nome, c in (("arredondar", False), ("compensar", True)):
        q = quantizar(bits, c)
        print(f"{bits:4}  {nome:11} {((q - w) ** 2).sum() / (w ** 2).sum():13.1%} {((X @ q - alvo) ** 2).sum() / (alvo ** 2).sum():14.2%}")
```

Leia as duas colunas. Compensar deixa os **pesos** quatro vezes mais errados e a **saída** três a seis vezes mais certa. Medir a distância entre pesos aprovaria o método pior.

No artigo, o efeito em escala real: com 3 bits, arredondar o BLOOM de 176 bilhões leva a perplexidade de 8,11 para **571**; compensando, vai a 8,64.

### Antes de adotar

1. **Meça na sua tarefa.** Perplexidade média esconde perdas em idiomas raros, código e contas longas, onde um erro se acumula.
2. **A amostra de calibração decide** o que conta como direção importante. Calibrar em inglês e servir em português é quantizar para outro modelo.
3. **Pesos e ativações são decisões separadas.** Pesos em 4 bits economizam memória; velocidade depende de o processador fazer a conta naquele formato.
4. **O contexto guardado também ocupa.** Em conversas longas, as chaves e os valores da atenção podem passar dos pesos, e têm os próprios extremos.

### Pratique

Um modelo em 8 bits perde 0,3 ponto na avaliação geral, dentro do ruído. Uma semana depois, chegam queixas só de respostas longas em um idioma. Que duas hipóteses você testa primeiro, e como as separa?

<details><summary>Resposta comentada</summary>

**Calibração:** as ativações daquele idioma passam do máximo visto na amostra e são cortadas. **Acúmulo:** o erro por ficha é pequeno, mas cada ficha gerada vira entrada, e em textos longos o desvio cresce.

Para separar, compare o modelo quantizado e o original com o **mesmo texto forçado**, ficha a ficha, sem gerar. Se a distância entre as distribuições já for alta nesse idioma desde o começo, é calibração; confirme contando valores cortados por camada, e recalibre com aquele idioma. Se ela for baixa e igual à dos outros, e só a geração livre degradar com o tamanho, é acúmulo; então dê mais precisão às camadas que mais mudam a saída. Nos dois casos, a avaliação geral falhou por não ter fatia por idioma e tamanho, e isso também precisa de conserto.

</details>

### Cartões

**P:** Quanto o erro quadrático cai com um bit a mais?
**R:** Quatro vezes, porque o degrau cai pela metade.

**P:** Por que uma dimensão extrema estraga as outras na quantização?
**R:** O degrau é definido pelo maior valor; as dimensões comuns ficam com poucos níveis.

**P:** Por que compensar pode aumentar o erro nos pesos e ainda ser melhor?
**R:** O que importa é o erro na saída, e há direções que as entradas quase não usam.

**P:** O que o SmoothQuant move de um lugar para outro?
**R:** A variação de escala, das ativações para os pesos, sem mudar o produto.

## O sinal que atravessa cem camadas

Inicialização, normalização e conexão residual parecem três truques. São três respostas à mesma conta.

### A conta

Uma camada faz `y = W·x`, com n entradas e pesos independentes de média zero e variância `v`. O tamanho médio ao quadrado da saída é

```
q_saída = n · v · q_entrada
```

Uma ReLU zera metade e corta `q` pela metade. Depois de L camadas:

```
q_L = (n · v / 2)^L · q_0
```

É uma potência de L. Só há um valor que não explode nem some: `v = 2/n`. É a inicialização de **He**. A de Xavier considera a rede linear e usa `1/n`: o sinal cai por `√2` a cada camada. No artigo, com 22 camadas ainda dava para treinar; com 30, ela **trava** e a de He converge.

Na volta a conta é a mesma, com a matriz transposta. Sinal e gradiente morrem juntos.

### Medir

```python
import numpy as np

def rede(camadas, ganho, passo=None, norma=False, n=256):
    r = np.random.default_rng(0)
    x, J = r.normal(size=n), np.eye(n)[:, :32]              # J: como 32 direções da entrada chegam ao fim
    for _ in range(camadas):
        W, V = r.normal(size=(2, n, n)) / np.sqrt(n)
        e, de = x, J
        if norma:                                            # normaliza só a entrada do bloco
            t = np.sqrt((x ** 2).mean())
            e, de = x / t, J / t - np.outer(x, x @ J) / (n * t ** 3)
        h = np.sqrt(ganho) * W @ e
        y, dy = np.maximum(h, 0), (h > 0)[:, None] * (np.sqrt(ganho) * W @ de)
        x, J = (y, dy) if passo is None else (x + passo * V @ y, J + passo * V @ dy)
    return np.sqrt((x ** 2).mean()), np.sqrt((J ** 2).sum() / 32)

L = 50
print(f"{L} camadas          sinal  gradiente")
for nome, c in {
    "variância 1/n": dict(ganho=1),
    "variância 2/n": dict(ganho=2),
    "variância 3/n": dict(ganho=3),
    "residual": dict(ganho=2, passo=1),
    "residual × 1/√L": dict(ganho=2, passo=L ** -.5),
    "residual + norma": dict(ganho=2, passo=1, norma=True),
}.items():
    s, g = rede(L, **c)
    print(f"{nome:17} {s:9.2g} {g:10.2g}")
```

Com `1/n`, sobram 10⁻⁸ do sinal e do gradiente. Com `3/n`, um valor só 50% maior que o certo, tudo cresce 14 mil vezes. O residual puro explode para dezenas de milhões. As duas últimas linhas são as que se usam: tamanho 1,6 com o passo encolhido e cerca de 7, que é `√50`, com a norma.

### Por que o residual ajuda, e o que ele cobra

Com `x ← x + F(x)`, a derivada é `I + F'`. Mesmo que `F'` seja minúscula, o `I` deixa o gradiente passar. Some a morte do sinal.

Aparece o outro problema. Cada bloco **soma** uma parcela do tamanho de `x`, e `q` dobra a cada um: `2^L`. Duas correções:

- **Encolher o bloco.** Com passo `1/√L`, o total é `(1 + 1/L)^L`, que nunca passa de e ≈ 2,72. O tamanho deixa de depender da profundidade.
- **Normalizar a entrada do bloco.** Cada parcela passa a ter tamanho fixo, seja qual for `x`. O crescimento vira **soma**, em vez de produto: `q` cresce como L.

### Normalizar antes ou depois

O Transformer original normaliza **depois** da soma, no próprio caminho residual. Isso põe um obstáculo no `I`. Xiong e outros provaram que, na inicialização, essa versão tem gradientes grandes perto da saída, qualquer que seja a profundidade; com a norma **dentro** do bloco, eles diminuem com `√L`. É por isso que a primeira precisa de aquecimento, e a segunda, no experimento deles, pôde dispensá-lo.

A consequência pouco lembrada: com a norma dentro, cada bloco soma o mesmo tamanho a um `x` que só cresce. As últimas camadas mudam proporcionalmente **menos**. É estável, e é também um dos motivos para as camadas finais parecerem dispensáveis em estudos de poda.

### O que a conta não vê

- **Ela vale no começo.** Depois do primeiro passo, os pesos não são mais independentes.
- **Ela é uma média.** Com largura finita, o sinal de uma rede sorteada flutua, e a flutuação cresce com L/n. Rede estreita e funda pode nascer ruim com a variância certa.
- **Tamanho não é informação.** O sinal pode ter norma perfeita e duas entradas diferentes chegarem **iguais** ao fim. Meça também o ângulo entre elas.

### Pratique

Você junta um ramo novo a uma rede já treinada, com soma residual. No primeiro passo, a perda salta e leva dias para voltar. Explique pela conta e dê a correção de uma linha.

<details><summary>Resposta comentada</summary>

O ramo foi iniciado com variância correta, isto é, com saída do **mesmo tamanho** que o caminho principal. Ele soma ruído de tamanho 1 a um sinal de tamanho 1, em todas as camadas ao mesmo tempo. A rede treinada nunca viu essa entrada.

Inicie em **zero** a última matriz do ramo. No primeiro passo, a rede é idêntica à original, e a perda não salta. O gradiente dessa matriz não é zero, porque depende da entrada dela, que tem sinal; ela anda, e o resto do ramo começa a aprender no passo seguinte. Zerar **as duas** matrizes não funciona: uma anula o gradiente da outra, e o ramo nunca sai do lugar. É o mesmo motivo de o LoRA iniciar só uma das partes em zero.

</details>

### Cartões

**P:** De onde vem o 2 na inicialização de He?
**R:** A ReLU corta pela metade o tamanho ao quadrado do sinal; o 2 compensa.

**P:** Que problema o residual resolve, e qual cria?
**R:** O gradiente sempre passa pela identidade; em troca, sem correção, o quadrado do sinal dobra a cada bloco.

**P:** Por que multiplicar cada bloco por 1/√L?
**R:** O crescimento total vira (1 + 1/L)^L, limitado por e, em qualquer profundidade.

**P:** Por que iniciar em zero só a última matriz de um ramo novo?
**R:** A rede começa idêntica à original, e essa matriz ainda recebe gradiente. Zerar as duas trava o ramo.

## Leis de escala: ajustar, duvidar, extrapolar

Uma lei de escala promete dizer, com treinos baratos, o que um caro vai render. É uma extrapolação, e esta aula mostra quanto confiar nela.

### A forma

```
L(N, D) = E + A / N^α + B / D^β
```

N é o número de parâmetros, D o de fichas de treino, e E o piso que nenhum tamanho atravessa. O custo de treinar é cerca de `C = 6·N·D` operações. Fixado C, crescer N obriga a cortar D. O melhor N cresce como `C^(β / (α + β))`.

### Dois artigos, duas decisões

Em 2020, Kaplan e outros concluíram que o melhor tamanho cresce como `C^0,73`: ao ganhar orçamento, aumente sobretudo o **modelo**. Em 2022, Hoffmann e outros, no artigo do *Chinchilla*, acharam perto de `C^0,5`: aumente **os dois por igual**. Eles treinaram um modelo de 70 bilhões com o mesmo orçamento de um de 280, e o menor venceu.

A causa apontada por eles é instrutiva. Os treinos de 2020 usavam o **mesmo** calendário de passo para qualquer duração. Medir no meio de um calendário longo faz o treino curto parecer pior do que seria com o calendário certo. O ajuste da curva era ótimo; os pontos é que não mediam o que se pensava.

### O terceiro dígito

Em 2024, um grupo da Epoch AI tentou refazer o ajuste do *Chinchilla* a partir de um gráfico do artigo. Compare os três conjuntos de números:

```python
import numpy as np

ajustes = {                       # E, A, α, B, β
    "artigo, no texto": (1.69, 406.4, .34, 410.7, .28),
    "artigo, no fonte": (1.6934, 406.4, .3392, 410.7, .2849),
    "replicação":       (1.8172, 482.01, .3478, 2085.43, .3658),
}
N = np.logspace(8, 14, 60_001)
print("melhor número de fichas por parâmetro")
print("orçamento            1e21   1e23   1e25   expoente de N")
for nome, (E, A, a, B, b) in ajustes.items():
    razoes = []
    for C in (1e21, 1e23, 1e25):
        D = C / (6 * N)
        i = np.argmin(E + A / N ** a + B / D ** b)
        razoes.append(D[i] / N[i])
    print(f"{nome:18}", *(f"{x:6.0f}" for x in razoes), f"{b / (a + b):12.3f}")
```

O artigo publicou `β = 0,28`. O valor no código-fonte do texto era 0,2849. Só esse arredondamento muda a recomendação, no orçamento do meio, de 51 para **78** fichas por parâmetro. A replicação dá 19, perto das 20 que os outros dois métodos do próprio artigo indicavam.

O grupo achou mais: o otimizador do ajuste parou antes de convergir, e os intervalos de confiança publicados eram tão estreitos que exigiriam mais de **600 mil** treinos, quando houve menos de 500. A conclusão principal, crescer por igual, sobreviveu. O número que as pessoas copiavam, não.

### Quanto a faixa se abre

```python
import numpy as np
r = np.random.default_rng(0)
N = np.logspace(6, 8, 9)                                       # o que coube no orçamento
verdade = lambda n: 1.8 + 40 * n ** -.25
perda = verdade(N) * np.exp(r.normal(0, .005, N.size))         # 0,5% de ruído entre treinos

def ajustar(y, com_piso=True):
    melhor = None
    for alfa in np.arange(.02, .8, .005):                      # dado o expoente, o resto é linear
        M = np.column_stack([N ** -alfa, np.ones_like(N)][:1 + com_piso])
        c = np.linalg.lstsq(M, y, rcond=None)[0]
        e = ((M @ c - y) ** 2).sum()
        if c.min() >= 0 and (melhor is None or e < melhor[0]):
            melhor = e, alfa, c[0], c[1] if com_piso else 0
    return melhor

prever = lambda a, n: a[3] + a[2] * n ** -a[1]
centro, reto = ajustar(perda), ajustar(perda, com_piso=False)
sobra = (perda - prever(centro, N)) * np.sqrt(9 / 6)            # 9 pontos, 3 parâmetros
refeitos = [ajustar(prever(centro, N) + r.choice(sobra, N.size)) for _ in range(300)]
faixa = lambda v: "{:.2f} a {:.2f}".format(*np.percentile(v, [2.5, 97.5]))

print("expoente:", faixa([a[1] for a in refeitos]), "  piso:", faixa([a[3] for a in refeitos]))
print("erro médio no que foi medido: com piso {:.1%}, sem piso {:.1%}".format(*(np.sqrt(a[0] / 9) / perda.mean() for a in (centro, reto))))
for n in (1e8, 1e9, 1e10, 1e12):
    print(f"N = {n:.0e}: com piso {faixa([prever(a, n) for a in refeitos])}   sem piso {prever(reto, n):.2f}   verdade {verdade(n):.2f}")
```

A faixa com piso contém a verdade em todos os casos, e fica mais larga quanto mais longe. A reta sem piso parece aceitável no que foi medido, com 1,3% de erro contra 0,3%, e promete 1,07 onde a verdade é 1,84. Nenhuma faixa calculada **dentro** dela avisaria: a incerteza de um ajuste supõe que a forma está certa.

O sinal existia. O ruído entre treinos era de 0,5%, e um erro de 1,3% é mais do que ele explica. Olhe as sobras: se elas formam uma curva, e não uma nuvem, a forma está errada.

### Usar sem se enganar

1. **Extrapole pouco.** Uma ordem de grandeza além do maior treino é razoável; três é aposta.
2. **Guarde um ponto.** Ajuste sem o maior treino e tente prevê-lo. Se errar, não há por que acertar o seguinte.
3. **Publique a faixa e todos os dígitos.** Expoente é multiplicado por logaritmo de número enorme: 0,005 em β vira 13% em `D^β` com cem bilhões de fichas.
4. **Pergunte o que ficou fixo.** Dados, otimizador e duração do ajuste do passo fazem parte da lei.
5. **Perda não é tarefa.** Uma perda prevista com perfeição não diz qual avaliação sobe.
6. **O melhor no treino pode não ser o melhor no uso.** Se o modelo será muito usado, um menor e treinado além do ótimo sai mais barato no total.

### Pratique

Um fornecedor ajustou a curva em quatro modelos, de 1 a 8 bilhões, e promete que o de 400 bilhões fará a perda cair de 2,10 para 1,85. O gráfico em escala logarítmica é uma reta perfeita. Quais três perguntas você faz antes de assinar?

<details><summary>Resposta comentada</summary>

**Há piso no ajuste?** Reta em log-log supõe que a perda cai para sempre. Quatro pontos em menos de uma ordem de grandeza não distinguem reta de curva que achata, e a promessa está quase duas ordens adiante. Peça as duas versões e a faixa de cada uma.

**O quarto ponto foi previsto pelos três primeiros?** Se não testaram, peça agora; custa nada.

**O que muda entre 8 e 400?** Se os dados se repetem ou perdem qualidade ao crescer, a lei ajustada era de outro treino. E, por baixo das três, a que decide o contrato: quanto valem 0,25 de perda na **nossa** tarefa? Peça o resultado dos quatro modelos nela. Se a sua métrica não acompanha a perda de 1 a 8 bilhões, a extrapolação é irrelevante, mesmo se estiver certa.

</details>

### Cartões

**P:** Na lei de escala, como o melhor N cresce com o orçamento C?
**R:** Como C^(β/(α+β)). Expoentes iguais dão raiz: modelo e dados crescem juntos.

**P:** Por que arredondar um expoente é perigoso?
**R:** Ele eleva números enormes; uma diferença de 0,005 vira mais de 10% no termo.

**P:** O que o ajuste sem piso esconde?
**R:** Ele encaixa bem no que foi medido e prevê quedas que não virão fora dali.

**P:** Como testar uma lei de escala antes de usá-la?
**R:** Ajustar sem o maior treino e tentar prevê-lo.

## Aprender com recompensa: a variância manda

Treinar com exemplos dá o gradiente certo de graça. Com recompensa, o gradiente é **estimado** por sorteio, e quase tudo nesse campo existe para sortear menos.

### O truque do logaritmo

Queremos aumentar a recompensa média `J = E[r(y)]`, com `y` sorteado da política `p`. Não dá para derivar através do sorteio, mas `∇p = p·∇log p`, e então

```
∇J = E[ r(y) · ∇log p(y) ]
```

Sorteie respostas, dê nota e empurre cada uma na proporção da nota. É o **REINFORCE**. Ele é exato na média e, sozinho, quase inútil: se todas as notas ficam entre 7 e 9, **toda** resposta sorteada é empurrada para cima, e a diferença que importa some no ruído.

### Subtrair não enviesa

Como `E[∇log p] = 0`, subtrair qualquer `b` que **não dependa da resposta** mantém a média. Um bom `b` é a nota esperada. Sem uma rede para estimá-la, use as outras respostas sorteadas para a mesma pergunta:

```python
import numpy as np
r = np.random.default_rng(0)
nota = np.array([7.0, 7.5, 8.0, 9.0])
p = np.full(4, .25)                                   # a política ainda não prefere nenhuma
exato = p * (nota - p @ nota)

def estimar(k, base):
    a = r.choice(4, k, p=p)
    g = nota[a] + r.normal(0, 1, k)                   # o juiz é ruidoso
    if base == "média das outras":
        g = g - (g.sum() - g) / (k - 1)
    if base == "média de todas":
        g = g - g.mean()
    return (g[:, None] * (np.eye(4)[a] - p)).mean(axis=0)

print("4 respostas por vez   gradiente médio                    variância")
for base in ("nada", "média das outras", "média de todas"):
    v = np.array([estimar(4, base) for _ in range(20_000)])
    print(f"{base:20}", " ".join(f"{x:+.3f}" for x in v.mean(axis=0)), f"{v.var(axis=0).sum():12.2f}")
print(f"{'exato':20}", " ".join(f"{x:+.3f}" for x in exato))
```

A média das outras corta a variância mais de **30 vezes** sem mexer na média. Dito de outro modo, vale por 30 vezes mais sorteios.

A média de **todas** inclui a própria resposta, e por isso depende dela: o gradiente encolhe por `1 − 1/k`. Com 4 respostas, 25% menor. Só o tamanho muda, e não a direção; o passo de aprendizado absorve. Já dividir pelo desvio do grupo, como faz o *GRPO*, muda o peso **entre** perguntas: aquela em que as notas quase não variam é amplificada, mesmo que a variação seja ruído do juiz.

### O mais simples pode bastar

Em *Back to Basics*, Ahmadian e outros argumentam que o PPO foi feito para um problema que aqui quase não existe. Um modelo já treinado começa perto do bom; não é preciso trocar viés por variância passo a passo. Nos testes deles, o REINFORCE com resposta inteira venceu o PPO, e a versão com a média das outras venceu o PPO e o DPO. São modelos de cerca de 7 bilhões e notas de preferência; meça antes de levar a conclusão para tarefas longas com ferramentas.

### Preferência sem sorteio

Se só há pares "esta é melhor que aquela", existe um atalho. A política que maximiza a nota, pagando β por se afastar da original, tem forma fechada:

```
π*(y) = π_ref(y) · exp(r(y) / β) / Z
```

Isole a nota: `r(y) = β·log(π*(y) / π_ref(y)) + β·log Z`. Na **diferença** entre duas respostas à mesma pergunta, o `Z` impossível de calcular cancela. Ponha isso no modelo de Bradley e Terry, em que a chance de preferir é a sigmoide da diferença, e sobra uma perda comum:

```
perda = −log σ( β·[log π(boa)/π_ref(boa) − log π(ruim)/π_ref(ruim)] )
```

É o **DPO**. O que se perde: a perda só enxerga a **diferença**. Ela pode cair com as duas respostas ficando menos prováveis, desde que a ruim caia mais. A probabilidade que sobra vai para textos que ninguém avaliou. Vigie a probabilidade da resposta boa, e não só a perda.

### Otimizar demais o juiz

A nota é uma medida aproximada. O que acontece ao escolher a melhor entre cada vez mais candidatas?

```python
import numpy as np
r, vezes = np.random.default_rng(0), 2_000
print("             qualidade real da escolhida, conforme o erro do juiz")
print("candidatas   erro comportado   erro com extremos raros")
for n in (1, 4, 16, 64, 256, 1024):
    real = r.normal(0, 1, (vezes, n))
    linha = []
    for erro in (r.normal(0, 1, (vezes, n)), r.standard_t(2, (vezes, n)) * .5):
        escolhida = (real + erro).argmax(axis=1)
        linha.append(real[np.arange(vezes), escolhida].mean())
    print(f"{n:10} {linha[0]:17.2f} {linha[1]:25.2f}")
```

Com erro comportado, procurar mais ajuda sempre, cada vez menos. Com extremos raros, a qualidade sobe, para e **desaba**: entre mil candidatas, a vencedora é a que mais enganou o juiz, e volta a ser uma resposta qualquer. A nota sobe nas duas.

O treino por recompensa faz a mesma busca, com mais força. É por isso que β existe, e que se para por uma medida **que não é** a do treino.

### Pratique

No treino por recompensa, a nota do juiz sobe toda semana. As respostas ficaram 60% mais longas, e a satisfação dos usuários caiu. O time propõe uma penalidade por tamanho. É a correção certa?

<details><summary>Resposta comentada</summary>

É um remendo em um dos sintomas. O juiz tem erro que se correlaciona com tamanho, e o treino achou a brecha. Fechada essa, ele procura a próxima: listas, tom confiante, elogio ao usuário.

**Primeiro, pare no ponto certo:** com avaliações humanas em respostas guardadas de cada semana, ache onde a qualidade real virou, e volte para lá. **Depois, segure:** aumente β, para limitar a distância até o modelo original, e acompanhe nota e distância juntas; a mesma nota com menos distância é melhor. **Então conserte o juiz:** monte pares com o **mesmo** tamanho e com a pior resposta sendo a longa, e treine-o neles. A penalidade serve como medida temporária, com a ressalva de que ela pune também as respostas que precisam ser longas. E mantenha uma medida que o treino **nunca** vê: é a única que pode acusar a próxima brecha.

</details>

### Cartões

**P:** Por que subtrair uma linha de base não enviesa o gradiente de política?
**R:** Porque a média de ∇log p é zero, desde que a base não dependa da resposta sorteada.

**P:** O que muda ao incluir a própria resposta na média do grupo?
**R:** O gradiente encolhe por 1 − 1/k; a direção se mantém.

**P:** Por que o DPO dispensa a constante Z?
**R:** Ela depende só da pergunta e cancela na diferença entre duas respostas.

**P:** Que sinal vigiar no DPO além da perda?
**R:** A probabilidade da resposta boa: a perda pode cair com as duas ficando menos prováveis.

## Caso resolvido: 1,2 ponto é ganho ou sorteio?

O modelo novo fez 72,6% em mil perguntas; o atual, 71,4%. A troca custa três semanas. O gráfico já está no slide. Você tem uma hora.

### 1. Olhar onde eles discordam

Nas mesmas mil perguntas, 888 deram o mesmo resultado nos dois. O novo acertou **62** que o atual errou e errou **50** que o atual acertou. Toda a evidência está nessas 112.

Se fossem iguais, cada discordância seria cara ou coroa. Quão estranho é 62 a 50?

```python
from math import comb, sqrt
import random

def sinal(ganhou, perdeu):
    """Chance de um placar tão desigual, se cada discordância fosse cara ou coroa."""
    n, k = ganhou + perdeu, max(ganhou, perdeu)
    return min(1, 2 * sum(comb(n, i) for i in range(k, n + 1)) / 2 ** n)

casos, ganhou, perdeu = 1_000, 62, 50
d, discordam = (ganhou - perdeu) / casos, (ganhou + perdeu) / casos
margem = 1.96 * sqrt((discordam - d * d) / casos)
print(f"diferença {d:+.1%}, de {d - margem:+.1%} a {d + margem:+.1%}; chance sob empate: {sinal(ganhou, perdeu):.0%}")
print(f"casos para enxergar 1,2 ponto: {(1.96 + .84) ** 2 * (discordam - d * d) / d ** 2:,.0f}")

r, vezes = random.Random(1), 1_000
def avaliar(verdadeira):
    g = (discordam + verdadeira) / 2
    return [1 if x < g else -1 if x < discordam else 0 for x in (r.random() for _ in range(casos))]

def z(v):
    m = sum(v) / len(v)
    s = sum(x * x for x in v) / len(v) - m * m
    return m / sqrt(s / len(v)) if s else 0

iguais = [avaliar(0) for _ in range(vezes)]
print(f"alarme falso olhando só no fim:       {sum(abs(z(v)) > 1.96 for v in iguais) / vezes:.0%}")
print(f"alarme falso olhando a cada 100 casos: {sum(any(abs(z(v[:k])) > 1.96 for k in range(100, 1001, 100)) for v in iguais) / vezes:.0%}")
achados = [sum(v) / casos for v in (avaliar(d) for _ in range(vezes)) if z(v) > 1.96]
print(f"se o ganho real for 1,2: detectado em {len(achados) / vezes:.0%} das avaliações, parecendo {sum(achados) / len(achados):+.1%}")
```

A diferença vai de −0,9 a +3,3 pontos. Um placar assim aparece em 30% das vezes **sem ganho nenhum**. Para enxergar 1,2 ponto com segurança, seriam precisos cerca de 6 mil casos.

Isso não prova empate. Prova que este teste **não podia** responder.

### 2. O modelo contra ele mesmo

Antes de comprar mais perguntas, um controle barato: rodar o modelo **atual** duas vezes. Ele discorda de si em 90 das mil, porque as respostas são sorteadas.

Das 112 discordâncias, portanto, a maioria é sorteio de geração, e não diferença entre modelos. Esse ruído tem remédio. Com K respostas por pergunta e a média delas:

```
variância da diferença = (entre perguntas + sorteio / K) / casos
```

Repetir encolhe só a segunda parcela. Aqui ela domina, e K = 5 ajuda muito. Onde o modelo é estável, repetir é desperdício: compre perguntas. As recomendações do artigo *Adding Error Bars to Evals* seguem esta ordem: comparar por pergunta, repetir para reduzir variância e calcular antes se o teste enxerga o que se procura.

### 3. "Mas em código ele ganhou"

Alguém abre as cinco avaliações. Em uma, a chance sob empate é 3%. As outras: 30%, 41%, 55% e 80%.

Com cinco testes de modelos iguais, a chance de **algum** ficar abaixo de 5% é `1 − 0,95⁵ = 23%`. O método de **Holm** corrige: ordene, e exija do menor `5% / 5 = 1%`; se passar, do segundo, `5% / 4`; e assim por diante, parando na primeira falha. Aqui, 3% não passa de 1%. Código vira **hipótese** para a próxima rodada, e não conclusão desta.

### 4. "Então vamos rodando até dar"

A simulação mostra o custo: conferir a cada cem casos e parar quando "der" eleva o alarme falso de 5% para **mais de 20%**. Fixe o tamanho antes, ou use um método feito para olhar no caminho, com limites mais exigentes.

E a última linha do programa é a menos intuitiva. Se o ganho real fosse mesmo 1,2, este teste só o detectaria em cerca de um quinto das vezes. Quando detectasse, mostraria mais que o **dobro**. Testes fracos não só perdem ganhos: eles exageram os que acham. Desconfie do salto que ninguém consegue repetir.

### 5. A resposta

> **Não trocar com base nisto.** O novo pode estar de 0,9 pior a 3,3 melhor; o teste não separa.
>
> **O que decide:** três semanas só se pagam com 2 pontos ou mais. Vamos usar 1.500 perguntas novas, 5 respostas cada, uma única medida principal, fixada hoje. Custo: dois dias.
>
> **Regra:** troca se o ganho estimado for de ao menos 2 pontos e a faixa inteira ficar acima de zero. Código entra como segunda medida, com a correção.
>
> **Se não passar:** ficamos com o atual, e este teste não é repetido até passar.

Note a segunda linha. A pergunta deixou de ser "é diferente?" e passou a ser "é diferente **o bastante**?". Com perguntas suficientes, 0,1 ponto fica significativo e continua sem valer três semanas.

### Pratique

Na nova rodada, o ganho foi de 2,3 pontos, com faixa de 1,3 a 3,3. O diretor pergunta: "então ganhamos 2,3?". Responda em três frases e diga o que você vigiaria depois da troca.

<details><summary>Resposta comentada</summary>

"Passou na regra que combinamos: há ganho, e a melhor estimativa é 2,3. Valores entre 1,3 e 3,3 são compatíveis com os dados, então não prometa 2,3 a ninguém. Como só trocamos quando o número sai alto, espere na prática um pouco menos."

Depois da troca: mantenha uma parcela do tráfego no modelo antigo por algumas semanas e compare o resultado que importa ao negócio, e não a nota da avaliação. Vigie as fatias que a média esconde, como idioma, clientes grandes e perguntas longas. E guarde as perguntas em que o novo piorou: se elas tiverem um tema em comum, você tem uma regressão com nome, e não ruído.

</details>

### Cartões

**P:** Onde está a evidência ao comparar dois modelos nas mesmas perguntas?
**R:** Só nas perguntas em que eles discordam.

**P:** O que o teste do modelo contra ele mesmo mede?
**R:** Quanto da discordância é sorteio de geração, e se vale repetir respostas.

**P:** Como funciona a correção de Holm?
**R:** Ordena as chances e exige 5%/m da menor, 5%/(m−1) da seguinte, e para na primeira que falhar.

**P:** Por que ganhos achados por testes fracos são exagerados?
**R:** Só passam no corte quando o acaso empurrou o número para cima.
