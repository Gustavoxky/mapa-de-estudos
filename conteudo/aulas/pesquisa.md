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
cd ~/esturos/conteudo/pesquisa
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

## Quando a IA faz a pesquisa

Daqui até o fim da trilha, o nível é **avançado**. O fio condutor é um caso real, o que a IA fez com a criptografia em 2026, porque ele junta tudo o que a trilha ensinou: como um achado nasce, como se confere, como se divulga e como se lê uma manchete. Os fatos foram conferidos em 31 de dezembro de 2026, e **esta história ainda está em andamento**.

### Dois achados com artigo publicado

Em julho de 2026, a Anthropic publicou dois resultados de criptoanálise encontrados por um modelo dela.

**HAWK.** Era candidato em um concurso do NIST para assinaturas pós-quânticas. O modelo achou uma simetria escondida na estrutura da chave, e ela corta pela metade a dimensão do problema a resolver. O custo estimado de recuperar a chave caiu de 150 para 108 bits na versão 512, e de 288 para 182 na 1024. A versão pequena, de estudo, foi quebrada de ponta a ponta em algumas horas, em um servidor.

**AES com 7 rodadas.** O melhor ataque conhecido, de 2013, custava 2⁹⁹ operações. O novo custa entre 2⁸⁹ e 2⁹¹. O AES de verdade tem pelo menos 10 rodadas e **não** foi afetado. Mesmo o ataque às 7 pede uma quantidade absurda de dados.

O primeiro atingiu um projeto antes que virasse padrão, e há relatos de que os autores o retiraram. É o concurso funcionando. O segundo é um avanço acadêmico sem efeito prático. Nenhum dos dois quebrou algo em uso.

### O que tornou isso possível

Os relatos têm um padrão, que vale para além da criptografia:

1. **Muito conhecimento já escrito.** Nos dois casos, o modelo combinou peças publicadas por outras pessoas. Faltava alguém ligá-las.
2. **Conferência barata.** Uma chave recuperada se confere em segundos. Sem isso, há só um texto convincente.
3. **Persistência a preço baixo.** Cerca de 60 horas para o HAWK e uma semana para o AES, com custo em torno de 100 mil dólares cada um, segundo a empresa.
4. **Gente no fim.** No caso do AES, pessoas gastaram **centenas de horas** para se convencer de que estava certo.

O quarto item mostra para onde foi o gargalo. Gerar ficou barato; **acreditar** continua caro.

### A conta do filtro

Imagine um modelo que propõe mil ideias, das quais poucas prestam. O valor do conjunto depende mais do verificador do que do modelo:

```python
def funil(ideias, taxa_boas, deixa_passar_ruim, perde_boa, horas_por_leitura):
    boas = ideias * taxa_boas
    aceitas_boas = boas * (1 - perde_boa)
    aceitas_ruins = (ideias - boas) * deixa_passar_ruim
    aceitas = aceitas_boas + aceitas_ruins
    return aceitas_boas / aceitas, aceitas * horas_por_leitura / aceitas_boas

casos = {
    "leitura rápida por outra IA":     (0.10, 0.20),
    "teste numérico em casos pequenos": (0.01, 0.10),
    "execução de ponta a ponta":       (0.0001, 0.10),
}
for nome, (passa_ruim, perde_boa) in casos.items():
    confianca, horas = funil(1000, 0.002, passa_ruim, perde_boa, 40)
    print(f"{nome}: {confianca:.0%} do que passa é verdadeiro, {horas:,.0f} horas por achado")
```

Com um verificador fraco, a equipe passa anos lendo erros bem escritos. Por isso a pergunta que decide se um tema serve para pesquisa com IA não é "o modelo é bom nisso?". É: *como eu saberia que ele errou, sem ler tudo?*

### Onde procurar temas

Bons candidatos têm verificador barato e literatura espalhada: contraexemplos, construções, limites melhores, otimizações com teste automático, falhas que se demonstram executando. Maus candidatos são aqueles em que o erro só aparece depois de anos, ou em que o avaliador é outra opinião.

### O método no artigo

Se um modelo participou, o leitor precisa saber: qual, em que versão, com que instruções e ferramentas, quantas tentativas **falharam**, o que pessoas fizeram e como cada passo foi conferido. As tentativas fracassadas são o dado que falta em quase todo relato, e sem elas ninguém sabe se foi método ou sorte.

### Pratique

Escolha uma pergunta da sua área. Escreva só o verificador: um programa que recebe uma resposta candidata e diz sim ou não. Depois, tente enganá-lo.

<details><summary>O que aprender com isso</summary>

Se você não conseguiu escrevê-lo, já descobriu por que a pergunta é difícil para uma IA, e talvez para você: não está definido o que é acertar. Se conseguiu, procure a resposta preguiçosa que passa, como a lista vazia, o caso trivial ou o valor que explora um arredondamento. Um modelo com milhares de tentativas **vai** achá-la antes de achar a resposta boa. Feche essas brechas, e só então vale pagar pela busca. O verificador, publicado sozinho, muitas vezes é a contribuição mais citada.

</details>

### Cartões

**P:** O que mais limita a pesquisa feita por IA hoje?
**R:** Conferir. Gerar candidatos é barato, e se convencer de que um está certo continua caro.

**P:** O ataque de 2026 ao AES de 7 rodadas afeta o AES em uso?
**R:** Não. O AES completo tem 10 ou mais rodadas, e mesmo o ataque às 7 é impraticável.

**P:** O que aconteceu com o HAWK em 2026?
**R:** Um modelo achou uma simetria que corta pela metade a dimensão do ataque, antes de ele virar padrão.

**P:** Que dado quase sempre falta em relatos de descobertas com IA?
**R:** Quantas tentativas falharam.

## O caso: dezembro de 2026

A manchete diz: *pesquisadores de IA quebraram as criptografias mais importantes*. Esta aula separa o que foi **confirmado**, o que foi **relatado** por fontes anônimas e o que é **boato**. É uma leitura do que era público em 31 de dezembro de 2026.

### A linha do tempo

