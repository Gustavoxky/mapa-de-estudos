# Inglês para tecnologia

## Um plano para sair do travado

Quem trabalha com tecnologia já lê muito inglês. O que costuma faltar é **produzir**: escrever sem medo e falar sem traduzir palavra por palavra. Esta trilha parte das situações do trabalho, e não da gramática.

### Quatro habilidades, quatro treinos

| Habilidade | Treino que funciona | Onde praticar |
|---|---|---|
| Ler | Ler inteiro antes de procurar palavras | Documentação que você já usa |
| Ouvir | Trechos curtos, repetidos, com texto ao lado | Palestras técnicas |
| Escrever | Escrever, comparar com um modelo, reescrever | Commits, pedidos de revisão |
| Falar | Repetir em voz alta, gravar, ouvir | Sua explicação do próprio trabalho |

Só ler não ensina a falar. Cada habilidade melhora com o uso dela mesma.

### Aprenda blocos, não palavras

Um falante fluente não monta frases do zero. Ele encaixa **blocos prontos**. Guarde a frase inteira, com a situação em que serve:

```en
I'm not sure I follow. Could you walk me through it? {Acho que não entendi bem. Você pode me explicar passo a passo?}
Let me double-check and get back to you. {Vou conferir e te respondo depois.}
It depends on how much traffic we expect. {Depende de quanto tráfego a gente espera.}
```

*Walk me through* é "me explique passo a passo". *Get back to you* é "te respondo depois". Traduzidas palavra por palavra, as duas ficam estranhas; como bloco, resolvem dezenas de reuniões.

### A técnica da sombra

*Shadowing* é repetir junto com o áudio, quase ao mesmo tempo, imitando ritmo e entonação:

1. Ouça a frase uma vez, sem falar.
2. Ouça de novo, lendo o texto.
3. Repita junto com a voz, três vezes.
4. Fale sozinho, sem áudio, e grave.

Os exemplos em inglês desta trilha têm o botão **Ouvir em inglês**. Use o botão **Devagar** nas primeiras vezes.

### Vinte minutos por dia

- **5 min:** cartões da revisão, respondidos em voz alta.
- **10 min:** uma aula ou a repetição de uma aula anterior.
- **5 min:** produza algo. Descreva em inglês o que você fez hoje.

Frequência ganha de volume: cinco dias de vinte minutos rendem mais que um sábado de duas horas.

### Sotaque não é erro

O objetivo é ser entendido, e não parecer nativo. Boa parte das conversas de trabalho em inglês é entre pessoas que não nasceram falando inglês. Clareza, ritmo calmo e frases curtas valem mais que um sotaque perfeito.

### Pratique

Grave um minuto respondendo em inglês: *What do you do, and what are you working on?* {O que você faz e em que está trabalhando?} Não prepare um texto. Guarde a gravação para comparar no fim da trilha.

<details><summary>Um modelo para comparar</summary>

```en
I'm a backend engineer at a logistics company. {Trabalho com engenharia de backend em uma empresa de logística.}
Right now I'm working on our tracking service. We're moving it from polling to events, so customers see updates faster. {No momento, trabalho no nosso serviço de rastreamento. Estamos trocando a consulta periódica por eventos, para os clientes verem as atualizações mais rápido.}
The tricky part is making sure we don't lose events during the switch. {A parte difícil é garantir que nenhum evento se perca durante a troca.}
```

Repare na estrutura: papel, trabalho atual, dificuldade. São três frases curtas, todas no presente. Você pode usar a mesma estrutura em entrevistas e apresentações.

</details>

### Cartões

**P:** Como pedir, em inglês, que alguém explique algo passo a passo?
**R:** “Could you walk me through it?”

**P:** Como dizer “vou verificar e te respondo depois”?
**R:** “Let me double-check and get back to you.”

**P:** O que é shadowing?
**R:** Repetir junto com o áudio, imitando ritmo e entonação.

## Ler documentação com precisão

Em documentação, uma palavra pequena muda o que o sistema garante. Esta aula é sobre as palavras que mais causam erro.

### Os verbos que valem contrato

A RFC 2119 define palavras que muitas especificações usam, em maiúsculas, com sentido exato:

| Palavra | Sentido |
|---|---|
| *must* | Obrigatório |
| *must not* | Proibido |
| *should* | Recomendado: só deixe de fazer com um bom motivo |
| *may* | Opcional |

*You must not* é proibição. *You don't have to* é só falta de obrigação. Confundir os dois inverte o sentido:

```en
You must not retry this request. {Você não pode repetir esta requisição.}
You don't have to retry this request. {Você não precisa repetir esta requisição.}
```

A primeira proíbe tentar de novo. A segunda diz que não é preciso, mas pode.

### Pilhas de substantivos

O inglês técnico empilha substantivos, e o principal é o **último**. Leia de trás para a frente:

- *connection pool size limit*: o limite do tamanho do conjunto de conexões
- *user session token refresh failure*: a falha ao renovar o token da sessão do usuário

### Palavras pequenas que mudam tudo

| Palavra | Sentido | Cuidado |
|---|---|---|
| *unless* | a não ser que | Inverte a condição |
| *otherwise* | caso contrário | Refere-se ao que veio antes |
| *up to* | até, no máximo | Pode ser menos |
| *at least* | no mínimo | *At least once* permite repetição |
| *by default* | por padrão | Dá para mudar |
| *deprecated* | ainda funciona, mas evite | Não é "removido" |
| *eventually* | em algum momento, no fim | Não é "eventualmente" |

*Eventually consistent* não quer dizer "consistente às vezes". Quer dizer que, sem novas escritas, as cópias **acabam** ficando iguais.

### Um método de leitura

1. **Varra** títulos, exemplos e avisos. Decida se é a página certa.
2. Leia o trecho que importa **inteiro**, sem parar nas palavras desconhecidas.
3. Volte e procure só as que se repetem ou que mudam a decisão.
4. Escreva em uma frase o que você entendeu.

Se for usar um tradutor, traduza o parágrafo, e não a palavra solta. E confira os verbos da primeira tabela no original.

### Pratique

Leia e responda: quantas vezes o cliente pode tentar, e o que acontece se não enviar a chave?

```en
Clients may retry a failed request up to three times, unless the response is a 4xx.
Requests should include an idempotency key. Otherwise, a retry may create a duplicate charge.
Keys expire after 24 hours by default.
```

<details><summary>Resposta comentada</summary>

O cliente **pode** tentar de novo, no máximo três vezes, e **não** quando a resposta for da família 4xx: *unless* cria a exceção. A chave é recomendada, mas não obrigatória, por causa de *should*. Sem ela, uma nova tentativa **pode** cobrar duas vezes. O prazo de 24 horas é só o padrão, então confira se alguém mudou.

Em português: os clientes podem repetir uma requisição que falhou até três vezes, a não ser que a resposta seja 4xx. As requisições devem incluir uma chave de idempotência. Caso contrário, uma repetição pode gerar uma cobrança duplicada. As chaves expiram em 24 horas por padrão.

O erro mais comum é ler *may retry* como "deve tentar". É permissão, e não obrigação.

</details>

### Cartões

**P:** Qual a diferença entre “must not” e “don't have to”?
**R:** “Must not” proíbe. “Don't have to” diz que não é obrigatório, mas é permitido.

**P:** O que significa “eventually” em “eventually consistent”?
**R:** Que em algum momento, sem novas escritas, as cópias ficam iguais. Não é “às vezes”.

**P:** Em “connection pool size limit”, qual é a palavra principal?
**R:** A última: “limit”. Leia de trás para a frente.

## Falsos cognatos e erros de brasileiro

Alguns erros vêm direto do português. Como são sempre os mesmos, dá para eliminá-los um a um.

### Palavras que enganam

| Inglês | Significa | Para dizer em inglês |
|---|---|---|
| *actually* | na verdade | atualmente: *currently* |
| *eventually* | no fim, em algum momento | eventualmente: *occasionally* |
| *assume* | supor | assumir uma tarefa: *take on* |
| *realize* | perceber | realizar: *carry out* |
| *pretend* | fingir | pretender: *intend* |
| *support* | dar suporte, aceitar | suportar algo ruim: *put up with* |
| *resume* | retomar | resumir: *summarize* |
| *sensible* | sensato | sensível: *sensitive* |

*Sensitive data* são dados sensíveis. *A sensible default* é um padrão sensato.

### Estruturas que denunciam a tradução

| Evite | Prefira |
|---|---|
| *I have a doubt* | *I have a question* {Tenho uma dúvida} |
| *I have 30 years* | *I'm 30 years old* {Tenho 30 anos} |
| *Explain me this* | *Explain this to me* {Explique isto para mim} |
| *It depends of the case* | *It depends on the case* {Depende do caso} |
| *I am agree* | *I agree* {Eu concordo} |
| *The people is* | *People are* {As pessoas são} |
| *Is slow* | *It is slow* {Está lento} |
| *We discussed about it* | *We discussed it* {Nós discutimos isso} |

A frase em inglês quase sempre precisa de **sujeito**. Onde o português começa com o verbo, coloque *it* ou *there*:

```en
It takes about ten minutes to deploy. {O deploy leva uns dez minutos.}
There are two ways to fix this. {Há duas formas de corrigir isso.}
```

### Palavras sem plural

Estas não ganham "s" nem *an*: *information*, *feedback*, *software*, *hardware*, *advice*, *equipment*. Para contar, use *a piece of*:

```en
I got some useful feedback on the design. {Recebi comentários úteis sobre o projeto.}
That's a good piece of advice. {Esse é um bom conselho.}
```

### Passado simples ou presente perfeito

- **Quando** aconteceu importa: passado simples. *I fixed the bug yesterday.* {Corrigi o defeito ontem.}
- O **resultado agora** importa: presente perfeito. *I've fixed the bug.* {Já corrigi o defeito.}

Com *yesterday*, *last week* ou *in 2024*, use sempre o passado simples. Para algo que começou antes e continua, use *I've worked here for three years* {Trabalho aqui há três anos}, e não *I work here for three years*.

### Pratique

Corrija as quatro frases:

1. *I have a doubt about the API.* {O que se quis dizer: tenho uma dúvida sobre a API.}
2. *Actually we are using version 2, but eventually we use version 1.* {O que se quis dizer: atualmente usamos a versão 2, mas eventualmente usamos a 1.}
3. *Is possible to see the logs?* {O que se quis dizer: é possível ver os logs?}
4. *I work in this team since 2023.* {O que se quis dizer: trabalho neste time desde 2023.}

<details><summary>Correção</summary>

```en
I have a question about the API. {Tenho uma dúvida sobre a API.}
We're currently using version 2, but we occasionally use version 1. {Atualmente usamos a versão 2, mas de vez em quando usamos a versão 1.}
Is it possible to see the logs? {É possível ver os logs?}
I've been on this team since 2023. {Estou neste time desde 2023.}
```

Na primeira, *doubt* existe, mas significa desconfiança: *I have doubts about this design* quer dizer que você não acredita nele. Na última, *since* marca algo que continua até hoje, e por isso pede o presente perfeito.

</details>

### Cartões

**P:** Como se diz “atualmente” em inglês?
**R:** “Currently”. “Actually” é “na verdade”.

**P:** Corrija: “I have a doubt about the API.”
**R:** “I have a question about the API.”

**P:** Corrija: “I work here for three years.”
**R:** “I've worked here for three years.” Começou antes e continua.

## Pronúncia que evita mal-entendidos

Você não precisa apagar o sotaque. Precisa acertar os poucos sons que mudam a palavra e os termos que você diz todo dia.

### Não coloque vogal no fim

Em português, quase toda palavra termina em vogal. Por isso *web* vira "uébi" e *check* vira "tchéqui". Termine na consoante, seco:

```en
web, stack, bug, Git, test, check, patch {web, pilha, defeito, Git, teste, verificação, correção}
```

O mesmo vale para o começo: *Spring*, *stack* e *script* começam com o som de "s", sem "i" antes.

### Os finais em "ed"

São três sons, e só um deles acrescenta uma sílaba:

| Som | Quando | Exemplos |
|---|---|---|
| t | depois de som sem voz | *fixed*, *pushed*, *cached* |
| d | depois de som com voz | *deployed*, *merged*, *failed* |
| id | depois de "t" ou "d" | *tested*, *updated*, *loaded* |

