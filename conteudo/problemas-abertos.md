# Problemas matemáticos em aberto

## O que significa estar em aberto

Um problema está em aberto quando ninguém tem uma prova nem uma refutação **aceita**. Essa última palavra pesa, e em 2026 ela passou a pesar mais.

**As situações descritas nesta trilha foram conferidas em 28 de dezembro de 2026.** Esta é a parte do app que envelhece mais depressa: confira antes de citar.

### Os degraus até a certeza

1. **Evidência**: funciona em todos os casos testados. Não é prova.
2. **Anúncio**: alguém publicou um manuscrito.
3. **Conferência**: especialistas leram ou um verificador formal, como o Lean, aceitou.
4. **Aceitação**: a comunidade usa o resultado sem ressalvas.
5. **Compreensão**: sabe-se explicar a ideia e aplicá-la a outros problemas.

A ordem costumava ser essa. Provas geradas com IA podem chegar ao degrau 3 sem que ninguém esteja perto do 5.

### Por que testar não basta

A conjectura de Pólya, de 1919, dizia que, até qualquer n, os números com quantidade ímpar de fatores primos são pelo menos metade. O primeiro contraexemplo é **906.150.257**. A desigualdade `π(x) < Li(x)` vale em todo caso já calculado, e Littlewood provou em 1914 que ela falha infinitas vezes, em números gigantescos.

### O que mudou em 2025 e 2026

| Problema | Situação encontrada |
|---|---|
| Kakeya em dimensão 3 | Prova de Hong Wang e Joshua Zahl, de 2025 |
| Distâncias unitárias, de Erdős | Conjectura **refutada** por um modelo da OpenAI, em maio de 2026, com prova conferida por especialistas externos |
| Conjectura jacobiana | **Refutada** a partir de 3 variáveis por um contraexemplo explícito, de julho de 2026. Em 2 variáveis, segue aberta |
| Hipótese de Riemann | Prova formal anunciada em novembro de 2026. Tem aula própria, adiante |
| Conjectura abc | Provas em Lean de dezembro de 2026, com conferência independente relatada |
| Birch e Swinnerton-Dyer | Prova da forma fraca anunciada em dezembro de 2026, com formalização conferida. Falta a revisão por pares |
| Navier e Stokes | Dois anúncios de singularidade, um com força externa e outro sem. Em disputa |
| Multiplicação de matrizes | Manuscrito afirma que o expoente é exatamente 9/4. Sem confirmação externa completa |
| Jogos únicos | Prova anunciada em setembro de 2026. Não encontrei confirmação de que foi aceita |

Dos sete Problemas do Milênio, só a conjectura de Poincaré foi oficialmente premiada. As regras do Instituto Clay pedem publicação, dois anos e aceitação geral.

### O que um verificador formal garante

Que a conclusão **escrita no código** segue dos axiomas. Não garante que o enunciado formal seja o mesmo que a pessoa tinha em mente. Diante de uma prova formal, pergunte: o enunciado foi conferido por gente de fora? Que axiomas usa? Outro verificador a aceita?

### Pratique

Um artigo anuncia: "Provamos a conjectura X. Verificada por computador até 10¹⁸ e formalizada em Lean". Que perguntas você faz, e em que ordem?

<details><summary>Resposta comentada</summary>

1. **O enunciado em Lean é a conjectura X?** Uma definição um pouco diferente, ou uma hipótese a mais, prova outra coisa. É a parte curta do código, e a que exige leitura humana.
2. **Há buracos?** Axiomas extras ou passos deixados em branco aparecem ao listar as dependências do teorema.
3. **Alguém de fora compilou e conferiu?**
4. **Qual é a ideia nova?** Se não há resposta, o resultado pode estar certo, mas ainda não ensina.

A verificação até 10¹⁸ é irrelevante para a prova: ou ela vale para todos os números, ou não é prova. Citá-la como reforço é um pequeno sinal de alerta.

</details>

### Cartões

**P:** O que um verificador formal garante e o que não garante?
**R:** Garante que o enunciado escrito segue dos axiomas. Não garante que ele corresponda à conjectura original.

**P:** Que exemplo mostra que testar muitos casos não é provar?
**R:** A conjectura de Pólya, cujo primeiro contraexemplo é 906.150.257.

**P:** Qual o único Problema do Milênio premiado até dezembro de 2026?
**R:** A conjectura de Poincaré, provada por Perelman.

## Collatz: a armadilha simples

Pegue um inteiro positivo. Se for par, divida por 2. Se for ímpar, multiplique por 3 e some 1. Repita. **Sempre se chega a 1?** Ninguém sabe.

### Experimente

```python
def collatz(n):
    passos, maior = 0, n
    while n != 1:
        n = n // 2 if n % 2 == 0 else 3 * n + 1
        passos, maior = passos + 1, max(maior, n)
    return passos, maior

print(collatz(26))   # (10, 40)
print(collatz(27))   # (111, 9232)
```

Vizinhos se comportam de formas sem relação aparente. É parte da dificuldade.

### Por que se acredita que sim

Depois de um passo ímpar, `3n + 1` é sempre par. Se os restos se comportassem como sorteios, o número seria dividido por 2 uma vez com chance 1/2, duas com 1/4, e assim por diante: em média, duas vezes. De um ímpar ao seguinte, o fator típico seria:

```
3 / 2² = 3/4  <  1
```

As trajetórias tenderiam a encolher. Mas **"se comportassem como sorteios"** é a parte não provada: a regra é determinística, e uma única exceção basta.

### O que se sabe

- Vale para todo início até `2⁷¹`, por computador.
- Qualquer outro ciclo teria de ser imenso: mais de cem bilhões de termos.
- Terence Tao provou, em 2019, que **quase todas** as trajetórias, em um sentido preciso de densidade, descem abaixo de qualquer função que cresça para o infinito, por mais lenta que seja. É o mais perto que se chegou. "Quase todas" ainda permite infinitas exceções.

Duas formas de falhar: um **ciclo** diferente de 4, 2, 1 ou uma trajetória que **cresce para sempre**.

### Por que é difícil

A regra mistura multiplicação por 3 com divisão por 2. Não se conhece boa estrutura que controle as duas juntas: a soma de 1 embaralha os fatores primos. E John Conway mostrou, em 1972, que generalizações dessa regra conseguem simular qualquer computador, de modo que o problema **geral** é indecidível. Isso não decide o caso particular, mas avisa que métodos genéricos demais não podem funcionar.

### Pratique

Troque a regra por `3n − 1`. O argumento probabilístico muda? A conjectura correspondente é verdadeira?

<details><summary>Resposta comentada</summary>

O argumento é **idêntico**: `3n − 1` também é par, e o fator médio é 3/4. Mas a conjectura é falsa. Começando em 5: `5 → 14 → 7 → 20 → 10 → 5`, um ciclo que nunca passa por 1. Há outro que passa por 17. O raciocínio heurístico não distingue uma regra verdadeira de uma falsa, logo não pode ser transformado em prova sem usar algo **específico** do +1. É um filtro útil para qualquer tentativa: se o seu argumento também provar o caso `3n − 1`, ele está errado.

</details>

### Cartões

**P:** Por que, heuristicamente, as trajetórias de Collatz encolhem?
**R:** De um ímpar ao próximo, multiplica-se por 3 e divide-se em média por 4: fator típico 3/4.

**P:** O que Tao provou sobre Collatz em 2019?
**R:** Que quase todas as trajetórias, em densidade logarítmica, descem abaixo de qualquer função que tenda ao infinito.

**P:** Que teste rápido derruba muitas provas falsas de Collatz?
**R:** Ver se o argumento também provaria a versão com 3n − 1, que é falsa por ter outros ciclos.

## Goldbach e os primos gêmeos

Os primos nascem da multiplicação. Pergunte algo sobre **somas** e as ferramentas quase desaparecem.

### Os enunciados

- **Goldbach, 1742**: todo número par maior que 2 é soma de dois primos.
- **Primos gêmeos**: há infinitos pares de primos com diferença 2, como 11 e 13, ou 17 e 19.

Os dois seguem em aberto.

### Goldbach fica mais folgado, e não mais apertado

```
10  = 3+7 = 5+5                                              2 formas
100 = 3+97 = 11+89 = 17+83 = 29+71 = 41+59 = 47+53           6 formas
```

Perto de n, a chance de um número ser primo é cerca de `1/ln n`. Há n/2 pares possíveis, então o número esperado de formas cresce como `n/(2 ln² n)`, com correções. Para números grandes, seriam bilhões. Uma falha exigiria que **todas** desaparecessem juntas. Já foi verificado até `4 × 10¹⁸`.

O que está provado:

| Resultado | Autoria e ano |
|---|---|
| Todo par grande é primo mais um número com no máximo dois fatores primos | Chen, 1973 |
| Todo ímpar maior que 5 é soma de três primos | Helfgott, 2013 |

### Gêmeos: de infinito a 246

Até 2013, não se sabia sequer se alguma diferença fixa se repetia infinitas vezes. **Yitang Zhang** provou que sim, com diferença de no máximo 70 milhões. James Maynard e o projeto colaborativo Polymath baixaram o limite para **246**.

Em 2026 surgiram manuscritos que afirmam limites menores, como 212 e 186. Quando esta aula foi escrita, não tinham revisão por pares, e 246 era o valor estabelecido.

### A barreira da paridade

Crivos são o método natural: riscar múltiplos e contar o que sobra. Mas, sozinhos, eles não distinguem números com quantidade **par** de fatores primos dos com quantidade **ímpar**. Um primo tem um fator; um produto de dois, dois. O crivo para em "primo ou produto de dois primos", como no teorema de Chen. Para chegar a 2, é preciso algo que rompa a paridade.

### A conjectura quantitativa

Hardy e Littlewood propuseram não só que os gêmeos são infinitos, mas **quantos** há:

```
pares até x  ≈  1,3203 × ∫₂ˣ dt / ln² t
até 1.000.000:   previsto 8.248      contado 8.169
```

Erro de 1% em uma quantidade que ninguém provou ser infinita. É um bom retrato da área: a previsão é excelente, a prova não existe.

### Pratique

Há infinitos trios de primos da forma `p, p + 2, p + 4`? E da forma `p, p + 2, p + 6`?

<details><summary>Resposta comentada</summary>

