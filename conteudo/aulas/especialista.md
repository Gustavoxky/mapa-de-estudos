# Laboratórios de especialista

## Como usar os laboratórios

Aqui o texto é curto e o trabalho é seu. Cada laboratório tem um arquivo para implementar e testes que tentam quebrá-lo. Só é preciso Python 3.9 ou mais novo.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 1             # testa a sua implementação
python3 testes.py 1 --solucao   # testa a referência
```

### Regras

1. Escreva no papel as **invariantes** antes do código.
2. Quando um teste falhar, explique a causa antes de corrigir. A semente impressa reproduz a falha.
3. Só abra a pasta `solucoes` depois de passar, ou após dois dias travado no mesmo ponto.
4. Não peça a solução a um assistente de IA. Peça um **contraexemplo** para o seu raciocínio.
5. Depois de passar, introduza um defeito de propósito e veja se os testes percebem. Se não perceberem, escreva o teste que falta.

### O que esperar

| Laboratório | Assunto | Tempo aproximado |
|---|---|---|
| 1 | Durabilidade e recuperação | 3 a 6 horas |
| 2 | Transações serializáveis | 6 a 12 horas |
| 3 | Consenso | 20 a 40 horas |
| 4 | Diferenciação automática | 3 a 6 horas |
| 5 | Auditoria de código | 3 a 6 horas |
| 6 | Desempenho | 1 a 3 horas |
| 7 | Loja vulnerável, na trilha de Pentest | 4 a 8 horas |
| 8 | Reserva e pagamento sob falhas | 6 a 12 horas |
| 9 | Transformer treinado do zero | 8 a 16 horas |
| 10 | Busca em documentos, com avaliação | 5 a 10 horas |
| 12 | Migração de legado sem parar | 5 a 10 horas |
| 13 | Eventos como fonte da verdade | 5 a 10 horas |
| 14 | Doze defeitos para investigar | 3 a 6 horas |
| 15 | Portal com falhas encadeadas, na trilha de Pentest | 6 a 12 horas |
| 16 | Caminhos de identidade e menor correção, na trilha de Pentest | 4 a 8 horas |
| 17 | Inventário de criptografia e fila de migração | 5 a 10 horas |
| 18 | Motor de execução durável | 8 a 16 horas |

São estimativas para quem já programa bem. Passar nos testes é o **começo**: cada laboratório termina com extensões sem gabarito, e é nelas que está o nível mais alto.

## Laboratório 1: sobreviver a quedas

Implemente `KV` em `lab1_wal.py`: um armazenamento em que um lote confirmado nunca se perde e um lote interrompido nunca aparece pela metade.

### O ambiente

O disco simulado se comporta como um disco real em seu pior dia. Se a energia cair, o que não foi sincronizado pode sumir, ficar pela metade ou voltar com um bit trocado. Os testes derrubam o processo em centenas de pontos diferentes e repetem a queda **depois** da recuperação.

### Invariantes

1. Se `aplicar` retornou, o lote sobrevive.
2. Após a queda, cada lote existe inteiro ou não existe.
3. Recuperar duas vezes dá o mesmo resultado que recuperar uma.

### Perguntas antes de codar

- Como distinguir um registro incompleto de um corrompido? É preciso distinguir?
- O que acontece com um registro bom gravado **depois** de um pedaço de lixo?
- Em que instante o dado pode ficar visível para leitura?

<details><summary>Pista, se estiver travado</summary>

Todo registro precisa se descrever e se provar: tamanho e soma de verificação. A maior parte das tentativas falha na terceira ou quarta queda, porque o lixo do fim do arquivo não foi removido na recuperação.

</details>

### Extensões sem gabarito

1. **Arquivo real**: troque a simulação por arquivos. Ao **criar** ou **renomear**, é preciso sincronizar o arquivo e também a pasta; a aula sobre sistema operacional mostra como.
2. **Compactação**: evite que o log cresça para sempre, sem janela em que uma queda perca dados.
3. **Confirmação em grupo**: várias threads, uma sincronização. Meça vazão e latência.
4. **Falha de sincronização**: o que fazer se `fsync` retornar erro? Em 2018, a equipe do PostgreSQL descobriu que, no Linux, após uma falha o núcleo podia marcar as páginas como limpas: a segunda chamada retornava sucesso sem ter gravado nada. O banco passou a parar e se recuperar pelo log. Tentar de novo pode ser errado.
5. **Corrupção no meio**: um bit troca em um registro antigo. Parar silenciosamente ali perde dados confirmados. Como detectar e avisar?

## Laboratório 2: transações serializáveis

Implemente `Banco` e `Transacao` em `lab2_mvcc.py`. Leitores não bloqueiam ninguém, e o resultado precisa equivaler a **alguma** execução em sequência.

### O ambiente

O teste principal gera 1.500 histórias com quatro transações intercaladas. Para cada uma, tenta todas as ordens em série e verifica se alguma explica o que foi lido e o estado final. Ele não sabe como você implementou; só confere a definição.

Há também testes contra o excesso de cautela: recusar transações que não conflitam reprova.

### Invariantes

1. Uma transação lê sempre a mesma fotografia, além das próprias escritas.
2. Existe uma ordem serial que explica todas as confirmadas.
3. Transações só de leitura sempre confirmam.

### Perguntas antes de codar

- Proteger só contra duas escritas na mesma chave basta?
- Como registrar a leitura de algo que **não existia**?
- Por que uma transação só de leitura pode ser colocada no instante da fotografia dela?

<details><summary>Pista, se estiver travado</summary>

No commit, pergunte: "se eu refizesse agora todas as minhas leituras, o resultado seria o mesmo?" Para buscas por prefixo, guardar as chaves encontradas não é suficiente; guarde a **pergunta**.

</details>

### Extensões sem gabarito

1. **Menos recusas**: sua validação provavelmente recusa histórias que seriam serializáveis. Estude a aula "Serializabilidade sem bloquear leitores" e implemente a detecção de estruturas perigosas. Meça a queda nas recusas.
2. **Coleta de versões**: descarte versões antigas sem quebrar leitores longos.
3. **Threads reais**: hoje o commit é atômico porque não há paralelismo. Torne-o seguro e continue sem bloquear leitores.
4. **Ordem do tempo real**: serializável não significa que a ordem respeite o relógio. Construa uma história serializável e **não** estritamente serializável em um sistema replicado.
5. **Verificador melhor**: testar permutações não passa de poucas transações. Construa um grafo de dependências e procure ciclos, como faz o Elle.

## Laboratório 3: consenso com Raft

Implemente `No` em `lab3_raft.py`. É o laboratório mais difícil e o que mais ensina.

### O ambiente

Cinco nós em uma rede que perde, duplica, atrasa e reordena mensagens. Ela se divide em grupos, e os nós caem perdendo tudo que não é persistente. Tudo é determinístico: a mesma semente repete a mesma catástrofe. A cada passo o simulador confere as invariantes; no fim, cura a rede e exige progresso.

### Invariantes

1. No máximo um líder por termo.
2. Se um nó aplicou um comando em uma posição, nenhum outro aplica outro comando ali. **Nunca.**
3. Com maioria conectada e rede estável, o sistema volta a avançar.

### Ordem sugerida

1. Eleição sem falhas.
2. Replicação sem falhas.
3. Regras de voto: um por termo, e só para quem tem log em dia.
4. Conflito de logs.
5. O caos.

### As regras do Raft

Leia antes a aula "Por que o Raft é seguro", em Artigos e fundamentos, e deixe esta lista aberta. Quase todo defeito é uma regra que você achou que podia simplificar.

**Estado.** Persistente: termo atual, em quem votou nesse termo e o log. Volátil: último índice confirmado e aplicado. O líder guarda, para cada par, o **próximo** índice a enviar (começa no fim do log + 1) e o maior índice **conferido** (começa em 0).

**Todos os nós**

- Toda mensagem leva o termo. Se chegar um termo maior, inclusive em resposta, adote-o, esqueça o voto e vire seguidor.
- Mensagem de termo menor é recusada, e a resposta leva o seu termo.
- Aplique, em ordem, tudo o que estiver confirmado.

**Eleição**

- Seguidor ou candidato sem notícia por um tempo sorteado: aumente o termo, vote em si, reinicie o relógio e peça votos com o índice e o termo da sua última entrada.
- Conceda o voto se ainda não votou em outro neste termo **e** o log do candidato for ao menos tão atual quanto o seu: maior último termo ou, em empate, maior tamanho.
- Reinicie o relógio só ao **conceder** voto ou ao receber `anexar` do líder do termo atual.
- Com maioria dos votos do termo atual, vire líder e mande um batimento já.

**Replicação**

- `anexar` leva a posição e o termo da entrada **anterior** às novas. Se o seguidor não a tem com esse termo, recusa.
- Se tem, percorre as entradas novas: só apaga o próprio log a partir do primeiro ponto em que os **termos divergem**, e acrescenta o que falta.
- O seguidor confirma até o menor valor entre o commit do líder e o último índice conferido por **esta** mensagem.
- Na recusa, o líder recua o próximo índice daquele par e tenta de novo. No sucesso, avança os dois índices, sem nunca diminuir o conferido por causa de uma resposta atrasada.
- O líder confirma o maior índice que a maioria tem, desde que a entrada seja **do termo atual**.

<details><summary>Os seis defeitos mais comuns</summary>

(1) Apagar o fim do log ao receber qualquer mensagem, e não só em conflito: mensagens atrasadas destroem entradas já confirmadas. (2) Confirmar entrada de termo anterior apenas por contagem; veja "A regra que parece exagero" na aula sobre o Raft. (3) Aceitar votos de uma eleição passada. (4) Usar o tamanho do log local para limitar o commit, em vez do último índice conferido com o líder. (5) Reiniciar o relógio de eleição com mensagens de líderes antigos. (6) Não atualizar o termo ao receber uma **resposta** com termo maior.

</details>

### O que o simulador simplifica

A alteração do estado persistente é instantânea e nunca falha. Em um sistema real, ela precisa estar no disco **antes** de a resposta sair, e aqui entra o laboratório 1.

### Extensões sem gabarito

1. **Leitura linearizável** sem gravar no log. Mostre por que um líder que lê direto da própria memória pode responder com dado velho.
2. **Fotografias**: descarte o começo do log e envie o estado a nós muito atrasados.
3. **Pré-voto**: um nó isolado volta com termo alto e derruba um líder saudável. Reproduza e corrija.
4. **Mudança de membros**: estude o defeito encontrado em 2015 na mudança de um servidor por vez e reproduza-o no simulador.
5. **Banco replicado**: junte os laboratórios 1, 2 e 3. Garanta que a repetição de um pedido do cliente não o aplique duas vezes.

## Laboratório 4: diferenciação automática

Implemente `Valor` em `lab4_autograd.py`: o mecanismo que treina redes neurais, em cerca de 60 linhas.

### A ideia

Cada operação guarda de quem veio e sua derivada local. Percorrendo o grafo do fim para o começo, a regra da cadeia **acumula** a contribuição de cada caminho:

```
grad(entrada) += derivada_local × grad(saída)
```

O modo reverso calcula a derivada de uma saída em relação a **todas** as entradas em uma passada. É por isso que treinar com bilhões de parâmetros é possível.

### Invariantes

1. O gradiente coincide com a derivada numérica em expressões aleatórias.
2. Um nó usado várias vezes soma todas as contribuições.
3. Um nó só propaga depois de receber **tudo** o que tinha a receber.

### Perguntas antes de codar

- Em que ordem visitar os nós, e por quê?
- O que acontece com a recursão em um grafo de 20 mil níveis?

<details><summary>Pista, se estiver travado</summary>

A terceira invariante pede ordem topológica. Se os testes simples passam e os aleatórios não, você provavelmente propaga um nó cedo demais ou atribui o gradiente em vez de somar.

</details>

### Extensões sem gabarito

1. **Vetores e matrizes**: refaça com arrays. A parte difícil é o gradiente quando as formas são expandidas automaticamente.
2. **Atenção**: derive no papel o gradiente de softmax com produto escalar e confira numericamente.
3. **Modelo de linguagem mínimo**: treine um que preveja o próximo caractere e explique cada componente removendo um por vez.
4. **Memória**: guarde só alguns valores intermediários e recalcule os outros. Meça a troca entre tempo e memória.
5. **Estabilidade**: encontre três expressões matematicamente corretas que perdem precisão e reescreva-as.

## Laboratório 5: auditoria de segurança

O arquivo `lab5_auditoria.py` já vem escrito e **funciona**. Também tem falhas em todas as cinco funções. Seu trabalho é o de um revisor principal: encontrar, explicar e corrigir sem quebrar o uso legítimo.

### Como fazer

1. Leia o código **sem rodar os testes**. Dê a si mesmo 60 minutos.
2. Para cada função, escreva: o que ela promete, o que supõe e quem controla cada entrada.
3. Liste as falhas, com a causa e um exemplo de entrada que quebre a promessa.
4. Corrija, e só então rode os testes.
5. Compare: o que você não viu? O que eles não cobrem?

O placar que importa é o do passo 5.

### Perguntas para cada função

- Que duas partes do sistema interpretam este valor de forma **diferente**?
- O que muda entre a verificação e o uso?
- O que acontece quando o campo falta?
- Uma resposta diferente revela que algo existe?

<details><summary>Limites das correções de referência</summary>

Elas não são perfeitas, e saber por quê faz parte. Em arquivos, ainda existe uma janela entre verificar e abrir se alguém puder trocar um link na pasta. Em webhooks, devolver o IP só protege se o cliente HTTP **se conectar a ele**, mantiver o nome original no TLS e não seguir redirecionamentos sem validar de novo. O token não verifica emissor nem destinatário.

</details>

### Extensões sem gabarito

1. Feche a janela na leitura de arquivos usando descritores de diretório.
2. Escreva um cliente HTTP que se conecte ao IP validado, com TLS correto e redirecionamentos revalidados.
3. Transforme cada falha em uma **regra automática** com Semgrep e rode em um projeto grande de código aberto. Se achar algo real, siga a política de divulgação do projeto.
4. Escolha uma correção de segurança pública recente, estude a causa e procure variantes em uma cópia local.
5. Passe à memória: escreva em C um programa com um erro espacial e outro temporal, compile com `-fsanitize=address` e explique cada linha do diagnóstico. Depois escreva um gerador de entradas que encontre os dois sozinho. A base está na aula "Segurança de memória".

## Laboratório 6: desempenho

Implemente `rajadas` em `lab6_desempenho.py`: o mesmo resultado da versão lenta, pelo menos 80 vezes mais rápido e com pouca memória.

### O método importa mais que o truque

1. **Preveja** o ganho antes de medir, com a conta escrita.
2. Meça várias vezes e use o **menor** tempo para código isolado: ruído só atrasa. Para serviços, use a distribuição.
3. Se a previsão errou por mais de duas vezes, pare e descubra por quê. É aí que se aprende.

### Invariantes

1. Resultado idêntico ao da versão lenta, inclusive nas bordas da janela.
2. Memória proporcional aos eventos **dentro** da janela, não ao total.

<details><summary>Pista, se estiver travado</summary>

Os eventos chegam em ordem. O que já saiu da janela nunca mais volta a importar para aquele usuário. Cada evento entra uma vez e sai no máximo uma vez.

</details>

### Extensões sem gabarito

1. **Usuários infinitos**: a memória ainda cresce com a quantidade de usuários. Expulse os inativos sem percorrer todos.
2. **Fora de ordem**: aceite eventos com até 5 segundos de atraso. Quando um resultado pode ser considerado final?
3. **Outra linguagem**: reescreva em C, Rust ou Go. Meça falhas de cache e compare um array circular com uma lista encadeada.
4. **Paralelo**: divida entre 8 núcleos e explique por que o ganho não foi de 8 vezes.
5. **Latência sob carga**: coloque atrás de um servidor e meça o p99,9 com taxa de chegada **fixa**. Muitas ferramentas esperam a resposta antes de mandar o próximo pedido; se o servidor trava por 1 s, elas registram um pedido lento em vez das centenas que teriam chegado. É a **omissão coordenada**. Reproduza o erro e meça a diferença.

## Laboratório 8: bilheteria sob falhas

Implemente `Bilheteria` em `lab8_bilheteria.py`: reservar assentos, cobrar, cancelar e se recuperar. Ele acompanha as aulas de pagamentos e de venda de ingressos, em System design.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 8
```

