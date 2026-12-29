# System design

## Um roteiro para qualquer sistema

Projetar um sistema em 45 minutos não testa memória de tecnologias. Testa se você transforma um pedido vago em decisões justificadas.

### O roteiro

| Etapa | Tempo | Resultado |
|---|---|---|
| 1. Requisitos | 5 min | 3 funções e 3 qualidades com número |
| 2. Contas | 5 min | Requisições por segundo, volume, banda |
| 3. Entidades e API | 5 min | Dados principais e operações |
| 4. Desenho simples | 10 min | Algo que **funciona**, sem escala |
| 5. Aprofundar | 15 min | Os dois pontos que vão quebrar primeiro |
| 6. Falhas e resumo | 5 min | O que acontece quando cada parte cai |

O erro mais comum é pular do pedido para as caixas. O segundo é aprofundar o que você domina, e não o que é difícil **neste** problema.

### Perguntas que mudam o desenho

- Qual a proporção entre leitura e escrita?
- Quanto atraso é aceitável até todos verem um dado novo?
- O que é pior: responder errado ou não responder?
- O tráfego é constante ou tem picos?
- Algum item concentra o acesso, como um famoso com milhões de seguidores?

### Contas de cabeça

Um dia tem 86.400 segundos; arredonde para **100 mil**. Então:

```
1 milhão por dia  ≈ 10 por segundo
pico              ≈ 2 a 5 vezes a média (10 ou mais em eventos)
1 milhão × 1 KB   = 1 GB
```

Exemplo: 50 milhões de usuários leem 20 mensagens por dia. São 1 bilhão de leituras, ou **10 mil por segundo**, com picos de talvez 40 mil. Se cada um escreve uma mensagem de 1 KB a cada dez dias: 5 milhões por dia, 50 escritas por segundo, **5 GB por dia**, menos de 2 TB por ano. Conclusão: o desafio é ler, não guardar.

A conta só serve se **mudar uma decisão**. Diga qual.

### Latências para lembrar

Ordens de grandeza:

| Operação | Tempo |
|---|---|
| Memória | 100 ns |
| Leitura aleatória em SSD | 100 µs |
| Ida e volta na mesma região | 0,5 ms |
| Ida e volta entre São Paulo e o leste dos EUA | 110 a 130 ms |

Uma tela que faz dez chamadas **em sequência** entre continentes passa de um segundo, com qualquer servidor.

### Diga as trocas em voz alta

Modelo: *"Escolho X porque Y importa mais aqui. O preço é Z, e mudaria se W."* Uma frase assim vale mais que três tecnologias citadas.

### Pratique

Faça só as etapas 1 e 2 para um serviço de compartilhamento de fotos com 10 milhões de usuários ativos por dia. Cada um vê 50 fotos e 1 em cada 10 publica uma, de 2 MB.

<details><summary>Resposta comentada</summary>

Leituras: 500 milhões por dia, cerca de **5 mil por segundo**, com pico de 15 a 25 mil. Escritas: 1 milhão por dia, 10 por segundo. Armazenamento: 2 TB por dia, **730 TB por ano**, sem cópias nem miniaturas. Banda de saída, com versões de 200 KB: 5 mil × 200 KB = 1 GB/s em média. Decisões que saem disso: arquivos em armazenamento de objetos, nunca no banco; rede de distribuição para a banda; várias resoluções; e um banco pequeno só para metadados. Se suas contas não levaram a essas quatro, volte e pergunte o que cada número implica.

</details>

### Cartões

**P:** Quantas requisições por segundo equivalem a 1 milhão por dia?
**R:** Cerca de 10 em média, com picos de 2 a 5 vezes isso.

**P:** Quando uma estimativa é útil em um projeto?
**R:** Quando muda uma decisão.

**P:** O que desenhar antes de falar em escala?
**R:** Uma versão simples que funciona. Depois se aprofunda o que quebra primeiro.

## Os blocos de construção

### Balanceador

Distribui requisições entre cópias do serviço. Só funciona bem se elas forem **sem estado**: sessão e arquivos ficam fora. O sorteio de dois servidores, com escolha do menos ocupado, chega perto do ideal com pouca informação.

A verificação de saúde tem uma armadilha: se ela testa o banco e o banco fica lento, **todos** os servidores saem ao mesmo tempo. Verifique se *este* processo consegue atender, e não o mundo inteiro.

```mermaid
%% Servidores sem estado: qualquer cópia atende qualquer pedido, porque sessão, arquivos e dados ficam fora.
flowchart TD
  U([Usuários]) --> L[Balanceador]
  L --> A[Servidor 1]
  L --> B[Servidor 2]
  L --> C[Servidor 3]
  subgraph estado[O estado fica aqui]
    S[(Sessões)]
    D[(Banco)]
    O[(Arquivos)]
  end
  A --> estado
  B --> estado
  C --> estado
```

### Cache

O padrão mais comum: procure no cache; se faltar, busque no banco e guarde com validade.

| Problema | O que acontece | Defesa |
|---|---|---|
| Dado velho | Banco mudou, cache não | Validade curta e apagar ao escrever |
| Estouro | Um item popular vence e mil requisições vão ao banco | Só uma busca, as outras esperam |
| Vencimento em massa | Muitos itens vencem juntos | Validade com sorteio |
| Inexistentes | Buscas por chaves que não existem passam sempre | Guardar o "não existe" por pouco tempo |

A conta que importa é a dos **erros** de cache. Passar de 98% para 99% de acerto parece pouco e corta pela metade a carga do banco. O inverso também: cair de 99% para 95% a multiplica por cinco. Seu banco aguenta o cache vazio?

```mermaid
%% Cache com busca no banco quando falta: a primeira leitura paga a viagem, as seguintes não.
sequenceDiagram
  participant A as Aplicação
  participant C as Cache
  participant B as Banco
  A->>C: produto 7?
  C-->>A: não tenho
  A->>B: produto 7?
  B-->>A: dados
  A->>C: guarda por 5 minutos
  Note over A,B: próximas leituras
  A->>C: produto 7?
  C-->>A: dados, sem tocar no banco
```

### Fila e log

- **Fila**: cada mensagem é de um consumidor e some depois. Boa para tarefas.
- **Log**: as mensagens ficam, e cada grupo lê no seu ritmo, podendo voltar. Bom para eventos com vários interessados.

No log, a ordem vale **por partição**. Use como chave o que precisa de ordem, como a conta. A fila absorve picos, mas não cria capacidade: se a entrada supera a saída o tempo todo, a espera cresce sem limite. Monitore a **idade da mensagem mais antiga**, não só a quantidade. E mande para uma fila separada o que falhou várias vezes.

```mermaid
%% Na fila, cada mensagem vai para um consumidor só. No log, cada grupo lê tudo, no seu ritmo.
flowchart TD
  subgraph fila[Fila: dividir trabalho]
    F[[1 2 3 4]] -->|1 e 3| T1[Trabalhador A]
    F -->|2 e 4| T2[Trabalhador B]
  end
  subgraph log[Log: vários interessados]
    L[[1 2 3 4]] -->|já leu até 4| G1[Cobrança]
    L -->|já leu até 2| G2[Relatórios]
  end
```

### Replicação

Uma cópia recebe escritas e as repassa às outras. Se a confirmação não espera as réplicas, uma queda pode perder os últimos dados, e quem acabou de gravar pode não ver o que gravou. Solução comum: por alguns segundos, leia da principal o que o próprio usuário alterou.

```mermaid
%% Escritas vão à principal. Quem acabou de gravar lê dela por alguns segundos, para não ver dado velho.
flowchart TD
  E([Escritas]) --> P[(Principal)]
  M([Leitura de quem acabou de gravar]) --> P
  P -.->|cópia com atraso| R1[(Réplica 1)]
  P -.->|cópia com atraso| R2[(Réplica 2)]
  L([Demais leituras]) --> R1
  L --> R2
```

### Particionamento

Quando uma máquina não basta para gravar ou guardar, divida por uma **chave**:

- **Por espalhamento**: distribui bem, dificulta buscar faixas.
- **Por faixa**: facilita varreduras, cria pontos quentes. Uma chave de data manda toda a escrita de hoje para uma partição.

A chave certa coloca na mesma partição o que é consultado junto e tem muitos valores. Trocar a chave depois é uma das migrações mais caras que existem.

**Espalhamento consistente**: com `hash(chave) % n`, passar de 10 para 11 máquinas move cerca de **91%** dos dados. Em um anel, cada máquina cuida de um trecho, e só cerca de 1/11 se move.

```python
import bisect, hashlib

def h(s):
    return int(hashlib.sha256(s.encode()).hexdigest(), 16)

class Anel:
    def __init__(self, maquinas, pontos=100):
        self.anel = sorted((h(f"{m}#{i}"), m) for m in maquinas for i in range(pontos))
        self.chaves = [k for k, _ in self.anel]

    def dono(self, chave):
        i = bisect.bisect(self.chaves, h(chave)) % len(self.anel)
        return self.anel[i][1]

a = Anel([f"m{i}" for i in range(10)])
b = Anel([f"m{i}" for i in range(11)])
moveu = sum(a.dono(str(k)) != b.dono(str(k)) for k in range(10_000))
print(moveu / 10_000)      # perto de 0,09
```

