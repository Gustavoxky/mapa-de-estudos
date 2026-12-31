# Arquitetura de software

## Tudo é troca

Arquitetura é o conjunto de decisões **difíceis de reverter**, com o motivo de cada uma. Não existe a melhor arquitetura, só a menos ruim para um conjunto de forças. Se uma opção parece não ter desvantagem, você ainda não a encontrou.

### Características antes de estilos

O negócio descreve funções: vender, faturar, entregar. A arquitetura responde pelas **qualidades**. Traduza o que ouve:

| O que dizem | O que investigar |
|---|---|
| "Vamos crescer muito" | Elasticidade, custo por usuário |
| "O mercado muda toda semana" | Facilidade de mudar, testar e publicar |
| "Não pode parar" | Disponibilidade, recuperação |
| "Estamos comprando empresas" | Integração, extensibilidade |
| "Temos auditoria" | Rastreabilidade, segurança |

Escolha **três**. Quem pede quinze não priorizou, e cada qualidade custa outras.

### Torne cada uma mensurável

"Ser rápido" não decide nada. "O p95 da busca fica abaixo de 200 ms com 500 requisições por segundo" decide. Quando der, automatize a verificação: um teste que falha se um módulo importar outro que não deveria, ou se a página passar de um tamanho. São **funções de aptidão**: a arquitetura deixa de depender de vigilância.

### Estilos comuns

| Estilo | Bom em | Preço |
|---|---|---|
| Monólito em camadas | Começar rápido, simplicidade | Uma regra de negócio espalhada por todas as camadas |
| Monólito modular | Limites claros com um só deploy | Exige disciplina; escala inteiro |
| Microsserviços | Times e escala independentes | Rede, consistência, operação |
| Orientado a eventos | Desacoplar, absorver picos | Difícil seguir o fluxo; consistência eventual |
| Núcleo com extensões | Produto personalizável | Contrato de extensão difícil de mudar |

O **monólito modular** é o ponto de partida recomendado para quase todo produto novo. Os limites que você descobrir nele mostram onde cortar depois, se for preciso.

```mermaid
%% No monólito modular, os limites existem dentro de um só processo. Em microsserviços, os mesmos limites passam pela rede.
flowchart TD
  subgraph mono[Monólito modular: uma publicação]
    V1[Vendas] -->|chamada de função| E1[Estoque]
    V1 -->|tabelas de vendas| D1[(Um banco)]
    E1 -->|tabelas de estoque| D1
  end
  subgraph micro[Microsserviços: duas publicações]
    V2[Vendas] -->|rede: pode falhar| E2[Estoque]
    V2 --> D2[(Banco de vendas)]
    E2 --> D3[(Banco de estoque)]
  end
```

### Acoplamento tem graus

Não basta dizer "acoplado". Dois componentes podem depender um do outro por:

1. **Nome**: chamam a mesma função. Barato de mudar.
2. **Significado**: os dois sabem que `3` quer dizer cancelado.
3. **Algoritmo**: os dois calculam a mesma assinatura.
4. **Ordem e tempo**: um precisa rodar antes do outro.
5. **Dado compartilhado**: os dois gravam na mesma tabela. Caro.

Quanto mais forte o acoplamento, mais **perto** as partes devem ficar. Forte dentro de um módulo é aceitável; entre serviços de times diferentes é uma dívida.

### Dependências apontam para o que é estável

As regras do negócio não devem conhecer banco, tela ou fornecedor. O núcleo define a interface de que precisa, e a borda a implementa. É a ideia por trás dos nomes hexagonal, limpa e cebola. Vale quando há regras de verdade; em um cadastro simples, só cria arquivos.

```mermaid
%% As setas de dependência entram no núcleo. O banco e o fornecedor implementam interfaces que o núcleo define.
flowchart TD
  subgraph nucleo[Núcleo: não conhece nada de fora]
    R[Regras do negócio] --> P[Interface: guardar pedido]
    R --> C[Interface: cobrar]
  end
  T[Tela web] --> R
  X[Testes] --> R
  P <-.-|implementa| B[Adaptador do PostgreSQL]
  C <-.-|implementa| F[Adaptador do provedor]
```

### Pratique

Uma empresa de 8 desenvolvedores quer começar um produto novo com 12 microsserviços "para escalar". Que perguntas você faz, e o que recomenda?

<details><summary>Resposta comentada</summary>

Pergunte: que parte precisa escalar de forma diferente das outras? Quem vai operar 12 deploys, 12 painéis e a rede entre eles? Os limites já são conhecidos? Com 8 pessoas e um produto novo, as respostas costumam ser "nenhuma, ninguém e não". Recomende um monólito modular, com módulos que não acessam as tabelas uns dos outros e testes que impeçam a violação. Defina o **gatilho** para separar: um módulo com carga dez vezes maior, um requisito de isolamento, ou times que se bloqueiam no deploy.

</details>

### Cartões

**P:** O que é uma função de aptidão?
**R:** Uma verificação automática e contínua de uma característica da arquitetura.

**P:** Qual o ponto de partida recomendado para um produto novo?
**R:** Um monólito modular: limites claros, com um único deploy.

**P:** Onde o acoplamento forte é aceitável?
**R:** Entre partes próximas, dentro do mesmo módulo e do mesmo time.

## Decisões e diagramas

Daqui a dois anos, ninguém vai lembrar *por que* vocês escolheram a fila em vez da chamada direta. Alguém vai desfazer a escolha e redescobrir o motivo em produção.

### Registro de decisão (ADR)

Um arquivo curto, ao lado do código, numerado e **imutável**. Se a decisão mudar, crie outro que substitui o primeiro.

```markdown
# 7. Processar cobranças por fila

Situação: aceita em 2026-03-12. Substitui a 3.

Contexto
O provedor de cobrança fica fora do ar cerca de duas vezes por mês.
Hoje a compra falha junto. O limite dele é de 50 chamadas por segundo.

Decisão
A compra grava o pedido e publica uma mensagem. Um consumidor cobra
com até 5 tentativas em 24 horas.

Alternativas
- Chamada direta com repetição: simples, mas a compra espera o provedor.
- Segundo provedor: resolve a queda, mas dobra a conciliação.

Consequências
+ A compra funciona com o provedor fora do ar.
− O cliente pode saber da recusa minutos depois. Suporte precisa de tela.
− Consumidor precisa ser idempotente.

Rever se
A recusa tardia passar de 2% dos pedidos.
```

As partes que mais ajudam são as que mais faltam: **alternativas rejeitadas**, **consequências ruins** e **quando rever**.

### O que merece registro

O que afeta estrutura, qualidades, dependências externas ou interfaces, e que alguém razoável poderia ter feito diferente. Nome de variável não; formato de identificador público, sim.

### Diagramas em níveis

O modelo **C4** funciona como um mapa com zoom:

1. **Contexto**: o sistema como uma caixa, com pessoas e sistemas ao redor. Serve para todos.
2. **Contêineres**: o que roda separado: site, API, banco, fila. Serve para o time técnico.
3. **Componentes**: as partes de um contêiner. Só onde ajuda.
4. **Código**: quase nunca. A ferramenta gera.

Os dois primeiros bastam na maioria dos casos.

```mermaid
%% Nível 1, contexto: o sistema é uma caixa só, com quem o usa e os sistemas de que depende.
flowchart TD
  C([Cliente]) -->|compra pelo site| S[Sistema de pedidos]
  A([Atendente]) -->|consulta e corrige| S
  S -->|cobra| P[Provedor de pagamento]
  S -->|envia avisos| M[Serviço de e-mail]
```

```mermaid
%% Nível 2, contêineres: a mesma caixa aberta, mostrando o que roda separado e como cada parte conversa.
flowchart TD
  subgraph sis[Sistema de pedidos]
    L[Loja web] -->|HTTPS com JSON| A[API de pedidos]
    A -->|SQL| B[(Banco)]
    A -->|publica pedido criado| F[[Fila]]
    F --> K[Cobrança]
  end
  C([Cliente]) -->|compra pelo site| L
  K -->|HTTPS| P[Provedor de pagamento]
```

### Regras para um diagrama que se explica

- Título dizendo **o quê** e em que nível.
- Cada caixa com nome, tipo e uma frase de responsabilidade.
- Cada seta com verbo e protocolo. "Usa" não diz nada.
- Um só nível de detalhe por desenho.
- Texto versionado, como Mermaid ou Structurizr, em vez de imagem solta.

Teste: mostre a alguém de fora por um minuto e peça que explique. Onde a pessoa hesitar, o desenho falhou.

### Pratique

Desenhe os níveis 1 e 2 de um sistema do seu trabalho e escreva o registro de uma decisão já tomada que ninguém documentou.

<details><summary>Como avaliar</summary>

O nível 1 não deve citar tecnologia. No nível 2, conte as setas sem verbo: devem ser zero. No registro, veja se um defensor da alternativa rejeitada concordaria com a descrição dela; se você escreveu um espantalho, o registro não vai evitar a próxima discussão. Se ninguém souber o motivo da decisão original, escreva isso. "Motivo desconhecido" autoriza rever.

</details>

### Cartões

**P:** O que fazer com um registro de decisão quando a decisão muda?
**R:** Mantê-lo e criar outro que o substitui. O histórico é imutável.

**P:** Quais níveis do C4 bastam na maioria dos casos?
**R:** Contexto e contêineres.

**P:** Que partes de um registro de decisão mais fazem falta?
**R:** Alternativas rejeitadas, consequências ruins e a condição para rever.

## Padrões para sistemas distribuídos

Cada padrão resolve um problema e cobra um preço. Estude sempre as duas colunas.

### O problema central: duas gravações

Um serviço grava no banco e publica um evento. Se cair entre as duas ações, os sistemas divergem para sempre. Inverter a ordem só troca o erro.

**Caixa de saída (outbox)**: na mesma transação, grave o dado e uma linha na tabela `eventos`. Outro processo lê a tabela e publica.

```sql
BEGIN;
INSERT INTO pedidos (id, total) VALUES (42, 300);
INSERT INTO eventos (id, tipo, corpo) VALUES ('e-9', 'pedido_criado', '{"id":42}');
COMMIT;
```

```sql saida
SELECT id, total FROM pedidos WHERE id = 42;
SELECT id, tipo, corpo, publicado FROM eventos;
```

O preço: o processo pode publicar e cair antes de anotar, então a mensagem pode chegar **duas vezes**. Daí o padrão seguinte ser obrigatório.

```mermaid
%% Com a caixa de saída, o dado e o evento são gravados na mesma transação. Publicar vira um passo à parte, que pode ser repetido.
flowchart TD
  S[Serviço] -->|uma só transação| B
  subgraph B[Banco do serviço]
    P[(pedidos)]
    E[(eventos)]
  end
  E -->|lê os não publicados| R[Publicador]
  R -->|publica e depois anota| F[[Fila]]
  F -->|pode chegar duas vezes| C[Consumidor idempotente]
```

### Idempotência

Processar a mesma mensagem duas vezes deve ter o efeito de uma. Grave o identificador dela na **mesma transação** do efeito, com chave única:

```sql
BEGIN;
INSERT INTO processadas (evento_id) VALUES ('e-9');   -- repetida: falha, desfaz e ignora
UPDATE saldos SET valor = valor - 300 WHERE conta = 7;
COMMIT;
```

```sql saida
SELECT * FROM processadas;
SELECT * FROM saldos WHERE conta = 7;
```

"Entrega exatamente uma vez" na prática é entrega repetida com processamento idempotente.

### Saga

Uma compra envolve pedido, pagamento e estoque, cada um com seu banco. Sem transação única, faça passos locais e, se um falhar, **compense** os anteriores: estornar, devolver ao estoque.

- **Coreografia**: cada serviço reage a eventos. Boa até uns três passos; depois ninguém enxerga o fluxo.
- **Orquestração**: um coordenador guarda o estado e manda. Mais fácil de entender e de consertar.

Compensar não é desfazer: um e-mail enviado não volta. Deixe os passos irreversíveis para o **fim**.

```mermaid
%% Uma saga orquestrada: o estoque falha, e o coordenador compensa o que já tinha sido feito.
sequenceDiagram
  participant C as Coordenador
  participant P as Pedido
  participant G as Pagamento
  participant E as Estoque
  C->>P: criar pedido
  P-->>C: criado
  C->>G: cobrar
  G-->>C: aprovado
  C->>E: reservar
  E-->>C: sem estoque
  Note over C,E: daqui em diante, compensar
  C->>G: estornar
  C->>P: cancelar
```

### Catálogo curto

| Padrão | Problema | Preço |
|---|---|---|
| Disjuntor | Insistir em um serviço caído | Regular limites; decidir a resposta alternativa |
| Isolamento em compartimentos | Um destino lento consome todas as conexões | Capacidade ociosa |
| Porta de entrada (gateway) | Clientes falando com muitos serviços | Ponto único; tende a acumular regras |
| Backend por interface | Celular e web precisam de formatos distintos | Mais um serviço por interface |
| Leitura separada (CQRS) | Consultas muito diferentes das escritas | Dados atrasados; duas modelagens |
| Eventos como fonte | Precisa do histórico completo | Evolução de eventos antigos; consultas difíceis |
| Figueira estranguladora | Trocar legado sem parar | Convivência longa dos dois |

### Prazos e repetições

Toda chamada remota precisa de **prazo**. Repita só o que é idempotente, com espera crescente e **sorteio**, para que mil clientes não voltem no mesmo instante. Repita em **uma** camada: três camadas com três tentativas cada geram até 27 chamadas no fundo.

### Pratique

O serviço de pedidos chama frete, que chama uma transportadora lenta. Hoje, quando ela trava, o site inteiro para. Aponte a causa e três medidas, em ordem.

<details><summary>Resposta comentada</summary>

