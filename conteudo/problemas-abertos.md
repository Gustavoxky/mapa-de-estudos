# Problemas matemáticos em aberto

## O que significa estar em aberto

Um problema está em aberto quando ninguém tem uma prova nem uma refutação **aceita**. Essa última palavra pesa, e em 2026 ela passou a pesar mais.

**As situações descritas nesta trilha foram conferidas em 31 de dezembro de 2026.** Esta é a parte do app que envelhece mais depressa: confira antes de citar.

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
| Conjectura abc | Prova da OpenAI, de dezembro de 2026, com limite explícito. O código em Lean passou na conferência de Andrew Sutherland, do MIT. Falta a revisão por pares |
| Birch e Swinnerton-Dyer | Forma fraca em 19 de dezembro de 2026 e fórmula completa em 27, da OpenAI. O código das duas passou na conferência do MIT. Falta a revisão por pares. Tem aula própria |
| Navier e Stokes | Dois anúncios de singularidade: um com força externa, em Lean, e outro sem, com um certificado numérico ainda não publicado. Tem aula própria |
| Multiplicação de matrizes | Expoente no máximo 9/4: refeito em exposições independentes. Exatamente 9/4: sem confirmação externa. Tem aula própria |
| Jogos únicos | Prova da OpenAI, publicada em outubro de 2026, com Lean. Em novembro, Dana Moshkovitz, especialista da área, escreveu uma exposição que a trata como provada |
| Hipótese do Tempo Exponencial | Anunciada como **falsa** em outubro de 2026. Um grupo de especialistas ficou de examinar a prova; não encontrei a conclusão |

Dos sete Problemas do Milênio, só a conjectura de Poincaré foi oficialmente premiada. As regras do Instituto Clay pedem publicação, dois anos e aceitação geral. No fim de dezembro, o site dele marcava como "ativos" os problemas de Riemann, de Navier e Stokes e de Birch e Swinnerton-Dyer, e como "não resolvidos" os de Hodge, de Yang-Mills e P contra NP.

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

Em novembro de 2026, foram publicados manuscritos feitos com IA que afirmam provar `VP ≠ VNP`, a versão **algébrica** proposta por Valiant. Se confirmados, são um avanço grande, mas não resolvem P contra NP. A aula 14 abre as três barreiras com código.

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

Quantas cores são necessárias para que nenhum par de pontos a distância 1 tenha a mesma cor? Sabe-se desde os anos 1950 que bastam 7 e que 3 não chegam. Em 2018, Aubrey de Grey, que não é da área, mostrou que 4 também não: a resposta é **5, 6 ou 7**. Em outubro de 2026, a OpenAI publicou um manuscrito, com Lean, afirmando que 5 não bastam, o que deixaria só 6 ou 7. Não encontrei revisão por pares.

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

A conjectura de Schanuel resolveria isso e muito mais. A OpenAI anunciou uma prova em 12 de dezembro de 2026, com Lean, e o código passou em uma conferência independente. Não encontrei revisão humana concluída. Se estiver certa, `π + e` é transcendente.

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

Não encontrei prova anunciada do caso geral até dezembro de 2026. Há um caso particular anunciado pela OpenAI, com Lean: as variedades abelianas com multiplicação complexa. Outros três manuscritos dela sobre Hodge foram **retirados** por um erro de sinal, história que a última aula conta.

### Yang-Mills: a massa que vem do nada

As teorias de Yang-Mills descrevem a força que prende os quarks. Concordam com os experimentos com grande precisão. Mas a teoria quântica correspondente em quatro dimensões não tinha uma **construção matemática** completa. O problema pede duas coisas:

1. **Existência**: construir a teoria com rigor, para qualquer grupo de simetria compacto e simples.
2. **Lacuna de massa**: provar que a menor energia acima do vácuo é um número `Δ > 0`.

A segunda parte intriga: nas equações clássicas, as ondas do campo não têm massa, como a luz. Na teoria quântica, toda partícula observável tem. A massa surge da interação do campo consigo mesmo. Simulações em computador mostram a lacuna; ninguém a provou.

Em outubro de 2026, a OpenAI anunciou uma prova da **existência**, e convidou o físico David Gross para liderar a equipe que a examinou. Em novembro, a equipe confirmou o resultado e a prova em Lean, e disse que ainda não a compreende por inteiro. Matemáticos criticaram o exame ter sido feito a portas fechadas. A **lacuna de massa** continua em aberto, e o Instituto Clay lista o problema como não resolvido.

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

## Navier e Stokes: por que dois anúncios não dizem a mesma coisa

Em setembro de 2026, a OpenAI anunciou que as equações de Navier e Stokes podem explodir. Em novembro, Levent Alpöge e Tristan Buckmaster anunciaram o mesmo verbo com outra frase em volta. Quem lê só a manchete conclui que o segundo repetiu o primeiro. Não repetiu, e a diferença está em uma letra: `f`.

### O que o problema pede

As equações descrevem um fluido incompressível com viscosidade ν:

```
∂u/∂t + (u · ∇)u = −∇p + ν Δu + f        div u = 0
```

`u` é a velocidade, `p` a pressão e `f` uma força externa. O enunciado do Instituto Clay, escrito por Charles Fefferman, oferece quatro caminhos. Dois pedem uma prova de que a solução continua suave para sempre, com `f = 0`. Os outros dois pedem um exemplo de colapso, e neles **a força pode ser escolhida**, desde que seja suave.

Há uma assimetria aí. Quem prova regularidade não usa força. Quem prova explosão pode usar.

### Fabricar a força

Com liberdade para escolher `f`, dá para inverter o problema: desenhe a velocidade que quiser e chame de força o que sobrar na equação.

```
f = ∂u/∂t + (u · ∇)u + ∇p − ν Δu
```

A conta sempre fecha. O difícil é outra coisa: se `u` explode em t = 1, os termos à direita também explodem, e a força deixa de ser suave. A construção da OpenAI arranja **cancelamentos** entre termos infinitos para que a sobra continue suave até o instante final e além dele. Isso não é trivial, e o enunciado formal admite a solução. Muitos especialistas, porém, consideram que ela explora uma brecha do texto: a pergunta física era se o fluido, **sozinho**, forma uma singularidade.