*Cached* tem **uma** sílaba. *Updated* tem três.

### Termos que costumam sair errados

| Palavra | Dica |
|---|---|
| *cache* | Igual a *cash*, dinheiro vivo |
| *queue* | Igual ao nome da letra *Q* |
| *height* | Rima com *night* |
| *width* | Uma sílaba só |
| *suite* | Igual a *sweet* |
| *schema* | Começa com som de "sk" |
| *architecture* | O "ch" tem som de "k" |
| *debt* | O "b" é mudo |
| *hierarchy* | O "ch" tem som de "k" |
| *determine* | O final é "min", e não "main" |

### Sílaba forte

Errar a sílaba forte atrapalha mais que errar um som. Muitas palavras mudam de sentido com ela: como substantivo, a força fica no começo; como verbo, no fim.

```en
We keep a record of every change. {Mantemos um registro de cada mudança.}
Please record the meeting. {Por favor, grave a reunião.}
```

Nestas quatro, a força cai sempre na **segunda** sílaba, ao contrário do que o português sugere:

```en
develop, component, analysis, parameter {desenvolver, componente, análise, parâmetro}
```

### Pares que confundem

O "th" de *think* sai com a ponta da língua entre os dentes. Se for difícil, tudo bem: o contexto ajuda. Mais importante é separar a vogal curta da longa:

```en
ship, sheep {navio ou lançar, ovelha}
live, leave {morar, sair}
fill, feel {preencher, sentir}
```

*Let's ship it* é "vamos lançar". A vogal é curta e relaxada.

### Pratique

Leia em voz alta e grave. Depois ouça o áudio e compare:

```en
We cached the results and pushed the update. {Guardamos os resultados em cache e enviamos a atualização.}
The queue was stuck, so we determined the root cause. {A fila estava travada, então descobrimos a causa raiz.}
The architecture has some tech debt, but the test suite passed. {A arquitetura tem alguma dívida técnica, mas os testes passaram.}
```

<details><summary>O que conferir na gravação</summary>

- *cached* e *pushed*: uma sílaba cada, com final em "t".
- *queue*: uma sílaba, "kiu".
- *stuck*: sem "i" no começo nem no fim.
- *determined*: três sílabas, com a força no meio.
- *debt*: sem o "b".
- *suite*: igual a *sweet*.

Escolha **uma** correção por semana. Tentar corrigir tudo ao mesmo tempo trava a fala.

</details>

### Cartões

**P:** Como se pronuncia “cache”?
**R:** Igual a “cash”.

**P:** Quantas sílabas tem “cached”?
**R:** Uma. O “ed” só vira sílaba depois de som de “t” ou “d”.

**P:** Como se pronuncia “queue”?
**R:** Igual ao nome da letra Q em inglês: “kiu”.

## Commits, issues e pull requests

São os textos em inglês que você mais escreve. São curtos, seguem modelos e ficam registrados por anos.

### O título do commit

A convenção do Git é usar o verbo no **imperativo**. O título completa a frase *If applied, this commit will...* {Se for aplicado, este commit vai...}:

```en
Add retry with backoff to the payment client {Adiciona novas tentativas com espera crescente ao cliente de pagamentos}
Fix crash when the cart is empty {Corrige a falha que ocorre com o carrinho vazio}
Remove unused feature flag {Remove uma chave de funcionalidade sem uso}
```

Evite *Added*, *Fixing* e *Changes*. Diga **o que muda** no título. No corpo, explique o **porquê**.

### Verbos precisos

| Verbo | Quando usar |
|---|---|
| *add* | Algo novo |
| *fix* | Correção de defeito |
| *remove* ou *drop* | Tirar algo |
| *rename* | Só o nome mudou |
| *refactor* | A forma mudou, o comportamento não |
| *prevent* ou *avoid* | Impedir um problema |
| *bump* | Subir a versão de uma dependência |
| *revert* | Desfazer uma mudança anterior |

*Update* e *improve* quase sempre escondem o que mudou. Procure um verbo melhor.

### Relatar um defeito

Quem lê precisa reproduzir. Use quatro partes:

```en
Checkout fails when the coupon has expired {A finalização da compra falha quando o cupom está vencido}

Steps to reproduce: add any item, apply an expired coupon, and click Pay. {Passos para reproduzir: adicione qualquer item, aplique um cupom vencido e clique em Pagar.}
Expected: an error message next to the coupon field. {Esperado: uma mensagem de erro ao lado do campo do cupom.}
Actual: a blank page. The console shows a 500 error. {O que acontece: uma página em branco. O console mostra um erro 500.}
Environment: Chrome on Android, version 2.4.1. It happens every time. {Ambiente: Chrome no Android, versão 2.4.1. Acontece sempre.}
```

Para defeitos que aparecem às vezes, diga a frequência: *It happens intermittently, about once in ten attempts.* {Acontece de forma intermitente, cerca de uma vez a cada dez tentativas.}

### Descrever um pull request

```en
What: Cache product details for five minutes. {O quê: guardar os detalhes do produto em cache por cinco minutos.}
Why: The product page makes the same query on every request, which overloads the database at peak times. {Por quê: a página do produto faz a mesma consulta a cada requisição, o que sobrecarrega o banco nos horários de pico.}
How to test: Open a product twice and check that the second request doesn't hit the database. {Como testar: abra um produto duas vezes e confira que a segunda requisição não chega ao banco.}
Risk: Prices may be up to five minutes old. Checkout still reads the current price. {Risco: os preços podem ter até cinco minutos de atraso. A finalização da compra continua lendo o preço atual.}
```

*Up to five minutes old* é um bloco útil: "com até cinco minutos de atraso".

### Pratique

Reescreva o título e o corpo deste commit: *Fixed some problems in login* {Corrigidos alguns problemas no login}. O que aconteceu: usuários com espaço no fim do e-mail não conseguiam entrar.

<details><summary>Uma boa versão</summary>

```en
Trim whitespace from email on login {Remove espaços das pontas do e-mail no login}

Mobile keyboards often add a trailing space after autocomplete. {Teclados de celular costumam pôr um espaço no fim depois do preenchimento automático.}
The lookup then failed, and users saw "invalid password". {A busca então falhava, e os usuários viam "senha inválida".}
```

O título diz a mudança, com verbo no imperativo. O corpo conta a causa e o que o usuário via. *Trailing space* é o espaço no fim; no começo, seria *leading space*.

</details>

### Cartões

**P:** Em que forma fica o verbo no título de um commit em inglês?
**R:** No imperativo: “Add”, “Fix”, “Remove”.

**P:** Quais são as quatro partes de um bom relato de defeito em inglês?
**R:** “Steps to reproduce”, “Expected”, “Actual” e “Environment”.

**P:** Como se diz “espaço no fim do texto”?
**R:** “Trailing space”. No começo é “leading space”.

## Revisar código sem parecer grosseiro

Em texto não há tom de voz. Uma tradução direta do português pode soar como ordem. A saída é deixar claro o **peso** do comentário e falar do código, nunca da pessoa.

### Suavizar sem esconder

| Direto demais | Melhor |
|---|---|
| *Change this.* {Mude isto.} | *Could we rename this to make the unit clear?* {Podemos renomear isto para deixar a unidade clara?} |
| *This is wrong.* {Isto está errado.} | *I think this breaks when the list is empty.* {Acho que isto quebra quando a lista está vazia.} |
| *Why did you do this?* {Por que você fez isto?} | *What was the reason for doing it this way?* {Qual foi o motivo de fazer assim?} |
| *You forgot the tests.* {Você esqueceu os testes.} | *Could you add a test for the empty case?* {Você pode adicionar um teste para o caso vazio?} |

*Why did you...* soa como cobrança. *What was the reason...* soa como curiosidade. E *we* no lugar de *you* mostra que o código é do time.

### Diga o peso

Muitos times começam o comentário com um rótulo:

```en
Nit: there's an extra blank line here. {Detalhe: há uma linha em branco a mais aqui.}
Question: does this run inside the transaction? {Pergunta: isto roda dentro da transação?}
Suggestion: a dictionary would make this lookup simpler. {Sugestão: um dicionário deixaria esta busca mais simples.}
Blocking: this logs the user's password in plain text. {Impede a aprovação: isto registra a senha do usuário em texto puro.}
```

*Nit* vem de *nitpick*: detalhe pequeno, que não impede a aprovação. Quando algo **precisa** mudar, diga isso com todas as letras. Suavizar um problema de segurança é pior que ser direto.

### Explique o motivo

Um comentário completo tem três partes: o que você viu, por que importa e o que sugere.

```en
This query runs once per item, so a cart with 50 items makes 50 queries. {Esta consulta roda uma vez por item, então um carrinho com 50 itens faz 50 consultas.}
Could we load them all at once? I'm happy to pair on it if that helps. {Dá para carregar todos de uma vez? Posso fazer junto com você, se ajudar.}
```

*I'm happy to...* oferece ajuda sem impor. *Pair on it* é fazer junto.

### Responder a uma revisão

| Situação | Resposta |
|---|---|
| Concordou e corrigiu | *Good catch! Fixed in the last commit.* {Bem observado! Corrigido no último commit.} |
| Não entendeu | *I'm not sure I follow. Do you mean the outer loop?* {Acho que não entendi. Você fala do laço de fora?} |
| Discorda | *I see your point. I kept it because the API returns nulls here. What do you think?* {Entendo o seu ponto. Mantive porque a API devolve nulos aqui. O que você acha?} |
| Fica para depois | *Agreed. I'd rather do it in a follow-up to keep this one small.* {Concordo. Prefiro fazer em uma mudança seguinte, para manter esta pequena.} |

*Good catch* agradece por alguém ter percebido o problema. *Follow-up* é uma mudança seguinte.

### Aprovar

*LGTM* é *looks good to me* {parece bom para mim}. Se puder, acrescente algo específico: *Nice cleanup. The new names make this much easier to follow.* {Boa limpeza. Com os novos nomes, ficou muito mais fácil de entender.}

### Pratique

Transforme em um comentário respeitoso e completo: "Isso está errado, vai dar problema se duas pessoas clicarem ao mesmo tempo."

<details><summary>Uma boa versão</summary>

```en
Blocking: I think there's a race condition here. {Impede a aprovação: acho que há uma condição de corrida aqui.}
If two people click at the same time, both can pass the check before either one saves, and we'd sell the same seat twice. {Se duas pessoas clicarem ao mesmo tempo, as duas podem passar pela verificação antes de qualquer uma gravar, e venderíamos o mesmo lugar duas vezes.}
Could we move the check into the update itself? {Dá para levar a verificação para dentro do próprio update?}
```

O rótulo diz o peso. *I think* não enfraquece a crítica, porque logo depois vem o cenário exato. A pergunta final sugere um caminho e deixa espaço para outro.

</details>

### Cartões

**P:** O que é um comentário “nit” em uma revisão?
**R:** Um detalhe pequeno, que não impede a aprovação. Vem de “nitpick”.

**P:** Como perguntar o motivo de uma escolha sem soar como cobrança?
**R:** “What was the reason for doing it this way?”

**P:** Como agradecer a quem achou um erro no seu código?
**R:** “Good catch!”

## A daily e outras reuniões

A daily é o melhor lugar para começar a falar: dura pouco, se repete todo dia e dá para preparar.

### Uma estrutura para a daily

```en
Yesterday I finished the export endpoint. {Ontem terminei o endpoint de exportação.}
Today I'm going to write the tests and open a pull request. {Hoje vou escrever os testes e abrir um pull request.}
I'm blocked on the staging credentials. Who can help me with that? {Estou parado por falta das credenciais de homologação. Quem pode me ajudar com isso?}
```

Três tempos verbais resolvem quase tudo: passado simples para o que terminou, *I'm going to* para o plano e *I'm still working on* para o que continua.

### Dizer em que pé está

| Frase | Sentido |
|---|---|
| *I'm on track.* | Dentro do prazo |
| *I'm almost done.* | Quase terminando |
| *It's taking longer than I expected.* | Está demorando mais que o previsto |
| *I'm stuck on the login issue.* | Travado no problema do login |
| *I'm blocked by the API team.* | Dependo do time da API |
| *I ran into a problem.* | Topei com um problema |

