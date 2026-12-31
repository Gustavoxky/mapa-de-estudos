# Matemática avançada

## Ler e escrever provas

A matemática avançada muda a pergunta. Em vez de "quanto dá?", ela pergunta "por que tem de ser assim?". A prova é a resposta, e lê-la é uma habilidade que se treina.

### Definições são contratos

Todo enunciado se apoia em definições exatas. Antes de tentar provar algo:

1. escreva a definição de cada termo;
2. ache um exemplo que a cumpre e um que **quase** cumpre;
3. só então olhe para o que se quer mostrar.

A ordem dos quantificadores muda tudo:

```
∀x ∃y: y > x      para todo número há um maior          verdadeiro nos inteiros
∃y ∀x: y > x      há um número maior que todos          falso
```

Negar troca os quantificadores e nega o fim. A negação de "todo pedido tem uma resposta" é "existe um pedido sem resposta alguma".

### Quatro formas de provar

| Forma | Como começa | Quando tentar |
|---|---|---|
| Direta | Suponha a hipótese e deduza | A definição já dá algo para manipular |
| Contrapositiva | Suponha que a conclusão falha | A negação é mais concreta |
| Contradição | Suponha hipótese e conclusão falsa | Quer mostrar que algo não existe |
| Indução | Prove o primeiro caso e o passo | O objeto é construído em etapas |

### Uma prova por inteiro

**Há infinitos primos.** Dada qualquer lista finita de primos `p₁, …, pₖ`, forme `N = p₁ × … × pₖ + 1`. Como N > 1, algum primo `q` divide N. Se `q` estivesse na lista, dividiria também o produto e, portanto, a diferença, que é 1. Impossível. Logo `q` está fora da lista, e nenhuma lista finita contém todos.

Repare no que ela **não** diz: que N é primo. `2×3×5×7×11×13 + 1 = 30031 = 59 × 509`. Ler com cuidado é notar esse tipo de limite.

### Como ler uma prova

- Procure a **ideia central**, que quase sempre cabe em uma frase. Acima: "o resto 1 impede todos os primos da lista".
- Teste cada passo em um exemplo pequeno.
- Descubra onde cada hipótese é usada. Se uma não é usada, ou o teorema vale mais do que diz, ou você perdeu algo.
- Remova uma hipótese e procure o contraexemplo.

### Pratique

Onde está o erro? "Todos os cavalos têm a mesma cor. Com um cavalo, é óbvio. Suponha que valha para n. Em um grupo de n+1, tire o primeiro: os n restantes têm a mesma cor. Tire o último: os outros n também. Os dois grupos se sobrepõem, então todos têm a mesma cor."

<details><summary>Resposta comentada</summary>

O passo falha de n = 1 para n = 2. Com dois cavalos, "todos menos o primeiro" e "todos menos o último" têm um cavalo cada e **não se sobrepõem**. O argumento de sobreposição só vale a partir de três. Basta um elo quebrado para a indução inteira cair, mesmo que todos os outros passos estejam certos. Na prática: teste o passo indutivo no menor caso, porque é ali que ele costuma falhar.

</details>

### Cartões

**P:** Qual é a negação de "para todo x existe y tal que P"?
**R:** Existe x tal que, para todo y, P é falso.

**P:** O que é a contrapositiva de "se A, então B"?
**R:** "Se não B, então não A". É logicamente equivalente à original.

**P:** Na prova de Euclides, o produto dos primos da lista mais 1 é sempre primo?
**R:** Não. Ele só tem um fator primo fora da lista: 30031 = 59 × 509.

## Álgebra linear além das matrizes

Uma matriz é a descrição de uma transformação em certas coordenadas. Mude as coordenadas e a matriz muda, mas a transformação não. A álgebra linear avançada estuda o que **não depende** da escolha.

### Espaços, e não listas de números

Um espaço vetorial é qualquer conjunto em que se pode somar e multiplicar por escalares: polinômios, sinais de áudio, soluções de uma equação diferencial linear. Derivar polinômios de grau até 2 é uma transformação linear. Na base `1, x, x²`:

```
D = | 0 1 0 |
    | 0 0 2 |
    | 0 0 0 |
```

Todo teorema sobre espaços de dimensão finita vale para ela. O **núcleo**, o que vai a zero, são as constantes. A **imagem** são os polinômios de grau até 1. As dimensões fecham, como sempre:

```
dim(núcleo) + dim(imagem) = dim(espaço)        1 + 2 = 3
```

### Autovetores: as direções que não giram

Se `Av = λv`, a transformação só estica `v`. Em uma base de autovetores, a matriz é diagonal, e potências ficam triviais: `Aᵏ = P Dᵏ P⁻¹`. É por isso que os autovalores decidem o comportamento de longo prazo: com todos menores que 1 em módulo, `Aᵏ → 0`.

Fibonacci é a matriz `[[1,1],[1,0]]` repetida. Seus autovalores são `(1 ± √5)/2`. O maior, cerca de 1,618, é a razão entre termos vizinhos no limite.

Nem toda matriz tem base de autovetores. A matriz `D` acima só tem o autovalor 0 e uma única direção própria.

### O teorema espectral

> Toda matriz real **simétrica** tem uma base **ortonormal** de autovetores, com autovalores reais.

Simetria aparece em covariâncias, matrizes de segundas derivadas e grafos sem direção. Nesses casos a transformação é só esticar em eixos perpendiculares.

A ideia da prova: o vetor unitário que maximiza `xᵀAx` existe, porque a esfera é compacta. No máximo, o gradiente é paralelo a `x`, o que dá `Ax = λx`. Depois, a simetria garante que o espaço perpendicular a `x` é preservado, e repete-se o argumento com uma dimensão a menos.

### Valores singulares, para qualquer matriz

Toda matriz, mesmo retangular, se escreve como `A = U Σ Vᵀ`: gira, estica e gira. Os valores em Σ são as raízes dos autovalores de `AᵀA`. Cortar os menores dá a **melhor aproximação** de posto k (teorema de Eckart e Young). Compressão, componentes principais e ajuste fino de modelos usam esse fato.

### Pratique

Uma matriz simétrica 2×2 tem traço 5 e determinante 4. Sem conhecer as entradas, diga qual o maior valor de `xᵀAx` com `x` unitário.

<details><summary>Resposta comentada</summary>

O traço é a soma dos autovalores e o determinante é o produto. Então `λ₁ + λ₂ = 5` e `λ₁λ₂ = 4`, o que dá 4 e 1. Pelo teorema espectral, em coordenadas próprias `xᵀAx = 4a² + b²` com `a² + b² = 1`. O máximo é **4**, na direção do primeiro autovetor. Traço e determinante não dependem da base, e por isso bastam: há infinitas matrizes com esses dados, e todas são a mesma transformação vista de ângulos diferentes.

</details>

### Cartões

**P:** O que o teorema espectral garante para matrizes reais simétricas?
**R:** Uma base ortonormal de autovetores, com autovalores reais.

**P:** Qual a relação entre as dimensões do núcleo e da imagem?
**R:** A soma delas é a dimensão do espaço de partida.

**P:** O que é preservado pelo traço e pelo determinante ao trocar de base?
**R:** O valor deles: soma e produto dos autovalores, contados com multiplicidade.

**P:** O que dá a melhor aproximação de posto k de uma matriz?
**R:** Manter os k maiores valores singulares e zerar os outros.

## Análise: o infinito com rigor

O cálculo funciona. A análise explica por quê, e mostra quando ele deixa de funcionar.

### O limite como jogo

`aₙ → L` significa: para toda tolerância `ε > 0`, existe um ponto a partir do qual **todos** os termos ficam a menos de ε de L. É um jogo em que o adversário escolhe ε e você responde com N. Quem programa reconhece um contrato: precisão pedida, garantia dada.

### Completude: os reais não têm furos

A sequência `1; 1,4; 1,41; 1,414; …` é feita de racionais e seus termos se aproximam entre si, mas ela não converge **nos racionais**, porque √2 não é racional. Uma sequência cujos termos ficam arbitrariamente próximos é *de Cauchy*. Um espaço em que toda sequência de Cauchy converge é **completo**. Os reais são, os racionais não.

### O teorema do ponto fixo de Banach

> Em um espaço métrico completo e não vazio, se `f` encolhe todas as distâncias por um fator `c < 1`, então `f` tem **um único** ponto fixo, e repetir `f` a partir de qualquer ponto chega a ele.

A prova é curta. Os passos encolhem geometricamente, então a sequência é de Cauchy. A completude dá um limite, que é fixo porque `f` é contínua. Se houvesse dois pontos fixos, a distância entre eles teria de encolher e ficar igual.

A prova também dá o erro: `d(xₙ, x*) ≤ cⁿ/(1−c) × d(x₁, x₀)`.