### Por que a energia não impede

A energia cinética total não cresce sozinha. Parece que isso proíbe velocidade infinita, mas não proíbe. Suponha um redemoinho de tamanho ℓ com velocidade 1 dividido por ℓ, a escala natural da equação, que dura um tempo ℓ²:

| Tamanho ℓ | Velocidade | Energia, cerca de velocidade² × ℓ³ | Dissipação total na fase |
|---|---|---|---|
| 1 | 1 | 1 | 1 |
| um milésimo | mil | um milésimo | um milésimo |
| um milionésimo | um milhão | um milionésimo | um milionésimo |

A velocidade vai ao infinito e a energia **vai a zero**. As quantidades que sabemos controlar ficam mais fracas justamente nas escalas pequenas. Por isso se diz que o problema é *supercrítico* em três dimensões, e por isso décadas de estimativas de energia não o resolveram.

### Experimente

Em uma dimensão, a equação de Burgers mostra a disputa entre o termo que concentra e a viscosidade que espalha. Sem viscosidade, a inclinação máxima é `1/(1 − t)`: explode em t = 1.

```python
import numpy as np

def inclinacao(nu, instantes, N=1024, dt=2e-4):
    x = 2 * np.pi * np.arange(N) / N
    k = np.fft.rfftfreq(N, 1 / N)
    U, amortece = np.fft.rfft(np.sin(x)), np.exp(-nu * k * k * dt)
    termo = lambda V: -0.5j * k * np.fft.rfft(np.fft.irfft(V, N) ** 2) * (k < N / 3)
    saida = []
    for i in range(1, round(max(instantes) / dt) + 1):
        a = termo(U)
        b = termo((U + dt * a) * amortece)
        U = U * amortece + dt / 2 * (a * amortece + b)
        if any(i == round(t / dt) for t in instantes):
            saida.append(round(float(np.abs(np.fft.irfft(1j * k * U, N)).max()), 1))
    return saida

print("instantes    0.5  0.9  1.0  1.5")
for nu in (0.1, 0.05, 0.02):
    print("viscosidade", nu, inclinacao(nu, (0.5, 0.9, 1.0, 1.5)))
```

```
instantes    0.5  0.9  1.0  1.5
viscosidade 0.1 [1.7, 2.6, 2.9, 3.7]
viscosidade 0.05 [1.8, 3.7, 4.4, 8.0]
viscosidade 0.02 [1.9, 5.2, 7.5, 22.7]
```

Com qualquer viscosidade positiva, a inclinação passa de t = 1 sem explodir. Em uma dimensão a viscosidade sempre vence, e isso está provado. Repare no aviso: com viscosidade 0,02, a curva cresce muito. Um computador que só visse números grandes não saberia dizer se são grandes ou infinitos.

### O segundo anúncio

O artigo de Alpöge e Buckmaster trata do caso **sem força**. A rota é outra: achar um perfil que se repita em escalas cada vez menores, a menos de uma rotação, e mostrar que ele produz o colapso.

```mermaid
%% No segundo anúncio, só a implicação está em Lean. O perfil depende de um cálculo que não foi publicado.
flowchart TD
  C[Certificado numérico] --> V[Conferência com intervalos]
  V --> P[Existe um perfil que se repete]
  P --> T[Colapso sem força externa]
  L[Prova em Lean, 600 mil linhas] --> T
```

O próprio repositório é claro sobre os limites. O teorema em Lean tem a **existência do perfil como hipótese**. O certificado que a estabelece não está lá, e a verificação dele, por aritmética intervalar, também não. O texto acrescenta que o pacote não foi recompilado depois da última correção. Em 31 de dezembro de 2026, o repositório continuava como em 20 de novembro.

### Lado a lado

| | OpenAI, setembro | Alpöge e Buckmaster, novembro |
|---|---|---|
| Força externa | Suave e construída | Nenhuma |
| Lean | Cerca de 230 mil linhas | Cerca de 600 mil linhas, **condicionais** ao perfil |
| O que falta ver | A leitura completa por especialistas | O certificado e o programa que o confere |
| Exposição por terceiros | Sim: um grupo da Universidade Fudan publicou prova simplificada | Não encontrei |
| Crítica principal | Usa uma brecha do enunciado | Não pode ser reproduzido por quem está de fora |

Um artigo de dezembro sobre a física das duas construções diz que ambas ainda aguardam validação independente. O Instituto Clay passou a marcar o problema como "ativo". Não há prêmio nem solução oficial.

**Uma ressalva de interesse:** Alpöge trabalha na Anthropic, que faz o Claude, e este app foi escrito com ajuda do Claude. Confira as fontes por conta própria.

### Pratique

Um colega diz: "O segundo anúncio tem 600 mil linhas de Lean sem buracos, então está mais verificado que o primeiro, que tem 230 mil". O que há de errado?

<details><summary>Resposta comentada</summary>

O número de linhas mede tamanho, não alcance. A pergunta é **qual frase** o Lean aceitou. No primeiro caso, a frase é "existe uma força suave com colapso". No segundo, é "**se** existe um perfil com tais propriedades, então há colapso". Uma implicação verificada com rigor total continua sendo uma implicação. O elo que falta, o cálculo que garante o perfil, está fora do Lean e fora do repositório.

Isso também não quer dizer que o segundo esteja errado. Provas assistidas por cálculo são legítimas quando o certificado é público. O correto é dizer: "a parte formal está publicada; a parte numérica ainda não pode ser conferida por terceiros".

</details>

### Cartões

**P:** Qual a diferença entre os dois anúncios de 2026 sobre Navier e Stokes?
**R:** O da OpenAI usa uma força externa suave construída; o de Alpöge e Buckmaster afirma colapso sem força.

**P:** Por que a energia limitada não impede velocidade infinita em três dimensões?
**R:** Porque um redemoinho de tamanho ℓ e velocidade 1 dividido por ℓ tem energia proporcional a ℓ, que tende a zero.