*Stuck* é não saber como avançar. *Blocked* é depender de outra pessoa.

### Quando você não entendeu

Pedir para repetir é normal. Seja específico, para a pessoa não repetir tudo:

```en
Sorry, I didn't catch the last part. {Desculpe, não peguei a última parte.}
Could you say that again, a bit more slowly? {Você pode repetir, um pouco mais devagar?}
Just to make sure I understood: we ship on Monday, without the export. Is that right? {Só para ter certeza de que entendi: lançamos na segunda, sem a exportação. É isso?}
```

A última é a mais poderosa. Repetir com as suas palavras confirma o entendimento e ajuda quem também não entendeu e ficou quieto.

### Entrar na conversa

Em grupo, esperar uma pausa perfeita é ficar calado. Use uma frase de entrada:

```en
Can I jump in here? {Posso entrar na conversa?}
Sorry to interrupt. I have a quick question. {Desculpe interromper. Tenho uma pergunta rápida.}
Going back to what Priya said about the cache. {Voltando ao que a Priya disse sobre o cache.}
```

Para ganhar tempo para pensar: *Let me think about that for a second.* {Deixe-me pensar nisso um instante.} É melhor que o silêncio.

### Conduzir e encerrar

```en
Let's get started. We have two topics today. {Vamos começar. Temos dois assuntos hoje.}
Let's take this offline, so we don't run over time. {Vamos continuar isso fora da reunião, para não passar do horário.}
So, to recap: Ana will check the logs, and I'll write to the vendor by Friday. {Então, resumindo: a Ana vai conferir os logs, e eu escrevo para o fornecedor até sexta.}
```

*Take this offline* é continuar o assunto fora da reunião. *Run over time* é passar do horário.

### Pratique

Prepare e diga em voz alta, em até 45 segundos: ontem você corrigiu o cálculo do frete; hoje começa a tela de histórico; está demorando mais do que esperava porque falta documentação da API.

<details><summary>Um modelo</summary>

```en
Yesterday I fixed the shipping calculation, and it's already in production. {Ontem corrigi o cálculo do frete, e já está em produção.}
Today I'm starting the order history page. {Hoje começo a página do histórico de pedidos.}
It's taking a bit longer than I expected, because the API isn't documented. {Está demorando um pouco mais do que eu esperava, porque a API não está documentada.}
Does anyone know who owns that service? {Alguém sabe quem é responsável por esse serviço?}
```

*Who owns that service?* é a forma usual de perguntar quem é o responsável. Terminar com uma pergunta direta transforma o relato em pedido de ajuda.

</details>

### Cartões

**P:** Qual a diferença entre “stuck” e “blocked”?
**R:** “Stuck”: você não sabe como avançar. “Blocked”: você depende de outra pessoa.

**P:** Como confirmar em uma reunião o que você entendeu?
**R:** “Just to make sure I understood: … Is that right?”

**P:** O que significa “let's take this offline”?
**R:** Vamos continuar esse assunto fora da reunião.

## Mensagens que recebem resposta

Em times espalhados por fusos diferentes, uma mensagem incompleta custa um dia. Escreva para que a pessoa possa responder **sem perguntar nada**.

### Não mande só "Hi"

```en
Hi Sam! I'm getting a 403 from the billing API in staging. {Oi, Sam! Estou recebendo um 403 da API de cobrança em homologação.}
My token works in production, and I've already checked that it hasn't expired. {Meu token funciona em produção, e já conferi que ele não venceu.}
Do I need a different role for staging? There's no rush, tomorrow is fine. {Preciso de outro papel em homologação? Não tem pressa, pode ser amanhã.}
```

Contexto, o que você já tentou, uma pergunta clara e a urgência. *There's no rush* diz que não é urgente.

### Pedir com o tom certo

Do mais direto ao mais cuidadoso:

| Pedido | Quando |
|---|---|
| *Please review this by Friday.* {Por favor, revise isto até sexta.} | Combinado antes, com prazo |
| *Can you take a look at this?* {Você pode dar uma olhada nisto?} | Colega próximo |
| *Could you take a look when you have a minute?* {Você poderia dar uma olhada quando tiver um minuto?} | Pedido comum |
| *Would you mind taking another look?* {Você se importaria de dar mais uma olhada?} | Quando é um favor maior |

Depois de *would you mind*, o verbo termina em "ing". E a resposta que aceita é *Not at all* {De forma alguma}, porque a pergunta é "você se importa?".

### Prazos sem ambiguidade

- *by Friday*: até sexta. *Until Friday* é outra coisa: algo que continua até sexta.
- *EOD* é *end of day*. Do dia de quem? Inclua o fuso: *by 5 pm UTC*.
- *03/04* é 4 de março para uns e 3 de abril para outros. Escreva *April 3*.
- *Next Friday* confunde até nativos. Prefira a data.

### Cobrar sem irritar

```en
Hi Sam, just following up on this. Do you need anything else from me? {Oi, Sam, passando para saber se há novidade. Você precisa de mais alguma coisa de mim?}
Quick reminder: the certificate expires on Thursday, so we need an answer by Wednesday. {Lembrete rápido: o certificado vence na quinta, então precisamos de uma resposta até quarta.}
```

*Just following up* é o jeito usual de cobrar. A segunda frase mostra a consequência, e por isso funciona melhor.

### Um e-mail curto

```en
Subject: Decision needed by May 12: database upgrade window {Assunto: Decisão necessária até 12 de maio: horário da atualização do banco}

Hi all, {Olá, pessoal,}

We need a two-hour maintenance window to upgrade the database. {Precisamos de uma janela de manutenção de duas horas para atualizar o banco de dados.}
We suggest Sunday, May 18, from 2 am to 4 am UTC. The site will be read-only. {Sugerimos domingo, 18 de maio, das 2h às 4h UTC. O site ficará somente para leitura.}
Please reply by May 12 if this doesn't work for your team. {Respondam até 12 de maio se isso não funcionar para o time de vocês.}

Thanks, {Agradeço,}
Marina {Marina}
```

O assunto já diz a ação e o prazo. A primeira frase traz o pedido, e não a história. Fechos seguros: *Thanks*, *Best* e *Best regards*.

### Pratique

Reescreva: *Hello. The deploy is not working. Can you help me? It is urgent.* {Olá. O deploy não está funcionando. Você pode me ajudar? É urgente.}

<details><summary>Uma boa versão</summary>

```en
Hi Leo, the deploy to production has been failing since 2 pm UTC, and we can't ship a payment fix. {Oi, Leo, o deploy em produção está falhando desde as 14h UTC, e não conseguimos lançar uma correção de pagamentos.}
The error is "permission denied" when it pushes the image. Nothing changed on our side. {O erro é "permissão negada" ao enviar a imagem. Nada mudou do nosso lado.}
Could you check whether the registry credentials were rotated? This is urgent: customers are affected right now. {Você pode verificar se as credenciais do registro foram trocadas? É urgente: há clientes afetados neste momento.}
```

*It is urgent* ganha força com o motivo. A mensagem diz desde quando, qual erro, o que não mudou e o que verificar.

</details>

### Cartões

**P:** Qual a diferença entre “by Friday” e “until Friday”?
**R:** “By Friday” é o prazo máximo. “Until Friday” é algo que continua até sexta.

**P:** Como dizer que algo não é urgente?
**R:** “There's no rush.”

**P:** Como cobrar uma resposta com educação?
**R:** “Just following up on this. Do you need anything else from me?”

## Explicar uma arquitetura

Explicar um sistema em inglês exige poucos verbos e uma ordem clara: do todo para as partes, seguindo o caminho de uma requisição.

### Do geral ao detalhe

```en
At a high level, this system does three things: it takes orders, charges customers, and notifies the warehouse. {Em linhas gerais, este sistema faz três coisas: recebe pedidos, cobra os clientes e avisa o depósito.}
Let me walk you through what happens when someone places an order. {Vou explicar passo a passo o que acontece quando alguém faz um pedido.}
First, the request hits the load balancer, which routes it to one of the API servers. {Primeiro, a requisição chega ao balanceador de carga, que a encaminha a um dos servidores da API.}
The API writes the order to the database and publishes an event. {A API grava o pedido no banco e publica um evento.}
Then a worker picks up the event and charges the card. {Depois, um worker pega o evento e cobra o cartão.}
```

*At a high level* anuncia o resumo. *First*, *then* e *finally* guiam quem ouve.

### Os verbos dos sistemas

| Verbo | O que faz |
|---|---|
| *hits* | Chega a um serviço |
| *routes to* | Encaminha |
| *reads from* e *writes to* | Lê e grava |
| *publishes* e *subscribes to* | Publica e assina eventos |
| *picks up* | Pega da fila |
| *falls back to* | Usa a alternativa quando falha |
| *scales out* | Cresce com mais máquinas |
| *sits in front of* | Fica na frente de |

Use o presente simples para descrever como funciona: *the worker picks up*, e não *the worker is picking up*.

### Falar de trocas

Arquitetura é escolha. Tenha estas estruturas prontas:

```en
The trade-off is that writes are slower, but reads never hit the database. {A troca é que as escritas ficam mais lentas, mas as leituras nunca chegam ao banco.}
We chose a queue over direct calls because the provider is often down. {Preferimos uma fila a chamadas diretas, porque o fornecedor cai com frequência.}
This works well up to about a thousand requests per second. Beyond that, we'd need to shard. {Isso funciona bem até cerca de mil requisições por segundo. Acima disso, precisaríamos dividir os dados.}
```

*Choose A over B* é preferir A a B. *Beyond that* marca o limite.

### Comparar

- *faster than*, *more reliable than*, *not as simple as*
- *twice as fast*: o dobro da velocidade
- *ten times cheaper* aparece muito, mas é ambíguo. Prefira *a tenth of the cost*.

### Números em voz alta

| Escrito | Falado |
|---|---|
| 99.9% | *ninety-nine point nine percent*, ou *three nines* |
| 1,500 | *fifteen hundred*, ou *one thousand five hundred* |
| 200 ms | *two hundred milliseconds* |
| 10x | *ten times* |
| p95 | *p ninety-five* |

Cuidado: em inglês, o **ponto** separa decimais e a **vírgula** separa milhares. É o contrário do português.

### Pratique

Explique em inglês, em até um minuto, um encurtador de links: ele recebe um endereço longo, grava um código curto e redireciona quem acessa. Inclua uma troca.

<details><summary>Um modelo</summary>

```en
At a high level, the service does two things: it creates short links and redirects people to the original address. {Em linhas gerais, o serviço faz duas coisas: cria links curtos e redireciona as pessoas ao endereço original.}
When you submit a link, the API generates a short code and writes both to the database. {Quando você envia um link, a API gera um código curto e grava os dois no banco.}
When someone opens the short link, we look up the code in the cache first and fall back to the database. {Quando alguém abre o link curto, procuramos o código primeiro no cache e, se não achar, recorremos ao banco.}
The trade-off is that, if you edit a link, the old address may live in the cache for a few minutes. {A troca é que, se você editar um link, o endereço antigo pode ficar no cache por alguns minutos.}
We accepted that because reads are far more common than edits. {Aceitamos isso porque as leituras são muito mais comuns que as edições.}
```

Repare que a troca vem com o motivo. *Look up* é consultar algo por uma chave.

</details>

### Cartões

**P:** Como começar uma explicação pelo panorama geral?
**R:** “At a high level, …”

**P:** Como dizer “se falhar, usamos o banco”?
**R:** “We fall back to the database.”

**P:** Em inglês, o que separa os decimais?
**R:** O ponto. A vírgula separa os milhares.

## Discordar, negociar e dizer não

Em muitos times internacionais, ficar em silêncio é lido como concordar. Discordar bem é parte do trabalho.

### Três passos para discordar

1. Mostre que entendeu.
2. Diga a preocupação, com um fato.
3. Proponha ou pergunte.

```en
I see why you want to rewrite it. The current code is hard to change. {Entendo por que você quer reescrever. O código atual é difícil de mudar.}
My concern is that a rewrite would take a quarter, and we'd ship nothing new. {Minha preocupação é que uma reescrita levaria um trimestre, e não lançaríamos nada novo.}
What if we start with the billing module and see how it goes? {E se começarmos pelo módulo de cobrança e virmos como fica?}
```