A causa é **esgotamento**: as threads ou conexões ficam presas esperando, e nem páginas que não usam frete são atendidas. Em ordem: (1) prazo curto na chamada, que é o que devolve os recursos; (2) limite de chamadas simultâneas para esse destino, para que ele nunca use tudo; (3) resposta alternativa, como uma tabela de frete aproximado, com disjuntor para nem tentar enquanto está fora. Aumentar o número de threads adia o problema por minutos.

</details>

### Cartões

**P:** Que problema a caixa de saída resolve?
**R:** Gravar no banco e publicar um evento sem risco de só uma das duas ações acontecer.

**P:** Como tornar um consumidor idempotente?
**R:** Gravar o identificador da mensagem na mesma transação do efeito, com chave única.

**P:** Em uma saga, onde colocar os passos irreversíveis?
**R:** No fim, porque compensar não desfaz tudo.

## Modelar o domínio

A maior parte do custo de um sistema de negócio vem de **entender errado** o problema, não de escolher a tecnologia errada.

### A mesma palavra, coisas diferentes

Em uma loja, "produto" é uma foto e um preço para vendas, um volume e um peso para logística, e um código fiscal para o financeiro. Um único objeto `Produto` com 90 campos tenta servir a todos e não serve a ninguém.

Um **contexto delimitado** é a região em que cada palavra tem um só significado. Dentro dele, equipe, código e conversa usam os mesmos termos: é a **linguagem ubíqua**. Se o especialista diz "suspender" e o código diz `setFlag2`, há uma tradução, e traduções perdem informação.

```mermaid
%% O mesmo produto em três contextos: só o código em comum liga os três modelos.
flowchart TD
  K([código do produto]) --- V[Vendas: foto, preço, descrição]
  K --- L[Logística: volume, peso]
  K --- F[Financeiro: código fiscal]
```

### Onde investir

| Subdomínio | O que é | O que fazer |
|---|---|---|
| Central | O que diferencia a empresa | Construir, com as melhores pessoas |
| De apoio | Necessário e específico, sem diferenciar | Construir de forma simples |
| Genérico | Igual em todas as empresas | Comprar ou usar pronto |

Escrever o próprio sistema de login e comprar pronto o cálculo que diferencia a empresa é um erro frequente.

### Descobrir com as pessoas

**Tempestade de eventos**: junte quem conhece o negócio e quem programa diante de uma parede.

1. Todos escrevem **fatos no passado**: "pedido pago", "entrega recusada".
2. Ordenem no tempo. As discussões revelam as regras.
3. Marquem dúvidas e conflitos com outra cor. São o maior resultado do dia.
4. Acrescentem o que causa cada fato: uma pessoa, uma regra, outro sistema.
5. Procurem onde a **linguagem muda**. Ali costuma haver um limite.

### Relações entre contextos

- **Cliente e fornecedor**: um depende do outro e negocia.
- **Conformista**: você aceita o modelo do outro, sem poder negociar.
- **Camada anticorrupção**: você traduz na borda para proteger seu modelo. Use com legado e fornecedores.
- **Núcleo compartilhado**: dois times dividem código. Só funciona com muita proximidade.

```mermaid
%% Um exemplo de mapa de contextos: cada seta diz que tipo de relação existe entre os times.
flowchart TD
  C[Catálogo] -->|fornecedor| V[Vendas]
  V -->|fornecedor| L[Logística]
  V --> A{{Camada anticorrupção}}
  A -->|traduz| G[Legado fiscal]
  L -->|conformista| T[Transportadora]
```

### Dentro do contexto

- **Entidade**: tem identidade, mesmo que tudo mude. Uma conta.
- **Objeto de valor**: definido pelo conteúdo e imutável. Um valor em reais, um CPF.
- **Agregado**: conjunto que muda junto e protege uma regra. Tudo entra pela raiz.

```python
class Pedido:                      # raiz do agregado
    LIMITE = 50

    def __init__(self):
        self._itens, self._fechado = [], False

    def adicionar(self, item):
        if self._fechado:
            raise RegraVioladaError("pedido fechado")
        if len(self._itens) >= self.LIMITE:
            raise RegraVioladaError("limite de itens")
        self._itens.append(item)
```

```python saida
class RegraVioladaError(Exception): pass

pedido = Pedido()
for n in range(50):
    pedido.adicionar(f"item {n}")
print("itens:", len(pedido._itens))
try:
    pedido.adicionar("mais um")
except RegraVioladaError as e:
    print("recusado:", e)
```

Um agregado por transação, e **pequeno**: grande demais, ele cria disputa entre usuários. Referencie outros agregados pelo identificador, não pelo objeto.

### Pratique

Uma clínica usa "consulta" para o horário reservado, para o atendimento médico e para a cobrança. Proponha contextos e o que passa entre eles.

<details><summary>Resposta comentada</summary>

Três contextos: **Agenda** (horário, sala, confirmação, falta), **Prontuário** (atendimento, diagnóstico, prescrição) e **Faturamento** (guia, convênio, valor). O fato "paciente atendido" sai do Prontuário e basta para o Faturamento criar a guia. Ele não deve levar o diagnóstico inteiro, só os códigos exigidos pelo convênio: a separação também **protege dados de saúde**. Repare que a falta do paciente existe na Agenda, pode gerar cobrança e nunca existirá no Prontuário. Um único objeto "consulta" teria de explicar isso com uma coleção de campos opcionais.

</details>

### Cartões

**P:** O que é um contexto delimitado?
**R:** A região do sistema em que cada termo do negócio tem um único significado.

**P:** O que fazer com um subdomínio genérico?
**R:** Comprar ou usar pronto. O esforço próprio vai para o domínio central.

**P:** Para que serve a camada anticorrupção?
**R:** Traduzir o modelo de um sistema externo na borda, para ele não contaminar o seu.

## APIs que envelhecem bem

Uma API é uma promessa a pessoas que você não conhece. Publicar é fácil; mudar depois é que custa.

### Recursos e verbos

Modele **coisas**, com poucos verbos padronizados:

| Ação | Forma | Repetir é seguro? |
|---|---|---|
| Listar | `GET /pedidos` | Sim |
| Ler | `GET /pedidos/42` | Sim |
| Criar | `POST /pedidos` | **Não**, sem uma chave |
| Alterar parte | `PATCH /pedidos/42` | Depende do conteúdo |
| Excluir | `DELETE /pedidos/42` | Sim |
| Ação que não é cadastro | `POST /pedidos/42/cancelar` | Projete para ser |

A última linha é legítima. Forçar "cancelar" a virar uma alteração de `status` esconde as regras.

### Criação com chave de idempotência

A rede caiu depois do envio: o pedido foi criado? O cliente manda um identificador próprio, e o servidor devolve o **mesmo resultado** para a mesma chave:

```
POST /pagamentos
Idempotency-Key: 7f3c-…
```

Guarde a chave, um resumo do corpo e a resposta. Mesma chave com corpo diferente é erro do cliente, não uma repetição.

```mermaid
%% A resposta se perde, o cliente repete com a mesma chave, e a cobrança acontece uma vez só.
sequenceDiagram
  participant C as Cliente
  participant A as API
  participant B as Banco
  C->>A: pagar, chave 7f3c
  A->>B: grava tudo junto
  Note over C,A: a resposta se perde na rede
  C->>A: repete, chave 7f3c
  A->>B: a chave já existe?
  B-->>A: sim, com a resposta
  A-->>C: a mesma resposta
```

### Listas

Todo método de lista nasce **paginado**. Acrescentar paginação depois quebra quem já usa. Devolva um marcador opaco em vez de número de página, e imponha um tamanho máximo.

```json
{"pedidos": [{"id": "42"}], "proxima_pagina": "eyJpZCI6NDJ9"}
```

### Erros

```json
{
  "codigo": "SALDO_INSUFICIENTE",
  "mensagem": "Saldo de R$ 20,00 é menor que o valor de R$ 50,00.",
  "detalhes": {"saldo_centavos": 2000},
  "rastro": "a81f…"
}
```

O **código** é para programas e nunca muda. A mensagem é para pessoas e pode mudar. O rastro liga a reclamação ao registro interno. Nunca devolva a pilha de execução.

### O que quebra um cliente

| Seguro | Quebra |
|---|---|
| Acrescentar campo opcional na entrada | Tornar um campo obrigatório |
| Acrescentar campo na resposta | Remover, renomear ou mudar o tipo |
| Acrescentar método | Mudar o valor padrão |
| | Novo valor em uma lista fechada, se o cliente não espera |

Documente desde o início que clientes devem **ignorar o que não conhecem**. Crie nova versão só para quebras inevitáveis, com data de fim, medição de quem ainda usa a antiga e aviso direto a essas pessoas.

### Detalhes que salvam

- Dinheiro em centavos inteiros ou decimal em texto, com a moeda. Nunca ponto flutuante.
- Datas em ISO 8601 com fuso.
- Identificadores como texto, mesmo que hoje sejam números.
- Operação demorada devolve um recurso de **operação** para consulta, não uma conexão aberta por minutos.
- Alteração concorrente: devolva uma versão (`ETag`) e exija-a ao gravar.

### Outros formatos

**gRPC**: contrato forte e eficiente entre serviços internos. **GraphQL**: o cliente escolhe os campos; bom para muitas telas, exige limitar o custo das consultas e verificar permissão por campo. **Eventos**: quando quem produz não precisa de resposta.

### Pratique

Revise: `POST /api/getUserOrders`, corpo `{"userId": 7}`, resposta `[{"id":1,"value":10.5,"status":2}]`. Encontre ao menos seis problemas.

<details><summary>Resposta comentada</summary>

(1) Leitura com `POST`: perde cache e repetição segura; use `GET /usuarios/7/pedidos`. (2) Verbo no caminho. (3) Usuário vindo do corpo: se o servidor não conferir a posse, é acesso indevido. (4) Lista sem paginação. (5) Lista na raiz: não há onde acrescentar `proxima_pagina`. (6) Valor em ponto flutuante e sem moeda. (7) `status: 2` obriga a adivinhar; use um texto. (8) Identificador numérico, que revela volume e dificulta mudar. Os itens 3 a 5 são os urgentes, porque corrigi-los depois quebra os clientes.

</details>

### Cartões

**P:** Para que serve uma chave de idempotência?
**R:** Permite repetir uma criação sem duplicar: a mesma chave devolve o mesmo resultado.

**P:** Por que uma lista deve nascer paginada?
**R:** Acrescentar paginação depois quebra os clientes existentes.

**P:** Em um erro de API, qual parte nunca deve mudar?
**R:** O código, porque programas dependem dele. A mensagem pode mudar.

## Medir a arquitetura que existe

O desenho na parede mostra a intenção. O código mostra a arquitetura. Antes de propor mudanças, meça a distância entre os dois.

### Dependências e ciclos

Um **ciclo** entre módulos significa que nenhum deles pode ser entendido, testado ou separado sozinho. É a primeira coisa a procurar, e dá para achar com a biblioteca padrão:

```python
import ast

def importa(fonte, modulos):
    nomes = set()
    for no in ast.walk(ast.parse(fonte)):
        if isinstance(no, ast.Import):
            nomes |= {a.name.split(".")[0] for a in no.names}
        elif isinstance(no, ast.ImportFrom) and no.module:
            nomes.add(no.module.split(".")[0])
    return nomes & modulos

def alcanca(grafo, origem):
    vistos, pilha = set(), list(grafo[origem])
    while pilha:
        m = pilha.pop()
        if m not in vistos:
            vistos.add(m)
            pilha += grafo[m]
    return vistos

codigo = {
    "agenda":   "from cobranca import gerar\nimport pacientes",
    "cobranca": "import pacientes\nfrom convenios import regra",
    "convenios": "import agenda",
    "pacientes": "import json",
}
grafo = {m: importa(f, set(codigo)) - {m} for m, f in codigo.items()}
em_ciclo = sorted(m for m in grafo if m in alcanca(grafo, m))
print(em_ciclo)      # ['agenda', 'cobranca', 'convenios']
```

Coloque a verificação na CI. Se já houver ciclos, grave a lista atual e faça o teste falhar apenas quando ela **crescer**. Exigir zero no primeiro dia só faz o teste ser desligado.

```mermaid
%% À esquerda, três módulos em ciclo, que só mudam juntos. À direita, o ciclo foi quebrado: a cobrança avisa por evento.
flowchart TD
  subgraph antes[Com ciclo]
    A1[Agenda] --> B1[Cobrança]
    B1 --> C1[Convênios]
    C1 --> A1
  end
  subgraph depois[Sem ciclo]
    A2[Agenda] --> B2[Cobrança]
    B2 --> C2[Convênios]
    B2 -.->|publica evento| E2[[Eventos]]
  end
```

### Quem depende e de quem se depende

Para cada módulo, conte quantos o usam (**entrada**) e quantos ele usa (**saída**). A instabilidade é `saída ÷ (entrada + saída)`:

| Módulo | Entrada | Saída | Instabilidade | Leitura |
|---|---|---|---|---|
| `dinheiro` | 14 | 0 | 0 | Mudar dói. Deve ser pequeno e raramente mudar |
| `relatorios` | 0 | 9 | 1 | Mude à vontade |
| `util` | 22 | 11 | 0,33 | Problema: todos usam, e ele depende de meio sistema |

A regra: dependências apontam do instável para o **estável**. O caso perigoso é o terceiro.

### O acoplamento que o código não mostra

Dois arquivos sem nenhum `import` entre si, mas que mudam **sempre juntos**, estão acoplados. O histórico do Git revela isso:

```python
from collections import Counter
from itertools import combinations

commits = [{"agenda", "cobranca"}, {"agenda", "cobranca", "tela"}, {"tela"},
           {"agenda", "cobranca"}, {"pacientes"}, {"agenda", "tela"}]

mudancas, pares = Counter(), Counter()
for c in commits:
    mudancas.update(c)
    pares.update(combinations(sorted(c), 2))

for (a, b), n in pares.most_common(2):
    print(a, b, f"{n / min(mudancas[a], mudancas[b]):.0%}")
# agenda cobranca 100%
# agenda tela 67%
```

Para usar no seu projeto, extraia os arquivos com `git log --name-only --format=%H` e agrupe por pasta. Descarte commits enormes, como os de formatação, que criam pares falsos.

### Onde dói de verdade

Cruze **frequência de mudança** com **complexidade**. Um arquivo horrível que ninguém toca há três anos pode ficar como está. Um arquivo complexo alterado toda semana paga juros toda semana. Em geral, poucos arquivos concentram a maior parte das mudanças: comece por eles.

### Medir o fluxo

A arquitetura também aparece no processo:

- Quantos módulos, em média, uma mudança comum toca?
- Quantos times precisam combinar uma publicação?
- Quanto tempo uma mudança pronta espera para ir ao ar?

Se quase toda funcionalidade atravessa cinco módulos, os limites estão no lugar errado, por mais limpo que cada módulo seja.

### Pratique

Dois serviços separados há um ano, de times diferentes, mudam juntos em 70% das entregas. O que isso sugere, e quais são as opções?

<details><summary>Resposta comentada</summary>

Que o corte passou por dentro de um conceito. Vocês pagam a rede e a operação de dois serviços sem ganhar independência: é um monólito distribuído. Antes de agir, leia uma amostra dessas mudanças. Se são **campos novos** atravessando os dois, o contrato entre eles é detalhado demais, e talvez baste enviar menos ou enviar um fato. Se são **regras**, a mesma decisão está nos dois lados: escolha um dono. Se quase tudo muda junto, **junte de novo**, em um serviço e um time. Juntar é uma opção legítima e pouco lembrada, porque parece admitir um erro.

</details>

### Cartões

**P:** O que um ciclo entre módulos impede?
**R:** Entender, testar ou separar qualquer um deles sozinho.

**P:** Como achar acoplamento que os imports não mostram?
**R:** Pelo histórico: arquivos que mudam juntos na maioria dos commits estão acoplados.

**P:** Como introduzir uma regra de dependências em um código que já a viola?
**R:** Registrar as violações atuais e falhar só quando a lista crescer.

## Monólito modular na prática

Quase todo monólito começa com pastas bem nomeadas. Sem barreiras, em dois anos qualquer parte chama qualquer outra. A diferença entre "pastas" e "módulos" é o que o sistema **impede**.

### Corte por negócio, não por tipo

```
por tipo (evite)            por negócio
controllers/                agenda/
services/                     api.py          ← só isto é público
repositories/                 _regras.py
models/                       _banco.py
                            cobranca/
                              api.py
                              ...
```

No primeiro, uma mudança na agenda toca quatro pastas, e tudo é visível a todos. No segundo, a mudança cabe em uma pasta.

### As quatro regras

1. **Uma porta por módulo.** Os outros importam só `api.py`. A porta expõe poucas operações e dados simples, nunca o objeto do banco.
2. **Cada tabela tem um dono.** Nenhum outro módulo lê ou grava nela, nem com um `JOIN` rapidinho.
3. **Sem ciclos.** Se A chama B, B avisa A por evento ou devolve o resultado.
4. **Transação dentro de um módulo.** Entre módulos, evento gravado na mesma transação, como na caixa de saída.

A segunda é a mais violada e a mais importante. Código se separa em uma semana; dados misturados levam um ano.

```mermaid
%% Cada módulo tem uma porta e suas próprias tabelas. A chamada passa pela porta, e o aviso de volta é um evento.
flowchart TD
  subgraph agenda[Módulo agenda]
    A1[api.py] --> A2[_regras.py]
    A2 --> A3[(tabelas da agenda)]
  end
  subgraph cobranca[Módulo cobrança]
    B1[api.py] --> B2[_regras.py]
    B2 --> B3[(tabelas da cobrança)]
  end
  A2 -->|só pela porta| B1
  A1 <-.-|evento: guia paga| B2
```

### Impor, não pedir

```python
import ast

def violacoes(arquivos):
    """arquivos: caminho -> fonte. Proíbe importar partes internas de outro módulo."""
    erros = []
    for caminho, fonte in arquivos.items():
        dono = caminho.split("/")[0]
        for no in ast.walk(ast.parse(fonte)):
            if isinstance(no, ast.ImportFrom) and no.module:
                alvos = [f"{no.module}.{a.name}" for a in no.names]
            elif isinstance(no, ast.Import):
                alvos = [a.name for a in no.names]
            else:
                continue
            for alvo in alvos:
                partes = alvo.split(".")
                if partes[0] != dono and any(p.startswith("_") for p in partes[1:]):
                    erros.append(f"{caminho}:{no.lineno} usa {alvo}")
    return erros

print(violacoes({
    "cobranca/api.py": "from agenda.api import horarios\nfrom agenda._banco import conectar",
    "agenda/api.py": "from agenda._regras import livre",
}))      # ['cobranca/api.py:2 usa agenda._banco.conectar']
```

Para as tabelas, use um esquema e um usuário do banco **por módulo**. Assim, quem viola a regra recebe um erro de permissão, e não um comentário na revisão.

### E os relatórios?

Um relatório precisa de dados de cinco módulos. Três saídas, da mais simples à mais cara:

1. Chamar as cinco portas e juntar em memória. Serve para telas com poucos registros.
2. Um módulo de **leitura**, com tabelas próprias alimentadas por eventos.
3. Uma cópia analítica, fora do banco principal.

Aceitar visões do banco publicadas por cada módulo também funciona, desde que a visão seja tratada como parte da porta: mudá-la quebra gente.

### Quando extrair um serviço

Tenha um motivo que possa ser medido:

| Motivo válido | Motivo fraco |
|---|---|
| Carga ou recurso muito diferente do resto | "Microsserviços são o padrão" |
| Falha que precisa ficar isolada | "O código está confuso" |
| Requisito legal de separar dados | "Queremos usar outra linguagem" |
| Times que se bloqueiam ao publicar | "Vamos precisar um dia" |

Código confuso, separado pela rede, continua confuso e ganha falhas parciais.

A ordem segura: feche a porta; separe os **dados**, ainda no mesmo processo; troque chamadas diretas por mensagens onde a resposta não é necessária; só então mova para outro processo. Em cada passo, dá para parar e já ter ganhado algo.

```mermaid
%% A ordem segura de extração. Em qualquer passo dá para parar e já ter ganhado algo.
flowchart TD
  A[1. Fechar a porta do módulo] --> B[2. Separar os dados, no mesmo processo]
  B --> C[3. Trocar chamadas por mensagens onde não se espera resposta]
  C --> D{{Há motivo medido?}}
  D -->|sim| E[4. Mover para outro processo]
  D -->|não| F([Parar aqui])
```

### Pratique

O módulo de cobrança faz um `JOIN` com a tabela de pacientes para imprimir o nome na fatura. Alguém diz que a regra "cada tabela tem um dono" é purismo. O que você responde, e como resolve?

<details><summary>Resposta comentada</summary>

A pergunta que decide é de **negócio**: se o paciente mudar de nome, a fatura emitida no ano passado deve mudar? Não: ela é um documento. O `JOIN` não é só acoplamento, é um erro. A fatura deve **guardar** o nome e o CPF usados na emissão, recebidos pela porta de pacientes. É comum: muita duplicação aparente são fatos diferentes, "nome atual" e "nome na emissão". Se fosse uma tela que mostra o nome atual, a resposta seria pedir os nomes pela porta, **em lote**, para não criar uma chamada por linha.

</details>

### Cartões

**P:** O que diferencia um módulo de uma pasta?
**R:** O que o sistema impede: só a porta pública é acessível, e isso é verificado automaticamente.

**P:** Em um monólito modular, qual regra é a mais importante e a mais violada?
**R:** Cada tabela tem um único módulo dono, e nenhum outro lê ou grava nela.

**P:** Ao extrair um serviço, o que separar primeiro?
**R:** Os dados, ainda no mesmo processo. Mover o código é a última etapa.

## Eventos a fundo

Eventos desacoplam no tempo e na organização. Em troca, ninguém mais vê o fluxo inteiro em um lugar só. Esta aula trata do que aparece depois do primeiro mês.

### Três mensagens que parecem iguais

| Tipo | Exemplo | Quem manda | Se ninguém ouvir |
|---|---|---|---|
| **Comando** | `CobrarPedido` | Quem envia espera uma ação de um destinatário | É um erro |
| **Evento** | `PedidoCriado` | Quem envia conta um fato, sem saber quem ouve | Tudo bem |
| **Documento** | `PedidoAtualizado` com o pedido inteiro | Quem envia distribui o estado | Cópias ficam velhas |

Um "evento" chamado `EnviarEmail` é um comando disfarçado. O nome importa porque revela quem é responsável quando nada acontece.

### Magro ou gordo?

- **Magro**: `{"pedido": 42}`. Quem ouve pergunta o resto. Dado sempre atual, mas mil ouvintes perguntam ao mesmo tempo, e você volta a depender do emissor estar no ar.
- **Gordo**: leva os dados. Quem ouve trabalha sozinho, mas todo campo publicado vira **contrato**.

Regra prática: inclua o que era verdade **no momento do fato** e que os ouvintes conhecidos usam. Não publique a linha da tabela.

```mermaid
%% Evento magro: leva só o número, e quem ouve volta a perguntar ao emissor.
sequenceDiagram
  participant P as Pedidos
  participant F as Fila
  participant E as Entrega
  P->>F: pedido 42 criado
  F->>E: pedido 42 criado
  E->>P: qual o endereço do 42?
  P-->>E: endereço
```

```mermaid
%% Evento gordo: leva os dados, e quem ouve trabalha sozinho.
sequenceDiagram
  participant P as Pedidos
  participant F as Fila
  participant E as Entrega
  P->>F: 43 criado, endereço X
  F->>E: 43 criado, endereço X
```

### Ordem

As filas particionadas garantem ordem só **dentro de uma partição**. Escolha a chave pela regra que precisa de ordem, em geral o identificador do agregado. Duas consequências:

- Eventos de pedidos diferentes chegam em qualquer ordem. "Cliente criado" pode vir **depois** de "pedido criado".
- Mudar o número de partições muda o destino das chaves, e a ordem se perde na transição.

Sempre que possível, dispense a ordem: carregue uma **versão** no evento e ignore o que for mais velho que o já aplicado.

### A mensagem envenenada

Um evento que sempre falha trava a partição inteira. Depois de algumas tentativas, mova-o para uma fila de **mortas**. Ela exige três coisas que costumam faltar: alerta, dono e um jeito de reprocessar. Sem isso, é uma lixeira.

E pense na ordem: se o evento 7 da conta X foi para a fila de mortas, aplicar o 8 pode ser errado. Nesse caso, separe a **conta** inteira, não o evento.

```mermaid
%% O caminho de uma mensagem que falha: poucas tentativas e, depois, uma fila com alerta e dono.
flowchart TD
  F[[Fila principal]] --> C[Consumidor]
  C --> Q{{Deu certo?}}
  Q -->|sim| K([Confirmada])
  Q -->|não, 5 vezes| M[[Fila de mortas]]
  F <---|nova tentativa, com espera crescente| Q
  M --> A[Alerta para o dono, que corrige e reprocessa]
```

### Mudar o formato

Eventos ficam guardados. Um consumidor novo pode ler os de três anos atrás.

1. Acrescente campos opcionais e nunca mude o significado de um existente.
2. Para uma mudança incompatível, crie outro **tipo**, e publique os dois por um tempo.
3. Quem lê ignora o que não conhece.
4. Teste com **eventos reais antigos**, guardados no repositório.

### Eventos como fonte da verdade

Em vez de guardar o saldo, guarde o que aconteceu e calcule o saldo:

```python
from functools import reduce

def aplicar(saldo, evento):
    tipo, centavos = evento
    return saldo + centavos if tipo == "depositado" else saldo - centavos

historia = [("depositado", 10_000), ("sacado", 3_000), ("depositado", 500)]
print(reduce(aplicar, historia, 0))         # 7500
print(reduce(aplicar, historia[:2], 0))     # 7000: o saldo de ontem
```

O que se ganha: histórico completo, resposta a "como era em março?" e novas visões criadas a partir do passado. O que se paga:

- Consultas precisam de **projeções**, tabelas derivadas, que ficam atrasadas.
- Formatos antigos vivem para sempre e são convertidos na leitura.
- Apagar dados pessoais fica difícil: guarde-os **fora** dos eventos, ou cifrados com uma chave por pessoa que possa ser destruída. Valide com o jurídico se isso basta no seu caso.
- A equipe inteira precisa aprender outro modo de pensar.

Use onde o histórico **é** o negócio: contabilidade, estoque, apostas, prontuário. Não use para o cadastro de endereços. E é decisão de um módulo, não do sistema inteiro.

Quando só falta saber quem mudou o quê, uma tabela de auditoria resolve por um décimo do custo.

O **laboratório 13** faz você construir contas assim: conversão de eventos antigos, disputa entre dois saques, instantâneos e projeções que podem ser refeitas.

```mermaid
%% O log de eventos é a verdade. As visões são derivadas dele e podem ser refeitas do zero.
flowchart TD
  C[Comando: sacar 50] --> V{{Saldo permite?}}
  V -->|não| R([Recusado])
  V -->|sim| L[(Log de eventos)]
  L --> S[Projeção: saldo atual]
  L --> E[Projeção: extrato]
  L --> M[Projeção nova, criada depois]
```

### Enxergar o fluxo