**P:** O que o Lean do segundo anúncio deixa como hipótese?
**R:** A existência do perfil que se repete em escalas menores, que depende de um certificado numérico não publicado.

## Birch e Swinnerton-Dyer: contar pontos para achar soluções

Que inteiros são a área de um triângulo retângulo com lados racionais? O 6 é, pelo triângulo 3, 4, 5. O 5 também, com lados 3/2, 20/3 e 41/6. O 1, o 2 e o 3 não são. A pergunta tem mais de mil anos, e a resposta completa passa por um Problema do Milênio.

### Do triângulo à curva

Um triângulo racional de área n corresponde a um ponto racional, com y diferente de 0, na curva

```
y² = x³ − n² x
```

As fórmulas de volta são curtas:

```
a = (x² − n²) / y      b = 2 n x / y      c = (x² + n²) / y
```

Para n = 6, o ponto (12, 36) devolve 3, 4 e 5. Como se podem **somar** pontos de uma curva elíptica, um ponto desses gera infinitos outros: ou não há triângulo nenhum, ou há infinitos.

O número de geradores independentes, sem contar os pontos que voltam ao início, chama-se **posto**. Posto zero: só finitas soluções. Posto positivo: infinitas. Não se conhecia um método com garantia de terminar que calculasse o posto de qualquer curva.

### A ideia: perguntar aos primos

Achar pontos racionais é difícil. Contar pontos **módulo p** é fácil: basta testar. No começo dos anos 1960, Bryan Birch e Peter Swinnerton-Dyer usaram um computador de Cambridge para multiplicar, primo a primo,

```
(pontos módulo p) / p
```

A intuição era: uma curva com muitos pontos racionais deveria ter pontos em excesso módulo cada primo.

```python
from math import isqrt

def pontos(n, p):
    raizes = [0] * p
    for y in range(p):
        raizes[y * y % p] += 1
    return 1 + sum(raizes[(x**3 - n * n * x) % p] for x in range(p))

primos = [p for p in range(3, 4000) if all(p % d for d in range(2, isqrt(p) + 1))]
for n in (1, 2, 3, 5, 6, 7, 34, 41):
    produto, linha = 1, []
    for p in primos:
        if n % p:
            produto *= pontos(n, p) / p
        if p in (97, 997, 3989):
            linha.append(round(produto, 1))
    print(n, linha)
```

```
1 [1.6, 2.2, 2.1]
2 [1.1, 1.4, 1.6]
3 [1.3, 0.7, 1.0]
5 [6.1, 8.4, 9.7]
6 [5.1, 10.8, 9.6]
7 [4.1, 6.7, 5.8]
34 [14.9, 31.3, 55.4]
41 [10.2, 26.8, 30.2]
```

Três grupos aparecem. Os números 1, 2 e 3 têm posto zero. O 5, o 6 e o 7 têm posto 1. O 34 e o 41 têm posto 2. Note também o ruído: o 7 desce no fim. O produto oscila, e ninguém deve ler o posto de uma tabela dessas.

### O enunciado

A função `L(E, s)` reúne as contagens de todos os primos. Em s = 1, ela corresponde, de modo informal, ao inverso daquele produto. Produto que cresce, função que se anula.

- **Forma fraca**: a ordem com que L se anula em s = 1 é igual ao posto.
- **Forma forte**: além disso, o primeiro coeficiente não nulo é dado por uma fórmula exata, com o período, o regulador, os pontos de torção e o tamanho de um grupo chamado Tate–Shafarevich.

Esse último grupo mede o quanto a curva engana: equações auxiliares que têm solução módulo qualquer número, e nos reais, mas não nos racionais. Nem se sabia, em geral, se ele é finito.

Até 2026, estava provado o caso em que a ordem é 0 ou 1, por Gross, Zagier e Kolyvagin.

### Um teste que dependia da conjectura

Em 1983, Jerrold Tunnell mostrou que, para n ímpar sem fatores quadrados, basta contar soluções inteiras de duas equações:

```
A:  x² + 2y² + 8z²  = n
B:  x² + 2y² + 32z² = n
```

Se n é área de triângulo racional, então `A = 2 × B`. **Isso é um teorema**. A volta, "se `A = 2 × B`, então n serve", usa a forma fraca da conjectura.

| n | A | B | A = 2B? | Conclusão |
|---|---|---|---|---|
| 3 | 4 | 4 | não | Não é área, sem depender de nada |
| 5 | 0 | 0 | sim | É área: há um triângulo conhecido |
| 41 | 32 | 16 | sim | É área: há um triângulo conhecido |

Esse é o formato mais útil de um resultado condicional: um lado vale sempre, o outro espera.

### O que aconteceu em dezembro de 2026

- **19 de dezembro**: a OpenAI publica manuscritos com a forma fraca para toda curva elíptica sobre os racionais e a finitude do grupo de Tate–Shafarevich.
- **20 de dezembro**: Andrew Sutherland, do MIT, registra 48 de 48 checagens aprovadas da prova em Lean.
- **27 de dezembro**: saem mais oito manuscritos, com a **fórmula completa** para variedades abelianas sobre corpos de números.
- **29 de dezembro**: a página de Sutherland registra 88 de 88 checagens. Em 9 dos 11 enunciados, foi preciso aplicar duas correções enviadas pelos autores; na versão publicada, a conferência não terminou por falta de memória.

A mesma página avisa que conferiu as provas contra os enunciados da OpenAI, e que **saber se esses enunciados dizem o que os artigos afirmam é outra questão**. Não encontrei revisão por pares. O Instituto Clay marca o problema como "ativo".

### Pratique

Você calcula A e B para um n ímpar e sem fatores quadrados e obtém `A = 2 × B`. Procura um triângulo com frações pequenas por uma semana e não acha nada. Isso é evidência contra a conjectura?

<details><summary>Resposta comentada</summary>

Quase nada. A conjectura diz que o triângulo **existe**, e não que seja pequeno. Para n = 157, o triângulo mais simples conhecido tem frações com dezenas de algarismos em cima e embaixo. Uma busca por frações pequenas falharia, e o triângulo está lá.

