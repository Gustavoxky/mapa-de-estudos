# Pesquisa matemática com IA

## O que a IA já faz, e com que frequência

Em 2026, sistemas de IA refutaram conjecturas conhecidas e provaram lemas inéditos. Também erraram muito, e os erros quase não viram notícia. Para trabalhar com eles, você precisa dos dois números: acertos e tentativas.

**Os dados desta trilha foram conferidos nas fontes em 29 de dezembro de 2026.** Eles envelhecem em meses. E um aviso: este texto foi escrito com ajuda do Claude, um dos modelos avaliados. Confira nas fontes, citadas pelo nome.

### Três medições com denominador

| Medição | O que foi pedido | Resultado |
|---|---|---|
| First Proof, 3ª rodada, outubro de 2026 | Dez lemas de pesquisa já resolvidos, mas ainda não divulgados | O melhor sistema acertou 9; os outros, 7, 4, 3 e 0. O baseado no Claude foi o que acertou 3 |
| FrontierMath Erdős, setembro de 2026 | 68 problemas de Erdős **em aberto**, com prova em Lean e até 300 dólares por problema | Um modelo resolveu 3%; os outros quatro, 0% |
| Estudo do Google DeepMind sobre 700 problemas de Erdős, fevereiro de 2026 | Resolver o que estava marcado como aberto | 200 respostas avaliadas, 63 corretas, **13** com sentido |

As três não se contradizem. Um lema que um especialista já resolveu em até 12 páginas está ao alcance. Um problema aberto, escolhido por ser interessante e difícil, em geral não está.

### O funil dos 700

```mermaid
%% De 700 problemas a 13 respostas úteis: a maior parte do trabalho humano foi descartar.
flowchart TD
  A[700 problemas marcados como abertos] -->|a própria IA filtra| B[200 respostas avaliadas]
  B -->|137 com erro grave| C[63 corretas]
  C -->|50 respondiam outra pergunta| D[13 com sentido]
  D --> E[9 já estavam na literatura]
  D --> F[4 pareciam novas]
```

O segundo corte é o que surpreende: 50 respostas estavam **certas e eram inúteis**, porque exploravam um enunciado mal escrito. Os autores concluem que aqueles problemas seguiam abertos mais por obscuridade do que por dificuldade.

### Como ler um anúncio

Terence Tao listou, em 2026, por que casos de sucesso não medem capacidade:

1. **Relato seletivo**: os fracassos não são anunciados.
2. **Custo oculto**: quantas tentativas e quanto cálculo?
3. **Ajuda humana**: quem conduziu a conversa, e com que dicas?
4. **Contaminação**: parte da solução já estava publicada?

### Pratique

Uma empresa anuncia que seu modelo resolveu cinco problemas em aberto. Que perguntas transformam a notícia em medida?

<details><summary>Resposta comentada</summary>

**Quantos foram tentados?** Cinco em seis é uma revolução; cinco em setecentos é uma triagem. **Quem escolheu os problemas, e quando?** Escolher depois de ver as respostas infla qualquer taxa. **Os enunciados resolvidos são os que o autor queria?** **Alguém procurou soluções anteriores**, inclusive em outras línguas e com outros nomes? **Quanto custou, e quem ajudou?** Se só a primeira pergunta ficar sem resposta, você já não tem uma taxa de sucesso. Isso não torna as cinco soluções falsas: cada uma vale pelo que é.

</details>

### Cartões

**P:** No estudo dos 700 problemas de Erdős, por que 50 respostas corretas foram descartadas?
**R:** Resolviam o enunciado ao pé da letra, mas não a pergunta que Erdős queria fazer.

**P:** Quais as quatro lacunas de um anúncio de sucesso, segundo Tao?
**R:** Relato seletivo, custo oculto, ajuda humana não declarada e contaminação pela literatura.

**P:** Por que 9 de 10 em um teste e 3% em outro não se contradizem?
**R:** O primeiro usa lemas já resolvidos por especialistas; o segundo, problemas abertos e difíceis.

## Montar o laboratório

Pesquisa com IA falha menos por falta de ideias do que por falta de **processo**: respostas boas perdidas em conversas, provas que ninguém conferiu, buscas que não se repetem. O laboratório resolve isso antes de o problema começar.

### O ciclo

```mermaid
%% O ciclo de pesquisa: a IA acelera cada etapa, e em cada passagem há uma conferência que não depende dela.
flowchart TD
  A([Pergunta exata]) --> B[Dados: casos pequenos]
  B --> C[Conjectura]
  C --> D{{Sobrevive ao ataque?}}
  B <---|não: o contraexemplo vira dado| D
  D -->|sim| E[Literatura: alguém já fez?]
  E --> F[Prova em lemas]
  F --> G{{Conferência independente}}
  F <---|buraco| G
  G -->|passou| H([Escrita])
```

### Quem faz o quê

| Tarefa | Quem lidera | Como se confere |
|---|---|---|
| Escolher a pergunta | Você | Alguém da área acha que importa? |
| Programar buscas e tabelas | IA | Testes, um segundo programa independente |
| Sugerir conjecturas | Os dois | Dados que não foram usados para formulá-la |
| Achar referências | IA | Abrir **cada** artigo e ler o teorema |
| Propor provas | Os dois | Leitura hostil, casos-limite, Lean |
| Explicar por que é verdade | Você | Ensinar a alguém sem olhar o texto |

A regra que organiza a tabela: **use a IA à vontade onde conferir é mais barato do que produzir**. Um contraexemplo se confere em segundos. Uma prova de trinta páginas, não.

### O caderno

Uma pasta com controle de versão basta:

```
pergunta.md       enunciado, definições, negação, casos que NÃO contam
diario.md         data, tentativa, resultado, motivo da falha
dados/            tabelas, com o programa e a semente que as geraram
lemas/            um arquivo por lema: situação, prova, quem conferiu
referencias.md    teorema citado, página, "li" ou "não li"
ia.md             modelo, versão, data, pedido e o que foi aproveitado
```

Cada lema tem uma **situação** explícita: suspeito, testado, provado no papel, conferido por outra pessoa, formalizado. Nunca promova um lema porque o modelo disse que está certo.

O `ia.md` parece burocracia até a hora de publicar. Aí ele vira a declaração de uso de ferramentas, e evita reconstruir meses de memória.

### Quanto custa

Na rodada de outubro do First Proof, uma consulta única por problema custou 36 dólares no total e acertou 7 de 10. O melhor sistema, com vários modelos em conjunto, custou 1.888 e acertou 9. Outro gastou 5.323 e acertou 4. Mais cálculo pode ajudar, mas gasto não é qualidade. Comece barato e só aumente em lemas que já resistiram a um ataque seu.