### O ambiente

O banco é confiável, mas o processo cai antes ou depois de gravar, e uma transação em conflito roda duas vezes. O provedor de pagamento estoura o prazo de três jeitos: o pedido se perdeu, foi executado ou **ainda vai chegar**. De fora, os três são iguais. São 400 histórias sorteadas, cada uma repetível pela semente.

### Invariantes

1. Um assento nunca pertence a dois pedidos confirmados.
2. Depois de tudo resolvido, dinheiro retido e pedido confirmado coincidem: **um se, e somente se, o outro**.
3. O que foi confirmado ao cliente não volta atrás, a menos que ele cancele.
4. Depois que o provedor volta ao normal, nada fica pendente.

### Perguntas antes de codar

- O que precisa estar gravado **antes** de chamar o provedor?
- Em que estados o assento está ocupado? Em quais isso depende do relógio?
- `consultar` devolveu `None`. O que você sabe agora? E o que ainda não sabe?
- A resposta do provedor chegou, mas outro processo mexeu no pedido enquanto você esperava. Como perceber?

<details><summary>Pista, se estiver travado</summary>

Desenhe os estados e marque os que representam "há algo em andamento lá fora". Para cada um, a recuperação deve ter uma ação que se possa **repetir sem medo**. Se você precisa descobrir o que aconteceu antes de agir, procure uma ação que dê certo nos três casos.