```mermaid
%% Um mês em cinco passos. O detalhe técnico do que foi achado continua sob sigilo.
flowchart TD
  A[Novembro: boato de que o RSA caiu] --> B[30/11: artigos sobre reticulados]
  B --> C[2/12: governo dos EUA pede pressa]
  C --> D[5/12: Anthropic e OpenAI confirmam fraquezas, sem dizer quais]
  D --> E[30/12: lista de algoritmos e prazos novos]
```

### Confirmado, em documento assinado

**Há um achado real, não divulgado.** Em 5 de dezembro, Anthropic e OpenAI disseram, em nota conjunta, que encontraram separadamente fraquezas matemáticas em criptografia em uso. Restringiram o acesso e não publicaram o método. Afirmaram que os padrões pós-quânticos do NIST **não** são afetados e que não há ameaça imediata ao público.

**O governo dos Estados Unidos deu nomes.** Em 30 de dezembro, cinco órgãos listaram o que deve sair:

- **mitigar já**: DSA, alguns grupos antigos de Diffie-Hellman e criptografia baseada em **emparelhamentos**;
- **migrar rápido**: curvas elípticas menores que 384 bits, como **P-256 e Ed25519**.

**O RSA não está na lista**, nem as curvas P-384 e P-521.

**Não é o computador quântico.** O BSI, da Alemanha, escreveu que os métodos novos poderiam enfraquecer esses algoritmos **sem** precisar de um. Disse também que, na forma atual, provavelmente não são praticáveis nem para atacantes com muitos recursos, e que os resultados são preliminares, sem validação científica. A Mozilla fala em avanço substancial na criptoanálise clássica, e avisa que não recebeu os detalhes.

### O outro resultado, que confunde

Em 30 de novembro, a Anthropic publicou artigos sobre **reticulados**, a base do ML-KEM e do ML-DSA. É um algoritmo **quântico**, com vantagem só para tamanhos imensos. Um grupo independente de criptógrafos, o CIRG, avaliou que, contra os padrões atuais, ele custa muito **mais** do que os ataques já conhecidos, e recomendou continuar a migração. A nota de dezembro diz que as fraquezas novas não têm relação com esses artigos.

Então são **duas** histórias. Uma, pública, sobre os algoritmos novos, sem efeito prático. Outra, sigilosa, sobre os antigos.

### Relatado, sem confirmação

A imprensa, com fontes anônimas, falou em ataque a curvas elípticas e em custo de centenas de milhões a bilhões de dólares. É compatível com a lista oficial, mas nenhum documento assinado confirma o número ou o método. As agências não disseram quantos bits de segurança se perderam.

### Boato

"O RSA-2048 foi quebrado." Não há artigo, código nem número fatorado. O que existe é um recorde: o RSA-896, em setembro de 2026, com um algoritmo **conhecido há décadas**, adaptado a placas gráficas com ajuda de IA. Foram cerca de 30 anos de placa. O autor escreveu que isso não afeta o RSA-2048 e que reforça o fim do RSA-1024.

### A frase correta

> Laboratórios de IA encontraram fraquezas ainda não publicadas em parte da criptografia de chave pública. Governos mandaram abandonar DSA e emparelhamentos já, e curvas de 256 bits em cerca de um ano. Não há quebra prática demonstrada em público, e os padrões pós-quânticos seguem recomendados.

É menos emocionante que a manchete e muda mais o seu trabalho do que ela.

### Quem fala, e com que interesse

Leia cada fonte com o papel dela. Os laboratórios têm interesse em mostrar capacidade, e também em parecer responsáveis. Vendedores de migração têm interesse no susto. Governos podem saber mais do que dizem. Estas aulas foram escritas com a ajuda de um modelo da **Anthropic**, parte do caso: confira as fontes por conta própria.

### Pratique

Um colega diz: "se o método é secreto e ninguém validou, é marketing. Não vamos mexer em nada até sair o artigo". Responda.

<details><summary>Resposta comentada</summary>

Ele tem razão em um ponto: não dá para avaliar a **matemática**. Mas a decisão não depende só dela. Dá para avaliar o comportamento de quem viu: cinco órgãos do governo, e o Chrome, com data marcada para deixar de confiar em autoridades com P-256. Quem age assim paga um custo alto se for exagero. Pergunte também pelo arrependimento de cada lado. Se for exagero e vocês migrarem, anteciparam um trabalho que já era obrigatório, por causa do computador quântico. Se for verdade e esperarem, o prazo de um ano já correu. E há um motivo que dispensa a matemática: em 15 de março de 2027, um certificado emitido por autoridade com P-256 mostrará um aviso de página inteira no Chrome, com ou sem artigo publicado.

</details>

### Cartões

**P:** O que Anthropic e OpenAI confirmaram em 5 de dezembro de 2026?
**R:** Que acharam fraquezas matemáticas em criptografia em uso, sem dizer quais nem publicar o método.

**P:** Que algoritmos o governo dos EUA mandou mitigar já? E migrar rápido?
**R:** Já: DSA, grupos antigos de Diffie-Hellman e emparelhamentos. Rápido: curvas menores que 384 bits.

**P:** O RSA-2048 foi quebrado em 2026?
**R:** Não há nenhuma demonstração pública. O recorde é o RSA-896, com um algoritmo já conhecido.

**P:** O ataque a reticulados publicado em novembro de 2026 derruba o ML-KEM?
**R:** Não. Contra os tamanhos usados, custa mais que os ataques já conhecidos, e exige computador quântico.

## Em que a chave pública se apoia

Para entender por que uma curva de 256 bits está na lista e o AES-256 não, é preciso ver de onde vem o número de "bits de segurança".

### Bits de segurança

Dizer que algo tem 128 bits significa: o **melhor ataque conhecido** custa cerca de 2¹²⁸ operações. As palavras importantes são *melhor conhecido*. É uma medida da nossa ignorância, e não uma propriedade provada. Um artigo pode baixá-la em uma tarde, sem que ninguém toque no seu servidor.

Na cifra simétrica, o ataque básico é testar chaves, e 128 bits de chave dão perto de 128 de segurança. Na chave pública existe sempre uma **relação matemática** entre a chave pública e a privada, à vista de todos. O atacante não testa: ele calcula.

### O logaritmo discreto