### Pratique

Um item em promoção recebe 80 mil leituras por segundo. O cache é particionado, e uma partição aguenta 50 mil. Como resolver?

<details><summary>Resposta comentada</summary>

Acrescentar partições não ajuda: a chave é **uma só** e continua em uma máquina. Opções, da mais simples: (1) cache de 1 segundo na memória de cada servidor de aplicação; com 40 servidores, o cache central recebe cerca de 40 leituras por segundo; (2) copiar a chave com sufixos, `item:9#1` a `#8`, e sortear na leitura; (3) réplicas de leitura. A primeira resolve quase sempre e custa um segundo de atraso. Para o **estoque** do item, que recebe escritas, a resposta é outra: dividir o contador em partes ou reservar por fila.

</details>

### Cartões

**P:** Cair de 99% para 95% de acerto no cache muda quanto a carga do banco?
**R:** Multiplica por cinco: os erros passam de 1% para 5%.

**P:** Onde a ordem é garantida em um log particionado?
**R:** Dentro de cada partição. A chave deve ser o que precisa de ordem.

**P:** Que vantagem tem o espalhamento consistente?
**R:** Ao mudar o número de máquinas, move só uma fração pequena dos dados.

## A teoria mínima dos sistemas distribuídos

Um programa em uma máquina funciona ou para. Um sistema distribuído pode funcionar **em parte**, sem que ninguém saiba qual parte.

### Três incertezas

1. **Rede**: você mandou e não houve resposta. O pedido se perdeu, a resposta se perdeu ou está lento? De fora, **não há como distinguir**.
2. **Relógios**: máquinas discordam sobre a hora, e o relógio pode andar para trás.
3. **Pausas**: um processo pode parar por segundos, em uma coleta de lixo ou migração de máquina virtual, e voltar achando que nada aconteceu.

### Ordem sem relógio

Diga que A **aconteceu antes** de B se: ocorreram em sequência no mesmo processo; ou A é o envio e B o recebimento da mesma mensagem; ou há uma cadeia dessas relações. Se nada liga os dois, são **simultâneos**, mesmo que os relógios digam outra coisa.

O **relógio de Lamport** é um contador que respeita essa ordem:

```python
class Relogio:
    def __init__(self):
        self.t = 0
    def evento(self):               # também ao enviar: a mensagem leva este valor
        self.t += 1
        return self.t
    def receber(self, t_mensagem):
        self.t = max(self.t, t_mensagem) + 1
        return self.t
```

```python saida
a, b = Relogio(), Relogio()
print("A trabalha:        ", a.evento())
envio = a.evento()
print("A envia, com valor:", envio)
print("B trabalha:        ", b.evento())
print("B recebe:          ", b.receber(envio), "(maior que o envio)")
```

Se A aconteceu antes de B, o número de A é menor. O contrário **não** vale: número menor não prova que veio antes. Para detectar simultaneidade, use relógios vetoriais, explicados na aula sobre o Dynamo.

### CAP, sem lenda

Quando a rede se parte, cada lado escolhe: **recusar** operações e manter uma visão única, ou **aceitar** e divergir. Não é "escolha dois de três", porque a partição não é opcional. E, no dia comum, a troca é outra: **latência ou consistência**, já que confirmar com réplicas distantes leva tempo.

A escolha é por **operação**, não por sistema. A mesma loja aceita catálogo atrasado e recusa vender o último item duas vezes.

### Quóruns

Com `N` cópias, grave em `W` e leia de `R`. Se `W + R > N`, toda leitura toca ao menos uma cópia atualizada. Com N = 3, W = 2 e R = 2, tolera uma máquina fora. Sozinho, isso ainda não garante o comportamento de uma cópia única: escritas simultâneas ou incompletas podem fazer duas leituras seguidas verem o novo e depois o velho.

```mermaid
%% Três cópias, gravação em duas e leitura de duas: a cópia 2 aparece nos dois grupos e traz o valor novo.
flowchart TD
  W([Gravar em 2]) --> A[(Cópia 1: novo)]
  W --> B[(Cópia 2: novo)]
  B <--- R([Ler de 2])
  C[(Cópia 3: velho)] <--- R
```

### A trava que não trava

Um processo pega uma trava com validade de 30 segundos, faz uma pausa de 40 e continua gravando. Outro já pegou a mesma trava. Os dois gravam.

A correção é um **número de guarda**: cada concessão da trava devolve um número crescente, e o armazenamento **recusa** números menores que o último visto. A proteção fica em quem recebe a escrita, não em quem acha que tem a trava.

```mermaid
%% O número de guarda em ação: a escrita atrasada, com número menor, é recusada.
sequenceDiagram
  participant A as Processo A
  participant T as Travas
  participant D as Armazenamento
  participant B as Processo B
  A->>T: quero a trava
  T-->>A: sua, número 33
  Note over A: pausa de 40 segundos
  B->>T: quero a trava
  T-->>B: a de A venceu, sua, número 34
  B->>D: gravar, número 34
  D-->>B: aceito
  A->>D: gravar, número 33
  D-->>A: recusado, já vi o 34
```

### Quando preciso de consenso

Eleger um líder, manter uma configuração única, garantir unicidade entre máquinas. Não escreva o seu: use etcd, ZooKeeper ou um banco que já faça isso. Escreva um só para aprender, no laboratório 3 dos Laboratórios de especialista.

### Pratique

Um serviço de cobrança chamou o provedor, e o prazo de 5 segundos estourou. Liste o que pode ter acontecido e o que fazer.

<details><summary>Resposta comentada</summary>

O pedido pode não ter chegado; ter chegado e falhado; ter **cobrado** e perdido a resposta; ou ainda estar em processamento. Tratar como falha arrisca cobrar duas vezes; tratar como sucesso arrisca não cobrar. O correto é registrar um terceiro estado, **desconhecido**, e resolvê-lo: repetir com a mesma chave de idempotência, ou consultar o provedor pelo seu identificador. Uma conciliação diária pega o que escapar. Sistemas que só modelam sucesso e falha têm esse defeito guardado.

</details>

### Cartões

**P:** O que significa um prazo estourado em uma chamada remota?
**R:** Resultado desconhecido: pode ter executado ou não.

**P:** Qual condição de quórum faz a leitura tocar uma cópia atualizada?
**R:** W + R maior que N.

**P:** Como evitar que um processo pausado grave com uma trava vencida?
**R:** Com um número de guarda crescente, conferido por quem recebe a escrita.

## Escolher e modelar dados

### Comece pelo acesso

Não pergunte "SQL ou NoSQL?". Liste as **consultas** com frequência, volume e atraso aceitável. O modelo sai delas.

| Tipo | Bom em | Cuidado |
|---|---|---|
| Relacional | Relações, transações, perguntas novas | Escala de escrita exige trabalho |
| Documento | Objeto lido inteiro | Relações entre documentos |
| Chave-valor | Acesso por chave, em grande volume | Só responde ao que foi previsto |
| Colunar | Somar bilhões de linhas | Alterar linha a linha |
| Busca textual | Relevância, texto livre | Não é a fonte da verdade |
| Grafo | Muitos saltos entre relações | Raramente necessário |
| Série temporal | Medidas por tempo, compressão | Consultas fora do tempo |

O padrão sensato é um banco **relacional**. Um servidor bem ajustado atende milhares de transações por segundo, e a maioria das empresas nunca passa disso. Saia quando tiver um número que ele não atende.

### Normalizar e duplicar

Guardar cada fato **uma vez** evita contradições. Duplicar acelera a leitura e cria a obrigação de atualizar as cópias. Pergunte se a cópia é mesmo a mesma informação: o preço no pedido **não** é o preço do produto, é o preço *naquele momento*. Copiá-lo é modelar certo.

### Dois mundos

- **Transacional**: muitas operações pequenas, linhas inteiras, dados de agora.
- **Analítico**: poucas consultas enormes, poucas colunas, anos de histórico.

Um relatório pesado no banco de produção derruba a loja. Envie os dados para um armazém colunar: guardar por coluna lê só o necessário e comprime muito, porque valores parecidos ficam juntos.

### Fonte da verdade e derivados

Para cada dado, declare **um** dono. Cache, índice de busca e armazém são derivados: podem ser apagados e reconstruídos. Alimente-os pelo log de mudanças do banco, e não com gravação dupla na aplicação. Teste: *se eu apagar o índice de busca agora, sei reconstruí-lo?*

```mermaid
%% Um dono e vários derivados: tudo o que vem depois do log pode ser apagado e reconstruído.
flowchart TD
  A[Aplicação] -->|grava só aqui| B[(Banco: fonte da verdade)]
  B --> L[[Log de mudanças]]
  L --> C[(Cache)]
  L --> I[(Índice de busca)]
  L --> W[(Armazém analítico)]
```

### Isolamento, na prática

Dois plantonistas consultam "há outro de plantão?", os dois veem que sim e os dois saem. Ninguém fica. Cada transação estava certa sozinha. Isso passa em níveis de isolamento comuns, inclusive por fotografia. Defesas: nível serializável com repetição, travar as linhas lidas com `SELECT … FOR UPDATE`, ou uma restrição no banco. A teoria está na aula de serializabilidade, em Artigos e fundamentos.