*I see why* reconhece sem concordar. *My concern is that* é mais preciso que *I don't like it*. *What if we* abre uma alternativa.

### Graus de discordância

| Força | Frase |
|---|---|
| Leve | *I'm not sure about that.* {Não tenho certeza disso.} |
| Média | *I see it differently.* {Vejo de outra forma.} |
| Clara | *I don't think that will work, because...* {Acho que isso não vai funcionar, porque...} |
| Forte | *I strongly disagree with this approach.* {Discordo totalmente desta abordagem.} |

Entenda também o que **ouve**. Principalmente entre britânicos, *That's an interesting idea* {É uma ideia interessante} e *I have a few minor comments* {Tenho alguns comentários pequenos} podem esconder uma objeção séria. Na dúvida, pergunte: *Is this a blocker for you?* {Isto impede você de aprovar?}

### Dizer não a um prazo

"Não dá" fecha a conversa. Ofereça opções:

```en
We can't do all of this by June. {Não conseguimos fazer tudo isso até junho.}
We can ship the import by then, or the whole thing by the end of July. {Podemos lançar a importação até lá, ou tudo até o fim de julho.}
Which one matters more to you? {Qual das duas importa mais para você?}
```

A escolha volta para quem tem o contexto do negócio.

### Estimar com honestidade

```en
My best guess is two to three weeks. {Minha melhor estimativa é de duas a três semanas.}
That assumes the vendor gives us access by Monday. {Isso supõe que o fornecedor nos dê acesso até segunda.}
I'll have a better estimate once I've looked at the data. {Terei uma estimativa melhor depois de olhar os dados.}
```

*My best guess* sinaliza incerteza sem parecer descuido. *That assumes* mostra do que o prazo depende.

### Discordar e seguir

Quando a decisão já foi tomada:

```en
I still have some concerns, but I understand the decision, and I'm on board. {Ainda tenho algumas preocupações, mas entendo a decisão e estou dentro.}
Can we agree on what would make us change course? {Podemos combinar o que nos faria mudar de rumo?}
```

*I'm on board* quer dizer "estou dentro". A pergunta final combina, antes, o sinal para rever a decisão.

### Pratique

O gerente quer lançar na sexta à noite. Você acha arriscado, porque não há ninguém de plantão no fim de semana. Escreva três frases.

<details><summary>Uma boa resposta</summary>

```en
I understand we want this out before the campaign starts on Monday. {Entendo que queremos isso no ar antes de a campanha começar, na segunda.}
My concern is that nobody is on call this weekend, so a problem on Friday night could last until Monday. {Minha preocupação é que não há ninguém de plantão neste fim de semana, então um problema na sexta à noite poderia durar até segunda.}
Could we ship on Thursday morning, or turn it on for 5% of users on Friday and watch it? {Podemos lançar na quinta de manhã, ou ligar para 5% dos usuários na sexta e acompanhar?}
```

A primeira frase mostra o objetivo do outro. A segunda traz um fato, e não uma opinião. A terceira dá duas saídas que atendem ao objetivo. *On call* é estar de plantão.

</details>

### Cartões

**P:** Como apresentar uma preocupação sem atacar a ideia?
**R:** “My concern is that …”, seguido de um fato.

**P:** O que significa “I'm on board”?
**R:** Estou dentro: aceito e apoio a decisão.

**P:** Como dizer de que uma estimativa depende?
**R:** “That assumes …”

## Incidentes: falar sob pressão

Durante um incidente, frases curtas e fatos. Depois dele, um relato que explica sem culpar.

### Avisar

```en
Heads up: checkout is down for some customers. {Atenção: a finalização da compra está fora do ar para alguns clientes.}
We started seeing errors at 14:05 UTC. About 20% of payments are failing. {Começamos a ver erros às 14h05 UTC. Cerca de 20% dos pagamentos estão falhando.}
We're investigating. The next update is in 15 minutes. {Estamos investigando. O próximo aviso sai em 15 minutos.}
```

*Heads up* é "atenção, aviso". Diga o impacto, o que se sabe e **quando** virá a próxima notícia.

### O vocabulário

| Termo | Sentido |
|---|---|
| *outage* | Sistema fora do ar |
| *degraded* | Funcionando mal |
| *to roll back* | Voltar à versão anterior |
| *to mitigate* | Reduzir o impacto |
| *workaround* | Solução provisória |
| *root cause* | Causa raiz |
| *to page someone* | Acionar quem está de plantão |

*Mitigated* não é *resolved*. O primeiro diz que o impacto parou; o segundo, que o problema acabou.

### Separar fato de hipótese

```en
We know that the errors started right after the deploy. {Sabemos que os erros começaram logo depois do deploy.}
We suspect the new connection limit, but we haven't confirmed it yet. {Suspeitamos do novo limite de conexões, mas ainda não confirmamos.}
We've ruled out the payment provider. {Descartamos o provedor de pagamentos.}
```

*Ruled out* é "descartamos". *We suspect* e *it looks like* deixam claro que ainda é uma hipótese.

### Dividir o trabalho

Chame pelo nome e confirme:

```en
Priya, can you roll back the last deploy? {Priya, você pode voltar o último deploy?}
On it. {Pode deixar, estou fazendo.}
Tom, please post an update on the status page and let me know when it's done. {Tom, por favor, publique um aviso na página de status e me avise quando terminar.}
```

*On it* quer dizer "pode deixar, estou fazendo". É a resposta mais útil de um incidente.

### Escrever o relatório depois

O texto fala do **sistema**, no passado, com horários:

```en
At 14:02 UTC, a deploy lowered the connection limit from 100 to 10. {Às 14h02 UTC, um deploy reduziu o limite de conexões de 100 para 10.}
The change passed review because the setting had no description. {A mudança passou na revisão porque a configuração não tinha descrição.}
Alerts fired at 14:05, and we rolled back at 14:21. {Os alertas dispararam às 14h05, e voltamos a versão às 14h21.}
We will add a check that blocks limits below 50. {Vamos adicionar uma verificação que bloqueia limites abaixo de 50.}
```

A voz passiva é útil aqui: *the limit was lowered* {o limite foi reduzido} em vez de *John lowered the limit* {John reduziu o limite}. Mas não a use para esconder: diga **como** o sistema permitiu o erro.

### Pratique

Escreva o primeiro aviso: desde as 9h10 UTC, o login está lento para usuários da Europa; o time suspeita do cache; próximo aviso em 30 minutos.

<details><summary>Um modelo</summary>

```en
Heads up: logins have been slow for users in Europe since 9:10 UTC. {Atenção: o login está lento para usuários da Europa desde as 9h10 UTC.}
We suspect the session cache, but we haven't confirmed it yet. {Suspeitamos do cache de sessões, mas ainda não confirmamos.}
We're looking into it. The next update is in 30 minutes. {Estamos investigando. O próximo aviso sai em 30 minutos.}
```

*Have been slow since* é a forma certa para algo que começou antes e continua. *Are slow since* é uma tradução direta do português. *Look into* é investigar.

</details>

### Cartões

**P:** Qual a diferença entre “mitigated” e “resolved”?
**R:** “Mitigated”: o impacto parou. “Resolved”: o problema acabou.

**P:** Como dizer que uma causa foi descartada?
**R:** “We've ruled it out.”

**P:** O que responder ao assumir uma tarefa durante um incidente?
**R:** “On it.”

## Escrever um documento de decisão

Um bom documento técnico convence quem não estava na conversa. Em inglês, isso pede frases curtas, sujeito claro e a decisão logo no começo.

### A estrutura

| Seção | Responde |
|---|---|
| *Summary* | O que se propõe, em três frases |
| *Context* | Por que agora |
| *Goals and non-goals* | O que entra e o que fica de fora |
| *Proposal* | Como vai funcionar |
| *Alternatives considered* | O que mais foi avaliado, e por que não |
| *Risks* | O que pode dar errado |
| *Open questions* | O que falta decidir |

*Non-goals* não são objetivos ruins. São coisas razoáveis que você decidiu **não** fazer agora.

### Comece pela decisão

```en
We propose moving image processing to a queue. {Propomos levar o processamento de imagens para uma fila.}
Today, uploads fail when processing takes more than 30 seconds, which happens in 4% of cases. {Hoje, os envios falham quando o processamento passa de 30 segundos, o que acontece em 4% dos casos.}
With a queue, the upload returns right away, and the image appears within a minute. {Com uma fila, o envio responde na hora, e a imagem aparece em até um minuto.}
```

O padrão é proposta, problema com número e resultado.

### Frases mais curtas

O português aceita frases longas. Em inglês técnico, uma ideia por frase:

| Longo | Curto |
|---|---|
| *in order to* {a fim de} | *to* |
| *due to the fact that* {devido ao fato de que} | *because* |
| *at this point in time* {neste momento} | *now* |
| *has the ability to* {tem a capacidade de} | *can* |
| *it is important to note that* {é importante notar que} | corte |

E prefira a voz ativa quando o responsável importa: *The API validates the file* {A API valida o arquivo}, e não *The file is validated* {O arquivo é validado}.

### Ligar as ideias

| Função | Conectores |
|---|---|
| Contraste | *however*, *but*, *although* |
| Causa | *because*, *since* |
| Consequência | *so*, *therefore*, *as a result* |
| Exemplo | *for example*, *such as* |
| Condição | *if*, *unless*, *as long as* |

*However* no começo da frase pede vírgula: *However, this adds latency.* {No entanto, isso aumenta a latência.}

### Descartar alternativas com respeito

```en
We considered increasing the timeout. It is simpler, but users would still wait, and mobile connections drop. {Consideramos aumentar o tempo limite. É mais simples, mas os usuários continuariam esperando, e conexões de celular caem.}
We also looked at a managed service. It would work, but it costs three times more at our volume. {Também avaliamos um serviço gerenciado. Funcionaria, mas custa três vezes mais no nosso volume.}
```

Mostre a vantagem de cada alternativa antes do motivo. Isso dá confiança em quem lê.

### Usar IA para revisar

Escreva você e peça revisão, e não o texto pronto. Um pedido que ajuda a aprender:

```en
Fix grammar and unnatural phrasing in this text. Keep my structure and meaning. {Corrija a gramática e as frases pouco naturais deste texto. Mantenha a minha estrutura e o sentido.}
Then list the three most important corrections and explain each one. {Depois, liste as três correções mais importantes e explique cada uma.}
```

Não cole dados de clientes ou segredos em ferramentas que a sua empresa não aprovou.

### Pratique

Corte pela metade: *Due to the fact that the current system does not have the ability to process more than 100 files at the same time, it is important to note that we need to make a change in order to support growth.* {Devido ao fato de que o sistema atual não tem a capacidade de processar mais de 100 arquivos ao mesmo tempo, é importante notar que precisamos fazer uma mudança a fim de acompanhar o crescimento.}

<details><summary>Uma boa versão</summary>

```en
The current system can't process more than 100 files at once. We need to change it to support growth. {O sistema atual não consegue processar mais de 100 arquivos ao mesmo tempo. Precisamos mudá-lo para acompanhar o crescimento.}
```

De 40 palavras para 19, sem perder informação. Ainda dá para melhorar trocando *growth* por um número: *We expect 300 by December.* {Esperamos 300 até dezembro.}

</details>

### Cartões

**P:** O que são “non-goals” em um documento de projeto?
**R:** Coisas razoáveis que se decidiu não fazer agora.

**P:** Qual a forma curta de “due to the fact that”?
**R:** “Because”.

**P:** Em que ordem apresentar uma alternativa descartada?
**R:** Primeiro a vantagem, depois o motivo de não escolher.

## Entrevista: contar a sua história

A entrevista comportamental avalia como você trabalha. As perguntas se repetem, então prepare **histórias**, e não respostas.

### Apresentar-se em um minuto

*Tell me about yourself* {Fale sobre você} não pede a sua biografia. Use presente, passado e futuro:

```en
I'm a backend engineer with six years of experience, mostly in payments. {Trabalho com engenharia de backend há seis anos, a maior parte em pagamentos.}
At my current company, I led the move to a new provider, which cut failed payments by a third. {Na minha empresa atual, liderei a mudança para um novo provedor, que reduziu em um terço os pagamentos com falha.}
Now I'm looking for a team where I can work on larger systems, and that's what caught my attention here. {Agora procuro um time em que eu possa trabalhar com sistemas maiores, e foi isso que me chamou a atenção aqui.}
```

