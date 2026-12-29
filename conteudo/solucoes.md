# Arquitetura de soluções

## Do problema à proposta

O arquiteto de software pergunta "como construir bem?". O de soluções pergunta antes: *que combinação de construir, comprar e integrar resolve este problema, com este dinheiro, este time e este prazo?*

### Descoberta

O cliente chega com uma solução: "precisamos de um data lake". Volte ao problema:

1. O que acontece hoje, passo a passo? Peça para **ver** alguém trabalhando.
2. Quanto custa o problema por mês, em dinheiro ou horas?
3. Como saberemos, em número, que deu certo?
4. O que já foi tentado? Por que não funcionou?
5. Quem perde algo se isto der certo?
6. O que não pode mudar: sistemas, contratos, leis, datas?

A quinta pergunta prevê a maior parte dos fracassos, que não são técnicos.

### Requisitos com número

| Vago | Verificável |
|---|---|
| Alta disponibilidade | 99,9% ao mês em horário comercial |
| Recuperação rápida | Voltar em 4 horas, perdendo no máximo 15 minutos de dados |
| Seguro | Dados pessoais cifrados, acesso por papel, registro por 1 ano |

Os dois números da segunda linha têm nome: **RTO** é o tempo para voltar, **RPO** é a perda de dados aceitável. Cada zero a menos multiplica o custo.

### Construir, comprar ou adaptar

Compre o que não diferencia a empresa. Mas some o custo real de comprar: integração, dados presos, preço por usuário no terceiro ano, saída. Pergunte ao fornecedor **como se sai** antes de entrar.

### Avaliar opções

Defina os critérios e os pesos **antes** de ver as opções. Depois teste a sensibilidade:

| Critério | Peso | A: pronto | B: sob medida |
|---|---|---|---|
| Atende ao processo | 4 | 3 | 5 |
| Prazo | 3 | 5 | 2 |
| Custo em 3 anos | 3 | 3 | 3 |
| Operável pelo time | 2 | 4 | 2 |
| **Total** | | **44** | **39** |

Se um peso razoável inverte o resultado, a tabela não decidiu; ela mostrou sobre o que conversar. Aqui, peso 7 no primeiro critério já inverte: A faz 53, e B faz 54.

### A proposta em duas páginas

1. **Problema** e quanto custa.
2. **Recomendação** em uma frase.
3. **Desenho**, no nível de contêineres.
4. **Alternativas** e por que não.
5. **Custo**: implantação e mensal, com faixa e premissas.
6. **Riscos**, com a ação para cada um.
7. **Fases**: a primeira entrega valor em semanas e testa a **maior** incerteza.
8. **O que preciso de vocês**, com data.

Quem decide lê os itens 1, 2, 5 e 8.

### Pratique

Uma rede de 30 farmácias quer "um aplicativo com IA para o estoque". Escreva cinco perguntas e uma primeira fase de quatro semanas.

<details><summary>Resposta comentada</summary>

Perguntas: quanto se perde por mês com falta e com vencimento? Quem decide a compra hoje, e com que informação? O saldo do sistema bate com a prateleira? Os 30 usam o mesmo sistema? O que o comprador faria diferente com uma previsão boa? A terceira costuma matar o projeto original: sem saldo confiável, nenhuma previsão ajuda. Primeira fase: três lojas, contagem dos 200 itens mais importantes, medição do erro de saldo e uma **regra simples** de reposição, comparada com a compra atual. Se ela já reduzir faltas, você tem a linha de base que qualquer IA terá de superar. Se o saldo estiver errado, você achou o verdadeiro projeto.

</details>

### Cartões

**P:** Qual a diferença entre RTO e RPO?
**R:** RTO é o tempo para voltar a funcionar. RPO é quanto dado se aceita perder.

**P:** O que a primeira fase de uma proposta deve testar?
**R:** A maior incerteza, entregando algum valor em semanas.

**P:** Quando definir os pesos de uma comparação?
**R:** Antes de ver as opções, para não ajustar os critérios à preferida.

## Fundamentos de nuvem

Os provedores mudam os nomes; os conceitos são os mesmos.

### Equivalências

| Conceito | AWS | Azure | Google Cloud |
|---|---|---|---|
| Máquina virtual | EC2 | Virtual Machines | Compute Engine |
| Objetos | S3 | Blob Storage | Cloud Storage |
| Kubernetes | EKS | AKS | GKE |
| Contêiner sem servidor | Fargate | Container Apps | Cloud Run |
| Função | Lambda | Functions | Cloud Run functions |
| Relacional gerenciado | RDS, Aurora | Azure SQL, Database for PostgreSQL | Cloud SQL, AlloyDB |
| Armazém analítico | Redshift | Fabric, Synapse | BigQuery |
| Identidade | IAM | Entra ID e RBAC | Cloud IAM |

### Regiões e zonas

Uma **região** reúne várias **zonas**, com energia e rede separadas. Usar duas ou três zonas é o básico: protege contra a falha de um prédio com pouca latência extra. Usar duas **regiões** é outro nível: a replicação passa a ter atraso real, e a troca precisa ser ensaiada.

| Estratégia de desastre | Volta em | Custo |
|---|---|---|
| Restaurar cópias | Horas a dias | Baixo |
| Mínimo ligado, com dados replicados | Dezenas de minutos a horas | Médio |
| Versão reduzida funcionando | Minutos | Alto |
| Duas ativas | Quase imediato | Dobro ou mais, com complexidade |

```mermaid
%% Uma região com duas zonas: se um prédio cai, o outro assume, porque aplicação e banco existem nos dois.
flowchart TD
  U([Usuários]) --> L[Balanceador da região]
  L --> A1[Zona A: aplicação]
  L --> A2[Zona B: aplicação]
  A1 --> B1[(Zona A: banco principal)]
  A2 --> B1
  B1 -.->|réplica| B2[(Zona B: banco reserva)]
```

### Rede, o mínimo

```mermaid
%% Três camadas de rede: cada uma só aceita tráfego da anterior, e o banco não tem saída.
flowchart TD
  I([Internet]) --> L[Sub-rede pública: balanceador]
  L -->|só do grupo do balanceador| A[Sub-rede privada: aplicação]
  A -->|só do grupo da aplicação| B[(Sub-rede isolada: banco)]
```

- Só o balanceador recebe tráfego da internet.
- Regras de acesso citam **grupos**, não endereços: "o banco aceita só o grupo da aplicação".
- Saída também é controlada. Um invasor precisa dela para levar dados.
- Planeje faixas de endereço que não se repitam entre redes; juntar duas redes iguais depois é doloroso.

### Identidade é o novo perímetro

Pessoas entram por login único com segundo fator. Sistemas usam **papéis temporários**, sem chave fixa. Contas separadas para produção e desenvolvimento limitam o estrago de um erro. A conta principal não é usada no dia a dia.