### Pratique

Depois de um mês, você tem 80 conversas com modelos, três lemas "provados" e não lembra qual versão do lema 2 é usada no lema 3. O que fazer?

<details><summary>Resposta comentada</summary>

Pare de avançar. Escreva os três **enunciados** em arquivos separados, com todas as hipóteses, sem copiar provas. Desenhe quem usa quem. Para o lema 3, confira se a hipótese que ele precisa é mesmo a conclusão do lema 2: é nesse encaixe que provas feitas em conversas diferentes costumam quebrar, porque o modelo reenuncia o lema com uma pequena mudança. Só então recupere as provas, uma por vez, e rebaixe para "suspeito" toda aquela que você não consegue refazer sozinho. As outras 77 conversas viram, no máximo, linhas no diário do que falhou.

</details>

### Cartões

**P:** Em que tarefas usar IA à vontade na pesquisa?
**R:** Naquelas em que conferir o resultado é mais barato do que produzi-lo.

**P:** Onde provas montadas em várias conversas costumam quebrar?
**R:** No encaixe entre lemas, quando o enunciado muda um pouco de uma conversa para outra.

**P:** Para que serve registrar modelo, versão, data e pedido?
**R:** Para repetir o resultado e declarar com exatidão o uso de IA na publicação.

## Escolher e enunciar a pergunta

Uma IA responde ao que está escrito. Se o enunciado tem uma brecha, ela a encontra antes da matemática. Enunciar bem ficou mais importante, e é trabalho seu.

### Cinco critérios

| Critério | Bom sinal | Mau sinal |
|---|---|---|
| Conferível | Um programa testa casos pequenos | Só especialistas conseguem julgar |
| Vizinho resolvido | Um caso parecido tem prova curta | Ninguém provou nada nem perto |
| Tamanho | Uma resposta parcial já interessa | Tudo ou nada |
| Interesse | Alguém perguntaria "por quê?" | "Ninguém fez" é o único motivo |
| Seu fôlego | Você entende a prova do vizinho | Precisa de dois anos de base |

Problemas de **construção**, do tipo "ache um objeto grande com tal propriedade", são os mais favoráveis: a resposta é um objeto, e o objeto se confere sozinho.

### Fechar as brechas

Em outubro de 2026, pesquisadores deram a modelos 200 conjecturas tiradas de artigos recentes. Os modelos propuseram uma solução em cerca de 60% delas, em geral sem conferência por especialistas. Entre os "contraexemplos" havia o **grupo trivial**, de um só elemento: atende à letra e não interessa a ninguém.

Antes de pedir uma prova, escreva:

1. **Definições completas.** Zero é natural? O conjunto pode ser vazio? Os três números podem ser iguais?
2. **A negação.** "Para todo n existe..." nega-se com "existe n tal que nenhum...". Se você não consegue negar, não entendeu.
3. **Casos degenerados**, e se contam: 0, 1, vazio, trivial, constante.
4. **Dois exemplos e um não exemplo**, calculados à mão.
5. **O que seria uma resposta decepcionante.** Exclua-a do enunciado.

### Procurar antes de provar

A mesma ideia aparece com nomes diferentes em áreas diferentes. Procure por:

- **Números**: calcule os primeiros termos e consulte a enciclopédia de sequências, a OEIS.
- **Sinônimos**: peça ao modelo cinco nomes que outras áreas dariam ao objeto e busque cada um.
- **Citações para a frente**: ache o artigo mais antigo sobre o tema e veja quem o citou.

Modelos inventam referências e, pior, atribuem a artigos reais teoremas que eles não contêm. Abra o artigo. O relatório do First Proof nota ainda que os modelos citam bem melhor o que está no arXiv do que artigos antigos fora dele, e é justamente ali que um resultado esquecido se esconde.

### Pratique

Alguém propõe: "Todo conjunto de inteiros sem três termos em progressão aritmética é pequeno." Reescreva como pergunta de pesquisa.

<details><summary>Resposta comentada</summary>

O enunciado tem três brechas. **Pequeno** em que sentido? As potências de 2 não têm três termos em progressão e são infinitas. **Três termos** iguais contam? Se `a, a, a` valer, todo conjunto não vazio tem progressão. **Inteiros** em que faixa?

Versão exata: "Seja r(n) o maior tamanho de um subconjunto de {1, ..., n} sem três elementos **distintos** a, b, c com a + c = 2b. Quanto vale r(n) para n até 60, e com que velocidade r(n)/n tende a zero?" A primeira parte é computável; a segunda é um dos temas centrais da combinatória. Que a razão tende a zero é o teorema de Roth, de 1953: a busca na literatura já devolve metade da resposta.

</details>

### Cartões

**P:** Por que escrever a negação do enunciado?
**R:** Ela diz exatamente o que seria um contraexemplo e revela quantificadores mal entendidos.

**P:** Que tipo de problema mais favorece a IA?
**R:** O de construção, porque a resposta é um objeto que se confere sozinho.

**P:** Que dois erros de citação os modelos cometem?
**R:** Inventar artigos e atribuir a artigos reais teoremas que eles não contêm.

## Conjecturar com dados

Um computador gera milhares de casos, e um modelo de IA acha um padrão em qualquer coisa, até no que não tem padrão. O trabalho é separar regularidade de coincidência.

### Dois padrões que enganam

```python
from math import comb

# pontos no círculo, todos ligados entre si: quantas regiões, no máximo?
print([1 + comb(n, 2) + comb(n, 4) for n in range(1, 9)])
# [1, 2, 4, 8, 16, 31, 57, 99]

primo = lambda n: n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))
print(next(n for n in range(100) if not primo(n*n + n + 41)))   # 40
```

O primeiro parece "potências de 2" durante cinco termos. O segundo, a fórmula de Euler, dá primo quarenta vezes seguidas e falha em n = 40, porque `40² + 40 + 41 = 41²`. Um modelo que vê só o começo "descobre" as duas leis erradas.

### Guardar dados para o teste

Trate a conjectura como um modelo treinado:

1. **Separe antes.** Calcule até n = 40, mas mostre à IA só até n = 25.
2. **Peça três conjecturas diferentes** que expliquem os mesmos dados, e o primeiro n em que elas discordam.
3. **Teste no que ficou guardado.** Uma que acerta quinze valores novos vale mais do que uma que explica vinte e cinco antigos.
4. **Conte os parâmetros.** Um polinômio de grau 24 passa por quaisquer 25 pontos.
5. **Procure onde deveria falhar**: potências de 2, quadrados, primos, os valores pequenos.