</details>

<details><summary>Os cinco defeitos mais comuns</summary>

(1) Tratar prazo estourado como recusa: a cobrança chega depois, e o cliente paga por nada. (2) Concluir que não houve cobrança porque a consulta não achou. (3) Criar uma chave nova a cada tentativa. (4) Deixar a reserva expirar com o pagamento em andamento. (5) Gravar a conclusão sem conferir se o pedido ainda está no estado em que você o deixou.

</details>

### Extensões sem gabarito

1. **Desistência**: um pagamento pendente há uma hora prende o assento. Desenhe um modo de desistir que continue correto mesmo se a cobrança chegar depois. Que promessa do provedor seria necessária?
2. **Banco real**: troque o simulador por PostgreSQL ou SQLite, com uma tabela de assentos, e mantenha os testes.
3. **Escala da recuperação**: a referência percorre todos os pedidos. Faça-a olhar só os pendentes, com espera crescente por pedido.
4. **Livro contábil**: registre cada movimento em partidas dobradas e prove, ao fim de cada história, que a soma é zero.
5. **Verificação**: modele os estados no verificador da aula "Verificar projetos antes de construir" e procure um defeito que as 400 histórias não alcancem.

## Laboratório 9: um transformer do zero

Implemente `lab9_transformer.py`: atenção, camadas, treino e geração com cache. O motor de gradientes para matrizes já vem pronto em `matriz.py`; é a versão ampliada do que você fez no laboratório 4.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 9
```

### O ambiente

O modelo vê quatro símbolos sorteados e precisa repeti-los. Como são sorteados, não há o que decorar: ele tem de **aprender o mecanismo** de olhar para trás. Tudo em Python puro. A referência treina em poucos segundos; se a sua passar de um minuto, procure trabalho repetido.

### Invariantes

1. A previsão na posição `i` não depende de nada depois de `i`.
2. Todo parâmetro recebe gradiente, e ele bate com o cálculo numérico.
3. A perda antes do treino é próxima de ln(vocabulário).
4. Gerar com cache dá as **mesmas** notas da chamada completa, por uma fração do custo.

### Perguntas antes de codar

- Qual a forma de cada matriz, em cada linha? Escreva todas no papel.
- Por que a máscara entra **antes** do softmax, e não depois?
- Com cache, a máscara ainda é necessária? Por quê?
- Os gradientes se acumulam em `.g`. Quando zerar?

### Ordem sugerida

1. `atencao_cabeca`, com o teste feito à mão.
2. `Modelo` com uma cabeça e uma camada; depois, várias.
3. Os testes de futuro, de perda inicial e de gradiente.
4. `treinar`. Antes do teste oficial, decore **um** exemplo.
5. `passo` e `gerar`.

<details><summary>Os cinco defeitos mais comuns</summary>

(1) Zerar as notas do futuro em vez de usar um número muito negativo: zero ainda recebe peso no softmax. (2) Esquecer uma matriz em `parametros`: ela nunca aprende, e o modelo ainda melhora, o que esconde o erro. (3) Não zerar os gradientes entre passos. (4) No cache, usar sempre a posição 0. (5) Alterar o cache recebido em vez de criar outro: dois caminhos de geração a partir do mesmo ponto se misturam.

</details>

### Extensões sem gabarito

1. **Abra o modelo**: imprima os pesos da atenção em cada posição, antes e depois do treino. A sequência se repete a cada quatro símbolos. Preveja quantas posições para trás ele deve olhar e confira.
2. **Período variável**: sorteie o tamanho da sequência a cada exemplo. A posição já não basta; é preciso **achar** o símbolo anterior igual. Compare modelos de uma e de duas camadas e explique o que a segunda acrescenta.
3. **Texto**: treine por letras em um texto seu. Compare a perda com a de contar pares de letras.
4. **LoRA**: congele o modelo treinado e ensine a repetir ao contrário com correções de posto 2. Quantos parâmetros bastam?
5. **Quantização**: arredonde os pesos para 8, 4 e 2 bits. Em que ponto quebra, e em que camada primeiro?

## Laboratório 10: busca com avaliação

Implemente `lab10_rag.py`: dividir documentos, buscar por palavras e por significado, respeitar permissões e medir com honestidade. Não usa modelo de linguagem: o alvo é a parte que decide se ele terá chance de acertar.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 10
```

