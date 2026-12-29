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
I'm not sure I follow. Could you walk me through it?
Let me double-check and get back to you.
It depends on how much traffic we expect.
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

Grave um minuto respondendo em inglês: *What do you do, and what are you working on?* Não prepare um texto. Guarde a gravação para comparar no fim da trilha.

<details><summary>Um modelo para comparar</summary>

```en
I'm a backend engineer at a logistics company.
Right now I'm working on our tracking service. We're moving it from polling to events, so customers see updates faster.
The tricky part is making sure we don't lose events during the switch.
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
You must not retry this request.
You don't have to retry this request.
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
| *I have a doubt* | *I have a question* |
| *I have 30 years* | *I'm 30 years old* |
| *Explain me this* | *Explain this to me* |
| *It depends of the case* | *It depends on the case* |
| *I am agree* | *I agree* |
| *The people is* | *People are* |
| *Is slow* | *It is slow* |
| *We discussed about it* | *We discussed it* |

A frase em inglês quase sempre precisa de **sujeito**. Onde o português começa com o verbo, coloque *it* ou *there*:

```en
It takes about ten minutes to deploy.
There are two ways to fix this.
```

### Palavras sem plural

Estas não ganham "s" nem *an*: *information*, *feedback*, *software*, *hardware*, *advice*, *equipment*. Para contar, use *a piece of*:

```en
I got some useful feedback on the design.
That's a good piece of advice.
```

### Passado simples ou presente perfeito

- **Quando** aconteceu importa: passado simples. *I fixed the bug yesterday.*
- O **resultado agora** importa: presente perfeito. *I've fixed the bug.*

Com *yesterday*, *last week* ou *in 2024*, use sempre o passado simples. Para algo que começou antes e continua, use *I've worked here for three years*, e não *I work here for three years*.

### Pratique

Corrija as quatro frases:

1. *I have a doubt about the API.*
2. *Actually we are using version 2, but eventually we use version 1.*
3. *Is possible to see the logs?*
4. *I work in this team since 2023.*

<details><summary>Correção</summary>

```en
I have a question about the API.
We're currently using version 2, but we occasionally use version 1.
Is it possible to see the logs?
I've been on this team since 2023.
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
web, stack, bug, Git, test, check, patch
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
We keep a record of every change.
Please record the meeting.
```

Nestas quatro, a força cai sempre na **segunda** sílaba, ao contrário do que o português sugere:

```en
develop, component, analysis, parameter
```

### Pares que confundem

O "th" de *think* sai com a ponta da língua entre os dentes. Se for difícil, tudo bem: o contexto ajuda. Mais importante é separar a vogal curta da longa:

```en
ship, sheep
live, leave
fill, feel
```

*Let's ship it* é "vamos lançar". A vogal é curta e relaxada.

### Pratique

Leia em voz alta e grave. Depois ouça o áudio e compare:

```en
We cached the results and pushed the update.
The queue was stuck, so we determined the root cause.
The architecture has some tech debt, but the test suite passed.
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

A convenção do Git é usar o verbo no **imperativo**. O título completa a frase *If applied, this commit will...*:

```en
Add retry with backoff to the payment client
Fix crash when the cart is empty
Remove unused feature flag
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
Checkout fails when the coupon has expired

Steps to reproduce: add any item, apply an expired coupon, and click Pay.
Expected: an error message next to the coupon field.
Actual: a blank page. The console shows a 500 error.
Environment: Chrome on Android, version 2.4.1. It happens every time.
```

Para defeitos que aparecem às vezes, diga a frequência: *It happens intermittently, about once in ten attempts.*

### Descrever um pull request

```en
What: Cache product details for five minutes.
Why: The product page makes the same query on every request, which overloads the database at peak times.
How to test: Open a product twice and check that the second request doesn't hit the database.
Risk: Prices may be up to five minutes old. Checkout still reads the current price.
```

*Up to five minutes old* é um bloco útil: "com até cinco minutos de atraso".

### Pratique

Reescreva o título e o corpo deste commit: *Fixed some problems in login*. O que aconteceu: usuários com espaço no fim do e-mail não conseguiam entrar.

<details><summary>Uma boa versão</summary>