A falha de uma busca só pesa quando existe um **limite** dizendo até onde procurar. Na forma forte, a fórmula relaciona o tamanho do gerador, pelo regulador, com valores calculáveis, desde que se controle o grupo de Tate–Shafarevich. É aí que ela vira ferramenta: diz o tamanho aproximado do que se procura.

</details>

### Cartões

**P:** O que diz a forma fraca da conjectura de Birch e Swinnerton-Dyer?
**R:** Que o posto da curva elíptica é igual à ordem com que a função L se anula em s = 1.

**P:** O que a forma forte acrescenta?
**R:** Uma fórmula exata para o primeiro coeficiente não nulo da função L em s = 1.

**P:** No teste de Tunnell, que lado não depende da conjectura?
**R:** O "não": se A é diferente de 2B, n não é área de triângulo retângulo racional.

## Multiplicar matrizes: o que o expoente mede

De 1990 a agosto de 2026, o recorde do expoente da multiplicação de matrizes caiu cerca de 0,004. Em outubro de 2026, caiu 0,12 de uma vez, para 9/4. Nenhuma biblioteca de álgebra linear ficou mais rápida. As duas frases são verdadeiras, e entender por quê evita decisões ruins com qualquer resultado assintótico.

### O que é ω

O método da escola multiplica duas matrizes n × n com cerca de `2n³` operações. O expoente **ω** é o menor número tal que, para qualquer folga ε positiva, exista um algoritmo com no máximo `C × n^(ω + ε)` operações. Todo o drama está em **C**, que a definição não limita.

Obviamente ω é pelo menos 2, porque a resposta tem n² entradas. A maioria apostava em ω = 2.

### Tudo começa com o 7

Em 1969, Volker Strassen multiplicou matrizes 2 × 2 com **7** multiplicações no lugar de 8. Como a receita não supõe que as entradas comutem, ela vale para blocos, e pode ser aplicada dentro de si mesma. O custo passa a crescer com expoente 2,807, o logaritmo de 7 na base 2.

Em geral, uma receita com r multiplicações para o caso n × n dá expoente `log r / log n`:

| Tamanho | Multiplicações | Expoente |
|---|---|---|
| 2 × 2 | 7, de Strassen | 2,807 |
| 3 × 3 | 23, de Laderman | 2,854 |
| 4 × 4 | 48, nos complexos, achado com IA em 2025 | 2,793 |

Para chegar a 9/4 direto no caso 2 × 2, seriam precisas menos de 5 multiplicações, e já se provou que 7 é o mínimo. No caso 4 × 4, seriam 22. O expoente 9/4 **não vem de uma receita pequena**. Ele aparece no limite, com objetos enormes.

### Conte antes de acreditar

```python
def escola(n):
    return 2 * n**3 - n**2

def strassen(n, corte):
    if n <= corte:
        return escola(n)
    return 7 * strassen(n // 2, corte) + 18 * (n // 2) ** 2

for n in (64, 512, 1024, 4096, 65536):
    puro = strassen(n, 1) / escola(n)
    misto = strassen(n, 8) / escola(n)
    print(n, round(puro, 2), round(misto, 2))
```

```
64 1.54 0.84
512 1.05 0.58
1024 0.92 0.51
4096 0.7 0.39
65536 0.41 0.23
```

Aplicado até o fim, Strassen só ganha em número de operações perto de n = 1.000. Parando em blocos de 8 e usando o método comum ali, ganha bem antes. Mesmo essa conta é otimista: ela ignora o movimento de memória, que domina em máquinas reais. Na prática, o corte costuma ficar em centenas ou milhares, e só algumas bibliotecas oferecem Strassen.

### E os recordes mais novos?

Suponha um algoritmo com `C × n^2,25` operações. Ele vence o método comum quando n passa de `(C/2)^(4/3)`:

| Se C fosse | Vence a partir de n perto de |
|---|---|
| 10 | 9 |
| mil | 4 mil |
| um milhão | 40 milhões |

Uma matriz quadrada de lado 40 milhões ocupa uns 13 mil terabytes. Não encontrei uma estimativa publicada do C do novo método, e por isso a tabela é só uma **régua**. Foi esse o destino dos recordes desde 1990: são chamados de *algoritmos galácticos*, porque só compensam em tamanhos que ninguém usa.

### O que se anunciou em 2026

| Afirmação | Situação em 31 de dezembro |
|---|---|
| ω é no máximo 9/4 | Manuscrito da OpenAI, com Lean. Pelo menos três exposições independentes refizeram o argumento, e uma o estende a qualquer corpo |
| ω é **exatamente** 9/4 | Segundo manuscrito, de 24 de novembro, com Lean para circuitos sem divisão. Não encontrei confirmação externa |

A segunda é a mais surpreendente: contraria a aposta de décadas em ω = 2. E é de outra natureza. A primeira exibe um método. A segunda afirma que **nenhum** método, conhecido ou não, passa dali. Limites inferiores desse tipo são raros em toda a computação.

As exposições também trazem uma informação sóbria: um grupo de Amsterdã provou que os ingredientes daquela demonstração, combinados de qualquer jeito, não dão menos que 9/4. É uma barreira para o **método**, e não um limite para o problema.

### Quando o teórico importa

- **Reduções**: inverter matriz, calcular determinante e resolver sistemas têm o mesmo expoente. Um avanço vale para todos ao mesmo tempo.
- **Mapa do possível**: um limite inferior diz onde parar de procurar.
- **Ideias**: técnicas criadas para o limite às vezes rendem receitas pequenas e úteis.

Para acelerar código hoje, o que conta é cache, vetorização, precisão menor, esparsidade e hardware.

### Pratique

Um fornecedor afirma que sua biblioteca é "baseada no avanço de 2026, com complexidade n elevado a 2,25", e mostra ganho de 3 vezes em matrizes de lado 2.000. O que perguntar?

<details><summary>Resposta comentada</summary>