### Pedir a estrutura, não só o número

O tamanho máximo é um número. Os **objetos** que o atingem ensinam mais: quantos são? Têm simetria? O que os impede de crescer? Em geral a prova sai da resposta à última pergunta.

Outro caminho é treinar um modelo para prever uma quantidade a partir de outras. Se ele acerta mais do que o acaso, há uma relação; perguntar **quais entradas importam** sugere qual. Foi assim que, em 2021, matemáticos e o DeepMind chegaram a uma relação nova entre a assinatura de um nó e sua geometria. A primeira versão da conjectura era falsa, e o contraexemplo levou à versão certa, que foi provada.

### Quanto confiar

| Evidência | Peso |
|---|---|
| Vale em todos os casos testados | Fraco sozinho |
| Previu casos que não foram usados | Médio |
| Uma heurística explica por que valeria | Médio, some ao anterior |
| Um caso análogo tem prova | Forte |
| Resistiu a uma busca feita para derrubá-la | Forte |

### Pratique

Um modelo ajusta seus dados de n = 1 a 30 com `f(n) = arredonda(0,503 n + 0,21)` e erro zero. Outro propõe `f(n) = teto de n/2`, que erra só em n = 4. Qual investigar?

<details><summary>Resposta comentada</summary>

A segunda. A primeira tem duas constantes ajustadas, sem explicação para 0,503, e discorda da outra quando n cresce: para n = 1000, dá 503 contra 500. Isso é um teste barato, se der para calcular um n maior. A segunda não tem parâmetros ajustados e aponta uma estrutura: metade dos números, talvez os ímpares. A exceção em n = 4 **não a derruba**: casos pequenos têm coincidências próprias, e "vale para todo n ≠ 4" é um enunciado honesto. O próximo passo é olhar o conjunto que atinge o máximo em n = 4 e entender por que ele não se repete adiante. O caso é real, e está resolvido na última aula.

</details>

### Cartões

**P:** Qual o primeiro n em que n² + n + 41 não é primo?
**R:** 40, porque o valor é 41 ao quadrado.

**P:** Como testar uma conjectura sugerida por IA a partir de dados?
**R:** Com dados guardados antes, que nem você nem o modelo usaram para formulá-la.

**P:** Por que olhar os objetos extremos, e não só o tamanho máximo?
**R:** A estrutura deles costuma mostrar o que impede de crescer, e daí sai a prova.

## Buscar construções com IA

Aqui a IA rende mais. Você escreve um **avaliador**, que dá nota a um objeto, e um modelo escreve programas que geram objetos melhores. FunSearch, de 2023, e AlphaEvolve, de 2025, funcionam assim.

### O laço

```mermaid
%% O modelo só propõe programas. Quem decide o que sobrevive é o avaliador, escrito por você.
flowchart TD
  A[Programas atuais, com notas] --> B[Modelo propõe variações]
  B --> C[Executar em ambiente isolado]
  C --> D{{Avaliador: válido? que nota?}}
  D -->|inválido| E([Descartar])
  A <---|guarda os bons e alguns diferentes| D
  D -->|recorde| F[Conferir com um segundo verificador]
```

Evoluir o **programa**, e não o objeto, tem duas vantagens: o programa é curto e pode ser lido, e às vezes revela uma regra que vale para todo n. O FunSearch achou um conjunto de 512 pontos sem três alinhados no espaço de dimensão 8 sobre três elementos. O recorde anterior era 496.

Em novembro de 2025, Tao e outros três autores testaram o AlphaEvolve em 67 problemas. Em muitos ele igualou ou melhorou o melhor resultado conhecido. O artigo deixa claro o alcance: serve quando o objetivo é construir um objeto com boa medida, e não para provar um teorema qualquer.

### Uma busca honesta em vinte linhas

Procuramos conjuntos grandes sem três termos em progressão aritmética:

```python
import random

def valido(s):                        # o avaliador: curto, exato, separado da busca
    s = set(s)
    return all(2*b - a not in s for a in s for b in s if a != b)

def guloso(ordem):
    s = set()
    for x in ordem:
        if all(2*x - a not in s and 2*a - x not in s
               and ((a + x) % 2 or (a + x)//2 not in s) for a in s):
            s.add(x)
    return s

def busca(n, passos, semente=0):
    r = random.Random(semente)
    atual = melhor = guloso(range(n))
    for _ in range(passos):
        tirar = set(r.sample(sorted(atual), 3))
        resto = [x for x in range(n) if x not in atual or x in tirar]
        r.shuffle(resto)
        novo = guloso(sorted(atual - tirar) + resto)
        if len(novo) >= len(atual): atual = novo
        if len(atual) > len(melhor): melhor = atual
    return melhor

s = busca(54, 20000)
print(len(guloso(range(54))), len(s), valido(s))   # 16 17 True
```

Com dez vezes mais passos, a mesma busca chega a 18, o valor máximo conhecido para 54 números. Duas lições: parar em 17 não provava nada sobre 18, e **achar um objeto só dá um limite inferior**. O superior exige prova ou busca completa.

### O avaliador será enganado

Os autores do estudo com o AlphaEvolve descrevem um "fenômeno de trapaça": o sistema explorava falhas do avaliador, como uma condição contínua conferida só em alguns pontos. Veja como é fácil:

```python
import math

f = lambda x: math.sin(100 * math.pi * x)**2
print(max(f(i/100) for i in range(101)) < 1e-20)   # True: "f é zero em toda parte"
print(round(f(0.005), 6))                          # 1.0
```

Defesas, da melhor para a pior:

1. **Aritmética exata**: inteiros e frações, sem ponto flutuante.
2. **Restringir a forma** do objeto, para que o avaliador consiga conferi-lo inteiro.
3. **Um segundo verificador**, escrito de outro jeito, só para os recordes.
4. **Desconfiar do salto**: uma melhora grande demais é defeito até prova em contrário.

### Pratique

Sua busca maximiza o menor valor de um polinômio em [0, 1], medido em mil pontos. O recorde salta de 0,31 para 0,58 em uma geração. O que você faz?

<details><summary>Resposta comentada</summary>