Para saldo e estoque, evite ler, calcular e gravar. Faça em um comando, com a condição junto:

```sql
UPDATE estoque SET qtd = qtd - 1 WHERE item = 9 AND qtd >= 1;
-- 0 linhas alteradas: esgotado
```

```sql saida
UPDATE estoque SET qtd = qtd - 1 WHERE item = 9 AND qtd >= 1;   -- o segundo comprador
SELECT * FROM estoque WHERE item = 9;
```

### Pratique

Um aplicativo de mensagens precisa: abrir as últimas 50 mensagens de uma conversa, listar conversas por atividade recente e buscar por palavra. Defina chaves e armazenamento.

<details><summary>Resposta comentada</summary>

**Mensagens**: chave de partição `conversa_id`, ordenadas por um identificador crescente no tempo. As últimas 50 vêm de um só lugar, em sequência. **Lista de conversas**: outra tabela por `usuario_id`, com última atividade e contagem de não lidas, atualizada a cada mensagem; em grupos enormes, isso vira milhares de escritas, então atualize sob demanda. **Busca**: índice textual derivado, alimentado pelo log de mudanças e filtrado pelas conversas do usuário **no servidor**. Particionar mensagens por data poria toda a escrita do dia em um lugar só. Com até alguns milhões de mensagens por dia, tudo isso cabe em um PostgreSQL com bons índices.

</details>

### Cartões

**P:** Por que copiar o preço para dentro do pedido não é redundância ruim?
**R:** É outra informação: o preço no momento da compra, que não deve mudar com o produto.

**P:** Por que usar armazenamento por coluna em análises?
**R:** Lê só as colunas necessárias e comprime melhor, pois valores parecidos ficam juntos.

**P:** Como baixar estoque sem condição de corrida?
**R:** Em um único UPDATE com a condição de quantidade, conferindo quantas linhas mudaram.

## Projeto resolvido: linha do tempo de uma rede social

Tente sozinho por 45 minutos antes de ler. O valor está em comparar as **decisões**.

### Requisitos

Publicar, seguir e ver a linha do tempo em ordem de tempo. 100 milhões de usuários ativos por dia, 10 leituras da linha cada, 1 publicação a cada 5 usuários. Média de 200 seguidores. Linha em menos de 300 ms no p95. Atraso de alguns segundos é aceitável; perder publicação, não.

### Contas

```
leituras       1 bilhão/dia   ≈ 10 mil/s, pico de 40 mil/s
publicações    20 milhões/dia ≈ 200/s
entregas       200/s × 200 seguidores = 40 mil/s
```

São 50 leituras para cada publicação. **Vale trabalhar na escrita para baratear a leitura.**

### Versão simples

```
[App] → [API] → [Banco: usuarios, segue, publicacoes]

SELECT p.* FROM publicacoes p JOIN segue s ON s.seguido = p.autor
WHERE s.seguidor = :eu ORDER BY p.criado_em DESC LIMIT 50;
```

Funciona até alguns milhões de usuários. Quebra porque cada leitura junta centenas de autores.

### Decisão principal

| | Montar na leitura | Entregar na escrita |
|---|---|---|
| Publicar | 1 gravação | 1 por seguidor |
| Ler | Caro | Uma lista pronta |
| Famoso com 50 milhões | Normal | 50 milhões de gravações |
| Usuário inativo | Custo zero | Trabalho jogado fora |

**Combinar**: entregar na escrita para autores comuns; para os que passam de, digamos, 100 mil seguidores, buscar na leitura e juntar. Não entregar a quem não entra há 30 dias; ao voltar, a linha é reconstruída.

```mermaid
%% A combinação: autor comum entrega na escrita, famoso fica para a leitura.
flowchart TD
  P([Nova publicação]) --> Q{{Autor passa de 100 mil seguidores?}}
  Q -->|não| E[Entregar na linha de cada seguidor ativo]
  Q -->|sim| G[Só guardar a publicação]
  E --> L[Leitura: linha pronta]
  G --> B[Leitura: buscar os famosos que sigo]
  L --> J([Juntar e mostrar])
  B --> J
```

### Desenho

```mermaid
%% O caminho de quem publica e o de quem lê encontram-se nas linhas em memória.
flowchart TD
  P([Quem publica]) --> A1[API de publicação]
  A1 --> B[(Banco de publicações)]
  B --> L[[Log de eventos]]
  L --> E[Entregadores]
  E --> M[(Linhas em memória: últimos 800 ids)]
  M <---|1. minha linha| A2[API de leitura]
  B <---|2. famosos que sigo| A2
  A2 -->|3. conteúdo pelos ids| C[(Cache de publicações)]
  R([Quem lê]) --> A2
```

A lista guarda só **identificadores**: 800 × 8 bytes = 6,4 KB por usuário, 640 GB para 100 milhões, antes da sobrecarga da estrutura. Guardar o texto multiplicaria isso e tornaria impossível editar.

### Falhas

- **Entregadores atrasados**: a linha fica velha, mas abre. O log guarda o trabalho.
- **Memória perdida**: reconstruir pela consulta lenta, com limite de reconstruções simultâneas, ou o banco cai junto.
- **Publicação apagada**: não apague de milhões de listas; filtre ao buscar o conteúdo.
- **Bloqueio entre pessoas**: verifique **na leitura**, porque é uma regra de segurança e não pode depender de atraso.

### O que mudaria tudo

Se a linha fosse ordenada por relevância, a lista pronta viraria só uma fonte de **candidatos**, seguida de um modelo que dá nota a algumas centenas deles.

### Pratique

Projete um encurtador de endereços: 100 milhões de novos por mês, 100 leituras por criação. Decida o tamanho do código, como gerá-lo, o armazenamento e o tipo de redirecionamento.

<details><summary>Resposta comentada</summary>

Escritas: cerca de 40 por segundo; leituras: 4 mil, com picos maiores. Com 62 símbolos, 7 posições dão **3,5 trilhões** de códigos, contra 6 bilhões em cinco anos. Gerar com sorteio e chave única no banco: a chance de colisão é de cerca de 0,2% no fim do período, e basta repetir. Um contador seria mais simples, mas permite percorrer os endereços dos outros. Armazenamento: chave-valor ou relacional, 6 bilhões × 500 bytes = 3 TB. Cache na frente, porque poucos códigos concentram o acesso. Redirecionamento **302**, temporário, se você quer contar cliques ou poder desativar; o 301 fica guardado no navegador e tira de você esse controle. Falta em quase toda resposta: tratar **abuso**, pois o serviço será usado para esconder golpes.

</details>

### Cartões

**P:** Em uma linha do tempo, quando entregar na escrita é ruim?
**R:** Para autores com muitos seguidores e para leitores inativos.

**P:** Por que guardar só identificadores na linha pronta?
**R:** Economiza memória e deixa edição e exclusão em um lugar só.

**P:** Quando usar redirecionamento 302 em vez de 301?
**R:** Quando é preciso contar acessos ou mudar o destino, pois o 301 fica guardado no navegador.

## Aprender com falhas reais

### Sobrecarga é o modo de falha padrão

Perto do limite, a espera cresce de forma brusca. Em um modelo simples de fila, o tempo total é o de serviço dividido por `1 − uso`:

| Uso | Tempo, em vezes o de serviço |
|---|---|
| 50% | 2 |
| 80% | 5 |
| 90% | 10 |
| 95% | 20 |

Por isso "ainda tem 10% livre" não tranquiliza. A **lei de Little** completa: itens no sistema = chegada × tempo de permanência. A 200 requisições por segundo, se cada uma leva 50 ms, há 10 em andamento; se passar a levar 2 s, há 400. Se você tem 100 conexões, acabou.

### Defesas

1. **Recusar cedo.** Um erro em 1 ms é melhor que uma resposta em 40 s que ninguém espera mais.
2. **Filas curtas.** Fila longa transforma sobrecarga em trabalho vencido.
3. **Prazo repassado.** Se restam 200 ms ao cliente, avise o serviço de trás.
4. **Prioridade.** Descarte primeiro o que é opcional.
5. **Repetição com orçamento**: no máximo 10% de chamadas extras, por exemplo.

### Um limitador de taxa

O **balde de fichas** permite rajadas curtas e segura a média:

```python
class Balde:
    def __init__(self, por_segundo, capacidade):
        self.taxa, self.cap = por_segundo, capacidade
        self.fichas, self.ultimo = float(capacidade), None

    def permitir(self, agora):
        if self.ultimo is not None:
            self.fichas = min(self.cap, self.fichas + (agora - self.ultimo) * self.taxa)
        self.ultimo = agora
        if self.fichas >= 1:
            self.fichas -= 1
            return True
        return False
```

```python saida
balde = Balde(por_segundo=1, capacidade=3)
for agora in (0, 0, 0, 0, 0.5, 1.2, 5, 5):
    print(f"t = {agora:>3} s ->", "passa" if balde.permitir(agora) else "recusado")
```

Use um relógio **monotônico**, que nunca volta. Limite por cliente, não só no total, para que um não consuma a cota de todos.

### Como testar as promessas de um banco