Aperte a tecla cosseno sem parar em uma calculadora em radianos: chega-se sempre a 0,739085. O mesmo teorema prova que equações diferenciais têm solução única sob boas condições, e que a iteração de valor do aprendizado por reforço converge.

### Convergir ponto a ponto é pouco

As funções `fₙ(x) = xⁿ` em [0, 1] são contínuas. No limite, dão 0 para x < 1 e 1 em x = 1: uma função **descontínua**. A convergência foi ponto a ponto, mas não **uniforme**: não há um N que sirva para todos os x.

| Convergência | O limite de contínuas é contínuo? | Pode trocar limite e integral em [a, b]? |
|---|---|---|
| Ponto a ponto | Não necessariamente | Não necessariamente |
| Uniforme | Sim | Sim |

Trocar a ordem de dois limites é a fonte clássica de erros. Boa parte da análise são condições para que isso seja permitido.

### Pratique

A série `1 − 1/2 + 1/3 − 1/4 + …` converge para ln 2. Um colega reordena os termos e obtém outro valor. Ele errou a conta?

<details><summary>Resposta comentada</summary>

Não necessariamente. A série converge, mas a dos valores absolutos, `1 + 1/2 + 1/3 + …`, diverge. É convergência **condicional**, e o teorema de Riemann diz que, nesse caso, reordenar pode dar **qualquer** número real. Positivos e negativos somam infinito separadamente, então dá para dosá-los até chegar aonde se queira. A soma infinita só é imune à ordem quando a convergência é **absoluta**. Na computação há um parente: somar números de ponto flutuante em ordens diferentes também dá resultados diferentes, embora por arredondamento.

</details>

### Cartões

**P:** O que é um espaço métrico completo?
**R:** Aquele em que toda sequência de Cauchy converge para um ponto do próprio espaço.

**P:** O que o teorema de Banach exige e o que garante?
**R:** Uma contração em um espaço completo e não vazio; garante ponto fixo único, alcançado pela iteração de qualquer início.

**P:** O limite ponto a ponto de funções contínuas é contínuo?
**R:** Nem sempre: xⁿ em [0, 1] é o contraexemplo. A convergência uniforme garante a continuidade.

## Álgebra abstrata: a estrutura por baixo

Rotações de um cubo, soma de horas no relógio e permutações de cartas obedecem às mesmas regras. A álgebra abstrata prova uma vez, para todas.

### Grupos

Um grupo é um conjunto com uma operação associativa, um elemento neutro e um inverso para cada elemento. Só isso.

| Grupo | Operação | Neutro |
|---|---|---|
| Inteiros | Soma | 0 |
| Horas do relógio | Soma módulo 12 | 0 |
| Permutações de n objetos | Compor | Não mexer |
| Matrizes invertíveis | Multiplicar | Identidade |

Os dois últimos em geral não comutam: a ordem importa.

### O teorema de Lagrange

> Em um grupo finito, o tamanho de todo subgrupo divide o tamanho do grupo.

**Prova.** Dado o subgrupo H, forme os conjuntos `gH`. Cada um tem o tamanho de H, porque multiplicar por `g` é reversível. Dois deles são iguais ou não se tocam. Logo o grupo está dividido em fatias iguais.

Consequência: repetir qualquer elemento `|G|` vezes dá o neutro. Nos números invertíveis módulo `n`, que são `φ(n)`, isso é o teorema de Euler:

```
a^φ(n) ≡ 1  (mod n)      se a e n não têm fator comum
```

### De Lagrange ao RSA

Escolha dois primos e um expoente público. Com números de brinquedo:

```
p = 5, q = 11      n = 55      φ(n) = 4 × 10 = 40
e = 3              d = 27      porque 3 × 27 = 81 ≡ 1 (mod 40)
cifrar 2:          2³ mod 55 = 8
decifrar 8:        8²⁷ mod 55 = 2
```

Decifrar funciona porque `m^(ed) = m^(1 + 40k) = m × (m⁴⁰)ᵏ = m`, por Euler. Quem conhece só `n` precisaria de φ(n), e calculá-lo equivale a fatorar. O RSA real usa primos enormes e preenchimento aleatório; esta conta mostra só o esqueleto.

### Quocientes: esquecer de propósito

O relógio são os inteiros quando se decide que 12 é o mesmo que 0. Quociente é isso: declarar diferenças irrelevantes e ver que estrutura sobra. Para a operação continuar bem definida, o subgrupo precisa ser **normal**, isto é, `gH = Hg` para todo g.

O **primeiro teorema do isomorfismo** diz que toda função que respeita a operação é, no fundo, um quociente: `G / núcleo ≅ imagem`.

### Anéis e corpos

Com duas operações, tem-se um **anel**, como os inteiros. Se todo elemento não nulo tem inverso, é um **corpo**, como os racionais ou os inteiros módulo um primo. Corpos finitos sustentam códigos corretores de erros e as curvas elípticas da criptografia.

Galois ligou os dois mundos: cada polinômio tem um grupo de simetrias das raízes. Não há fórmula geral por radicais para o grau 5 porque o grupo das permutações de cinco objetos não se decompõe em etapas simples o bastante.

### Pratique

Um grupo tem 7 elementos. Prove que ele é gerado por um só elemento e que comuta.

<details><summary>Resposta comentada</summary>

Tome um elemento `g` que não seja o neutro. As potências de `g` formam um subgrupo com mais de um elemento. Por Lagrange, o tamanho divide 7, que é **primo**: só pode ser 7. Logo as potências de `g` são o grupo inteiro. E potências do mesmo elemento comutam: `gᵃgᵇ = gᵃ⁺ᵇ = gᵇgᵃ`. Não foi preciso saber nada sobre a operação. Essa é a força do método: qualquer grupo de 7 elementos, venha de onde vier, é o relógio de 7 horas.

</details>

### Cartões

**P:** O que diz o teorema de Lagrange?
**R:** Em um grupo finito, o tamanho de todo subgrupo divide o tamanho do grupo.

**P:** Que condição um subgrupo precisa cumprir para que o quociente seja um grupo?
**R:** Ser normal: gH = Hg para todo g.

**P:** Por que o RSA consegue decifrar?
**R:** Porque ed ≡ 1 módulo φ(n), e o teorema de Euler dá m elevado a φ(n) ≡ 1 módulo n.

## Medida e probabilidade

Qual a chance de um número sorteado em [0, 1] ser racional? Há infinitos racionais, e a resposta é zero. Para dizer isso com rigor é preciso definir tamanho.

### Medir conjuntos

Uma medida atribui tamanho a conjuntos, de modo que o tamanho de uma união **enumerável** de peças disjuntas seja a soma dos tamanhos. Uma probabilidade é uma medida em que o total vale 1.

**Os racionais têm medida zero.** Enumere-os e cubra o k-ésimo com um intervalo de tamanho `ε/2ᵏ`. O total coberto é no máximo ε, para qualquer ε.

Medida zero não significa enumerável. O conjunto de Cantor, em que se remove o terço do meio de cada intervalo sem parar, tem comprimento `(2/3)ⁿ → 0` e tantos pontos quanto a reta inteira.

Com o axioma da escolha, há conjuntos a que não se consegue atribuir comprimento de forma coerente. Por isso a teoria trabalha com uma família de conjuntos mensuráveis, a **σ-álgebra**. Em probabilidade, ela representa também a **informação disponível**: os eventos que se sabe responder se ocorreram.

### A integral de Lebesgue

Riemann fatia o eixo x. Lebesgue fatia os **valores** e mede onde a função os assume. É contar dinheiro separando por moeda, e não na ordem em que saiu do bolso. O ganho são teoremas fortes sobre limites:

> **Convergência dominada.** Se `fₙ → f` em quase todo ponto e `|fₙ| ≤ g` com `g` integrável, então `∫fₙ → ∫f`.

A hipótese do limitante importa. Tome `fₙ = n` em (0, 1/n) e zero fora. Cada integral vale 1, mas o limite é 0 em todo ponto. A massa escapou por um pico cada vez mais fino.

### Variáveis aleatórias e esperança

Uma variável aleatória é uma função dos resultados nos números. A esperança é sua integral. Linearidade vale **sempre**, mesmo sem independência: `E[X + Y] = E[X] + E[Y]`.

Exemplo clássico: n pessoas pegam chapéus ao acaso. Quantas pegam o próprio, em média? Cada uma tem chance 1/n; a soma dá **1**, para qualquer n, embora os eventos dependam uns dos outros.

A esperança condicional `E[X | informação]` é a melhor previsão de X com aquela informação, no sentido do menor erro quadrático.

### Dois teoremas que se confundem

| Teorema | O que diz | Exige, na versão básica |
|---|---|---|
| Lei dos grandes números | A média amostral converge para a esperança | Amostras independentes, de mesma distribuição e média finita |
| Limite central | O erro, multiplicado por √n, tende a uma normal | O mesmo e variância finita |

