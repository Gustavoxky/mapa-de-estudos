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