O primeiro só ocorre **uma vez**: 3, 5, 7. Entre `p`, `p + 2` e `p + 4`, os restos por 3 são todos diferentes, logo um deles é múltiplo de 3. O segundo não tem essa obstrução: 5, 7, 11; 11, 13, 17; 17, 19, 23. Acredita-se que sejam infinitos, e está **em aberto**. A diferença resume a conjectura geral das k-uplas: um padrão se repete infinitas vezes a menos que um primo pequeno o proíba. Provar que não há obstrução é uma conta curta. Provar a repetição é que ninguém consegue.

</details>

### Cartões

**P:** Qual o menor limite estabelecido para diferenças entre primos que se repetem infinitas vezes, em dezembro de 2026?
**R:** 246. Manuscritos de 2026 afirmam valores menores, ainda sem revisão por pares.

**P:** O que é a barreira da paridade?
**R:** Métodos de crivo sozinhos não distinguem números com quantidade par e ímpar de fatores primos.

**P:** Por que p, p + 2, p + 4 só dá primos uma vez?
**R:** Porque um dos três é sempre múltiplo de 3; só 3, 5, 7 escapa.

## P contra NP

Conferir um Sudoku pronto é fácil. Resolvê-lo parece difícil. **É mesmo, ou só não achamos o jeito?** Essa é a pergunta, e ela segue em aberto.

### Os termos

- **P**: problemas de sim ou não resolvidos em tempo polinomial.
- **NP**: aqueles em que um "sim" tem um **certificado** que se confere em tempo polinomial. NP não quer dizer "não polinomial".
- **NP-completo**: um problema de NP ao qual todos os outros de NP se reduzem.

Pelo teorema de Cook e Levin, a satisfatibilidade de fórmulas lógicas é NP-completa. Milhares de outros também: agendamento, rotas, empacotamento. Um algoritmo polinomial para **um** resolveria todos.

### O que cada resposta traria

| Se | Então |
|---|---|
| P = NP, com algoritmo prático | Cai a criptografia de chave pública; achar provas curtas vira rotina |
| P = NP, com expoente enorme | Revolução teórica, pouca mudança imediata |
| P ≠ NP | Confirma o que quase todos supõem. **Não** basta para provar que a criptografia é segura |

A última linha surpreende. P ≠ NP fala do **pior caso**. Criptografia precisa de problemas difíceis **em média**, o que é mais forte.

### Por que é tão difícil provar

Três barreiras mostram que famílias inteiras de argumentos não podem funcionar:

1. **Relativização** (1975): há mundos com um oráculo em que P = NP e outros em que P ≠ NP. Um argumento que valha com qualquer oráculo não decide. Isso exclui a diagonalização pura.
2. **Provas naturais** (1994): sob hipóteses criptográficas usuais, uma propriedade fácil de testar e comum entre funções não serve para provar que uma função é difícil. A própria dificuldade se protege.
3. **Algebrização** (2008): estende a primeira às técnicas algébricas que haviam escapado dela.

Uma boa pergunta diante de qualquer anúncio: **como ele contorna as três?**

### Onde estamos

Para problemas explícitos em NP, os limites inferiores conhecidos para circuitos gerais são só **lineares**, pouco mais de 3n portas. Não se descartou nem que todo problema de NP tenha circuitos de tamanho linear um pouco maior.

Em novembro de 2026, foram publicados manuscritos feitos com IA que afirmam provar `VP ≠ VNP`, a versão **algébrica** proposta por Valiant. Se confirmados, são um avanço grande, mas não resolvem P contra NP.

### Conviver com a dificuldade

NP-completo não significa desistir. Resolvedores modernos tratam instâncias industriais com milhões de variáveis. Há aproximações com garantia, casos especiais fáceis e heurísticas boas. Reconhecer um problema NP-completo serve para parar de procurar o algoritmo exato, rápido e geral.

### Pratique

Um artigo afirma: "O caixeiro-viajante exige examinar todas as (n−1)!/2 rotas, que são exponenciais. Logo P ≠ NP". Qual o erro?

<details><summary>Resposta comentada</summary>

Ele supõe o que devia provar: que é preciso **examinar todas**. Muitos problemas têm um número exponencial de candidatos e solução rápida, como o caminho mínimo, a árvore geradora mínima e o emparelhamento. E o próprio caixeiro-viajante se resolve em cerca de `n² 2ⁿ` passos por programação dinâmica, muito menos que o fatorial. Um limite inferior precisa valer para **todo** algoritmo possível, inclusive os que ninguém imaginou. Falar só da busca exaustiva mostra que um método é lento, e não que o problema é difícil.

</details>

### Cartões

**P:** O que define a classe NP?
**R:** Problemas de decisão em que uma resposta "sim" tem certificado verificável em tempo polinomial.

**P:** P ≠ NP garantiria a segurança da criptografia?
**R:** Não. Ela exige dificuldade em média, e P ≠ NP trata só do pior caso.

**P:** Quais as três barreiras conhecidas para provar P ≠ NP?
**R:** Relativização, provas naturais e algebrização.

## Riemann: provado por máquina, entendido aos poucos

Esta aula não é sobre um problema sem solução. É sobre um que está **mudando de estado**, e por isso ensina o que "resolvido" quer dizer. A matemática da função zeta está em Matemática avançada, na aula sobre os primos.