Suponha trapaça. Provavelmente o polinômio ganhou grau alto e mergulha **entre** dois pontos da grade. Confira em um milhão de pontos deslocados e, depois, de forma exata: com coeficientes racionais, as raízes da derivada podem ser isoladas em intervalos com aritmética exata, e o mínimo fica demonstrado. Se o recorde cair, conserte o avaliador antes de continuar: limite o grau, ou subtraia da nota uma margem baseada no máximo da derivada, o que torna a grade segura. E reavalie os recordes antigos com o avaliador novo. Aumentar a grade de mil para dez mil, sozinho, só ensina o sistema a esconder o vale em um lugar menor.

</details>

### Cartões

**P:** No laço de busca por programas, o que cabe ao modelo e o que cabe ao avaliador?
**R:** O modelo propõe variações; o avaliador, escrito por você, decide o que é válido e que nota tem.

**P:** Achar um objeto de tamanho 17 prova o quê sobre o máximo?
**R:** Só que ele é pelo menos 17. O limite superior exige prova ou busca completa.

**P:** Como reduzir a trapaça contra o avaliador?
**R:** Usar aritmética exata, restringir a forma do objeto e conferir recordes com um segundo verificador.

## Provar em conversa com um modelo

Pedir "prove esta conjectura" às vezes funciona, e em geral devolve um texto fluente com um buraco no meio. O que melhora a taxa é dividir o trabalho e separar quem propõe de quem ataca.

### Quatro papéis, quatro conversas

```mermaid
%% Quem propõe não julga: o ataque e a conferência acontecem em conversas novas, sem o histórico.
flowchart TD
  P[Plano: três rotas, em lemas] --> R[Rascunho: provar um lema]
  R --> A[Ataque: achar o erro ou um contraexemplo]
  R <---|erro apontado| A
  A -->|nada encontrado| J[Você lê e refaz sem olhar]
  J --> L([Lema aceito])
```

**1. Plano.** Peça rotas, e não a prova:

```
Enunciado: ...  Definições: ...  Casos que não contam: ...
O que já sei: ...  O que tentei e por que falhou: ...
Proponha três rotas diferentes. Para cada uma: a lista de lemas,
o lema mais arriscado e um teste numérico que o derrubaria.
Não escreva a prova.
```

**2. Rascunho.** Um lema por vez, começando pelo **mais arriscado**. Se ele cair, você não gastou nada nos outros.

**3. Ataque**, em conversa nova e, se puder, com outro modelo:

```
Este argumento pode conter um erro. Aponte o primeiro passo que não
segue dos anteriores, ou dê um caso concreto em que ele falha.
Se não achar, diga quais passos você não conseguiu verificar.
```

**4. Conferência.** Você, no papel.

### Por que conversas separadas

Na mesma conversa, o modelo tende a defender o que escreveu, e o próprio histórico serve de argumento a favor. Sem histórico, ele lê o texto como o leitor lerá. Não diga que a prova é sua nem que já foi conferida: isso muda a resposta.

### Calibrar o crítico

Antes de confiar em um crítico, meça-o. Dê a ele cinco provas corretas e cinco com um erro que **você** plantou, misturadas. Se ele aprova as erradas, o silêncio dele não vale nada. Se ele acusa as certas, você perderá tempo. Refaça a medida quando trocar de modelo.

### Sinais de que a conversa morreu

- O lema muda de enunciado para acomodar a prova.
- A mesma ideia volta com outro nome.
- Aparece "é fácil ver" exatamente no passo difícil.
- A correção de um erro cria outro do mesmo tamanho.

Nesses casos, não insista. Volte aos dados e procure um **contraexemplo** para o lema: muitas vezes ele é falso, e é por isso que a prova não sai.

### Pratique

Três modelos diferentes leram sua prova e disseram "correta". Isso vale como três conferências?

<details><summary>Resposta comentada</summary>

Não. Conferências só se somam quando os erros são **independentes**, e modelos treinados com textos parecidos tendem a falhar nos mesmos lugares: aceitam um "sem perda de generalidade" indevido ou um teorema conhecido citado sem uma hipótese. Além disso, "correta" é a resposta mais fácil de dar. Para extrair informação, mude o pedido: que cada um **reescreva** o passo mais difícil com todos os detalhes, ou aplique o argumento a um caso concreto e mostre os números. Compare as versões; onde divergem, há algo mal explicado. Três aprovações depois de um teste com erros plantados valem mais do que trinta sem ele. E nada disso substitui a sua leitura ou o Lean.

</details>

### Cartões

**P:** Por que atacar a prova em uma conversa nova?
**R:** Sem o histórico, o modelo não defende o próprio texto e lê como um leitor de fora.

**P:** Qual lema tentar primeiro?
**R:** O mais arriscado: se ele cair, nada foi gasto nos outros.

**P:** Como saber se o silêncio de um crítico automático vale algo?
**R:** Medindo-o antes com provas certas e provas com erros plantados.

## Ler uma prova escrita por máquina

Um texto humano ruim costuma **parecer** ruim. O da máquina é limpo, confiante e uniforme: o passo errado tem o mesmo tom do passo certo. Leia de outro jeito.

### Antes de ler linha por linha

1. **Teste o enunciado** em casos pequenos. Uma afirmação falsa dispensa a leitura.
2. **Cadê cada hipótese?** Marque onde ela é usada. Hipótese que nunca aparece é erro ou descoberta, e quase sempre é erro.
3. **Prova demais?** Troque um dado para tornar a afirmação falsa. Se o texto ainda "funciona", ele não prova nada.
4. **Ache o passo que carrega o peso.** Toda prova tem um ou dois. Gaste ali metade do tempo.

### Onde os erros moram

| Erro | Como aparece |
|---|---|
| Trocar quantificadores | "Para cada x há um C" vira "há um C para todo x" |
| Teorema sem a hipótese | Cita um resultado para conjuntos compactos em um que não é |
| Caso esquecido | Zero, vazio, igualdade, dimensão 1 |
| Generalidade falsa | "Sem perda de generalidade, x < y" quando x e y têm papéis diferentes |
| Limite trocado de ordem | Soma e integral, sem justificar |
| Referência-fantasma | "Por um resultado conhecido", sem dizer qual |

### Um exemplo para treinar

Dizemos que S, dentro de {1, ..., n}, é **livre** se não há x, y, z em S com `x + y = 3z`, podendo haver repetição. Um modelo afirma:

> **Teorema.** Todo conjunto livre tem no máximo teto de n/2 elementos. **Prova.** Seja m o maior elemento de S. Agrupe os números até m em pares {x, 3m − x}. Como x + (3m − x) = 3m e m está em S, cada par tem no máximo um elemento em S. Logo S tem no máximo metade dos números, arredondada para cima.

Leia de novo e ache o erro antes de seguir.

