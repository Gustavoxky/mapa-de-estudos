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

## Várias regiões ativas

Daqui até o fim da trilha, o nível é **avançado**. As aulas anteriores dizem que duas regiões custam caro. Estas começam no dia em que alguém tem um bom motivo para pagar.

"Queremos ser ativos em duas regiões" costuma esconder três pedidos diferentes: sobreviver à perda de uma região, responder rápido a quem está longe ou manter dados em um território. Cada um pede um desenho, e só o segundo exige aceitar trabalho em todas ao mesmo tempo.

### Quatro desenhos

| Desenho | Volta em | Perde | Preço |
|---|---|---|---|
| Cópia dos dados em outra região | Horas ou dias | Desde a última cópia | Baixo |
| Reserva reduzida, com réplica do banco | Dezenas de minutos | Segundos | Médio |
| Uma ativa e outra pronta, do mesmo tamanho | Minutos | Segundos | Quase o dobro |
| Todas ativas | Quase nada, se o desvio funcionar | Depende de onde se escreve | O dobro, mais a complexidade |

A última linha não é a evolução natural das outras. Muita empresa vai melhor com uma região ativa bem ensaiada do que com duas ativas que ninguém entende.

### A física não negocia

A luz na fibra leva cerca de 5 ms por mil quilômetros, só de ida. Se a gravação precisa ser confirmada em mais de uma região, alguém espera a viagem. Com tempos de ida e volta aproximados:

```python
ida_e_volta = {("sao paulo", "virginia"): 115, ("sao paulo", "frankfurt"): 200, ("virginia", "frankfurt"): 90}
regioes = ["sao paulo", "virginia", "frankfurt"]

def rtt(a, b):
    return 0 if a == b else ida_e_volta.get((a, b)) or ida_e_volta[(b, a)]

def gravar(cliente, lider):
    """O líder confirma quando a maioria tem o dado: ele e a mais próxima das outras duas."""
    maioria = min(rtt(lider, r) for r in regioes if r != lider)
    return rtt(cliente, lider) + maioria

for lider in regioes:
    print(f"líder em {lider}:", {c: gravar(c, lider) for c in regioes})
```

Colocar o líder em São Paulo parece lógico para clientes brasileiros: 115 ms por gravação. Mas quem está em Frankfurt paga 315. Com o líder na Virgínia, os dois ficam perto de 200, e o brasileiro **piora**. Não há configuração que agrade a todos: há uma escolha sobre quem espera.

E são tempos por gravação. Uma tela que faz oito em sequência multiplica tudo por oito.

### Quando dois lados aceitam escrita

Para ninguém esperar, cada região grava localmente e avisa a outra depois. Aí aparece o conflito. A regra padrão de muitos bancos é que **a última gravação vence**, e ela não junta nada: joga uma das duas fora, em silêncio.

```python
def ultima_vence(a, b):
    return max(a, b)                              # compara (horário, valor)

# estoque em 10. Cada região vende algumas unidades antes de ouvir a outra.
sp, fra = (101, 10 - 3), (102, 10 - 4)
print("última vence:", ultima_vence(sp, fra)[1], "| o certo:", 10 - 3 - 4)

# a mesma situação, guardando a venda de cada região em separado
vendas_vistas_em_sp = {"sp": 3, "fra": 0}
vendas_vistas_em_fra = {"sp": 0, "fra": 4}
juntas = {r: max(vendas_vistas_em_sp[r], vendas_vistas_em_fra[r]) for r in ("sp", "fra")}
print("por região:", 10 - sum(juntas.values()), juntas)
```

A segunda forma converge para o valor certo, em qualquer ordem e com mensagens repetidas. O que ela **não** faz é impedir a venda da unidade que já acabou: cada lado decidiu sem saber do outro. Contar certo e respeitar um limite são problemas diferentes. Para o limite, divida o estoque antes, com uma cota por região, ou pergunte a um dono só.

### O desenho que quase sempre serve

Dê a cada registro uma **região de casa**. O cliente da Europa grava na Europa; o do Brasil, no Brasil. As duas regiões estão ativas, mas cada dado tem um único lugar de escrita, e o conflito não existe.

```mermaid
%% As duas regiões trabalham, mas cada cliente tem uma só casa. A cópia cruzada serve para a queda, não para escrever.
flowchart TD
  U1([Clientes do Brasil]) --> A[Região São Paulo]
  U2([Clientes da Europa]) --> B[Região Frankfurt]
  A --> DA[(Dados do Brasil)]
  B --> DB[(Dados da Europa)]
  DA <-->|cópias de reserva| DB
```

Sobram poucos dados realmente globais: o cadastro que diz onde cada cliente mora, planos, configurações. Eles mudam pouco e são muito lidos: um lugar de escrita, com cópias em todas.

### Não depender de decidir na hora

O desvio para a outra região precisa funcionar no pior dia. Três regras:

- **Capacidade já ligada.** Com duas regiões, cada uma aguenta tudo, e em dias normais usa menos da metade. Contar com máquinas novas durante o desastre é disputar com todos os que tiveram a mesma ideia.
- **Sem depender do painel do provedor.** Em outubro de 2025, um defeito na automação de DNS de um banco de dados da AWS parou serviços na Virgínia por mais de meio dia. Criar máquinas ficou prejudicado por horas, e alguns acessos falharam até em **outras** regiões, porque passavam por lá. O desvio deve usar o que já existe, e não criar algo.
- **Uso contínuo.** Uma região reserva que nunca recebe tráfego está quebrada, e você ainda não sabe. Desvie de verdade, todo mês.