### Responsabilidade dividida

O provedor cuida do prédio, do hardware e da camada que ele gerencia. **Dados, permissões e configuração são sempre seus.** Quase todo vazamento "da nuvem" é uma permissão aberta pelo cliente.

### Escolher onde rodar

Comece pelo mais gerenciado que atenda ao caso e desça só com motivo:

1. **Função**: eventos curtos e irregulares.
2. **Contêiner sem servidor**: APIs e serviços comuns. É o padrão mais seguro.
3. **Kubernetes**: muitos serviços, necessidade de controle e time de plataforma.
4. **Máquina virtual**: legado, licença, hardware especial.

### Os seis pilares de uma revisão

Um roteiro usado pelos grandes provedores, com pequenas variações. Uma pergunta forte para cada:

- **Operação**: como você sabe que algo quebrou antes do cliente?
- **Segurança**: se esta credencial vazar agora, o que ela alcança?
- **Confiabilidade**: quando foi a última restauração de cópia, de verdade?
- **Desempenho**: qual recurso acaba primeiro se o tráfego dobrar?
- **Custo**: qual o custo por cliente, e ele cai ou sobe?
- **Sustentabilidade**: o que fica ligado sem uso?

### Pratique

Aplique as seis perguntas a um sistema que você conhece. Para cada resposta ruim, estime dano e esforço, e escolha **três** ações.

<details><summary>Como avaliar</summary>

Se todas as respostas foram boas, você respondeu pelo projeto e não pelo que está em produção; confira a data da última restauração. As três ações devem combinar dano alto e esforço baixo. As que mais aparecem: testar a restauração, remover chaves fixas e criar um alerta a partir da experiência do usuário. "Migrar para Kubernetes" quase nunca pertence à lista.

</details>

### Cartões

**P:** O que é sempre responsabilidade do cliente na nuvem?
**R:** Dados, permissões e configuração.

**P:** Zonas e regiões protegem contra o quê?
**R:** Zonas, contra a falha de um centro de dados. Regiões, contra um desastre regional, com custo e complexidade muito maiores.

**P:** Qual o ponto de partida mais seguro para rodar uma API comum?
**R:** Contêiner sem servidor. Desça para mais controle só com motivo.

## Contêineres e Kubernetes

### O que é um contêiner

Não é uma máquina virtual. É um **processo comum** do Linux, com visão restrita do sistema (*namespaces*) e consumo limitado (*cgroups*). O kernel é compartilhado, por isso ele inicia em instantes e isola menos que uma máquina.

```dockerfile
FROM python:3.13-slim AS base
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --system app
USER app
CMD ["python", "-m", "servidor"]
```

Cada instrução cria uma camada, reaproveitada se nada antes dela mudou. Por isso as dependências vêm **antes** do código. Rode sem root, fixe versões e não copie segredos: apagá-los em outra camada não os remove da imagem.

### A ideia do Kubernetes

Você declara o **estado desejado**: "quero 3 cópias desta versão". Controladores comparam com a realidade e corrigem, para sempre. Entender esse ciclo explica quase tudo, inclusive por que o pod que você apagou voltou.

| Objeto | Papel |
|---|---|
| Pod | Um ou mais contêineres que vivem juntos. Descartável |
| Deployment | Mantém N cópias e troca versões aos poucos |
| Service | Endereço estável para um grupo de pods |
| Ingress ou Gateway | Entrada HTTP externa |
| ConfigMap e Secret | Configuração e segredos |
| StatefulSet | Pods com identidade e disco próprios |
| Job e CronJob | Tarefa única ou agendada |

```mermaid
%% O caminho de um pedido até os pods. O Deployment compara o desejado com o real e recria o que faltar.
flowchart TD
  U([Pedido externo]) --> I[Ingress ou Gateway]
  I --> S[Service: endereço estável]
  S --> P1[Pod 1]
  S --> P2[Pod 2]
  S --> P3[Pod 3]
  P1 <-.- D[Deployment: quero 3 cópias]
  P2 <-.- D
  P3 <-.- D
```

### Um exemplo com o que importa

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: {name: pedidos}
spec:
  replicas: 3
  selector: {matchLabels: {app: pedidos}}
  template:
    metadata: {labels: {app: pedidos}}
    spec:
      containers:
        - name: api
          image: registro.exemplo/pedidos:1.4.2
          ports: [{containerPort: 8080}]
          resources:
            requests: {cpu: 200m, memory: 256Mi}
            limits: {memory: 256Mi}
          readinessProbe:
            httpGet: {path: /pronto, port: 8080}
          livenessProbe:
            httpGet: {path: /vivo, port: 8080}
            periodSeconds: 20
```

- **requests** é a reserva usada para escolher a máquina. Sem ela, tudo se amontoa.
- **Limite de memória** excedido mata o processo. Limite de CPU só o deixa lento, muitas vezes de forma difícil de perceber.
- **Prontidão** tira do tráfego. **Vida** reinicia. Se a de vida testar o banco, uma lentidão nele reinicia **todos** os pods.

### Encerrar com elegância

Ao trocar de versão, o pod recebe `SIGTERM` e tem 30 segundos, por padrão. O processo deve parar de aceitar trabalho novo, terminar o atual e sair. Sem isso, cada deploy gera erros.

### Diagnóstico em quatro comandos

```bash
kubectl get pods
kubectl describe pod NOME          # leia os eventos no fim
kubectl logs NOME --previous       # registro do contêiner que morreu
kubectl get events --sort-by=.lastTimestamp
```

| Sintoma | Causa provável |
|---|---|
| `Pending` | Falta recurso ou regra impede a alocação |
| `ImagePullBackOff` | Nome da imagem ou permissão |
| `CrashLoopBackOff` | O processo sai: veja o registro anterior |
| `OOMKilled` | Passou do limite de memória |

### Você precisa disso?

Kubernetes compensa com muitos serviços e gente para cuidar dele. Com três serviços e nenhum especialista, um contêiner gerenciado entrega o mesmo com uma fração do trabalho.

### Pratique

Após um deploy, 5% das requisições falham por alguns segundos e depois tudo normaliza. A prontidão está configurada. O que falta?

<details><summary>Resposta comentada</summary>

O problema está na **saída** dos pods antigos. A remoção do pod da lista de destinos e o `SIGTERM` acontecem em paralelo; por instantes, chegam requisições a um processo que já fechou. Correção: ao receber o sinal, continue atendendo por alguns segundos, ou use um `preStop` com uma pausa curta, e só então feche, terminando o que está em andamento. Confirme que o processo recebe o sinal: se o contêiner inicia por um shell, ele pode não repassá-lo, e a aplicação é morta ao fim do prazo.

</details>

### Cartões

**P:** O que é um contêiner, no fundo?
**R:** Um processo do Linux com visão restrita e consumo limitado, que compartilha o kernel.

**P:** Diferença entre as verificações de prontidão e de vida?
**R:** A de prontidão tira o pod do tráfego. A de vida o reinicia.

**P:** Por que copiar as dependências antes do código no Dockerfile?
**R:** Para reaproveitar a camada delas quando só o código muda.

## Infraestrutura como código

Um ambiente criado por cliques não pode ser revisado, repetido nem explicado. Descreva-o em arquivos.

### Como funciona

Terraform e OpenTofu, sua versão aberta, comparam três coisas: o **código** (o que você quer), o **estado** (o que a ferramenta acha que existe) e a **realidade**. O plano é a diferença.

```hcl
variable "ambiente" { type = string }