Em uma curva elíptica, há pontos que se somam. Escolhe-se um ponto G. A chave privada é um número `k`, e a pública é `Q = k × G`, que é G somado a si mesmo `k` vezes. Ir de `k` a `Q` é rápido, dobrando. Voltar é o problema do **logaritmo discreto**.

### O ataque genérico

Não é preciso testar todos os `k`. Caminhe pelos pontos com um passo que **parece** aleatório, mas depende só do ponto atual. Pelo paradoxo do aniversário, em um grupo com `n` elementos, você volta a um ponto já visitado depois de cerca de √n passos. Como se sabe escrever cada ponto como `a × G + b × Q`, uma repetição por caminhos diferentes revela `k`. É o método **rho**, de Pollard:

```python
import random

class Curva:                                        # y² = x³ + ax + b, módulo p
    def __init__(self, a, b, p):
        self.a, self.b, self.p = a, b, p
    def soma(self, P, Q):
        if P is None: return Q
        if Q is None: return P
        (x1, y1), (x2, y2), p = P, Q, self.p
        if x1 == x2 and (y1 + y2) % p == 0: return None
        if P == Q: m = (3 * x1 * x1 + self.a) * pow(2 * y1, -1, p)
        else:      m = (y2 - y1) * pow(x2 - x1, -1, p)
        x = (m * m - x1 - x2) % p
        return x, (m * (x1 - x) - y1) % p
    def vezes(self, k, P):
        R = None
        while k:
            if k & 1: R = self.soma(R, P)
            P, k = self.soma(P, P), k >> 1
        return R

def primo(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))

def curva_de_ordem_prima(p, r):
    raizes = {}
    for y in range(p): raizes.setdefault(y * y % p, y)
    while True:
        a, b = r.randrange(1, p), r.randrange(1, p)
        if (4 * a ** 3 + 27 * b * b) % p == 0: continue
        n, G = 1, None                              # conta os pontos, um x por vez
        for x in range(p):
            y = raizes.get((x ** 3 + a * x + b) % p)
            if y is not None:
                n += 1 if y == 0 else 2
                G = G or ((x, y) if y else None)
        if primo(n) and n != p: return Curva(a, b, p), G, n

def rho(c, G, Q, n, r):
    saltos = []
    for _ in range(16):
        i, j = r.randrange(n), r.randrange(n)
        saltos.append((c.soma(c.vezes(i, G), c.vezes(j, Q)), i, j))
    a, b = r.randrange(n), r.randrange(n)
    P, vistos, passos = c.soma(c.vezes(a, G), c.vezes(b, Q)), {}, 0
    while P not in vistos:
        vistos[P] = a, b
        S, i, j = saltos[P[0] % 16 if P else 0]
        P, a, b, passos = c.soma(P, S), (a + i) % n, (b + j) % n, passos + 1
    a2, b2 = vistos[P]
    return (None if b == b2 else (a - a2) * pow(b2 - b, -1, n) % n), passos

r = random.Random(7)
for p in (251, 4093, 65521):
    c, G, n = curva_de_ordem_prima(p, r)
    total = certos = 0
    for _ in range(60):
        k = r.randrange(1, n)
        achado, passos = rho(c, G, c.vezes(k, G), n, r)
        total, certos = total + passos, certos + (achado == k)
    print(f"{n} pontos: {total / 60:.0f} passos em média, raiz de n = {n ** 0.5:.0f}, {certos} de 60 certos")
```

O grupo cresceu mais de duzentas vezes, e os passos, cerca de dezesseis. Daí a regra: uma curva de 256 bits oferece **128** de segurança, contra este ataque.

### O que "genérico" quer dizer

O rho usa só a soma. Serve para qualquer grupo, e está provado que, usando **só** a soma, ninguém faz muito melhor. Para ganhar, é preciso explorar algo específico daquele grupo. Por quarenta anos, ninguém achou nada assim para curvas bem escolhidas. É essa aposta que dezembro de 2026 abalou.

Um exemplo do que **não** é quebra: em dezembro, circulou um algoritmo, feito com ajuda de IA, com custo relatado de 2¹⁵¹ para curvas de 256 bits. O rho custa 2¹²⁸. O novo é **pior**. Pode ser um passo interessante, e não é um ataque.

### Por que nem tudo cai junto

- **AES e SHA-2** não têm essa relação algébrica à vista. Nenhum dos dois está na lista de dezembro.
- **RSA** depende de fatorar, outro problema, com história própria: é o assunto da próxima aula.
- **Senhas** e chaves simétricas trocadas por meio de curvas caem **se** a troca cair.

### Pratique

Um fornecedor diz: "usamos curva de 256 bits, que tem 256 bits de segurança, o dobro do necessário. Mesmo que percam metade, sobra". Onde está o erro, e que pergunta você faz?

<details><summary>Resposta comentada</summary>

A segurança já é metade do tamanho: 128 bits, por causa do ataque genérico. Não há sobra. Se um método novo tirar mais alguns, o que resta pode ficar ao alcance de quem tem muito dinheiro, e as agências não disseram quantos se perderam. O erro mais fundo é tratar bits como estoque que se gasta aos poucos. Um avanço pode mudar a **forma** do custo, e aí dobrar o tamanho ajuda pouco ou muito, conforme o caso. A pergunta útil não é sobre bits: *em quanto tempo vocês conseguem trocar esse algoritmo nos produtos que já vendi aos meus clientes?*

</details>

### Cartões

**P:** O que significa "128 bits de segurança"?
**R:** Que o melhor ataque conhecido custa cerca de 2 elevado a 128 operações. Não é uma garantia provada.

**P:** Por que uma curva de 256 bits oferece 128 de segurança?
**R:** O ataque genérico encontra uma repetição depois de cerca da raiz quadrada do tamanho do grupo.

**P:** O que é preciso para vencer o limite dos ataques genéricos?
**R:** Explorar uma estrutura específica do grupo, além da operação de soma.

**P:** Um ataque de 2 elevado a 151 contra uma curva de 256 bits é uma quebra?
**R:** Não. O ataque conhecido custa 2 elevado a 128. O novo é pior.

## Quando a estrutura ajuda o atacante

A história da criptoanálise tem um enredo que se repete: alguém escolhe um objeto matemático rico, porque é rápido ou elegante, e outra pessoa descobre que a riqueza era um atalho.

### Fatorar usando números pequenos