Decida também **quem** decide. Com réplica assíncrona, desviar perde os últimos segundos. Isso é uma escolha do negócio, e precisa estar escrita antes.

### Pratique

Um sistema de reservas de hotéis atende Brasil e Portugal, com o banco em São Paulo. Em Portugal, as telas levam 3 segundos. O time propõe um banco com escrita nas duas regiões. O que você pergunta e propõe?

<details><summary>Resposta comentada</summary>

**Pergunte** quantas viagens cada tela faz. Com 200 ms de ida e volta, 3 segundos são 15 viagens em sequência, e isso é defeito de desenho: juntar as chamadas pode levar a tela a 400 ms sem banco novo. **Depois**, separe leitura de escrita. Buscar hotéis é quase tudo, e aceita uma cópia de leitura em Portugal com segundos de atraso. **Reservar** é raro, e não aceita conflito: dois hóspedes no mesmo quarto. O dono natural do dado é o **hotel**, e não o hóspede: a reserva vai para a região de casa dele. Quem está no Brasil e reserva em Lisboa espera uma viagem, e ninguém nota 200 ms ao confirmar uma compra. A escrita nas duas regiões traria o conflito justamente para a operação que não o tolera.

</details>

### Cartões

**P:** Que três pedidos diferentes se escondem em "queremos várias regiões"?
**R:** Sobreviver à perda de uma região, responder rápido a quem está longe e manter dados em um território.

**P:** O que acontece com duas gravações simultâneas quando a última vence?
**R:** Uma delas é descartada em silêncio. Nada é somado nem combinado.

**P:** O que é a região de casa de um registro?
**R:** O único lugar onde ele é gravado. Todas as regiões ficam ativas sem haver conflito.

**P:** Por que o desvio não deve criar máquinas na hora?
**R:** O painel do provedor pode estar fora, e todos disputam a mesma capacidade. Use o que já está ligado.

## Muitas contas de nuvem

Uma empresa com uma conta de nuvem tem uma parede só: quem entra, está dentro de tudo. A conta é a fronteira mais forte que o provedor oferece, porque separa permissões, limites, faturas e estragos. Por isso, em vez de uma conta bem organizada, empresas maduras têm **dezenas**, criadas por programa.

### O que separar

Separe pelo que precisa de **controles diferentes**, e não pelo organograma, que muda a cada ano:

- Produção e testes, sempre.
- Sistemas com exigências próprias, como pagamentos ou dados de saúde.
- Registros de auditoria, em uma conta em que quase ninguém entra e de onde nada se apaga.
- Cópias de segurança, com outras credenciais.
- Rede compartilhada e ferramentas de publicação.
- Experimentos, com orçamento curto e limpeza automática.

Uma conta por sistema e ambiente é um bom ponto de partida. O custo da centésima conta é quase zero, **se** a criação for automática. Se for manual, a décima já nasce diferente das outras.

### Limites que ninguém local consegue tirar

Dentro de cada conta, o time administra o que é seu. Por cima, a organização define o que **ninguém** pode fazer. Na AWS, são as políticas de controle de serviço, e outros provedores têm equivalentes. O erro mais comum é achar que elas concedem algo. Elas só limitam: a permissão efetiva exige que todos os níveis deixem e que alguém tenha concedido.

```python
def pode(acao, caminho, concedidas):
    """caminho: as políticas da raiz até a conta. Cada nível tem o que permite e o que nega."""
    casa = lambda padroes: any(p == "*" or p == acao or (p.endswith("*") and acao.startswith(p[:-1])) for p in padroes)
    if any(casa(nivel["nega"]) for nivel in caminho):
        return "negado: há uma proibição acima"
    if not all(casa(nivel["permite"]) for nivel in caminho):
        return "negado: um dos níveis não permite"
    return "permitido" if casa(concedidas) else "negado: ninguém concedeu"

raiz = {"permite": ["*"], "nega": ["auditoria:desligar"]}
producao = {"permite": ["*"], "nega": ["banco:apagar"]}
conta = {"permite": ["*"], "nega": []}
administrador = ["*"]

for acao in ("banco:criar", "banco:apagar", "auditoria:desligar"):
    print(acao, "->", pode(acao, [raiz, producao, conta], administrador))
print("banco:criar, sem concessão ->", pode("banco:criar", [raiz, producao, conta], ["fila:*"]))
```

O administrador da conta não consegue desligar a auditoria, nem por engano nem com a senha roubada. Dois furos a conhecer, na AWS: essas políticas **não valem** para a conta que administra a organização, e por isso nada deve rodar nela; e elas limitam quem é da casa, não quem é de fora. Para impedir que um recurso seja aberto a estranhos, há outra política, a de controle de recursos.

### Poucas proibições, bem escolhidas

Uma lista de 200 regras vira 200 chamados. As que pagam o próprio custo:

1. Não desligar nem alterar a auditoria.
2. Não usar regiões fora da lista. Isso também limita o estrago de uma credencial roubada.
3. Não criar chaves de acesso permanentes para pessoas.
4. Não tornar armazenamento público, salvo em contas feitas para isso.
5. Não sair da organização.

Todo o resto pode ser **detectado e avisado**, em vez de proibido. Proibir é para o que não tem volta.

Antes de ligar uma proibição, rode-a em modo de observação: procure na auditoria dos últimos 90 dias quem ela **teria** barrado. Quase sempre aparece uma rotina de que ninguém lembrava.

### Uma conta nova em uma hora