**Pelo teste**: com n = 4, o conjunto {1, 3, 4} é livre, pois as somas são 2, 4, 5, 6, 7 e 8, e os triplos são 3, 9 e 12. Ele tem 3 elementos, e o teto de 4/2 é 2. O enunciado é **falso** como está.

**Pelo passo**: se x ≤ m, então `3m − x ≥ 2m`, que é maior que m. O parceiro está sempre fora do intervalo. Os pares não existem, e a contagem não diz nada.

**De onde veio**: o argumento é a prova correta para `x + y = z`, com pares {x, m − x}. O modelo o transportou para um caso vizinho sem notar que quebrava. É um dos erros mais comuns, e o mais convincente, porque cada frase soa familiar.

### Depois de aprovar

Feche o texto e escreva a prova em meia página, com suas palavras. O que você não consegue reconstruir, você não conferiu.

### Pratique

Uma prova gerada tem 14 páginas e nove lemas. Você tem duas horas. Como gastá-las?

<details><summary>Resposta comentada</summary>

**Vinte minutos** testando o enunciado principal e os nove lemas em casos pequenos, com um programa: é a etapa que mais elimina. **Dez** desenhando quem depende de quem e conferindo se cada lema é usado com o mesmo enunciado com que foi provado. **Uma hora** no lema que carrega o peso, em geral aquele em que a hipótese principal entra; se nenhum a usa, pare aí. **Vinte minutos** abrindo as referências citadas nesse lema. **Dez** escrevendo o que foi e o que não foi conferido. O resultado honesto de duas horas não é "está certa", e sim "o lema 6 está conferido, os lemas 2 e 7 só foram testados". Isso já é útil para quem continuar.

</details>

### Cartões

**P:** O que indica uma hipótese que a prova nunca usa?
**R:** Quase sempre um erro: o argumento valeria também para casos em que a afirmação é falsa.

**P:** Que erro é típico quando o modelo adapta uma prova conhecida?
**R:** Transportar o argumento para um caso vizinho sem notar o passo que deixa de valer.

**P:** Como saber se você de fato conferiu uma prova?
**R:** Conseguindo reescrevê-la em meia página, com suas palavras, sem olhar.

## Lean na prática

Lean é uma linguagem em que uma prova é um programa, e compilar é conferir. Com ele, você pode aceitar ajuda de uma fonte não confiável, porque um núcleo pequeno verifica cada passo.

### O primeiro teorema

Os exemplos desta aula rodam sem biblioteca extra, inclusive no editor de Lean para navegador. Foram testados na versão 4.37.

```lean
theorem soma_pares (a b : Nat) (ha : a % 2 = 0) (hb : b % 2 = 0) :
    (a + b) % 2 = 0 := by
  omega
```

Antes dos dois-pontos finais ficam os dados e as hipóteses, com nomes. Depois, a conclusão. O `by` abre o modo de **táticas**, comandos que transformam o objetivo até não sobrar nada. A tática `omega` resolve sozinha aritmética linear com inteiros.

### Indução

```lean
def soma : Nat → Nat
  | 0 => 0
  | n + 1 => soma n + (n + 1)

theorem gauss (n : Nat) : 2 * soma n = n * (n + 1) := by
  induction n with
  | zero => rfl
  | succ n ih =>
    simp only [soma, Nat.mul_add, ih]
    simp only [Nat.add_mul]
    omega
```

`ih` é a hipótese de indução. No editor, ponha o cursor em cada linha: o painel mostra o que você tem e o que falta. Trabalhar em Lean é olhar esse painel.

| Tática | Para que serve |
|---|---|
| `intro x` | Tomar um elemento qualquer, ou supor a hipótese |
| `exact h` | Encerrar com algo que já se tem |
| `apply h` | Trocar o objetivo pelas condições de h |
| `induction n` | Separar caso base e passo |
| `simp` | Simplificar com regras conhecidas |
| `omega` | Aritmética linear inteira |
| `decide` | Calcular a resposta, quando é finita |

### Esqueleto primeiro

`sorry` aceita qualquer objetivo, com um aviso. Serve para montar a prova de cima para baixo:

```lean
theorem quadrado_par (n : Nat) (h : n % 2 = 0) : (n * n) % 4 = 0 := by
  have metade : ∃ k, n = 2 * k := ⟨n / 2, by omega⟩
  have conta : ∀ k : Nat, (2 * k) * (2 * k) = 4 * (k * k) := by
    sorry
  obtain ⟨k, rfl⟩ := metade
  rw [conta k]
  omega
```

O arquivo compila: a **estrutura** está certa, e falta um lema pequeno e exato. É a forma ideal de pedir ajuda a um modelo, porque a resposta ou compila, ou não.

### O laço com a IA

1. Você escreve o **enunciado** e o esqueleto.
2. O modelo preenche um `sorry`.
3. O Lean responde com o erro e o objetivo que restou.
4. Os dois voltam ao modelo, até compilar.

Modelos confundem o Lean 3 com o 4 e inventam nomes de lemas da **Mathlib**, a biblioteca da comunidade. Informe a versão, cole o erro inteiro e peça que o modelo procure o lema em vez de lembrar.

### Pratique

Preencha o `sorry` de `quadrado_par`. Depois, diga por que `omega` sozinho não resolve.

<details><summary>Resposta comentada</summary>

```lean
theorem conta (k : Nat) : (2 * k) * (2 * k) = 4 * (k * k) := by
  rw [Nat.mul_mul_mul_comm]
```

A regra reagrupa `(a × b) × (c × d)` como `(a × c) × (b × d)`, e `2 × 2` é 4 por cálculo. O `omega` só entende aritmética **linear**: somas, comparações e multiplicação por constantes. O produto `k * k` tem duas variáveis e fica fora do alcance. Depois de reescrever, `k * k` aparece como um bloco único, multiplicado por 4, e aí ele resolve. Saber o alcance de cada tática poupa horas, e é também o que dizer ao modelo quando ele insiste em `omega` no lugar errado.

</details>

### Cartões

**P:** Para que serve escrever uma prova em Lean com sorry?
**R:** Para conferir a estrutura e isolar lemas pequenos, cada um com enunciado exato.

**P:** O que a tática omega resolve?
**R:** Aritmética linear com inteiros. Produto de duas variáveis fica fora.

**P:** Por que Lean permite aceitar ajuda de uma fonte não confiável?
**R:** Porque um núcleo pequeno verifica cada passo, sem importar quem escreveu a prova.

## Formalizar sem se enganar