```en
Trim whitespace from email on login

Mobile keyboards often add a trailing space after autocomplete.
The lookup then failed, and users saw "invalid password".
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
| *Change this.* | *Could we rename this to make the unit clear?* |
| *This is wrong.* | *I think this breaks when the list is empty.* |
| *Why did you do this?* | *What was the reason for doing it this way?* |
| *You forgot the tests.* | *Could you add a test for the empty case?* |

*Why did you...* soa como cobrança. *What was the reason...* soa como curiosidade. E *we* no lugar de *you* mostra que o código é do time.

### Diga o peso

Muitos times começam o comentário com um rótulo:

```en
Nit: there's an extra blank line here.
Question: does this run inside the transaction?
Suggestion: a dictionary would make this lookup simpler.
Blocking: this logs the user's password in plain text.
```

*Nit* vem de *nitpick*: detalhe pequeno, que não impede a aprovação. Quando algo **precisa** mudar, diga isso com todas as letras. Suavizar um problema de segurança é pior que ser direto.

### Explique o motivo

Um comentário completo tem três partes: o que você viu, por que importa e o que sugere.

```en
This query runs once per item, so a cart with 50 items makes 50 queries.
Could we load them all at once? I'm happy to pair on it if that helps.
```

*I'm happy to...* oferece ajuda sem impor. *Pair on it* é fazer junto.

### Responder a uma revisão

| Situação | Resposta |
|---|---|
| Concordou e corrigiu | *Good catch! Fixed in the last commit.* |
| Não entendeu | *I'm not sure I follow. Do you mean the outer loop?* |
| Discorda | *I see your point. I kept it because the API returns nulls here. What do you think?* |
| Fica para depois | *Agreed. I'd rather do it in a follow-up to keep this one small.* |

*Good catch* agradece por alguém ter percebido o problema. *Follow-up* é uma mudança seguinte.

### Aprovar

*LGTM* é *looks good to me*. Se puder, acrescente algo específico: *Nice cleanup. The new names make this much easier to follow.*

### Pratique

Transforme em um comentário respeitoso e completo: "Isso está errado, vai dar problema se duas pessoas clicarem ao mesmo tempo."

<details><summary>Uma boa versão</summary>

```en
Blocking: I think there's a race condition here.
If two people click at the same time, both can pass the check before either one saves, and we'd sell the same seat twice.
Could we move the check into the update itself?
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
Yesterday I finished the export endpoint.
Today I'm going to write the tests and open a pull request.
I'm blocked on the staging credentials. Who can help me with that?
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
Sorry, I didn't catch the last part.
Could you say that again, a bit more slowly?
Just to make sure I understood: we ship on Monday, without the export. Is that right?
```

A última é a mais poderosa. Repetir com as suas palavras confirma o entendimento e ajuda quem também não entendeu e ficou quieto.

### Entrar na conversa

Em grupo, esperar uma pausa perfeita é ficar calado. Use uma frase de entrada:

```en
Can I jump in here?
Sorry to interrupt. I have a quick question.
Going back to what Priya said about the cache.
```

Para ganhar tempo para pensar: *Let me think about that for a second.* É melhor que o silêncio.

### Conduzir e encerrar

```en
Let's get started. We have two topics today.
Let's take this offline, so we don't run over time.
So, to recap: Ana will check the logs, and I'll write to the vendor by Friday.
```

*Take this offline* é continuar o assunto fora da reunião. *Run over time* é passar do horário.

### Pratique

Prepare e diga em voz alta, em até 45 segundos: ontem você corrigiu o cálculo do frete; hoje começa a tela de histórico; está demorando mais do que esperava porque falta documentação da API.

<details><summary>Um modelo</summary>

```en
Yesterday I fixed the shipping calculation, and it's already in production.
Today I'm starting the order history page.
It's taking a bit longer than I expected, because the API isn't documented.
Does anyone know who owns that service?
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
Hi Sam! I'm getting a 403 from the billing API in staging.
My token works in production, and I've already checked that it hasn't expired.
Do I need a different role for staging? There's no rush, tomorrow is fine.
```

Contexto, o que você já tentou, uma pergunta clara e a urgência. *There's no rush* diz que não é urgente.

### Pedir com o tom certo

Do mais direto ao mais cuidadoso:

| Pedido | Quando |
|---|---|
| *Please review this by Friday.* | Combinado antes, com prazo |
| *Can you take a look at this?* | Colega próximo |
| *Could you take a look when you have a minute?* | Pedido comum |
| *Would you mind taking another look?* | Quando é um favor maior |

Depois de *would you mind*, o verbo termina em "ing". E a resposta que aceita é *Not at all*, porque a pergunta é "você se importa?".

### Prazos sem ambiguidade

- *by Friday*: até sexta. *Until Friday* é outra coisa: algo que continua até sexta.
- *EOD* é *end of day*. Do dia de quem? Inclua o fuso: *by 5 pm UTC*.
- *03/04* é 4 de março para uns e 3 de abril para outros. Escreva *April 3*.
- *Next Friday* confunde até nativos. Prefira a data.

### Cobrar sem irritar

```en
Hi Sam, just following up on this. Do you need anything else from me?
Quick reminder: the certificate expires on Thursday, so we need an answer by Wednesday.
```

*Just following up* é o jeito usual de cobrar. A segunda frase mostra a consequência, e por isso funciona melhor.

### Um e-mail curto

```en
Subject: Decision needed by May 12: database upgrade window