O time pede por um formulário ou por um pedido de código. O programa cria a conta e entrega pronta: login único, rede com faixa reservada, registros enviados à conta central, orçamento com alerta, etiquetas, cópias e o caminho de publicação.

```mermaid
%% A conta nasce pronta. O time recebe autonomia por dentro e limites por fora.
flowchart TD
  P([Pedido do time]) --> F[Fábrica de contas]
  F --> C[Conta nova]
  L{{Limites da organização}} -->|valem sempre| C
  C -->|registros| A[(Conta de auditoria)]
  C -->|cópias| B[(Conta de cópias)]
  C -->|rede| R[Conta de rede]
```

O mais difícil não é criar: é **atualizar** as 80 existentes quando o padrão muda. Trate a base como um produto com versões, aplique em ondas, começando pelas contas de teste, e meça quantas estão na versão atual.

### Chegar lá com o que já existe

A conta original, com tudo dentro, não vai ser dividida em um trimestre. A ordem que funciona:

1. Crie a organização, com uma conta de administração **vazia**, e ponha a conta antiga dentro dela.
2. Centralize a auditoria e o login. São ganhos imediatos, sem mover sistema.
3. Tudo o que é **novo** nasce em conta própria.
4. Mova primeiro o que tem mais risco ou menos dependências.
5. A conta antiga encolhe. Talvez nunca chegue a zero, e tudo bem.

### Pratique

Uma empresa tem 60 contas. A segurança quer proibir, em todas, a criação de qualquer recurso sem a etiqueta de dono. O que pode dar errado, e como você faria?

<details><summary>Resposta comentada</summary>

A intenção é boa, e o meio é perigoso. Muitos recursos são criados por **serviços**, e não por pessoas: o ajuste automático de capacidade cria máquinas às 3 da manhã. Se a etiqueta não vier no pedido, a proibição impede o sistema de crescer em pleno pico, e a causa será difícil de achar. Além disso, nem toda ação aceita etiqueta no momento da criação. Faça assim: (1) meça, pela auditoria, quanto nasce sem etiqueta e quem cria; (2) ponha a etiqueta automaticamente nos modelos de infraestrutura, que resolvem a maioria; (3) avise o dono da **conta**, que já é conhecido, e mostre o custo sem etiqueta em um painel; (4) só então proíba, primeiro nas contas novas e só nos tipos de recurso que mais custam. Repare que a separação em contas já responde "de quem é isto" sem etiqueta nenhuma.

</details>

### Cartões

**P:** Por que separar sistemas em contas de nuvem diferentes?
**R:** A conta é a fronteira mais forte: separa permissões, limites, custos e o alcance de um erro ou invasão.

**P:** Uma política de controle da organização concede permissão?
**R:** Não. Ela só limita. Todos os níveis precisam permitir, nenhum pode negar, e alguém precisa ter concedido.

**P:** O que deve rodar na conta que administra a organização, na AWS?
**R:** Nada além da administração. As políticas de controle de serviço não valem para ela.

**P:** Como testar uma proibição antes de ligá-la?
**R:** Procurando na auditoria recente quem ela teria barrado.

## Isolar clientes a sério

Em Arquitetura de software, a aula Um sistema, muitos clientes mostra as formas de separar dados e a proteção por linha. Esta trata do que os clientes grandes pedem depois, e que o desenho inicial quase nunca previu: *restaure só os meus dados, mude-me de lugar, prove que apagou, deixe a chave comigo*.

### Restaurar um só

Um cliente apagou metade dos próprios pedidos às 15h. A cópia do banco inteiro existe, mas voltar tudo levaria os outros 799 clientes de volta às 14h também. Então restaure a cópia **ao lado** e compare, só com os dados dele:

```sql
CREATE TABLE copia_pedidos AS SELECT * FROM pedidos;           -- a cópia das 14h
DELETE FROM pedidos WHERE id = 3;                              -- o acidente, na empresa 8
UPDATE pedidos SET total = 1 WHERE id = 4;                     -- outro estrago na 8
UPDATE pedidos SET total = 55 WHERE id = 2;                    -- mudança legítima na empresa 7
INSERT INTO pedidos (id, empresa_id, total) VALUES (5, 8, 90); -- venda da 8 depois da cópia

SELECT coalesce(a.id, c.id) AS id, c.total AS na_copia, a.total AS agora,
  CASE WHEN a.id IS NULL THEN 'sumiu' WHEN c.id IS NULL THEN 'é novo' ELSE 'mudou' END AS situacao
FROM (SELECT * FROM pedidos WHERE empresa_id = 8) a
FULL JOIN (SELECT * FROM copia_pedidos WHERE empresa_id = 8) c ON c.id = a.id
WHERE a IS DISTINCT FROM c
ORDER BY 1;
```

A lista é o começo da conversa, e não o fim. O pedido 5 é uma venda real, feita depois do acidente: apagá-lo seria um segundo estrago. Quem decide é o **cliente**, com essa tela na frente.

O que torna isso possível, ou não:

- A empresa está em **toda** tabela, e não só na principal. Descobrir de quem é um item por três junções, no meio de um incidente, é receita de erro.
- Identificadores únicos no sistema inteiro. Se dois clientes têm o pedido 42, juntar dados vira renumeração.
- Arquivos, busca e filas também sabem de quem é cada coisa.

Ensaie com um cliente fictício, uma vez por trimestre. É outra operação, diferente de restaurar o banco.

### Mudar um cliente de lugar