Sem média finita, nada disso vale. A média de mil sorteios da distribuição de Cauchy tem a **mesma** dispersão de um só.

### Pratique

Um sistema tem tempos de resposta com cauda tão pesada que a variância teórica é infinita, mas a média existe. O painel mostra a média de cada hora com intervalo de confiança baseado na normal. O que está errado?

<details><summary>Resposta comentada</summary>

A média amostral ainda converge, pela lei dos grandes números. O **intervalo** é que não tem base: o limite central clássico exige variância finita. O desvio calculado em cada hora é um número finito, mas cresce sem se estabilizar com mais dados e salta quando aparece um valor extremo. Os intervalos parecem estreitos e falham muito mais que os 5% prometidos. Melhor usar **percentis**, que não dependem de momentos, e mostrar o máximo à parte. A lição é geral: o computador sempre devolve um desvio padrão, mesmo quando o que ele estima não existe.

</details>

### Cartões

**P:** Por que os racionais têm medida zero?
**R:** São enumeráveis: cobre-se o k-ésimo com um intervalo de tamanho ε/2ᵏ, e o total fica abaixo de qualquer ε.

**P:** O que a convergência dominada exige além da convergência em quase todo ponto?
**R:** Uma função integrável que limite todas as funções da sequência.

**P:** A linearidade da esperança exige independência?
**R:** Não. Vale para quaisquer variáveis com esperança finita.

## Topologia: forma sem medida

A topologia estuda o que sobrevive a esticar e dobrar, sem rasgar nem colar. Parece vago, mas dá respostas de sim ou não que nenhuma medição daria.

### Continuidade sem distância

Uma topologia diz quais conjuntos são **abertos**: a família contém o vazio e o todo, e é fechada por uniões quaisquer e interseções finitas. Uma função é contínua quando a pré-imagem de todo aberto é aberta. Nos reais, isso coincide com a definição por ε e δ.

Dois espaços são iguais para a topologia se há entre eles uma bijeção contínua com inversa contínua, um **homeomorfismo**. Daí a piada da xícara e da rosquinha.

### Duas propriedades que fazem trabalho

- **Compacto**: de toda cobertura por abertos se extrai uma finita. Em `ℝⁿ`, equivale a fechado e limitado. Consequência: toda função contínua real em um compacto não vazio **atinge** máximo e mínimo. É o que garante que muitos problemas de otimização têm solução.
- **Conexo**: não se divide em dois abertos disjuntos e não vazios. Consequência: o teorema do valor intermediário.

Em (0, 1), que não é compacto, a função `x` não tem máximo: ela se aproxima de 1 e nunca chega.

### Invariantes: provar que não dá

Mostrar que dois espaços são iguais pede uma função. Mostrar que são **diferentes** pede um invariante: algo que todo homeomorfismo preserva e que difere nos dois.

O mais antigo é a característica de Euler, vértices menos arestas mais faces:

| Superfície | V − A + F |
|---|---|
| Cubo | 8 − 12 + 6 = 2 |
| Tetraedro | 4 − 6 + 4 = 2 |
| Qualquer esfera deformada | 2 |
| Superfície da rosquinha | 0 |
| Superfície orientável com g furos | 2 − 2g |

Como 2 ≠ 0, a esfera não se transforma em rosquinha, por mais engenhosa que seja a tentativa.

O **grupo fundamental** guarda os laços que não se consegue contrair até um ponto. Na esfera, todos se contraem. No círculo, cada laço tem um número inteiro de voltas. A conjectura de Poincaré, provada por Grigori Perelman em 2002 e 2003, diz que a esfera de dimensão 3 é a única variedade fechada de dimensão 3 em que todo laço se contrai.

### Variedades

Uma variedade parece plana de perto: a superfície da Terra tem mapas locais, mas nenhum mapa único sem distorção ou corte. Muitos conjuntos de interesse são variedades, como as rotações do espaço. Nelas se faz cálculo, carta por carta. É a linguagem da relatividade e da otimização com restrições geométricas.

### O ponto fixo de Brouwer

> Toda função contínua de uma bola fechada nela mesma tem um ponto fixo.

Amasse um mapa da cidade e jogue-o no chão dessa cidade: algum ponto do mapa está exatamente sobre o lugar que representa. Diferente de Banach, Brouwer não exige contração, mas não diz como achar o ponto nem se é único. A existência de equilíbrios na teoria dos jogos usa esse teorema.

### Pratique

Existem, neste instante, dois pontos opostos na linha do equador com a mesma temperatura? Suponha que a temperatura varie de forma contínua.

<details><summary>Resposta comentada</summary>

Sim. Seja `g(θ) = T(θ) − T(θ + 180°)`. Então `g(θ + 180°) = −g(θ)`. Se g é zero em algum ponto, acabou. Se é positiva em θ, é negativa no ponto oposto e, pelo valor intermediário, **zera** no caminho. Não foi preciso medir nada: bastaram continuidade e o equador ser conexo. A versão na esfera inteira, com temperatura e pressão iguais ao mesmo tempo em dois pontos opostos, é o teorema de Borsuk e Ulam, e já exige ferramentas mais fortes.

</details>

### Cartões

**P:** O que uma função contínua real faz em um compacto não vazio?
**R:** Atinge o máximo e o mínimo.

**P:** Para que serve um invariante topológico?
**R:** Para provar que dois espaços são diferentes: se o invariante difere, não há homeomorfismo.

**P:** Qual a diferença entre os teoremas de Banach e de Brouwer?
**R:** Banach exige contração e dá ponto fixo único com método para achá-lo; Brouwer exige só continuidade em uma bola fechada e dá apenas existência.

## Fourier e equações diferenciais

Fourier queria entender como o calor se espalha. Para isso, propôs decompor funções em ondas, e a ideia foi muito além do calor.

### Funções como vetores

Em [−π, π], defina o produto interno `⟨f, g⟩ = ∫ f(x) g(x) dx`. Com ele, senos e cossenos de frequências inteiras são **perpendiculares** entre si. A série de Fourier é escrever um vetor em uma base ortogonal; cada coeficiente é uma projeção.

Os objetos agora têm dimensão infinita. O espaço completo certo é `L²`, das funções de quadrado integrável, um **espaço de Hilbert**. Pitágoras continua valendo, com o nome de identidade de Parseval: a energia da função é a soma das energias das frequências.

### Pitágoras calcula uma soma famosa

A série de `f(x) = x` é `Σ 2(−1)ⁿ⁺¹ sen(nx)/n`. Por Parseval:

```
(1/π) ∫ x² dx  =  Σ (2/n)²
   2π²/3       =  4 Σ 1/n²        logo   Σ 1/n² = π²/6 ≈ 1,6449
```

A soma dos inversos dos quadrados saiu de um teorema sobre ângulos retos em dimensão infinita.

### Por que funciona com equações

Derivar uma onda devolve uma onda da **mesma** frequência: `d²/dx² sen(nx) = −n² sen(nx)`. As ondas são os autovetores da segunda derivada. Na base certa, a equação diferencial vira uma lista de equações independentes.

A equação do calor `u_t = u_xx` se resolve uma frequência por vez:

```
cada modo:   sen(nx)  →  e^(−n²t) sen(nx)
n = 1 em t = 1:   fator 0,368
n = 3 em t = 1:   fator 0,000123
```

As frequências altas morrem primeiro. O calor **alisa** qualquer início, e pelo mesmo motivo não dá para inverter bem o processo: voltar no tempo multiplicaria o ruído por `e^(n²t)`.

### Três tipos de equação

| Tipo | Exemplo | Comportamento |
|---|---|---|
| Parabólica | Calor | Alisa e perde informação |
| Hiperbólica | Onda | Transporta com velocidade finita |
| Elíptica | Laplace | Equilíbrio: cada ponto é a média dos vizinhos |

As três são lineares. Quando a equação **não** é linear, as frequências se misturam, e um início suave pode formar singularidades. É a dificuldade das equações de Navier e Stokes, para fluidos.

### O problema bem posto

Antes de calcular, três perguntas de Hadamard: existe solução? É única? Depende continuamente dos dados? Se a terceira falha, um erro mínimo na medição arruína a resposta. Desfocar uma foto é bem posto; recuperar o foco não é, e exige informação extra, a **regularização**.

### Pratique

Na DFT de um sinal amostrado 1000 vezes por segundo aparece um pico em 100 Hz. O equipamento medido só vibra em 900 Hz. A DFT está errada?

<details><summary>Resposta comentada</summary>