resource "aws_s3_bucket" "notas" {
  bucket = "empresa-notas-${var.ambiente}"
}

resource "aws_s3_bucket_public_access_block" "notas" {
  bucket                  = aws_s3_bucket.notas.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

```bash
tofu init
tofu plan -out=plano     # leia tudo, sobretudo o que será destruído
tofu apply plano         # aplica exatamente o que foi revisado
```

A referência a `aws_s3_bucket.notas.id` já define a ordem de criação.

### Ler o plano

`+` cria, `~` altera, `-` destrói. O perigoso é `-/+`: **destrói e recria**. Em um banco de dados, isso é perda de dados. Proteja o que guarda estado com `prevent_destroy` e com a proteção do próprio provedor.

### O estado

- Fica em armazenamento **remoto**, com trava, cópias e acesso restrito. Nunca no git: costuma conter segredos.
- Divida por ambiente e por ritmo de mudança. Rede muda pouco; aplicação muda sempre. Um estado gigante deixa tudo lento e aumenta o estrago de um erro.
- Mudou um nome no código? Use um bloco `moved`, ou a ferramenta destrói e cria outro.

### Desvio

Alguém corrigiu algo na mão durante um incidente. O próximo plano vai desfazer a correção. Rode um plano agendado todo dia e trate diferenças: leve ao código ou reverta.

### Módulos

Um módulo bom expressa uma decisão da empresa: "banco padrão, com cópia, cifra e alerta". Um módulo que repassa quarenta variáveis só acrescenta uma camada. Copie duas vezes antes de criar o módulo.

### O caminho completo

```mermaid
%% Toda mudança passa pelo mesmo caminho, e só a CI tem permissão de aplicar.
flowchart TD
  A([Pedido de mudança]) --> B[Formatação e validação]
  B --> C{{Regras de política}}
  A <---|viola| C
  C -->|passa| D[Plano publicado no pedido]
  D --> E{{Revisão humana}}
  A <---|ajustar| E
  E -->|aprovado| F[CI aplica, com papel temporário]
```

Regras de política barram o óbvio: armazenamento público, banco sem cifra, recurso sem etiqueta de dono. Ninguém aplica do próprio computador em produção.

### Pratique

O plano mostra `-/+ aws_db_instance.principal`, porque alguém mudou o nome do banco no código. O que você faz?

<details><summary>Resposta comentada</summary>

**Não aplica.** Leia no plano qual atributo força a recriação, marcado com `forces replacement`. Se a mudança for só do nome do **recurso no código**, um bloco `moved` resolve sem tocar no banco. Se for do identificador real, veja se o provedor permite renomear no lugar; senão, planeje migração com réplica e janela, ou desista: um nome feio custa menos que um banco. Depois, acrescente `prevent_destroy`, proteção contra exclusão e uma regra na CI que exija aprovação extra quando o plano destruir algo com dados.

</details>

### Cartões

**P:** Que três coisas o Terraform compara?
**R:** O código, o estado registrado e a realidade.

**P:** O que significa -/+ em um plano?
**R:** Destruir e recriar o recurso. Em bancos, pode ser perda de dados.

**P:** Por que o arquivo de estado não vai para o git?
**R:** Pode conter segredos e precisa de trava para evitar alterações simultâneas.

## Custos de nuvem

Na nuvem, cada decisão técnica é também uma compra. Custo é uma característica da arquitetura, como latência.

### O ciclo

1. **Enxergar**: etiquetas obrigatórias de produto, ambiente e dono. Gasto sem dono não diminui.
2. **Otimizar**: desligar, reduzir, comprometer.
3. **Operar**: orçamento, alerta de anomalia e revisão mensal com quem **causa** o gasto.

### Custo unitário

A conta total subiu 30%. É ruim? Depende. Divida pelo que gera valor:

```
custo por pedido = custo do produto no mês / pedidos no mês

janeiro    R$ 40.000 / 200.000 = R$ 0,20
junho      R$ 52.000 / 400.000 = R$ 0,13
```

A conta cresceu, e o negócio ficou mais eficiente. É esse número que vai à diretoria.

### Onde o dinheiro se esconde

| Item | Por que surpreende |
|---|---|
| Transferência de dados | Saída para a internet e tráfego entre zonas são cobrados por GB |
| Registros e métricas | Cobrados por volume; um nível de detalhe esquecido custa mais que o serviço |
| Ambientes de teste | Rodam à noite e no fim de semana |
| Discos e cópias órfãos | Sobram quando a máquina é apagada |
| Porta de saída de rede (NAT) | Cobra por hora e por GB processado |
| Tokens de IA | Crescem com o tamanho do contexto, não só com o uso |

### A ordem certa

1. **Desligar** o que ninguém usa.
2. **Agendar**: ambiente de teste ligado 12 horas em 5 dias são 60 de 168 horas, uma economia de **64%** nas máquinas.
3. **Ajustar o tamanho** com base no uso real.
4. **Mudar a arquitetura**: guardar em cache, mover dados frios, processar em lote.
5. **Só então comprometer** com desconto por um ou três anos. Fazer antes trava o desperdício em contrato.

Máquinas interrompíveis custam uma fração do preço e podem sumir com pouco aviso. Servem para lotes e filas, desde que o trabalho seja retomável.

### Estimar antes de construir

Faça três cenários, com as premissas escritas: agora, 10 vezes mais, e o pior mês. Exemplo de um serviço que guarda 1 TB novo por mês, a um preço **hipotético** de US$ 0,023 por GB ao mês:

```
mês 1:   1.000 GB × 0,023 =  US$ 23
mês 12: 12.000 GB × 0,023 = US$ 276
soma do ano = 23 × (1 + 2 + … + 12) = 23 × 78 = US$ 1.794
```

Muita gente calcula 12 × 23 = 276 e erra por mais de seis vezes, porque esquece que o dado **acumula**. Consulte sempre o preço atual da sua região.

### Quando não economizar

Uma semana de duas pessoas custa mais que muitos anos de uma máquina pequena. Ordene por economia **anual** dividida pelo esforço, e pare quando a próxima ação não pagar o próprio salário.

### Pratique

A conta subiu de 30 para 45 mil em um mês, sem aumento de clientes. Como você investiga em uma hora?

<details><summary>Resposta comentada</summary>

Agrupe por **serviço** e compare dia a dia, não mês a mês: um degrau tem data, e a data aponta um deploy. Depois quebre o serviço culpado por **tipo de uso** e por etiqueta. Suspeitos usuais: registro detalhado ligado e esquecido, tráfego entre zonas após mover um serviço, um laço de repetição, um ambiente de teste de carga ativo, ou uma credencial vazada minerando criptomoedas em uma região que ninguém usa. Verifique este último primeiro, porque é incidente de segurança e não de custo. No fim, crie o alerta diário que teria avisado no segundo dia.

</details>

### Cartões

**P:** Por que olhar o custo unitário, e não só a conta total?
**R:** Mostra se o gasto cresce mais ou menos que o negócio.

**P:** Quando contratar descontos por compromisso?
**R:** Depois de desligar e ajustar o tamanho, para não travar o desperdício em contrato.

**P:** Que erro é comum ao estimar armazenamento em um ano?
**R:** Esquecer que o dado acumula e que se paga todo mês pelo total.

## Redes para arquitetos

Você não vai configurar roteadores. Vai decidir quem fala com quem, por onde, e o que acontece quando o caminho cai.

### Endereços: a decisão que não volta atrás

Uma faixa `/16` tem 65.536 endereços; uma `/24`, 256. Cada número a mais na barra divide por dois. O erro clássico é criar todas as redes com a mesma faixa padrão. Funciona até o dia em que duas precisam se conectar.

```python
import ipaddress

redes = {"matriz": "10.0.0.0/16", "producao": "10.20.0.0/16",
         "testes": "10.21.0.0/16", "adquirida": "10.0.128.0/17"}

def conflitos(redes):
    itens = [(n, ipaddress.ip_network(r)) for n, r in redes.items()]
    return [(a, b) for i, (a, x) in enumerate(itens) for b, y in itens[i + 1:] if x.overlaps(y)]

print(conflitos(redes))      # [('matriz', 'adquirida')]
```

Mantenha um plano único de endereços, com dono, e reserve faixas para o que ainda não existe. Se o conflito já aconteceu, traduza endereços na borda ou, melhor, exponha só os **serviços** necessários por uma conexão privada, sem juntar as redes.

### Ligar o escritório à nuvem

| Opção | Bom para | Cuidado |
|---|---|---|
| Internet com TLS | Aplicações web e APIs | Quase sempre basta |
| VPN entre redes | Sistemas internos, começo rápido | Banda por túnel e latência variável |
| Ligação dedicada | Volume alto, latência estável | Semanas ou meses para instalar; **não é cifrada** por padrão |
| Conexão privada a um serviço | Um sistema específico | Uma por serviço |

Na AWS, um túnel de VPN comum vai até 1,25 Gb/s, e desde o fim de 2025 há uma opção de até 5 Gb/s. A ligação dedicada pede cifra à parte, com MACsec ou VPN por cima. "Privado" quer dizer caminho separado, e não segredo.

Uma ligação dedicada única é um ponto único de falha. Use duas, em locais diferentes, ou deixe uma VPN de reserva **e teste a troca**.

### Várias redes: malha ou centro

Ligar cada par de redes exige `n × (n − 1) / 2` conexões: com 4 redes, 6; com 20, **190**. A partir de umas cinco, use um ponto central que roteie entre todas. Ele também é o lugar de aplicar regras, como "testes não fala com produção".

```mermaid
%% Com um ponto central, quatro redes pedem quatro ligações, e não as seis da malha. As regras ficam em um lugar só.
flowchart TD
  A[Produção] --- H{{Roteador central, com regras}}
  B[Testes] --- H
  H --- C[Escritório]
  H --- D[Dados]
```

### DNS: a parte que ninguém desenha

O mesmo nome pode responder um endereço interno para quem está dentro e um externo para quem está fora. Quando a rede híbrida "não funciona", comece por aqui: o nome resolve, de onde, para qual endereço?

Antes de uma troca de sistema, reduza a validade do registro com antecedência **maior que a validade antiga**. Se ela era de 24 horas, baixar para 1 minuto na hora da virada não ajuda ninguém.

### Quanto tempo leva mover os dados?

```
40 TB por 1 Gb/s, usando 80% do enlace:
40 × 10¹² × 8 ÷ (0,8 × 10⁹) = 400 mil segundos ≈ 4,6 dias

pelo enlace de 100 Mb/s: 46 dias
```

Essa conta decide se a migração usa a rede ou um dispositivo físico enviado pelo provedor. Lembre que o enlace também é usado pela empresa durante o dia.

### Confiança zero, sem slogan

Estar na rede interna não prova nada. Cada pedido é autenticado e autorizado pela identidade de quem pede, pelo estado do aparelho e pelo recurso. A rede continua segmentada, porque limita o estrago, mas deixa de ser a **prova**. O primeiro passo prático costuma ser trocar a VPN de acesso geral por acesso a aplicações específicas.

### Pratique

Uma aplicação na nuvem consulta um banco no escritório, a 25 ms de distância. Uma tela que levava 0,3 s passou a levar 5 s. O enlace está quase vazio. Explique e proponha.

<details><summary>Resposta comentada</summary>

É **latência**, não banda. Se a tela faz cerca de 190 consultas em sequência, são 190 × 25 ms ≈ 4,75 s só de viagem. Antes, a menos de 1 ms, ninguém notava. Mais banda não muda nada. Confirme contando as consultas por tela. Saídas: juntar consultas (o caso N+1); mover a aplicação e o banco **juntos**, pois são uma unidade; ou manter uma réplica de leitura na nuvem, se o atraso for aceitável. A regra para migrações: separe sistemas onde há pouca conversa, e não onde o organograma sugere.

</details>

### Cartões

**P:** Uma ligação dedicada à nuvem é cifrada?
**R:** Não por padrão. Ela é um caminho separado; a cifra precisa ser acrescentada.

**P:** Quantas conexões exige ligar 20 redes par a par?
**R:** 190. Por isso se usa um ponto central.

**P:** Aplicação e banco separados ficaram lentos, com enlace vazio. Qual a causa provável?
**R:** Latência multiplicada por muitas consultas em sequência.

## Identidade corporativa

Quando você vende para empresas, a primeira pergunta da área de TI é "tem login único?", e a segunda é "o que acontece quando alguém é demitido?".

### Quatro perguntas diferentes

| Pergunta | Nome | Peça usual |
|---|---|---|
| Quem é você? | Autenticação | OIDC ou SAML |
| Você ainda existe, e em que grupos? | Provisionamento | SCIM |
| O que pode fazer? | Autorização | Papéis e regras no seu sistema |
| O que fez? | Auditoria | Registro que ninguém altera |

Login único resolve só a primeira.

### Login único

O usuário tenta entrar; seu sistema o manda ao provedor de identidade da empresa dele; o provedor autentica, com segundo fator, e devolve uma declaração assinada. **SAML** faz isso com XML e ainda domina em empresas grandes; **OIDC** usa JSON e é a escolha para o que é novo. Quem vende para empresas acaba aceitando os dois. Use uma biblioteca madura: conferir assinatura de XML por conta própria é origem conhecida de falhas graves.

Confira sempre: assinatura, emissor, destinatário, validade e se a resposta corresponde a um pedido seu.

```mermaid
%% Login único: a senha nunca passa pelo seu sistema, só a declaração assinada.
sequenceDiagram
  participant U as Usuário
  participant S as Seu sistema
  participant I as Provedor da empresa
  U->>S: quero entrar
  S-->>U: vá ao seu provedor
  U->>I: senha e segundo fator
  I-->>U: declaração assinada
  U->>S: entrega a declaração
  Note over S: confere assinatura e validade
  S-->>U: sessão aberta
```

### A chave do usuário

Não use o **e-mail** para identificar a pessoa. Ele muda no casamento, é reaproveitado para outro funcionário e pode ser declarado por um provedor que não é dono do domínio. Use o par **emissor + identificador** que o provedor garante ser estável:

```python
usuarios = {}

def entrar(declaracao, empresas):
    empresa = empresas.get(declaracao["iss"])        # cada emissor pertence a UMA empresa
    if empresa is None:
        raise PermissionError("emissor desconhecido")
    chave = (declaracao["iss"], declaracao["sub"])
    u = usuarios.setdefault(chave, {"empresa": empresa, "ativo": True})
    if not u["ativo"]:
        raise PermissionError("conta desativada")
    u["email"] = declaracao["email"]                 # só para exibir e avisar
    return u

empresas = {"https://id.alfa.example": "alfa", "https://id.beta.example": "beta"}
a = entrar({"iss": "https://id.alfa.example", "sub": "17", "email": "ana@alfa.example"}, empresas)
b = entrar({"iss": "https://id.beta.example", "sub": "17", "email": "ana@alfa.example"}, empresas)
assert a is not b and b["empresa"] == "beta"         # mesmo e-mail, outra pessoa
```

```python saida
for chave, u in usuarios.items():
    print(chave, "->", u)
try:
    entrar({"iss": "https://falso.example", "sub": "17", "email": "ana@alfa.example"}, empresas)
except PermissionError as e:
    print("emissor falso ->", e)
```

A empresa vem do **emissor**, nunca do domínio do e-mail.

### Entrada, mudança e saída

O ciclo de vida é onde os sistemas falham:

- **Entrada**: conta e grupos criados antes do primeiro dia.
- **Mudança**: quem troca de área ganha os acessos novos e, quase sempre, **mantém os antigos**. Em dez anos, essa pessoa pode tudo.
- **Saída**: o acesso termina em minutos.

Só com login único, um demitido não entra de novo, mas a **sessão aberta** continua valendo. Tokens de API criados por ele também. O **SCIM** resolve o aviso: o provedor chama sua API para criar, alterar e desativar. Dois detalhes que derrubam implementações:

1. A saída costuma chegar como alteração para `active: false`, e não como exclusão. Trate as duas.
2. Os provedores sincronizam em **ciclos**, que podem levar dezenas de minutos. Se o contrato promete corte imediato, combine outro caminho para emergências.

Ao desativar, encerre sessões, revogue tokens e **transfira** o que era da pessoa: relatórios agendados, integrações, aprovações pendentes.

### Autorização

- **Por papéis**: simples de explicar e auditar. Comece aqui.
- **Por atributos**: "gestores da filial do pedido". Para quando os papéis se multiplicam.
- **Por relação**: "quem pode ver a pasta pode ver o documento". Para compartilhamento.

Mapeie **grupos da empresa** para papéis seus, em uma tela que o cliente administre. Papéis fixos com nomes do seu produto obrigam a abrir chamado a cada mudança.

### Sistemas também têm identidade

Costuma haver mais contas de serviço que pessoas. Cada uma precisa de dono humano, permissão mínima, credencial curta e uma data para rever. Quando o dono sai, a conta passa a outro ou é desligada.

### Quebra-vidro

Se o provedor de identidade cair, quem entra para consertar? Tenha uma ou duas contas de emergência **fora** dele, com chaves físicas em cofre, alerta a cada uso e teste semestral.

### Pratique

Um cliente grande exige: login único, saída em até 15 minutos e relatório de quem teve acesso a quê no último ano. Você tem login com senha e três papéis fixos. Monte as fases.

<details><summary>Resposta comentada</summary>

**Fase 1**, que destrava o contrato: OIDC e SAML por biblioteca, chave por emissor e identificador, senha desligada para esse cliente, exceto na conta de emergência. **Fase 2**: SCIM com desativação que encerra sessões e tokens. Os 15 minutos não dependem só de você: confirme de quanto em quanto tempo o provedor dele sincroniza. Se for mais, ofereça uma chamada direta que o RH dispare, e sessões curtas que consultem a situação. **Fase 3**: registro imutável de concessões e retiradas, **começando já**, porque o relatório de um ano só existirá daqui a um ano. Diga isso ao cliente antes da assinatura. A ordem das fases segue o contrato, mas o registro começa no primeiro dia.

</details>

### Cartões

**P:** Que chave identifica um usuário vindo de login único?
**R:** O par emissor e identificador. O e-mail muda e pode ser reaproveitado.

**P:** Por que login único não basta quando alguém é demitido?
**R:** Sessões abertas e tokens continuam valendo. É preciso desativar a conta e revogá-los.

**P:** Como a saída de um usuário costuma chegar por SCIM?
**R:** Como alteração para active: false, e não como exclusão.

## Integrar com legado

O legado é o sistema que paga as contas. Ele tem regras que ninguém lembra, e quase todo projeto novo depende dele.

### Primeiro, respeite

Antes de propor a troca, descubra o que ele faz. O código é a única documentação correta. Procure rotinas noturnas, planilhas que alguém exporta toda sexta e campos usados para outra finalidade: `OBS2` contendo a transportadora é a regra, não a exceção.

### Formas de integrar, da melhor à pior

| Forma | Quando | Preço |
|---|---|---|
| API que já existe | Sempre que houver | Limites de uso e versões antigas |
| Eventos do próprio sistema | Se ele publicar | Raro em legado |
| Leitura do log do banco (CDC) | Sem tocar na aplicação | Você recebe **tabelas**, não significado |
| Troca de arquivos | Parceiros, bancos, governo | Atraso; arquivos pela metade |
| Ler o banco direto | Consultas simples, em réplica | Quebra quando o esquema muda |
| **Escrever** no banco direto | Evite | Pula as regras da aplicação |
| Robô na tela | Último recurso | Quebra com qualquer mudança visual |

### Proteja o modelo novo

Coloque uma camada de tradução na borda. Só ela sabe que `SIT = 'X'` significa cancelado. O resto do sistema novo fala a língua do negócio. Quando o legado sair, troca-se essa camada, e nada mais.

```mermaid
%% A camada de tradução é a única que conhece os códigos do legado.
flowchart TD
  N[Sistema novo] -->|pedido cancelado| T{{Camada de tradução}}
  T -->|SIT igual a X| L[(Legado)]
```

### Arquivos, sem sofrimento

Arquivos ainda movem boa parte do dinheiro do mundo. Regras simples evitam quase todos os incidentes:

- Grave com nome temporário e **renomeie** no fim. Quem lê nunca vê metade.
- Inclua um rodapé com quantidade de linhas e soma dos valores. Confira antes de processar.
- Processar o mesmo arquivo duas vezes não pode duplicar nada: guarde um resumo do conteúdo.
- Uma linha ruim vai para uma lista de pendências, com dono. Não derruba as outras 9.999.
- Alerte quando o arquivo **não chega**. A ausência é a falha mais silenciosa.

### Duas fontes da verdade

O maior risco da convivência é um dado que se altera nos dois lados. Defina, **campo a campo**, quem manda:

```
cliente.nome       → sistema novo
cliente.limite     → legado, até a fase 3
cliente.telefone   → sistema novo; o legado recebe cópia, só de leitura
```

Sincronização nos dois sentidos para o mesmo campo cria laços e conflitos que ninguém sabe resolver. Se for inevitável, marque a origem de cada mudança para não devolvê-la a quem a enviou.

### Trocar aos poucos

A **figueira estranguladora** cresce em volta da árvore antiga até substituí-la:

1. Ponha uma fachada na frente do legado, sem mudar nada.
2. Escolha uma fatia com valor e poucas dependências.
3. Construa a fatia nova e desvie só ela.
4. Rode as duas em **paralelo**, comparando os resultados.
5. Desligue a antiga e **apague**. Depois, a próxima.

O passo 5 é o mais pulado. Sem ele, você terminou com dois legados.

```mermaid
%% A figueira estranguladora no meio do caminho: a fachada já desvia uma fatia, e o resto segue no legado.
flowchart TD
  U([Usuários]) --> F[Fachada]
  F -->|consultas de pedido: já migrado| N[Sistema novo]
  F -->|todo o resto| L[Legado]
  N -.->|próxima fatia| P[Cadastro de clientes]
```

### A cópia com o sistema em uso

Copiar uma tabela enquanto ela muda tem uma armadilha: você lê a linha, alguém a altera, a alteração chega primeiro pelo log, e a sua cópia velha a sobrescreve. A defesa é comparar **versões** ao gravar e guardar também as exclusões. O **laboratório 12** faz você construir isso, com quedas no meio.

### Pratique

O sistema novo de pedidos precisa reservar estoque no legado, que só tem uma tela e um banco. A equipe propõe um `UPDATE` direto na tabela de saldo. O que você responde?

<details><summary>Resposta comentada</summary>

Pergunte o que a **tela** faz além de mudar o saldo: grava histórico, recalcula o disponível, avisa compras? O `UPDATE` pula tudo, e a divergência só aparecerá no inventário. Investigue antes: há rotina interna do banco que a tela chama? Se houver, chame a mesma. Há importação de arquivo de pedidos? Em muitos sistemas há, e ela passa pelas regras. Se nada existir, peça ao fornecedor uma interface, com o custo no projeto. Enquanto isso, faça uma tabela de **pedidos de reserva**, que uma rotina do legado processa pelas regras dele, devolvendo o resultado. É assíncrono, então a tela nova mostra "reservando". A escrita direta só como decisão registrada, com reconciliação diária e data para acabar.

</details>

### Cartões

**P:** Por que evitar escrever direto no banco de um legado?
**R:** A escrita pula as regras da aplicação, como histórico e recálculos, e a divergência aparece tarde.

**P:** Como definir a fonte da verdade durante a convivência?
**R:** Campo a campo, com um único dono para cada um.

**P:** Qual o passo mais esquecido ao substituir um legado aos poucos?
**R:** Desligar e apagar a parte antiga.

## Migrar para a nuvem

"Ir para a nuvem" não é objetivo. Reduzir o tempo de criar um ambiente, sair de um prédio com contrato vencendo ou parar de comprar servidores são objetivos. O motivo define quase todas as decisões seguintes.

### Sete destinos para cada sistema

A lista conhecida como **7 Rs**:

| Destino | O que é | Quando |
|---|---|---|
| Aposentar | Desligar | Ninguém usa |
| Manter | Deixar onde está, por ora | Dependência, contrato, risco |
| Mover como está | Mesma aplicação, outra infraestrutura | Prazo curto |
| Realocar | Mover a plataforma inteira de virtualização | Muitas máquinas, pressa |
| Trocar por pronto | Adotar um produto | Função genérica |
| Ajustar | Pequenas mudanças, como banco gerenciado | Ganho claro e barato |
| Redesenhar | Refazer para a nuvem | Sistema que diferencia a empresa |

Redesenhar durante uma migração grande é desaconselhado: mistura dois riscos. Mova, estabilize e depois redesenhe o que merecer.

Comece por **aposentar**. Todo inventário revela sistemas que ninguém abre. Desligue o acesso por um mês antes de apagar; alguém pode aparecer no fechamento anual.

### Descobrir

Para cada sistema: dono, uso real, dados, integrações, exigências legais, janela de parada aceitável, custo atual. As **dependências** são o mais importante e o mais mal documentado. Meça o tráfego por algumas semanas, incluindo um fechamento de mês.

Agrupe o que conversa muito: aplicação e banco vão juntos. O grupo, e não o sistema, é a unidade de migração.

### Preparar o terreno

Antes da primeira aplicação, a base: contas separadas, identidade, rede, registros centralizados, regras automáticas, etiquetas de custo, cópias. Leva semanas. Pular essa etapa resulta em cinquenta sistemas a corrigir depois.

### Ondas

1. **Piloto**: um sistema real, de baixo risco, com todas as etapas. Serve para corrigir o **método**.
2. **Ondas pequenas**, com um intervalo para aprender.
3. **Os difíceis no meio**, quando a equipe já tem prática e ainda há fôlego. Deixá-los para o fim cria a cauda que nunca termina.

### O roteiro do dia

Escreva cada passo com responsável, duração e **forma de voltar**:

```
18:00  congelar escritas             5 min    volta: descongelar
18:05  sincronizar o que falta      10 min    volta: nada a fazer
18:15  comparar contagens e somas   15 min    diferença > 0 → decisão às 18:30
18:30  apontar o tráfego             5 min    volta: apontar de novo
18:35  testar 12 fluxos com donos   40 min
19:15  LIMITE para voltar sem perda
19:15  liberar escritas no novo
```

A linha do limite é a mais importante. Depois que clientes gravam no sistema novo, voltar significa **perder ou recopiar** dados. Decida antes quem decide e com que critério. Ensaie o roteiro inteiro ao menos uma vez, com cronômetro.

### O custo que ninguém orça

- **Rodar em dobro** durante a migração, por meses.
- Licenças com regras diferentes na nuvem.
- Transferência de saída.
- Pessoas aprendendo e operando dois mundos.
- Mover como está, sem ajustar o tamanho: servidores comprados para o pico de cinco anos continuam superdimensionados, agora pagos por hora.

Migrar sem mudar nada frequentemente sai **mais caro** no primeiro ano. Diga isso na proposta.

### Terminar

Um sistema só está migrado quando o antigo foi desligado, o contrato cancelado, os dados arquivados pelo prazo legal e a equipe responde por ele no plantão. Acompanhe **quantos foram desligados**, não quantos foram copiados.

### Pratique

São 120 sistemas, e o contrato do prédio vence em 14 meses. A diretoria quer "modernizar tudo". O que propõe?

<details><summary>Resposta comentada</summary>

O prazo é o fato mais duro; ele define o resto. Reserve dois meses para a base e o piloto e dois de folga no fim: sobram **10 meses**. Estime pela triagem: talvez 25 a aposentar, 15 a trocar por produto, 70 a mover com pequenos ajustes e 10 a tratar à parte. São cerca de 7 por mês nas ondas, o que exige equipes em paralelo e um método repetível. "Modernizar tudo" fica para depois da saída, com uma lista curta de sistemas que dão vantagem à empresa. Negocie já uma **extensão** do contrato do prédio, mesmo cara: ela é o seguro contra a cauda. E pergunte o que "modernizar" resolveria; pode ser um problema que mover já resolve, ou que nenhuma migração resolverá.

</details>

### Cartões

**P:** Quais são os sete destinos de um sistema em uma migração?
**R:** Aposentar, manter, mover como está, realocar, trocar por pronto, ajustar e redesenhar.

**P:** Por que o roteiro precisa de um limite para voltar atrás?
**R:** Depois que o sistema novo recebe escritas, voltar implica perder ou recopiar dados.

**P:** O que provar em um piloto de migração?
**R:** O método inteiro, com um sistema real de baixo risco.

## Continuidade: quando tudo dá errado

Toda empresa tem cópias de segurança. Poucas têm **restaurações**.

### Fazer a conta da disponibilidade

Se um pedido depende de cinco serviços em sequência, cada um com 99,9%:

```
0,999⁵ = 99,5%   → 3,6 horas fora por mês, e não 43 minutos
```

Dependências obrigatórias **multiplicam** a indisponibilidade. Tornar uma delas opcional, com resposta alternativa, melhora mais que contratar um nível superior.

Com duas cópias independentes de 99%, a chance de as duas falharem juntas seria de 0,01%. A palavra que decide é **independentes**: mesma versão, mesma configuração, mesmo certificado e mesma equipe falham juntas.

### Dois números por processo de negócio

Pergunte à área, e não à TI: *parado por quanto tempo, antes de doer? Quanto de dado pode ser refeito à mão?* Depois mostre o preço:

| Processo | Voltar em | Perder até | Solução |
|---|---|---|---|
| Venda no balcão | 15 min | 0 | Modo local, que sincroniza depois |
| Site | 1 h | 5 min | Duas zonas, réplica |
| Folha | 2 dias, exceto dia 28 | 1 dia | Cópia diária |
| Relatórios | 1 semana | Refazível | Recriar a partir da origem |

Quem ouve o preço costuma mudar a resposta. A primeira linha também mostra que a melhor solução pode não ser de infraestrutura.

### Cópias que sobrevivem

Réplica **não é** cópia de segurança: ela repete o `DELETE` errado em milissegundos. Um ataque de sequestro de dados procura as cópias **primeiro**. Então:

- Três cópias, em dois tipos de armazenamento, uma fora do alcance.
- Uma **imutável**, que nem o administrador apaga antes do prazo, em conta separada, com outras credenciais.
- Restauração a um **ponto no tempo**, para voltar a um minuto antes do erro.
- Cópia também das configurações, chaves e do código da infraestrutura. Dados cifrados sem a chave são lixo.

### Restaurar é o produto

Todo mês, restaure um sistema sorteado em ambiente isolado, automaticamente, e verifique: abre? As somas batem? Quanto demorou? Compare com o prometido. 8 TB a 200 MB/s levam **11 horas**; se a promessa é de 4, a cópia não serve, por melhor que seja.

### A ordem de voltar

Desenhe quem depende de quem. Identidade, DNS e rede vêm antes de tudo. Procure **ciclos**: o cofre de senhas precisa do login, que precisa de um certificado guardado no cofre. Quem descobre isso em um desastre fica preso. Guarde um roteiro mínimo fora dos sistemas, inclusive impresso, com telefones.

```mermaid
%% Um ciclo que só aparece no desastre: o cofre precisa do login, que precisa de um certificado guardado no cofre.
flowchart TD
  A[Sistema de pedidos] -->|precisa de| L[Login]
  L -->|precisa do certificado| C[Cofre de senhas]
  L <---|precisa entrar pelo| C
  L -->|precisa de| D[DNS e rede]
```

### Ensaiar

- **Mesa**, a cada trimestre: duas horas, um cenário, e perguntas. "O provedor de identidade caiu. Quem avisa os clientes, por qual canal?"
- **Parcial**: derrubar uma zona em horário combinado.
- **Completo**, anual: operar um dia no ambiente reserva **e voltar**. A volta costuma ser a parte mais difícil.

### Pratique

A empresa sofreu sequestro de dados na sexta à noite. As cópias diárias dos últimos 30 dias existem e estão intactas. Por que restaurar a de quinta-feira pode ser um erro?

<details><summary>Resposta comentada</summary>

O invasor costuma estar dentro **semanas** antes de agir. A cópia de quinta traz os acessos dele de volta, e tudo se repete. Primeiro: isolar, preservar evidências e descobrir quando e por onde entrou. Depois: reconstruir os sistemas a partir de **código e imagens limpas**, e restaurar apenas os **dados**, verificados. Trocar todas as credenciais antes de religar. Em paralelo, tratar das obrigações legais: se houver dados pessoais afetados, avaliar com o jurídico a comunicação à ANPD e aos titulares, que tem prazo curto. O que separa as empresas nesse dia é ter infraestrutura como código, porque sem ela não há "a partir de limpo".

</details>

### Cartões

**P:** Cinco dependências obrigatórias de 99,9% dão que disponibilidade?
**R:** Cerca de 99,5%, ou 3,6 horas fora por mês.

**P:** Por que réplica não substitui cópia de segurança?
**R:** Ela repete exclusões e corrupções quase na hora.

**P:** Que propriedade protege cópias contra sequestro de dados?
**R:** Imutabilidade por um prazo, em conta separada, com outras credenciais.

## Proposta resolvida: portal de pedidos

Um exemplo inteiro, com empresa e números **fictícios**. Leia o pedido, escreva a sua proposta em duas páginas e só então compare.

### O pedido

Uma distribuidora de alimentos, com 12 filiais e 9 mil clientes, "precisa de um aplicativo com IA". Recebe 1.800 pedidos por dia por telefone e mensagem, digitados em um sistema de gestão de 2009.

### O que a descoberta mostrou

Dois dias sentado ao lado de quem digita:

- Cada pedido leva 6 minutos. São 180 horas por dia, ou **30 pessoas**.
- 3% têm erro, a um custo médio de R$ 90 entre troca e frete: 54 por dia.
- 70% dos pedidos **repetem** o anterior com pequenas mudanças.
- O sistema aceita importação de pedidos por arquivo, recurso que ninguém usa.
- Os vendedores temem perder a comissão se o cliente pedir sozinho.

As duas últimas mudam o projeto mais que qualquer tecnologia.

```
digitação   30 × R$ 5.500                = R$ 165 mil/mês
erros       54 × R$ 90 × 22 dias         = R$ 107 mil/mês
problema                                 ≈ R$ 272 mil/mês
```

### A proposta

**1. Problema.** Digitar e corrigir pedidos custa cerca de R$ 272 mil por mês, e o crescimento exige contratar na mesma proporção.

**2. Recomendação.** Um portal simples em que o cliente repete e ajusta o último pedido, ligado ao sistema atual pela importação que já existe. Sem IA na primeira fase e sem trocar o sistema de gestão.

**3. Desenho.**

```mermaid
%% O portal fica ao lado do sistema de gestão e conversa com ele por arquivos, pela importação que já existe.
flowchart TD
  C([Cliente no celular]) --> P[Portal]
  P --> L[Login por código]
  P --> B[(Banco do portal)]
  B -->|pedidos aprovados| I[Integrador, com conciliação diária]
  B <---|preços, saldo e situação, a cada 10 min| I
  I <-->|arquivos| G[Sistema de gestão]
```

**4. Alternativas.**

| Opção | Por que não agora |
|---|---|
| Trocar o sistema de gestão | De 18 a 30 meses e risco na operação inteira |
| Portal pronto do fornecedor | Não trata preço por cliente; reavaliar na fase 2 |
| IA que lê mensagens | Digita mais rápido, mas mantém o erro na origem. Boa fase 2 para quem não aderir |

**5. Custo.** Implantação de R$ 900 mil a R$ 1,3 milhão. Mensal de R$ 45 mil, incluindo operação e suporte.

**6. Retorno.** Se 60% dos pedidos migrarem em 12 meses:

```python
def meses_para_pagar(adesao, investimento=1100, mensal=45, rampa=12):
    # em milhares de reais; no portal, supomos 80% menos erros
    economia = adesao * (165 + 107 * 0.8)
    saldo, mes = -investimento, 0
    while saldo < 0:
        mes += 1
        saldo += economia * min(mes / rampa, 1) - mensal
        if mes > 120:
            return None
    return mes

for adesao in (0.15, 0.35, 0.60, 0.75):
    print(adesao, meses_para_pagar(adesao))
```

O resultado é de **19 meses** com 60% de adesão, **38** com 35%, e **nunca** com 15%. O dinheiro não está em risco pela tecnologia, e sim pela **adesão**.

**7. Riscos.**

| Risco | Ação |
|---|---|
| Vendedores sabotam | Comissão mantida nos pedidos do portal, decidida **antes** do piloto |
| Saldo desatualizado | Mostrar "sujeito a confirmação"; medir a divergência no piloto |
| Importação falha em silêncio | Conciliação diária e alerta de arquivo ausente |
| Cliente não adere | Piloto mede isso primeiro |

**8. Fases.**

- **Fase 0, 3 semanas, R$ 60 mil**: uma filial, 40 clientes, telas simples e uma pessoa importando o arquivo **à mão**. Pergunta: eles pedem sozinhos? Continuar se 40% dos pedidos deles vierem pelo portal.
- **Fase 1, 4 meses**: integração automática e três filiais.
- **Fase 2**: demais filiais, e leitura de mensagens para quem ficou.

**9. O que preciso de vocês.** Decisão sobre a comissão até o dia 10. Um responsável com 50% do tempo. Acesso à base de testes do sistema de gestão.

### Por que funciona

- O cliente pediu IA e recebeu um **não justificado**, com lugar para ela depois.
- A fase 0 testa a maior incerteza por 5% do valor, com trabalho manual no lugar da integração.
- O retorno mostra o cenário ruim. Uma proposta só com o bom perde a confiança na primeira pergunta.
- Há um critério para **parar**.

A economia só aparece se as 30 pessoas forem realocadas ou se o crescimento for absorvido sem contratar. Escreva qual dos dois, porque economia que ninguém realiza não paga projeto.

### Pratique

A diretora financeira diz: "gostei, mas quero preço fixo de R$ 1 milhão pelo projeto inteiro". O que responde?

<details><summary>Resposta comentada</summary>

Ela quer **previsibilidade**, e isso é legítimo. Preço fixo sobre escopo incerto leva a um de dois finais: margem embutida para cobrir o risco, ou briga por cada mudança. Ofereça fixo onde a incerteza é pequena: a fase 0, já, por R$ 60 mil. Ao final dela, um preço fixo para a fase 1, com escopo conhecido. Para o conjunto, um **teto**, com lista do que sai primeiro se ele se aproximar. Mostre o que ela ganha: se a adesão fracassar, gasta 60 mil, e não 1 milhão. Se ainda assim exigir o fixo total, dê o preço do topo da faixa e diga por quê.

</details>

### Cartões

**P:** O que a primeira fase de uma proposta pode fazer no lugar da integração?
**R:** Trabalho manual, para testar a adesão antes de gastar com a automação.

**P:** Por que mostrar o cenário ruim no retorno?
**R:** Revela a premissa que decide o projeto e sustenta a confiança de quem aprova.

**P:** Como responder a um pedido de preço fixo com escopo incerto?
**R:** Preço fixo na fase curta e conhecida, teto para o conjunto e novo preço ao fim de cada fase.