Leve em cada mensagem um identificador da **operação** e o da mensagem que a **causou**. Com os dois, dá para desenhar a árvore do que aconteceu. Mantenha também um catálogo: evento, dono, quem ouve. Sem ele, ninguém tem coragem de remover nada.

### Pratique

Uma loja publica `PrecoAlterado {produto, preco_novo}`. Após uma instabilidade, alguns produtos ficaram com o preço antigo no site. Dê duas causas prováveis e a correção.

<details><summary>Resposta comentada</summary>

**Primeira**: ordem. O preço mudou duas vezes, e uma repetição entregou o primeiro evento depois do segundo. **Segunda**: perda. O serviço gravou no banco e caiu antes de publicar. Correções: uma versão por produto, com o site ignorando versões menores que a atual; e caixa de saída no emissor. Falta ainda a rede de segurança: uma **reconciliação** periódica que compare os preços dos dois lados e corrija. Todo fluxo de eventos importante precisa de uma, porque sempre haverá uma terceira causa. No carrinho, confirme o preço na origem antes de cobrar.

</details>

### Cartões

**P:** Qual a diferença entre comando e evento?
**R:** O comando pede uma ação a um destinatário; o evento conta um fato, sem saber quem ouve.

**P:** Que garantia de ordem uma fila particionada dá?
**R:** Só dentro da mesma partição, isto é, para a mesma chave.

**P:** O que fazer quando só se quer saber quem mudou o quê?
**R:** Uma tabela de auditoria. Eventos como fonte da verdade custam muito mais.

## Um sistema, muitos clientes

Em um software vendido por assinatura, a mesma instalação atende centenas de empresas. A pior falha possível não é cair: é mostrar a uma empresa os dados de outra.

### Três formas de separar

| Modelo | Isolamento | Custo por cliente | Atualizar o esquema |
|---|---|---|---|
| Tabelas compartilhadas, com `empresa_id` | Pela aplicação e pelo banco | Muito baixo | Uma vez |
| Um esquema por cliente | Médio | Baixo até alguns milhares | Uma vez por cliente |
| Um banco, ou ambiente, por cliente | Forte | Alto | Uma vez por cliente, com frota para gerir |

Comece pelo compartilhado e ofereça o separado como plano caro para quem exige. O **mesmo código** deve servir aos dois: um cadastro diz em qual banco cada cliente está.

```mermaid
%% As três formas de separar clientes, da mais barata à mais isolada: por uma coluna, por um esquema ou por um banco próprio.
flowchart TD
  subgraph a[Tabelas compartilhadas]
    A1[Clientes A e B] --> A2[(empresa_id)]
  end
  subgraph b[Um esquema por cliente]
    B1[Clientes A e B] --> B2[(esquemas A e B)]
  end
  subgraph c[Um banco por cliente]
    C1[Cliente A] --> C2[(Banco A)]
    C3[Cliente B] --> C4[(Banco B)]
  end
```

### Não confie na memória do programador

Com 400 consultas, alguém vai esquecer o `WHERE empresa_id`. Ponha a regra no banco. No PostgreSQL:

```sql
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos FORCE ROW LEVEL SECURITY;      -- vale também para o dono da tabela
CREATE POLICY por_empresa ON pedidos
  USING (empresa_id = current_setting('app.empresa')::bigint);

BEGIN;
SET LOCAL app.empresa = '7';                       -- LOCAL: some no fim da transação
SELECT * FROM pedidos;                             -- só os da empresa 7
COMMIT;
```

Dois detalhes que anulam a proteção: superusuários e papéis com `BYPASSRLS` **ignoram** a política, então a aplicação não pode entrar com eles; e, com conexões reaproveitadas, um `SET` sem `LOCAL` vaza a empresa de um pedido para o seguinte.

### Os vazamentos que não estão no banco

- **Cache** com a chave `pedido:42`, sem a empresa.
- **Busca** e arquivos sem filtro por empresa.
- **Tarefas em segundo plano**, que perdem o contexto de quem pediu.
- **Registros** e telas de suporte.
- Exportações com links que qualquer um abre.

O teste que vale: crie duas empresas com dados reconhecíveis e, para **cada** rota, tente com a sessão de uma acessar a outra. Gere os casos a partir da lista de rotas, para que uma rota nova já nasça testada.

### O vizinho barulhento

Um cliente importa 2 milhões de linhas, e os outros ficam lentos. Em ordem de custo:

1. **Limites** por cliente: requisições, tarefas simultâneas, tamanho.
2. **Fila justa**: em vez de atender por ordem de chegada, faça rodízio entre clientes.

```python
from collections import deque

def rodizio(filas):
    """filas: cliente -> tarefas. Atende um de cada vez, em vez de esvaziar a primeira."""
    vez = deque((c, deque(t)) for c, t in filas.items() if t)
    while vez:
        cliente, tarefas = vez.popleft()
        yield cliente, tarefas.popleft()
        if tarefas:
            vez.append((cliente, tarefas))

ordem = [c for c, _ in rodizio({"grande": range(1000), "pequeno": range(2)})]
print(ordem[:5])      # ['grande', 'pequeno', 'grande', 'pequeno', 'grande']
```

3. **Células**: cópias completas e independentes do sistema, cada uma com parte dos clientes.

Células também limitam estragos. Com 10 delas, uma publicação ruim começa por uma e atinge 10% dos clientes. O preço é operar 10 cópias, e só é viável com automação total. A peça crítica passa a ser o **roteador** que sabe a célula de cada cliente: mantenha-o mínimo.

### Medir por cliente

Registre custo e uso **por empresa** desde cedo. É comum descobrir que o cliente de menor plano consome mais que o de maior, e nenhuma decisão de preço, limite ou isolamento se sustenta sem esse número.

### Personalização

Cada cliente grande pede "só um ajuste". Em ordem de preferência: configuração; pontos de extensão, como webhooks; funcionalidade ligada por plano. **Nunca** um `if empresa == 7`. Dez clientes com código próprio são dez produtos.

### Pratique

São 800 clientes em tabelas compartilhadas. Um banco quer contratar, mas exige dados em ambiente separado e chave de cifra própria. Ele pagaria 15% da receita total. O que propõe?

<details><summary>Resposta comentada</summary>

Aceite, se o ambiente separado for uma **célula** com um só cliente, igual às outras em código e em publicação. Condições: ele recebe as mesmas versões, no mesmo calendário, sem ficar preso a uma antiga; nada de código exclusivo; e o preço cobre infraestrutura, plantão e o trabalho de gerir a segunda cópia. A chave própria exige decidir o que acontece quando ele a revoga: o sistema **para** para ele, e o contrato deve dizer isso. O maior trabalho é preparar o produto para ter **duas** cópias: criação automática, cadastro de destino, painéis por célula. Da segunda para a décima é fácil. Se a empresa não pode bancar essa preparação, 15% da receita viram uma versão paralela que ninguém consegue atualizar.

</details>

### Cartões

**P:** Como impedir que uma consulta sem filtro mostre dados de outra empresa?
**R:** Impor a regra no banco, com segurança por linha, e não entrar com um papel que a ignore.

**P:** O que é uma arquitetura em células?
**R:** Cópias completas e independentes do sistema, cada uma atendendo parte dos clientes.

**P:** Fora do banco, onde costumam ocorrer vazamentos entre clientes?
**R:** Em cache sem a empresa na chave, busca, arquivos, tarefas em segundo plano e exportações.

## Mudar sem parar

Um sistema vivo muda com gente usando. Durante qualquer publicação, a versão antiga e a nova rodam **ao mesmo tempo**, sobre o mesmo banco. Quase todo incidente de publicação vem de esquecer isso.

### Expandir e contrair

Renomear uma coluna de `nome` para `nome_completo` em um só passo derruba a versão antiga no mesmo segundo. Em etapas, ninguém percebe:

| Passo | Banco | Código |
|---|---|---|
| 1. Expandir | Cria `nome_completo`, aceitando nulo | Usa `nome` |
| 2. Gravar nos dois | | Grava em ambas, lê `nome` |
| 3. Preencher | Copia o passado, em lotes | |
| 4. Trocar a leitura | | Lê `nome_completo`, grava em ambas |
| 5. Parar de gravar | | Usa só `nome_completo` |
| 6. Contrair | Remove `nome` | |

Cada passo é uma publicação e permite voltar **um** passo. Entre o 4 e o 6, espere: depois de remover a coluna, não há volta.

A mesma dança serve para APIs, eventos, configurações e chaves de cifra. A regra geral: **primeiro quem lê aprende o formato novo; só depois alguém o escreve**.

```mermaid
%% Os seis passos. Até o quinto dá para voltar um passo; depois de remover a coluna, não.
flowchart TD
  A[1. Criar a coluna nova] <--> B[2. Gravar nas duas]
  B <--> C[3. Preencher o passado]
  C <--> D[4. Ler da nova, gravar nas duas]
  D <--> E[5. Gravar só na nova]
  E ==>|sem volta| F[6. Remover a antiga]
```

### Conferir que as versões convivem

```python
def v1_grava(l, nome): l["nome"] = nome
def v1_le(l): return l["nome"]
def v2_grava(l, nome): l["nome"] = l["nome_completo"] = nome
def v2_le(l): return l["nome"]
def v3_grava(l, nome): l["nome"] = l["nome_completo"] = nome
def v3_le(l): return l["nome_completo"]
def v4_grava(l, nome): l["nome_completo"] = nome
def v4_le(l): return l["nome_completo"]

versoes = [(v1_grava, v1_le), (v2_grava, v2_le), (v3_grava, v3_le), (v4_grava, v4_le)]

def convivem(a, b):
    for (grava, _), (_, le) in ((a, b), (b, a)):
        linha = {"nome": "Ana", "nome_completo": "Ana"}      # já preenchida
        grava(linha, "Bia")
        if le(linha) != "Bia":
            return False
    return True

for i in range(4):
    print([convivem(versoes[i], versoes[j]) for j in range(4)])
# vizinhas convivem; 1 com 3, 1 com 4 e 2 com 4, não
```

Pular uma versão é o erro. Por isso, antes de seguir, confirme que **nenhuma** cópia da versão anterior continua no ar, inclusive tarefas agendadas e aplicativos no celular.

### Alterações de banco que travam tudo

Mesmo um comando rápido precisa de uma trava. Se há uma consulta longa em andamento, ele espera, e **todos os que chegam depois esperam atrás dele**. No PostgreSQL:

```sql
SET lock_timeout = '2s';                          -- desiste, em vez de formar fila
ALTER TABLE pedidos ADD COLUMN origem text;       -- rápido: não reescreve a tabela

CREATE INDEX CONCURRENTLY i_origem ON pedidos (origem);   -- fora de transação

ALTER TABLE pedidos ADD CONSTRAINT origem_ok
  CHECK (origem IS NOT NULL) NOT VALID;           -- vale só para o que for gravado agora
UPDATE pedidos SET origem = 'site' WHERE origem IS NULL;   -- em produção, em lotes
ALTER TABLE pedidos VALIDATE CONSTRAINT origem_ok;  -- confere o passado sem parar as escritas
```

```sql saida
SELECT id, total, origem FROM pedidos ORDER BY id;
SELECT conname AS regra, convalidated AS validada FROM pg_constraint WHERE conname = 'origem_ok';
```

Preencha milhões de linhas em lotes de alguns milhares, com pausa, observando o atraso das réplicas.

### Publicar não é lançar

Uma **chave de funcionalidade** separa os dois. O código vai ao ar desligado e é ligado para 1%, 10% e todos. Desligar leva segundos.

O preço: cada chave dobra os caminhos possíveis. Com 10 independentes, há 1.024 combinações. Então toda chave de lançamento nasce com dono e **data de remoção**, e a CI reclama quando ela vence. Chaves de operação, como "desligar recomendações", são permanentes, poucas e testadas.

### Testes de contrato

Testar todos os serviços juntos é lento e instável. Com contratos, cada consumidor escreve **o que usa** da resposta, e o fornecedor roda essas expectativas na própria CI. Assim, ele sabe antes de publicar quem quebraria, e também quais campos ninguém usa e podem sair.

### Trocar por dentro

Para substituir uma peça importante, como o cálculo de frete:

1. Crie uma interface na frente da implementação atual.
2. Escreva a nova atrás da mesma interface.
3. Rode as duas, **respondendo com a antiga**, e registre as diferenças.
4. Investigue cada diferença. Algumas serão defeitos antigos dos quais alguém depende.
5. Vire aos poucos, e apague a antiga.

```mermaid
%% Execução em paralelo: a antiga responde, a nova só é comparada.
flowchart TD
  P([Pedido]) --> I[Interface de frete]
  I --> A[Cálculo antigo]
  I -.->|cópia do pedido| N[Cálculo novo]
  A -->|responde| R([Resposta ao cliente])
  A -.-> C[Comparador]
  N -.-> C
  C --> D[(Diferenças a investigar)]
```

### Pratique

Um campo `status` com valores `ativo` e `inativo` vai ganhar `suspenso`. Há três serviços internos e um aplicativo de celular que leem o campo. Monte a sequência.

<details><summary>Resposta comentada</summary>

Quem lê vem primeiro. (1) Descubra o que cada leitor faz com um valor desconhecido. Um `if status == "inativo"` trataria o suspenso como **ativo**, o que é uma falha de segurança; um `if status != "ativo"` seria seguro. (2) Publique os três serviços entendendo `suspenso`, ainda sem ninguém gravá-lo. (3) O aplicativo é o difícil: versões antigas ficam em uso por meses. Não mande a elas o valor novo; a API devolve `inativo` para quem não declara entender `suspenso`. (4) Ligue a gravação por chave de funcionalidade, para poucos. (5) Quando as versões antigas do aplicativo forem poucas, retire a tradução. E a lição para o próximo contrato: documentar o que fazer com valores desconhecidos.