Não. É **sobreposição** (*aliasing*). Amostradas em instantes k/1000, as ondas de 900 Hz e de 100 Hz dão os mesmos valores, a menos de sinal: `sen(2π·900k/1000) = sen(2πk − 2π·100k/1000) = −sen(2π·100k/1000)`. Depois de amostrar, nenhuma conta as distingue. O teorema da amostragem exige taxa **maior que o dobro** da maior frequência: acima de 1800 por segundo. A correção é um filtro **antes** da amostragem. É um exemplo de unicidade perdida: a medição descartou a informação.

</details>

### Cartões

**P:** Por que a base de Fourier simplifica equações lineares com coeficientes constantes?
**R:** Porque senos e cossenos são autofunções da segunda derivada: cada frequência evolui separada.

**P:** Como a equação do calor trata uma onda de frequência n?
**R:** Multiplica-a por e elevado a −n²t: as frequências altas somem primeiro.

**P:** Quais as três condições de um problema bem posto?
**R:** A solução existe, é única e depende continuamente dos dados.

## Primos e a função zeta

Os primos são definidos por multiplicação e parecem cair ao acaso. No conjunto, porém, obedecem a leis precisas, e o melhor instrumento para vê-las vem da análise complexa.

### Quantos primos há até x

Escreva π(x) para essa contagem. O **teorema dos números primos**, de 1896, diz que perto de x cerca de um número em cada `ln x` é primo:

| x | π(x) | x / ln x | Li(x) |
|---|---|---|---|
| 1.000 | 168 | 145 | 177 |
| 1.000.000 | 78.498 | 72.382 | 78.627 |

`Li(x)` é a integral de `1/ln t` de 2 a x, arredondada. Ela soma a densidade ponto a ponto e acerta muito mais.

### O produto de Euler

Para s > 1:

```
ζ(s) = Σ 1/nˢ = Π 1/(1 − p⁻ˢ)        produto sobre todos os primos p
```

Expanda cada fator como série geométrica e multiplique: cada inteiro aparece uma única vez, porque a fatoração em primos é **única**. A igualdade é o teorema fundamental da aritmética escrito como análise.

Consequência imediata: quando s → 1, a soma diverge. Se houvesse finitos primos, o produto seria finito. Logo os primos são infinitos, e a prova ainda mostra que `Σ 1/p` diverge: eles são mais frequentes que os quadrados, cuja soma de inversos converge.

### Entrar no plano complexo

Riemann, em 1859, estendeu ζ a todos os complexos, exceto s = 1. A extensão é única, porque funções analíticas são rígidas: conhecê-las em um pedaço determina o resto.

Ela tem zeros em −2, −4, −6 e assim por diante, chamados triviais. Os outros ficam na faixa em que a parte real está entre 0 e 1. O primeiro é `1/2 + 14,1347i`.

A **fórmula explícita** liga os zeros aos primos: a contagem dos primos é um termo suave mais uma oscilação para cada zero. Os zeros são as **frequências** da música dos primos.

### O que a hipótese de Riemann afirma

Que todos os zeros não triviais têm parte real 1/2. Em termos de primos, o erro da aproximação fica do menor tamanho possível:

```
|π(x) − Li(x)|  ≤  C × √x × ln x
```

Esse é o tamanho de erro típico de sorteios independentes, a menos do logaritmo. A situação atual da hipótese, que mudou em 2026, está na trilha Problemas matemáticos em aberto.

### Pratique

Um algoritmo procura um primo de 1024 bits sorteando números ímpares e testando cada um. Quantas tentativas, em média?

<details><summary>Resposta comentada</summary>

Perto de `2¹⁰²⁴`, a densidade é 1 em `ln(2¹⁰²⁴) = 1024 × 0,693 ≈ 710`. Entre os ímpares, dobra: 1 em cerca de **355**. São, em média, 355 testes, muito rápido com testes probabilísticos como o de Miller e Rabin. O teorema dos números primos é o que garante que gerar chaves RSA é barato. Achar primos é fácil; recuperar os fatores a partir do produto é que não se sabe fazer depressa em computadores comuns.

</details>

### Cartões

**P:** O que diz o teorema dos números primos?
**R:** A quantidade de primos até x é assintoticamente x/ln x: perto de x, cerca de 1 em cada ln x é primo.

**P:** Que fato da aritmética o produto de Euler expressa?
**R:** A fatoração única dos inteiros em primos.

**P:** O que a hipótese de Riemann diz sobre os zeros não triviais?
**R:** Que todos têm parte real 1/2.

## Concentração: por que as médias se comportam

Daqui até o fim da trilha, o nível é **avançado**: cada aula traz um teorema, a prova inteira e um programa que mostra onde ele aperta e onde sobra.

A lei dos grandes números diz que a média chega lá. Quem projeta precisa de outra resposta: com **esta** amostra, qual a chance de estar longe?

### Uma escada de desigualdades

Todas saem de uma só, a de **Markov**. Se `X ≥ 0`, então

```
P(X ≥ a) ≤ E[X] / a
```

Prova: X é ao menos `a` nos casos em que `X ≥ a`, e ao menos zero nos outros. Logo `E[X] ≥ a · P(X ≥ a)`.

Ela é fraca porque usa pouco. O truque é aplicá-la a uma **função** de X:

- Ao quadrado do desvio, dá **Chebyshev**: `P(desvio ≥ t) ≤ σ² / t²`.
- À exponencial, dá **Chernoff**. Para qualquer `s > 0`, `P(X ≥ a) ≤ E[e^(s·X)] / e^(s·a)`. Depois, escolha o melhor `s`.

### Por que a exponencial vence

Para uma soma de variáveis **independentes**, a esperança do produto é o produto das esperanças:

```
E[e^(s·soma)] = E[e^(s·X₁)] · E[e^(s·X₂)] · … · E[e^(s·Xₙ)]
```

Descontado o `e^(s·a)`, cada variável contribui com um fator menor que 1, e n fatores fazem o limite cair **exponencialmente** com n. A variância só usa pares de variáveis, e por isso Chebyshev cai como `1/n`. A exponencial usa a independência inteira.

Para uma moeda de chance `p`, o melhor `s` leva a um limite conhecido de outra trilha:

```
P(média ≥ q) ≤ e^(−n · KL(q, p))
```

A divergência KL é o **preço, por lance, de parecer outra moeda**.

### Medir a folga

```python
from math import comb, exp, log
import random

n, p, q = 100, .5, .65                       # 65 caras ou mais em 100 lances
kl = q * log(q / p) + (1 - q) * log((1 - q) / (1 - p))
for nome, v in {
    "Markov": p / q,
    "Chebyshev": p * (1 - p) / n / (q - p) ** 2,
    "Hoeffding": exp(-2 * n * (q - p) ** 2),
    "Chernoff": exp(-n * kl),
    "exato": sum(comb(n, k) for k in range(65, n + 1)) / 2 ** n,
}.items():
    print(f"{nome:10} {v:.4f}")

r = random.Random(1)
def amostra(n):
    return [r.random() ** (-1 / 2.1) for _ in range(n)]     # variância finita, extremos enormes

def mediana_das_medias(v, grupos=20):
    t = len(v) // grupos
    m = sorted(sum(v[i * t:(i + 1) * t]) / t for i in range(grupos))
    return (m[grupos // 2 - 1] + m[grupos // 2]) / 2

real, erros = 2.1 / 1.1, {"média": [], "mediana das médias": []}
for _ in range(3_000):
    v = amostra(1_000)
    erros["média"].append(abs(sum(v) / len(v) - real))
    erros["mediana das médias"].append(abs(mediana_das_medias(v) - real))
for nome, e in erros.items():
    e.sort()
    print(f"{nome:19} erro típico {e[1500]:.2f}, pior de cada cem {e[2970]:.2f}, pior de cada mil {e[2997]:.2f}")
```

De Markov ao valor exato, a mesma pergunta vai de 77% a 0,2%. O limite de Chernoff fica seis vezes acima do exato, e isso pouco importa: ele acerta o **ritmo** com que a chance cai.

### Quando a cauda é pesada

Hoeffding exige valores limitados. Tempo de resposta, tamanho de arquivo e valor de compra não são. Com variância finita e extremos raros, a média ainda converge, mas as chances de um erro grande só caem como em Chebyshev.

A **mediana das médias** recupera a exponencial. Divida em k grupos, tire a média de cada um e fique com a mediana. A prova cabe em duas linhas: por Chebyshev, cada grupo erra feio com chance menor que 1/4; para a mediana errar, **metade** dos grupos precisa errar junto, e isso é Chernoff.

O programa mostra a troca. No caso típico, ela é um pouco **pior** que a média. No pior de cada mil, o erro é menos da metade. Você paga no dia comum para se proteger do raro.

### Além das somas

Vale para qualquer função que nenhuma variável, sozinha, consiga mudar muito. É a desigualdade de **McDiarmid**: se trocar a i-ésima entrada muda o resultado em no máximo `cᵢ`, então