### O enunciado

Todos os zeros não triviais de ζ(s) têm parte real 1/2. Bernhard Riemann escreveu isso em 1859, de passagem. Desde então, trilhões de zeros foram calculados, todos sobre a linha, e centenas de teoremas começam com "supondo a hipótese de Riemann".

### O que aconteceu em 2026

- **20 de novembro.** Levent Alpöge, da Anthropic, publicou uma prova formal em Lean, desenvolvida com o modelo Claude. Ela trata das funções L de Dirichlet, um caso mais geral, que inclui o de Riemann. Eram cerca de **17 milhões de linhas**, sem uma prova em linguagem natural.
- **21 de novembro.** Os responsáveis pelo Lean e por sua biblioteca, a Mathlib, certificaram o enunciado e a prova.
- **25 de novembro.** Uma reescrita muito menor virou a versão principal mantida pela comunidade: 802 arquivos e cerca de 479 mil linhas. Um estudo comparou as duas e concluiu que não foi poda: quase tudo foi escrito **de novo**.
- **Dezembro.** Surgiram as leituras humanas. William Banks publicou uma exposição da ideia e cita ao menos uma prova escrita completa que segue a reescrita e não depende da formalização. São textos recentes, alguns de centenas de páginas, que circulam como prévias.
- **31 de dezembro.** O Instituto Clay lista o problema como **ativo**, e não como resolvido. As regras do prêmio pedem publicação, dois anos e aceitação geral.

Este app também foi escrito com ajuda do Claude. Leia o relato com essa informação e confira em outras fontes.

### A ideia, em um parágrafo

Segundo a exposição de Banks, a prova mede um mesmo objeto de dois jeitos. É um **reticulado**, uma grade regular de pontos, formado por funções muito simétricas. De um lado, constroem-se tantos vetores curtos que o volume de sua célula tem de ser pequeno. Do outro, um princípio de divisibilidade impede que ele seja pequeno demais. Os primos entram nessa divisibilidade. As partes grandes das duas contas se cancelam, e o que sobra é um limite para uma soma sobre primos, com erro do tamanho de `1/√x`. Um argumento clássico, de Landau, traduz esse limite em "não há zeros à direita de 1/2".

### O que a máquina certificou

O verificador garante que **cinco enunciados** seguem de três axiomas usuais. Ele não garante que os enunciados dizem o que queremos. Isso alguém precisa ler, e aqui dá: o arquivo que os define tem **vinte linhas** e usa a definição de ζ que já existia na Mathlib. Repare na proporção: meio milhão de linhas em que não é preciso confiar, e vinte, mais as definições que elas citam, que é preciso entender.

As exposições em linguagem natural **não** são verificadas. Se uma delas errar ao explicar um passo, o Lean não avisa.

### Certeza sem entendimento

Uma prova faz três trabalhos: **convence** que é verdade, **explica** por quê e **ensina** um método. O verificador entrega o primeiro. Os outros dois dependem de gente lendo, resumindo e reconstruindo, e é isso que começou em dezembro. Outro artigo examinou 58 passos da prova e achou, em todos, ao menos uma técnica já conhecida; em 48, o argumento inteiro já existia para um fim parecido. A novidade parece estar mais na **combinação** do que nas peças.

Há precedentes menores. O teorema das quatro cores, de 1976, dependeu de um computador para conferir centenas de casos. A conjectura de Kepler foi provada em 1998 e só teve a verificação formal concluída em 2014. Nos dois, a discussão sobre o que conta como prova durou anos.

### O que muda, e o que não muda

| Pergunta | Resposta |
|---|---|
| A criptografia RSA cai? | Não. A hipótese fala da distribuição dos primos e não dá um método de fatorar. Muitos algoritmos já a supunham |
| Teoremas condicionais ficam provados? | Os que dependem das versões cobertas, sim, se a prova for aceita |
| Acabou o assunto? | Não. Falta entender, simplificar e generalizar para outras funções L |

### Pratique

Você precisa usar a hipótese de Riemann generalizada em um algoritmo que testa se um número é primo de forma determinística. Em dezembro de 2026, como descreveria a garantia na documentação?

<details><summary>Resposta comentada</summary>

Algo como: "Correto supondo a hipótese de Riemann generalizada para funções L de Dirichlet. Há uma prova formal em Lean, de novembro de 2026, certificada por mantenedores da linguagem e ainda não avaliada pelo Instituto Clay". A frase separa a **dependência** do **estado** dela e pode ser atualizada sem reescrever o resto. Na prática, há uma saída melhor: existe um teste determinístico polinomial que não supõe nada, o AKS, de 2002, e, para números de 64 bits, um conjunto fixo de bases de Miller e Rabin já foi conferido por completo. Se a garantia incondicional custa pouco, prefira-a.

</details>

### Cartões

**P:** Qual era a situação da hipótese de Riemann em 31 de dezembro de 2026?
**R:** Prova formal em Lean certificada em novembro, exposições escritas em dezembro, e o Instituto Clay ainda listando o problema como ativo.

**P:** O que é preciso ler para confiar em um teorema verificado?
**R:** O enunciado, as definições de que ele depende e a lista de axiomas. O resto o verificador confere.

