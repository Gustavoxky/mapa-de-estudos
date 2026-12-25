# Pesquisa e criação

## De usar técnicas a criar técnicas

O especialista responde muito bem. O pesquisador encontra uma **pergunta que ninguém respondeu**, propõe uma resposta e constrói evidência que sobrevive a quem quer derrubá-la.

| | Especialista | Pesquisador |
|---|---|---|
| Ponto de partida | Um problema dado | Uma suposição suspeita |
| Sucesso | Funciona | Sabemos **por que** funciona, e quando não |
| Resultado negativo | Fracasso | Informação, se bem medida |
| Produto | Sistema | Conhecimento que outros reutilizam |
| Juiz | Usuário | Pares que tentam refutar |

### Tipos de contribuição

- **Mecanismo**: um jeito novo de fazer.
- **Explicação**: por que algo conhecido funciona ou falha.
- **Medição**: como o mundo real se comporta, contra a crença comum.
- **Limite**: prova de que algo é impossível ou tem custo mínimo.
- **Abstração**: uma forma nova de enxergar, que torna simples o que era difícil.
- **Instrumento**: ferramenta, conjunto de dados ou avaliação que permite novas perguntas.

Um paradigma quase sempre nasce de **abstração**, e quase nunca é anunciado como paradigma. Quem decide isso são os outros, anos depois. Mire em um problema importante e uma ideia clara; o rótulo não está sob seu controle.

### Novo para quem?

Três níveis: novo para você, novo para sua empresa, novo para o mundo. Os dois primeiros têm muito valor, mas só o terceiro é pesquisa. Descobrir em qual você está exige ler o que já existe, e a maioria das ideias não passa desse teste. É normal: o filtro faz parte do trabalho.

### Pratique

Pegue três artigos que você admira. Para cada um, escreva: tipo de contribuição, a suposição que ele derrubou e a frase que você contaria a um colega no corredor.

<details><summary>Como avaliar</summary>

Se você não achou a suposição derrubada, procure na introdução a palavra "porém" ou equivalente: ela costuma vir logo depois. Se a frase de corredor precisa de três orações, você ainda não encontrou a ideia central, ou o artigo tem mais de uma.

</details>

### Cartões

**P:** O que diferencia um resultado de pesquisa de um sistema que funciona?
**R:** Explicar por que e em que condições funciona, com evidência que outros podem tentar refutar.

**P:** Cite quatro tipos de contribuição científica além de um mecanismo novo.
**R:** Explicação, medição, limite, abstração e instrumento.

## Encontrar problemas que valem anos

Escolher o problema pesa mais que o talento para resolvê-lo. Richard Hamming perguntava aos colegas: *quais são os problemas importantes da sua área, e por que você não está trabalhando neles?* Para ele, importante não é só ter consequência: é ter também um **ataque razoável**.

### Sete fontes de problemas

1. **Suposição vencida.** Liste o que sua área trata como verdade e marque o que dependia de um custo que mudou.
2. **Gambiarra repetida.** Se dez equipes escrevem o mesmo remendo, falta uma abstração.
3. **Anomalia.** Um resultado que não deveria acontecer. Não o apague do gráfico.
4. **Contradição.** Dois artigos sérios discordam. Que variável escondida explica os dois?
5. **Extremos.** O que acontece com um milhão de vezes mais? E com zero?
6. **Transporte.** Uma ideia madura em outra área que ninguém trouxe, *com a razão pela qual ela se aplica*.
7. **Prática contra teoria.** O que profissionais fazem e os livros dizem para não fazer?

Você tem uma vantagem sobre muitos acadêmicos: **sistemas reais que falham na sua frente**.

### As perguntas de Heilmeier, adaptadas

1. O que você quer fazer, sem jargão?
2. Como é feito hoje, e qual o limite?
3. O que há de novo, e **por que agora**?
4. Quem se importa? Que diferença faz?
5. Quais os riscos?
6. Quanto custa e quanto demora?
7. Qual o teste do meio do caminho e o do fim?

A terceira é a que mais elimina. Se a ideia era possível há dez anos e ninguém fez, ou alguém fez e falhou, ou existe um motivo. Descubra qual.