O RSA depende de fatorar `n`. Tentar divisores é inviável. O caminho é outro: procurar muitos números que só tenham fatores **pequenos** e combiná-los até obter dois quadrados iguais módulo `n`. Se `x² = y²` módulo `n`, então `n` divide `(x − y)(x + y)`, e muitas vezes cada parênteses leva um dos fatores.

O crivo de corpo de números é a versão mais refinada dessa ideia. O custo dele cresce mais devagar que o de um ataque genérico, e por isso as chaves RSA são enormes:

```python
from math import log, log2

def bits_crivo(tamanho):
    """Ordem de grandeza do crivo de corpo de números. Ignora constantes."""
    ln_n = tamanho * log(2)
    return (64 / 9) ** (1 / 3) * ln_n ** (1 / 3) * log(ln_n) ** (2 / 3) / log(2)

for t in (896, 1024, 2048, 3072, 4096):
    print(f"RSA-{t}: perto de {bits_crivo(t):.0f} bits")
for t in (256, 384, 521):
    print(f"curva de {t}: {t // 2} bits, pelo ataque genérico")
print(f"RSA-1024 custa {2 ** (bits_crivo(1024) - bits_crivo(896)):.0f} vezes o RSA-896")
print(f"RSA-2048 custa 10^{(bits_crivo(2048) - bits_crivo(896)) * log(2) / log(10):.0f} vezes o RSA-896")
```

É uma estimativa grosseira, útil para **comparar**, e não para dizer o custo exato. Ela explica por que o recorde de setembro aposenta o RSA-1024 e deixa o RSA-2048 distante.

### O mesmo truque nos corpos finitos

O logaritmo discreto com números comuns, módulo um primo, também tem "números pequenos" para combinar. Por isso DSA e Diffie-Hellman clássico usam 2.048 bits ou mais, e não 256. Nas curvas, ninguém sabia dizer o que seria um ponto "pequeno", e foi isso que permitiu chaves curtas.

Os **emparelhamentos** fazem a ponte: levam pares de pontos de certas curvas para um corpo finito, onde o truque funciona. É o que os torna úteis em assinaturas agregadas e provas de conhecimento zero, e é o que os deixa expostos a avanços nos **dois** lados. Eles aparecem no grupo mais urgente da lista de dezembro. As agências não explicaram o motivo; que seja este é a minha inferência.

### A estrutura que o projetista deixou

Às vezes o atalho está nos parâmetros. Se o número de elementos do grupo é produto de primos pequenos, o problema se parte em pedaços fáceis:

```python
def log_por_partes(g, h, p, fatores):
    """Acha x com g^x = h módulo p, quando p-1 é produto de primos pequenos distintos."""
    ordem, x, modulo, testes = p - 1, 0, 1, 0
    for q in fatores:
        gq, hq = pow(g, ordem // q, p), pow(h, ordem // q, p)
        for d in range(q):                          # só q possibilidades por pedaço
            testes += 1
            if pow(gq, d, p) == hq: break
        x += modulo * ((d - x) * pow(modulo, -1, q) % q)
        modulo *= q
    return x, testes

fatores = [2, 3, 5, 7, 11, 13, 17, 23, 29]
p = 1
for q in fatores: p *= q
p += 1
def primo(n): return all(n % d for d in range(2, int(n ** 0.5) + 1))
print(p, "é primo:", primo(p))
g = next(g for g in range(2, 100) if all(pow(g, (p - 1) // q, p) != 1 for q in fatores))
segredo = 123_456_789
x, testes = log_por_partes(g, pow(g, segredo, p), p, fatores)
print(f"achou {x} com {testes} testes, em um grupo de {p - 1:,} elementos")
```

Um grupo de centenas de milhões caiu com menos testes do que há dias em um ano. Por isso os padrões exigem ordem com um fator primo grande, e por isso **não se inventam parâmetros**. Curvas e grupos vêm de listas publicadas, com a justificativa de cada constante.

### A lição do HAWK

O HAWK usa reticulados com muita simetria, porque isso o deixa rápido e com chaves pequenas. A simetria extra permitiu o corte pela metade. O artigo diz que o ataque **não** se transfere ao Falcon. Detalhes decidem: "usa reticulados" não quer dizer "cai junto".

O padrão que se repete, e que serve além da criptografia: **toda estrutura que acelera quem usa é candidata a acelerar quem ataca**. A pergunta de um bom revisor é *o que este projeto tem que o caso genérico não tem?*

### Pratique

Uma empresa quer usar, em um produto que ficará dez anos no campo, um esquema de assinatura publicado há dois anos: chaves minúsculas, muito rápido, "baseado em um problema difícil". Que perguntas você faz?

<details><summary>Resposta comentada</summary>

**Difícil para quem?** O problema geral pode ser difícil, e a versão com estrutura que o esquema usa, não. Peça a distância entre os dois. **Quem tentou quebrar**, por quanto tempo, com que incentivo? Dois anos sem ataque podem significar dois anos sem leitores. Concursos públicos existem para isso, e mesmo neles candidatos caem tarde: o SIKE, em 2022, caiu na quarta rodada, em um computador comum. **De onde vêm as constantes?** **O que acontece se cair no quinto ano?** Se a resposta for "recolhemos os equipamentos", o esquema não serve sozinho. Uma saída: assinar com dois algoritmos de famílias diferentes e exigir os dois. Chaves minúsculas não compensam um recolhimento.

</details>

### Cartões

**P:** Por que o RSA precisa de chaves muito maiores que as de curvas elípticas?
**R:** Fatorar tem um ataque especializado, o crivo, bem melhor que o genérico. Para curvas não se conhecia um.

**P:** O que são emparelhamentos, e por que são mais expostos?
**R:** Funções que levam pontos de certas curvas a um corpo finito. Dependem da dificuldade nos dois lugares.

**P:** Por que não se deve inventar parâmetros criptográficos?
**R:** Uma escolha ruim, como uma ordem só com fatores pequenos, parte o problema em pedaços fáceis.

**P:** Um ataque ao HAWK derruba todos os esquemas com reticulados?
**R:** Não. Ele explora uma simetria daquele projeto. O artigo diz que não se transfere ao Falcon.

## Reticulados por dentro