**P:** Quais os três papéis de uma prova?
**R:** Convencer que é verdade, explicar por quê e ensinar um método.

**P:** Provar a hipótese de Riemann quebra o RSA?
**R:** Não. Ela trata da distribuição dos primos e não fornece um método de fatoração.

## Ramsey e outros enigmas finitos

Estes problemas falam de objetos finitos. Em princípio, um computador resolveria alguns. Na prática, o universo é pequeno demais para isso.

### Festas e amizades

Em qualquer grupo de 6 pessoas, há 3 que se conhecem entre si ou 3 que não se conhecem. Com 5, pode não haver. Escreve-se `R(3,3) = 6`. O teorema de Ramsey garante que `R(k,k)` sempre existe: **desordem completa é impossível**.

| Número | Valor |
|---|---|
| R(3,3) | 6 |
| R(4,4) | 18 |
| R(5,5) | Entre 43 e 46, em aberto |

O limite superior de 46 é de Angeltveit e McKay, em 2024. O inferior, 43, é de 1989.

### Por que não testar tudo

Com 43 pessoas, há 903 pares, cada um em dois estados: `2⁹⁰³` configurações, ou cerca de 10²⁷². O universo observável tem perto de 10⁸⁰ átomos. Simetrias reduzem o número, mas nem de longe o bastante.

### A prova que não mostra nada

Erdős, em 1947, provou um limite inferior sem construir exemplo. Pinte cada par com uma moeda. O número esperado de grupos de k de uma cor só é:

```
C(n, k) × 2^(1 − C(k,2))
```

Se isso é menor que 1, **alguma** pintura tem zero grupos assim. Logo `R(k,k)` cresce pelo menos como `√2ᵏ`. Ninguém sabe construir, de modo explícito, exemplos tão bons quanto os que a moeda garante existir.

Do lado de cima, `4ᵏ` ficou quase intocado por mais de 80 anos. Em 2023, Campos, Griffiths, Morris e Sahasrabudhe baixaram a base para um pouco menos de 4, e um trabalho seguinte chegou a cerca de 3,8. A distância entre 1,41 e 3,8 continua aberta.

### Colorir o plano

Quantas cores são necessárias para que nenhum par de pontos a distância 1 tenha a mesma cor? Sabe-se desde os anos 1950 que bastam 7 e que 3 não chegam. Em 2018, Aubrey de Grey, que não é da área, mostrou que 4 também não: a resposta é **5, 6 ou 7**. Em 2026 surgiram manuscritos afirmando que 5 não bastam. Não encontrei confirmação de que foram aceitos.

### Famílias fechadas por união

Tome uma família finita de conjuntos, com algum não vazio, em que a união de dois quaisquer também esteja na família. A conjectura de Frankl, de 1979, diz que **algum elemento aparece em pelo menos metade** deles.

Por décadas, não se provou nenhuma fração constante. Em 2022, Justin Gilmer, então fora da academia, obteve 1% com um argumento curto de **entropia**. Em semanas, outros levaram a ideia a cerca de 38%. O método, sozinho, para perto dali. Falta chegar a 50%.

### Pratique

Use a fórmula de Erdős para achar um limite inferior de `R(5,5)`. Por que ele fica tão longe de 43?

<details><summary>Resposta comentada</summary>

Com k = 5, `C(5,2) = 10`, e a condição é `C(n,5) < 2⁹ = 512`. `C(11,5) = 462` passa e `C(12,5) = 792` não. Logo existe uma pintura com 11 pessoas, e `R(5,5) ≥ 12`. É fraco porque o método olha a pintura **média** e exige que ela já seja quase perfeita. O recorde de 43 veio de uma busca por computador que parte de pinturas com muita simetria e as conserta. O valor do argumento está no crescimento para k grande, e não nos casos pequenos. Existir e encontrar são problemas diferentes.

</details>

### Cartões

**P:** O que se sabe sobre R(5,5)?
**R:** Está entre 43 e 46.

**P:** Qual a ideia do método probabilístico de Erdős?
**R:** Se o número esperado de estruturas ruins em uma escolha aleatória é menor que 1, existe uma escolha sem nenhuma.

**P:** O que diz a conjectura das famílias fechadas por união?
**R:** Que algum elemento pertence a pelo menos metade dos conjuntos da família.

## Números que não conhecemos

Algumas perguntas abertas cabem em uma linha e têm séculos.

### Existe um número perfeito ímpar?

Um número é perfeito se é a soma de seus divisores menores que ele: `6 = 1 + 2 + 3` e `28 = 1 + 2 + 4 + 7 + 14`. Euclides mostrou, e Euler completou, que os perfeitos **pares** são exatamente:

```
2^(p−1) × (2ᵖ − 1)        com 2ᵖ − 1 primo
```

Conhecem-se 52, um para cada primo de Mersenne conhecido. Ninguém sabe se são **infinitos**.

Ímpar, não se conhece nenhum. Se existir, tem mais de 1.500 algarismos, pelo menos 101 fatores primos contados com repetição e pelo menos 10 distintos. As restrições se acumulam e ainda não se contradizem.

### A constante de Euler é racional?

```
γ = lim (1 + 1/2 + 1/3 + … + 1/n − ln n) = 0,5772156649…
```