### Portfólio

Mantenha uma ideia **segura**, que dá resultado em três meses; uma **ambiciosa**, que pode falhar; e uma lista de vinte outras, revista todo mês. Defina antes a condição para **abandonar** cada uma.

### Pratique

Escreva dez suposições da sua área começando com "todo mundo sabe que...". Para cada uma: do que ela depende, e isso ainda é verdade?

<details><summary>Exemplo trabalhado</summary>

*"Todo mundo sabe que revisão de código exige uma pessoa que entenda a mudança."* Depende de o custo de escrever ser maior que o de revisar. Com agentes, a relação se inverteu: escrever ficou barato e entender virou o gargalo. Perguntas que surgem: qual a menor evidência que permite aceitar uma mudança **sem** lê-la? Que classes de mudança admitem prova automática? Como medir a compreensão que uma equipe está perdendo? A terceira parece menos óbvia e tem um primeiro experimento barato.

</details>

### Cartões

**P:** Para Hamming, o que torna um problema importante?
**R:** Ter consequência relevante e um ataque razoável disponível.

**P:** Por que perguntar "por que agora?" a uma ideia?
**R:** Se já era possível antes, alguém pode ter tentado e falhado. É preciso saber o que mudou.

**P:** Como surgem problemas a partir de suposições vencidas?
**R:** Identificando crenças que dependiam de custos ou limites que já mudaram.

## Como novas arquiteturas nascem

Ideias novas parecem saltos, mas costumam vir de **movimentos** que podem ser praticados. Os exemplos abaixo são reconstruções simplificadas.

| Trabalho | Suposição questionada | Movimento |
|---|---|---|
| Sistema de arquivos em log (1991) | Dados têm um lugar fixo no disco | Leituras vão para o cache, então otimize só a escrita: **o log é o dado** |
| MapReduce (2004) | Quem programa controla a distribuição | **Restringir** o que se pode escrever para a máquina cuidar do resto |
| Bitcoin (2008) | Acordo exige participantes conhecidos | Trocar identidade por **custo** |
| Transformer (2017) | Sequências exigem processamento em sequência | **Remover** a recorrência e manter a atenção |
| Rust | Segurança de memória exige coletor de lixo | Levar a regra da execução para a **compilação** |

### Movimentos para experimentar

- **Remover** o componente que todos julgam essencial.
- **Restringir** para ganhar uma garantia. Menos liberdade, mais automação.
- **Inverter**: quem chama, quem guarda, quem paga, quem prova.
- **Mudar o momento**: da execução para a compilação, da leitura para a escrita, de antes para depois.
- **Unificar** duas coisas tratadas como diferentes.
- **Separar** duas coisas sempre vistas juntas.
- **Enfraquecer** uma garantia que quase ninguém usa.
- **Tornar explícito** o que era implícito.

### Do movimento à arquitetura

Uma arquitetura nova precisa de cinco respostas:

1. Qual **invariante** ela mantém que as outras não mantêm?
2. O que ela **deixa de fazer**? Se nada, desconfie.
3. Qual o menor protótipo que mostra o efeito?
4. Em que carga ela **perde**?
5. O que fica simples que antes era difícil?

### Resista à ideia bonita

Escreva o argumento mais forte **contra** ela, assinado por um especialista cético. Depois procure o experimento mais barato que a mataria e faça-o primeiro. Uma ideia morta em uma tarde custou uma tarde.

### Pratique

Escolha um sistema que conhece bem e aplique os oito movimentos, um por vez, por dez minutos cada. Não julgue durante. Depois, responda às cinco perguntas para a melhor ideia.

<details><summary>Exemplo com agentes de IA</summary>

Sistema: agente com ferramentas. **Separar** o que o modelo planeja do que ele lê: o plano é fixado antes de qualquer conteúdo externo entrar, e os valores lidos carregam marcas de origem que limitam o que se pode fazer com eles. O invariante é que um dado externo não altera quais ações ocorrem. Ele deixa de fazer tarefas em que o próximo passo depende de ler o conteúdo. Pesquisando, você encontraria o CaMeL, em "Defeating Prompt Injections by Design", que explora essa direção. Parece decepcionante e não é: você chegou a uma pergunta séria, e agora pode atacar o **limite** dela, como as tarefas que ela perde.