</details>

### Cartões

**P:** Em uma mudança de formato, quem muda primeiro: quem lê ou quem escreve?
**R:** Quem lê. Só depois que todos entendem o novo formato alguém pode gravá-lo.

**P:** Por que um ALTER TABLE rápido pode parar o sistema?
**R:** Ele espera uma trava atrás de uma consulta longa, e todos os seguintes esperam atrás dele. Use lock_timeout.

**P:** O que toda chave de lançamento deve ter ao nascer?
**R:** Um dono e uma data de remoção.

## Avaliar uma arquitetura

Alguém pede sua opinião sobre um desenho. "Gostei" e "eu faria diferente" não ajudam. Uma avaliação encontra **riscos**, ligados ao que o negócio precisa.

### Cenários no lugar de adjetivos

"Escalável", "seguro" e "flexível" não podem ser avaliados. Um cenário pode, porque tem seis partes:

| Parte | Exemplo |
|---|---|
| Origem | Clientes no celular |
| Estímulo | Buscas simultâneas dobram em 10 minutos |
| Situação | Segunda-feira, 8 h, com uma réplica fora |
| Parte afetada | Busca de horários |
| Resposta | Continua atendendo; importações esperam |
| Medida | p95 abaixo de 500 ms; nenhuma reserva perdida |

Colete de dez a vinte, com pessoas de áreas diferentes, em três tipos: **uso** normal, **crescimento** esperado e **exploração** do extremo. Peça que cada um vote por importância para o negócio, e que a equipe marque a dificuldade. Comece pelos importantes **e** difíceis.

Não esqueça cenários de mudança: "trocar o provedor de pagamento em até três semanas, tocando em um só módulo".

### Percorrer

Para cada cenário escolhido, siga o caminho no desenho, peça por peça, e pergunte:

- O que acontece se **esta** seta demorar 30 segundos? E se responder duas vezes?
- Onde está o estado? Quem é o dono?
- O que limita aqui: processador, conexões, disco, outra equipe?
- Como alguém saberia que isso quebrou?
- Que decisão está sendo tomada aqui, e o que ela sacrifica?

Anote em quatro listas:

- **Riscos**: decisões que podem impedir um cenário.
- **Pontos sensíveis**: um número do qual muito depende, como o tamanho do grupo de conexões.
- **Trocas**: decisões que melhoram uma qualidade e pioram outra.
- **Decisões boas**, para que ninguém as desfaça sem saber.

O formato se inspira em um método conhecido, o **ATAM**. A versão completa leva dias; esta cabe em uma tarde e pega a maior parte do valor.

### Contas rápidas

A **lei de Little** resolve muitas dúvidas: `em andamento = chegada × duração`.

```python
def em_andamento(por_segundo, segundos):
    return por_segundo * segundos

print(em_andamento(400, 0.05))      # 20 conexões em uso, normalmente
print(em_andamento(400, 2.0))       # 800, se o banco ficar lento
```

Com um limite de 100 conexões, o desenho funciona todos os dias e falha exatamente no dia ruim. O risco não aparece no diagrama; aparece na conta.

### Conduzir a conversa

- Peça o documento antes e leia. Reunião não é hora de descobrir o desenho.
- Comece pelo objetivo e pelas restrições, com as palavras de quem projetou. Metade das críticas desaparece aqui.
- Critique o desenho com **perguntas**: "como fica quando...?".
- Separe o que **impede** a construção do que é preferência. Diga qual é qual.
- Termine com riscos, donos e datas. Quem projetou continua decidindo.

Quando avaliar? Cedo o bastante para mudar, tarde o bastante para haver o que ver: em geral, com o rascunho do nível de contêineres e as três decisões mais caras.

### Sinais que merecem uma segunda olhada

- Nenhuma desvantagem listada.
- Um componente chamado "gerenciador", "núcleo" ou "comum" ligado a tudo.
- Tecnologia nova em **todas** as partes ao mesmo tempo.
- Setas nos dois sentidos entre as mesmas caixas.
- Ninguém sabe dizer como voltar atrás.
- O desenho tem a forma do organograma, e o problema não.

### Pratique

Avalie este desenho: um serviço de compras chama, em sequência e de forma síncrona, estoque, preço, antifraude, pagamento e e-mail. Cada um promete 99,9% e p95 de 200 ms. O objetivo é 99,9% e p95 de 800 ms.

<details><summary>Resposta comentada</summary>

**Disponibilidade**: cinco dependências obrigatórias dão 0,999⁵ ≈ 99,5%, sem contar o próprio serviço. O objetivo é impossível neste desenho. **Latência**: somar os p95 daria 1.000 ms, mas isso é pessimista, porque os cinco raramente ficam lentos juntos. Não dá para concluir sem medir a distribuição; registre como risco. **Trocas a propor**: o e-mail sai do caminho, por evento, o que é de graça. Estoque e preço podem ser consultados em paralelo. Preço pode usar cópia local de poucos minutos, com valor travado no carrinho. Antifraude pode aprovar valores baixos quando estiver fora: decisão do **negócio**, não sua. Restam duas dependências obrigatórias, com 0,999² ≈ 99,8%. Ainda abaixo do objetivo: ou se melhora a promessa delas, ou se aceita receber o pedido e cobrar depois. Uma boa avaliação termina assim, com uma pergunta clara para quem decide.

</details>

### Cartões

**P:** Quais as seis partes de um cenário de qualidade?
**R:** Origem, estímulo, situação, parte afetada, resposta e medida.

**P:** O que diz a lei de Little?
**R:** Itens em andamento são a taxa de chegada vezes a duração de cada um.

**P:** Quais são as quatro listas de uma avaliação de arquitetura?
**R:** Riscos, pontos sensíveis, trocas e decisões boas.

## Caso resolvido: o monólito da clínica

Um caso **fictício**, do diagnóstico às decisões. Leia a situação, escreva seu plano em uma página e só então continue.

### A situação

Um sistema de gestão para clínicas, com 6 anos, 900 clientes e 14 desenvolvedores em três times. Publica a cada duas semanas, em uma janela de 3 horas, e uma em cada cinco publicações dá problema. No dia 1º de cada mês, o sistema fica lento. A diretoria aprovou "migrar para microsserviços em um ano".

### Medir antes de opinar

Duas semanas de investigação, com os métodos das aulas anteriores:

| Pergunta | Resposta |
|---|---|
| O que causa a lentidão do dia 1º? | Relatórios: 65% do processamento do banco |
| Por que publicar leva 3 horas? | 2 h 10 min são testes manuais; 25 min, alterações de banco |
| O que causou as últimas 10 publicações ruins? | 6 alterações de banco, 3 regras de convênio, 1 configuração |
| O que muda junto? | Agenda e cobrança, em 58% das entregas |
| Quem acessa a tabela `consultas`? | 11 dos 13 módulos |
| Quem espera por quem? | Os três times, pela mesma janela |

Nenhuma dessas dores é resolvida por separar em serviços. Três delas **piorariam**: testes, alterações de banco e a tabela que 11 módulos acessam.

### As qualidades escolhidas

1. **Facilidade de mudar**: publicar todo dia, com menos de 5% de problemas.
2. **Isolamento entre clientes**: são dados de saúde.
3. **Desempenho previsível**: agenda com p95 abaixo de 400 ms, também no dia 1º.

Ficaram de fora, por escrito: escala dez vezes maior e operação em vários países.

### As decisões

**ADR 1. Monólito modular, não microsserviços.** Alternativa: extrair cinco serviços. Rejeitada porque a tabela `consultas` seria compartilhada por todos. Consequência ruim: os três times continuam no mesmo processo. *Rever se* um módulo já isolado precisar de escala ou de publicação própria.

**ADR 2. Relatórios saem do banco principal.** Vão para uma réplica de leitura, com atraso aceito de até 5 minutos, indicado na tela. Alternativa: um armazém analítico, melhor no longo prazo, mas com meses de trabalho. Consequência ruim: a réplica repete o esquema, e os relatórios continuam acoplados a ele.

**ADR 3. `consultas` vira três coisas.** Horário na Agenda, atendimento no Prontuário, guia no Faturamento. É a decisão mais cara e a que destrava as outras. Feita por expandir e contrair, um leitor por vez.

**ADR 4. Regras de convênio viram dados.** Tabelas com vigência, testadas com guias reais, sem nomes. Consequência ruim: alguém precisa ser dono da tela que as edita.

```mermaid
%% Antes: quatro partes do sistema disputam a mesma tabela.
flowchart TD
  A1[Agenda] --> X[(consultas)]
  A2[Prontuário] --> X
  A3[Faturamento] --> X
  A4[Relatórios] --> X
```

```mermaid
%% Depois: três tabelas, cada uma com um dono, e os relatórios saem para a réplica.
flowchart TD
  B1[Agenda] --> Y1[(horários)]
  B2[Prontuário] --> Y2[(atendimentos)]
  B3[Faturamento] --> Y3[(guias)]
  Y1 -.-> R[(Réplica de leitura)]
  Y2 -.-> R
  Y3 -.-> R
  R --> B4[Relatórios]
```

### A ordem

| Meses | Entrega | O que melhora |
|---|---|---|
| 1 | Relatórios na réplica; `lock_timeout` e alterações em etapas | Dia 1º; publicações |
| 1 a 3 | Testes automáticos dos 20 fluxos mais usados | Janela cai de 3 h para 40 min |
| 2 a 3 | Regra de módulos na CI, com as violações atuais registradas | Para de piorar |
| 3 a 8 | Dividir `consultas` | Times se separam |
| 4 a 6 | Convênios como dados | Menos publicações |
| 6 | Segurança por linha no banco | Isolamento garantido |
| 9 | **Reavaliar**: algo precisa sair? | |

O primeiro mês traz um resultado que a diretoria **vê**. Isso paga a paciência necessária para os meses de 3 a 8.

### Como saber se deu certo

Quatro números, medidos desde antes: publicações por semana, porcentagem com problema, p95 da agenda no dia 1º e violações entre módulos. Se após quatro meses o segundo número não cair, o diagnóstico está errado. Pare e refaça.

### A conversa com a diretoria

"Vocês aprovaram microsserviços para publicar mais rápido e parar de cair no dia 1º. O dia 1º se resolve em um mês, por outro caminho. Publicar rápido depende de testes e de separar os dados, e isso é necessário **com ou sem** microsserviços. Proponho fazer essa parte primeiro. No mês 9, com os limites prontos, decidimos com números o que vale separar."

O plano não diz que estavam errados. Mostra que o objetivo continua de pé e que a ordem mudou.

### Pratique

No mês 5, um cliente grande exige integração com o próprio sistema, em seis semanas, e o time que divide `consultas` é o único que sabe fazê-la. O que você faz?

<details><summary>Resposta comentada</summary>

Primeiro, o estado da divisão. Expandir e contrair foi escolhido também por isto: em qualquer passo, dá para **parar com segurança**. Leve a migração até o fim do passo atual e pause, com a data de retomada escrita. O risco real é a pausa virar permanente, com gravação dupla para sempre. Segundo, reduza o pedido: a integração precisa de quê? Se for ler horários, a porta da Agenda, já pronta, pode bastar. É a primeira prova do valor do trabalho, então diga isso à diretoria. Terceiro, corrija a causa: só um time saber fazer é um risco que este episódio revelou. Coloque alguém de outro time junto. E informe o efeito no plano: seis semanas a mais, e não "a gente compensa".

</details>

### Cartões

**P:** No caso da clínica, por que não começar por microsserviços?
**R:** As dores vinham de testes manuais, alterações de banco e uma tabela compartilhada, que serviços separados piorariam.

**P:** Por que colocar uma melhoria visível no primeiro mês de um plano longo?
**R:** Ela sustenta a confiança necessária para as etapas demoradas.

**P:** O que torna seguro pausar uma mudança grande no meio?
**R:** Fazê-la por expandir e contrair, com cada passo estável e reversível.

## Regras que atravessam módulos

Daqui até o fim da trilha, o nível é **avançado**. As aulas anteriores separaram o sistema em módulos, cada um com seus dados e suas transações. Fica uma conta a pagar: algumas regras do negócio não respeitam essa separação.

"O cliente não pode dever mais de R$ 10 mil", somando pedidos, assinaturas e parcelas, que moram em três lugares. Quem garante?

### Liste as regras antes de cortar

Uma regra que precisa ser verdadeira o tempo todo chama-se **invariante**. Para cada uma, faça duas perguntas: *o que acontece se ela for violada por dez segundos? E como se conserta?* A resposta a coloca em um de três grupos:

- **Nunca.** Violar causa dano sem conserto: vender o mesmo assento, usar o mesmo código de acesso duas vezes. Exige que tudo o que ela envolve esteja em **uma** transação, logo em um módulo.
- **Conserta-se.** Violar tem um custo conhecido: vender um livro sem estoque e devolver o dinheiro. Aceite, detecte e compense.
- **É um alvo.** "O limite é 10 mil" quase sempre quer dizer "por volta de 10 mil". Pergunte ao negócio quanto de excesso já aceita hoje, no processo manual.

O primeiro grupo é o menor, e é ele que desenha os limites dos módulos. Quem corta antes de listar descobre o invariante em produção.

### O que a saga não protege

Uma saga divide a transação em passos, e entre eles **outros olham**. Todos sabem que ela pode falhar no meio. Menos gente lembra que duas delas, ambas com sucesso, podem se atrapalhar. Dá para verificar todas as ordens:

```python
from collections import Counter

def ordens(a, b):
    """Todas as formas de intercalar duas sequências, sem trocar a ordem interna."""
    if not a or not b:
        yield a + b
        return
    for resto in ordens(a[1:], b): yield a[:1] + resto
    for resto in ordens(a, b[1:]): yield b[:1] + resto

def rodar(ordem, limite=100):
    divida, viu = 0, {}
    for quem, passo, valor in ordem:
        if passo == "consulta":
            viu[quem] = divida + valor <= limite
        elif passo == "lança" and viu[quem]:
            divida += valor
        elif passo == "reserva" and divida + valor <= limite:      # confere e grava de uma vez
            divida += valor
    return divida

def compra(quem, valor, *passos):
    return [(quem, p, valor) for p in passos]

for nome, passos in {"consulta, depois lança": ("consulta", "lança"), "reserva": ("reserva",)}.items():
    fins = Counter(rodar(o) for o in ordens(compra("A", 60, *passos), compra("B", 60, *passos)))
    print(f"{nome}: dívida final -> em quantas ordens: {dict(fins)}")
```

Com limite de 100, em quatro das seis ordens a dívida chega a 120. Nenhum passo falhou. Um teste comum, que roda uma compra por vez, nunca verá isso.

### Reservar em vez de consultar

A diferença está em quem decide. "Consultar o limite" devolve uma informação que envelhece. "**Reservar** 60 do limite" é uma decisão, tomada pelo dono do dado, em uma transação só dele. A resposta é uma promessa: *estes 60 são seus até as 15h*.

```mermaid
%% O dono do limite decide. A reserva vence sozinha se a compra não terminar.
sequenceDiagram
  participant P as Pedidos
  participant C as Crédito
  participant G as Pagamento
  P->>C: reservar 60, por 15 minutos
  C-->>P: reservado, r-81
  P->>G: cobrar
  alt aprovado
    P->>C: confirmar r-81
  else recusado
    P->>C: liberar r-81
  end
```

Três detalhes decidem se funciona:

1. Toda reserva **vence**. Quem pediu pode cair e nunca mais voltar.
2. Confirmar uma reserva vencida precisa de resposta definida **pelo negócio**. Cobrou-se às 15h01: aceita com folga ou estorna?
3. A tela mostra o disponível, já descontadas as reservas. "Limite de 40, com 60 em análise" evita a ligação para o suporte.

### Repartir para não perguntar

Quando o mesmo número é disputado o tempo todo, entregue **cotas**. Um estoque de 1.000 vira 300 para cada uma de três lojas, com 100 no centro. Cada loja vende a sua parte sem falar com ninguém, e a soma nunca passa de 1.000. O preço: uma loja pode dizer "acabou" enquanto outra tem sobra. É a troca entre vender o último item e vender rápido os primeiros 900, e quase sempre a segunda vale mais.

### Ver o que acabou de gravar

A pessoa muda o endereço, a tela recarrega e mostra o antigo, porque a leitura vem de uma cópia atrasada. Nenhuma regra foi violada, e o suporte recebe o chamado. As saídas, da mais simples à mais cara:

- A própria resposta da gravação devolve o dado novo, e a tela o usa.
- Quem gravou lê da origem por alguns segundos.
- A gravação devolve uma **versão**, e a leitura espera a cópia alcançá-la ou vai à origem.

### Quem confere no fim

Todo invariante do segundo grupo precisa de uma **conferência** periódica: um processo que recalcula, compara e abre um caso para cada diferença. Decida o dono antes. O número de diferenças por dia é o melhor termômetro da integração, e zero por muito tempo pede uma pergunta: ela ainda está rodando?

### Pratique

Uma academia vende planos. A regra: no máximo 30 pessoas por aula. As reservas ficam no módulo Agenda. O plano, que define quantas aulas por semana a pessoa pode fazer, fica no módulo Planos. Um desenvolvedor propõe juntar os dois "porque a reserva depende do plano". O que você responde?

<details><summary>Resposta comentada</summary>

São dois invariantes, com donos diferentes. "Trinta por aula" envolve só reservas: cabe em uma transação da Agenda, e já está resolvido. "Três aulas por semana" também conta **reservas**: o que vem do Planos é apenas o número três, que muda uma vez por ano para cada pessoa. A Agenda pode guardar uma cópia desse número, atualizada por evento, e decidir sozinha. E se a pessoa trocou de plano há dez segundos? Ela reserva uma aula a mais ou a menos. Pergunte ao negócio, que vai rir: é do terceiro grupo. Então não junte. O engano é comum: "A precisa de um dado de B" foi lido como "A e B precisam mudar juntos". A primeira frase pede uma cópia; só a segunda pede o mesmo módulo.

</details>

### Cartões

**P:** O que é um invariante, e por que listá-los antes de dividir módulos?
**R:** Uma regra que precisa valer sempre. O que ela envolve deve caber em uma transação, logo em um só módulo.

**P:** Que problema surge entre duas sagas que terminam com sucesso?
**R:** Uma vê o estado intermediário da outra. As duas consultam o limite, as duas passam, e a soma estoura.

**P:** Qual a diferença entre consultar e reservar?
**R:** A consulta devolve uma informação que envelhece. A reserva é uma decisão do dono do dado, com prazo.

**P:** Um módulo precisa de um dado de outro. Eles devem ser juntados?
**R:** Não por isso. Uma cópia resolve. Junte só o que precisa mudar na mesma transação.

## Dados que têm história

"Qual é o preço?" parece ter uma resposta. Tem pelo menos três: o de hoje, o que valia em 10 de março e o que **achávamos**, em 10 de março, que valia. Sistemas que guardam só o valor atual respondem à primeira e inventam as outras.

### Dois relógios

- **Vigência**: quando o fato vale no mundo. *O reajuste vale a partir de 1º de março.*
- **Registro**: quando o sistema ficou sabendo. *Foi cadastrado em 9 de março.*

Se os dois andassem juntos, um bastaria. Mas contratos são assinados com data retroativa, alguém digita errado e corrige um mês depois, e a tabela do fornecedor chega atrasada. Com os dois relógios, cada pergunta tem consulta:

```python
from datetime import date as d

# (vale a partir de, registrado em, preço)
fatos = [
    (d(2026, 1, 1), d(2025, 12, 20), 100),
    (d(2026, 3, 1), d(2026, 3, 9), 110),       # o reajuste chegou atrasado
    (d(2026, 3, 1), d(2026, 4, 2), 108),       # e foi corrigido depois
]

def preco(vale_em, sabido_em):
    conhecidos = [f for f in fatos if f[0] <= vale_em and f[1] <= sabido_em]
    return max(conhecidos)[2] if conhecidos else None      # a vigência mais recente; nela, o último registro

print("fatura de 5 de março, emitida no dia 5:", preco(d(2026, 3, 5), d(2026, 3, 5)))
print("a mesma data, vista em 15 de março:    ", preco(d(2026, 3, 5), d(2026, 3, 15)))
print("a mesma data, vista hoje:              ", preco(d(2026, 3, 5), d(2026, 12, 31)))
```

Três respostas, todas **corretas**. Quando o cliente pergunta por que pagou 100, a primeira explica. Quando o financeiro calcula a diferença a cobrar, usa a terceira menos a primeira.

### Corrigir sem apagar

A regra que sustenta tudo: nunca altere um fato, acrescente outro. O valor de 110 estava errado, mas foi **usado**, e apagá-lo deixaria faturas sem explicação.

No banco, a consulta escolhe a última versão conhecida:

```sql
CREATE TEMP TABLE precos (item int, vale_de date, registrado date, centavos int);
INSERT INTO precos VALUES
  (9, '2026-01-01', '2025-12-20', 10000),
  (9, '2026-03-01', '2026-03-09', 11000),
  (9, '2026-03-01', '2026-04-02', 10800);

SELECT p.dia, p.sabido, x.centavos
FROM (VALUES (date '2026-03-05', date '2026-03-05'),
             (date '2026-03-05', date '2026-03-15'),
             (date '2026-03-05', date '2026-12-31')) AS p(dia, sabido)
CROSS JOIN LATERAL (
  SELECT centavos FROM precos
  WHERE item = 9 AND vale_de <= p.dia AND registrado <= p.sabido
  ORDER BY vale_de DESC, registrado DESC
  LIMIT 1
) x
ORDER BY p.sabido;
```

### Início sem fim, ou início e fim?

No exemplo, só há o início: cada fato vale até o próximo. É impossível haver buraco ou sobreposição. Já com início **e** fim, os dois aparecem, e o defeito clássico é o dia da virada pertencer a dois preços ou a nenhum. Use fim quando o fato pode mesmo acabar, como um contrato, e então:

- Intervalo **fechado no início e aberto no fim**. Vale de 1º de março até 1º de abril, sem incluir abril. O fim de um é o início do outro, sem somar um dia.
- Deixe o **banco** recusar a sobreposição. O PostgreSQL faz isso com restrições de exclusão e, desde a versão 18, com chaves que têm a cláusula `WITHOUT OVERLAPS`.
- Defina o fuso de "um dia". A virada em São Paulo acontece três horas depois da virada em UTC.

### Regra também tem vigência

O cálculo muda, e não só os números. Se o imposto de 2025 era arredondado de um jeito e o de 2026 de outro, recalcular uma fatura antiga exige a **regra** antiga:

```python
from bisect import bisect_right

REGRAS = [                                     # (vigente desde, função), em ordem
    ("2025-01-01", lambda base: base * 5 // 100),
    ("2026-01-01", lambda base: (base * 5 + 50) // 100),
]

def imposto(base, dia):
    i = bisect_right([desde for desde, _ in REGRAS], dia) - 1
    if i < 0:
        raise ValueError(f"sem regra para {dia}")
    return REGRAS[i][1](base)

for dia in ("2025-12-31", "2026-01-01"):
    print(dia, imposto(1990, dia))
```

O erro por falta de regra é proposital. Usar a mais antiga "porque funciona" é como nascem diferenças que ninguém explica.

Existe uma alternativa barata e muitas vezes suficiente: **guardar o resultado** junto com o que o produziu. A fatura leva preço, regra e valor. Ninguém a recalcula: ela é um documento.

### Quando a história muda o passado

Chega em abril uma correção que vale desde março. O que já foi feito com o valor errado? Trate como um processo, e não como uma alteração:

1. Encontre o que **usou** o fato. Só é possível se cada resultado guardou de onde veio.
2. Calcule a diferença, sem tocar nos documentos emitidos.
3. Emita o ajuste como um fato novo, com a data de hoje e o motivo.
4. Se o período está fechado na contabilidade, o ajuste cai no período aberto. Pergunte antes de programar.

### Quando não usar

Dois relógios encarecem toda consulta e todo teste. Use em preço, contrato, imposto, salário, cadastro que vira documento. Para o apelido da pessoa, guarde o atual. A pergunta que decide: *alguém, um dia, vai pedir explicação sobre este valor?*

### Pratique

Um sistema de folha guarda o salário atual em uma coluna. Um aumento foi acertado em 10 de junho, valendo desde 1º de maio. O RH altera a coluna. Que problemas aparecem, e qual o menor desenho que os resolve?

<details><summary>Resposta comentada</summary>

A folha de maio, já paga, não combina mais com o cadastro, e ninguém sabe provar por quê. A diferença de maio não é paga, porque nada no sistema sabe que ela existe. Férias, horas extras e rescisão que usem a média dos meses saem erradas. E quem perguntar "quanto essa pessoa ganhava em maio?" terá uma resposta que mudou em junho. O menor desenho: uma tabela de salários com a pessoa, o valor, **vale desde**, **registrado em** e quem registrou, só com inclusões. A folha usa o valor conhecido no fechamento e grava nela mesma o valor usado. No fechamento de junho, um passo compara, para cada mês já pago, o que se usou com o que se sabe agora, e gera a linha "diferença de maio". Repare que o segundo relógio não foi luxo: sem a data de registro, não há como separar "pago errado" de "certo na época".

</details>

### Cartões

**P:** Quais são os dois relógios de um dado com história?
**R:** A vigência, quando o fato vale no mundo, e o registro, quando o sistema ficou sabendo.

**P:** Como corrigir um fato já usado em documentos?
**R:** Acrescentar outro com a mesma vigência e registro novo. O antigo fica, porque explica o que foi emitido.

**P:** Por que usar intervalos fechados no início e abertos no fim?
**R:** O fim de um é o início do próximo. O dia da virada pertence a exatamente um deles.

**P:** O que fazer quando uma correção vale para um período já processado?
**R:** Achar o que usou o valor, calcular a diferença e emitir um ajuste novo, sem alterar os documentos.

## Processos como máquinas de estado

Um pedido, um sinistro, uma contratação: coisas que duram dias e passam por muitas mãos. No código, costumam virar uma coluna `status` e trinta `if` espalhados. Ninguém sabe dizer quais mudanças são possíveis, e a resposta honesta é "todas".

### Três colunas que mentem

`pago = true`, `cancelado = true`, `enviado_em` vazio. O que é isso? Com três campos independentes há oito combinações, e talvez quatro façam sentido. Cada tela interpreta as outras à sua maneira.

Um único estado, com nome de **negócio**, elimina as combinações impossíveis. O que só existe em certo estado mora junto dele: não há código de rastreio antes de haver envio.

### A tabela é o projeto

Escreva as transições como dados. Então dá para perguntar coisas à máquina antes de programar qualquer tela:

