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