Ela aparece por toda parte, de tempos de espera a funções especiais. Foram calculados mais de um trilhão de algarismos, sem repetição à vista. Mas **não se sabe se é irracional**. Se fosse uma fração, o denominador teria mais de 244.663 algarismos.

### Somar dois números conhecidos

`π` e `e` são transcendentes: não são raízes de polinômio com coeficientes inteiros. E `π + e`? Pelos métodos estabelecidos, não se sabe nem se é irracional. O que se prova em três linhas é que `π + e` e `π × e` **não podem ser ambos racionais**, como mostra o exercício.

A conjectura de Schanuel resolveria isso e muito mais. Há uma prova anunciada em 2026, e não encontrei confirmação de que foi aceita.

### Por que irracionalidade é difícil

A maioria das provas segue um roteiro: suponha que o número é `a/b` e ache frações que se aproximem dele **depressa demais**. Um racional não pode ser tão bem aproximado por outros. Para `e`, a série `Σ 1/n!` dá aproximações excelentes. Para γ, ninguém achou uma sequência rápida o bastante.

O contraste é instrutivo: **quase todos** os reais são transcendentes, no sentido da medida. Sortear um é fácil. Provar que um número específico é, pode levar séculos.

### Os algarismos de π são equilibrados?

Todas as contagens feitas sugerem que cada algarismo aparece 10% das vezes, e cada par, 1%. O nome é **normalidade**. Não está provada para π, `e` nem √2. Não se sabe nem se o algarismo 7 aparece infinitas vezes em π.

### Pratique

Prove que `π + e` e `π × e` não podem ser ambos racionais. Você pode usar que π é transcendente.

<details><summary>Resposta comentada</summary>

Considere o polinômio de raízes π e e:

```
(x − π)(x − e) = x² − (π + e)x + πe
```

Se `π + e` e `πe` fossem racionais, os coeficientes seriam racionais; multiplicando pelos denominadores, inteiros. Então π seria raiz de um polinômio com coeficientes inteiros, o que contradiz sua transcendência. Logo **pelo menos um** é irracional. A prova não diz qual. É um exemplo limpo de argumento não construtivo: sabe-se que a resposta está em uma de duas caixas, e nenhuma das duas foi aberta.

</details>

### Cartões

**P:** Qual a forma de todo número perfeito par?
**R:** 2 elevado a p − 1, vezes 2 elevado a p menos 1, com esse segundo fator primo.

**P:** O que se sabe sobre a irracionalidade da constante γ de Euler?
**R:** Continua em aberto. Se for racional, o denominador tem mais de 244.663 algarismos.

**P:** O que é um número normal na base 10?
**R:** Aquele em que toda sequência de k algarismos aparece com frequência 1 em 10 elevado a k.

## Hodge e Yang-Mills

Entre os Problemas do Milênio, estes são os mais difíceis até de enunciar. O objetivo aqui é entender **o que se pergunta** e por que importa.

### Hodge: que formas vêm de equações

Considere um espaço definido por equações polinomiais nos complexos, sem pontos singulares: uma *variedade algébrica projetiva*. Há duas maneiras de descrever seus "buracos":

- **Topologia**: deformar livremente, contar laços e cavidades. O resultado é a *cohomologia*.
- **Álgebra**: olhar pedaços recortados por outras equações polinomiais, os *subconjuntos algébricos*.

Todo pedaço algébrico produz uma classe topológica com certo tipo de simetria, chamada *classe de Hodge*. A conjectura afirma a volta:

> Toda classe de Hodge racional é combinação, com coeficientes racionais, de classes vindas de subconjuntos algébricos.

Em outras palavras: quando a topologia **parece** algébrica, há equações por trás.

O que se sabe: vale para classes de grau 2, pelo teorema de Lefschetz, de 1924, e com isso em dimensão até 3. A partir da dimensão 4, em geral, não se sabe. Com coeficientes **inteiros** no lugar de racionais, é falsa. O enunciado está no limite do possível, e é por isso que cada palavra dele importa.

Não encontrei prova anunciada que tenha sido levada a sério até dezembro de 2026.

### Yang-Mills: a massa que vem do nada

As teorias de Yang-Mills descrevem a força que prende os quarks. Concordam com os experimentos com grande precisão. Mas a teoria quântica correspondente em quatro dimensões não tinha uma **construção matemática** completa. O problema pede duas coisas:

1. **Existência**: construir a teoria com rigor, para qualquer grupo de simetria compacto e simples.
2. **Lacuna de massa**: provar que a menor energia acima do vácuo é um número `Δ > 0`.

A segunda parte intriga: nas equações clássicas, as ondas do campo não têm massa, como a luz. Na teoria quântica, toda partícula observável tem. A massa surge da interação do campo consigo mesmo. Simulações em computador mostram a lacuna; ninguém a provou.

Em outubro de 2026, a OpenAI anunciou uma prova da **existência**, com verificação relatada por uma equipe liderada pelo físico David Gross. A **lacuna de massa** continua em aberto, e o Instituto Clay lista o problema como não resolvido.

### O que é uma lacuna

A mesma ideia aparece longe da física. Em um grafo, a distância entre os dois primeiros autovalores decide a velocidade com que um passeio aleatório esquece o início. Em uma cadeia de Markov, a lacuna controla quantos passos esperar até a amostra ser confiável. Lacuna positiva quer dizer **decaimento exponencial**: o que está longe deixa de influir.