</details>

### Cartões

**P:** Que movimento explica o ganho do MapReduce?
**R:** Restringir o que o programador expressa para que o sistema cuide de distribuição e falhas.

**P:** Por que perguntar em que carga uma nova arquitetura perde?
**R:** Todo projeto troca algo. Sem perda conhecida, a análise ainda está incompleta.

**P:** Qual experimento fazer primeiro em uma ideia nova?
**R:** O mais barato que poderia matá-la.

## Experimentos em que se pode acreditar

O objetivo do experimento não é confirmar. É dar à sua ideia uma chance justa de **falhar**.

### Seu primeiro experimento

A pasta `pesquisa` traz um que roda em poucos segundos. Cinquenta servidores recebem tarefas, e a informação sobre as filas chega com atraso T. Olhar **todos** os servidores é melhor que olhar dois?

```bash
cd ~/esturos/pesquisa
# escreva sua previsão em previsao.md antes de rodar
python3 experimento.py
```

<details><summary>Resultado (só abra depois de prever)</summary>

```
tempo medio na fila + servico [intervalo de 95%]
T=0    acaso:   9.99 [ 9.79, 10.19]  duas:   2.69 [ 2.67,  2.70]  todas:   1.17 [ 1.16,  1.18]
T=1    acaso:   9.99 [ 9.79, 10.19]  duas:   3.01 [ 3.00,  3.03]  todas:   4.39 [ 4.33,  4.45]
T=5    acaso:   9.99 [ 9.79, 10.19]  duas:   4.06 [ 4.04,  4.08]  todas:  12.92 [12.75, 13.09]
T=20   acaso:   9.99 [ 9.78, 10.19]  duas:   7.19 [ 7.15,  7.22]  todas:  62.49 [59.69, 65.46]
```

Com informação perfeita, olhar todos vence. Com um pequeno atraso, passa a perder para apenas dois, e com atraso grande fica muito pior que **sortear**. O motivo: todos enxergam o mesmo servidor "livre" e correm para ele. Mais informação, porém velha, sincroniza os erros. Michael Mitzenmacher estudou esse efeito há mais de vinte anos; você acabou de reproduzir a ideia central.

</details>

### Um erro que aconteceu aqui

A primeira versão deste experimento usava 30 mil tarefas. A política ao acaso deu média **8,98**, com intervalo de 95% entre 8,61 e 9,37. Parecia preciso. Mas a teoria de filas dá o valor exato para esse caso: 1 / (1 − 0,9) = **10**.

O sistema começava vazio, e o aquecimento era curto demais. O intervalo mede a **variação** entre execuções; não enxerga um **viés** presente em todas. A lição: inclua sempre um caso cuja resposta você já conhece.

### Lista de verificação

1. **Pergunta e previsão** escritas antes.
2. **Linha de base forte**, ajustada com o mesmo esforço dado à sua ideia. Comparar com um adversário mal configurado é o erro mais comum da área.
3. **Unidade correta**: mil requisições de uma execução não são mil amostras independentes.
4. **Incerteza**: intervalos, não só médias.
5. **Remoção**: retire cada parte da sua ideia. Se tudo funciona sem ela, ela não é a causa.
6. **Sensibilidade**: varie os parâmetros que você fixou.
7. **Onde perde**: mostre.
8. **Um comando** recria cada figura.

### Armadilhas

- Testar vinte variações e contar só a que deu certo.
- Parar de coletar quando o resultado agrada.
- Mudar a pergunta depois de ver a resposta, sem avisar.
- Confundir diferença **detectável** com diferença **importante**.

Explorar é ótimo; só não apresente exploração como confirmação. Achou algo interessante? Repita com sementes novas.

### Pratique

Estenda o experimento com uma pergunta sua. Exemplos: existe um número ótimo de servidores a consultar para cada atraso? E se o balanceador contar as tarefas que ele mesmo enviou desde a última atualização? E se os servidores tiverem velocidades diferentes?