1. **Contra o quê?** Um ganho de 3 vezes sobre um laço triplo ingênuo é fácil: uma biblioteca comum bem ajustada ganha muito mais que isso.
2. **Como o tempo cresce?** Peça medidas em 1.000, 2.000, 4.000 e 8.000. Se o expoente fosse 2,25, dobrar o lado multiplicaria o tempo por 4,8. Se cada dobra multiplica por perto de 8, o método é cúbico com constante boa.
3. **Qual a precisão?** Métodos rápidos somam e subtraem blocos, e o erro numérico cresce mais que no método comum.
4. **Qual o algoritmo exato?** O resultado de 2026 é uma prova de existência no limite. Uma implementação útil em lado 2.000 usaria outra coisa.

A hipótese mais provável é boa engenharia com rótulo errado. A engenharia pode valer a compra; o rótulo, não.

</details>

### Cartões

**P:** O que o expoente ω esconde?
**R:** A constante, que pode ser tão grande que o método só compense em matrizes fora de qualquer uso.

**P:** Por que uma receita com 7 multiplicações para 2 × 2 dá expoente 2,807?
**R:** Porque ela se aplica a blocos, recursivamente, e log de 7 na base 2 é cerca de 2,807.

**P:** Qual a diferença entre provar ω no máximo 9/4 e exatamente 9/4?
**R:** A primeira exibe um método; a segunda afirma que nenhum método pode ser melhor.

## As barreiras de P contra NP, por dentro

A aula sobre P contra NP listou três barreiras. Aqui elas são construídas, com código. Vale o esforço: uma barreira é um teorema sobre **provas**, e serve de filtro imediato para qualquer anúncio.

### Relativização: o mundo com oráculo

Um *oráculo* é uma caixa que responde de graça a perguntas de um tipo fixo. Um argumento **relativiza** quando continua valendo se todas as máquinas envolvidas ganham a mesma caixa. Simular uma máquina passo a passo relativiza: a simulação só repassa as perguntas.

Em 1975, Baker, Gill e Solovay mostraram dois mundos:

- Com um oráculo que resolve um problema completo de espaço polinomial, **P = NP**.
- Com outro oráculo, montado para isso, **P ≠ NP**.

Logo, nenhum argumento que relativize decide a questão, porque teria de dar a mesma resposta nos dois mundos.

O segundo mundo se constrói com um adversário. O problema é: "existe alguma palavra de n bits no oráculo?". Com um palpite certo, uma pergunta basta, e isso o põe em NP. Um algoritmo determinístico precisa procurar.

```python
import random

def adversario(algoritmo, n):
    vistas = set()
    def vazio(palavra):
        vistas.add(palavra)
        return False
    if algoritmo(vazio, n):
        return "erra: disse sim com o oráculo vazio"
    livres = [p for p in range(2**n) if p not in vistas]
    if not livres:
        return f"não foi enganado, mas fez {len(vistas)} perguntas"
    escondida = livres[0]
    resposta = algoritmo(lambda palavra: palavra == escondida, n)
    return f"{len(vistas)} perguntas; com só a palavra {escondida}, responde {resposta}"

def primeiras(oraculo, n):
    return any(oraculo(p) for p in range(n**2))

def sorteadas(oraculo, n):
    g = random.Random(1)
    return any(oraculo(g.randrange(2**n)) for _ in range(n**3))

def todas(oraculo, n):
    return any(oraculo(p) for p in range(2**n))

for a in (primeiras, sorteadas, todas):
    print(a.__name__, "→", adversario(a, 12))
```

```
primeiras → 144 perguntas; com só a palavra 144, responde False
sorteadas → 1418 perguntas; com só a palavra 0, responde False
todas → não foi enganado, mas fez 4096 perguntas
```

O adversário responde "não" a tudo e depois esconde a palavra onde ninguém olhou. O algoritmo recebe as mesmas respostas, logo dá a mesma saída, agora errada. Fazendo isso contra **cada** algoritmo polinomial, um tamanho por vez, obtém-se um único oráculo que derrota todos.

### Provas naturais: a dificuldade se defende

Outra estratégia é achar uma **propriedade** que funções difíceis têm e funções fáceis não. Em 1994, Razborov e Rudich notaram que quase todas as provas conhecidas para circuitos usavam propriedades com duas características:

- **Construtiva**: dá para testá-la depressa, olhando a tabela da função.
- **Ampla**: uma boa parte das funções sorteadas a tem.

Uma propriedade assim é um **detector de acaso**. Funções sorteadas passam, funções fáceis não. Veja um caso em miniatura, com o grau do polinômio módulo 2 que representa a função:

```python
import random

def grau(tabela, n):
    t = tabela[:]
    for i in range(n):
        for m in range(2**n):
            if m >> i & 1:
                t[m] ^= t[m ^ (1 << i)]
    return max((bin(m).count("1") for m in range(2**n) if t[m]), default=0)

n, g = 10, random.Random(7)

def sorteada():
    return [g.getrandbits(1) for _ in range(2**n)]

def quadratica():
    pares = [(i, j) for i in range(n) for j in range(i, n) if g.random() < 0.5]
    return [sum((m >> i & 1) & (m >> j & 1) for i, j in pares) & 1 for m in range(2**n)]

for nome, fabrica in (("sorteadas", sorteada), ("quadráticas", quadratica)):
    tabelas = [fabrica() for _ in range(100)]
    uns = sum(map(sum, tabelas)) / 100 / 2**n
    altas = sum(grau(t, n) >= n - 1 for t in tabelas)
    print(nome, "| fração de uns:", round(uns, 2), "| grau alto:", altas, "de 100")
```

```
sorteadas | fração de uns: 0.5 | grau alto: 100 de 100
quadráticas | fração de uns: 0.5 | grau alto: 0 de 100
```

As duas famílias têm metade de uns, e a olho parecem iguais. O grau as separa sem erro. Portanto, "ter grau alto" prova que certas funções não são quadráticas e, **pelo mesmo motivo**, quebra qualquer gerador pseudoaleatório feito de quadráticas.

Aumente a escala. Uma propriedade construtiva e ampla contra **todos** os circuitos polinomiais quebraria todos os geradores de funções pseudoaleatórias. Se a criptografia usual existe, essa propriedade não existe. Quem tenta provar dificuldade por esse caminho esbarra na própria dificuldade.

### Algebrização: tapar o buraco