*Cut by a third* é reduzir em um terço. *Cut to a third* seria reduzir **a** um terço.

### O método STAR

| Parte | O que dizer | Tempo |
|---|---|---|
| *Situation* | O contexto, em duas frases | 15% |
| *Task* | A sua responsabilidade | 10% |
| *Action* | O que **você** fez | 60% |
| *Result* | O resultado, com número, e o que aprendeu | 15% |

### Eu ou nós

Brasileiros costumam dizer *we* por modéstia, e o entrevistador fica sem saber o que você fez. Separe os papéis:

```en
We decided as a team to split the service. {Decidimos, como time, dividir o serviço.}
I designed the migration, and I wrote the script that compared both versions. {Eu projetei a migração e escrevi o script que comparava as duas versões.}
```

### Verbos fortes no passado

| Em vez de | Diga |
|---|---|
| *I helped with* {Ajudei com} | *I built* {Construí}, *I designed* {Projetei} |
| *I was responsible for* {Eu era responsável por} | *I led* {Liderei}, *I owned* {Era minha responsabilidade} |
| *I did a change that improved* {Fiz uma mudança que melhorou} | *I reduced* {Reduzi}, *I increased* {Aumentei} |

Use só o que for verdade. Uma pergunta de aprofundamento desmonta o exagero em segundos.

### A pergunta sobre falhas

```en
I once shipped a change without checking how it behaved with old data, and it broke reports for two days. {Uma vez lancei uma mudança sem conferir como ela se comportava com dados antigos, e ela quebrou os relatórios por dois dias.}
I told the team right away, fixed the data, and wrote a check that runs before every release. {Avisei o time na hora, corrigi os dados e escrevi uma verificação que roda antes de cada lançamento.}
Since then, we haven't had that problem again. {Desde então, não tivemos mais esse problema.}
```

Escolha uma falha real, assuma a sua parte e termine com o que mudou.

### Perguntar no final

```en
What does success look like in the first six months? {O que é ter sucesso nos primeiros seis meses?}
How does the team decide what to work on? {Como o time decide no que trabalhar?}
What's the hardest part of this job? {Qual é a parte mais difícil deste trabalho?}
```

### Pratique

Responda em voz alta, em até dois minutos: *Tell me about a time you disagreed with a teammate.* {Conte uma vez em que você discordou de um colega.} Grave e marque o tempo de cada parte.

<details><summary>Um exemplo completo</summary>

```en
Last year, a teammate wanted to cache customer balances to speed up the home page. {No ano passado, um colega queria guardar o saldo dos clientes em cache para acelerar a página inicial.}
I owned the billing service, so an old balance would have been my problem. {Eu era responsável pelo serviço de cobrança, então um saldo desatualizado seria problema meu.}
I was worried about showing wrong numbers, but I didn't want to just say no. So I measured it. The slow part was actually a missing index. {Eu tinha receio de mostrar números errados, mas não queria só dizer não. Então medi. Na verdade, a parte lenta era um índice que faltava.}
I shared the numbers with him and suggested we try the index first. He agreed, and we did it together. {Mostrei os números a ele e sugeri tentarmos o índice primeiro. Ele concordou, e fizemos juntos.}
The page went from two seconds to 200 milliseconds, and we didn't need the cache. I learned to bring data early, before the discussion gets personal. {A página passou de dois segundos para 200 milissegundos, e não precisamos do cache. Aprendi a trazer dados cedo, antes que a discussão vire pessoal.}
```

A história mostra respeito pelo colega, uma ação concreta e um número. Observe que *actually* aparece com o sentido certo: "na verdade".

</details>

### Cartões

**P:** O que significa a sigla STAR em entrevistas?
**R:** “Situation, Task, Action, Result”: situação, responsabilidade, ação e resultado.

**P:** Qual a diferença entre “cut by a third” e “cut to a third”?
**R:** “By”: diminuiu um terço. “To”: sobrou só um terço.

**P:** Por que evitar “we” ao contar o que você fez?
**R:** Porque o entrevistador não descobre qual foi a sua parte.

## Entrevista técnica: pensar em voz alta

Na entrevista técnica, o silêncio esconde o seu raciocínio. Você não precisa de inglês perfeito, e sim de um **roteiro de fala** que se repete em qualquer problema.

### Entender o problema

```en
Let me make sure I understand the problem. {Quero ter certeza de que entendi o problema.}
Can I assume the input fits in memory? {Posso supor que a entrada cabe na memória?}
What should happen if the list is empty? {O que deve acontecer se a lista estiver vazia?}
Let me go through a small example first. {Vou passar por um exemplo pequeno primeiro.}
```

*Can I assume* é a pergunta mais útil da entrevista. Aqui *assume* tem o sentido correto: supor.

### Dizer o plano antes de escrever

```en
The simplest approach is to compare every pair, but that's quadratic. {A abordagem mais simples é comparar todos os pares, mas isso é quadrático.}
We can do better with a hash map, which gives us linear time at the cost of extra memory. {Dá para melhorar com um dicionário, que nos dá tempo linear ao custo de memória extra.}
Does that sound good, or would you like me to explore something else? {Parece bom, ou você prefere que eu explore outra coisa?}
```

| Escrito | Falado |
|---|---|
| O(n) | *O of n*, ou *linear* |
| O(n²) | *O of n squared*, ou *quadratic* |
| O(log n) | *O of log n*, ou *logarithmic* |
| `a[i]` | *a at i*, ou *a sub i* |
| `x != y` | *x is not equal to y* {x é diferente de y} |
| `i += 1` | *increment i* |

### Narrar enquanto escreve

```en
I'll start with the main function and fill in the helper later. {Vou começar pela função principal e completar a auxiliar depois.}
Here I'm keeping track of the last position of each character. {Aqui estou guardando a última posição de cada caractere.}
This loop runs until the two pointers meet. {Este laço roda até os dois ponteiros se encontrarem.}
```

*Keep track of* é acompanhar ou registrar. Não narre cada letra. Diga a **intenção** de cada bloco.

### Quando travar

```en
I'm stuck on how to handle duplicates. Let me think out loud. {Travei em como tratar as repetições. Vou pensar em voz alta.}
I could sort the list first, but I'd lose the original order. {Eu poderia ordenar a lista primeiro, mas perderia a ordem original.}
Am I on the right track? {Estou no caminho certo?}
```

*Am I on the right track?* é "estou no caminho certo?". Pedir uma direção é melhor que cinco minutos calado.

### Testar e encerrar

```en
Let me trace through this with the example. {Vou seguir o código passo a passo com o exemplo.}
I see a bug: this fails when there's only one element. Let me fix that. {Vi um defeito: isto falha quando há só um elemento. Vou corrigir.}
If I had more time, I'd add tests for very large inputs. {Se eu tivesse mais tempo, adicionaria testes para entradas muito grandes.}
```

*Trace through* é seguir o código passo a passo, com valores. Achar o próprio erro conta a favor.

### Projeto de sistemas

```en
Before I draw anything, I'd like to agree on the scope. {Antes de desenhar qualquer coisa, gostaria de combinar o escopo.}
How many users do we expect, and is it read-heavy or write-heavy? {Quantos usuários esperamos? E há mais leituras ou mais escritas?}
Let me do a rough estimate. {Vou fazer uma estimativa aproximada.}
I'd like to go deeper into the feed, unless you'd rather focus on storage. {Gostaria de aprofundar o feed, a não ser que você prefira focar no armazenamento.}
```

*Read-heavy* é um sistema com muito mais leituras que escritas. *Rough estimate* é uma conta aproximada.

### Pratique

Escolha um dos exercícios de algoritmos deste site e resolva-o falando em inglês, com gravação. Depois confira: você disse o plano antes de escrever? Falou a complexidade? Testou com um exemplo?

<details><summary>Um roteiro para "maior soma de k valores seguidos"</summary>

```en
So I need the largest sum of k consecutive values. Can the numbers be negative? OK. {Então preciso da maior soma de k valores consecutivos. Os números podem ser negativos? Certo.}
The simplest approach is to add up every window, which takes n times k. {A abordagem mais simples é somar cada janela, o que leva n vezes k.}
But when the window moves, only two values change: one comes in and one goes out. {Mas, quando a janela anda, só dois valores mudam: um entra e um sai.}
So I can keep a running sum and update it in constant time. That's linear overall. {Então posso manter uma soma corrente e atualizá-la em tempo constante. No total, é linear.}
Let me start with the first window, not with zero, because the values may be negative. {Vou começar com a primeira janela, e não com zero, porque os valores podem ser negativos.}
Let me trace through the example: 3, 6, 6, 4. The answer is 6. {Vou seguir o exemplo passo a passo: 3, 6, 6, 4. A resposta é 6.}
```

*Running sum* é a soma que você vai atualizando. Agora ouça de novo a gravação da primeira aula e compare com esta.

</details>

### Cartões

**P:** Como pedir confirmação de uma suposição na entrevista técnica?
**R:** “Can I assume …?”

**P:** Como se lê O(n²) em voz alta?
**R:** “O of n squared”, ou “quadratic”.

**P:** Como perguntar se você está no caminho certo?
**R:** “Am I on the right track?”

## Conduzir uma revisão de arquitetura

Em português, você conduz uma discussão técnica quase sem pensar. Em inglês, a energia vai para as palavras, e a condução some: quem fala mais rápido decide. A saída é ter prontas as frases de **conduzir**, que são poucas e se repetem, e gastar o esforço no conteúdo.

### Abrir dizendo o que se decide

Uma revisão sem pergunta vira aula. Diga na primeira frase qual decisão sai dali e qual não sai:

```en
Thanks for joining. By the end of this hour, we need to decide whether to split the orders database. {Agradeço a presença. Até o fim desta hora, precisamos decidir se dividimos o banco de pedidos.}
How we migrate is out of scope today. {Como migrar está fora do escopo de hoje.}
I'll assume everyone has read the doc. Let's take two minutes for clarifying questions, and then go straight to the risks. {Vou supor que todos leram o documento. Vamos tirar dois minutos para dúvidas de entendimento e depois ir direto aos riscos.}
```

*Clarifying questions* são dúvidas para entender, e não objeções. Separar as duas coisas evita que a primeira crítica engula a reunião.

### Cortar desvios sem cortar a pessoa

O padrão tem três partes: valor, motivo, destino.

```en
That's a real problem, and I don't want to lose it. {Esse é um problema de verdade, e não quero que se perca.}
It doesn't change today's decision, though. {Mas ele não muda a decisão de hoje.}
Let me put it in the parking lot, and we'll pick it up on Thursday. {Vou anotá-lo para depois, e o retomamos na quinta.}
```

*Parking lot* é a lista de assuntos adiados. Só funciona se você **voltar** a ela. Da terceira vez que nada volta, as pessoas passam a insistir na hora.

Cuidado com *to table*: nos Estados Unidos, *let's table this* quer dizer "vamos adiar isto". No Reino Unido, é o contrário: "vamos pôr isto em discussão". Prefira *let's postpone this* {vamos adiar isto}.

### Transformar opinião em critério

| O que a pessoa diz | O que você pergunta |
|---|---|
| *I don't like it.* {Não gosto disso.} | *What would break first?* {O que quebraria primeiro?} |
| *It won't scale.* {Não vai escalar.} | *At what load, roughly?* {Com que carga, mais ou menos?} |
| *We tried that before.* {Já tentamos isso.} | *What was different then?* {O que era diferente na época?} |
| *Everyone uses this.* {Todo mundo usa isto.} | *Which of our constraints does it solve?* {Qual das nossas restrições ele resolve?} |

São perguntas curtas, sem *why*. Um *why did you* {por que você} soa como cobrança mesmo quando é curiosidade. *What* e *how* pedem o mesmo sem acusar.

### Dar a palavra a quem ficou quieto

Silêncio não é concordância. Mas *Does anyone disagree?* {Alguém discorda?} quase nunca recebe resposta. Pergunte com nome, com aviso e com uma saída:

```en
Mei, you've run this kind of migration before. I'd like to hear from you in a minute, if you're up for it. {Mei, você já fez esse tipo de migração. Queria ouvir você daqui a pouco, se topar.}
Before we close, what's the strongest argument against this plan? {Antes de fechar, qual é o argumento mais forte contra este plano?}
```