O ML-KEM e o ML-DSA são o destino da migração. Vale saber em que você vai confiar.

### Um sistema de equações com ruído

Resolver equações lineares é fácil, mesmo com mil incógnitas. Acrescente um erro **pequeno** a cada resposta, e o problema muda de natureza. É o **aprendizado com erros**, ou LWE:

```python
import random

def resolver(A, b, q):
    """Eliminação de Gauss módulo q, com as primeiras linhas que servirem."""
    n = len(A[0])
    M = [linha[:] + [v] for linha, v in zip(A, b)]
    for c in range(n):
        i = next(i for i in range(c, len(M)) if M[i][c] % q)
        M[c], M[i] = M[i], M[c]
        inv = pow(M[c][c], -1, q)
        M[c] = [v * inv % q for v in M[c]]
        for j in range(len(M)):
            if j != c and M[j][c]:
                f = M[j][c]
                M[j] = [(x - f * y) % q for x, y in zip(M[j], M[c])]
    return [M[i][n] for i in range(n)]

r, n, q = random.Random(5), 8, 3329
segredo = [r.randrange(q) for _ in range(n)]
A = [[r.randrange(q) for _ in range(n)] for _ in range(20)]
exato = [sum(a * s for a, s in zip(linha, segredo)) % q for linha in A]
ruido = [(v + r.choice([-1, 0, 1])) % q for v in exato]

print("segredo:  ", segredo)
print("sem ruído:", resolver(A, exato, q))
print("com ruído:", resolver(A, ruido, q))
```

O ruído era de no máximo **1**, em 3.329. A eliminação multiplica cada linha por números grandes, e o erro pequeno vira qualquer coisa. O número 3.329 é o mesmo do ML-KEM; o tamanho aqui é de brinquedo.

### Como se cifra com isso

A chave pública é a matriz com as respostas ruidosas. Para enviar um bit, some um punhado aleatório de linhas e, se o bit for 1, acrescente **metade** de `q`. Quem tem o segredo subtrai e vê se o resto está perto de zero ou da metade. O ruído somado precisa continuar menor que um quarto de `q`. Quem não tem o segredo vê números que parecem sorteados.

### A visão geométrica

Um **reticulado** é o conjunto de pontos que se alcança somando vetores de uma base, sempre um número inteiro de vezes. O mesmo reticulado tem bases boas, com vetores curtos, e ruins, com vetores longos e quase paralelos. Achar o vetor curto a partir de uma base ruim é o problema difícil. Em **duas** dimensões, é um exercício:

```python
def reduzir(u, v):
    escalar = lambda a, b: a[0] * b[0] + a[1] * b[1]
    while True:
        if escalar(u, u) > escalar(v, v): u, v = v, u
        k = round(escalar(u, v) / escalar(u, u))
        if k == 0: return u, v
        v = (v[0] - k * u[0], v[1] - k * u[1])

print(reduzir((4021, 1103), (6031, 1654)))
```

Em centenas de dimensões, para reticulados sem estrutura especial, os melhores algoritmos conhecidos levam tempo **exponencial**, inclusive os quânticos. O ML-KEM-768 trabalha com dimensão efetiva na casa das centenas, e é daí que vem a confiança.

### A estrutura escolhida

Guardar uma matriz aleatória inteira tornaria as chaves gigantes. O ML-KEM usa blocos com estrutura de polinômios, e por isso a chave tem pouco mais de mil bytes. Pela lição da aula anterior, essa é a parte a vigiar, e é **ela** o alvo do artigo de novembro. A vantagem encontrada só aparece em tamanhos que o CIRG chamou de "galácticos". O próprio grupo espera que o ataque melhore, e recomenda o maior nível de segurança que cada aplicação suporte.

### Não pôr tudo em uma cesta

O NIST padronizou também o **SLH-DSA**, que depende só de funções de hash. As assinaturas são grandes e lentas, e a base é a mais conservadora que existe. Serve para o que se assina raramente e precisa durar: atualizações de firmware, raízes de confiança. Diversidade de famílias é o que protege da próxima surpresa.

### Pratique

Alguém propõe: "o ruído atrapalha. Se diminuirmos o erro, as mensagens ficam mais curtas e nunca falha a decifração". O que você responde?

<details><summary>Resposta comentada</summary>

O ruído **é** a segurança: sem ele, a eliminação resolve em milissegundos, como a primeira saída mostra. Com pouco ruído demais, há ataques que o tratam como equações de grau baixo, ou simplesmente adivinham quais linhas saíram exatas. Aumentar demais também é ruim: a decifração falha de vez em quando, e **falhas** vazam informação sobre o segredo para quem consegue provocá-las e observá-las. Os parâmetros do padrão equilibram as duas coisas, com a chance de falha calculada para ser desprezível. A resposta curta: ninguém fora do padrão mexe nesses números. E não se escreve a própria implementação, em que o ruído mal sorteado ou o tempo variável de execução estragam uma matemática correta.

</details>

### Cartões

**P:** O que é o problema de aprendizado com erros?
**R:** Recuperar o segredo de um sistema linear em que cada resposta tem um pequeno erro.

**P:** Por que o ruído torna o sistema difícil?
**R:** A eliminação multiplica as linhas por números grandes, e o erro pequeno se espalha por toda a solução.

**P:** Que parte do ML-KEM a comunidade mais vigia?
**R:** A estrutura de polinômios que reduz as chaves. Estrutura pode virar atalho.

**P:** Quando preferir o SLH-DSA?
**R:** Em assinaturas raras e de vida longa, como firmware. Depende só de hash, mas é grande e lento.

## O quântico, o clássico e o híbrido

Agora há **duas** ameaças à criptografia de curvas: uma máquina que ainda não existe e uma matemática que não foi publicada. A boa notícia é que a defesa é quase a mesma.

### O que o algoritmo de Shor faz

Shor não testa fatores. Ele acha um **período**. As potências de um número, módulo `n`, se repetem: a quantidade de passos até voltar a 1 é a ordem. Conhecendo-a, fatorar é uma conta de escola:

```python
from math import gcd

def ordem(a, n):
    """O único passo difícil. Aqui, à força; na máquina quântica, rápido."""
    x, k = a % n, 1
    while x != 1:
        x, k = x * a % n, k + 1
    return k

def fatorar(n):
    for a in range(2, n):
        if gcd(a, n) > 1: return a, "sorte", gcd(a, n)
        k = ordem(a, n)
        if k % 2 == 0 and (meio := pow(a, k // 2, n)) != n - 1:
            return a, k, gcd(meio - 1, n)

for n in (15, 3233, 1_022_117):
    a, k, f = fatorar(n)
    print(f"{n}: com a = {a}, a ordem é {k}, e {n} = {f} × {n // f}")
```

O computador quântico faz só a função `ordem`, usando interferência para revelar o período. O mesmo truque resolve o logaritmo discreto, em números ou em curvas. As curvas caem **antes** do RSA, porque as chaves menores pedem máquinas menores.

Contra AES e hash, há o algoritmo de Grover, com um ganho bem mais modesto e difícil de paralelizar. AES-256 resolve com folga.

### As duas ameaças, lado a lado

- **O quântico** ameaça o que é gravado hoje. RSA, curvas de **qualquer** tamanho e Diffie-Hellman caem. Falta uma máquina.
- **O avanço clássico** de dezembro atinge, pelo que as agências listaram, DSA, emparelhamentos e curvas menores. Falta saber o custo.

Ir de P-256 para **P-384** responde à segunda e não à primeira. É um remendo aceito, com data para vencer: o BSI o recomenda como medida provisória e avisa que não substitui nem deve atrasar a migração pós-quântica.

### Por que o híbrido continua bom

O modo híbrido faz **duas** trocas de chave e mistura os dois segredos. O atacante precisa quebrar as duas:

```python
import hashlib

def combinar(segredo_curva, segredo_mlkem, transcricao):
    """Modelo didático. Use o combinador do protocolo, e nunca o seu."""
    partes = b"".join(len(p).to_bytes(4, "big") + p
                      for p in (segredo_mlkem, segredo_curva, transcricao))
    return hashlib.sha3_256(b"exemplo-hibrido-v1" + partes).hexdigest()[:16]

ola = b"chaves publicas e textos cifrados desta sessao"
print("sessão:                 ", combinar(b"curva", b"mlkem", ola))
print("curva quebrada, só ela: ", combinar(b"curva", b"?????", ola))
print("mlkem quebrado, só ele: ", combinar(b"?????", b"mlkem", ola))
print("outra sessão:           ", combinar(b"curva", b"mlkem", ola + b"!"))
```

Por isso o X25519 com ML-KEM-768 segue recomendado por Chrome e Mozilla **depois** de dezembro, embora o X25519 seja uma curva de 256 bits. Se a curva cair, resta o ML-KEM. Se o ML-KEM decepcionar, resta a curva. O NIST também continua aceitando uma curva antiga como **um dos ingredientes**, junto do ML-KEM.

O tamanho antes de cada parte evita que dois pares diferentes de segredos produzam a mesma sequência de bytes. E incluir a transcrição prende a chave **àquela** conversa. São os detalhes em que combinadores caseiros falham.

### Assinaturas são outra história

Um híbrido de chaves protege quem **grava hoje**. Assinaturas protegem contra quem **se passa por alguém agora**. Quebrar uma assinatura no futuro não reescreve uma conexão que já acabou. Mas uma quebra clássica, sem esperar pelo quântico, encurta esse futuro. É por isso que certificados com P-256 ganharam data para sair em dezembro, e não em 2035.

Duas exceções à calma: documentos assinados que precisam valer por décadas, e chaves que verificam atualizações em equipamentos no campo.

### Pratique

Um serviço usa TLS com X25519 e ML-KEM-768, e certificado ECDSA com P-256. O tráfego contém prontuários. Descreva o que cada ameaça consegue, hoje e em 2035.

<details><summary>Resposta comentada</summary>

**Conteúdo gravado hoje**: protegido enquanto o ML-KEM **ou** a curva resistir. Nem o quântico nem o avanço clássico, sozinhos, abrem os prontuários. **Certificado, hoje**: quem conseguisse forjar assinaturas com P-256 poderia se passar pelo servidor e ficar no meio de conexões **novas**. Pelo que se sabe, isso é inviável ou caríssimo, e só vale para quem atrair esse esforço. Ainda assim, troque: a cadeia pode deixar de ser aceita em março de 2027. **Em 2035**: as conexões antigas continuam fechadas, porque forjar uma assinatura depois não decifra nada. O ponto que quase todos esquecem está fora do TLS: onde os prontuários ficam **guardados**, a chave que os cifra foi embrulhada com o quê? Se foi com RSA ou curva, a cópia de segurança é o alvo mais fácil.

</details>

### Cartões

**P:** O que o algoritmo de Shor calcula?
**R:** Um período. Com ele, fatorar e achar logaritmos discretos vira conta simples.

**P:** Trocar P-256 por P-384 resolve a ameaça quântica?
**R:** Não. É uma medida provisória contra o avanço clássico. Shor quebra as duas.

**P:** Por que o híbrido X25519 com ML-KEM segue recomendado, se o X25519 é uma curva pequena?
**R:** O atacante precisa quebrar os dois. Se a curva cair, o ML-KEM ainda protege.

**P:** Por que uma assinatura quebrada em 2035 não abre conversas de hoje?
**R:** A assinatura prova quem fala. O sigilo vem da troca de chaves, que já terminou.

## Migrar com prazo

Em 30 de dezembro, o NIST publicou um calendário que **substitui** os prazos anteriores, de 2030 e 2035. Ele obriga sistemas do governo dos Estados Unidos e costuma arrastar fornecedores e auditorias do mundo todo.

### O calendário

- **Já**: DSA e grupos de Diffie-Hellman do tipo antigo estão proibidos. Curvas menores que 384 bits, como P-256 e Ed25519, estão **desaconselhadas**.
- **Depois de 2027**: essas curvas ficam proibidas, exceto para verificar o que já foi assinado.
- **Depois de 2028**: RSA e curvas de 384 bits ou mais passam a desaconselhados.
- **Depois de 2032**: está planejado proibir, em geral, tudo o que o quântico quebra.

Fora do governo americano:

- **Windows**: segundo o BSI, a Microsoft planeja retirar a confiança em raízes com P-256 em **23 de fevereiro de 2027**.
- **Chrome**: a partir de **15 de março de 2027**, pretende mostrar um aviso de página inteira se a cadeia tiver uma autoridade com P-256. Vale para as autoridades públicas, e não para as privadas da sua empresa.
- **Reino Unido**: disse que o anúncio não muda o plano já existente, com as ações prioritárias até o começo de 2031.

São planos anunciados. Confira antes de agir.

### Onde está cada curva

P-256 e Ed25519 estão em toda parte, e quase nunca com esse nome:

- certificados e, principalmente, os **intermediários** que assinam o seu;
- tokens com o algoritmo `ES256` ou `EdDSA`;
- chaves de SSH, assinatura de commits, de pacotes e de imagens;
- **passkeys**, que em geral usam P-256;
- aplicativos móveis e chaves em hardware;
- cópias de segurança cujas chaves foram embrulhadas com uma curva.

### Três filas, e não uma

```python
from datetime import date

def fila(item):
    if item["algoritmo"] in {"DSA", "DH antigo", "emparelhamento"}:
        return 0, "mitigar já"
    if item.get("quebra_em"):
        return 1, f"trocar antes de {item['quebra_em']:%d/%m/%Y}"
    if item["protege"] == "sigilo" and item["anos"] >= 5 and not item.get("hibrido"):
        return 2, "híbrido com ML-KEM: o que é gravado hoje já corre risco"
    if item["algoritmo"] in {"P-256", "Ed25519"}:
        return 3, "trocar até o fim de 2027"
    return 4, "planejar para antes de 2029"

inventario = [
    dict(nome="site público", algoritmo="P-256", protege="identidade", anos=0, quebra_em=date(2027, 3, 15)),
    dict(nome="túnel entre hospitais", algoritmo="RSA", protege="sigilo", anos=20),
    dict(nome="tokens internos ES256", algoritmo="P-256", protege="identidade", anos=0),
    dict(nome="api com híbrido", algoritmo="X25519", protege="sigilo", anos=20, hibrido=True),
    dict(nome="VPN antiga", algoritmo="DH antigo", protege="sigilo", anos=2),
    dict(nome="assinatura de firmware", algoritmo="P-256", protege="identidade", anos=15),
]
for item in sorted(inventario, key=lambda i: fila(i)[0]):
    print(f"{item['nome']}: {fila(item)[1]}")
```

A ordem não segue o algoritmo. Segue **o que quebra e quando**. E o programa erra em um ponto importante: põe a assinatura de firmware junto dos tokens. Tokens se trocam em um dia; a chave de verificação do firmware está gravada em equipamentos no campo. Quando a troca é lenta, ela **começa** antes, mesmo que o prazo seja o mesmo.

### Trocar por quê

- **Troca de chaves**: X25519 com ML-KEM-768. O NIST sugere o ML-KEM-768 como padrão, e muitas vezes basta atualizar a biblioteca. Onde o híbrido não existir, a Mozilla prefere P-384.
- **Certificados públicos**: ainda não há autoridade pública pós-quântica. Peça uma cadeia sem P-256, como as de P-384 ou RSA. Os navegadores apostam em um formato novo, os certificados em árvore de Merkle, com as primeiras emissões previstas para 2027.
- **Assinaturas internas**, em que você controla os dois lados: ML-DSA-65, ou o par clássico e pós-quântico enquanto bibliotecas amadurecem.
- **Firmware**: dois algoritmos, de famílias diferentes.
- **Passkeys**: não apague nada. A chave é por site, e trocar exige cadastrar de novo. Continuam muito melhores que senhas. Acompanhe o suporte e garanta que o seu servidor aceite novos algoritmos.
- **Emparelhamentos**: procure bibliotecas de provas de conhecimento zero e de assinatura agregada. É a substituição mais difícil, porque a função não tem equivalente direto.

### O erro que a pressa produz

Uma troca apressada causa mais dano que uma criptoanálise que talvez ninguém possa pagar. Três cuidados: nunca desligar a verificação "só durante a migração"; ligar com queda controlada e medir falhas; e recusar qualquer produto milagroso que apareça nesta temporada com um algoritmo próprio.

### Pratique

A diretoria leu a manchete e pergunta: "estamos expostos? Quanto custa resolver até sexta?". Responda em seis frases.

<details><summary>Uma resposta possível</summary>

"Ninguém demonstrou em público uma quebra do que usamos, e nenhum cliente precisa fazer nada hoje. Os governos encurtaram prazos por um motivo que não explicaram por inteiro, e levamos a sério. Há uma data próxima que nos atinge: em 15 de março, o Chrome pode recusar certificados de parte das autoridades; até sexta, saberemos quais dos nossos são. O que protege dados de longo prazo já usa, ou passará a usar até abril, um método que resiste às duas ameaças. O restante cabe no plano de 2027, com duas pessoas, e trago o custo no dia 15. O maior risco no momento é trocar às pressas e derrubar o que funciona." Repare no que ela faz: responde à pergunta, separa o que é nosso do que é do mundo, dá uma data que se pode cobrar e não promete segurança total. Se você ainda não sabe algo, diga quando saberá.

</details>

### Cartões

**P:** Pelo calendário do NIST de dezembro de 2026, quando P-256 e Ed25519 ficam proibidas?
**R:** Depois de 31 de dezembro de 2027, exceto para verificar assinaturas antigas.

**P:** E o RSA?
**R:** Desaconselhado depois de 2028 e, pelo plano, proibido depois de 2032.

**P:** O que o Chrome pretende fazer em 15 de março de 2027?
**R:** Mostrar um aviso de página inteira quando a cadeia pública tiver uma autoridade com P-256.

**P:** O que define a ordem de uma migração criptográfica?
**R:** O que quebra e quando, e quanto demora a troca. Não o nome do algoritmo.

## Caso resolvido: ler uma afirmação extraordinária

Fecha a trilha o exercício que ela inteira prepara: chega uma manchete, você tem uma hora e alguém vai decidir com base no que você disser.

### A situação

29 de novembro de 2026, domingo. Publicações com milhões de leituras dizem que um laboratório de IA "quebrou o RSA-2048". Uma pessoa muito famosa comenta que ouviu isso de algumas pessoas. A diretora manda mensagem: *é verdade? Desligamos algo?*