Hi all,

We need a two-hour maintenance window to upgrade the database.
We suggest Sunday, May 18, from 2 am to 4 am UTC. The site will be read-only.
Please reply by May 12 if this doesn't work for your team.

Thanks,
Marina
```

O assunto já diz a ação e o prazo. A primeira frase traz o pedido, e não a história. Fechos seguros: *Thanks*, *Best* e *Best regards*.

### Pratique

Reescreva: *Hello. The deploy is not working. Can you help me? It is urgent.*

<details><summary>Uma boa versão</summary>

```en
Hi Leo, the deploy to production has been failing since 2 pm UTC, and we can't ship a payment fix.
The error is "permission denied" when it pushes the image. Nothing changed on our side.
Could you check whether the registry credentials were rotated? This is urgent: customers are affected right now.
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
At a high level, this system does three things: it takes orders, charges customers, and notifies the warehouse.
Let me walk you through what happens when someone places an order.
First, the request hits the load balancer, which routes it to one of the API servers.
The API writes the order to the database and publishes an event.
Then a worker picks up the event and charges the card.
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
The trade-off is that writes are slower, but reads never hit the database.
We chose a queue over direct calls because the provider is often down.
This works well up to about a thousand requests per second. Beyond that, we'd need to shard.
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
At a high level, the service does two things: it creates short links and redirects people to the original address.
When you submit a link, the API generates a short code and writes both to the database.
When someone opens the short link, we look up the code in the cache first and fall back to the database.
The trade-off is that, if you edit a link, the old address may live in the cache for a few minutes.
We accepted that because reads are far more common than edits.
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
I see why you want to rewrite it. The current code is hard to change.
My concern is that a rewrite would take a quarter, and we'd ship nothing new.
What if we start with the billing module and see how it goes?
```

*I see why* reconhece sem concordar. *My concern is that* é mais preciso que *I don't like it*. *What if we* abre uma alternativa.

### Graus de discordância

| Força | Frase |
|---|---|
| Leve | *I'm not sure about that.* |
| Média | *I see it differently.* |
| Clara | *I don't think that will work, because...* |
| Forte | *I strongly disagree with this approach.* |

Entenda também o que **ouve**. Principalmente entre britânicos, *That's an interesting idea* e *I have a few minor comments* podem esconder uma objeção séria. Na dúvida, pergunte: *Is this a blocker for you?*

### Dizer não a um prazo

"Não dá" fecha a conversa. Ofereça opções:

```en
We can't do all of this by June.
We can ship the import by then, or the whole thing by the end of July.
Which one matters more to you?
```

A escolha volta para quem tem o contexto do negócio.

### Estimar com honestidade

```en
My best guess is two to three weeks.
That assumes the vendor gives us access by Monday.
I'll have a better estimate once I've looked at the data.
```

*My best guess* sinaliza incerteza sem parecer descuido. *That assumes* mostra do que o prazo depende.

### Discordar e seguir

Quando a decisão já foi tomada:

```en
I still have some concerns, but I understand the decision, and I'm on board.
Can we agree on what would make us change course?
```

*I'm on board* quer dizer "estou dentro". A pergunta final combina, antes, o sinal para rever a decisão.

### Pratique

O gerente quer lançar na sexta à noite. Você acha arriscado, porque não há ninguém de plantão no fim de semana. Escreva três frases.

<details><summary>Uma boa resposta</summary>

```en
I understand we want this out before the campaign starts on Monday.
My concern is that nobody is on call this weekend, so a problem on Friday night could last until Monday.
Could we ship on Thursday morning, or turn it on for 5% of users on Friday and watch it?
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
Heads up: checkout is down for some customers.
We started seeing errors at 14:05 UTC. About 20% of payments are failing.
We're investigating. The next update is in 15 minutes.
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
We know that the errors started right after the deploy.
We suspect the new connection limit, but we haven't confirmed it yet.
We've ruled out the payment provider.
```

*Ruled out* é "descartamos". *We suspect* e *it looks like* deixam claro que ainda é uma hipótese.

### Dividir o trabalho

Chame pelo nome e confirme:

```en
Priya, can you roll back the last deploy?
On it.
Tom, please post an update on the status page and let me know when it's done.
```

*On it* quer dizer "pode deixar, estou fazendo". É a resposta mais útil de um incidente.

### Escrever o relatório depois

O texto fala do **sistema**, no passado, com horários:

```en
At 14:02 UTC, a deploy lowered the connection limit from 100 to 10.
The change passed review because the setting had no description.
Alerts fired at 14:05, and we rolled back at 14:21.
We will add a check that blocks limits below 50.
```

A voz passiva é útil aqui: *the limit was lowered* em vez de *John lowered the limit*. Mas não a use para esconder: diga **como** o sistema permitiu o erro.

### Pratique

Escreva o primeiro aviso: desde as 9h10 UTC, o login está lento para usuários da Europa; o time suspeita do cache; próximo aviso em 30 minutos.

<details><summary>Um modelo</summary>

```en
Heads up: logins have been slow for users in Europe since 9:10 UTC.
We suspect the session cache, but we haven't confirmed it yet.
We're looking into it. The next update is in 30 minutes.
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
We propose moving image processing to a queue.
Today, uploads fail when processing takes more than 30 seconds, which happens in 4% of cases.
With a queue, the upload returns right away, and the image appears within a minute.
```

O padrão é proposta, problema com número e resultado.

### Frases mais curtas

O português aceita frases longas. Em inglês técnico, uma ideia por frase:

| Longo | Curto |
|---|---|
| *in order to* | *to* |
| *due to the fact that* | *because* |
| *at this point in time* | *now* |
| *has the ability to* | *can* |
| *it is important to note that* | corte |

E prefira a voz ativa quando o responsável importa: *The API validates the file*, e não *The file is validated*.

### Ligar as ideias

| Função | Conectores |
|---|---|
| Contraste | *however*, *but*, *although* |
| Causa | *because*, *since* |
| Consequência | *so*, *therefore*, *as a result* |
| Exemplo | *for example*, *such as* |
| Condição | *if*, *unless*, *as long as* |

*However* no começo da frase pede vírgula: *However, this adds latency.*

### Descartar alternativas com respeito

```en
We considered increasing the timeout. It is simpler, but users would still wait, and mobile connections drop.
We also looked at a managed service. It would work, but it costs three times more at our volume.
```

Mostre a vantagem de cada alternativa antes do motivo. Isso dá confiança em quem lê.

### Usar IA para revisar

Escreva você e peça revisão, e não o texto pronto. Um pedido que ajuda a aprender:

```en
Fix grammar and unnatural phrasing in this text. Keep my structure and meaning.
Then list the three most important corrections and explain each one.
```

Não cole dados de clientes ou segredos em ferramentas que a sua empresa não aprovou.

### Pratique

Corte pela metade: *Due to the fact that the current system does not have the ability to process more than 100 files at the same time, it is important to note that we need to make a change in order to support growth.*

<details><summary>Uma boa versão</summary>

```en
The current system can't process more than 100 files at once. We need to change it to support growth.
```

De 40 palavras para 19, sem perder informação. Ainda dá para melhorar trocando *growth* por um número: *We expect 300 by December.*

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

*Tell me about yourself* não pede a sua biografia. Use presente, passado e futuro:

```en
I'm a backend engineer with six years of experience, mostly in payments.
At my current company, I led the move to a new provider, which cut failed payments by a third.
Now I'm looking for a team where I can work on larger systems, and that's what caught my attention here.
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
We decided as a team to split the service.
I designed the migration, and I wrote the script that compared both versions.
```

### Verbos fortes no passado

| Em vez de | Diga |
|---|---|
| *I helped with* | *I built*, *I designed* |
| *I was responsible for* | *I led*, *I owned* |
| *I did a change that improved* | *I reduced*, *I increased* |

Use só o que for verdade. Uma pergunta de aprofundamento desmonta o exagero em segundos.

### A pergunta sobre falhas

```en
I once shipped a change without checking how it behaved with old data, and it broke reports for two days.
I told the team right away, fixed the data, and wrote a check that runs before every release.
Since then, we haven't had that problem again.
```

Escolha uma falha real, assuma a sua parte e termine com o que mudou.

### Perguntar no final

```en
What does success look like in the first six months?
How does the team decide what to work on?
What's the hardest part of this job?
```

### Pratique

Responda em voz alta, em até dois minutos: *Tell me about a time you disagreed with a teammate.* Grave e marque o tempo de cada parte.

<details><summary>Um exemplo completo</summary>

```en
Last year, a teammate wanted to cache customer balances to speed up the home page.
I owned the billing service, so an old balance would have been my problem.
I was worried about showing wrong numbers, but I didn't want to just say no. So I measured it. The slow part was actually a missing index.
I shared the numbers with him and suggested we try the index first. He agreed, and we did it together.
The page went from two seconds to 200 milliseconds, and we didn't need the cache. I learned to bring data early, before the discussion gets personal.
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
Let me make sure I understand the problem.
Can I assume the input fits in memory?
What should happen if the list is empty?
Let me go through a small example first.
```

*Can I assume* é a pergunta mais útil da entrevista. Aqui *assume* tem o sentido correto: supor.

### Dizer o plano antes de escrever

```en
The simplest approach is to compare every pair, but that's quadratic.
We can do better with a hash map, which gives us linear time at the cost of extra memory.
Does that sound good, or would you like me to explore something else?
```

| Escrito | Falado |
|---|---|
| O(n) | *O of n*, ou *linear* |
| O(n²) | *O of n squared*, ou *quadratic* |
| O(log n) | *O of log n*, ou *logarithmic* |
| `a[i]` | *a at i*, ou *a sub i* |
| `x != y` | *x is not equal to y* |
| `i += 1` | *increment i* |

### Narrar enquanto escreve

```en
I'll start with the main function and fill in the helper later.
Here I'm keeping track of the last position of each character.
This loop runs until the two pointers meet.
```

*Keep track of* é acompanhar ou registrar. Não narre cada letra. Diga a **intenção** de cada bloco.

### Quando travar

```en
I'm stuck on how to handle duplicates. Let me think out loud.
I could sort the list first, but I'd lose the original order.
Am I on the right track?
```

*Am I on the right track?* é "estou no caminho certo?". Pedir uma direção é melhor que cinco minutos calado.

### Testar e encerrar

```en
Let me trace through this with the example.
I see a bug: this fails when there's only one element. Let me fix that.
If I had more time, I'd add tests for very large inputs.
```

*Trace through* é seguir o código passo a passo, com valores. Achar o próprio erro conta a favor.

### Projeto de sistemas

```en
Before I draw anything, I'd like to agree on the scope.
How many users do we expect, and is it read-heavy or write-heavy?
Let me do a rough estimate.
I'd like to go deeper into the feed, unless you'd rather focus on storage.
```

*Read-heavy* é um sistema com muito mais leituras que escritas. *Rough estimate* é uma conta aproximada.

### Pratique

Escolha um dos exercícios de algoritmos deste site e resolva-o falando em inglês, com gravação. Depois confira: você disse o plano antes de escrever? Falou a complexidade? Testou com um exemplo?

<details><summary>Um roteiro para "maior soma de k valores seguidos"</summary>

```en
So I need the largest sum of k consecutive values. Can the numbers be negative? OK.
The simplest approach is to add up every window, which takes n times k.
But when the window moves, only two values change: one comes in and one goes out.
So I can keep a running sum and update it in constant time. That's linear overall.
Let me start with the first window, not with zero, because the values may be negative.
Let me trace through the example: 3, 6, 6, 4. The answer is 6.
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