A segunda pergunta supõe que o argumento **existe**. Quem responde ajuda o grupo, em vez de atrapalhar.

### Fechar a decisão

A parte mais esquecida. Diga a decisão em voz alta, registre a discordância e combine o que faria mudar:

```en
Here's what I'm hearing: we split orders by region, starting with Brazil. {O que entendi foi isto: dividimos os pedidos por região, começando pelo Brasil.}
Tom disagrees, because it makes global reports harder. I'll write that down as a known cost. {Tom discorda, porque isso dificulta os relatórios globais. Vou registrar como um custo conhecido.}
We'll revisit this if the reports take more than an hour to run. {Vamos rever a decisão se os relatórios passarem de uma hora para rodar.}
Can everyone live with that? {Todos conseguem conviver com isso?}
```

*Can everyone live with that?* pede menos que *Does everyone agree?* {Todos concordam?}, e recebe respostas mais honestas. *Revisit* é voltar ao assunto; não quer dizer desfazer.

### A ata que serve para alguma coisa

| Fraca | Boa |
|---|---|
| *We should look into reports.* {Deveríamos ver os relatórios.} | *Tom will measure the three slowest reports by June 12.* {Tom vai medir os três relatórios mais lentos até 12 de junho.} |
| *It was decided to split.* {Foi decidido dividir.} | *Decision: split orders by region. Owner: Mei.* {Decisão: dividir os pedidos por região. Responsável: Mei.} |

Toda ação tem uma pessoa, um verbo e uma data. *We* não é uma pessoa.

### Pratique

Faltam dez minutos. Duas pessoas discutem o nome de uma tabela, e a decisão principal continua aberta. O que você diz, em até quatro frases?

<details><summary>Uma boa resposta</summary>

```en
I'm going to stop us here, because we have ten minutes left and one decision to make. {Vou parar por aqui, porque temos dez minutos e uma decisão a tomar.}
Naming is easy to change later. Can you two settle it in the doc by tomorrow? {O nome é fácil de mudar depois. Vocês dois resolvem no documento até amanhã?}
Back to the main question: do we split by region or by customer? {Voltando à questão principal: dividimos por região ou por cliente?}
Ana, you were leaning towards region. What would change your mind? {Ana, você tendia para região. O que faria você mudar de ideia?}
```

Você interrompe com um motivo que vale para todos: o tempo. O desvio ganha dono e prazo. E a retomada é uma pergunta fechada, dirigida a alguém. *I'm going to stop us here* usa *us*, e não *you*: ninguém leva a bronca sozinho. *To lean towards* é tender para.

</details>

### Cartões

**P:** Por que evitar “let's table this” em times internacionais?
**R:** Nos Estados Unidos é adiar; no Reino Unido é pôr em discussão. Use “let's postpone this”.

**P:** Como fechar uma decisão sem exigir concordância total?
**R:** “Can everyone live with that?”

**P:** Que pergunta traz objeções melhor que “Does anyone disagree?”?
**R:** “What's the strongest argument against this plan?”

## Falar com a diretoria

Quem é da área técnica conta a história na ordem em que ela aconteceu. A diretoria quer a ordem inversa: a conclusão, o preço e o que você precisa dela. Em uma segunda língua, começar pelo fim também protege você: se cortarem a sua fala, o essencial já foi dito.

### Os primeiros vinte segundos

```en
The short version: we need to delay the launch by two weeks, and I need your approval today. {Em resumo: precisamos adiar o lançamento em duas semanas, e preciso da sua aprovação hoje.}
If we ship on June 1, about one in fifty payments could fail. {Se lançarmos em 1º de junho, cerca de um em cada cinquenta pagamentos pode falhar.}
I can go into the details, but that's the decision. {Posso entrar nos detalhes, mas a decisão é essa.}
```

*The short version* avisa que vem a conclusão. Pedido, consequência e oferta de detalhe, nessa ordem.

### Traduzir o técnico em consequência

Não simplifique demais, a ponto de ficar falso. Troque o **mecanismo** pelo **efeito**:

| O que você pensa | O que você diz |
|---|---|
| *The queue has no backpressure.* {A fila não tem controle de vazão.} | *On a busy day, orders could pile up for hours.* {Em um dia cheio, os pedidos podem se acumular por horas.} |
| *We have a lot of tech debt.* {Temos muita dívida técnica.} | *Every new feature takes about twice as long as it did last year.* {Cada função nova leva cerca do dobro do tempo do ano passado.} |
| *It's a single point of failure.* {É um ponto único de falha.} | *If that one server stops, we can't take orders.* {Se aquele servidor parar, não recebemos pedidos.} |

A segunda coluna precisa ser **verdade medida**. *Twice as long* sem dado por trás é a frase que voltará em três meses para cobrar você.

### Dizer o quanto você sabe

O português resolve incerteza com o tom de voz. No inglês profissional, ela vai no verbo e no número:

| Certeza | Frase |
|---|---|
| Medido | *We measured this last week.* {Medimos isso na semana passada.} |
| Provável | *We expect it to take six weeks.* {Esperamos que leve seis semanas.} |
| Dividido | *It could go either way.* {Pode ir para qualquer lado.} |
| Fraco | *This is an early guess, and it will change.* {Este é um palpite inicial, e vai mudar.} |

Evite *probably* {provavelmente} sozinho em decisões caras. Pessoas diferentes leem a mesma palavra com chances bem diferentes. Prefira *about 70%, based on the last four launches* {cerca de 70%, com base nos últimos quatro lançamentos}.

### Prometer só o que você controla

*We'll be done by March* {Terminaremos até março} é um compromisso. *We're aiming for March* {Nossa meta é março} é uma intenção. Quem ouve muitas vezes anota os dois do mesmo jeito, então diga a diferença:

```en
March 15 is a target, not a commitment. {15 de março é uma meta, e não um compromisso.}
I can commit to the first region by then. {Consigo me comprometer com a primeira região até lá.}
I'll tell you by February 20 if the rest is at risk. {Aviso você até 20 de fevereiro se o resto estiver em risco.}
```

A última linha vale mais que a data. Ela promete um **aviso**, e isso está sob o seu controle.

### Dar uma má notícia

```en
I have bad news about the migration, and a plan. {Tenho uma má notícia sobre a migração e um plano.}
We found a problem that adds about $80,000 and one month. {Encontramos um problema que acrescenta cerca de 80 mil dólares e um mês.}
We should have caught it in the review in April. We didn't. {Deveríamos ter percebido na revisão de abril. Não percebemos.}
We have two options, and I recommend the first. {Temos duas opções, e recomendo a primeira.}
```

Não comece com *Unfortunately, due to some unforeseen circumstances* {Infelizmente, devido a circunstâncias imprevistas}. Quem ouve percebe o rodeio e fica esperando a pancada. Dizer *bad news* logo de saída tira a surpresa e deixa atenção para o plano.

### Frases que custam caro

| Evite | Por quê | Diga |
|---|---|---|
| *It's impossible.* {É impossível.} | Encerra a conversa, e às vezes é só caro | *It would take a year and four people.* {Levaria um ano e quatro pessoas.} |
| *As I already said* {Como eu já disse} | Soa como irritação | *The key point is* {O ponto principal é} |
| *There's no risk.* {Não há risco.} | Nunca é verdade | *The main risk is* {O principal risco é} |
| *I think maybe we could possibly* {Acho que talvez pudéssemos} | Três dúvidas em uma frase | *I recommend* {Recomendo} |

### Pratique

A diretora financeira pergunta: *Why are we paying for two databases?* {Por que estamos pagando por dois bancos de dados?} A verdade: a migração atrasou, os dois rodam juntos até setembro, custam 9 mil dólares a mais por mês, e desligar antes arriscaria perder pedidos. Responda em até quatro frases.

<details><summary>Uma boa resposta</summary>

```en
Because we're in the middle of a move, and we need both until September. {Porque estamos no meio de uma mudança, e precisamos dos dois até setembro.}
It costs an extra $9,000 a month. {Isso custa 9 mil dólares a mais por mês.}
We planned to finish in June, and we're late. {Planejamos terminar em junho, e estamos atrasados.}
Turning the old one off now would save about $27,000, but we could lose orders, so I don't recommend it. {Desligar o antigo agora economizaria cerca de 27 mil dólares, mas poderíamos perder pedidos, então não recomendo.}
```

A resposta começa por *because* e cabe em uma frase. O atraso aparece sem desculpa e sem drama. E a alternativa vem com o valor e o risco, para a decisão ser dela. O número de 27 mil supõe três meses restantes: confira o seu antes de falar.

</details>

### Cartões

**P:** Como anunciar que a conclusão vem primeiro?
**R:** “The short version: …”

**P:** Qual a diferença entre “a target” e “a commitment”?
**R:** “Target” é uma meta; “commitment” é um compromisso que será cobrado.

**P:** Que promessa fazer quando a data é incerta?
**R:** A data em que você avisará se houver risco: “I'll tell you by … if this is at risk.”

## Conversas difíceis: feedback e desempenho

Em uma segunda língua, conversas difíceis dão errado por dois caminhos. Ou você suaviza tanto que a pessoa sai sem saber que havia um problema, ou traduz ao pé da letra e soa muito mais duro do que queria.

### Fato, efeito, pedido

```en
In yesterday's review, you interrupted Lena three times. {Na revisão de ontem, você interrompeu a Lena três vezes.}
She stopped sharing her concerns, and we missed a problem she had seen. {Ela parou de dizer o que a preocupava, e deixamos passar um problema que ela tinha visto.}
Next time, please let her finish before you respond. {Da próxima vez, por favor, deixe ela terminar antes de responder.}
How did you see it? {Como você viu isso?}
```

O fato é algo que uma câmera gravaria. O efeito explica por que importa. O pedido diz o que fazer. A pergunta abre espaço para o que você não sabe, e **precisa ser sincera**.

### Troque o rótulo pelo que aconteceu

| Rótulo | O que aconteceu |
|---|---|
| *You're careless.* {Você é descuidado.} | *The last three releases went out without tests.* {Os três últimos lançamentos saíram sem testes.} |
| *You never answer.* {Você nunca responde.} | *I asked on Monday and Wednesday, and I didn't hear back.* {Perguntei na segunda e na quarta, e não tive resposta.} |
| *You're not a team player.* {Você não joga em equipe.} | *You merged the change while Ravi's comments were still open.* {Você integrou a mudança com os comentários do Ravi ainda abertos.} |

*Always* e *never* convidam a pessoa a procurar a única exceção, e a conversa passa a ser sobre ela.

### Palavras que pesam mais do que parecem

- *You must* {você tem que} soa como ordem ou ameaça. Use *I need you to* {preciso que você}: é firme sem ser hostil.
- *You should have* {você deveria ter} é uma acusação sobre o passado. Use *next time* {da próxima vez}.
- *I'm disappointed in you* {você me decepcionou} julga a pessoa. *I expected this to be done on Friday* {eu esperava isto pronto na sexta} fala do trabalho.
- *With all due respect* {com todo o respeito} costuma anunciar o contrário.

No outro extremo, *it would be nice if you could maybe* {seria bom se você talvez pudesse} apaga o pedido. Se algo é obrigatório, diga: *This isn't optional* {Isto não é opcional}.

### Quando o desempenho está abaixo

A pessoa precisa sair sabendo a gravidade. Diga a palavra:

```en
I want to be clear, because I'd rather you hear this from me now than be surprised later. {Quero deixar claro, porque prefiro que você ouça isto de mim agora a ter uma surpresa depois.}
Your work is currently below what we expect at the senior level. {Seu trabalho está, neste momento, abaixo do que esperamos no nível sênior.}
Specifically, two of your last four projects were a month late, and I found out after the date had passed. {Especificamente, dois dos seus quatro últimos projetos atrasaram um mês, e eu soube depois que a data já tinha passado.}
By the end of July, I need to see you raise delays at least a week before the date. {Até o fim de julho, preciso ver você avisar sobre atrasos pelo menos uma semana antes da data.}
What's getting in the way? {O que está atrapalhando?}
```

Repare em *currently*: "neste momento", e não "atualmente" no sentido de definitivo. *To raise* aqui é trazer o assunto. A pergunta final procura a causa: pode ser saúde, escopo confuso ou um problema que você criou.