Com várias células, alguém vai precisar mudar: cresceu demais, comprou o plano isolado ou exigiu outro país. O roteiro é o de uma migração: copiar, acompanhar as mudanças, congelar por instantes, conferir e virar. O perigo é um servidor com o cadastro **velho** em memória, que continua gravando na casa antiga depois da virada. Quem protege é a própria célula, com um número de época:

```python
class Celula:
    def __init__(self, nome):
        self.nome, self.epoca, self.dados = nome, {}, []

    def gravar(self, cliente, epoca, dado):
        if self.epoca.get(cliente) != epoca:
            return "recusado: consulte o cadastro de novo"
        self.dados.append((cliente, dado))
        return f"gravado em {self.nome}"

a, b = Celula("A"), Celula("B")
cadastro = {"acme": (a, 1)}
a.epoca["acme"] = 1

celula, epoca = cadastro["acme"]                 # um servidor guarda isto em memória
print(celula.gravar("acme", epoca, "pedido 1"))

del a.epoca["acme"]                              # 1. a casa antiga para de aceitar
b.dados = [d for d in a.dados if d[0] == "acme"] # 2. copia o que falta e confere
b.epoca["acme"] = 2                              # 3. a nova passa a aceitar
cadastro["acme"] = (b, 2)                        # 4. o cadastro aponta para ela

print(celula.gravar("acme", epoca, "pedido 2"))  # o servidor atrasado
celula, epoca = cadastro["acme"]
print(celula.gravar("acme", epoca, "pedido 2"), "|", b.dados)
```

Entre os passos 1 e 3, ninguém grava: é a parada, de segundos, e ela é proposital. A ordem importa. Se a nova aceitasse antes de a antiga recusar, haveria duas casas.

### A chave do cliente

Cifrar tudo com uma chave só protege contra o roubo do disco, e quase nada além disso. O desenho usual tem duas camadas: cada cliente tem uma **chave de dados**, e ela é guardada cifrada por uma **chave principal**, que fica no cofre e nunca sai dele. Trocar a principal exige recifrar as pequenas chaves, e não os terabytes.

Com a principal no cofre **do cliente**, ele ganha o poder de cortar o acesso. Combine antes, por escrito:

- Revogada a chave, o serviço dele **é interrompido**. Em quanto tempo? Depende de quanto a chave de dados vive em memória: 5 minutos é uma escolha comum, e é um compromisso entre desempenho e corte.
- O que para junto: busca, relatórios, tarefas agendadas e suporte.
- Se ele perder a chave, os dados **se foram**. Ninguém recupera, e é essa a garantia.
- A queda do cofre dele derruba o serviço dele, e não conta contra a sua disponibilidade.

### Provar que apagou

No fim do contrato, o cliente pede a exclusão. Apagar do banco é fácil. E as cópias dos últimos 90 dias, que são imutáveis **de propósito**? Há duas respostas honestas: destruir a chave daquele cliente, o que torna ilegível tudo o que foi cifrado com ela, inclusive nas cópias; ou declarar o prazo em que as cópias expiram sozinhas.

A primeira só funciona se a chave por cliente existia **desde o começo** e se nada escapou dela. O índice de busca, os registros e a planilha exportada para o suporte costumam escapar. Faça a lista dos lugares onde o dado mora antes de prometer.

### Cobrar pelo que isola

Cada degrau custa, e precisa aparecer no preço: tabelas compartilhadas, chave própria, célula exclusiva, região exclusiva. Ofereça **degraus prontos**, com nome e valor, e não uma negociação por cliente. O pior resultado é dar a célula exclusiva como cortesia para fechar a venda: ela vai custar todo mês, por anos.

### Pratique

Um cliente do plano compartilhado liga: "restaurem nossos dados de ontem ao meio-dia". São 40 tabelas. O suporte já ia começar. O que você pergunta antes?

<details><summary>Resposta comentada</summary>

Primeiro: **quem** pede, e tem autoridade para isso? Voltar dados no tempo é um ótimo jeito de esconder uma fraude interna; exija o pedido pelo canal do administrador da conta e registre. Segundo: o que aconteceu ao meio-dia? Talvez o problema seja uma importação errada, que dá para desfazer sozinha, sem tocar no resto. Terceiro: o que foi feito **depois**? Vendas, pagamentos e notas emitidas desde ontem existem no mundo, e não só no banco. Um pagamento que já saiu não volta com a restauração. Então restaure ao lado, gere a lista de diferenças por tabela e deixe o cliente escolher. E avise que sistemas ligados ao dele, por integração, não vão voltar no tempo junto.

</details>

### Cartões

**P:** Como restaurar os dados de um só cliente em tabelas compartilhadas?
**R:** Restaurando a cópia ao lado, comparando só as linhas dele e deixando que ele decida sobre o que mudou depois.

**P:** Ao mudar um cliente de célula, o que impede gravações na casa antiga?
**R:** A própria célula antiga recusa, porque a época informada não vale mais. Ela para antes de a nova começar.

**P:** Por que usar uma chave de dados por cliente, cifrada por uma chave principal?
**R:** Para trocar a principal sem recifrar tudo e poder tornar ilegíveis os dados de um único cliente.

**P:** O que combinar por escrito quando a chave é do cliente?
**R:** Em quanto tempo a revogação corta o serviço, o que para junto e que perder a chave é perder os dados.

## Contratos que o arquiteto precisa ler

O contrato define mais a arquitetura do que muitos diagramas: o que acontece quando o serviço cai, quanto custa sair e quem paga se o uso dobrar. O jurídico confere se é legal. Quem confere se é **possível de operar** é você.