Em torno de 1990, resultados como `IP = PSPACE` escaparam da relativização. O truque foi trocar fórmulas por polinômios sobre um corpo finito, algo que um oráculo comum não acompanha. Em 2008, Aaronson e Wigderson deram ao oráculo uma versão polinomial dele próprio e mostraram que essas técnicas passam a valer também ali, e que, mesmo assim, não decidem P contra NP.

### O que sobra

| Barreira | O que ela exclui | Como já se escapou, em problemas menores |
|---|---|---|
| Relativização | Só simular e diagonalizar | Olhar para dentro do cálculo, com polinômios |
| Provas naturais | Propriedade fácil de testar e comum | Usar algo raro ou ligado a uma função específica |
| Algebrização | Polinômios somados à simulação | Combinar com análise fina de circuitos |

Em 2011, Ryan Williams separou NEXP de uma classe de circuitos chamada ACC, contornando as três. A ideia dele ainda guia a área: um algoritmo de satisfatibilidade **um pouco** melhor que a força bruta produz um limite inferior.

### O que 2026 mudou, e o que não mudou

- **VP ≠ VNP**: anunciado em 23 de novembro pela OpenAI e pela Anthropic, ambos com Lean. Trata de fórmulas algébricas. Separar as versões não uniformes de P e NP implicaria, sob hipóteses conhecidas, a separação algébrica. **A volta não vale**: é um passo necessário, e não suficiente.
- **Hipótese do Tempo Exponencial**: em 26 de outubro, a OpenAI anunciou que ela é **falsa**: 3-SAT teria algoritmo com tempo `2^(o(n))`. Um grupo com Russell Impagliazzo, Ramamohan Paturi e Ryan Williams ficou de examinar a prova. Não encontrei conclusão publicada. Um artigo de dezembro sobre as consequências ainda escreve "se esses limites valerem".

O segundo não contradiz P ≠ NP: entre polinomial e exponencial há muito espaço, e `2^(√n)` está no meio. Mas afeta quem trabalha com algoritmos: muitos resultados do tipo "não dá para fazer melhor" **supunham** essa hipótese.

### Pratique

Um manuscrito prova P ≠ NP assim: "Definimos a entropia de uma função booleana, calculável em tempo polinomial no tamanho da tabela. Funções em P têm entropia baixa. Quase toda função tem entropia alta, e SAT também". Onde você procura o erro?

<details><summary>Resposta comentada</summary>

A propriedade "entropia alta" é **construtiva**, porque se calcula depressa a partir da tabela, e **ampla**, porque quase toda função a tem. É o formato exato de uma prova natural. Se toda função com circuitos pequenos tivesse entropia baixa, a entropia quebraria toda função pseudoaleatória, e com isso boa parte da criptografia.

Então ou o artigo derrubou a criptografia, ou a frase "funções em P têm entropia baixa" é falsa. Aposte na segunda e teste com uma cifra: a tabela de um bit da saída do AES, com chave fixa e poucos bits de entrada variando, tem circuito pequeno e deve parecer sorteada. Se a entropia dela for alta, acabou.

O ponto prático: você localizou o parágrafo errado sem ler o resto.

</details>

### Cartões

**P:** Por que um argumento que relativiza não decide P contra NP?
**R:** Porque há um oráculo com P = NP e outro com P ≠ NP, e o argumento valeria nos dois.

**P:** Quais as duas características de uma prova natural, além de separar as funções fáceis?
**R:** A propriedade é construtiva, testável depressa pela tabela, e ampla, comum entre funções sorteadas.

**P:** VP ≠ VNP implicaria P ≠ NP?
**R:** Não. É um passo considerado necessário, sob hipóteses conhecidas, e não suficiente.

## Refutar uma conjectura: o que 2026 ensinou

Em julho de 2026, uma conjectura de 1939 caiu por causa de três polinômios que cabem em um cartão. Em maio, outra, de 1946, tinha caído sem que ninguém pudesse desenhar o exemplo. As duas foram **refutadas**, e quase tudo o mais é diferente.

### Quatro maneiras de cair

| Tipo | Exemplo | O que convence |
|---|---|---|
| Exemplo pequeno | Euler, 1769, sobre somas de potências: `27⁵ + 84⁵ + 110⁵ + 133⁵ = 144⁵`, achado em 1966 | Uma conta |
| Exemplo gigante | Pólya, 1919: falha em 906.150.257 | Um programa e uma conferência dele |
| Existência sem exemplo | Mertens: refutada em 1985, sem nenhum n conhecido onde falhe | Uma prova |
| Família no limite | Distâncias unitárias, de Erdős | Uma prova sobre infinitos casos |

Quanto mais se desce, mais se troca conferência por confiança em um argumento.

### A conjectura jacobiana

Tome um mapa polinomial F, de três variáveis em três. O *jacobiano* é o determinante das derivadas. Se ele nunca se anula, F é invertível perto de cada ponto. Keller perguntou: se o jacobiano é uma **constante** diferente de zero, F é invertível no todo?

O contraexemplo foi publicado por Levent Alpöge, que creditou o modelo Claude Fable 5. O programa abaixo o confere com aritmética exata, sem arredondar nada:

```python
from fractions import Fraction as Q

def soma(p, q, c=1):
    r = dict(p)
    for m, v in q.items():
        r[m] = r.get(m, 0) + c * v
    return {m: v for m, v in r.items() if v}

def vezes(*fatores):
    r = {(0, 0, 0): 1}
    for f in fatores:
        novo = {}
        for a, u in r.items():
            for b, v in f.items():
                m = tuple(i + j for i, j in zip(a, b))
                novo[m] = novo.get(m, 0) + u * v
        r = novo
    return r

def deriva(p, i):
    return {tuple(e - (j == i) for j, e in enumerate(m)): v * m[i]
            for m, v in p.items() if m[i]}

def valor(p, ponto):
    return sum(v * ponto[0]**a * ponto[1]**b * ponto[2]**c for (a, b, c), v in p.items())

num = lambda c: {(0, 0, 0): c}
x, y, z = {(1, 0, 0): 1}, {(0, 1, 0): 1}, {(0, 0, 1): 1}
u = soma(num(1), vezes(x, y))
w = soma(num(4), vezes(x, y), 3)

F = [
    soma(vezes(u, u, u, z), vezes(y, y, u, w)),
    soma(soma(y, vezes(num(3), x, u, u, z)), vezes(num(3), x, y, y, w)),
    soma(soma(vezes(num(2), x), vezes(x, x, y), -3), vezes(x, x, x, z), -1),
]
J = [[deriva(f, i) for i in range(3)] for f in F]
det = {}
for a, b, c, s in ((0,1,2,1), (1,2,0,1), (2,0,1,1), (0,2,1,-1), (1,0,2,-1), (2,1,0,-1)):
    det = soma(det, vezes(J[0][a], J[1][b], J[2][c]), s)

print("jacobiano:", det)
for ponto in ((0, 0, Q(-1, 4)), (1, Q(-3, 2), Q(13, 2)), (-1, Q(3, 2), Q(13, 2))):
    print(*ponto, "→", *[valor(f, ponto) for f in F])
```

```
jacobiano: {(0, 0, 0): -2}
0 0 -1/4 → -1/4 0 0
1 -3/2 13/2 → -1/4 0 0
-1 3/2 13/2 → -1/4 0 0
```

O jacobiano é −2, em todo lugar. E três pontos diferentes têm a mesma imagem. Fim. Você não precisa confiar em quem o achou, nem em mim: o certificado está na tela.

### Por que passou 87 anos escondido

- **Dimensão 2 atraía o esforço.** Lá se sabe que não há contraexemplo de grau pequeno, e lá a pergunta **continua aberta**.
- **A busca era vista como improvável.** A conjectura tinha muitas consequências elegantes, e isso contava como evidência.
- **O espaço é enorme.** Polinômios de grau 7 em três variáveis têm 120 coeficientes cada um. Sortear não adianta: é preciso estrutura.

Depois do anúncio veio a parte humana. Em um dia surgiu uma família infinita. Em quatro, uma explicação geométrica: o mapa varre as retas tangentes de uma curva plana, e por um ponto do plano passam **várias** tangentes. Em setembro, Arno van den Essen, que estuda o problema desde 1985, mostrou como chegar ao exemplo à mão, escolhendo sempre o passo mais simples.

O exemplo já estava certo no primeiro dia. Entendê-lo levou semanas, e foi isso que gerou os outros.

### Quando não há o que mostrar

A conjectura das distâncias unitárias dizia que, entre n pontos do plano, o número de pares a distância 1 cresce só um pouco mais que n. Em maio de 2026, um modelo da OpenAI mostrou que há configurações com pelo menos `n^(1 + δ)` pares, para infinitos valores de n. Will Sawin calculou que δ = 0,014 serve.

Ninguém confere isso contando pontos em um desenho. Matemáticos de fora leram a prova e a reescreveram. E a pergunta não fechou: o maior crescimento possível está entre 1,014 e o limite 4/3, de 1984.

### Siga as consequências

Uma refutação se propaga ao contrário. Se "A implica B" está provado e B é falsa, **A também é falsa**. Sabia-se que a conjectura de Dixmier, sobre álgebras de operadores, implica a jacobiana na mesma dimensão. Com a jacobiana falsa de 3 variáveis em diante, a de Dixmier cai junto, a partir de 3. Todo teorema que começava com "supondo a conjectura jacobiana" ficou sem uso naquelas dimensões.

### Pratique

Alguém publica um "contraexemplo" para a conjectura jacobiana em **duas** variáveis: dois polinômios de grau 12, com jacobiano constante, e dois pontos com a mesma imagem, em números decimais com 15 casas. O que você faz?

<details><summary>Resposta comentada</summary>

1. **Peça coeficientes e pontos exatos.** "Mesma imagem" com 15 casas pode ser só proximidade. Se os pontos não são racionais, peça os polinômios que os definem.
2. **Calcule o jacobiano com aritmética exata.** Um coeficiente de tamanho `10⁻¹⁶` em vez de zero significa que ele não é constante, e o exemplo desaba.
3. **Compare com o que se sabe.** Em duas variáveis, não há contraexemplo de grau até cerca de 100. Um de grau 12 contradiz um teorema publicado. Então há erro no exemplo ou no teorema, e o exemplo é mais barato de conferir.

O passo 3 poderia vir primeiro. Mas os dois primeiros levam minutos, e em julho de 2026 quem dispensou a conta por achar o resultado implausível perdeu a notícia do ano.

</details>

### Cartões

**P:** O que certifica o contraexemplo da conjectura jacobiana em 3 variáveis?
**R:** Duas contas exatas: o jacobiano é a constante −2, e três pontos distintos têm a mesma imagem.

**P:** A conjectura jacobiana está resolvida em 2 variáveis?
**R:** Não. Foi refutada de 3 variáveis em diante e continua aberta em 2.

**P:** Se A implica B, o que a refutação de B diz sobre A?
**R:** Que A também é falsa.

## Caso resolvido: avaliar um anúncio do começo ao fim

Você mantém uma biblioteca de teoria dos números. Na documentação, há a frase: "o cálculo do posto supõe a conjectura de Birch e Swinnerton-Dyer". Em 29 de dezembro de 2026, alguém abre um chamado: "Já foi provada. Tirem o aviso". O que você responde?

O exercício é real, com fatos verificados até 31 de dezembro. O método serve para qualquer anúncio.

### Passo 1: separar as frases

O chamado fala em "a conjectura". Há pelo menos três afirmações:

| Afirmação | Data | O que a biblioteca usa? |
|---|---|---|
| Forma fraca, curvas elípticas sobre os racionais | 19 de dezembro | **Sim** |
| Finitude do grupo de Tate–Shafarevich | 19 de dezembro | Sim, para garantir que o cálculo termina |
| Fórmula completa, variedades abelianas sobre corpos de números | 27 de dezembro | Só em uma função opcional |

Só esse passo já reduz a discussão. O usuário não precisa que tudo esteja certo: precisa da primeira linha.

### Passo 2: três perguntas independentes