### O ambiente

Documentos de uma empresa fictícia, com armadilhas reais: seções iguais em documentos diferentes, uma política revogada quase idêntica à atual, códigos parecidos, textos restritos ao RH e à diretoria. A função `vetorizar` imita um modelo de vetores: entende que "laptop" é "notebook" e **confunde** NF-204 com NF-205, como os de verdade costumam fazer.

### Invariantes

1. Nenhum trecho aparece para quem não tem acesso, em posição alguma.
2. Um trecho faz sentido lido sozinho.
3. Pedidos de `k` resultados devolvem `k`, se houver tantos permitidos: filtre **antes** de cortar.
4. As medidas dão o valor certo em casos calculados à mão.

### Como trabalhar

1. Escreva primeiro `revocacao` e `posicao_reciproca`. Medir vem antes de melhorar.
2. Faça a busca por palavras e meça com as perguntas de `dados_lab10.py`.
3. Faça a por vetores. Compare **quais** perguntas cada uma perde.
4. Junte as duas e só então rode os testes. Não ajuste nada olhando as perguntas deles: isso transforma a prova em treino.

<details><summary>Pista, se a fusão piorar o resultado</summary>

Não some notas de escalas diferentes; some posições. E deixe fora da lista quem teve nota **zero**: um trecho sem nenhuma relação não pode ganhar pontos só por estar em 40º lugar.