O método dos testes de consistência, popularizado pelo projeto Jepsen:

1. Vários clientes fazem operações e anotam **início, fim e resultado**, inclusive "não sei".
2. Enquanto isso, provoque falhas: corte a rede entre nós, pause processos, mude relógios.
3. No fim, verifique se existe **alguma ordem** das operações que explique tudo o que foi visto.

Se não existe, a promessa foi quebrada. O método já encontrou perda de dados confirmados em produtos conhecidos, muitas vezes na configuração **padrão**. A lição para o dia a dia: leia o que o banco garante com a *sua* configuração, não o que diz a página inicial.

### Falhas que se repetem

- Configuração publicada em todo lugar de uma vez.
- Certificado vencido.
- Disco cheio de registros.
- Dependência circular: a ferramenta para consertar depende do que caiu.
- Cópia de segurança que nunca foi restaurada.
- Tarefas agendadas todas à meia-noite.

### Pratique

Um serviço atende 1.000 requisições por segundo e cai com 1.200. O banco falha por 30 segundos, e cada cliente repete 3 vezes, na hora. O que acontece quando o banco volta? O que muda no projeto?

<details><summary>Resposta comentada</summary>

Durante a falha, cada pedido vira até 4 chamadas: **4.000 por segundo** contra uma capacidade de 1.200. Quando o banco volta, a carga continua acima do limite, as respostas estouram o prazo, e isso gera novas repetições. O sistema não volta sozinho, embora a causa tenha sumido. Mudanças: espera crescente com sorteio; orçamento de repetição, que limita o total a cerca de 1.100; recusa imediata acima de 1.200; e descarte de pedidos cujo cliente já desistiu. Para sair da situação agora: cortar o tráfego na entrada e devolvê-lo aos poucos.

</details>

### Cartões

**P:** O que diz a lei de Little?
**R:** Itens no sistema = taxa de chegada × tempo médio de permanência.

**P:** Quanto cresce o tempo de resposta a 90% de uso, no modelo simples de fila?
**R:** Dez vezes o tempo de serviço.

**P:** Por que recusar requisições durante uma sobrecarga?
**R:** Uma recusa rápida preserva a capacidade para respostas que ainda interessam a alguém.

## Projeto resolvido: mensagens em tempo real

Tente por 45 minutos antes de ler. O difícil aqui não é o volume: é nunca perder, duplicar ou trocar a ordem de uma mensagem quando a conexão cai no metrô.

### Requisitos

Conversas entre duas pessoas e grupos de até 500, em vários aparelhos, com histórico. 50 milhões de usuários por dia, 40 mensagens enviadas por pessoa, 10 milhões conectados ao mesmo tempo. Entrega em menos de 500 ms para quem está conectado. Mensagem aceita **não se perde**.

### Contas

```
mensagens     50 mi × 40 = 2 bilhões/dia ≈ 20 mil/s, pico de 100 mil/s
volume        2 bi × 200 bytes = 400 GB/dia ≈ 146 TB/ano, por cópia
conexões      10 mi ÷ 100 mil por servidor = 100 servidores
```

As duas primeiras linhas pedem armazenamento particionado. A terceira traz a novidade: servidores **com estado**, porque cada um segura conexões abertas.

### Versão simples

O aplicativo pergunta "há algo novo?" a cada 5 segundos. São 10 milhões ÷ 5 = 2 milhões de consultas por segundo, quase todas vazias, com atraso médio de 2,5 s. Serve para começar e continua útil como plano B quando a conexão permanente falha.

### Decisão 1: quem define a ordem

O relógio do celular mente. O horário do servidor empata e diverge entre máquinas. A solução é um **número de sequência por conversa**, dado pela partição que cuida dela:

```
conversa 42:  … 101 "oi"   102 "chegou?"   103 "sim"
```

Ordem total dentro da conversa, nenhuma entre conversas. É tudo de que as pessoas precisam, e permite particionar por `conversa_id`.

### Decisão 2: a verdade está no log, não no aviso

O erro clássico é tratar a mensagem empurrada pela conexão como **a** entrega. Ela se perde em silêncio. Trate-a como um aviso rápido e deixe a garantia com a sincronização:

1. O aparelho guarda, por conversa, o último número que recebeu sem falhas.
2. Ao conectar, ou ao notar um buraco (veio 105 depois de 103), pede "tudo depois de 103".
3. O servidor responde a partir do log.

Qualquer perda na camada rápida se corrige sozinha.

### Decisão 3: enviar uma só vez

O aparelho cria o identificador da mensagem **antes** de enviar e repete até receber confirmação. O servidor tem chave única em `(conversa, id_do_aparelho)` e devolve o mesmo número na repetição.

```python
class Conversa:
    def __init__(self):
        self.log, self.vistos = [], {}

    def enviar(self, id_cliente, texto):
        if id_cliente not in self.vistos:           # repetição não duplica
            self.log.append(texto)
            self.vistos[id_cliente] = len(self.log)
        return self.vistos[id_cliente]

    def depois_de(self, n):
        return list(enumerate(self.log[n:], n + 1))

c = Conversa()
c.enviar("a1", "oi"); c.enviar("a2", "chegou?")
assert c.enviar("a1", "oi") == 1                    # a confirmação tinha se perdido
assert c.depois_de(1) == [(2, "chegou?")]
```

```python saida
print("reenvio de a1 recebe o número", c.enviar("a1", "oi"))
print("quem viu até 0 recebe:", c.depois_de(0))
print("quem viu até 1 recebe:", c.depois_de(1))
```

### Desenho

```mermaid
%% A mensagem é gravada antes de ser distribuída. Quem está sem conexão recebe um aviso no celular.
flowchart TD
  A([Aplicativo]) <-->|conexão aberta| P[Porteiros]
  P -->|enviar| S[Serviço de conversas]
  S --> H[(Histórico: por conversa e número)]
  S --> L[[Log por conversa]]
  L --> D[Distribuidor]
  P <---|avisar quem está conectado| D
  D -->|sem conexão| V[Aviso no celular]
```

A confirmação ao remetente só sai depois da gravação replicada. Os três sinais da tela correspondem a três fatos: gravada, recebida pelo aparelho, lida.

### Grupos

Guarde a mensagem **uma vez** por conversa, não uma por participante. O que se multiplica é só o aviso: 500 avisos por mensagem. Confirmações de leitura em grupo são piores: 500 leitores geram 500 eventos, cada um interessando a 500 pessoas. Guarde só "Ana leu até 103" e agregue; em grupos grandes, mostre o detalhe apenas quando alguém pedir.

### Presença custa mais que mensagens

Se cada um dos 10 milhões manda um sinal a cada 30 segundos, são **333 mil por segundo**, mais que o pico de mensagens. Mantenha só em memória, com validade, e informe a presença de alguém apenas a quem está com aquela conversa aberta.

### Falhas

- **Cai um porteiro**: 100 mil aparelhos reconectam. Se for na hora, derrubam o próximo. Reconexão com espera sorteada e limite de aceitação por servidor.
- **Deploy**: drene as conexões aos poucos. Trocar os 100 servidores em 10 minutos força 10 milhões de reconexões, 17 mil por segundo.
- **Registro de conexões desatualizado**: o aviso vai ao porteiro errado e some. Não importa, porque a sincronização cobre.
- **Conversa muito ativa**: uma partição sobrecarrega. O limite de 500 pessoas é uma decisão de arquitetura, não só de produto.

### O que mudaria tudo

**Criptografia de ponta a ponta.** O servidor deixa de ler o texto: some a busca no servidor, a prévia de links e a moderação por conteúdo. Cada aparelho tem sua chave, então a mensagem passa a ser cifrada para cada aparelho, ou com uma chave de grupo renovada quando alguém sai. Decida isso no primeiro dia, porque acrescentar depois é refazer.

### Pratique

Um usuário reclama: "no computador a conversa aparece fora de ordem e falta uma mensagem; no celular está certo". Levante hipóteses e diga que dado coletaria.

<details><summary>Resposta comentada</summary>

O celular certo mostra que o **log está correto**; o defeito está no caminho até o computador. Hipótese principal: o cliente do computador mostra as mensagens na ordem de chegada, e não pelo número, e aceitou a 105 sem ter a 104. Segunda: ao detectar o buraco, ele pede "depois de 105", porque avançou o marcador para o **maior** número recebido, e não para o maior sem falhas. A 104 nunca mais virá. Colete a sequência recebida com horários, o marcador salvo e os pedidos de sincronização. A correção vai no cliente, com um teste que entregue 101, 103, 105, 104 e 102 e exija a tela correta.

</details>

### Cartões

**P:** Como ordenar mensagens de uma conversa sem confiar em relógios?
**R:** Com um número de sequência por conversa, dado pela partição responsável por ela.

**P:** Por que a mensagem empurrada pela conexão é só um aviso?
**R:** Ela pode se perder em silêncio. A garantia vem da sincronização a partir do último número recebido sem falhas.

**P:** O que o cliente deve guardar como marcador: o maior número recebido ou o maior sem falhas?
**R:** O maior sem falhas. Com o maior recebido, um buraco nunca é preenchido.

## Projeto resolvido: pagamentos