### O acordo de nível de serviço não é um seguro

Um acordo de 99,9% promete que, se falhar, você recebe um **crédito**. Faça a conta com um serviço de R$ 20 mil por mês:

```python
def disponibilidade(minutos_fora, dias=30):
    return 100 * (1 - minutos_fora / (dias * 24 * 60))

def credito(disp, conta, faixas=((95, 1.00), (99, 0.25), (99.9, 0.10))):
    """faixas: abaixo de tanto por cento, devolve esta fração da conta do mês."""
    return next((conta * f for limite, f in faixas if disp < limite), 0)

for horas in (0.5, 4, 10):
    d = disponibilidade(horas * 60)
    print(f"{horas} h fora: {d:.2f}% | crédito R$ {credito(d, 20_000):.0f} | prejuízo R$ {horas * 50_000:.0f}")
```

Quatro horas fora custam R$ 200 mil ao negócio e rendem R$ 2 mil. O crédito mede o que o fornecedor arrisca, e não o que você perde. Leia o acordo para saber:

- **Como se mede.** Por mês ou por ano? Uma hora com 30% de erros conta como fora?
- **O que não conta.** Manutenção avisada, recursos em teste, falhas em uma zona só.
- **Quem pede.** Quase sempre o crédito precisa ser solicitado, com prova, em um prazo.

E uma regra para o que **você** vende: não prometa mais do que recebe. Com três dependências obrigatórias de 99,9%, prometer 99,95% é apostar na sorte.

### Quanto comprometer

Descontos por compromisso trocam preço por flexibilidade. A pergunta certa não é "qual o desconto?", e sim "por quantas horas **cada** máquina fica ligada?". Com 40% de desconto, uma máquina comprometida só compensa se rodar mais de 60% do tempo:

```python
def custo(uso_por_hora, compromisso, preco_comprometido=0.6):
    """O comprometido se paga sempre; o que passar dele sai pelo preço cheio, que é 1."""
    return sum(compromisso * preco_comprometido + max(0, u - compromisso) for u in uso_por_hora)

# 100 máquinas em horário comercial, cinco dias por semana; 30 no resto
semana = [100 if dia < 5 and 8 <= hora < 20 else 30 for dia in range(7) for hora in range(24)]

sem = custo(semana, 0)
for c in (0, 30, 60, 100):
    print(f"comprometer {c}: {custo(semana, c) / sem:.0%} do preço cheio")
```

Comprometer 30 reduz a conta para 78%. Comprometer 100, "porque é o que usamos", leva a **109%**: mais caro que não ter desconto algum. O compromisso cobre o **piso**, e não o pico.

Antes de assinar por três anos, pergunte o que pode encolher o uso nesse prazo: uma migração, um cliente que sai, uma troca de tecnologia. Faça compras menores e escalonadas, para que uma parte vença a cada trimestre.

### Sair

O custo de saída se negocia na **entrada**, quando você ainda tem o que oferecer. Quatro perguntas:

1. **Os dados** saem em que formato, em quanto tempo e a que preço? Peça para testar a exportação no piloto.
2. **Quanto tempo** o serviço continua depois do aviso? Migrar leva meses; um contrato de 30 dias não basta.
3. **O que não sai?** Relatórios, automações e permissões configuradas lá dentro raramente têm exportação.
4. **O que muda se o fornecedor for vendido**, dobrar o preço ou encerrar o produto?

Na União Europeia, o Regulamento de Dados trata do assunto para serviços de nuvem: aviso prévio de no máximo dois meses, transição de 30 dias em regra, ao menos 30 dias para buscar os dados e, a partir de 12 de janeiro de 2027, **nenhuma cobrança** pela troca de fornecedor, inclusive pela saída dos dados. Não vale automaticamente para contratos no Brasil, mas é um ótimo ponto de partida para pedir o mesmo.

Preparar a saída não é evitar tudo o que é próprio do fornecedor. É saber o preço. Se sair de um banco gerenciado custaria quatro meses de duas pessoas, escreva isso no registro de decisão e siga em frente.

### Negociar sem ser vendedor

- **A alternativa manda.** Quem não tem outra opção não negocia. Leve duas propostas até o fim, inclusive a de não comprar nada.
- **Troque, não peça.** Prazo maior, pagamento adiantado e caso de sucesso público valem dinheiro para o outro lado.
- **O preço do segundo contrato.** Peça já um teto de reajuste na renovação. O desconto de 50% no primeiro ano é uma isca se o segundo não tem limite.
- **A unidade de cobrança** pesa mais que o preço. Por usuário, por pedido ou por GB? Simule com o seu crescimento em três anos, e com o pior mês.
- **O calendário.** Fornecedores têm metas por trimestre. Seu prazo não deve ser conhecido, e o deles costuma ser.

Quem negocia é compras. Seu papel é dizer o que é indispensável, o que é moeda de troca e o que seria um desastre operacional.

### Cláusulas que viram incidente

| Cláusula | Pergunta de arquiteto |
|---|---|
| Limite de uso | Passando dele, para, fica lento ou cobra mais? |
| Suporte | "Resposta em 1 hora" é de uma pessoa ou de um robô? |
| Mudança de versão | Com quanto aviso uma API é desligada? |
| Terceiros | Quem mais recebe os nossos dados, e como avisam quando muda? |
| Incidente de segurança | Em quantas horas nos avisam? Cabe no **nosso** prazo legal? |