</details>

### Extensões sem gabarito

1. **Dizer "não sei"**: escreva 15 perguntas sem resposta nos documentos e crie um critério. Mostre a troca entre recusar demais e responder errado.
2. **Curva de poder**: simule duas versões com 80% e 85% de acerto. Quantas perguntas são necessárias para o teste pareado perceber a diferença em 8 de cada 10 vezes?
3. **Permissão dinâmica**: alguém perde o acesso durante a conversa. O que mais guarda trechos além do índice?
4. **Seus documentos**: troque os dados por 50 arquivos seus e um modelo de vetores real. A busca por palavras ainda faz diferença?
5. **Envenenamento**: escreva um documento que apareça no topo de quase toda pergunta. Depois, defenda-se.

## Laboratório 12: migração sem parar

Implemente `Migrador` em `lab12_migracao.py`: copie um sistema legado para um novo enquanto os usuários continuam gravando, e faça a virada sem perder nada. Ele acompanha as aulas de integração e de migração, em Arquitetura de soluções.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 12
```

### O ambiente

Há duas fontes: páginas com o estado atual e um log de mudanças. O log repete entregas, às vezes fora de ordem, e não conhece os registros antigos. Uma página pode envelhecer entre a leitura e a gravação, porque outro migrador trabalha ao mesmo tempo. O processo cai antes ou depois de gravar. Alguns registros são inválidos.

### Invariantes

1. Terminado o trabalho, o novo é igual ao legado, inclusive no que foi **excluído**.
2. Uma versão antiga nunca substitui uma recente, venha de onde vier.
3. O marcador de progresso e os dados mudam **juntos**.
4. Um registro ruim fica visível, e não para os demais.
5. Se a virada falhar, o legado volta a aceitar escritas.

### Perguntas antes de codar

- Um registro foi excluído, e depois chega uma página velha com ele. O que impede que ressuscite?
- A queda ocorre entre gravar os dados e avançar o marcador. E se for na ordem contrária?
- Por que comparar antes de congelar não prova nada?
- O log e a cópia podem ter **uma só** regra de gravação?

<details><summary>Os cinco defeitos mais comuns</summary>

(1) Apagar a linha na exclusão: a página velha a recria. Guarde a marca com a versão. (2) Avançar o marcador em outra transação. (3) Usar a posição da **última** mudança do lote, que pode ser uma repetida antiga. (4) Comparar só o que existe no legado, sem notar o que sobra no novo. (5) Deixar o legado congelado quando a comparação falha: a migração vira uma parada.

</details>

### Extensões sem gabarito

1. **Volta**: depois da virada, replique do novo para o legado, para poder desistir por uma semana. O que acontece com campos que só existem no novo?
2. **Comparação barata**: com 200 milhões de registros, compare resumos por faixa e desça só onde diferem. É a árvore de Merkle da aula sobre o Dynamo.
3. **Ritmo**: a cópia não pode deixar o legado lento. Regule a velocidade pela latência dele.
4. **Leitura em sombra**: antes da virada, leia dos dois e registre as diferenças, respondendo sempre com o legado.
5. **Referências**: pedidos apontam para clientes. Um pedido chega antes do cliente. E agora?

## Laboratório 13: eventos como fonte da verdade

Implemente `Contas` em `lab13_eventos.py`. Nenhuma tabela guarda o saldo: ele é calculado a partir do que aconteceu. Acompanha a aula "Eventos a fundo", em Arquitetura de software.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 13
```