Aqui a escala é pequena e o erro é caro. Um milhão de pagamentos por dia são **10 por segundo**. Um banco relacional basta com folga; o projeto inteiro é sobre correção.

### Requisitos

Receber de clientes por cartão e Pix, repassar a vendedores com desconto de comissão, estornar total ou parcialmente. Nunca cobrar duas vezes, nunca perder um pagamento, e explicar cada centavo anos depois.

### Versão simples, e por que falha

```
saldo = saldo + valor        -- em uma coluna de vendedores
```

No dia em que o saldo não bate, não há como saber por quê. Um saldo é uma **conclusão**; o que se guarda são os fatos.

### Decisão 1: livro de partidas dobradas

Todo movimento sai de uma conta e entra em outra. A soma de cada transação é **zero**, sempre. Lançamentos nunca são alterados: corrige-se com outro.

```python
from collections import defaultdict

livro = []

def lancar(id_transacao, *partes):
    assert sum(v for _, v in partes) == 0, "não fecha"
    assert all(t != id_transacao for t, _, _ in livro), "repetida"
    livro.extend((id_transacao, conta, v) for conta, v in partes)

def saldos():
    s = defaultdict(int)
    for _, conta, v in livro:
        s[conta] += v
    return dict(s)

# venda de R$ 100, comissão de R$ 10 (em centavos)
lancar("venda-1", ("a receber do provedor", 10_000),
                  ("devido ao vendedor", -9_000), ("receita de comissão", -1_000))
# o provedor deposita, já descontada a tarifa dele
lancar("dep-1", ("banco", 9_700), ("tarifa do provedor", 300),
                ("a receber do provedor", -10_000))

assert saldos()["a receber do provedor"] == 0
assert sum(saldos().values()) == 0
```

```python saida
for conta, valor in saldos().items():
    print(f"{conta:<24}{valor / 100:>10.2f}")
print(f"{'soma':<24}{sum(saldos().values()) / 100:>10.2f}")
```

Dinheiro em centavos **inteiros**. Ao dividir, decida quem fica com o resto: R$ 100,00 em três partes são 33,34, 33,33 e 33,33.

### Decisão 2: o pagamento é uma máquina de estados

```mermaid
%% Os estados de um pagamento. De desconhecido só se sai consultando ou repetindo com a mesma chave.
stateDiagram-v2
  [*] --> Criado
  Criado --> Processando
  Processando --> Aprovado
  Processando --> Recusado
  Processando --> Desconhecido: sem resposta
  Desconhecido --> Aprovado: consulta
  Desconhecido --> Recusado: consulta
  Aprovado --> Parcial: estorno de parte
  Aprovado --> Estornado: estorno total
  Parcial --> Estornado: resto
```

Grave **processando** antes de chamar o provedor. Se o processo cair, alguém saberá que havia algo em andamento. Só transições previstas são aceitas, com condição no próprio comando:

```sql
UPDATE pagamentos SET situacao = 'aprovado'
WHERE id = 'pg-7' AND situacao IN ('processando', 'desconhecido');
-- 0 linhas: outro processo já resolveu; releia antes de agir
```

```sql saida
UPDATE pagamentos SET situacao = 'aprovado'
WHERE id = 'pg-8' AND situacao IN ('processando', 'desconhecido');   -- este já foi recusado
SELECT * FROM pagamentos ORDER BY id;
```

### Decisão 3: idempotência em cada fronteira

| Fronteira | Chave |
|---|---|
| Navegador → sua API | Criada quando a tela abre, não a cada clique |
| Sua API → provedor | O identificador do **seu** pagamento |
| Provedor → você (webhook) | O identificador do evento |
| Pagamento → livro | `venda-{id}`, com chave única |

### Webhooks

O provedor avisa o resultado chamando você. Esses avisos chegam **repetidos, fora de ordem e às vezes nunca**, e qualquer um na internet pode forjar um.

1. Verifique a assinatura sobre o corpo original, byte a byte, e a data.
2. Grave o evento e responda 200 depressa. Processe depois.
3. Não confie na ordem: "estornado" pode vir antes de "aprovado". Na dúvida, consulte o estado atual no provedor.
4. Procure sozinho os pagamentos parados há mais de alguns minutos.

No **Pix**, o normal é justamente assim: o cliente paga no aplicativo do banco dele, e você só descobre por aviso ou consulta. A tela deve aceitar "aguardando", com prazo.

### Decisão 4: conciliação

Todo dia, compare três fontes: seu livro, o relatório do provedor e o extrato do banco. Toda diferença entra em uma fila com dono:

| Diferença | Causa provável |
|---|---|
| Está no provedor, não no livro | Aviso perdido |
| Está no livro, não no provedor | Defeito seu, ou virada do dia |
| Valores diferentes | Tarifa, câmbio, estorno parcial |

É a rede que pega o que todas as outras deixaram passar. Projete-a no **primeiro** mês.

### Desenho

```mermaid
%% O pagamento e seus eventos são gravados juntos. A conciliação confere tudo por fora, uma vez por dia.
flowchart TD
  T([Tela]) --> A[API de pagamentos]
  A --> B[(Banco: pagamentos, livro, eventos)]
  A <-->|cobrança e webhooks| P[Provedor]
  B --> F[[Fila]]
  F --> R[Repasses, notas, e-mails]
  P -->|relatório diário| C[Conciliação]
  B -->|livro| C
  X[Extrato bancário] --> C
```

### Segurança

- Dados de cartão **não passam** pelo seu servidor: o campo é do provedor, e você recebe um substituto (*token*). Isso reduz muito as obrigações do padrão PCI DSS.
- O valor vem do seu banco, nunca da tela.
- Estornos e mudanças de conta de repasse exigem segunda aprovação. Trocar a conta do vendedor é o golpe mais lucrativo do sistema.

### Falhas

- **Provedor lento**: prazo, situação desconhecida, resolução em segundo plano. Nunca "deu erro, tente de novo" sem chave.
- **Segundo provedor**: só mude de provedor se o primeiro respondeu com **recusa ou falha definitiva**. Diante de um prazo estourado, mudar é cobrar duas vezes.
- **Conta muito movimentada**: a conta "receita de comissão" participa de tudo. Não guarde o saldo dela em uma linha travada; some os lançamentos, ou agregue de tempos em tempos.

### Pratique

Venda de R$ 100 com comissão de 10%. O repasse ao vendedor já foi feito. O cliente pede estorno de R$ 40, e a política devolve a comissão proporcional. Escreva os lançamentos e diga o que pode dar errado.

<details><summary>Resposta comentada</summary>

Lançamento: `("a pagar ao cliente", −4.000), ("devido ao vendedor", +3.600), ("receita de comissão", +400)`. Soma zero. Quando o provedor confirmar: `("a pagar ao cliente", +4.000), ("a receber do provedor", −4.000)`, pois ele descontará do próximo depósito. O problema: o saldo do vendedor era zero, já que o repasse saiu, e agora ele **deve** R$ 36. O livro representa isso sem esforço, mas o negócio precisa decidir: descontar da próxima venda, manter uma reserva ou cobrar. Outros riscos: dois estornos simultâneos que somem mais de R$ 100, evitados com a condição no comando; e a tarifa do provedor, que muitas vezes não volta e vira custo seu.

</details>

### Cartões

**P:** Por que não guardar apenas o saldo de uma conta?
**R:** O saldo é uma conclusão. Sem os lançamentos, não há como explicar nem corrigir uma diferença.

**P:** Quando é seguro tentar um segundo provedor de pagamento?
**R:** Só depois de recusa ou falha definitiva do primeiro. Após prazo estourado, há risco de cobrar duas vezes.

**P:** O que a conciliação compara?
**R:** O livro interno, o relatório do provedor e o extrato bancário.

## Projeto resolvido: busca de produtos

A busca parece um problema de velocidade. É um problema de **relevância**, com velocidade como requisito.

### Requisitos

20 milhões de produtos, busca por texto com erros de digitação, filtros por categoria e preço, sugestões enquanto se digita. 5 mil buscas por segundo, pico de 20 mil. p95 de 200 ms. Preço e estoque com atraso de até um minuto na listagem; na compra, sempre exatos.

### Versão simples

`WHERE nome ILIKE '%tenis%'` lê 20 milhões de linhas, não acha "tênis" e devolve em ordem qualquer. O passo seguinte, a busca textual do próprio PostgreSQL, atende bem a catálogos menores e evita um sistema novo. Saia dela quando precisar de relevância ajustada, contagem por filtro e escala de leitura separada.

### O índice invertido

Em vez de "documento → palavras", guarde "palavra → documentos":

```python
import re, unicodedata
from collections import defaultdict

def termos(texto):
    t = unicodedata.normalize("NFD", texto.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")   # tira acentos
    return [p[:-1] if p.endswith("s") and len(p) > 3 else p for p in re.findall(r"\w+", t)]

produtos = {1: "Tênis de corrida azul", 2: "Meias para corrida", 3: "Tenis infantil"}
indice = defaultdict(set)
for id_, nome in produtos.items():
    for t in termos(nome):
        indice[t].add(id_)

def buscar(consulta):
    listas = sorted((indice.get(t, set()) for t in termos(consulta)), key=len)
    return set.intersection(*listas) if listas else set()

assert buscar("tênis") == {1, 3} and buscar("corridas") == {1, 2}
assert buscar("tenis corrida") == {1}
```