```
P(f − E[f] ≥ t) ≤ e^(−2t² / S)
```

em que S é a soma dos quadrados dos `cᵢ`.

Ela cobre o número de caixas vazias em uma tabela de dispersão, o tamanho do maior grupo em uma partilha e a nota de uma avaliação com perguntas trocadas. O que ela **não** dispensa é a independência das entradas.

### Pratique

Uma tabela distribui n chaves em n caixas, ao acaso. Mostre que, quando n cresce, a chance de alguma caixa receber `e·ln n` chaves ou mais vai a zero.

<details><summary>Resposta comentada</summary>

Fixe uma caixa. A chance de ela ter ao menos k chaves é, no máximo, o número de grupos de k chaves vezes a chance de um grupo cair todo ali: `C(n, k) / n^k ≤ 1 / k!`. E `k! ≥ (k/e)^k`, então a chance é no máximo `(e/k)^k`.

Com `k = e·ln n`, cada fator é `1/ln n`, e a chance por caixa é no máximo `(1/ln n)^(e·ln n) = n^(−e·ln ln n)`. Some sobre as n caixas: `n^(1 − e·ln ln n)`, que vai a zero.

O padrão é o que importa: limite **uma** caixa com folga exponencial e pague a soma sobre todas. A soma não exige que as caixas sejam independentes, e elas não são.

</details>

### Cartões

**P:** De que desigualdade saem Chebyshev e Chernoff?
**R:** Da de Markov, aplicada ao quadrado do desvio e à exponencial.

**P:** Por que o limite de Chernoff cai exponencialmente com n?
**R:** Com independência, a esperança da exponencial da soma é um produto de n fatores.

**P:** O que é a mediana das médias?
**R:** Dividir a amostra em grupos, tirar a média de cada um e ficar com a mediana: resiste a extremos raros.

**P:** O que McDiarmid exige da função?
**R:** Que trocar uma entrada, sozinha, mude pouco o resultado, com entradas independentes.

## Dualidade: provar que é ótimo

Achar uma solução boa é procurar. Provar que não há melhor parece exigir olhar todas. A dualidade troca isso por um **certificado** que cabe em uma linha.

### O certificado

Uma oficina faz mesas e bancos. Cada mesa rende 5 e cada banco, 4:

```
maximizar   5x + 4y
madeira     6x + 4y ≤ 24
horas        x + 2y ≤ 6          x, y ≥ 0
```

Alguém propõe `x = 3`, `y = 1,5`, que rende 21. É o melhor? Multiplique a primeira restrição por 3/4, a segunda por 1/2 e some:

```
(4,5 + 0,5)x + (3 + 1)y ≤ 18 + 3        ou seja        5x + 4y ≤ 21
```

Acabou. Nenhum plano passa de 21, e não olhamos nenhum outro.

### De onde vêm os multiplicadores

Procurar os melhores multiplicadores `u` é **outro** problema de otimização, o dual. Um maximiza o ganho; o outro minimiza o limite:

| Primal | Dual |
|---|---|
| maximizar `c·x` | minimizar `b·u` |
| `A x ≤ b` | `Aᵀ u ≥ c` |
| `x ≥ 0` | `u ≥ 0` |

**Dualidade fraca**, com a prova inteira: se x e u são viáveis,

```
c·x ≤ (Aᵀu)·x = u·(Ax) ≤ u·b
```

A primeira desigualdade usa `x ≥ 0`, e a segunda, `u ≥ 0`. Todo u viável é um teto; se um x o alcança, os dois são ótimos.

**Dualidade forte**: em programas lineares com solução, os dois valores se **encontram**. A prova é geométrica. Se não houvesse multiplicadores, um hiperplano separaria o ponto desejado do conjunto do que é possível, e esse hiperplano daria os multiplicadores.

### O multiplicador é um preço

```python
from fractions import Fraction as F
from itertools import combinations

def resolver(madeira, horas, inteiro=False):
    """Vértices do polígono: cruza as retas duas a duas e fica com o melhor viável."""
    retas = [(6, 4, madeira), (1, 2, horas), (-1, 0, 0), (0, -1, 0)]
    viavel = lambda x, y: all(a * x + b * y <= c for a, b, c in retas)
    if inteiro:
        pontos = [(x, y) for x in range(20) for y in range(20)]
    else:
        pontos = []
        for (a, b, c), (d, e, f) in combinations(retas, 2):
            det = a * e - b * d
            if det:
                pontos.append((F(c * e - b * f, det), F(a * f - c * d, det)))
    return max((5 * x + 4 * y, x, y) for x, y in pontos if viavel(x, y))

ganho, x, y = resolver(24, 6)
print(f"ótimo {ganho}: {x} mesas e {y} bancos")
u, v = F(3, 4), F(1, 2)
print("certificado vale?", 6 * u + v >= 5, 4 * u + 2 * v >= 4, "  teto:", 24 * u + 6 * v)
print("mais uma madeira:", resolver(25, 6)[0] - ganho, "  mais uma hora:", resolver(24, 7)[0] - ganho)
print("madeira de 24 em diante:", *(float(resolver(m, 6)[0]) for m in range(24, 45, 4)))
print("só unidades inteiras:", *resolver(24, 6, inteiro=True))
```

Uma unidade a mais de madeira rende exatamente **3/4**. O multiplicador é o quanto vale afrouxar a restrição: o preço máximo a pagar por ela. É uma informação que o ótimo sozinho não dá.

O preço vale **perto** do ponto atual. A partir de 36 de madeira, faltam horas, e madeira extra não vale nada. Confira a faixa de validade antes de usar o preço em uma negociação.

### Folga complementar

Na cadeia da dualidade fraca, o ótimo exige igualdade nos dois lados. Logo, para cada restrição, ou ela está **apertada**, ou seu preço é **zero**. É a forma matemática de "não pague por mais do que já sobra".

Para funções convexas em geral, a mesma ideia vira as condições **KKT**: no ótimo, o gradiente do objetivo é uma combinação dos gradientes das restrições apertadas, com pesos que não são negativos.

### Onde quebra

- **Sem convexidade, sobra uma folga.** Com unidades inteiras, o melhor é 20, e o teto do dual segue em 21. O limite ainda é válido e ainda ajuda: garante que 20 está a no máximo 5% do ideal.
- **Inviável também tem certificado.** Se nada satisfaz `Ax ≤ b`, existem multiplicadores que somam as restrições em um absurdo, `0 ≤ −1`. É o lema de **Farkas**. Um bom resolvedor devolve esses pesos, e eles apontam quais regras se contradizem.
- **Convexo sem ponto interior** pode ter folga também. A condição de Slater, haver um ponto que cumpre tudo com sobra, evita isso.

### Pratique

Um resolvedor diz que seu plano de escala custa 1.040 e que "a folga é 4%". O diretor quer saber se vale rodar por mais uma noite. O que esse número garante, e o que não garante?

<details><summary>Resposta comentada</summary>

Garante que **nenhum** plano custa menos que uns 1.000: há um certificado dual com esse valor. Então mais uma noite economiza, no máximo, uns 42.

Não garante que exista plano melhor. A folga soma duas coisas: o plano pode não ser ótimo, e o limite pode ser frouxo, como nos inteiros do exemplo. É comum o plano já ser o melhor e a noite inteira ser gasta melhorando a **prova**.

Decida pelo valor: se 42 não pagam a noite, pare. Se pagam, olhe o histórico. Se o plano não melhora há horas e só o limite sobe, pare também. E confira o que o modelo deixou de fora: uma regra esquecida costuma valer mais que 4%.

</details>

### Cartões

**P:** O que um ponto viável do dual garante?
**R:** Um teto para todo plano viável do primal, sem precisar examiná-los.

**P:** O que o multiplicador de uma restrição mede?
**R:** Quanto o ótimo melhora ao afrouxá-la um pouco: o preço máximo a pagar por ela.

**P:** O que diz a folga complementar?
**R:** No ótimo, cada restrição está apertada ou tem preço zero.

**P:** Como provar que um sistema de restrições não tem solução?
**R:** Com pesos que as somam em um absurdo, como 0 ≤ −1: o lema de Farkas.

## Cadeias de Markov: quanto falta para embaralhar

Sortear uma carta e pô-la no topo, repetidas vezes, embaralha o baralho. Quantas vezes bastam? A pergunta reaparece em simulação, em amostragem e em algoritmos que "andam ao acaso até esquecer de onde saíram".

### O que se quer medir

Uma cadeia de Markov, aqui com finitos estados, escolhe o próximo estado olhando só o atual. Se todo estado alcança todo outro, e ela não fica presa em um ritmo, a distribuição converge para uma única **estacionária**, π, venha de onde vier.