### O ambiente

O log só cresce, e aceita uma gravação apenas se a conta estiver na versão que você espera. Ele contém eventos de um formato antigo, que não podem ser alterados. O cache pode sumir ou devolver valores de outra versão do programa. O processo cai antes ou depois de gravar.

### Invariantes

1. O saldo nunca fica negativo, em nenhum ponto da história.
2. O mesmo comando, repetido quantas vezes for, tem um só efeito e a mesma resposta.
3. O passado não muda. Formatos antigos são convertidos **na leitura**.
4. Tudo que não é o log pode ser apagado e refeito.

### Um caminho

1. Separe duas funções puras: `decidir(estado, pedido)`, que pode recusar, e `aplicar(estado, evento)`, que nunca recusa.
2. Faça `executar` e `saldo` relendo tudo. Os testes de regras passam.
3. Acrescente o conflito e o comando repetido.
4. Converta os eventos antigos.
5. Só então, instantâneos e projeção.

### Perguntas antes de codar

- Por que `aplicar` não pode validar? Pense em uma regra que muda no ano que vem.
- Um saque aceito é repetido com o saldo já zerado. A resposta é "aceito" ou "recusado"?
- O que precisa estar no instantâneo, além do saldo?
- Uma projeção leu um lote, e outra pessoa mandou reconstruir. O que acontece ao gravar o lote?

<details><summary>Os cinco defeitos mais comuns</summary>

(1) Após um conflito, gravar de novo a decisão antiga: os dois saques passam. Leia e **decida** outra vez. (2) Validar as regras antes de procurar o comando repetido. (3) Instantâneo sem os comandos já vistos: a repetição volta a ter efeito. (4) `int(0.29 * 100)`, que dá 28. (5) Na projeção, conferir só se a posição já passou. Depois de uma reconstrução ela **volta** a zero, e o lote cria um buraco. Exija que seja a mesma posição lida.

</details>

### Extensões sem gabarito

1. **Transferência** entre contas. São dois fluxos e nenhuma transação comum. Que eventos a deixam visível e recuperável no meio?
2. **Esquecer uma pessoa**: tire os dados pessoais dos eventos ou cifre-os com uma chave que possa ser destruída.
3. **Comandos sem fim**: o instantâneo cresce a cada comando. Por quanto tempo é preciso lembrar?
4. **Projeção nova no ar**: monte a versão 2 do ranking ao lado da 1 e troque sem intervalo vazio.
5. **Correção de um erro**: um depósito foi digitado com um zero a mais há três meses. Que evento você grava, e o que muda no relatório daquele mês?

## Laboratório 14: doze reclamações

