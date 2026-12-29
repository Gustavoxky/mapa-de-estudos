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