Antes de uma conversa que possa afetar o emprego de alguém, fale com o RH da empresa. As regras mudam conforme o país, e frase de aula não substitui orientação.

### Confirmar que foi entendido

*Do you understand?* {Você entendeu?} soa como repreensão e só recebe *yes*. Assuma a responsabilidade pela clareza:

```en
I want to check that I explained this well. What are you taking away from this conversation? {Quero ver se expliquei bem. O que você está levando desta conversa?}
```

### Receber crítica sem se defender

```en
Thank you for telling me. Can you give me an example, so I can recognize it? {Agradeço por me dizer. Você pode me dar um exemplo, para eu reconhecer quando acontecer?}
I need some time to think about it. Can we talk again on Thursday? {Preciso de um tempo para pensar. Podemos conversar de novo na quinta?}
I see part of it differently, but you're right about the deadline. {Vejo parte disso de outra forma, mas você tem razão sobre o prazo.}
```

Pedir tempo é legítimo, ainda mais fora da sua língua. O que quebra a confiança é pedir e não voltar.

### Pratique

Uma pessoa excelente no código responde a colegas com frases como *Did you even read the docs?* {Você ao menos leu a documentação?} Duas pessoas novas pararam de perguntar no canal. Escreva a abertura da conversa.

<details><summary>Uma boa abertura</summary>

```en
I'd like to talk about how you answer questions in the team channel. {Queria falar sobre como você responde a perguntas no canal do time.}
On Tuesday, you wrote "Did you even read the docs?" to a new teammate. {Na terça, você escreveu "Você ao menos leu a documentação?" para alguém que acabou de entrar.}
Since then, two people have stopped asking there, and one of them lost a day on something you could have solved in a minute. {Desde então, duas pessoas pararam de perguntar ali, e uma delas perdeu um dia com algo que você resolveria em um minuto.}
I need you to answer without judging the question. A link is enough. {Preciso que você responda sem julgar a pergunta. Um link basta.}
What was going on for you that day? {O que estava acontecendo com você naquele dia?}
```

Não há *you're rude* {você é grosseiro}, que abriria uma discussão sobre intenção. Não há elogio antes, que esconderia o assunto. O pedido é pequeno e verificável. E a última pergunta às vezes revela o verdadeiro problema: a pessoa pode estar respondendo sozinha por um time inteiro.

</details>

### Cartões

**P:** Quais as três partes de um feedback claro, antes da pergunta?
**R:** Fato observável, efeito e pedido.

**P:** Como ser firme sem dizer “you must”?
**R:** “I need you to …”

**P:** O que perguntar no lugar de “Do you understand?”
**R:** “What are you taking away from this conversation?”

## O que não foi dito: ler e escrever nas entrelinhas

*It might be worth another look.* {Talvez valha a pena olhar de novo.} Para quem escreveu, era "não aprovo". Para quem leu, uma sugestão. Uma semana depois, os dois se sentem traídos.

### Cuidado com o mapa das nacionalidades

Circulam tabelas do tipo "o que os britânicos dizem e o que querem dizer". Elas divertem e ajudam a notar que existe um problema. Mas a média de um país não descreve **uma pessoa**. Pesquisadores chamam esse salto de **falácia ecológica**. Dois colegas da mesma cidade podem ser opostos, e o hábito da empresa costuma pesar tanto quanto o do país.

Use esta aula como lista de **frases ambíguas**, que qualquer pessoa pode dizer, e não como retrato de povos.

### Frases que podem pesar mais do que parecem

| Frase | Pode significar | Como conferir |
|---|---|---|
| *I'm a little concerned.* {Isso me preocupa um pouco.} | Preocupação séria | *How big a concern is it?* {Quão grande é a preocupação?} |
| *It might be worth another look.* {Talvez valha a pena olhar de novo.} | Precisa mudar | *Should I fix this before we merge?* {Devo corrigir antes de integrar?} |
| *Interesting approach.* {Abordagem interessante.} | Dúvida, ou elogio de verdade | *What would you do differently?* {O que você faria diferente?} |
| *Let's think about it.* {Vamos pensar nisso.} | Não | *Should I plan for it or leave it out?* {Devo contar com isso ou deixar de fora?} |
| *I'll try.* {Vou tentar.} | Talvez não aconteça | *What could get in the way?* {O que poderia atrapalhar?} |

A terceira coluna não acusa ninguém de ser indireto. Só pede uma resposta que se possa usar.

### A mesma palavra em lugares diferentes

Aqui a diferença é de vocabulário, e dá para conferir em dicionário:

| Expressão | Atenção |
|---|---|
| *quite good* | Nos Estados Unidos, "muito bom". No Reino Unido, muitas vezes "razoável" |
| *please revert* | Na Índia e em parte da Ásia, "por favor, responda". Em time técnico, parece "desfaça a mudança" |
| *I have a doubt* | No inglês indiano, "tenho uma pergunta". Em outros lugares, "desconfio disso" |
| *prepone* | No inglês indiano, "antecipar". Fora dali, diga *move up* {antecipar} |
| *half five* | No Reino Unido, 5h30. Em outros lugares, ninguém tem certeza |

*I have a doubt* {Tenho uma desconfiança} também é erro comum de brasileiros, porque "tenho uma dúvida" se traduz por *I have a question* {Tenho uma pergunta}.

### O "sim" que quer dizer "ouvi"

*Yes* pode ser "concordo", "entendi" ou "estou acompanhando". Perguntas de sim ou não escondem a diferença. Peça algo que não caiba em um *yes*:

```en
What's the first thing you'll do? {Qual é a primeira coisa que você vai fazer?}
What date should I give the client? {Que data devo dar ao cliente?}
What did I leave out? {O que eu deixei de fora?}
```

Quando há diferença de cargo, ninguém gosta de dizer *no* em público. Pergunte em particular, ou faça o *no* ser fácil: *If this date doesn't work, I'd rather know today* {Se essa data não funciona, prefiro saber hoje}.

### Como **você** pode estar soando

A ambiguidade também sai da sua boca:

- **Imperativo sem amortecedor.** "Me manda o log" é normal em português. *Send me the log* {Mande-me o log} soa como ordem. *Could you send me the log?* {Você pode me mandar o log?} custa três palavras.
- **Resposta óbvia demais.** Responder *of course* {é claro} a uma pergunta pode soar como "que pergunta óbvia". Prefira *sure* {claro} ou *yes, it does* {sim, faz isso}.
- **Correção seca.** *You're wrong* {Você está errado} parece só "acho que não", mas bate bem mais forte. *I don't think that's right* {Acho que não é isso} diz o mesmo.
- **Resposta de uma palavra.** *Fine.* {Tudo bem.} por escrito pode ser lido como irritação. *Works for me, thanks!* {Por mim, tudo certo, valeu!} não deixa dúvida.

### Combinar em vez de adivinhar

A melhor ferramenta é uma regra do time. Uma proposta curta para o canal:

```en
Can we agree on a few labels for reviews? {Podemos combinar alguns rótulos para as revisões?}
"Blocker" means I won't approve until it changes. {"Blocker" quer dizer que não aprovo enquanto não mudar.}
"Suggestion" means your call. {"Suggestion" quer dizer que a decisão é sua.}
If there's no label, assume it's a suggestion. {Se não houver rótulo, considere uma sugestão.}
```

*Your call* é "você decide". Com o rótulo, a pessoa indireta pode continuar gentil, e a direta não precisa suavizar.

### Pratique

Você envia uma proposta. O gerente do cliente responde: *Thanks, this is quite interesting. We might want to think about the timeline a little.* {Agradeço, isto é bem interessante. Talvez queiramos pensar um pouco no cronograma.} Escreva a sua resposta.

<details><summary>Uma boa resposta</summary>

```en
Thanks for reading it so quickly. {Agradeço por ler tão rápido.}
I want to make sure I get the timeline right. Is it too long, too short, or is the start date the problem? {Quero acertar o cronograma. Ele está longo demais, curto demais, ou o problema é a data de início?}
If you have a date you need to hit, tell me, and I'll come back tomorrow with what fits. {Se há uma data que vocês precisam cumprir, me diga, e volto amanhã com o que cabe nela.}
```

Você não sabe se *a little* é pouco ou se o projeto está em risco, e **não precisa adivinhar**. A pergunta oferece três respostas prontas, o que facilita para quem não quis ser direto. Responder *Great, glad you liked it!* {Que bom que gostou!} ignoraria o único conteúdo da mensagem.

</details>

### Cartões

**P:** O que é a falácia ecológica ao falar de culturas?
**R:** Aplicar a média de um grupo, como um país, a uma pessoa específica.

**P:** O que “please revert” pode querer dizer em e-mails da Índia?
**R:** “Por favor, responda”, e não “desfaça a mudança”.

**P:** Por que evitar perguntas de sim ou não para confirmar um acordo?
**R:** Porque “yes” pode ser só “ouvi”. Pergunte por uma ação ou uma data.

## Apresentar e responder a perguntas hostis

A apresentação você ensaia. As perguntas, não, e é nelas que a plateia decide se confia em você. A boa notícia: as perguntas difíceis são de poucos tipos, e cada tipo tem uma saída.

### Um roteiro que cabe na memória

Decorar o texto inteiro é frágil: uma palavra esquecida derruba o resto. Decore só **três** coisas: a primeira frase, as frases de passagem e a última.

```en
Two years ago, this page took nine seconds to load. Today it takes one. I'll show you what we changed, and what we got wrong. {Há dois anos, esta página levava nove segundos para abrir. Hoje leva um. Vou mostrar o que mudamos e o que erramos.}
So that's the problem. Now let's look at what we tried first. {Então esse é o problema. Agora vamos ver o que tentamos primeiro.}
If you remember one thing, make it this: measure before you cache. {Se você for lembrar de uma coisa, que seja esta: meça antes de usar cache.}
```

Ao trocar de slide, diga a passagem **antes** de avançar. Isso dá a você um segundo e à plateia um rumo.

### Falar devagar, com pausas

O ritmo faz mais pela clareza que o sotaque. Pause depois de cada número e de cada nome. Em vez de encher o silêncio com sons, encha com nada: para quem ouve, dois segundos de pausa parecem segurança.

Se perder a palavra, descreva e siga: *the thing that sits in front of the servers* {aquilo que fica na frente dos servidores}. Alguém dirá *load balancer*, e você agradece.

### Ganhar tempo com honestidade

```en
Let me make sure I understand the question. {Deixe-me ver se entendi a pergunta.}
Are you asking about the cost of the migration, or the cost of running it? {Você está perguntando do custo da migração ou do custo de operação?}
```

Repetir a pergunta serve a três coisas: dá tempo, confirma o sentido e ajuda quem não ouviu. *That's a great question* {Ótima pergunta} em toda resposta perde o valor e soa como enrolação.

### Dizer que não sabe

```en
I don't know. I'd have to check the numbers, and I don't want to guess. {Não sei. Eu teria que conferir os números, e não quero chutar.}
Can I send it to you by tomorrow? {Posso mandar para você até amanhã?}
```

E mande. Uma variação útil separa o que você sabe do que não sabe: *I know it works for 10,000 users. I haven't tested it beyond that.* {Sei que funciona para 10 mil usuários. Não testei além disso.}

### Quatro perguntas hostis

| Tipo | Exemplo | Saída |
|---|---|---|
| Premissa falsa | *Why did you ignore security?* {Por que vocês ignoraram a segurança?} | Corrija a premissa, com um fato, e responda |
| Falso dilema | *So is it slow or is it expensive?* {Então é lento ou é caro?} | Recuse as duas opções e diga a troca real |
| Palestra disfarçada | Dois minutos de opinião sem pergunta | Resuma em uma frase e siga |
| Ataque pessoal | *Have you ever run a real system?* {Você já operou um sistema de verdade?} | Responda à preocupação, e não ao tom |