O arquivo `lab14_defeitos.py` já vem escrito e **funciona**, até que os clientes começam a usá-lo. No topo há doze chamados, escritos como chegam na vida real. Cada um tem uma causa. Acompanha as aulas de depuração, concorrência e SQL, em Engenharia de software.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 14
```

### Como fazer

1. **Não rode os testes ainda.** Eles são o gabarito.
2. Para cada chamado, escreva uma hipótese só com a leitura da reclamação. Anote quantas acertou.
3. Reproduza: algumas linhas de Python que mostrem o erro.
4. Corrija a causa, não o sintoma.
5. Rode os testes. O número do teste é o do chamado.

### Invariantes

1. Todo uso que já funcionava continua funcionando.
2. A correção vale com **vários processos** no mesmo banco.
3. Nenhuma falha é escondida.

### Perguntas antes de corrigir

- O que a Ana tem que os outros clientes não têm?
- Por que o problema começou na **décima** venda, e não na centésima?
- Quais dos doze um teste com um só cliente e um só produto nunca pegaria?
- Os chamados 4 e 5 estão na mesma consulta. Corrigir um esconde o outro?

<details><summary>Onde as correções costumam falhar</summary>

(2) Subtrair três horas: o Brasil já teve horário de verão, e as vendas antigas ficam erradas. (4) Usar `SUM(DISTINCT ...)`: dois pedidos de mesmo valor viram um. (6) Trocar `<` por `<=`: as vendas param de sumir e passam a repetir. (7) Uma trava em memória: não vale para outro processo. (9) Limpar o cache ao mudar o preço: outro processo também muda. (10) Contar como sucesso um `UPDATE` que não alterou nenhuma linha.

</details>

### Extensões sem gabarito

1. **Mais uma disputa**: `registrar_venda` lê o maior código e depois grava. Mostre a falha com dois processos e corrija.
2. **Cache de volta**: o preço é lido milhares de vezes por segundo. Traga o cache com uma defasagem máxima que o negócio aceite, e teste essa promessa.
3. **Regras automáticas**: escreva um verificador, com `ast`, que ache argumento padrão mutável e `except` que engole tudo. Rode em um projeto seu.
4. **Seu próprio laboratório**: pegue três defeitos reais do seu trabalho, reduza cada um a vinte linhas e entregue a um colega só a reclamação.

## Laboratório 17: inventário de criptografia

Implemente três funções em `lab17_inventario.py`: uma lê certificados, outra varre um projeto atrás de criptografia, e a terceira diz **por onde começar** a troca. Acompanha a aula "Migrar com prazo", em Pesquisa e criação.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 17
```

### O ambiente

Você recebe arquivos como texto: configurações, chaves de SSH, tokens, documentação e certificados colados no meio de tudo isso. Há iscas em toda parte. Um comentário cita um algoritmo que ninguém usa. Um certificado com P-384 traz, em uma extensão qualquer, o identificador da P-256. Outro foi cortado ao meio por quem copiou.

As chaves e as assinaturas são bytes sorteados. Nada aqui abre nada, e nada usa a rede. Só a biblioteca padrão vale: você mesmo lerá o formato binário dos certificados.

### Invariantes

1. O algoritmo informado é o da **chave do dono**. O da assinatura pertence a quem emitiu.
2. O que não deu para ler **aparece** no resultado. Um inventário que esconde o que não entendeu é pior que nenhum.
3. Uma entrada estragada causa `ValueError`, e nunca outro erro, uma volta sem fim ou uma resposta inventada.
4. Nenhum trabalho começa antes de terminar aquilo de que ele depende.
5. Um achado sem dono não some da fila: vai para uma lista à parte.

### Um caminho

1. O formato binário é sempre **tipo, tamanho, conteúdo**, e o conteúdo pode ser uma lista de outros iguais. Escreva uma função que leia um item e devolva onde o próximo começa.
2. Faça todas as conferências de limite nela, e em nenhum outro lugar.
3. Imprima a árvore de um certificado seu. O comando `openssl asn1parse` mostra a mesma coisa, para comparar.
4. Tire os campos, um por vez. Deixe a extensão de autoridade por último.
5. Só então varra os arquivos. A fila vem no fim, e é a parte curta.

### Perguntas antes de codar

- Procurar os bytes do identificador da P-256 no certificado inteiro acha quase todos. Quais ela acha a mais?
- O certificado do site usa P-256, e a autoridade que o emitiu também. Qual dos dois o navegador vai recusar em março?
- O emissor de tokens e o verificador usam o mesmo algoritmo. Quem muda primeiro? E se houver um aplicativo antigo no celular dos clientes?
- Uma data escrita com dois dígitos de ano diz "55". Que ano é?

<details><summary>Os defeitos mais comuns</summary>

(1) Supor que o campo de versão existe: em certificados antigos ele falta, e todos os outros andam uma casa. (2) Ver a extensão de restrições básicas e concluir que é autoridade. Ela também aparece para dizer que **não** é. (3) Aceitar bytes sobrando depois do fim. (4) Ler o tamanho e confiar nele: um byte trocado pede quatro bilhões de bytes. (5) Contar o bit de sinal no tamanho da chave RSA e informar 2.056. (6) Na fila, propagar a data só para o vizinho. A dependência da dependência também precisa andar para trás.

</details>

### O que a fila ensina

Rode a sua função com a empresa fictícia de `dados_lab17.py`, em 4 de janeiro de 2027. O túnel das clínicas devia ter começado em **novembro**. O firmware, cujo prazo é dezembro, precisa começar em **março**. E o aplicativo, que não tem criptografia nenhuma para trocar, entra na fila em julho, porque o emissor de tokens não pode mudar antes dele. É a linha que uma planilha ordenada por algoritmo nunca mostraria.