<details><summary>O que um revisor perguntaria</summary>

(1) O resultado muda com serviço de duração muito desigual, comum na prática? (2) Com 50 e 5.000 servidores? (3) Seu método e as linhas de base usam a **mesma** informação? (4) Existe uma explicação simples que preveja o ponto em que as curvas se cruzam? Só a quarta transforma seu gráfico em conhecimento.

</details>

### Cartões

**P:** O que um intervalo de confiança não revela?
**R:** Viés sistemático. Ele mede só a variação entre as repetições.

**P:** Por que incluir um caso com resposta conhecida?
**R:** Para detectar erros no próprio experimento antes de confiar nos casos novos.

**P:** Qual o erro mais comum nas comparações da área?
**R:** Usar uma linha de base fraca ou mal ajustada.

## Pesquisa em software e sistemas

Duas tradições próximas, com critérios diferentes.

**Sistemas** (SOSP, OSDI, NSDI, SIGMOD, VLDB) valoriza um projeto que ensina, construído e medido. **Engenharia de software** (ICSE, FSE, ASE) estuda também pessoas e processos, então usa métodos das ciências sociais. **Linguagens** (PLDI, POPL) valoriza formalização e prova.

### O que um artigo de sistemas entrega

Não é o sistema: é a **ideia** que sobrevive ao fim do código. Teste: outra equipe, em outra linguagem, aproveitaria algo? Se só o código tem valor, é um bom produto e um artigo fraco.

### Estudar pessoas e repositórios

- **Validade de construto**: linhas de código medem produtividade? Medem outra coisa.
- **Validade interna**: times que usam a ferramenta X entregam mais. Por causa dela, ou times melhores a escolheram?
- **Validade externa**: vale fora de projetos abertos populares?
- Entrevistas e observação são métodos sérios, com regras próprias. Pesquisa com pessoas exige consentimento e, em instituições brasileiras, avaliação ética.

### Perguntas abertas que valem investigação

Verifique o estado atual antes de investir; a área muda rápido.

1. **Evidência para código não lido**: o que permite aceitar mudanças geradas por máquina sem inspeção completa?
2. **Especificação como gargalo**: como descobrir que a especificação está errada, se o código a cumpre?
3. **Compreensão coletiva**: como medir e preservar o que uma equipe entende do próprio sistema?
4. **Interfaces para agentes**: o que muda em bibliotecas e bancos quando o usuário principal não é humano?
5. **Desfazer**: que garantias transacionais são possíveis para ações no mundo real?
6. **Falhas metaestáveis**: dá para detectar a vulnerabilidade antes do gatilho, sem derrubar o sistema?

### Pratique

Escolha uma das seis. Em duas horas, encontre os cinco trabalhos mais próximos e escreva em um parágrafo **o que ainda falta**.

<details><summary>Como procurar</summary>

Ache um artigo recente e bom, então ande nos dois sentidos: o que ele cita e quem o cita. Anote os termos que os autores usam; o seu nome para o problema quase nunca é o da literatura. Pare quando as referências começarem a se repetir. Se "o que falta" for apenas "ninguém fez isso em Go", continue procurando.

</details>

### Cartões

**P:** O que deve sobreviver ao código em um artigo de sistemas?
**R:** A ideia de projeto, reaproveitável por outra equipe em outro contexto.

**P:** Times que usam uma ferramenta entregam mais. O que falta para concluir que ela é a causa?
**R:** Descartar que times melhores a escolheram, entre outras explicações: é a validade interna.

## Pesquisa em IA

É a área mais rápida e também a que mais produz resultados que não se sustentam. Rigor é uma vantagem competitiva.

### Onde alguém sem grandes recursos contribui

Treinar modelos de fronteira está fora de alcance. Isto não está:

- **Avaliação**: medir direito algo que todos medem mal.
- **Explicação**: por que uma técnica funciona, com modelos pequenos e controlados.
- **Interpretabilidade**: o que ocorre dentro de um modelo aberto.
- **Sistemas ao redor do modelo**: memória, ferramentas, verificação, controle.
- **Dados**: composição, qualidade, origem, idiomas pouco atendidos. O português brasileiro oferece oportunidades reais.
- **Segurança e confiabilidade.**
- **Resultados negativos** bem feitos sobre técnicas populares.

### Rigor específico da área

1. **Contaminação**: o modelo pode ter visto o teste no treino. Crie dados novos, posteriores ao corte.
2. **Variação**: relate várias sementes e intervalos. Perguntas do mesmo documento não são independentes.
3. **Orçamento igual**: se o seu método faz dez chamadas, compare com a linha de base fazendo dez também.
4. **Explicação contra especulação**: separe, no texto, o que foi testado do que você imagina.
5. **Versão**: modelos por API mudam. Registre data e versão, e prefira modelos abertos quando a repetição importa.
6. **Juiz automático**: valide-o contra pessoas e relate a concordância.

O artigo "Troubling Trends in Machine Learning Scholarship" descreve quatro vícios: confundir explicação com especulação, não identificar a origem do ganho, usar matemática para impressionar e abusar da linguagem.

### A lição amarga, com cuidado

Rich Sutton argumenta que métodos gerais, que aproveitam mais computação, venceram os que embutem conhecimento humano. Use como **pergunta**, não como dogma: *minha ideia fica mais ou menos útil se o modelo do ano que vem for dez vezes melhor?* Trabalhe no que fica mais útil, como verificação, medição, controle e interfaces.

### Pratique

Escolha uma afirmação popular sobre LLMs, como "pedir para pensar passo a passo melhora o resultado". Projete, em uma página, o experimento que poderia **refutá-la**.

<details><summary>Critérios</summary>

A afirmação virou algo mensurável, com tarefa, modelos e tamanho do efeito. Há controle de **comprimento**: talvez só gerar mais texto ajude, não o raciocínio. O orçamento é igual. Os dados são novos. Está escrito que resultado faria você mudar de ideia. E a pergunta considera modelos que já raciocinam sem pedido, nos quais a resposta pode ser outra.

</details>

### Cartões

**P:** Como comparar de forma justa um método que faz dez chamadas ao modelo?
**R:** Dando à linha de base o mesmo orçamento.

**P:** O que é contaminação em avaliação de modelos?
**R:** O conteúdo do teste aparecer nos dados de treino, inflando o resultado.

**P:** Que pergunta a lição amarga sugere para escolher um tema?
**R:** Minha ideia fica mais ou menos útil quando os modelos melhorarem muito?

## Pesquisa em segurança

Em segurança existe um adversário que lê o seu artigo. Isso muda o que conta como evidência.

### Contribuições típicas

- Uma **classe** nova de falha, e não só uma ocorrência.
- Uma **defesa** com garantia clara sob um modelo definido.
- Uma **medição** em larga escala, feita com cuidado.
- Uma **técnica de análise** que encontra o que outras não encontram.
- A **sistematização** de uma área confusa.

### Modelo de ameaça

Antes de qualquer resultado: o que o adversário **conhece**, **controla** e **quer**? Uma defesa sem modelo de ameaça não pode ser avaliada. Suponha que ele conheça o seu método; segredo do projeto não é defesa.

### Avaliação adaptativa

O erro que mais derruba defesas publicadas: testá-las só contra ataques **antigos**. O adversário real se adapta. Em "The Attacker Moves Second", de 2025, os autores mostram ataques adaptativos superando a maior parte das defesas examinadas contra jailbreak e injeção de prompt, muitas das quais relatavam sucesso quase nulo dos ataques.

Portanto, dedique à tentativa de quebrar sua própria defesa ao menos tanto esforço quanto dedicou a criá-la, e peça a outra pessoa que tente também.

### Garantia ou estatística

"Barrou 99% dos ataques testados" e "esta classe não pode ocorrer, dadas estas premissas" são afirmações de naturezas diferentes. A primeira envelhece. Procure a segunda, mesmo que cubra menos: uma garantia pequena e verdadeira serve de base para outras.

### Ética