A última costuma passar despercebida. Um fornecedor com 72 horas para avisar pode deixar você três dias respondendo a clientes sem saber de nada. E, depois do aviso, o seu prazo para comunicar à ANPD também é curto: três dias úteis, em regra.

### Pratique

Um fornecedor oferece 45% de desconto por três anos, com volume mínimo igual ao uso de hoje, "que só cresce". Vocês têm 14 dias para assinar. Responda.

<details><summary>Resposta comentada</summary>

Os 14 dias são do **fornecedor**: costumam coincidir com o fim do trimestre dele e voltam a existir no próximo. Sobre a proposta: o mínimo igual ao uso de hoje supõe que nada vai diminuir em três anos. Liste o que pode: a otimização que está no plano, o sistema que será aposentado, o cliente que representa 20% do volume. Calcule o ponto de equilíbrio: com 45% de desconto, você perde dinheiro se usar menos de 55% do mínimo, mas já perde **liberdade** antes disso, porque toda economia de uso deixa de aparecer na conta. Contraproposta: mínimo de 60% do uso atual, por um ano, com o mesmo preço para o excedente, direito de reduzir uma vez, uso transferível entre produtos do mesmo fornecedor e teto de reajuste na renovação. Se ele aceitar rápido demais, o desconto real era maior.

</details>

### Cartões

**P:** O que o crédito de um acordo de nível de serviço cobre?
**R:** Uma fração da conta do fornecedor. Não cobre o prejuízo do seu negócio.

**P:** Com 40% de desconto, quando vale comprometer uma máquina?
**R:** Quando ela fica ligada mais de 60% do tempo. O compromisso deve cobrir o piso do uso.

**P:** Quando negociar as condições de saída?
**R:** Na entrada, enquanto você ainda tem o que oferecer. E teste a exportação no piloto.

**P:** Por que a unidade de cobrança pesa mais que o preço?
**R:** Ela define como a conta cresce. Um preço baixo por usuário pode ficar caro se os usuários crescerem mais que a receita.

## Dados que cruzam fronteiras

"Os dados podem sair do país?" A pergunta parece jurídica, mas a resposta depende de algo que só a engenharia sabe: **para onde eles já vão**. Esta aula orienta a arquitetura e não substitui orientação jurídica.

### Três exigências que se confundem

- **Residência**: os dados ficam guardados em certo lugar. Costuma vir do contrato ou de regra do setor.
- **Transferência**: os dados podem ir a outro país, desde que haja uma base legal para isso.
- **Soberania**: quem controla o serviço não está sujeito à lei de outro país. Uma região europeia de uma empresa estrangeira atende à primeira e talvez não a esta.

Pergunte qual das três, e **de onde vem** a exigência: lei, contrato, regulador ou preferência. Muita célula cara foi construída para atender a uma frase que ninguém conferiu.

### O que a lei costuma pedir

A LGPD não obriga a guardar dados no Brasil. Ela regula a **transferência internacional**, que precisa de um dos mecanismos previstos, como país reconhecido como adequado ou cláusulas-padrão da ANPD, da Resolução 19 de 2024, usadas sem alteração.

Desde janeiro de 2026, Brasil e União Europeia se reconhecem mutuamente como adequados. Entre os dois, portanto, o fluxo ficou mais simples. Isso não dispensa o resto: finalidade, segurança, contrato com quem processa e transparência continuam obrigatórios. E não vale para um terceiro país que entre no caminho. Setores como o financeiro e o de saúde têm regras próprias, a conferir caso a caso.

### Acesso também é transferência

O banco está em Frankfurt. O suporte, em São Paulo, abre a tela e vê o cadastro de um cliente alemão. O dado foi transferido, ainda que nada tenha sido copiado. A mesma lógica vale para quem administra o banco, para a ferramenta de erros que recebe um trecho da requisição e para o modelo de IA chamado por uma API.

Por isso, o desenho de residência precisa cobrir caminhos que não aparecem no diagrama principal:

- registros, rastros e ferramentas de erro;
- cópias de segurança e a região reserva;
- e-mail, SMS e notificações;
- análise de dados e treinamento de modelos;
- acesso de suporte e de plantão;
- fornecedores dos seus fornecedores.

### Achar o caminho escondido

Desenhe os fluxos como um grafo e pergunte até onde cada dado **chega**, e não só para onde você o envia:

```python
from collections import deque

fluxos = {
    "app (UE)": ["banco (UE)", "erros (EUA)", "fila (UE)"],
    "fila (UE)": ["e-mail (UE)"],
    "e-mail (UE)": ["métricas de entrega (Índia)"],
    "banco (UE)": ["cópias (UE)"],
}
permitidos = {"UE", "Brasil"}

def onde(sistema):
    return sistema[sistema.index("(") + 1:-1]

caminhos, fila = {"app (UE)": ["app (UE)"]}, deque(["app (UE)"])
while fila:
    atual = fila.popleft()
    for proximo in fluxos.get(atual, []):
        if proximo not in caminhos:
            caminhos[proximo] = caminhos[atual] + [proximo]
            fila.append(proximo)

for sistema, caminho in caminhos.items():
    if onde(sistema) not in permitidos:
        print("fora da lista:", " -> ".join(caminho))
```

O segundo caso é o que ninguém vê: o fornecedor de e-mail está na Europa, mas o fornecedor **dele** não está. Peça a lista de subcontratados e o aviso de mudanças, e refaça o grafo quando ela mudar.

O grafo se mantém vivo se for gerado: das regras de saída da rede, das integrações cadastradas e da configuração. Um desenho feito à mão para a auditoria envelhece em um mês.