A distância usada é a **variação total**: a maior diferença entre as chances que as duas distribuições dão a um mesmo evento. Distância 0,01 quer dizer que nenhuma pergunta sobre o resultado muda mais de um ponto. O **tempo de mistura** é quando ela cai abaixo de um alvo, no pior começo.

### A prova por acoplamento

Rode **duas** cópias da cadeia com sorteios combinados: a primeira sai do estado que você quer analisar, e a segunda já começa na estacionária. Cada uma, sozinha, segue a regra. Quando se encontram, andam juntas para sempre.

```
distância no passo t ≤ P(ainda não se encontraram no passo t)
```

Prova: em qualquer evento, as duas só podem discordar se ainda estão separadas. Como a segunda segue π o tempo todo, a diferença de chances é no máximo a chance de separação.

A desigualdade vale para **qualquer** combinação dos sorteios. Provar mistura rápida vira inventar um bom encontro.

### O baralho

Combine assim: nas duas pilhas, sorteie a **mesma carta** e ponha-a no topo. Depois de sorteada, uma carta ocupa a mesma posição nas duas, e isso nunca mais se desfaz. Quando todas tiverem sido sorteadas ao menos uma vez, as pilhas são iguais.

Esperar todas as cartas é o problema do colecionador. A chance de uma carta específica faltar após t passos é `(1 − 1/n)^t`, no máximo `e^(−t/n)`. Somando as n cartas:

```
distância ≤ n · e^(−t/n)        com t = n·ln n + c·n, a distância é no máximo e^(−c)
```

```python
from itertools import permutations
from math import comb

def distancia(n, passos):
    """Exata: acompanha a chance de cada uma das n! ordens."""
    ordens = list(permutations(range(n)))
    p, saida = {ordens[0]: 1.0}, []
    for _ in range(passos):
        novo = {}
        for s, x in p.items():
            for i in range(n):
                t = (s[i],) + s[:i] + s[i + 1:]
                novo[t] = novo.get(t, 0) + x / n
        p = novo
        saida.append(sum(max(0, x - 1 / len(ordens)) for x in p.values()))
    return saida

def falta_carta(n, t):
    """Chance exata de alguma carta ainda não ter sido sorteada."""
    return sum((-1) ** (k + 1) * comb(n, k) * (1 - k / n) ** t for k in range(1, n + 1))

d = distancia(6, 24)
for t in (3, 6, 9, 12, 18, 24):
    print(f"{t:2} passos: distância {d[t - 1]:.3f}   limite do acoplamento {falta_carta(6, t):.3f}")
for alvo in (.25, .01):
    print(f"52 cartas, distância até {alvo}: bastam", next(t for t in range(1, 2000) if falta_carta(52, t) <= alvo), "passos")
```

Com 6 cartas, o limite é seguro e folgado. Com 52, ele prova que **441** sorteios levam a distância a 1%. Há `52!` ordens, um número de 68 dígitos, e a prova não olhou nenhuma.

```mermaid
%% Duas cópias combinadas: ao se encontrarem, seguem juntas
flowchart LR
  A[Cópia 1: começo ruim] --> E((Encontro))
  B[Cópia 2: já misturada] --> E
  E --> J[Juntas para sempre]
```

### O gargalo

O que torna uma cadeia lenta quase sempre é uma **passagem estreita**: duas regiões grandes com pouca ligação. E é o caso em que os testes de convergência mais enganam.

```python
import random
from math import exp

def peso(x):
    return exp(-((abs(x) - 10) ** 2) / 8)             # dois morros iguais, em -10 e em 10

def andar(inicio, passos=40_000):
    r, x, vistos = random.Random(1), inicio, []
    for _ in range(passos):
        y = x + r.choice((-1, 1))
        if r.random() < peso(y) / peso(x):
            x = y
        vistos.append(x)
    metade = passos // 2
    return sum(vistos[:metade]) / metade, sum(vistos[metade:]) / metade

print("média verdadeira: 0")
for inicio in (-10, 10):
    a, b = andar(inicio)
    print(f"começando em {inicio:3}: primeira metade {a:6.2f}, segunda metade {b:6.2f}")
```

Cada cadeia, sozinha, parece perfeita: as duas metades concordam. E as duas estão erradas. **Estabilidade não é mistura.** Comece de pontos bem afastados e compare as cadeias **entre si**.

### O que usar em um projeto

- Rode várias cadeias, de começos extremos. Concordar é necessário, e não suficiente.
- Desconfie de mistura rápida quando o problema tem regiões separadas. Proponha saltos maiores, ou aqueça e esfrie a distribuição.
- Amostras seguidas são parecidas. Dez mil passos podem valer cem sorteios independentes.
- Quando houver um acoplamento, prefira a prova ao diagnóstico.

### Pratique

Um passeio ao acaso em um círculo de n pontos fica parado com chance 1/2 e, senão, vai para um dos lados. Use um acoplamento para mostrar que o tempo de mistura é da ordem de n², e não de n.

<details><summary>Resposta comentada</summary>

Duas cópias, em pontos diferentes. A cada passo, uma moeda decide **qual** delas anda, e outra, para que lado. Cada cópia, sozinha, fica parada metade das vezes e anda para cada lado um quarto: segue a regra.

A distância entre as duas, no sentido horário, muda de 1 para cima ou para baixo, com chances iguais, a cada passo. É um passeio simples que para ao chegar em 0 ou em n. Partindo de k, o tempo médio até parar é `k(n − k)`, no máximo `n²/4`. Por Markov, em `n²` passos a chance de não terem se encontrado é no máximo 1/4.

Isso prova que n² **basta**. Para ver que é preciso, note que em t passos o passeio se afasta cerca de `√t`. Com t muito menor que n², ele não saiu de perto do começo, e o lado oposto do círculo ainda tem chance quase zero.

</details>

### Cartões

**P:** O que é a distância de variação total entre duas distribuições?
**R:** A maior diferença entre as chances que elas dão a um mesmo evento.

**P:** O que um acoplamento prova sobre a mistura?
**R:** A distância no passo t é no máximo a chance de as duas cópias ainda não terem se encontrado.

**P:** Quantos sorteios do tipo "carta ao topo" bastam para n cartas?
**R:** Cerca de n·ln n + c·n deixam a distância abaixo de e^(−c).

**P:** Por que uma cadeia estável pode estar errada?
**R:** Ela pode estar presa em uma região. Compare cadeias que começam de pontos afastados.

## Grafos pelo espectro: achar o gargalo

Cortar um grafo no lugar mais fraco é um problema difícil no pior caso. Uma matriz simétrica e um autovetor dão uma resposta boa, com garantia.

### A matriz que mede desacordo

O **laplaciano** de um grafo é `L = D − A`: os graus na diagonal, menos a matriz de ligações. Tudo o que importa está nesta conta:

```
xᵀ L x = soma, sobre as ligações (i, j), de (xᵢ − xⱼ)²
```

Dê um número a cada ponto. O resultado mede o quanto pontos **ligados** discordam.

**Teorema.** A quantidade de autovalores zero de L é o número de partes desconexas do grafo.

Prova: se `Lx = 0`, então a soma acima é zero, e cada parcela também. Logo x é constante em cada parte. As funções constantes por parte formam um espaço com uma dimensão para cada uma. Na volta, toda função assim dá `Lx = 0`.

### Quase desconexo

Se zero significa "separado", um segundo autovalor **pequeno** deveria significar "quase separado". A **desigualdade de Cheeger** faz disso um teorema. Meça um corte pela sua **condutância** φ: ligações que cruzam, divididas pela soma dos graus do lado menor. Com λ₂ sendo o segundo autovalor da versão normalizada:

```
λ₂ / 2 ≤ φ ≤ √(2 λ₂)
```

O lado esquerdo é fácil: ponha 1 de um lado do melhor corte e 0 do outro, ajuste a média, e o desacordo é no máximo 2φ. Como λ₂ é o **menor** desacordo possível, λ₂ ≤ 2φ.

O lado direito é um **algoritmo**: ordene os pontos pelo segundo autovetor, percorra a fila e fique com o melhor corte entre "os k primeiros" e "o resto". A prova garante que um deles cumpre o limite.