```python saida
for consulta in ("tênis", "corridas", "tenis corrida", "bota"):
    print(consulta, "->", [produtos[i] for i in sorted(buscar(consulta))])
```

Dois cuidados: a consulta passa pelo **mesmo** tratamento do documento, e a interseção começa pela lista menor. A regra de plural acima é grosseira de propósito: "tênis" e "ônibus" perdem o "s" dos dois lados e ainda se encontram, mas "flores" e "flor", não. Na prática, usa-se um analisador da língua.

### Dividir o índice

20 milhões × 2 KB são 40 GB. Quatro partes de 10 GB cabem em memória, e cada uma tem três cópias para vazão e falhas. Duas formas de dividir:

- **Por documento**: cada parte tem um pedaço do catálogo. Toda busca consulta **todas** e junta os melhores. É o padrão.
- **Por palavra**: a busca vai só às partes necessárias, mas "corrida" pesa em uma máquina só, e consultas com várias palavras trafegam listas enormes.

O preço da primeira é a **cauda**: com 4 partes, se cada uma é lenta em 1% das vezes, 4% das buscas são lentas; com 100 partes, 63%. Use poucas partes e, se uma demorar mais que o p95, mande uma segunda cópia do pedido a outra réplica e fique com a primeira resposta.

### Relevância em etapas

```mermaid
%% O funil da busca: etapas baratas cortam muito, e a etapa cara só vê o que sobrou.
flowchart TD
  A[20 milhões de produtos] -->|filtros e palavras: barato| B[1.000 candidatos]
  B -->|modelo com 50 sinais: caro| C[40 resultados]
  C -->|diversidade, patrocinados, esgotados| D([Página])
```

1. **Recuperar** barato, sem deixar nada bom de fora.
2. **Ordenar** com calma os poucos que sobraram: texto, vendas, cliques, margem, prazo de entrega.
3. **Ajustar**: diversidade de marcas, patrocinados identificados, esgotados no fim.

Cliques têm viés: o primeiro lugar recebe mais cliques **por ser o primeiro**. Um modelo treinado neles sem correção só confirma a ordem atual.

### Medir

Junte 200 consultas reais, inclusive raras, e marque quais resultados são bons. Acompanhe a proporção de bons entre os dez primeiros, as **buscas sem resultado** e as que terminam em compra. A lista das buscas sem resultado é o melhor plano de trabalho que existe: mostra sinônimos, erros e produtos que faltam.

### Manter atualizado

```mermaid
%% O índice é alimentado pelo log de mudanças. Um índice novo é montado ao lado e trocado pelo apelido.
flowchart TD
  B[(Banco de produtos)] --> L[[Log de mudanças]]
  L --> M[Montador do documento]
  M --> V1[(Índice atual)]
  M -.->|montagem em paralelo| V2[(Índice novo)]
  A[Aplicação] --> N{{Apelido: produtos}}
  N --> V1
  N -.->|depois da troca| V2
```

O índice é **derivado**. Preço e estoque mudam muito mais que descrição; atualizar o documento inteiro a cada venda é caro. Agrupe por alguns segundos, ou guarde só "tem estoque: sim ou não", que muda pouco.

Para mudar a estrutura, monte um índice **novo** ao lado, aplique as mudanças ocorridas durante a montagem, compare os resultados e troque o apelido que a aplicação usa. Voltar atrás é trocar de novo.

### Sugestões enquanto digita

São várias consultas por busca, e a resposta precisa vir em menos de 100 ms. Calcule antes: para cada começo de palavra, as dez sugestões mais usadas. "ten" → tênis, tênis feminino, tenda. Atualize por hora, guarde em cache no próprio navegador e espere uns 150 ms sem digitação antes de pedir. **Filtre** o que entra: sugestões vêm do que as pessoas digitam, e elas digitam nomes, documentos e ofensas. Exija um mínimo de usuários diferentes.

### Falhas

- **Uma parte fora**: devolva o que as outras acharam e registre. Incompleto é melhor que nada aqui; em uma busca jurídica, não seria.
- **Índice fora**: mostre categorias e mais vendidos, do cache.
- **Consulta cara**: limite termos, páginas e tempo. Ninguém precisa da página 500, só robôs.

### Pratique

Depois de incluir sinônimos, "capa de celular" passou a mostrar celulares no topo. As vendas da categoria caíram 8%. O que houve, e como evitar a repetição?

<details><summary>Resposta comentada</summary>

Provavelmente alguém ligou "capa de celular" a "celular" nos **dois sentidos**, ou a palavra "celular", presente nos dois, passou a pesar mais. Como celulares vendem e são clicados muito, os sinais de popularidade os empurraram para cima. Correção imediata: desfazer o sinônimo. De fundo: usar a **categoria provável** da consulta como sinal, já que quase todos que buscam "capa de celular" compram em acessórios. Para evitar: rodar as 200 consultas marcadas a cada mudança e barrar se as piores caírem, mesmo com a média subindo; lançar para parte dos usuários; e tratar o arquivo de sinônimos como código, com revisão.

</details>

### Cartões

**P:** O que é um índice invertido?
**R:** Uma estrutura que leva de cada palavra aos documentos que a contêm.

**P:** Com 100 partes, cada uma lenta em 1% das vezes, quantas buscas são lentas?
**R:** Cerca de 63%, porque a busca espera a mais lenta.

**P:** Por que cliques são um sinal enviesado de relevância?
**R:** As primeiras posições recebem mais cliques por estarem em cima, mesmo sem serem melhores.

## Projeto resolvido: plataforma de vídeo

Vídeo inverte a intuição: quase todo o custo está em **bytes saindo**, e não em processamento ou banco de dados.

### Requisitos

Enviar, processar e assistir. 100 milhões de usuários por dia, uma hora assistida cada. 500 mil vídeos novos por dia, de 5 minutos em média. Começar a tocar em menos de 2 s, não travar, e funcionar em rede ruim.

### Contas

```
saída     100 mi × 3.600 s × 4 Mb/s ÷ 86.400 s ≈ 17 Tb/s em média, uns 50 no pico
envio     500 mil × 5 min × 60 MB/min = 150 TB/dia de originais
versões   todas as resoluções somam ~10 Mb/s → 75 MB/min → 190 TB/dia
```

Nenhum centro de dados seu entrega 50 Tb/s. A **rede de distribuição** (CDN) não é otimização: é o projeto. O resto existe para alimentá-la.

### Decisão 1: entregar em pedaços

Um arquivo único de 5 minutos obriga a escolher a qualidade no começo. Em vez disso, corte cada vídeo em **segmentos** de 2 a 6 segundos, cada um em várias qualidades, com um arquivo de lista. É a ideia dos formatos HLS e DASH. O aplicativo escolhe a qualidade **a cada segmento**:

```python
QUALIDADES = [0.4, 1.0, 2.5, 5.0, 8.0]      # Mb/s

def escolher(banda, reserva_s, atual):
    if reserva_s < 5:                       # prestes a travar: segurança
        return QUALIDADES[0]
    cabem = [q for q in QUALIDADES if q <= banda * 0.7] or [QUALIDADES[0]]
    alvo = cabem[-1]
    if alvo > atual and reserva_s < 15:     # só sobe com folga, para não oscilar
        return atual
    return alvo

assert escolher(banda=10, reserva_s=20, atual=2.5) == 5.0
assert escolher(banda=10, reserva_s=8, atual=2.5) == 2.5
assert escolher(banda=2, reserva_s=20, atual=5.0) == 1.0
```

```python saida
atual = 2.5
for banda, reserva in ((10, 8), (10, 20), (4, 18), (2, 12), (9, 3)):
    atual = escolher(banda, reserva, atual)
    print(f"banda {banda:>2} Mb/s, reserva {reserva:>2} s -> qualidade {atual} Mb/s")
```

Repare que a decisão usa a **reserva** já baixada, e não só a banda. Travar irrita muito mais que perder qualidade. E segmentos são arquivos comuns, imutáveis, que qualquer cache HTTP entende.

### Decisão 2: o caminho do envio

1. A API confere permissão e devolve um endereço assinado. O arquivo vai **direto** ao armazenamento, em partes, e retoma de onde parou.
2. O evento "arquivo completo" cria um trabalho.
3. O vídeo é cortado em trechos, e cada um é convertido **em paralelo**, em cada qualidade. Uma hora de vídeo deixa de levar horas.
4. Juntam-se as listas, geram-se miniaturas e legendas, verifica-se o conteúdo.
5. Publica-se com a primeira qualidade pronta; as outras chegam depois.

```mermaid
%% O envio, da câmera ao público: o arquivo não passa pela API, e a conversão roda em paralelo.
flowchart TD
  U([Quem envia]) -->|direto, em partes| O[(Originais)]
  O -->|arquivo completo| F[[Fila]]
  F --> C[Coordenador]
  C --> V1[Conversor: trecho 1]
  C --> V2[Conversor: trecho 2]
  C --> V3[Conversor: trecho 3]
  V1 --> S[(Segmentos)]
  V2 --> S
  V3 --> S
  S --> E[Escudo]
  E --> D[CDN]
  D --> P([Quem assiste])
```