```python
TRANSICOES = {
    ("aguardando pagamento", "pagou"): "pago",
    ("aguardando pagamento", "venceu"): "cancelado",
    ("pago", "separou"): "separado",
    ("pago", "pediu cancelamento"): "estornando",
    ("separado", "enviou"): "enviado",
    ("enviado", "entregou"): "entregue",
    ("enviado", "devolveu"): "estornando",
    ("em análise", "aprovou"): "pago",
}
INICIO, FINAIS = "aguardando pagamento", {"entregue", "cancelado", "estornado"}

estados = {e for e, _ in TRANSICOES} | set(TRANSICOES.values()) | {INICIO} | FINAIS

def alcanca(origem):
    vistos, pilha = {origem}, [origem]
    while pilha:
        atual = pilha.pop()
        for (de, _), para in TRANSICOES.items():
            if de == atual and para not in vistos:
                vistos.add(para)
                pilha.append(para)
    return vistos

print("ninguém chega em:", sorted(estados - alcanca(INICIO)))
print("presos para sempre:", sorted(e for e in alcanca(INICIO) if not alcanca(e) & FINAIS))
eventos = sorted({ev for _, ev in TRANSICOES})
sem_resposta = [(e, ev) for e in sorted(alcanca(INICIO) - FINAIS) for ev in eventos if (e, ev) not in TRANSICOES]
print(len(sem_resposta), "casos sem resposta, como", sem_resposta[0], "e", ("separado", "pediu cancelamento"))
```

Vinte linhas que poupam uma semana de chamados. O estorno começa e **nunca termina**: faltou o evento que o conclui. A análise existe e ninguém entra nela. E a última linha é a mais valiosa: o que acontece se o cliente cancela quando o pacote já foi separado? Leve essa lista a quem conhece o negócio. As respostas são três: ignorar, recusar com mensagem ou criar uma transição.

### Todo estado de espera tem prazo

Para cada estado que depende de alguém de fora, pergunte: *e se ele nunca responder?* Pagamento que não vem, transportadora que não avisa, gerente de férias. O prazo é um **evento** como os outros, gravado como uma linha no banco: *em 15 de março, às 10h, se o pedido 42 ainda estiver aguardando, dispare "venceu"*.

Um temporizador em memória some quando o servidor reinicia. E o disparo precisa conferir o estado: o pagamento pode ter chegado um segundo antes.

### Duas pessoas, um clique

Dois operadores abrem o mesmo pedido. Um envia e o outro cancela. A mudança deve ser **condicional**:

```sql
CREATE TEMP TABLE processos (id int PRIMARY KEY, estado text NOT NULL, versao int NOT NULL DEFAULT 1);
CREATE TEMP TABLE historico (processo int, de text, para text, evento text, por text);
INSERT INTO processos VALUES (42, 'separado');

WITH mudou AS (
  UPDATE processos SET estado = 'enviado', versao = versao + 1
  WHERE id = 42 AND estado = 'separado' AND versao = 1
  RETURNING id
)
INSERT INTO historico SELECT id, 'separado', 'enviado', 'enviou', 'ana' FROM mudou;

WITH mudou AS (
  UPDATE processos SET estado = 'estornando', versao = versao + 1
  WHERE id = 42 AND estado = 'separado' AND versao = 1
  RETURNING id
)
INSERT INTO historico SELECT id, 'separado', 'estornando', 'pediu cancelamento', 'beto' FROM mudou;

SELECT p.estado, p.versao, h.evento, h.por FROM processos p JOIN historico h ON h.processo = p.id;
```

O segundo não encontrou a linha no estado esperado e não fez nada. A tela dele deve dizer: *Ana enviou este pedido há 3 segundos*. O histórico sai de graça, na mesma transação, e responde à pergunta mais comum do suporte.

Chamadas externas, como cobrar ou enviar e-mail, ficam **fora** da transação, disparadas pela transição gravada. É a caixa de saída outra vez.

### O processo que mudou no caminho

Você acrescentou a etapa "conferência fiscal" entre pago e separado. Há 2 mil pedidos em andamento. Para cada estado antigo, decida:

- **Seguem na regra antiga**: grave em cada processo a versão da definição. Simples, e as duas convivem até o último terminar.
- **Migram**: escreva a tabela de estado antigo para novo. Quem já foi separado volta para a conferência? Isso é decisão de negócio, com consequência física: a caixa já está fechada.

Se o processo dura horas, espere terminar. Se dura meses, como um financiamento, a convivência é a vida normal do sistema, e merece teste.

### Motor pronto ou tabela própria?

Uma tabela, um histórico e um processo que dispara prazos resolvem a maioria dos casos. Um motor de fluxos ou de execução durável se paga quando há muitos processos diferentes, passos com repetição e compensação, e gente que precisa **ver** onde cada um parou. O preço é mais um sistema crítico e um modelo de programação com regras próprias.

O sinal de que a tabela passou do ponto: a equipe começou a escrever um motor.

### Pratique

Um processo de contratação tem os estados: triagem, entrevista, proposta, aceito e recusado. O RH pede "um botão para voltar ao estado anterior, porque às vezes clicamos errado". O que você pergunta, e o que constrói?

<details><summary>Resposta comentada</summary>

"Voltar" esconde pedidos diferentes. **Clicou errado**, há segundos: a transição já teve efeitos? Se a proposta foi enviada por e-mail, não há volta, há um segundo e-mail. A melhor saída é atrasar o efeito por um ou dois minutos, com "desfazer" na tela. **Mudou de ideia**: a pessoa recusou e a empresa quer tentar de novo. Isso é um evento de negócio, "reabriu", com motivo, autor e destino próprio, que talvez não seja o estado anterior. **Dado errado**: o candidato era outro. É uma correção, feita por poucos, registrada. Um botão genérico trata os três como iguais, apaga a história e cria transições que ninguém desenhou, como voltar de aceito para proposta depois de o contrato ter sido assinado. Construa o desfazer com prazo e o "reabrir", e veja no histórico, depois de um mês, se alguém ainda sente falta do resto.

</details>

### Cartões

**P:** Que três defeitos dá para achar só com a tabela de transições?
**R:** Estados em que ninguém chega, estados de onde não se sai e eventos sem resposta definida.

**P:** Como tratar a espera por alguém de fora?
**R:** Com prazo gravado no banco, que dispara um evento e confere se o estado ainda é o mesmo.

**P:** Como impedir que duas pessoas mudem o mesmo processo ao mesmo tempo?
**R:** Alterar só se o estado e a versão forem os esperados. Quem chega depois não altera nada e é avisado.

**P:** O que decidir ao mudar um processo que tem casos em andamento?
**R:** Se eles seguem na definição antiga, com a versão gravada em cada um, ou se migram, com uma tabela aprovada pelo negócio.

## Onde cortar, com números

"Estes dois módulos deveriam ser separados?" costuma ser decidido por gosto. Dá para fazer melhor: um corte tem **custo** e **ganho**, e boa parte dos dois pode ser medida antes.

### O que um corte cobra

Entre dois módulos no mesmo processo, conversar é de graça. Ao passar um corte entre eles, cada relação vira uma despesa:

- **Transações em comum**: quantas operações gravam nos dois lados. Cada uma vira uma saga, com compensação e conferência. É o item mais caro, de longe.
- **Mudanças em comum**: quantas entregas tocam os dois. Cada uma vira duas publicações combinadas.
- **Chamadas**: quantas por operação, e não por dia. Uma por pedido é barata; uma por **linha** do pedido é um defeito esperando.

O ganho aparece quando partes separadas podem ser cuidadas por times que não se esperam. Mais de um time no mesmo pedaço disputa a mesma fila de publicação.

### Testar todos os cortes

Com meia dúzia de módulos, o computador avalia todas as divisões possíveis:

```python
from itertools import combinations

modulos = ["catálogo", "pedidos", "estoque", "pagamento", "entrega", "fidelidade"]
#            (transações em comum, entregas em comum) por mês
relacao = {
    ("pedidos", "estoque"): (9, 14), ("pedidos", "pagamento"): (4, 6), ("pedidos", "entrega"): (0, 5),
    ("pedidos", "fidelidade"): (0, 2), ("catálogo", "estoque"): (0, 3), ("catálogo", "pedidos"): (0, 4),
    ("pagamento", "fidelidade"): (0, 1), ("entrega", "estoque"): (1, 2),
}
tamanho = {"catálogo": 3, "pedidos": 4, "estoque": 2, "pagamento": 3, "entrega": 4, "fidelidade": 2}   # pessoas

def divisoes(itens):
    if not itens:
        yield []
        return
    primeiro, *resto = itens
    for d in divisoes(resto):
        yield [[primeiro]] + d
        for i in range(len(d)):
            yield d[:i] + [[primeiro] + d[i]] + d[i + 1:]

def custo(divisao, transacao=10, entrega=1, espera=3, maximo=8):
    onde = {m: i for i, parte in enumerate(divisao) for m in parte}
    total = sum(t * transacao + e * entrega for (a, b), (t, e) in relacao.items() if onde[a] != onde[b])
    for parte in divisao:                                  # gente demais no mesmo pedaço se atrapalha
        excesso = max(0, sum(tamanho[m] for m in parte) - maximo)
        total += espera * excesso ** 2
    return total + 4 * len(divisao)                        # cada pedaço custa operação

todas = sorted(divisoes(modulos), key=custo)
print(len(todas), "divisões possíveis")
for d in todas[:3]:
    print(custo(d), d)
print("tudo junto:", custo([modulos]), "| tudo separado:", custo([[m] for m in modulos]))
```

Nem tudo junto, nem tudo separado: os dois extremos perdem por muito. Mas não leve o número a sério demais. Os pesos são **palpites**, e a utilidade está em discuti-los: quanto vale, para nós, uma transação que vira saga?

O teste que importa é a **sensibilidade**. Dobre e corte pela metade cada peso. Um par que continua junto em todas as variações é uma conclusão. Um que muda de lado a cada ajuste é um empate, e empate se decide pelo que é mais fácil de **desfazer**.

### Desfazer custa diferente

Separar depois o que nasceu junto, com porta e tabelas próprias, leva semanas. Juntar o que foi separado é mais fácil no código e mais difícil nas pessoas: há um time, um nome e um orçamento em volta. Por isso, na dúvida, **deixe junto com a porta fechada**.

### Juntar de volta

Os sinais de que um corte foi errado:

- Mais de metade das entregas toca os dois lados.
- Um não funciona, nem por um minuto, sem o outro.
- As mesmas pessoas cuidam dos dois.
- Existe um terceiro serviço cujo trabalho é manter os dois de acordo.

O caminho de volta, sem parar nada: traga o código para o mesmo repositório; rode os dois no mesmo processo, ainda conversando pela porta; troque a rede por chamada direta; junte os bancos por último, e só se houver transação a recuperar. Metade do ganho vem no segundo passo.

```mermaid
%% A volta também é feita em passos. Os bancos ficam por último e podem nunca ser juntados.
flowchart TD
  A[Dois serviços, dois bancos] --> B[Um repositório]
  B --> C[Um processo, conversando pela porta]
  C --> D[Chamada direta no lugar da rede]
  D --> E{{Há transação a recuperar?}}
  E -->|sim| F[Juntar os bancos]
  E -->|não| G([Parar aqui])
```

### O organograma vota

Um corte que atravessa um time gera um módulo mal cuidado; dois times no mesmo módulo geram uma fila. Se o melhor desenho não cabe nas equipes atuais, há duas opções honestas: mudar as equipes ou aceitar o segundo melhor. Desenhar o primeiro e torcer é a terceira, e a mais usada.

Confira também a **carga** de cada time. Quatro pessoas com nove serviços não são donas de nenhum.

### Pratique

A análise mostra que Pedidos e Estoque têm 9 transações em comum e deveriam ficar juntos. Só que o estoque é usado também pelas lojas físicas, com outro ritmo e outro time. O que você faz?

<details><summary>Resposta comentada</summary>

Olhe **quais** são as nove transações. É provável que quase todas sejam a mesma: ao fechar o pedido, baixar o estoque. Ela pode mudar de natureza: em vez de Pedidos gravar no estoque, ele **reserva**, e o Estoque decide. A regra "não vender o que não há" passa a morar em um lugar só, e a transação em comum desaparece, trocada por uma reserva com prazo. Refaça a conta com esse desenho: o corte que era caro ficou barato. É o uso mais importante da análise: ela não dá só uma resposta, mostra **qual relação** mudar para que outra resposta seja possível. Se, depois disso, ainda sobrarem transações de verdade, como a troca de um item por outro no mesmo pedido, pergunte se um atraso de segundos seria aceitável. Se não for, o estoque da loja virtual e o das lojas físicas talvez sejam dois conceitos com o mesmo nome.

</details>

### Cartões

**P:** Qual relação entre módulos torna um corte mais caro?
**R:** Transações que gravam nos dois lados. Cada uma vira uma saga, com compensação e conferência.

**P:** Para que serve variar os pesos na análise de um corte?
**R:** Para separar conclusão de empate. O que não muda com os pesos é sólido; o resto se decide pelo mais fácil de desfazer.

**P:** Na dúvida entre separar ou não dois módulos, o que fazer?
**R:** Deixar juntos com a porta fechada. Separar depois custa semanas; juntar esbarra em times e orçamentos.

**P:** Ao juntar dois serviços de volta, o que fica por último?
**R:** Os bancos, e só se houver uma transação a recuperar.

## Arquitetura com trinta equipes

Com três equipes, a arquitetura cabe em uma conversa. Com trinta, surge um comitê que aprova desenhos. Ele vira fila, as equipes aprendem a escrever o que passa, e as decisões de verdade acontecem fora dele. A pergunta deixa de ser "qual é o bom desenho?" e passa a ser *como boas decisões acontecem sem mim?*

### Poucas regras, com motivo e verificação

Uma regra só existe se estiver escrita com quatro partes: o que é proibido, o **motivo**, como se verifica e como se pede exceção. "Usem filas com cuidado" não é regra. Boas candidatas têm dano que **atravessa** equipes:

- Nenhum serviço lê o banco de outro.
- Toda chamada externa tem prazo.
- Dado pessoal não vai para o registro.
- Todo serviço tem dono, e o dono existe.

Preferências que só afetam a própria equipe não entram. Cada regra a mais dilui as outras. Se a lista passou de dez, corte.

### A exceção é parte da regra