```python
import numpy as np

def analisar(A):
    grau = A.sum(axis=1)
    m = 1 / np.sqrt(grau)
    valores, vetores = np.linalg.eigh(np.eye(len(A)) - m[:, None] * A * m)
    ordem = np.argsort(vetores[:, 1] * m)
    cortes = [A[np.ix_(ordem[:k], ordem[k:])].sum() / min(grau[ordem[:k]].sum(), grau[ordem[k:]].sum())
              for k in range(1, len(A))]
    return valores[1], min(cortes), ordem

def ciclo(n):
    A = np.roll(np.eye(n), 1, axis=0)
    return A + A.T

r = np.random.default_rng(1)
def grupos(dentro, entre, n=40):
    lado = np.arange(2 * n) >= n
    A = np.triu(r.random((2 * n, 2 * n)) < np.where(lado[:, None] == lado, dentro, entre), 1)
    return (A + A.T).astype(float)

print("grafo                    λ₂/2 ≤ corte ≤ √(2λ₂)    grupos recuperados")
for nome, A in {"ciclo de 80": ciclo(80), "dois grupos nítidos": grupos(.4, .01),
                "grupos misturados": grupos(.3, .15), "sem grupos": grupos(.2, .2)}.items():
    l2, corte, ordem = analisar(A)
    acerto = (ordem[:40] < 40).mean()
    print(f"{nome:21} {l2 / 2:8.4f} {corte:7.4f} {np.sqrt(2 * l2):8.4f}", f"{max(acerto, 1 - acerto):16.0%}" if "ciclo" not in nome else "")
```

Com grupos nítidos, a separação é perfeita. Com ligações quase tão comuns entre os grupos quanto dentro, ela ainda acerta 92%. E, sem grupo nenhum, o método devolve um corte **do mesmo jeito**, com acerto de cara ou coroa. O autovetor sempre existe; quem diz se ele significa algo é o **autovalor**, comparado ao de um grafo sorteado com os mesmos graus.

### Os dois lados se alcançam

O ciclo explica a raiz na desigualdade. Cortá-lo ao meio cruza 2 ligações: φ é da ordem de `1/n`. Mas λ₂ é da ordem de `1/n²`, porque o desacordo se espalha em muitos passos pequenos. Não há como trocar a raiz por algo melhor sem mudar o método.

E a ponte com a aula anterior: para um passeio preguiçoso no grafo, o tempo de mistura é da ordem de `1/λ₂`, a menos de um logaritmo. Gargalo, autovalor pequeno e mistura lenta são **o mesmo fenômeno**, visto de três lados.

### Expansores

Há grafos com poucos vizinhos por ponto e **nenhum** gargalo: o segundo autovalor não encolhe quando o grafo cresce. São os **expansores**. Um grafo sorteado com três vizinhos por ponto quase sempre é um. Servem para redes que resistem a falhas, para códigos corretores e para gastar menos sorteios em algoritmos.

### Pratique

Você agrupa serviços pelo grafo de chamadas. O método aponta como "melhor corte" um único serviço de relatórios, ligado por uma chamada ao resto. A resposta está certa? O que você muda?

<details><summary>Resposta comentada</summary>

Depende da medida. Com o laplaciano **sem** normalizar, ou contando só as ligações cortadas, isolar um ponto pendurado é ótimo: corta 1. É a resposta certa para a pergunta errada.

Com a condutância, o lado menor tem soma de graus 1 e corta 1, o que dá φ = 1, o **pior** valor. Então confira primeiro se você usou a versão normalizada. Se usou e isso ainda aparece, o ponto deve estar em um pequeno conjunto quase solto; a condutância aceita grupos pequenos quando são bem isolados.

As mudanças úteis: dar peso às ligações pelo volume de chamadas, retirar antes os serviços que todos usam, como autenticação e registro, porque eles colam tudo, e exigir um tamanho mínimo ao percorrer a fila. E compare λ₂ com o de um grafo sorteado de mesmos graus antes de reorganizar times em volta do resultado.

</details>

### Cartões

**P:** O que xᵀLx mede em um grafo?
**R:** O desacordo entre pontos ligados: a soma de (xᵢ − xⱼ)² sobre as ligações.

**P:** O que conta a quantidade de autovalores zero do laplaciano?
**R:** O número de partes desconexas do grafo.

**P:** O que a desigualdade de Cheeger relaciona?
**R:** O segundo autovalor e o melhor corte: λ₂/2 ≤ φ ≤ √(2λ₂).

**P:** Por que o método espectral não prova que há grupos?
**R:** Ele sempre devolve um corte. É preciso comparar o autovalor com o de um grafo sorteado.

## Provar que existe sem mostrar

A aula sobre Ramsey, em Problemas em aberto, usa a ideia de Erdős: se um objeto sorteado serve com chance positiva, então **existe** um que serve. Aqui estão três refinamentos, e o caminho de volta, da existência ao algoritmo.

### 1. A média já basta

**Todo grafo com m ligações tem um corte que cruza ao menos m/2.** Sorteie o lado de cada ponto com uma moeda. Cada ligação cruza com chance 1/2, e a esperança é m/2. Algum sorteio alcança a média, porque nem todos podem ficar abaixo dela.

A esperança soma mesmo quando as parcelas dependem umas das outras. É o que torna o método tão barato.

### Da existência ao algoritmo

Decida os pontos **um por vez**, sempre pelo lado que mantém maior a esperança condicional. Ela começa em m/2 e nunca cai. No fim, não há mais sorteio, e o valor é um corte de verdade. Traduzindo: ponha cada ponto no lado onde tem **menos** vizinhos já postos. O sorteio serviu só para a prova.

### 2. Sortear e consertar

**Um grafo com n pontos e grau médio d ≥ 1 tem ao menos n/(2d) pontos sem ligação entre si.** Fique com cada ponto com chance p. Em média, sobram `pn` pontos e `p²·nd/2` ligações entre eles. Apague um ponto de cada ligação que sobrou. Restam, em média, ao menos

```
p·n − p²·n·d/2        com p = 1/d, isso é n/(2d)
```

O sorteio direto quase nunca dá um conjunto perfeito. Um quase perfeito, com conserto barato, basta.

### 3. O lema local

Suponha que cada defeito possível tenha chance p, e que sejam muitos. A soma das chances passa de 1, e o argumento simples morre. Mas se cada defeito só se mistura com **poucos** outros, ainda dá. É o **lema local de Lovász**: se cada um depende de no máximo d outros e

```
e · p · (d + 1) ≤ 1
```

então, com chance positiva, **nenhum** acontece. Note o que falta na fórmula: o número total de defeitos.

A chance pode ser ridiculamente pequena, e por décadas não se soube **achar** o objeto. Em 2010, Moser e Tardos mostraram que o algoritmo mais ingênuo funciona: enquanto houver um defeito, sorteie de novo só as variáveis dele.

```python
import random
from math import e

r, N, K, VEZES = random.Random(1), 5_000, 5, 3
fichas = [v for v in range(N) for _ in range(VEZES)]              # cada variável aparece 3 vezes
r.shuffle(fichas)
regras = [[(v, r.random() < .5) for v in fichas[i:i + K]] for i in range(0, len(fichas), K)]
regras = [g for g in regras if len({v for v, _ in g}) == K]       # cada regra: ao menos 1 de 5 condições

onde = {}
for i, g in enumerate(regras):
    for v, _ in g:
        onde.setdefault(v, []).append(i)
d = max(len({j for v, _ in g for j in onde[v]}) - 1 for g in regras)
print(f"{len(regras)} regras; cada uma toca até {d} outras; e·p·(d+1) = {e * 2 ** -K * (d + 1):.2f}")
print(f"chance de um sorteio servir, se fossem independentes: {(1 - 2 ** -K) ** len(regras):.0e}")

x = [r.random() < .5 for _ in range(N)]
quebrada = lambda i: all(x[v] != quer for v, quer in regras[i])
fila = [i for i in range(len(regras)) if quebrada(i)]
print("quebradas no primeiro sorteio:", len(fila))
refeitas = 0
while fila:
    i = fila.pop()
    if quebrada(i):
        refeitas += 1
        for v, _ in regras[i]:
            x[v] = r.random() < .5
        fila += [j for v, _ in regras[i] for j in onde[v] if quebrada(j)]
print(f"regras sorteadas de novo: {refeitas}; restam quebradas: {sum(map(quebrada, range(len(regras))))}")
```

Um sorteio inteiro teria chance menor que 10⁻⁴¹ de acertar. Refazendo só o que está quebrado, bastaram **109** consertos.

Por que não entra em ciclo? A prova é das mais bonitas da área: se o algoritmo rodasse por muito tempo, o registro do que ele consertou permitiria **reconstruir** os bits sorteados gastando menos bits do que eles têm. Ninguém comprime sorteio.

### A lição de projeto

Quando os conflitos são **locais**, conserte localmente e não recomece tudo. Quando a condição falha, porque uma regra toca centenas de outras, o conserto de uma quebra as vizinhas, e o mesmo laço pode nunca parar. Conte a **dependência**, e não só os defeitos.

### Pratique

Um sistema distribui 10 mil tarefas em horários. Cada tarefa escolhe um entre k horários e conflita com no máximo 20 outras, se caírem no mesmo. Que k garante, pelo lema local, uma agenda sem conflito? Há argumento melhor?

<details><summary>Resposta comentada</summary>