Cada conversão é idempotente, com nome de saída definido pela entrada. Por isso pode rodar em **máquinas interrompíveis**, muito mais baratas. Se um arquivo derruba o conversor três vezes, separe-o: decodificadores de vídeo processam entrada hostil e devem rodar isolados, sem rede.

### Decisão 3: gastar conversão onde há público

A audiência é muito desigual: poucos vídeos concentram quase tudo, e a maioria tem um punhado de visualizações. Então:

- Todos: três qualidades, em um formato que todo aparelho entende.
- Os que começam a subir: mais qualidades e um formato mais eficiente, como AV1, que custa muito mais para converter e economiza banda **a cada exibição**.
- Os antigos e sem público: apagar versões e refazer se alguém pedir.

### A conta da CDN

O que chega ao seu armazenamento é o que a CDN **não** tem. Passar de 95% para 98% de acerto reduz isso de 5% para 2%, ou 2,5 vezes. O que ajuda: segmentos com nome imutável e validade longa; um **escudo**, camada única entre a CDN e a origem, que transforma mil faltas simultâneas em uma; e colocar de madrugada, perto do público, o que se sabe que será visto.

### Contar visualizações

O contador na linha do vídeo trava com um sucesso. Envie eventos a um log, some por minuto e grave o total. O número público pode atrasar. O que paga criadores vem de outro caminho, com filtro de robôs e recálculo: **dois números com exigências diferentes**.

### Falhas

- **Uma CDN fora**: duas contratadas, com o aplicativo trocando sozinho após segmentos falhados.
- **Conversão atrasada**: separe filas, para que o envio em massa de uma empresa não segure o resto.
- **Vídeo privado vazando**: endereço assinado, com validade curta. Quem já baixou, baixou.
- **Remoção por ordem legal**: precisa expirar na CDN também. Meça quanto demora.

### O que mudaria tudo

**Ao vivo.** O segmento nasce agora: não há conversão com calma nem distribuição prévia, e todos pedem o mesmo segundo juntos. Segmentos menores reduzem o atraso e aumentam as requisições. Para conversa por vídeo, com menos de meio segundo, nada disto serve, e a tecnologia é outra (WebRTC).

### Pratique

Você avalia converter vídeos para AV1. O formato reduz a banda em 30%, mas custa R$ 5 por minuto convertido no seu caso. A saída custa R$ 0,02 por GB, e a qualidade média é de 4 Mb/s. A partir de quantas exibições vale converter?

<details><summary>Resposta comentada</summary>

Um minuto a 4 Mb/s são 240 Mb = 30 MB = **0,03 GB**. Entregá-lo custa R$ 0,0006, e o AV1 poupa 30%: R$ 0,00018. Dividindo: 5 ÷ 0,00018 ≈ **28 mil exibições** daquele minuto, em aparelhos que aceitem o formato. Se só metade aceita, são 56 mil. Converter tudo seria desastroso: 2,5 milhões de minutos novos por dia custariam R$ 12,5 milhões **por dia**. Converter os poucos vídeos acima do limite, que concentram a audiência, pega a maior parte da economia. Refine por **minuto**: o começo é visto muito mais que o fim, e segmentos permitem converter só a parte que compensa.

</details>

### Cartões

**P:** Por que dividir um vídeo em segmentos?
**R:** Permite trocar de qualidade a cada poucos segundos e usar caches HTTP comuns.

**P:** Que sinal, além da banda, define a qualidade a pedir?
**R:** A reserva já baixada: com pouca, prioriza-se não travar.

**P:** O que faz um escudo entre a CDN e a origem?
**R:** Junta as faltas simultâneas de muitos pontos em uma única busca na origem.

## Projeto resolvido: notificações

Enviar é fácil. Difícil é não enviar duas vezes, não enviar tarde, não enviar demais e não deixar a promoção atrasar o código de acesso.

### Requisitos

E-mail, SMS e aviso no celular, usados por 30 times. 50 milhões de usuários, 5 por dia cada. Campanhas de 20 milhões em 10 minutos. Código de acesso em menos de 10 s. Respeitar preferências e horário de silêncio.

### Contas

```
rotina      50 mi × 5 = 250 milhões/dia ≈ 2.500/s
campanha    20 mi ÷ 600 s ≈ 33 mil/s, por 10 minutos
```

A campanha é **13 vezes** a rotina e chega de uma vez. Se dividirem a mesma fila, um código de acesso espera até 10 minutos.

### Decisão 1: separar por urgência

Três caminhos com filas, trabalhadores e cota no provedor **próprios**:

| Classe | Exemplo | Prazo | Silêncio e limites |
|---|---|---|---|
| Crítica | Código de acesso, fraude | Segundos | Ignora |
| Transacional | Pedido enviado | Minutos | Respeita o silêncio |
| Promocional | Oferta | Horas | Respeita tudo; primeira a cair |

Prioridade dentro de uma fila única não basta: os trabalhadores já ocupados e a cota do provedor continuam compartilhados. E alguém precisa **vigiar a classificação**, porque todo time acha que a sua é crítica.

### Decisão 2: validade

Um código de acesso que chega depois de 20 minutos é pior que nenhum. Toda notificação leva `vale_ate`, conferido **na hora do envio**, não só na entrada. Durante um atraso, isso descarta trabalho inútil e acelera a recuperação.

### Desenho

```mermaid
%% Os times enviam o fato. O decisor escolhe canal e fila, e uma campanha nunca atrasa um código de acesso.
flowchart TD
  T([Times]) -->|modelo, usuário, dados, chave| A[API]
  A --> D[Decisor: preferência, silêncio, limite, canal]
  D --> F1[[Fila crítica]]
  D --> F2[[Fila transacional]]
  D --> F3[[Fila promocional]]
  F1 --> E[Enviadores por provedor]
  F2 --> E
  F3 --> E
  E --> M[(Situação e métricas)]
```

Os times enviam **o fato**: "pedido 42 enviado". O serviço decide canal, idioma e texto. Se cada time mandasse o texto pronto, ninguém conseguiria limitar, traduzir ou corrigir.

### Decisão 3: não repetir

A chave vem do acontecimento: `pedido-42-enviado`. O serviço grava antes de enviar, mas a garantia termina na fronteira: se o provedor recebeu e a resposta se perdeu, repetir pode duplicar. Muitos não aceitam chave de idempotência. Escolha por classe: um código repetido é aceitável, então **repita**; um SMS promocional repetido irrita e custa, então, na dúvida, **não repita**.

Essa é a escolha entre "pelo menos uma vez" e "no máximo uma vez", feita com critério de negócio.

### Decisão 4: limitar o que a pessoa recebe

Trinta times razoáveis, juntos, produzem um usuário que desativa tudo. Limite por pessoa, e não por time: por exemplo, duas promoções por dia. Junte eventos parecidos, "Ana e outras 12 curtiram", esperando alguns minutos antes de enviar. Desativar notificações é uma perda **permanente**; meça-a por campanha e mostre a quem a criou.

Horário de silêncio usa o fuso **da pessoa**. Ao terminar, às 8h, não solte tudo de uma vez: espalhe por uma hora.

### Provedores

- Cada um tem limite de envios por segundo. Use um balde de fichas por provedor, **dividido por classe**.
- Diferencie as falhas: temporária, repita com espera; permanente, como número inexistente, **não** repita e marque o contato. Insistir em endereços inválidos destrói sua reputação de remetente, e os e-mails bons passam a cair no spam.
- Separe o domínio de envio de promoções do transacional, pelo mesmo motivo.
- Para o crítico, tenha dois provedores e troque com base na **entrega medida**, não na resposta "aceito".

"Aceito" não é "entregue". Para códigos de acesso, a melhor medida é outra: quantas pessoas **digitaram** o código?

### Falhas

- **Campanha com erro**: botão que para em segundos. A fila precisa conferir, antes de cada envio, se a campanha segue ativa. Comece por 1%.
- **Avalanche**: 20 milhões recebem "abra agora" e abrem. A campanha derruba **o seu próprio** site. Combine o ritmo com quem o opera.
- **Fraude por SMS**: robôs pedem códigos para números caros. Limite por número, faixa, país e origem.

### Conteúdo sensível

O aviso aparece na tela bloqueada, e e-mails são encaminhados. "Seu exame está disponível" serve; o nome do exame, não. Nunca peça senha nem coloque link em mensagens de segurança se puder evitar: você estaria treinando seus clientes a cair em golpes.

### Pratique

Às 9h, uma campanha sai para 20 milhões. Às 9h02, usuários relatam que o código de acesso demora 6 minutos. As filas são separadas. O que mais pode estar compartilhado?

<details><summary>Resposta comentada</summary>

Em ordem de probabilidade: a **cota do provedor de SMS**, se ela é da conta e não da classe; o **Decisor**, que fica antes das filas e recebeu 33 mil por segundo; o **banco** de preferências; o conjunto de conexões de saída. Olhe a idade da mensagem mais antiga em cada ponto: onde ela cresce está o gargalo. Agora: pausar a campanha. Depois: caminho crítico isolado **de ponta a ponta**, com entrada própria e conta própria no provedor. A lição vale para todo isolamento: não basta separar o que se vê no desenho; siga a requisição até o fim e procure o que ainda é comum.