Provar que ela continua positiva quando o sistema cresce para o infinito é o difícil. Em cada tamanho finito há lacuna; no limite, ela pode ir a zero.

### Pratique

Um operador em um sistema de tamanho n tem os dois menores níveis de energia separados por `1/n`. Simulações com n até 1.000 sempre mostram separação positiva. Pode-se concluir que há lacuna de massa?

<details><summary>Resposta comentada</summary>

Não. Em todo n finito, a separação é positiva, mas o limite de `1/n` é **zero**: o sistema infinito não tem lacuna. A simulação responde "é positiva?", e a pergunta certa é "existe um `Δ > 0` que sirva para **todos** os n?". É a diferença de quantificadores da primeira aula de Matemática avançada: `∀n ∃Δ` contra `∃Δ ∀n`. Olhar como a separação varia ajuda: se n vezes a separação se estabiliza, suspeite de limite zero. No caso de Yang-Mills, as simulações indicam um valor que se estabiliza acima de zero. É boa evidência, e não é prova.

</details>

### Cartões

**P:** O que afirma a conjectura de Hodge?
**R:** Que, em variedades projetivas complexas lisas, toda classe de Hodge racional é combinação racional de classes de subconjuntos algébricos.

**P:** Quais as duas partes do problema de Yang-Mills?
**R:** Construir a teoria quântica com rigor em quatro dimensões e provar que há uma lacuna de massa positiva.

**P:** Por que lacuna positiva em todo tamanho finito não basta?
**R:** Porque ela pode tender a zero no limite: é preciso um mesmo Δ que sirva para todos os tamanhos.

## O que não sabemos sobre IA

Os modelos funcionam melhor do que a teoria consegue explicar. Estas perguntas são matemáticas, têm experimentos baratos e estão em aberto na forma geral. É a área em que alguém que programa entra mais depressa.

### Por que redes enormes generalizam

Uma rede capaz de decorar rótulos sorteados aprende, com rótulos reais, algo que vale fora do treino. Entre as infinitas soluções com perda zero, por que o treino acha uma **boa**?

Há respostas em casos simples: na regressão linear, a descida do gradiente a partir do zero escolhe a solução de menor norma; em classificadores lineares com dados separáveis, tende à de maior margem. Para redes profundas de uso real, não há teorema que preveja o erro de teste com precisão útil a partir da arquitetura e dos dados.

### Por que a descida do gradiente funciona

A perda não é convexa, e achar o melhor ajuste de uma rede é NP-difícil no pior caso. Mesmo assim, o treino raramente fica preso em algo ruim. Há provas para redes **muito** largas, que se comportam quase como modelos lineares. Mas esse regime não aprende representações novas, que é justamente o que torna as redes úteis.

### Leis de escala

A perda cai como uma potência do tamanho, dos dados e do cálculo:

```
perda(N) ≈ L∞ + a × N^(−b)
```

O ajuste vale por várias ordens de grandeza. Existem modelos teóricos que **produzem** potências, em geral supondo dados com espectro também em potência. Prever o expoente b de um modelo de linguagem antes de treiná-lo, a partir de propriedades do texto, segue sem solução geral.

### Compreensão tardia

Em certas tarefas pequenas, como soma modular, a rede decora o treino e fica muito tempo errando no teste. Depois, de repente, acerta tudo. É o *grokking*. Há boas explicações para casos específicos, com o circuito interno identificado. Não há uma teoria geral que diga **quando** vai ocorrer em uma tarefa nova.

### Os limites de calcular em profundidade fixa

Transformers de profundidade fixa, com precisão logarítmica, cabem na classe TC⁰. Supõe-se que ela seja estritamente menor que NC¹, e daí viriam limites reais ao que eles fazem sem passos intermediários. A suposição é parente de P ≠ NP e, até onde encontrei, **não está provada**. Assim, boa parte dos resultados do tipo "transformers não conseguem X" é condicional.

### Um mapa para escolher

| Pergunta | Experimento mínimo | Matemática |
|---|---|---|
| Viés do otimizador | Regressão com mais parâmetros que dados | Álgebra linear, otimização |
| Compreensão tardia | Soma módulo 97 em uma rede pequena | Fourier, grupos |
| Leis de escala | Regressão com espectro controlado | Probabilidade, matrizes aleatórias |
| Borda da estabilidade | Rede pequena com lote completo | Sistemas dinâmicos |
| Superposição | Autocodificador com mais conceitos que neurônios | Geometria em alta dimensão |

Quase todos rodam em um computador comum. A trilha Pesquisa e criação mostra como transformar um deles em resultado publicável.

### Pratique

Um artigo prova que redes de largura infinita treinadas por gradiente chegam à perda zero e conclui: "isso explica o sucesso do aprendizado profundo". O que falta?

<details><summary>Resposta comentada</summary>

Três coisas. **Largura**: a prova pede larguras muito acima das usadas, e nada garante que o comportamento seja o mesmo. **Aprendizado de representações**: no limite usual, os pesos mal se movem e a rede equivale a um método de núcleo fixo; se isso bastasse, esses métodos empatariam com as redes em imagens e texto, e em geral perdem. **Generalização**: perda zero no **treino** não diz nada sobre o teste; a mesma prova vale para rótulos sorteados. Um teste útil para toda explicação: ela também "explicaria" um caso em que o fenômeno não ocorre? Se sim, não é a explicação.