Um defeito por par em conflito: as duas no mesmo horário, com chance `1/k`. Cada par toca os pares que compartilham uma das duas tarefas: até `2 × 19 = 38`. A condição é `e · (1/k) · 39 ≤ 1`, e k ≥ 107 serve. O número de tarefas não entrou.

Há melhor, e é mais simples. Agende uma por vez: cada tarefa tem no máximo 20 horários proibidos pelos vizinhos, então **21** bastam, sem sorteio nenhum. O lema local vale quando não há ordem gulosa que funcione, por exemplo quando cada regra envolve muitas tarefas de uma vez. Antes da ferramenta poderosa, tente a gulosa.

</details>

### Cartões

**P:** Por que existe um corte com ao menos metade das ligações?
**R:** Em um sorteio, a média é m/2, e algum resultado alcança a média.

**P:** Como transformar esse argumento em algoritmo sem sorteio?
**R:** Decidir um ponto por vez, mantendo a esperança condicional, que nunca cai.

**P:** Qual a condição do lema local de Lovász?
**R:** e·p·(d+1) ≤ 1, com p a chance de cada defeito e d quantos outros ele toca.

**P:** O que faz o algoritmo de Moser e Tardos?
**R:** Enquanto houver um defeito, sorteia de novo só as variáveis dele.

## Caso resolvido: uma prova, com os erros

Uma empresa divide seus serviços em duas zonas. A regra proposta: "cada serviço deve ter **ao menos metade** dos seus parceiros na outra zona", para sobreviver à queda de uma. Alguém pergunta: isso é sempre possível?

```mermaid
%% O caminho da prova, com o desvio que costuma ficar escondido
flowchart TD
  P[Pergunta] --> B[Busca nos casos pequenos]
  B --> I[Indução]
  I --> F[Falha: vizinhos mudam]
  F --> Q[Nova pergunta: o conserto termina?]
  Q --> C[Contar as ligações que cruzam]
  C --> V[Prova]
  V --> H[Tirar hipóteses, uma a uma]
```

### 1. Escrever a pergunta

Serviços são pontos; parceria é uma ligação sem direção. Um ponto está **contente** se ao menos metade dos vizinhos está do outro lado. Sem vizinhos, está contente.

> **Conjectura.** Todo grafo finito tem uma divisão em dois lados em que todos estão contentes.

### 2. Tentar derrubar

Antes de provar, procure o contraexemplo. Todos os grafos de até 5 pontos cabem em uma busca completa:

```python
from itertools import combinations, product

def contentes(lado, viz):
    return all(2 * sum(lado[v] != lado[u] for u in viz[v]) >= len(viz[v]) for v in range(len(viz)))

def sem_solucao(n, dirigido):
    pares = [(a, b) for a in range(n) for b in range(n) if (a != b if dirigido else a < b)]
    ruins = []
    for bits in range(2 ** len(pares)):
        viz = [[] for _ in range(n)]
        for i, (a, b) in enumerate(pares):
            if bits >> i & 1:
                viz[a].append(b)
                if not dirigido:
                    viz[b].append(a)
        if not any(contentes((0,) + l, viz) for l in product((0, 1), repeat=n - 1)):
            ruins.append(viz)
    return 2 ** len(pares), ruins

for n in (2, 3, 4, 5):
    total, ruins = sem_solucao(n, dirigido=False)
    print(f"{n} pontos: {total} grafos, {len(ruins)} sem solução")
total, ruins = sem_solucao(3, dirigido=True)
print(f"com setas, 3 pontos: {len(ruins)} sem solução, por exemplo {ruins[0]}")
```

Nenhuma falha em 1.098 grafos. Isso não prova nada, mas muda a aposta. A última linha fica para depois.

### 3. Primeira tentativa: indução

Tire um ponto v. Por hipótese, o resto tem uma boa divisão. Devolva v ao lado em que ele fica contente. Fim?

**Não.** A chegada de v muda a vida dos vizinhos. Um ponto u que tinha dois vizinhos, um de cada lado, estava contente. Se v entra do lado de u, ele passa a ter 1 de 3 do outro lado. A hipótese de indução fala do grafo sem v, e ninguém garante que ela sobreviva.

A reação natural é consertar u. Mas isso pode descontentar outro, e outro. O conserto **termina**? Essa é a pergunta certa, e a tentativa fracassada foi o que a revelou.

### 4. Segunda tentativa: algo que só cresce

Enquanto houver um descontente, mude-o de lado. Para provar que acaba, procure uma quantidade que **sempre** melhora e não pode melhorar para sempre.

O número de contentes? Não serve: consertar um pode estragar três. O total de ligações que **cruzam**? Veja o que acontece quando v muda, com `a` vizinhos do outro lado e `b` do mesmo:

- As `a` que cruzavam param de cruzar, e as `b` passam a cruzar.
- v estava descontente, isto é, `a < b`.
- O total muda em `b − a`, que é ao menos 1.
- As ligações sem v não mudam.

Pronto. A medida certa não era a que descreve o objetivo, e sim uma **global**, em que o ganho local aparece inteiro.

### 5. A versão final

> **Teorema.** Todo grafo finito com m ligações tem uma divisão em que todos estão contentes. Partindo de qualquer divisão, mudar um descontente por vez chega a ela em no máximo m mudanças.
>
> **Prova.** Seja C o número de ligações que cruzam. Se v está descontente, tem a vizinhos do outro lado e b do mesmo, com a < b. Mudar v altera só as ligações de v, e C aumenta em b − a ≥ 1. Como C é um inteiro entre 0 e m, há no máximo m mudanças. Quando não há mais mudança possível, não há descontente. Fim.

Cinco linhas. Nada nelas conta a indução que falhou, e quase toda prova publicada esconde isso do mesmo modo. Quando uma prova parecer cair do céu, pergunte qual tentativa ela substituiu.

De brinde: se todos estão contentes, ao menos metade das ligações cruza. É o resultado da aula passada, agora por busca local.

### 6. Tirar as hipóteses, uma a uma

| O que muda | Ainda vale | Por quê |
|---|---|---|
| Ligações com pesos | Sim | A soma dos pesos que cruzam cresce, e há finitas divisões. Mas o número de mudanças pode ser enorme |
| Mudar todos os descontentes juntos | **Não** | Dois pontos ligados, no mesmo lado, trocam juntos para sempre |
| Dependência **com direção** | **Não** | Três serviços em roda, cada um dependendo do seguinte: cada um precisa estar do lado oposto ao do próximo, e três é ímpar |
| Lados de tamanho igual | **Não** | Uma estrela de três pontas: a ponta que fica com o centro tem zero de um |

O caso com direção é o que interessa à empresa, porque dependência **tem** direção. Onde a prova quebra? Mudar v altera as ligações que **chegam** a v, e os donos delas contam de outro modo. O ganho local deixa de aparecer na soma. É a simetria que sustentava tudo, e ela nem estava escrita no enunciado.

### 7. A resposta à empresa

> Se a regra for sobre **parceria**, que vale nos dois sentidos, sempre há solução, e um procedimento simples a encontra: mude um serviço por vez. Nunca mude vários juntos.
>
> Se for sobre **dependência**, a regra pode ser impossível, já com três serviços em roda. Nesse caso, proponho trocar "ao menos metade" por "ao menos uma cópia em cada zona", que resolve o problema original sem depender da divisão.

### Pratique

Troque a regra: "ao menos metade dos parceiros na **mesma** zona". Continua sempre possível? A mesma prova funciona? O resultado é útil?

<details><summary>Resposta comentada</summary>

Sim, e a prova funciona trocando os papéis: conte as ligações que **não** cruzam. Mudar um descontente aumenta essa conta em ao menos 1.

E o resultado é inútil: pôr todos na mesma zona já satisfaz a todos. O teorema é verdadeiro e **vazio**, porque a solução trivial está permitida. O enunciado que se queria provavelmente exige os dois lados não vazios, e esse é falso: em um grafo com todos ligados a todos e três pontos, a divisão é 1 e 2, e o ponto sozinho tem zero dos dois parceiros consigo.

Antes de comemorar uma prova fácil, procure a solução boba. Se ela cumpre o enunciado, o enunciado não diz o que você queria.

</details>

### Cartões

**P:** O que é um argumento de potencial?
**R:** Mostrar que uma quantidade limitada melhora a cada passo, e por isso o processo termina.

**P:** Por que a indução por retirada de um ponto falha no problema das zonas?
**R:** Devolver o ponto pode descontentar vizinhos, e a hipótese não cobre essa mudança.

**P:** Que hipótese não escrita sustentava o teorema das zonas?
**R:** A simetria da ligação. Com direção, três pontos em roda não têm solução.

**P:** Como perceber que um teorema verdadeiro é vazio?
**R:** Procurando a solução trivial. Se ela cumpre o enunciado, ele não diz o que se queria.