<details><summary>Pare aqui: quais são seus primeiros quinze minutos?</summary>

Não comece pelas opiniões. Escreva a afirmação em uma frase que possa ser **falsa**: "alguém fatora um número RSA de 2.048 bits". Depois procure o que existiria se fosse verdade: um número público fatorado, um artigo, código, uma nota oficial. Existem desafios públicos com números RSA à espera. Publicar os dois fatores levaria um minuto e encerraria a discussão.

</details>

### Passo 1: qual é a prova possível?

A criptografia tem uma vantagem rara: a prova é barata e dispensa confiança. Dá até para provar sem revelar o método, e qualquer pessoa confere em segundos:

```python
def conferir_fatoracao(n, p, q):
    return 1 < p < n and 1 < q < n and p * q == n

print(conferir_fatoracao(1_022_117, 1009, 1013))
print(conferir_fatoracao(1_022_117, 1, 1_022_117))
```

Quando a prova é fácil e ninguém a mostra, isso pesa. Não encerra o assunto, porque pode haver motivo para o silêncio, como de fato havia para **outra** coisa.

### Passo 2: quanto cada indício vale

Um indício vale pela razão entre a chance de ele aparecer se for verdade e a chance de aparecer se for falso. Repetição do mesmo boato vale quase nada: aparece nos dois casos.

```python
def atualizar(chance, indicios):
    razao = chance / (1 - chance)
    for nome, se_verdade, se_falso in indicios:
        razao *= se_verdade / se_falso
        print(f"  {nome}: {razao / (1 + razao):.2%}")
    return razao / (1 + razao)

print("RSA-2048 quebrado na prática, partindo de 1%")
atualizar(0.01, [
    ("milhões de publicações", 0.9, 0.7),
    ("nenhum número fatorado", 0.3, 0.99),
    ("especialistas negam em público", 0.1, 0.8),
])
print("alguma fraqueza séria achada por IA, partindo de 5%")
atualizar(0.05, [
    ("especialista diz que há um resultado grande", 0.6, 0.05),
    ("nota conjunta de três órgãos", 0.7, 0.02),
    ("os laboratórios confirmam", 0.8, 0.01),
])
```

Os números são **meus**, e outra pessoa usaria outros. O exercício vale por separar as **duas** hipóteses. O boato era falso no que dizia, e apontava para algo verdadeiro ao lado. Quem respondeu só "é mentira" errou a segunda metade.

### Passo 3: a escada da afirmação

Pergunte em que degrau está cada notícia:

1. Boato, sem autor.
2. Alguém com nome afirma, sem mostrar.
3. Artigo público, sem revisão.
4. Conferido por pessoas **independentes**.
5. Demonstrado em tamanho reduzido.
6. Demonstrado em tamanho real.
7. Prático: custo, tempo e acesso ao alcance de alguém.

O HAWK chegou ao quinto degrau. O artigo sobre reticulados está entre o terceiro e o quarto. As fraquezas de dezembro estão no segundo, com nomes de peso assinando. O RSA-2048 nunca saiu do primeiro.

### Passo 4: a decisão não espera o último degrau

Verdade e ação são perguntas diferentes. Nada foi desligado naquele domingo, e estava certo. Mas havia o que fazer, barato e útil em qualquer cenário: listar onde há RSA e curvas, ligar o híbrido onde só faltava atualizar e escolher quem acompanharia o assunto.

A resposta à diretora:

> Não há prova de que o RSA-2048 tenha sido quebrado, e ela seria fácil de mostrar. Não desligamos nada. Há sinais de que algum resultado importante vem aí. Amanhã começo o inventário, que precisaríamos de qualquer forma. Volto a escrever na quarta ou antes, se sair uma nota oficial.

Três dias depois saiu a nota. A resposta **envelheceu bem**, porque dizia o que se sabia, o que não se sabia e quando voltaria.

### O dilema de quem descobre

Coloque-se do outro lado: sua equipe achou uma fraqueza em algo que protege bilhões de conexões. A divulgação coordenada comum dá 90 dias ao fabricante. Aqui não há **um** fabricante, e a correção leva anos.

- **Publicar tudo** permite que todos confiram, e que todos usem.
- **Calar** deixa as pessoas expostas a quem achar o mesmo, sem saber.
- **Avisar sem detalhes**, o caminho escolhido em dezembro, move a migração e pede confiança cega. Engenheiros reclamaram, com razão, de não saber quanto perderam.

Um grupo independente que recebe os detalhes e publica uma **avaliação**, como o CIRG fez com o artigo de novembro, é uma saída intermediária. Há outras: comprometer-se com uma data, publicar a **perda em bits** sem o método, ou resolver em público um desafio de tamanho reduzido.

### Pratique

Escreva a página que você gostaria de encontrar no dia em que sair o próximo "a IA quebrou X". Um modelo de uma folha, para preencher em uma hora.

<details><summary>O que não pode faltar</summary>

A afirmação em uma frase falsificável. Quem afirma, e o que ganha com isso. O **degrau** da escada. Que prova seria fácil de mostrar e não foi. O que exatamente é atingido, com tamanho e versão, e o que **não** é. Clássico ou quântico, prático ou assintótico, com o custo anterior ao lado do novo. O que usamos disso, e onde. O que fazemos hoje que serve em qualquer cenário. O que nos faria mudar de ideia. A data da próxima atualização e quem escreve. Preencha uma vez com o caso de dezembro, para treinar, e guarde: a próxima vez não vai demorar.

</details>

### Cartões

**P:** Qual a primeira pergunta diante de uma afirmação extraordinária em criptografia?
**R:** Que prova seria barata de mostrar se fosse verdade, e se ela foi mostrada.

**P:** Por que milhões de publicações sobre um boato valem pouco como indício?
**R:** Apareceriam quase igualmente se ele fosse falso.

**P:** Um boato pode ser falso e ainda assim informativo?
**R:** Sim. O RSA-2048 não caiu, mas havia um resultado real, sobre outra coisa.

**P:** O que faz uma resposta sob incerteza envelhecer bem?
**R:** Dizer o que se sabe, o que não se sabe e quando haverá nova informação.