### Extensões sem gabarito

1. **Um projeto seu**: rode a varredura em um repositório de verdade. Anote cada falso alarme e cada uso que ela perdeu, e transforme três deles em testes.
2. **A cadeia toda**: dado o certificado do site e uma pasta de intermediários, monte a cadeia pelo emissor e diga qual elo tem P-256.
3. **Código-fonte**: ache chamadas que geram chaves, com `ast`. O que fazer quando a curva vem de uma variável?
4. **Só o que mudou**: rode na integração contínua e falhe apenas se um uso **novo** de curva pequena aparecer. Como tratar os antigos sem calar o alarme para sempre?
5. **Formato aberto**: exporte para o CycloneDX, que tem um perfil para inventários de criptografia. O que se perde na conversão?

## Laboratório 18: um motor de execução durável

Implemente `Motor` em `lab18_fluxos.py`. Ele executa processos longos, que esperam dias, falham no meio e **continuam de onde pararam**. Acompanha a aula "Um fluxo durável por dentro", em Temas para 2027 em diante. O motor de lá tem trinta linhas; este precisa sobreviver ao mundo.

```bash
cd ~/esturos/conteudo/laboratorios
python3 testes.py 18
```

### O ambiente

O diário só cresce, e aceita uma entrada apenas se ninguém gravou antes de você. O processo cai antes ou depois de qualquer leitura, gravação ou efeito. Dois motores avançam o mesmo fluxo ao mesmo tempo. Sinais de fora chegam repetidos, cedo demais, ou no instante exato em que o prazo vence. E o código do fluxo **muda** enquanto milhares deles estão no meio do caminho.

Os testes derrubam o processo em **cada** ponto possível, um por vez, e comparam o resultado com o da execução sem quedas.

### Invariantes

1. O resultado de um fluxo é o mesmo, com ou sem quedas.
2. Todo efeito recebe a mesma chave em toda repetição, e nenhuma chave serve a dois efeitos.
3. Uma decisão que dependeu do relógio ou de um sinal fica gravada **antes** de o fluxo agir sobre ela.
4. Se o código não combina com o diário, nada é gravado e nada é executado.
5. Nenhum `except Exception` no código do fluxo consegue engolir uma parada do motor.

### Um caminho

1. Escolha as entradas do diário no papel. Para cada uma, responda: se a queda vier logo depois, o que o próximo motor conclui?
2. `iniciar`, `passo` sem falhas e o fim. O teste das chaves passa.
3. Falhas temporárias, com a contagem no diário.
4. `agora` e `dormir`.
5. `sinal`, que é o mais difícil. Depois, `mudou`.

### Perguntas antes de codar

- O fluxo parou esperando um sinal. O que, no diário, prova que ele **chegou** até ali?
- O prazo venceu às 10h, o motor estava desligado, e o sinal chegou às 10h05. Ao religar às 11h, o que o fluxo vê?
- Dois sinais com o mesmo nome estão guardados. Como o segundo `ctx.sinal` sabe qual já foi usado, depois de uma queda?
- O código novo termina um passo antes do antigo. Que linha percebe isso?

<details><summary>Os defeitos mais comuns</summary>

(1) Contar o tempo a partir de agora: a cada reinício, `dormir` recomeça. Grave quando a espera **começou**. (2) Interromper o fluxo com uma `Exception` comum: um `try` do usuário a engole, e o fluxo segue por um caminho que nunca aconteceu. O mesmo vale para o conflito de gravação. (3) Tratar como nova uma execução parada em uma espera: `mudou` olha só os comandos concluídos, e a espera pendente fica de fora. (4) Usar o nome do passo como chave: dois passos iguais viram um. (5) Recusar o início porque o diário não está vazio, quando havia só um sinal adiantado. (6) Conferir a divergência só nos comandos pedidos, e não ver que o código terminou antes do diário.

</details>

### O limite do motor

Nenhum teste exige que cada efeito rode **uma** vez. Isso é impossível: a queda pode vir entre fazer e gravar. O que os testes exigem é que, repetido com a mesma chave, o efeito conte uma vez só no destino. Se o seu destino não aceita chave, a garantia não existe, e é o fluxo que precisa perguntar antes: *isto já foi feito?*

### Extensões sem gabarito

1. **Diário de verdade**: guarde em SQLite e rode dois processos de sistema. Mate um deles, com `kill -9`, em momentos sorteados.
2. **Histórico longo**: depois de mil comandos, retomar fica lento. Encerre com um resumo e recomece dele, sem perder sinais guardados.
3. **Passos em paralelo**: dispare três e espere todos. Como numerar os comandos se eles terminam em ordem diferente a cada vez?
4. **Cancelar**: um pedido de cancelamento chega no meio. Quais compensações rodam, e o que acontece se uma delas falhar?
5. **Teste de versão**: grave diários reais, sem dados pessoais, e rode o código novo contra eles na integração contínua. Quantas divergências ele teria causado no último mês?
6. **Um agente**: faça cada chamada ao modelo e a cada ferramenta ser um passo. O que muda quando a resposta tem dez mil palavras?