</details>

### Cartões

**P:** Por que filas separadas não bastam para isolar notificações críticas?
**R:** Cota do provedor, banco, conexões e etapas anteriores às filas podem continuar compartilhados.

**P:** Quando conferir a validade de uma notificação?
**R:** Na hora do envio. Assim, atrasos descartam o que já não serve.

**P:** Como escolher entre "pelo menos uma vez" e "no máximo uma vez"?
**R:** Pelo dano: repetir quando faltar é pior, não repetir quando a duplicata é pior.

## Projeto resolvido: venda de ingressos

Um milhão de pessoas querem 50 mil lugares no mesmo minuto. Não há como atender a todos. O projeto é sobre **recusar com justiça** e nunca vender um lugar duas vezes.

### Requisitos

Lugar marcado, compra de até 4, reserva de 10 minutos para pagar. Nenhuma venda dupla. Ninguém paga sem receber. A fila precisa parecer justa.

### Contas

```
chegada       1 mi em ~10 s = 100 mil/s, depois recarregando sem parar
pedidos       50 mil lugares ÷ 2,5 por pedido = 20 mil pedidos
se 60% de quem entra compra, é preciso admitir ~33 mil pessoas
```

De um milhão, 98% **não vão comprar**. Todo recurso gasto com eles é tirado de quem vai. A conclusão muda o desenho: proteja um núcleo pequeno e correto com uma casca enorme e simples.

### Decisão 1: fila virtual

1. Antes da abertura, todos ficam em uma página **estática**, servida pela CDN.
2. Na abertura, **sorteie** a ordem de quem já estava lá. Por chegada, vencem robôs e quem tem a melhor rede.
3. Cada um recebe um bilhete assinado com a posição.
4. A página pergunta, a cada 10 a 30 segundos, com sorteio, qual o número já admitido: um **único** número, igual para todos, que a CDN guarda por 1 segundo.
5. Quem é admitido recebe um passe de curta duração, exigido por todas as rotas de compra.

O passo 4 é o coração: um milhão de pessoas esperando custam **uma** requisição por segundo a cada ponto da CDN.

```mermaid
%% A fila virtual: a espera inteira é atendida pela CDN, e só quem tem passe chega à API.
sequenceDiagram
  participant P as Pessoa
  participant C as CDN
  participant A as API de compra
  P->>C: página de espera
  C-->>P: bilhete 48.210
  Note over P,C: a cada 10 a 30 segundos
  P->>C: até que número entrou?
  C-->>P: 31.000, igual para todos
  Note over P,C: minutos depois
  P->>C: até que número entrou?
  C-->>P: 48.500: sua vez
  P->>A: comprar, com o passe
```

### Quantos admitir

Pela lei de Little: se cada pessoa leva 4 minutos comprando e o sistema suporta 24 mil ao mesmo tempo, admita 24.000 ÷ 240 s = **100 por segundo**. Os 33 mil entram em cerca de 5 minutos e meio. Ajuste pelo que mede: se a compra ficar lenta, reduza. É o acelerador do sistema inteiro.

Diga a verdade cedo. Quando os lugares acabarem, mostre a todos, em vez de deixá-los esperando.

### Decisão 2: reservar

```sql
BEGIN;
UPDATE lugares
   SET pedido = 'p-9', reservado_ate = now() + interval '10 minutes'
 WHERE evento = 1 AND id IN ('F10', 'F11')
   AND vendido = false
   AND (pedido IS NULL OR reservado_ate < now());
-- alterou 2 linhas? COMMIT. Menos que isso? ROLLBACK: alguém chegou antes.
```

```sql saida
COMMIT;
UPDATE lugares SET pedido = 'p-10'                                   -- outra pessoa, logo depois
 WHERE evento = 1 AND id IN ('F11', 'F12') AND (pedido IS NULL OR reservado_ate < now());
SELECT id, pedido, reservado_ate > now() AS reservado FROM lugares ORDER BY id;
```

A condição está **junto** da escrita, então não há intervalo entre ver e pegar. Tudo ou nada. Dois pedidos que travam lugares em ordem oposta podem formar um impasse; o banco cancela um deles, e basta repetir. Travar antes, com `SELECT … ORDER BY id FOR UPDATE`, evita isso.

São uns 20 mil pedidos em alguns minutos, menos de 100 por segundo: **um** banco relacional resolve. Não é preciso trava distribuída. Aliás, uma trava em cache com validade é pior: se ela vencer durante uma pausa, dois compram.

A reserva expira por comparação de horário, sem depender de uma tarefa de limpeza que pode atrasar.

### Decisão 3: o encontro entre validade e pagamento

O cliente paga aos 9 min 58 s. O provedor responde aos 10 min 05 s. O lugar já foi oferecido a outro?

| Opção | Resultado |
|---|---|
| Deixar expirar | Alguém pagou e ficou sem lugar |
| Travar durante o pagamento | Correto, mas exige **resolver** os pagamentos sem resposta |
| Expirar e estornar | Correto e irritante |

A segunda é a melhor. Ao começar a pagar, o pedido sai de "reservado", que expira, para "pagando", que **não** expira; no comando acima, basta gravar `reservado_ate = 'infinity'` nessa hora, com a condição de ainda estar no prazo. Em troca, um pagamento com resultado desconhecido prende o lugar até ser resolvido, e um processo precisa cuidar disso.

Atenção à armadilha: consultar o provedor e ouvir "não conheço esse pagamento" não prova que ele não vai acontecer. O pedido pode ainda estar a caminho. O **laboratório 8** faz você enfrentar exatamente esse caso.

```mermaid
%% Os estados de um lugar: reservado expira, pagando não expira.
flowchart TD
  L([Livre]) -->|escolheu| R([Reservado])
  L <---|passou o prazo| R
  R -->|iniciou o pagamento| P([Pagando])
  L <---|recusado, com certeza| P
  P -->|aprovado| V([Vendido])
```

### Mapa de lugares

O mapa é lido muito mais do que muda. Sirva uma cópia com 1 a 2 segundos de atraso, como um mapa de bits: 50 mil lugares são **6 KB**. Estará sempre um pouco errado, e tudo bem, porque a verdade é conferida na reserva. Se a disputa for grande, ofereça "escolha os melhores para mim": o sistema distribui grupos diferentes para pessoas diferentes, e as falhas por conflito quase somem.

### Desenho

```mermaid
%% Um milhão de pessoas para na CDN. O controle de admissão abre a porta no ritmo que o banco aguenta.
flowchart TD
  P([1 milhão de pessoas]) --> C[CDN: espera e número admitido]
  C -->|com passe| A[API de compra]
  A --> B[(Banco de lugares)]
  A --> V[Provedor de pagamento]
  A -.->|métricas| K[Controle de admissão]
  C <-.-|novo número| K
  V <-->|consulta| R[Resolvedor de pendentes]
  B <--- R
```

### Robôs

Nenhuma barreira resolve sozinha: limite por conta e meio de pagamento, contas criadas antes do anúncio, sorteio em vez de velocidade, ingresso com nome. O sorteio é a mais elegante, porque **remove a vantagem** de ser rápido. Muitas contas ainda ajudam o robô, daí os limites.

### Falhas

- **Banco cai**: pare a admissão, mostre "pausado" e mantenha as posições. As reservas sobrevivem; estenda a validade ao voltar.
- **Provedor cai**: pare de admitir. Vender sem conseguir cobrar só prende lugares.
- **Uma ação da fila é adivinhável**: se o endereço de compra funcionar sem passe, alguém vai publicá-lo. Confira no servidor em **toda** rota.

### Pratique

O dono do evento pede para vender 2% a mais que a capacidade, "como as companhias aéreas". São ingressos de pista, sem lugar marcado. O que muda na arquitetura, e o que você responde?

<details><summary>Resposta comentada</summary>

Sem lugar marcado, a reserva vira um **contador**: `UPDATE setores SET livres = livres - 2 WHERE id = 7 AND livres >= 2`. Todos disputam uma linha só. Com transação de 2 ms, são até 500 reservas por segundo, suficiente aqui; se não fosse, divida o contador em 10 partes e, quando uma acabar, tente outra. Reservas expiradas precisam **devolver** a quantidade, o que exige uma linha por reserva e um processo que devolva exatamente uma vez. Tecnicamente, vender 2% a mais é mudar um número. A resposta, porém, não é técnica: a capacidade costuma ser um limite legal de **segurança contra incêndio**, e quem ficar de fora tem direitos de consumidor. Peça a decisão por escrito ao jurídico e deixe o limite real em uma configuração com aprovação dupla.

</details>

### Cartões

**P:** Por que sortear a ordem na abertura em vez de usar a chegada?
**R:** A chegada premia robôs e conexões melhores. O sorteio elimina a vantagem da velocidade.

**P:** Como evitar que uma reserva expire durante o pagamento?
**R:** Mudar o pedido para um estado que não expira antes de cobrar, e ter um processo que resolva os pendentes.

**P:** Com 24 mil vagas simultâneas e 4 minutos por compra, quantos admitir por segundo?
**R:** 100, pela lei de Little.