```en
I'd put it differently. We did a security review in March, and it found two issues. Both are fixed. {Eu diria de outra forma. Fizemos uma revisão de segurança em março, que achou dois problemas. Os dois foram corrigidos.}
It's neither. It's fast and cheap to run, but it took us four months to build. {Nem um nem outro. É rápido e barato de operar, mas levamos quatro meses para construir.}
So your point is that teams should start with the data model. I agree, and it's on the next slide. {Então o seu ponto é que os times deveriam começar pelo modelo de dados. Concordo, e está no próximo slide.}
It sounds like the worry is whether this survives real traffic. Here's what happened on our busiest day. {Parece que a preocupação é se isto aguenta tráfego real. Vou contar o que aconteceu no nosso dia mais cheio.}
```

Não repita a acusação para negá-la. *We didn't ignore security* {Não ignoramos a segurança} faz a plateia guardar *ignore* e *security*. Diga o que **fizeram**.

E considere que a pessoa pode ter razão. Se tiver, a melhor resposta é curta: *You're right. We missed that.* {Você tem razão. Deixamos isso passar.}

### Encerrar uma discussão

```en
I don't think we'll settle this here, and I want to leave time for others. {Acho que não vamos resolver isto aqui, e quero deixar tempo para as outras pessoas.}
Come find me after the talk. I'd like to hear about your case. {Me procure depois da palestra. Quero ouvir sobre o seu caso.}
```

Depois disso, olhe para **outro lado** da sala. Manter os olhos em quem perguntou convida à réplica.

### Pratique

Você apresenta uma migração que durou oito meses. Alguém diz: *Honestly, a competent team would have done this in a few weeks. What took you so long?* {Sinceramente, um time competente teria feito isso em poucas semanas. Por que demorou tanto?} Responda em até quatro frases.

<details><summary>Uma boa resposta</summary>

```en
The code took about five weeks. {O código levou umas cinco semanas.}
The other seven months or so were spent moving 40 clients one at a time, because none of them could afford downtime. {Os outros sete meses, mais ou menos, foram para mover 40 clientes, um de cada vez, porque nenhum deles podia parar.}
If you can take a maintenance window, you can go much faster. {Se você puder ter uma janela de manutenção, dá para ir bem mais rápido.}
Looking back, we could have run two clients in parallel, and that would have saved us about two months. {Olhando para trás, poderíamos ter feito dois clientes em paralelo, e isso teria poupado uns dois meses.}
```

A palavra *competent* fica sem resposta, e a plateia percebe. O número separa o que era trabalho do que era cautela. A terceira frase dá razão ao caso em que a pessoa estaria certa. A última admite um erro de verdade, por escolha sua, e isso tira a força do próximo ataque.

</details>

### Cartões

**P:** O que decorar de uma apresentação em inglês?
**R:** A primeira frase, as frases de passagem e a última.

**P:** Como responder a uma pergunta com premissa falsa?
**R:** Sem repetir a acusação: “I'd put it differently”, um fato e a resposta.

**P:** Como dizer que não sabe sem perder a confiança?
**R:** “I don't know, and I don't want to guess. Can I send it to you by tomorrow?”

## Caso resolvido: um incidente em cinco textos

Uma empresa fictícia cobra assinaturas. Em 9 de junho, uma mudança na configuração de novas tentativas faz com que alguns clientes sejam **cobrados duas vezes**. Você lidera a resposta. São cinco textos, para cinco leitores, com os mesmos fatos.

| Hora, em UTC | O que aconteceu |
|---|---|
| 8h40 | A mudança entra em produção |
| 9h25 | O suporte avisa, depois de três reclamações iguais |
| 9h52 | A mudança é desfeita, e as cobranças duplas param |
| 11h30 | A contagem fecha: 1.312 clientes |
| 10 de junho, 16h | Todos os reembolsos foram emitidos |

### Texto 1: o aviso interno, às 9h30

**Versão fraca:**

```en
Guys, we have a big problem with payments!!! Somebody broke the billing. Please help urgently. {Gente, temos um problemão com pagamentos!!! Alguém quebrou a cobrança. Por favor, ajudem com urgência.}
```

**Versão corrigida:**

```en
Incident: some customers are being charged twice. {Incidente: alguns clientes estão sendo cobrados duas vezes.}
Support has three confirmed cases since 9:10 UTC. We don't know the total yet. {O suporte tem três casos confirmados desde as 9h10 UTC. Ainda não sabemos o total.}
I'm leading the response. Priya, please check what changed in billing this morning. {Eu lidero a resposta. Priya, por favor, veja o que mudou na cobrança hoje de manhã.}
Please don't issue refunds by hand yet. We need one list first. {Por favor, não façam reembolsos manuais ainda. Precisamos primeiro de uma lista única.}
Next update at 9:45 UTC, in this channel. {Próximo aviso às 9h45 UTC, neste canal.}
```

A fraca tem emoção e nenhuma informação. *Somebody broke* {alguém quebrou} já procura culpado. A corrigida diz o efeito, o que **não** se sabe, quem lidera e o que não fazer. Essa última linha é a mais valiosa: reembolso manual, no meio do caos, vira reembolso em dobro. E *guys* pode excluir gente: prefira *everyone* {pessoal} ou *team* {time}.

### Texto 2: a página de status, às 9h40

**Versão fraca:**

```en
We are experiencing some issues with our payment processing. We apologize for any inconvenience this may have caused. {Estamos enfrentando alguns problemas no processamento de pagamentos. Pedimos desculpas por qualquer inconveniente que isto possa ter causado.}
```

**Versão corrigida:**

```en
Some customers have been charged twice for their subscription today. {Alguns clientes foram cobrados duas vezes pela assinatura hoje.}
We are working to stop this now. If you were charged twice, you will get a full refund, and you don't need to contact us. {Estamos trabalhando para interromper isso agora. Se você foi cobrado duas vezes, receberá o reembolso integral e não precisa nos procurar.}
Next update by 10:15 UTC. {Próximo aviso até as 10h15 UTC.}
```

*Some issues* {alguns problemas} não diz ao cliente se é com ele. *Any inconvenience this may have caused* {qualquer inconveniente que isto possa ter causado} põe em dúvida que houve dano, e houve: é dinheiro. A promessa de reembolso só pode sair depois de confirmada com quem responde pelo financeiro. Texto público é compromisso.

### Texto 3: a resposta a um cliente irritado, às 10h20

O cliente escreveu: *You stole my money. I want to talk to a manager.* {Vocês roubaram o meu dinheiro. Quero falar com um gerente.}

**Versão fraca:**

```en
We are sorry that you feel this way. As stated on our status page, the issue was already resolved. {Lamentamos que você se sinta assim. Como informado na nossa página de status, o problema já foi resolvido.}
```

**Versão corrigida:**

```en
You're right to be upset. We charged you twice today, and that was our mistake. {Você tem razão de se irritar. Cobramos você duas vezes hoje, e o erro foi nosso.}
We stopped the duplicate charges at 9:52 UTC. {Interrompemos as cobranças duplicadas às 9h52 UTC.}
We'll refund the extra $49 by the end of tomorrow. Your bank may take a few more days to show it. {Vamos reembolsar os 49 dólares cobrados a mais até o fim do dia de amanhã. Seu banco pode levar mais alguns dias para mostrar o valor.}
I'm the manager on this, and you can reply to me directly. {Sou responsável por este caso, e você pode responder diretamente a mim.}
```

*Sorry that you feel this way* {lamentamos que você se sinta assim} pede desculpas pelo sentimento do outro, e não pelo erro. *Resolved* é falso para quem ainda está sem o dinheiro. A frase sobre o banco evita a segunda reclamação.

### Texto 4: a mensagem para a presidência, às 11h40

**Versão fraca:**

```en
The retry logic didn't have an idempotency key, so when the gateway timed out, the worker sent the request again. We rolled back. {A lógica de novas tentativas não tinha chave de idempotência, então, quando o provedor demorava, o worker enviava a requisição de novo. Desfizemos a mudança.}
```

**Versão corrigida:**

```en
This morning we charged 1,312 customers twice, for a total of about $64,000. It stopped at 9:52 UTC. {Nesta manhã, cobramos 1.312 clientes duas vezes, em um total de cerca de 64 mil dólares. Parou às 9h52 UTC.}
All refunds will be issued by the end of tomorrow. {Todos os reembolsos serão emitidos até o fim do dia de amanhã.}
Our alerts didn't catch it. Customers did. That's the part that worries me most. {Nossos alertas não perceberam. Os clientes perceberam. É a parte que mais me preocupa.}
I need one decision from you: may we also give these customers a free month? It would cost up to $64,000. {Preciso de uma decisão sua: podemos também dar um mês grátis a esses clientes? Custaria até 64 mil dólares.}
```

A primeira versão está certa e é inútil para quem lê. A segunda traz tamanho, dinheiro, estado, a preocupação honesta e **um** pedido, com o preço.

### Texto 5: o relatório para os clientes, em 12 de junho

**Versão fraca:**

```en
Due to human error, an engineer deployed an incorrect configuration. He should have tested it. {Devido a erro humano, um engenheiro publicou uma configuração incorreta. Ele deveria ter testado.}
We take this very seriously, and it will never happen again. {Levamos isto muito a sério, e nunca mais vai acontecer.}
```

**Versão corrigida:**

```en
On June 9, between 8:40 and 9:52 UTC, we charged 1,312 customers twice. {Em 9 de junho, entre 8h40 e 9h52 UTC, cobramos 1.312 clientes duas vezes.}
A configuration change made our system retry payments that had already gone through. {Uma mudança de configuração fez o nosso sistema repetir pagamentos que já tinham sido concluídos.}
Our tests did not cover slow responses from the payment provider, and we had no alert for duplicate charges. {Nossos testes não cobriam respostas lentas do provedor de pagamentos, e não tínhamos um alerta para cobranças duplicadas.}
We issued every refund by June 10, 16:00 UTC. {Emitimos todos os reembolsos até 10 de junho, 16h UTC.}
Since then, we have added the alert. By June 30, the system will reject a second charge for the same invoice. {Desde então, incluímos o alerta. Até 30 de junho, o sistema recusará uma segunda cobrança da mesma fatura.}
```

*Human error* {erro humano} encerra a investigação onde ela deveria começar: por que o sistema permitiu? *Should have tested* {deveria ter testado} compara com um passado que não existiu. *Never again* {nunca mais} é promessa que ninguém pode cumprir, e o próximo incidente a transforma em mentira. A versão corrigida diz o que falhou, o que **já** mudou e o que muda até uma data.

Antes de publicar um relatório desses, passe pelo jurídico. Peça que revisem a **precisão** e os compromissos, e resista se a revisão devolver o texto ao *some issues*.

### O que muda e o que não muda

| Leitor | Quer saber | Palavra a evitar |
|---|---|---|
| Time | O que fazer agora | *somebody* |
| Público | É comigo? O que faço? | *inconvenience* |
| Cliente afetado | Vou receber de volta? Quando? | *resolved* |
| Presidência | Tamanho, risco e decisão | Nomes de componentes |
| Leitor do relatório | Por que não se repete | *human error* |

Os números são os mesmos nos cinco. Se dois textos discordam, alguém vai notar, e o assunto deixa de ser o incidente.

### Pratique

Às 12h, descobre-se que a contagem estava errada: são 1.498 clientes, e não 1.312. A página de status e a presidência já receberam o número antigo. Escreva a correção para a página.

<details><summary>Uma boa resposta</summary>

```en
Correction: 1,498 customers were charged twice, not 1,312 as we said earlier. {Correção: 1.498 clientes foram cobrados duas vezes, e não 1.312, como dissemos antes.}
Our first count left out customers who pay in euros. {Nossa primeira contagem deixou de fora os clientes que pagam em euros.}
The refund plan is the same for everyone: a full refund by the end of tomorrow. {O plano de reembolso é o mesmo para todos: reembolso integral até o fim do dia de amanhã.}
```

A palavra *correction* vem primeiro. Diga o número velho e o novo, o motivo em uma frase e o que continua valendo. Trocar o número em silêncio seria pior: quem guardou a primeira versão descobre sozinho. E avise a presidência **antes** de publicar.

</details>

### Cartões

**P:** Por que evitar “any inconvenience this may have caused”?
**R:** Porque põe em dúvida o dano. Diga o que aconteceu com o cliente.

**P:** O que há de errado com “human error” em um relatório?
**R:** Encerra a investigação sem dizer por que o sistema permitiu o erro.

**P:** Como corrigir um número já publicado?
**R:** Comece por “Correction”, diga o valor antigo e o novo, o motivo e o que continua valendo.