Uma regra sem saída oficial é contornada em silêncio. Aceite exceções, com motivo, dono e **data**. Quem verifica é o computador:

```python
from datetime import date

violacoes = {                                  # encontradas hoje, pela verificação automática
    ("frete", "lê o banco de pedidos"), ("busca", "chamada sem prazo"),
    ("portal", "lê o banco de clientes"), ("cupom", "chamada sem prazo"),
}
excecoes = {
    ("frete", "lê o banco de pedidos"): date(2026, 9, 30),
    ("portal", "lê o banco de clientes"): date(2027, 3, 31),
    ("legado", "sem dono"): date(2027, 1, 31),
}

def situacao(violacoes, excecoes, hoje):
    return {
        "bloqueia": sorted(v for v in violacoes if v not in excecoes),
        "venceu": sorted(v for v in violacoes if v in excecoes and excecoes[v] < hoje),
        "aceita": sorted(v for v in violacoes if v in excecoes and excecoes[v] >= hoje),
        "já resolvida": sorted(e for e in excecoes if e not in violacoes),
    }

for nome, itens in situacao(violacoes, excecoes, date(2026, 12, 31)).items():
    print(f"{nome}: {itens}")
```

O último grupo é esquecido e importa: a exceção resolvida deve **sair** da lista, senão a violação pode voltar amparada por ela.

E o que fazer com a vencida? Parar a publicação de uma equipe às 18h por causa de uma data não ajuda ninguém. Avise com 30 dias, cobre em público e bloqueie apenas violações **novas**. Uma exceção renovada pela terceira vez traz um recado: a regra está errada, ou ninguém deu tempo para cumpri-la.

### A estrada pavimentada

O jeito certo precisa ser o jeito **mais fácil**. Um modelo de serviço que já nasce com prazos, registros, painel, publicação e segurança convence mais que qualquer documento. Regras de convivência:

- É opcional. Quem sai da estrada pode, e cuida do próprio caminho.
- É um produto, com usuários que reclamam e um time que atende.
- Mede-se pela **adoção**, e não pelo que oferece.
- Atualiza sozinha. Um modelo copiado uma vez vira trinta versões diferentes em um ano.

Se quase ninguém usa, a culpa é da estrada.

### Decidir perto, com conselho

Quem vai conviver com a decisão a toma, depois de **ouvir** duas partes: quem será afetado e quem entende do assunto. Ouvir é obrigatório; obedecer, não. O registro da decisão diz quem foi ouvido e o que discordaram.

```mermaid
%% Só o que afeta muitos e é difícil de desfazer sobe. O resto fica com a equipe.
flowchart TD
  D([Decisão]) --> A{{Afeta outras equipes?}}
  A -->|não| E[A equipe decide]
  A -->|sim| R{{É fácil desfazer?}}
  R -->|sim| O[A equipe decide, depois de ouvir os afetados]
  R -->|não| C[Discussão aberta, com responsável e prazo]
```

O fórum semanal de arquitetura continua útil, com outro papel: um lugar em que decisões são **contadas**, perguntas são feitas e padrões aparecem. Quando três equipes resolvem o mesmo problema de formas diferentes, está na hora de conversar, e não antes.

### Saber o que existe

Sem um catálogo confiável, toda conversa começa por "quem cuida disso?". O que mantém um catálogo vivo é ele ser **usado por máquinas**: o alerta vai para o dono registrado, a publicação exige o cadastro, a conta da nuvem é dividida por ele. Um catálogo mantido por boa vontade envelhece em um trimestre.

### Medir a saúde, e não a obediência

- Quantos dias entre uma decisão ser necessária e ser tomada?
- Quantas entregas dependeram de **outra** equipe?
- Quantos serviços sem dono ou com dono que já saiu?
- Quantas exceções vencidas, e há quanto tempo?
- Quantas decisões foram revistas depois de um ano? Zero não é bom sinal.

Cuidado com "percentual de aderência aos padrões": ele sobe quando as equipes aprendem a preencher o formulário.

### Pratique

Duas equipes adotaram bancos diferentes do padrão da empresa. Uma tem um caso real de busca por proximidade, com medidas. A outra "queria aprender". O diretor pede que você proíba qualquer banco fora do padrão. O que você faz?

<details><summary>Resposta comentada</summary>

A proibição total trata os dois casos como iguais e ensina todos a esconder. Mas o diretor aponta um custo verdadeiro: cada banco novo precisa de alguém que o conserte às 3 da manhã, faça cópias, aplique correções e o conheça quando os autores saírem. Escreva a regra em torno **desse** custo: fora do padrão, a equipe assume a operação completa, prova que consegue restaurar uma cópia, e registra o motivo com medida e a data de revisão. A primeira equipe provavelmente aceita, e talvez o banco dela vire padrão se uma terceira precisar do mesmo. A segunda, ao ler a lista, costuma voltar sozinha; ajude com um prazo decente. E dê saída à vontade de aprender, que é legítima: um projeto interno, sem cliente dependendo. Ao diretor, mostre em seis meses o número que ele quer controlar: quantos bancos existem, e quantos **sem** alguém capaz de restaurá-los.

</details>

### Cartões

**P:** Que partes uma regra de arquitetura precisa ter?
**R:** O que proíbe, o motivo, como se verifica e como se pede exceção.

**P:** O que toda exceção a uma regra deve ter?
**R:** Motivo, dono e data de fim. Quando a violação é resolvida, a exceção sai da lista.

**P:** O que faz as equipes adotarem um padrão sem obrigação?
**R:** Ele ser o caminho mais fácil: um modelo pronto, mantido como produto e atualizado sozinho.

**P:** O que mantém um catálogo de serviços atualizado?
**R:** Ser usado por máquinas, como alertas, publicação e divisão de custos.

## Caso resolvido: a divisão que voltou atrás

O caso da clínica tratou de um monólito que não devia virar microsserviços. Este é o oposto: já viraram. A empresa é fictícia; os problemas, não. A cada etapa, decida antes de ler.

### A situação

Uma empresa de entregas tem 40 desenvolvedores em seis equipes e 23 serviços, criados em três anos. Os sintomas:

- Uma funcionalidade média leva **34 dias**, e já levou 12.
- O preço cobrado difere do preço cotado em 1,8% dos envios. O financeiro ajusta à mão.
- Na Black Friday, uma lentidão no serviço de endereços parou a empresa por 50 minutos.

A direção técnica está dividida. Metade quer "terminar a migração", com mais serviços. Metade quer "voltar ao monólito".

### Etapa 1: medir a conversa

Uma analista cruzou três meses de histórico, chamadas e gravações. Do resultado, a parte mais reveladora:

```python
entregas = [                                   # serviços tocados por funcionalidade, uma amostra
    {"cotação", "tarifas", "descontos", "envios"}, {"cotação", "tarifas"}, {"tarifas", "descontos", "cotação"},
    {"rastreio"}, {"cotação", "descontos", "tarifas"}, {"rastreio", "avisos"}, {"envios", "etiquetas"},
    {"tarifas", "cotação", "descontos"}, {"envios", "etiquetas", "cotação"}, {"avisos"},
    {"envios", "etiquetas"}, {"rastreio"},
]

def juntos(a, b):
    """Das entregas que tocam o MENOS mexido dos dois, quantas tocam ambos?"""
    na, nb = (sum(x in e for e in entregas) for x in (a, b))
    return sum(a in e and b in e for e in entregas) / min(na, nb)

servicos = sorted(set().union(*entregas))
pares = sorted(((juntos(a, b), a, b) for i, a in enumerate(servicos) for b in servicos[i + 1:]), reverse=True)
for p, a, b in pares[:6]:
    print(f"{p:.0%}  {a} + {b}")
sozinhas = sum(len(e) == 1 for e in entregas)
print(f"{sozinhas} de {len(entregas)} entregas tocaram um serviço só")
```

Cotação, tarifas e descontos são **um** conceito, o preço, cortado em três. Envios e etiquetas também andam juntos. Já rastreio vive bem sozinho: tem outra carga, outro ritmo e quase nenhuma dependência.

As duas metades da direção tinham razão, sobre serviços **diferentes**.

### Etapa 2: o preço que muda no caminho

Por que 1,8% dos envios são cobrados com outro valor? A hipótese da equipe era arredondamento. A analista pegou cem casos e olhou as datas:

- Em 71, a tabela de tarifas havia mudado entre a cotação e a cobrança. O serviço de cobrança **recalculava** com a tabela do dia.
- Em 22, um desconto expirou nesse intervalo.
- Em 7, a tarifa foi corrigida com data retroativa.

Nenhum era arredondamento. Faltavam duas ideias desta trilha. A cotação é uma **promessa**: deve ser guardada com preço, regra e prazo, e a cobrança usa o que foi prometido. E a tarifa precisa de dois relógios, para que uma correção retroativa gere um ajuste explícito, e não uma surpresa.

Repare que esse defeito existiria no monólito. Juntar serviços não o corrigiria.

### Etapa 3: os 50 minutos

Endereços era chamado por 14 serviços, sempre de forma síncrona. Quando ficou lento, cada um prendeu suas conexões esperando, e a lentidão subiu até a tela.

A pergunta certa não foi "como deixar endereços mais rápido?". Foi: *quem precisa dele **agora**?* Só a cotação, para validar o que a pessoa digita. Os outros 13 queriam um endereço que já tinha sido validado e que deveria estar **gravado no envio**.

### As decisões

**ADR 1. Três serviços viram o módulo Preço.** Cotação, tarifas e descontos passam a um processo, com uma equipe. Alternativa: melhorar os contratos entre eles. Rejeitada porque quase toda entrega de um toca os outros. Consequência ruim: a equipe de descontos deixa de existir como tal, e isso foi conversado antes do anúncio.

**ADR 2. A cotação é guardada e vale por 48 horas.** A cobrança não recalcula. Consequência ruim: a empresa honra preços antigos por dois dias. O comercial estimou o custo em menos do que o financeiro gasta ajustando.

**ADR 3. O envio carrega o endereço validado.** Treze chamadas deixam de existir. Consequência ruim: corrigir um endereço exige um evento e uma regra: até quando dá para mudar?

**ADR 4. Rastreio continua separado**, e mais ninguém é dividido por um ano. *Rever se* uma equipe provar, com números, que espera por outra.

```mermaid
%% Depois: o preço é um só módulo, a cotação é uma promessa gravada, e o rastreio segue à parte.
flowchart TD
  C([Cliente]) --> P[Preço]
  P --> K[(Cotação: preço, regra, prazo)]
  K --> E[Envios e etiquetas]
  E --> B[Cobrança]
  E -.->|eventos| R[Rastreio]
  R --> A[Avisos]
```

### A ordem

A decisão 2 veio **primeiro**, em três semanas, embora fosse a menos arquitetural: cortava uma dor visível e não dependia das outras. Depois o endereço, porque a próxima Black Friday tinha data. A junção do preço, a mais polêmica, ficou por último, quando o grupo já tinha crédito.

A junção seguiu os passos da aula Onde cortar, com números: um repositório, um processo, chamada direta. Os três bancos continuam separados até hoje. Ninguém achou uma transação que justificasse juntá-los.

### Nove meses depois

- Funcionalidade média: de 34 para **15 dias**.
- Diferença entre cotado e cobrado: de 1,8% para 0,1%. O resto são mudanças de peso na balança, que são legítimas e agora aparecem com esse nome.
- Serviços: de 23 para 20. Reduzir nunca foi a meta, e foi melhor assim.
- O que não funcionou: envios e etiquetas foram juntados, e a impressão de etiquetas, que consome muito processador, passou a atrasar os envios. Voltou a ser um processo separado, com o **mesmo** código e o mesmo dono.

O último item ensina uma distinção útil: módulo, repositório, processo e equipe são **quatro** decisões. Os microsserviços as juntam em uma só, e quase nunca as quatro pedem a mesma resposta.

### O que levar

- Meça o que muda junto antes de discutir estilos.
- Um defeito de modelo não se corrige movendo caixas.
- Pergunte quem precisa da informação **agora**, e quem só precisa dela gravada.
- Comece pela correção mais visível, e não pela mais bonita.

### Pratique

Um membro da direção lê o resultado e conclui: "microsserviços foram um erro; vamos juntar os 20 restantes". Responda em até seis linhas.

<details><summary>Um exemplo e os critérios</summary>

"O erro não foi dividir, foi dividir o preço em três. O rastreio recebe cinquenta vezes mais acessos que o resto e atravessou a última Black Friday sozinho: junto, teria levado os envios com ele. Dos 20, os números mostram mais um par que muda junto em metade das entregas, e proponho olhar esse. Os outros quase não se tocam, e juntá-los custaria meses sem encurtar nenhuma entrega. O que acompanhar é o tempo de uma funcionalidade e quantas equipes ela envolve. Se piorarem, voltamos à conversa com os dados."

Critérios: concorda com o que há de certo; dá um exemplo **concreto** de separação que funcionou; oferece um próximo passo pequeno; troca o debate de estilo por um número que os dois aceitam. Se a sua resposta defendeu microsserviços em geral, você entrou na discussão errada.

</details>

### Cartões

**P:** Como descobrir que um conceito foi cortado em vários serviços?
**R:** Eles mudam juntos em quase toda entrega. Meça pelo histórico, antes de discutir estilos.

**P:** Por que a cobrança não deve recalcular o preço de uma cotação?
**R:** A cotação é uma promessa. Guarde preço, regra e prazo, e cobre o que foi prometido.

**P:** Muitos serviços chamam um mesmo serviço de forma síncrona. O que perguntar?
**R:** Quem precisa da informação agora. Os outros devem usar a que já foi gravada.

**P:** Que quatro decisões os microsserviços costumam juntar em uma?
**R:** Módulo, repositório, processo e equipe. Cada uma pode ter uma resposta diferente.