1. Só sistemas próprios, de laboratório ou com autorização.
2. Medições na internet: volume baixo, identificação clara e forma de pedir exclusão.
3. **Divulgação coordenada**: mantenedor primeiro, prazo combinado, publicação depois da correção.
4. Dados pessoais: colete o mínimo ou nada.
5. Pergunte quem pode sair prejudicado se tudo der certo.

As principais conferências, como USENIX Security, IEEE S&P, CCS e NDSS, cobram essa discussão. Um trabalho brilhante pode ser recusado por ela.

### Perguntas abertas

1. Que utilidade um agente mantém quando recebe garantias fortes contra injeção?
2. Como provar **por quem** e **por que** uma ação de agente foi autorizada, ao longo de várias delegações?
3. É possível verificar a correção de uma vulnerabilidade gerada por máquina, e não só o sumiço do sintoma?
4. Como migrar criptografia em sistemas que ninguém consegue inventariar?

### Pratique

Escolha uma defesa publicada contra injeção de prompt. Leia apenas o modelo de ameaça e a avaliação. O que um adversário que conhece o método faria?

<details><summary>Como registrar sem causar dano</summary>

Escreva a hipótese em nível de **suposição violada**: "a defesa supõe que instruções maliciosas têm aparência de instrução". Teste em modelo aberto, na sua máquina, com marcadores inofensivos. Se a hipótese se confirmar, escreva primeiro aos autores. Muitas boas colaborações começam assim.

</details>

### Cartões

**P:** O que é avaliação adaptativa?
**R:** Testar a defesa contra um adversário que a conhece e ajusta o ataque a ela.

**P:** O que um modelo de ameaça define?
**R:** O que o adversário conhece, controla e quer.

**P:** Diferença entre uma defesa estatística e uma com garantia?
**R:** A estatística barra parte dos ataques testados. A garantia impede uma classe, sob premissas explícitas.

## Escrever, publicar e entrar na comunidade

Pesquisa que ninguém consegue ler, verificar ou usar não existe.

### Escreva antes de terminar

Simon Peyton Jones recomenda escrever o artigo **no começo**: a escrita revela o que falta. Uma ideia central, declarada logo. Contribuições em lista, cada uma apontando para sua evidência.

Uma introdução em cinco movimentos:

```
1. O problema, com um exemplo concreto.
2. Por que importa.
3. O que já se tentou e onde para.
4. Nossa ideia, em uma frase.
5. O que mostramos, com números e limites.
```

### Sobre recusas

Boas conferências recusam a maioria dos envios. O retorno vale mesmo quando parece injusto: se o revisor não entendeu, o texto permitiu. Espere 48 horas, separe as críticas em *verdadeira*, *mal-entendido causado por mim* e *discordância*, e corrija as duas primeiras.

### Caminhos no Brasil

- **Eventos da SBC**, ótimos para começar: SBES em engenharia de software, SBRC em redes e sistemas distribuídos, SBSeg em segurança, BRACIS em inteligência artificial e SBBD em bancos de dados. Os anais ficam abertos na SBC OpenLib.
- **Mestrado e doutorado**: o que mais importa é **quem orienta**. Leia três artigos recentes da pessoa, escreva citando uma ideia específica e converse com quem ela já orientou.
- **Disciplina isolada**: muitos programas aceitam alunos especiais. É a forma mais barata de testar.
- **Pesquisa na indústria**: combine cedo o que pode ser publicado e quem é dono do resultado.
- **Independente**: possível, mais solitário. Compense com colaboração, código aberto e reproduções.

### Entrar pela porta certa

**Reproduzir** um artigo é a melhor entrada. Ensina o método, revela os detalhes que o texto omite e quase sempre produz uma pergunta. Publique a reprodução e avise os autores com gentileza, inclusive se não deu certo.

Avaliar **artefatos** em conferências também aceita pessoas em início de carreira e mostra como outros trabalham por dentro.

### Integridade

Não invente nem escolha dados. Dê crédito, inclusive a conversas. Se usar IA, siga a política do evento, confira cada citação na fonte e assuma tudo o que assina: modelos inventam referências plausíveis. Corrija publicamente os próprios erros; isso aumenta a reputação.