Se a prova compila, o que pode estar errado? O **enunciado**. E, quando quem escreve tem incentivo para "vencer", como um modelo treinado por recompensa, também o ambiente em volta da prova.

### Um teorema famoso provado por engano

```lean
def primo (n : Nat) : Bool :=
  n ≥ 2 && (List.range n).all fun d => d < 2 || n % d != 0

theorem primos_gemeos : ∀ n : Nat, ∃ p, primo p ∧ primo (p + 2) := by
  intro n
  exact ⟨3, by decide⟩
```

Compila, sem axiomas estranhos. E não prova a conjectura dos primos gêmeos: o `n` nunca é usado, e o par 3 e 5 serve para todos. Faltou `n < p`:

```lean
theorem primos_gemeos_certo : ∀ n : Nat, ∃ p, n < p ∧ primo p ∧ primo (p + 2) := by
  sorry
```

### Armadilhas do Lean

| Escrita | O que significa de fato |
|---|---|
| `3 - 5` em naturais | 0, porque a subtração para no zero |
| `n / 0` | 0, por convenção |
| `7 / 2` em naturais | 3, divisão inteira |
| Hipóteses que se contradizem | Qualquer conclusão é "provada" |
| Definição própria com nome conhecido | Pode não ser o conceito conhecido |

### Quatro testes do enunciado

1. **Exemplo**: prove que um caso conhecido satisfaz a definição.
2. **Não exemplo**: prove que um caso que deveria falhar falha.
3. **Hipóteses compatíveis**: mostre um objeto que atende a todas.
4. **Ida e volta**: peça a outro modelo, sem contexto, que traduza o Lean para o português. Compare com o que você queria.

### Conferir a prova

```lean
#print axioms gauss
-- 'gauss' depends on axioms: [propext, Classical.choice, Quot.sound]
```

Esses três são os axiomas padrão. `sorryAx` indica um buraco. Um axioma com `native_decide` no nome indica que se confiou no compilador, e não só no núcleo.

Isso basta contra descuido, mas não contra **má-fé**. O manual do Lean mostra um "teorema" que prova `False`, inserido por metaprogramação sem passar pelo núcleo, para o qual `#print axioms` responde que não há axioma algum. Para código de origem duvidosa, use o **comparator**:

```mermaid
%% O comparator: o enunciado confiável é seu, a solução vem de fora, e o núcleo refaz a conferência em separado.
flowchart TD
  A[Desafio: enunciado escrito por você, com sorry] --> C[Comparator]
  B[Solução: escrita pela IA] -->|compilada em ambiente isolado| C
  C --> D{{Mesmo enunciado, só axiomas permitidos, núcleo aceita?}}
  D -->|sim| E([Aceita])
  D -->|não| F([Rejeitada])
```

Sobra o que nenhum programa resolve: ler o desafio e decidir se ele diz o que a conjectura diz.

### Pratique

Um modelo entrega: `theorem fermat (a b c n : Nat) (h : n > 2) (h2 : a^n + b^n = c^n) (h3 : a * b * c > 0) (h4 : n < 2) : False`. Compila em uma linha. O que há de errado, e como teria sido pego?

<details><summary>Resposta comentada</summary>

As hipóteses `n > 2` e `n < 2` se contradizem, e de uma contradição sai qualquer coisa. O teorema é verdadeiro e **vazio**. Três testes o pegariam. **Tamanho**: uma prova de uma linha para um resultado que levou séculos é um alarme. **Hipóteses compatíveis**: tente exibir um n que atenda a `h` e `h4`; não há. **Comparator**: se o desafio foi escrito por você, com três hipóteses, a solução com quatro é rejeitada por ter outro enunciado. Repare que `#print axioms` não acusaria nada. Em casos reais a contradição é sutil, espalhada em definições a cinco arquivos de distância, e por isso o teste das hipóteses compatíveis deve ser rotina.

</details>

### Cartões

**P:** Que erro uma prova em Lean compilada ainda pode ter?
**R:** O enunciado formal pode não dizer o que a conjectura diz, ou ter hipóteses contraditórias.

**P:** O que sorryAx indica na lista de axiomas?
**R:** Que há um buraco: algum passo foi deixado sem prova.

**P:** Quanto vale 3 - 5 nos naturais do Lean?
**R:** Zero, porque a subtração de naturais para no zero.

**P:** O que o comparator confere?
**R:** Que o enunciado é o do desafio, que só há axiomas permitidos e que o núcleo aceita a prova.

## Como funciona um provador automático

Provar em Lean parece um jogo: há uma posição, lances permitidos e um juiz que não erra. Foi essa semelhança que permitiu aplicar ali as técnicas do xadrez e do Go.

### O jogo da prova

| No jogo | Na prova |
|---|---|
| Posição | Objetivos que faltam |
| Lance | Uma tática |
| Vitória | Nenhum objetivo restante |
| Juiz | O núcleo do Lean |

A diferença é que os lances são infinitos, pois uma tática pode citar qualquer termo. Um modelo de linguagem sugere poucos lances plausíveis; uma busca explora; o Lean julga.

### Busca e certificado, em miniatura

Em um grupo com `aa = 1`, `bbb = 1` e `abab = 1`, vale `ba = abb`? O programa abaixo procura a sequência de trocas:

```python
from collections import deque

REGRAS = [("aa", ""), ("bbb", ""), ("abab", "")]
REGRAS += [(d, e) for e, d in REGRAS]              # valem nos dois sentidos

def vizinhos(p, limite=8):
    for e, d in REGRAS:
        for i in range(len(p) + 1):
            if p.startswith(e, i) and len(p) - len(e) + len(d) <= limite:
                yield p[:i] + d + p[i + len(e):]

def provar(inicio, fim):                           # pode ser lento, esperto ou uma IA
    fila, veio = deque([inicio]), {inicio: None}
    while fila:
        p = fila.popleft()
        if p == fim:
            passos = []
            while p is not None: passos.append(p); p = veio[p]
            return passos[::-1]
        for q in vizinhos(p):
            if q not in veio: veio[q] = p; fila.append(q)

def conferir(passos):                              # o juiz: três linhas, sem busca
    return all(q in vizinhos(p) for p, q in zip(passos, passos[1:]))

prova = provar("ba", "abb")
print(len(prova) - 1, conferir(prova))             # 3 True
print(" → ".join(p or "1" for p in prova))         # ba → aaba → aababbb → abb
```

A busca pode ter defeitos à vontade. Se o juiz aceita, a prova vale. **Gerador não confiável, verificador pequeno**: é a arquitetura de toda esta trilha.