### Diminuir o problema

Antes de construir em outro país, veja se o dado precisa ir:

1. **Não colete** o que não usa.
2. **Separe** o que identifica do resto. O pedido viaja com um código; o nome e o endereço ficam em casa, e a tela junta os dois no fim.
3. **Agregue**. A matriz quer vendas por cidade, e não pessoas.
4. **Limpe na borda**: remova campos pessoais antes de enviar registros e erros. Prefira uma lista do que **pode** ir; a lista do que não pode sempre esquece um campo.

Trocar o nome por um código não torna o dado anônimo: quem tem a tabela de volta identifica a pessoa, e uma combinação de cidade, idade e profissão pode bastar sem tabela nenhuma. Continua sendo dado pessoal, só que com menos risco.

```mermaid
%% O que identifica fica no país. Para fora vai só o código, e a tela junta os dois no fim.
flowchart TD
  C([Pessoa]) --> A[Aplicação no país]
  A --> P[(Nome, documento, endereço)]
  A -->|código e valores| G[(Pedidos, em outra região)]
  G -->|somas por cidade| M[Painel da matriz]
```

### Transformar em regra que se verifica

"Dados europeus ficam na Europa" é uma frase. Uma regra é: *a conta europeia não cria recursos fora destas duas regiões; a saída de rede só alcança estes destinos; o acesso de fora exige aprovação, dura uma hora e fica gravado*. Cada parte tem um controle e uma **evidência** automática. Na auditoria, você mostra a configuração e o registro, e não um documento de intenções.

### Pratique

Um hospital quer que "nenhum dado de paciente saia do Brasil". Você usa uma região em São Paulo, uma ferramenta de erros nos Estados Unidos e um plantão que inclui uma pessoa em Portugal. O que muda?

<details><summary>Resposta comentada</summary>

Comece por **de onde vem** a frase: norma do setor, política do hospital ou cautela? Isso define se há espaço para conversa. Tomando-a ao pé da letra, (1) a ferramenta de erros precisa sair ou passar a receber só o que está em uma lista permitida, sem corpo de requisição. Confira o histórico: provavelmente já há dados de paciente lá, e isso é um assunto a tratar hoje, e não no fim do projeto. (2) O plantão em Portugal pode ver painéis e reiniciar serviços, mas não abrir dados. Se um incidente exigir, há acesso aprovado, com prazo e gravação, por alguém **no Brasil**. (3) Confirme as cópias, a região reserva e o suporte do provedor de nuvem. (4) Cuidado com o próprio texto do contrato: "nenhum dado" inclui o endereço de rede de quem acessa? Proponha uma definição, com lista de campos. Prometer o absoluto e descobrir a exceção depois é o pior dos resultados.

</details>

### Cartões

**P:** Qual a diferença entre residência, transferência e soberania de dados?
**R:** Onde ficam guardados; em que condições podem ir a outro país; e a lei de que país alcança quem os controla.

**P:** Um suporte no Brasil que abre dados guardados na Europa transfere dados?
**R:** Sim. O acesso a distância conta, mesmo sem copiar nada.

**P:** Por que olhar os fornecedores dos fornecedores?
**R:** O dado segue adiante por eles, e pode chegar a um país que ninguém aprovou.

**P:** Trocar o nome por um código torna o dado anônimo?
**R:** Não. Reduz o risco, mas quem tem a tabela, ou outros campos, ainda pode identificar a pessoa.

## Proposta resolvida: o cliente do outro lado do oceano

Uma decisão que junta regiões, contas, isolamento, contrato e fronteiras. Empresa e números são **fictícios**. Leia o pedido, escreva a sua recomendação em uma página e só então compare.

### O pedido

Uma empresa brasileira vende um sistema de folha e benefícios para 800 clientes, em tabelas compartilhadas, em São Paulo. Fatura R$ 15 milhões por ano. Um banco alemão, com 9 mil funcionários, quer contratar por R$ 2,4 milhões anuais. As exigências:

1. Dados na União Europeia.
2. Disponibilidade de 99,95%.
3. Chave de cifra sob controle do banco.
4. Plano de saída documentado.
5. Começar em seis meses.

O time comercial já prometeu "duas regiões ativas, com réplica completa".

### O que a descoberta mostrou

- A primeira exigência vem da **política interna** do banco, e não da lei: entre Brasil e União Europeia há reconhecimento mútuo. Não adianta discutir a lei; o comitê de risco não abre exceção.
- 99,95% são 22 minutos por mês. O histórico em São Paulo é de 99,93%. As quedas foram três, **todas** por publicação ruim, e nenhuma por falha do provedor.
- Ninguém no banco pediu duas regiões ativas. A frase nasceu em uma reunião de vendas.
- O sistema nunca foi instalado do zero. A última pessoa que sabia fazer isso saiu em 2023.
- O suporte e o plantão ficam todos no Brasil.

A terceira e a quarta mudam a proposta: uma tira trabalho, e a outra acrescenta.

### As opções

| Opção | Implantação | Por mês | Atende? |
|---|---|---|---|
| A. Atender de São Paulo | R$ 150 mil | R$ 10 mil | Não: falha na exigência 1 |
| B. Uma célula na Europa, só para o banco | R$ 900 mil | R$ 70 mil | Sim |
| C. Duas regiões ativas, com réplica total | R$ 3,5 milhões | R$ 160 mil | Sim, e copia para a Europa dados de 800 clientes que não pediram isso |