### Pratique

Escreva a introdução em cinco movimentos do artigo que você **gostaria** de ter escrito daqui a um ano. Use números inventados e marque-os como tais.

<details><summary>Para que serve</summary>

Os números que você inventou são o seu **plano experimental**: agora sabe o que precisa medir. Mostre a três pessoas e pergunte apenas: "o que você acha que eu descobri?" Se as três respostas diferirem, a ideia ainda não está clara. Guarde o arquivo longe dos dados reais, para que nenhum número fictício escape para o texto final.

</details>

### Cartões

**P:** Por que escrever o artigo no início da pesquisa?
**R:** A escrita revela lacunas no argumento e define quais experimentos são necessários.

**P:** Qual é a melhor porta de entrada para a pesquisa?
**R:** Reproduzir um artigo: ensina o método e costuma gerar perguntas novas.

**P:** O que mais pesa na escolha de um mestrado ou doutorado?
**R:** Quem orienta: a linha de trabalho e a experiência de quem já foi orientado.

## Programa de 24 meses

Um caminho realista para chegar a uma contribuição original trabalhando em paralelo. Reserve cerca de 10 horas por semana; com dedicação integral, o ritmo é outro.

| Período | Trabalho | Prova de que avançou |
|---|---|---|
| Meses 1 a 3 | Ler 25 artigos de **uma** subárea | Mapa de duas páginas: escolas, disputas, lacunas |
| Meses 4 a 6 | Reproduzir um artigo | Código público e lista de diferenças |
| Meses 7 e 8 | Estender a reprodução em um eixo | Um resultado que surpreendeu você |
| Meses 9 a 12 | Pergunta própria, com protótipo mínimo | Texto curto enviado a um workshop |
| Meses 13 a 18 | A ideia ambiciosa, com pelo menos um colaborador | Resultado que resistiu às suas tentativas de refutar |
| Meses 19 a 24 | Artigo completo, artefato e apresentação | Envio a uma conferência e código reutilizado por alguém |

### Rotina

- **Caderno diário**: o que tentei, o que esperava, o que ocorreu.
- **Uma hora por semana** com alguém que discorde de você.
- **Um dia por mês sem código**, só para perguntar se o problema ainda é o certo.
- **Um texto público por trimestre**, mesmo pequeno.

### Quando mudar de rumo

Abandone se: alguém resolveu melhor e nada sobrou; o efeito some com uma linha de base justa; ou você não consegue mais explicar por que importa. Não abandone só porque está difícil ou porque o primeiro experimento falhou. Escreva a condição **antes**, porque depois você vai negociar consigo mesmo.

### O que ninguém pode prometer

Este programa pode torná-lo capaz de **fazer pesquisa**. Criar um paradigma depende também de momento, sorte, colaboração e do uso que outros farão da ideia. O que está sob seu controle: escolher problemas importantes, tentar com frequência, medir com honestidade e explicar com clareza.

### Pratique

Decida hoje a subárea dos três primeiros meses. Critério: um problema que você já viveu, com dados ou sistemas a que tem acesso, e cujos artigos você leria mesmo sem obrigação.

<details><summary>Três pontos de partida que cruzam suas áreas</summary>

**Agentes verificáveis**, entre software, IA e segurança: que garantias uma arquitetura dá sobre o que um agente *não* fará, e quanto custa em utilidade? **Evidência para código gerado**, entre software e IA: qual a menor prova que substitui a leitura? **Falhas metaestáveis em sistemas com agentes**, entre sistemas e IA: agentes que tentam de novo e chamam outros agentes criam ciclos de sustentação novos? As três permitem experimentos pequenos. A primeira tem mais concorrência; a terceira parece menos explorada, mas confirme com a busca da aula 5.

</details>

### Cartões

**P:** Em que ordem avançar rumo à pesquisa original?
**R:** Mapear a subárea, reproduzir um artigo, estendê-lo e só então atacar uma pergunta própria.

**P:** Quando definir a condição de abandono de um projeto?
**R:** Antes de começar, para não negociar consigo mesmo depois.