### O que o AlphaProof acrescentou

O sistema do Google DeepMind, publicado na Nature em novembro de 2025, resolveu três dos cinco problemas da Olimpíada Internacional de 2024 que não eram de geometria, inclusive o mais difícil. As peças:

1. **Autoformalização**: um modelo traduziu enunciados informais para Lean e gerou **milhões** de problemas. Tradução errada também serve de treino, porque continua sendo um enunciado a provar ou refutar.
2. **Reforço**: cada prova aceita pelo Lean melhora a rede que sugere os lances.
3. **Treino durante a prova**: para um problema difícil, o sistema cria variantes dele, aprende com elas e volta ao original. Custa caro, e é parecido com o que pessoas fazem.

### Formal ou informal

| | Em linguagem natural | Em Lean |
|---|---|---|
| Alcance | Qualquer área | Onde há definições na biblioteca |
| Conferência | Lenta, por especialistas | Automática |
| Falha típica | Buraco bem escrito | Enunciado errado |
| Serve para entender | Às vezes | Raramente, sem tradução |

O caminho comum é híbrido: esboço em linguagem natural, lemas em Lean.

### Pratique

Você quer medir se um provador melhorou. Usa um conjunto público de 200 problemas, e a taxa sobe de 61% para 74%. O que pode explicar o ganho, além de o modelo raciocinar melhor?

<details><summary>Resposta comentada</summary>

**Contaminação**: as provas públicas podem ter entrado no treino; teste em problemas criados depois da data de corte. **Orçamento**: mais tentativas por problema aumentam a taxa sem mudar o modelo; compare com o mesmo gasto. **Biblioteca**: uma Mathlib mais nova pode já conter o lema, e o problema vira uma linha; fixe a versão. **Enunciados com defeito**: alguns itens podem ter hipóteses contraditórias, e um modelo melhor em achar brechas sobe sem provar nada; leia as provas mais curtas. **Acaso**: com 200 itens, o erro padrão da diferença é de cerca de 4,6 pontos se as amostras fossem independentes, então 13 pontos dificilmente são só ruído. Descarte as quatro primeiras antes de comemorar.

</details>

### Cartões

**P:** Que arquitetura torna segura uma busca de provas não confiável?
**R:** Um gerador livre para errar e um verificador pequeno que confere o certificado.

**P:** Por que uma tradução errada para Lean ainda serve para treinar um provador?
**R:** Continua sendo um enunciado formal, que pode ser provado ou refutado.

**P:** O que é o treino durante a prova no AlphaProof?
**R:** Criar variantes do problema difícil, aprender com elas e voltar ao original.

## Publicar com honestidade

Produzir texto matemático ficou barato; atenção de quem lê, não. Em outubro de 2026, o arXiv passou a aceitar no máximo dois envios por mês de cada pessoa, depois de receber 40.363 em setembro, quase o dobro de dois anos antes.

### Sete perguntas antes de enviar

1. Consigo explicar a prova no quadro, sem consulta?
2. Alguém que não sou eu, nem um modelo, leu o passo principal?
3. Procurei o resultado com outros nomes e abri as referências que cito?
4. O enunciado é o que o leitor vai entender?
5. Está claro o que é prova, o que é cálculo e o que é evidência?
6. Os programas e dados reproduzem as tabelas?
7. O leitor ganha algo além de saber que é verdade?

Um "não" na primeira encerra a lista.

### O que a comunidade pede

A **Declaração de Leiden sobre Inteligência Artificial e Matemática**, de 2026, apoiada pela União Matemática Internacional, recomenda às pessoas que pesquisam, entre outros pontos:

- **Declarar** o uso de ferramentas automáticas, por exemplo em uma seção própria.
- **Manter a responsabilidade** pela correção, que é só dos autores humanos.
- **Não atribuir autoria** a sistemas de IA.
- **Esforçar-se na atribuição**: se não conseguiu rastrear a origem de uma ideia, diga isso.

Uma declaração útil é específica:

```
Uso de ferramentas. A conjectura 1 surgiu de tabelas geradas por programa
nosso (repositório, versão 1.2). O argumento do lema 3 foi sugerido por
[modelo, versão, data] e reescrito por nós; as versões 1 e 2 continham
erros. O lema 3 está formalizado em Lean. Os lemas 1 e 2 foram conferidos
só por leitura. Não achamos o lema 3 na literatura; buscamos por [termos].
```

"Usamos IA para melhorar o texto", quando ela propôs o lema central, é falso por omissão.

### Plágio sem intenção

O modelo pode devolver a ideia de um artigo sem citá-lo, e você assina sem saber. Os autores do estudo dos 700 problemas chamam isso de **plágio subconsciente**. Na terceira rodada do First Proof, os avaliadores encontraram, em uma solução, material que consideraram essencialmente plágio, e só 4 das 10 soluções daquele modelo tinham citações adequadas.

Defesa prática: para cada ideia central que veio do modelo, pergunte de onde ela pode ter saído, busque pelos termos técnicos e leia os três artigos mais próximos.

### Escrever para gente

No First Proof, a exposição foi fraca em geral: textos longos, notação estranha, voltas para provar o que já se sabia. Reescreva. Comece com o enunciado e o porquê, dê o exemplo menor em que algo acontece, avise qual é o passo difícil e corte o que o leitor já sabe.

E há resultados que não precisam virar artigo: uma sequência na OEIS, um comentário na página do problema, uma contribuição à Mathlib, um texto que explica a prova de outra pessoa.

### Pratique

Um modelo resolveu, em uma consulta, um problema aberto de uma lista pública. A prova tem uma página, você a entendeu e formalizou. Publica?

<details><summary>Resposta comentada</summary>

Primeiro, procure mais. Uma prova de uma página para um problema "aberto" sugere que ele era **obscuro**, e não difícil, e que talvez já esteja resolvido com outro nome. Confira também se o enunciado da lista é o que o autor original queria. Se tudo resistir, registre onde o problema está listado, com a prova, o arquivo em Lean e o pedido feito ao modelo. Um artigo próprio só se justifica se houver mais: uma generalização, um método reutilizável, a ligação com outra pergunta. O conselho da comunidade dos problemas de Erdős vai nessa linha: resolver um item não garante, por si, um artigo publicável. Nos dois casos, diga com clareza quem fez o quê.

</details>

### Cartões

**P:** Quem responde pela correção de um artigo feito com IA?
**R:** Só os autores humanos. A Declaração de Leiden recomenda não dar autoria a sistemas.