A opção C resolve um problema que ninguém tem e **cria** outro: dados de brasileiros em mais um país, sem finalidade.

### A recomendação

Uma célula na Europa, com o mesmo código e o mesmo calendário de publicação de São Paulo, em conta de nuvem separada.

```mermaid
%% Duas células iguais e independentes. Só o cadastro de clientes e o caminho de publicação são comuns.
flowchart TD
  D[Publicação única] --> S[Célula São Paulo]
  D --> E[Célula Frankfurt]
  R{{Cadastro de clientes}} --> S
  R --> E
  S --> BS[(800 clientes)]
  E --> BE[(Banco alemão)]
```

Como cada exigência é atendida:

- **Dados na Europa**: a conta só permite duas regiões europeias. A região reserva também fica lá.
- **99,95%**: três zonas e, principalmente, publicação que começa pela **outra** célula e volta sozinha. É onde estavam as quedas.
- **Chave**: camada dupla, com corte em até cinco minutos. O contrato diz que revogar para o serviço e não conta como indisponibilidade.
- **Saída**: exportação completa em formato aberto, testada **antes** da assinatura, e seis meses de serviço após o aviso.
- **Suporte**: acesso do Brasil só com aprovação, prazo e gravação. O banco precisa aceitar isso por escrito, ou a proposta muda de preço.

### O dinheiro

A receita é de R$ 200 mil por mês. O que decide não é o custo da célula, e sim **quando** o banco começa a pagar:

```python
def meses_para_pagar(implantacao, mensal, atraso=0, receita=200):
    """Em milhares de reais. Durante o atraso, a célula já custa e ninguém paga."""
    saldo, mes = -implantacao, 0
    while saldo < 0:
        mes += 1
        saldo += (receita if mes > atraso else 0) - mensal
        if mes > 120:
            return None
    return mes

for nome, implantacao, mensal in (("B, célula", 900, 70), ("C, duas ativas", 3500, 160)):
    print(nome, {f"atraso de {a} meses": meses_para_pagar(implantacao, mensal, a) for a in (0, 6, 12)})
```

A célula se paga em **7 meses**; com um ano de atraso, em 26. As duas regiões ativas levam **88 meses** sem atraso nenhum. Um contrato de três anos nunca as pagaria.

O risco maior está fora da planilha: um só cliente sustenta a célula. Peça prazo mínimo de 24 meses. E a segunda venda na Europa custa quase nada, porque a célula já existe: é aí que o investimento deixa de ser um favor a um cliente e vira um **mercado**.

### As fases

1. **Fase 0, seis semanas, R$ 90 mil.** Criar uma célula completa do zero, por código, e apagá-la. Continuar se a segunda tentativa levar menos de um dia, sem passo manual. Em paralelo, o banco testa a exportação com dados fictícios.
2. **Fase 1, três meses.** Célula na Europa, chave do cliente, publicação em ondas, acesso controlado do suporte.
3. **Fase 2, seis semanas.** Migração dos dados, um fechamento de folha em paralelo, virada.

A soma dá seis meses, **sem folga**. Diga isso agora, e proponha que o contrato comece pela fase 0, paga pelo banco, com o restante condicionado ao resultado dela.

### O que dizer ao comercial

A promessa das duas regiões ativas precisa ser desfeita antes da proposta, e não descoberta no meio. Não diga "não dá". Diga o que o cliente ganha: *vocês pediram dados na Europa e 99,95%; esta é a forma mais simples de garantir as duas coisas, e a mais simples é a que falha menos*.

### O que levar

- Cada exigência tem uma **origem**. A mais cara das cinco não estava na lista do cliente.
- O histórico de quedas apontou para publicação, e não para região. O remédio seguiu a causa.
- A fase 0 testa a maior incerteza, que não é a Alemanha: é ninguém saber instalar o próprio sistema.
- A conta incluiu o atraso, e não só o custo.

### Pratique

Na última reunião, o banco pede: "queremos que a nossa célula fique uma versão atrás, para outros descobrirem os defeitos primeiro". Aceita?

<details><summary>Resposta comentada</summary>

O desejo é razoável, e a forma pedida é perigosa. "Uma versão atrás" para sempre quer dizer que correções de segurança também chegam atrasadas e que toda versão precisa conviver com a anterior por tempo indefinido. Descubra o que ele quer evitar: ser o primeiro a ver um defeito. Isso você **já oferece**: a publicação começa por São Paulo, com 800 clientes, e chega à célula dele depois de, digamos, 48 horas sem problemas. Ponha esse intervalo no contrato, com duas exceções: correção de segurança sai no mesmo dia, e nenhuma célula fica mais de duas semanas atrás. Se ele quiser escolher a data de cada atualização, a resposta é não, e com o motivo: em um ano haveria dois produtos, e o dele seria o que ninguém testa.

</details>

### Cartões

**P:** Por que perguntar a origem de cada exigência do cliente?
**R:** Lei, política interna e frase de reunião têm pesos diferentes. A mais cara pode não ter sido pedida por ninguém.

**P:** O que a primeira fase deve provar ao abrir uma segunda célula?
**R:** Que o sistema pode ser criado do zero, por código, em menos de um dia e sem passo manual.

**P:** Que premissa financeira mais pesa em uma célula para um só cliente?
**R:** A data em que ele começa a pagar. Durante o atraso, a célula já custa todo mês.

**P:** O que responder a um cliente que quer ficar uma versão atrás?
**R:** Oferecer um intervalo curto após a primeira célula, com exceção para segurança e um limite máximo de atraso.