</details>

### Cartões

**P:** Que solução a descida do gradiente a partir do zero escolhe na regressão linear com mais parâmetros que dados?
**R:** A de menor norma entre as que ajustam os dados.

**P:** Por que as provas para redes muito largas não explicam o sucesso das redes reais?
**R:** Nesse regime os pesos quase não mudam e a rede não aprende representações novas.

**P:** Por que muitos limites sobre transformers são condicionais?
**R:** Dependem de TC⁰ ser estritamente menor que NC¹, o que se supõe e não foi provado.

## Trabalhar em um problema sem solução

Quase ninguém resolve um problema famoso atacando-o de frente. O que se faz é útil mesmo assim, e pode começar pequeno.

### O que conta como progresso

- **Caso particular**: provar para uma família menor.
- **Versão mais fraca**: 246 no lugar de 2; 38% no lugar de 50%.
- **Condicional**: "se A, então B" liga dois mistérios.
- **Barreira**: provar que um método não pode funcionar.
- **Contraexemplo** a uma versão mais forte.
- **Dados**: verificar mais casos, publicar a tabela e o código.
- **Exposição**: explicar melhor uma prova difícil. Com provas geradas por máquina, isso ficou mais valioso.

### Um método em seis passos

1. **Enuncie com exatidão** e escreva a negação.
2. **Calcule casos pequenos à mão**, antes de programar.
3. **Varie o problema**: mude uma constante, uma dimensão, uma hipótese. Quando muda a resposta?
4. **Procure o caso vizinho já resolvido** e descubra onde a prova quebra no seu.
5. **Tente refutar** com a mesma energia com que tenta provar.
6. **Escreva o que falhou**, com o motivo.

Alterne dias de prova e dias de contraexemplo. Quem só tenta provar deixa de ver que a afirmação é falsa. Vários resultados de 2026 foram **refutações** de coisas em que quase todos acreditavam.

### Usar IA sem se enganar

Modelos ajudam a buscar literatura, sugerir lemas, programar buscas e formalizar. Também produzem textos convincentes e errados. Regras práticas:

- Peça sempre um **teste** que possa falhar: um caso numérico, um contraexemplo pequeno.
- Confira se o resultado já existe. Parte das "soluções novas" recentes já estava publicada.
- Se possível, formalize ao menos o lema central, e leia você o enunciado formal.
- Declare o que foi feito pela máquina. Só assine o que consegue defender.

### Como reconhecer uma prova falsa

| Sinal | Por que preocupa |
|---|---|
| Resolve um problema famoso só com ferramentas elementares | Muita gente já tentou |
| O argumento também provaria algo falso | Não usa a hipótese que importa |
| O passo decisivo diz "claramente" | É ali que costuma estar o buraco |
| Não menciona as barreiras conhecidas | Quem escreveu talvez não as conheça |

Aplique primeiro à **sua** prova. Depois mostre-a a alguém, pedindo o erro e não a opinião.

### Um projeto de quatro semanas

1. Escolha uma família parecida com Collatz: `an + b` para ímpares, com a e b pequenos.
2. Para cada par, ache todos os ciclos com início até um milhão e as trajetórias que passam de um limite fixo.
3. Compare com a heurística: o fator típico é `a/4`. Com a = 5, ela prevê crescimento.
4. Formule **uma** conjectura sua, tente derrubá-la com mais dados e escreva duas páginas.

A chance de resolver Collatz é praticamente nula. A de aprender como se faz matemática é alta.

### Pratique

Depois de três semanas, você tem uma prova de duas páginas de que há infinitos primos gêmeos. O que fazer antes de contar a alguém?

<details><summary>Resposta comentada</summary>

1. **Teste a prova em um caso falso.** Troque "diferença 2" por "p, p + 2, p + 4 todos primos". Se o texto ainda funciona, está errado, porque esse trio só ocorre uma vez.
2. **Procure a barreira da paridade.** Se você só usou crivo, há um erro; ache-o.
3. **Escreva cada passo com quantificadores.** O erro mais comum é tratar "em média" como "sempre", ou trocar a ordem de dois limites.
4. **Deixe dormir alguns dias** e releia tentando quebrá-la.
5. Só então peça a alguém que conheça a área para olhar **um** passo específico, o mais frágil.

Quase certamente aparece um erro. Isso não é fracasso: anote a ideia, diga até onde ela vai e pergunte que resultado mais fraco ela prova de verdade. Muitos teoremas nasceram assim.

</details>

### Cartões

**P:** Que teste aplicar primeiro a uma prova de um problema famoso?
**R:** Ver se o mesmo argumento provaria uma afirmação sabidamente falsa.

**P:** Por que alternar tentativas de provar e de refutar?
**R:** Porque a conjectura pode ser falsa, e quem só tenta provar deixa de ver o contraexemplo.

**P:** Cite três formas de progresso parcial em um problema aberto.
**R:** Provar um caso particular, provar uma versão mais fraca e mostrar que um método não pode funcionar.