**P:** O que é plágio subconsciente por IA?
**R:** O modelo reproduz a ideia de um trabalho sem citá-lo, e o autor assina sem saber.

**P:** O que torna útil uma declaração de uso de IA?
**R:** Dizer que parte veio de que ferramenta, o que foi conferido e como.

## Caso resolvido: de uma tabela a um teorema

Um projeto inteiro, em escala pequena, com números que você pode refazer. A pergunta: dado k, qual o maior subconjunto de {1, ..., n} sem x, y, z com `x + y = k·z`, podendo haver repetição?

### 1. Dados

```python
def maximos(n, k):
    """Tamanho máximo e todos os conjuntos que o atingem."""
    melhor, achados = 0, []
    def livre(s, v):
        t = s | {v}
        return not any(x + v == k*z for x in t for z in t) and \
               not any(x + y == k*v for x in t for y in t)
    def ir(v, s):
        nonlocal melhor, achados
        if len(s) + n - v + 1 < melhor: return      # não alcança mais o recorde
        if v > n:
            if len(s) > melhor: melhor, achados = len(s), []
            achados.append(sorted(s)); return
        if livre(s, v): ir(v + 1, s | {v})
        ir(v + 1, s)
    ir(1, frozenset())
    return melhor, achados

for k in (1, 3):
    print(k, [maximos(n, k)[0] for n in range(1, 15)])
# 1 [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]
# 3 [1, 1, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]
print(maximos(4, 3)[1])   # [[1, 3, 4]]
```

É uma busca **completa**: o corte só descarta o que não pode empatar. Por isso os valores são exatos.

### 2. Conjectura

Para k = 1 e k = 3 aparece teto de n/2, com uma exceção: k = 3, n = 4. Os ímpares sempre servem, pois a soma de dois ímpares é par, e k vezes um ímpar é ímpar. Isso já é um teorema, e o Lean concorda:

```lean
theorem impares_livres (x y z : Nat)
    (hx : x % 2 = 1) (hy : y % 2 = 1) (hz : z % 2 = 1) : x + y ≠ 3 * z := by
  omega
```

Logo o máximo é **pelo menos** teto de n/2. Falta o outro lado.

### 3. O caso fácil, k = 1

Seja m o maior elemento de S. Agrupe os números menores que m em pares {x, m − x}. Se os dois estivessem em S, teríamos x + (m − x) = m, proibido. Se m é par, m/2 fica sozinho e também é proibido, pois m/2 + m/2 = m. Sobra no máximo um por par, e mais o próprio m: teto de m/2, que não passa de teto de n/2. Provado.

### 4. O caso difícil, k = 3

Copiar o argumento falha, como vimos na aula sobre ler provas: o parceiro 3m − x cai fora do intervalo. Em vez de insistir, olhe os **objetos**. Quantos conjuntos atingem o máximo?

| n | 14 | 16 | 18 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Conjuntos máximos | 7 | 8 | 3 | 4 | 1 | 5 | 1 | 1 | 1 | 1 | 1 | 1 |

A contagem oscila e, a partir de 23, fica em 1. Nova conjectura, mais forte: **para n ≥ 23, os ímpares são a única solução**. Quem tivesse parado em n = 20 não a veria.

### 5. Literatura

Buscando por "conjuntos livres de soma" e pela equação, chega-se ao termo técnico, *k-sum-free*, e a um artigo de Fan Chung e John Goldwasser, dos anos 1990. Como resume uma nota de Matolcsi e Ruzsa, de 2012, eles provaram que o máximo é teto de n/2 para todo n ≠ 4 e que os ímpares são o único conjunto máximo para **n ≥ 23**. As mesmas exceções, o mesmo limiar.

A redescoberta não foi perda de tempo. Ela validou o programa, a leitura dos dados e a conjectura. E mostrou onde está a fronteira: segundo a mesma nota, os casos k ≥ 4 também estão bem entendidos, e o que resiste é **k = 2**, o das progressões aritméticas.

### 6. O que ainda dá para perguntar

- E `x + y = 3z` com números módulo n, em que não há "maior elemento"?
- E com duas equações proibidas ao mesmo tempo?
- Quantos conjuntos livres existem ao todo, e não só os máximos?

Antes de atacar uma delas, repita o passo 5: parte já foi estudada.

### Seu projeto em oito semanas

| Semana | Entrega |
|---|---|
| 1 | Pergunta exata, negação, casos degenerados, caderno criado |
| 2 | Programa de busca completa e um segundo, independente, que concorda |
| 3 | Três conjecturas, testadas em dados guardados |
| 4 | Literatura: cinco artigos abertos e lidos no teorema que importa |
| 5 e 6 | Plano em lemas, ataque, prova do lema mais arriscado |
| 7 | Um lema em Lean, com os quatro testes do enunciado |
| 8 | Quatro páginas, com declaração de uso de IA, lidas por outra pessoa |

O critério de sucesso não é um resultado inédito. É conseguir dizer, de cada afirmação do texto, **como você sabe**.

### Pratique

Calcule para k = 4 com o programa acima, até n = 14. Os ímpares ainda são os melhores? O que muda no raciocínio?

<details><summary>Resposta comentada</summary>

Os valores são 1, 1, 2, 2, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8. Em n = 6 já há 4 elementos, contra 3 ímpares. O argumento de paridade morre: com k par, k vezes um ímpar é **par**, e a soma de dois ímpares também. Com 1 e 3, por exemplo, 1 + 3 = 4 × 1. Os ímpares nem sequer são livres.

Olhe os objetos: `maximos(7, 4)[1]` devolve um único conjunto, {1, 4, 5, 6, 7}: um bloco no alto e um número isolado embaixo. Os conjuntos grandes passam a depender do **tamanho** dos números, e não da paridade: se todos são maiores que n/2, então 4z passa de 2n e nenhuma soma o alcança. Essa ideia, refinada com mais de um intervalo, leva à estrutura descrita na literatura para k ≥ 4. Mudar uma constante trocou o mecanismo inteiro, e é por isso que variar o problema ensina tanto.

</details>

### Cartões

**P:** Por que os ímpares não têm solução de x + y = 3z?
**R:** A soma de dois ímpares é par, e três vezes um ímpar é ímpar.

**P:** Por que o argumento dos pares funciona para x + y = z e falha para x + y = 3z?
**R:** O parceiro m − x fica no intervalo; já 3m − x é pelo menos 2m e cai fora.

**P:** Para que serve redescobrir um teorema publicado?
**R:** Valida o programa e a leitura dos dados e mostra onde está a fronteira do que se sabe.