Para cada afirmação, responda em separado:

1. **A prova segue das regras?** Pergunta para uma máquina.
2. **O enunciado diz o que se pensa?** Pergunta para gente que conhece a área.
3. **Alguém entende por quê?** Pergunta para a comunidade, e leva tempo.

Um "sim" em uma não vale para as outras.

### Passo 3: ir à fonte da conferência

As notícias da semana se contradiziam. Um texto citava 40 checagens, outros, 48. Um dizia que a fórmula completa não tinha verificação externa, e outro, que tinha. A página do próprio Andrew Sutherland, no MIT, resolve:

- **Forma fraca**: 48 de 48 checagens, repetidas em 24 de dezembro com um protocolo mais rígido.
- **Fórmula completa**: 88 de 88, em 29 de dezembro. Em 9 dos 11 enunciados, com duas correções dos autores aplicadas, porque na versão publicada faltou memória para concluir.
- **Limite declarado**: as checagens não respondem se os enunciados dizem o que os artigos afirmam.

As notícias não mentiam: eram de dias diferentes. **Anote a data junto com o fato.** Sem data, "não há verificação externa" vira erro em 48 horas.

Um detalhe ajuda na segunda pergunta. O enunciado da forma fraca é, palavra por palavra, o de uma biblioteca pública de conjecturas em Lean, mantida por outras pessoas e alterada pela última vez dias antes do anúncio. Isso não substitui a leitura humana, mas reduz a suspeita de que o enunciado tenha sido ajustado à prova.

### Passo 4: procurar o que caiu

A mesma coleção da OpenAI tem um histórico público. Em 7 de outubro, um dia depois do lançamento, três manuscritos sobre a conjectura de Hodge foram **retirados**. Um erro de **sinal** invalidava um cancelamento no primeiro, e os outros dois dependiam da construção dele. No mesmo dia, 14 manuscritos receberam reparos, e cerca de 42% dos resultados principais tinham formalização.

```python
depende = {
    "Weil, dimensão 8": [],
    "Kuga–Satake para K3": ["Weil, dimensão 8"],
    "Hodge, produtos de K3": ["Weil, dimensão 8"],
    "Hodge, multiplicação complexa": [],
}

def caem(retirado):
    fora = {retirado}
    mudou = True
    while mudou:
        mudou = False
        for nome, bases in depende.items():
            if nome not in fora and fora & set(bases):
                fora.add(nome)
                mudou = True
    return sorted(fora)

print(caem("Weil, dimensão 8"))
```

```
['Hodge, produtos de K3', 'Kuga–Satake para K3', 'Weil, dimensão 8']
```

Tire disso duas lições. A primeira é a **taxa de base**: manuscritos dessa origem já caíram. A segunda é que um erro não derruba tudo: outro resultado da mesma área, para variedades com multiplicação complexa, ganhou prova em Lean semanas depois. Avalie cada item, e não a marca.

### Passo 5: escrever o que se sabe

```mermaid
%% Cada resposta vira uma palavra diferente na documentação, e não um sim ou não.
flowchart TD
  A[Anúncio] --> B{Prova conferida por terceiros?}
  B -->|não| C[Escreva: anunciado]
  B -->|sim| D{Enunciado revisto por especialistas?}
  D -->|não| E[Escreva: prova formal conferida]
  D -->|sim| F{Publicado e usado?}
  F -->|não| G[Escreva: em aceitação]
  F -->|sim| H[Remova o aviso]
```

A resposta ao chamado:

> O cálculo do posto usa a forma fraca da conjectura de Birch e Swinnerton-Dyer para curvas elípticas sobre os racionais. Uma prova formal foi publicada em 19 de dezembro de 2026 e conferida de modo independente no MIT. Em 31 de dezembro, ela ainda não havia passado por revisão por pares. Mantemos a dependência declarada e vamos revê-la em 31 de março de 2027, ou antes, se o artigo for aceito ou contestado.

Repare no que a resposta tem: a forma exata, as datas, quem conferiu, o que falta e **quando a decisão será refeita**. E no que não tem: "provado", "não provado" ou uma opinião sobre a empresa.

### Passo 6: decidir conforme o custo do erro

A mesma evidência autoriza decisões diferentes:

| Uso | Basta a prova formal conferida? |
|---|---|
| Escolher por onde procurar um ponto racional | Sim. Se estiver errada, perde-se tempo |
| Publicar uma tabela de postos | Sim, com a dependência escrita |
| Escrever "teorema" em um artigo sem ressalva | Ainda não |
| Tirar de um código a verificação que detecta falha | Não. Ela custa pouco e protege contra outros erros também |

### Pratique

Em fevereiro de 2027, um especialista mostra que uma definição no arquivo em Lean trata errado um caso raro de curva, e que o teorema conferido é um pouco mais fraco que o anunciado. Os 48 testes estavam errados? O que muda na sua documentação?

<details><summary>Resposta comentada</summary>

O caso é hipotético, e os testes continuariam **certos**: eles diziam que a prova segue das regras para aquele enunciado, e isso não mudou. O que falha é a segunda pergunta, a que a página avisava não responder.

Na documentação, restrinja a afirmação: "a prova conferida cobre todas as curvas, exceto o caso tal". Depois, veja se a biblioteca passa por esse caso. Se não passa, nada muda para o usuário. Se passa, volte a marcar o resultado como condicional **só ali**.

Também pergunte se o conserto é local. Muitas vezes a definição se corrige e a prova se adapta em dias. O erro grave seria tratar a notícia como "a prova caiu" e reverter tudo, ou como "detalhe técnico" e não olhar.

</details>

### Cartões

**P:** Quais as três perguntas independentes diante de uma prova formal anunciada?
**R:** Se a prova segue das regras, se o enunciado diz o que se pensa e se alguém entende por quê.

**P:** Por que anotar a data ao lado de cada fato sobre um anúncio?
**R:** Porque a situação muda em dias, e notícias corretas de datas diferentes parecem se contradizer.

**P:** O que derrubou três manuscritos sobre Hodge em outubro de 2026?
**R:** Um erro de sinal em um deles, do qual os outros dois dependiam.
