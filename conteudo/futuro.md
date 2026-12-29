# 2027 em diante

## Desenvolver com agentes de código

Agentes já escrevem, testam e corrigem código. Quando produzir código fica barato, o trabalho difícil muda de lugar: **especificar bem** e **verificar de verdade**.

### O ciclo de trabalho

1. **Especifique o resultado**: objetivo, limites, o que não mudar e como saber que ficou pronto.
2. **Peça um plano** quando a mudança tocar várias partes. Corrigir um plano custa minutos; corrigir 40 arquivos custa horas.
3. **Dê um meio de verificação** que o agente possa executar sozinho: teste, compilador, captura de tela.
4. **Revise o diff**, com atenção proporcional ao risco.
5. **Registre o aprendizado** no arquivo de instruções do projeto, para o erro não se repetir.

### Uma especificação que funciona

```markdown
Objetivo: permitir que o cliente troque o e-mail da conta.

Comportamento
- O novo e-mail só vale depois de confirmado por link.
- O link expira em 1 hora e serve uma única vez.
- O e-mail antigo recebe um aviso.

Limites
- Não alterar o fluxo de login.
- Não adicionar dependências.

Pronto quando
- Há testes para link expirado, reutilizado e e-mail já cadastrado.
- `make test` passa.
```

A seção "Pronto quando" é a que mais muda o resultado: transforma opinião em verificação.

### Onde a revisão humana rende mais

| Área | Por quê |
|---|---|
| Autorização | O código parece certo e funciona para o usuário certo |
| Migração de dados | O erro pode ser irreversível |
| Testes alterados | O agente pode ter ajustado o teste, não o defeito |
| Dependências novas | O nome pode ser inventado e registrado por um atacante |
| Tratamento de erro | Exceções engolidas escondem falhas |

### O risco para quem está aprendendo

Aceitar código que você não sabe explicar cria uma dívida em **você**. Regra prática: nos assuntos que está estudando, escreva a primeira versão sozinho e use o agente como revisor. Nos assuntos que domina, delegue.

### Pratique

Escolha uma tarefa real sua, escreva a especificação no formato acima e entregue a um agente. Anote toda correção que precisou fazer e descubra qual linha da especificação a teria evitado.

<details><summary>O que observar</summary>

As correções costumam cair em três grupos: uma regra que você sabia e não escreveu, uma convenção do projeto (vai para o arquivo de instruções) e um erro que um teste pegaria (vira verificação). Se quase tudo cair no primeiro grupo, pratique escrever limites e casos de borda.

</details>

### Cartões

**P:** Que parte da especificação mais ajuda um agente de código?
**R:** O critério de pronto verificável, que ele mesmo consiga executar.

**P:** Por que olhar com cuidado testes alterados por um agente?
**R:** Ele pode ter mudado o teste para passar em vez de corrigir o defeito.

**P:** Qual o risco de uma dependência sugerida por IA?
**R:** O nome pode ser inventado, e um atacante pode ter registrado um pacote malicioso com ele.

## Segurança de agentes de IA

Um agente lê conteúdo de estranhos, tem acesso a dados e executa ações. Juntar essas capacidades cria uma classe nova de risco.

### A combinação perigosa

O perigo cresce quando o mesmo agente tem as três:

1. acesso a **dados privados**;
2. contato com **conteúdo não confiável** (e-mails, páginas, documentos);
3. um **canal de saída** (enviar mensagem, abrir URL, gravar em local público).

Com as três, um texto escondido em um documento pode levar o agente a buscar um dado e enviá-lo para fora. Isso se chama **injeção indireta de prompt**. A defesa mais sólida é **retirar uma das três** em cada tarefa.

```mermaid
%% As três condições juntas abrem o caminho do vazamento. Tirar qualquer uma o fecha.
flowchart TD
  D[Dados privados] --> A[Agente]
  C[Conteúdo não confiável] --> A
  A --> S[Canal de saída]
  S --> V([Vazamento])
```

### Os dez riscos do OWASP para aplicações com agentes

| Código | Risco | Defesa principal |
|---|---|---|
| ASI01 | Sequestro do objetivo | Tratar conteúdo externo como dado; aprovar ações sensíveis |
| ASI02 | Uso indevido de ferramentas | Ferramentas estreitas, limites por argumento |
| ASI03 | Abuso de identidade e privilégio | Credencial própria, curta e mínima |
| ASI04 | Cadeia de suprimentos do agente | Fixar versões, revisar servidores e plugins |
| ASI05 | Execução inesperada de código | Ambiente isolado, sem segredos |
| ASI06 | Envenenamento de memória e contexto | Registrar origem, expirar, separar por usuário |
| ASI07 | Comunicação insegura entre agentes | Autenticar e validar mensagens |
| ASI08 | Falhas em cascata | Tetos de passos e gasto, interrupção |
| ASI09 | Exploração da confiança humana | Mostrar a ação real, não um resumo do agente |
| ASI10 | Agentes fora de controle | Inventário, monitoramento, desligamento |

### Identidade

O agente não deve usar a sessão completa da pessoa. Ele precisa de identidade própria **e** da indicação de por quem age. A permissão efetiva é a **interseção**: o que a pessoa pode *e* o que o agente pode. Assim, os registros mostram quem fez o quê.

### Isolamento

- Sistema de arquivos restrito à pasta da tarefa.
- **Saída de rede bloqueada por padrão**, com lista de destinos permitidos.
- Segredos fora do ambiente: um proxy acrescenta a credencial na saída.
- Ambiente descartável, criado por tarefa.

### Filtros ajudam, mas não bastam

Um classificador que barra 99% das tentativas ainda perde para quem pode tentar mil vezes. Use filtros para reduzir ruído e limites de permissão para conter o dano.

### Pratique

Um agente lê a caixa de entrada, consulta o CRM e responde clientes. Faça o modelo de ameaças em quatro linhas.

<details><summary>Resposta comentada</summary>

**Entrada não confiável**: qualquer e-mail recebido. **Ativo**: dados de todos os clientes no CRM. **Saída**: a resposta por e-mail. **Pior caso**: uma mensagem convence o agente a responder com dados de outro cliente. Controles: a consulta ao CRM fica restrita, em código, ao remetente verificado; a resposta só pode ir a esse remetente; links e anexos ficam bloqueados; mensagens com dados sensíveis viram rascunho para uma pessoa. O texto do e-mail pode dizer o que quiser: o dano possível continua pequeno.

</details>

### Cartões

**P:** Quais três capacidades juntas tornam um agente perigoso?
**R:** Dados privados, conteúdo não confiável e um canal de saída.

**P:** O que é injeção indireta de prompt?
**R:** Instruções maliciosas colocadas em conteúdo que o agente vai ler, como página, e-mail ou documento.

**P:** Qual deve ser a permissão efetiva de um agente que age por alguém?
**R:** A interseção entre o que a pessoa pode e o que o agente pode.

## Cadeia de suprimentos de software

A maior parte do código que você publica foi escrita por outros. No OWASP Top 10 de 2025, falhas na cadeia de suprimentos ocupam o **terceiro lugar**, e o tema vai além de bibliotecas desatualizadas: inclui CI/CD e distribuição.

### Por onde o ataque entra

```
autor → repositório → dependências → build (CI) → registro → produção
  │          │              │             │           │
conta     revisão       pacote falso   segredo     artefato
roubada   burlada       ou invadido    exposto     trocado
```

- **Typosquatting**: nome quase igual ao de um pacote famoso.
- **Confusão de dependência**: pacote público com o nome de um interno e versão maior.
- **Mantenedor comprometido**: versão maliciosa de um projeto legítimo.
- **Build comprometido**: o código está limpo, o resultado não.

### Três peças que se completam

- **SBOM**: a lista do que há dentro do software, em SPDX ou CycloneDX. Responde "usamos a biblioteca afetada?" em minutos.
- **Assinatura e proveniência**: prova de **quem** construiu, **onde** e a partir de **qual código**. O Sigstore permite assinar com a identidade da CI, sem guardar chave longa.
- **SLSA**: níveis de garantia sobre o build. No nível 1 existe proveniência; no 2, ela é assinada por uma plataforma hospedada; no 3, o build é protegido contra adulteração.

Assinar sem **verificar na entrada** da produção não protege nada.

### Controles por esforço

| Esforço | Controle |
|---|---|
| Uma hora | Arquivo de trava versionado e instalação que o respeite, como `npm ci` |
| Uma hora | MFA para todos e proteção da branch principal |
| Um dia | Ações da CI fixadas por hash de commit, não por etiqueta |
| Um dia | Token da CI só com leitura por padrão |
| Um dia | Esperar alguns dias antes de adotar versões recém-publicadas |
| Uma semana | SBOM em cada build e consulta central |
| Um mês | Proveniência assinada e verificada na publicação |

### Priorizar vulnerabilidades

A gravidade isolada gera filas impossíveis. Combine: está sendo **explorada** (catálogo KEV da CISA)? É **provável** que seja (EPSS)? O código vulnerável é **alcançável** no seu uso? O sistema está **exposto**?

### Pratique

Sai o aviso de que uma biblioteca popular teve uma versão maliciosa publicada por seis horas. Quais são seus primeiros passos?

<details><summary>Resposta comentada</summary>

(1) Procure a versão exata em SBOMs, arquivos de trava e registros da CI, inclusive máquinas de desenvolvimento. (2) Se instalou, trate o ambiente como comprometido: remover o pacote não desfaz o que ele executou. (3) Troque **todos** os segredos acessíveis ali, a partir de uma máquina limpa. (4) Reconstrua a partir de uma versão conhecida. (5) Procure nos registros o uso dos segredos antigos. Só então discuta prevenção, começando pelo prazo de espera para versões novas.

</details>

### Cartões

**P:** O que um SBOM resolve?
**R:** Saber rapidamente quais softwares contêm um componente afetado.

**P:** Por que fixar ações da CI por hash?
**R:** Etiquetas podem ser movidas para outro código. O hash identifica um conteúdo exato.

**P:** Removi o pacote malicioso. Está resolvido?
**R:** Não. Ele já executou: troque os segredos acessíveis e reconstrua o ambiente.

## Criptografia pós-quântica

Um computador quântico grande o bastante quebraria RSA e curvas elípticas com o algoritmo de Shor. Ele ainda não existe, mas a migração leva anos e uma ameaça já vale hoje: **coletar agora, decifrar depois**.

### O que muda e o que fica

| Uso | Hoje | Situação | Substituto |
|---|---|---|---|
| Troca de chaves | ECDH, RSA | Vulnerável | **ML-KEM** (FIPS 203) |
| Assinatura | ECDSA, RSA | Vulnerável | **ML-DSA** (FIPS 204), **SLH-DSA** (FIPS 205) |
| Cifra simétrica | AES | Continua aprovada | AES-256 dá margem extra |
| Hash | SHA-2, SHA-3 | Continua aprovado | — |

### Prazos

O NIST publicou a versão final do IR 8547 em outubro de 2026: algoritmos de chave pública vulneráveis ficam **obsoletos após 2030** e **proibidos após 2035** nos padrões do instituto. Para sistemas críticos do governo dos Estados Unidos, os prazos são menores. Fornecedores do mundo todo tendem a acompanhar.

### A conta de Mosca

Se **X** é o tempo que o dado precisa ficar secreto, **Y** o tempo da migração e **Z** o tempo até existir a máquina capaz, há problema quando **X + Y > Z**. Um prontuário com sigilo de 20 anos e migração de 5 já preocupa, mesmo que a máquina demore 20.

### Ordem de trabalho

1. **Inventário**: onde há criptografia, com qual algoritmo, protegendo o quê e por quanto tempo.
2. **Troca de chaves primeiro**, porque é ela que sofre a coleta antecipada. Em TLS, o modo **híbrido** X25519 + ML-KEM-768 mantém a segurança se um dos dois falhar.
3. **Assinaturas depois**, começando pelas longas: firmware e raízes de certificação.
4. **Agilidade criptográfica**: algoritmo como configuração, não espalhado pelo código.

Atenção ao tamanho: uma chave pública X25519 tem 32 bytes; a de ML-KEM-768 tem 1.184. Uma assinatura ECDSA P-256 tem 64 bytes; a de ML-DSA-65, 3.309. Isso afeta dispositivos pequenos e equipamentos de rede antigos.

**Nunca implemente os algoritmos você mesmo.** Atualize bibliotecas e exija o plano dos fornecedores.

### Pratique

Ordene por urgência: (a) tokens de sessão de 15 minutos assinados, (b) túnel que transporta dados de saúde, (c) assinatura de firmware de um equipamento com vida útil de 15 anos.

<details><summary>Resposta comentada</summary>

**(b)** primeiro: o tráfego pode ser gravado hoje e lido no futuro. **(c)** em seguida: a chave de verificação sai de fábrica e pode ser difícil de trocar; quem a quebrar em 2038 instala firmware falso. **(a)** por último: falsificar uma assinatura no futuro não vale nada contra um token que já expirou.

</details>

### Cartões

**P:** Por que migrar a troca de chaves antes das assinaturas?
**R:** O tráfego gravado hoje pode ser decifrado no futuro. Assinaturas só precisam resistir enquanto são válidas.

**P:** Qual algoritmo do NIST substitui o ECDH na troca de chaves?
**R:** ML-KEM, padronizado no FIPS 203.

**P:** O que diz a desigualdade de Mosca?
**R:** Há risco quando tempo de sigilo + tempo de migração é maior que o tempo até a máquina quântica.

## Regulação e governança de IA

Quem projeta sistemas de IA passa a precisar provar **o que o sistema faz, com quais dados e quem responde**. Esta aula orienta engenharia e não substitui orientação jurídica.

### Situação em dezembro de 2026

- **União Europeia**: o AI Act classifica por risco. O Regulamento 2026/1744 adiou as obrigações dos sistemas independentes de alto risco para **2 de dezembro de 2027** e as de IA embutida em produtos regulados para **2 de agosto de 2028**. As práticas proibidas não foram adiadas, e a maior parte das regras de transparência vale desde agosto de 2026.
- **Brasil**: o PL 2338/2023 passou pelo Senado em 2024 e segue na Câmara, com votação adiada para fevereiro de 2027. **Não é lei**. A **LGPD** já se aplica a sistemas de IA que tratam dados pessoais.

O AI Act pode alcançar empresas de fora da Europa quando o sistema ou seu resultado é usado lá.

### Classificar por risco

| Nível | Exemplo | Consequência |
|---|---|---|
| Proibido | Pontuação social | Não pode |
| Alto | Seleção de candidatos, crédito | Gestão de risco, registro, supervisão humana |
| Transparência | Chatbot, mídia sintética | Informar a pessoa |
| Mínimo | Filtro de spam | Boas práticas |

### LGPD aplicada a IA

- Defina a **base legal** e a **finalidade** antes de usar dados. Ter o dado não autoriza qualquer uso.
- O **artigo 20** dá direito a pedir revisão de decisões tomadas unicamente de forma automatizada.
- Dados de saúde, biometria e religião são **sensíveis**, com regras mais estritas.
- Saiba se o fornecedor usa seus dados para treino, onde processa e por quanto tempo guarda.

### O que construir desde o início

1. **Inventário** de sistemas de IA, com dono e finalidade.
2. **Ficha** por sistema: dados, limites conhecidos, avaliações, versão.
3. **Registro** de decisões, suficiente para reconstruir um caso.
4. **Supervisão com poder real**: a pessoa tem tempo, informação e autoridade para discordar.
5. **Avaliação por grupos**, para achar diferenças de tratamento.
6. **Processo de incidente** e forma de desligar.

Como estrutura, use o NIST AI RMF (governar, mapear, medir, gerenciar) ou a ISO/IEC 42001, que é certificável.

### Pratique

Uma empresa quer usar IA para ordenar currículos; o recrutador só olha os 20 primeiros. "Há uma pessoa no processo, então está tudo bem." Concorda?

<details><summary>Resposta comentada</summary>

Não. Para quem ficou em 21º, a decisão foi, na prática, automática. Seleção de pessoal é alto risco no AI Act. Seria preciso: critérios ligados à vaga, comparação das taxas de seleção entre grupos, amostras de currículos fora do topo revisadas por pessoas, registro da versão e do motivo, aviso aos candidatos e um caminho de contestação. Pergunte também se a ordenação é necessária: filtros objetivos podem bastar.

</details>

### Cartões

**P:** Quando passam a valer as obrigações de alto risco do AI Act para sistemas independentes?
**R:** Em 2 de dezembro de 2027, após o adiamento feito em 2026.

**P:** O que garante o artigo 20 da LGPD?
**R:** O direito de pedir revisão de decisões tomadas unicamente por tratamento automatizado.

**P:** O que torna a supervisão humana efetiva?
**R:** Tempo, informação e autoridade para discordar do sistema.

## Plataformas internas e execução durável

### Engenharia de plataforma

Pedir que cada time domine nuvem, CI, segurança e observabilidade esgota as pessoas. Uma **plataforma interna** oferece um **caminho pavimentado**: um jeito pronto, seguro e opcional de criar e operar serviços.

- Trate como **produto**: usuários, pesquisa, prioridades, métricas.
- Comece pelo mais doloroso, muitas vezes criar um serviço novo do zero até produção.
- Quem sai do caminho pode, mas assume a operação.
- Meça adoção voluntária e tempo até o primeiro deploy, não quantidade de recursos.

O fracasso típico é montar um portal bonito que ninguém pediu. Com poucos times, um modelo de repositório e uma boa CI já são a plataforma.

Agentes de código aumentam o valor disso: eles também precisam de comandos padronizados, ambientes descartáveis e limites seguros.

### Execução durável

Processos longos, como integrar um cliente ou rodar um agente por horas, sobrevivem mal a reinícios. Ferramentas de **execução durável** (Temporal, Restate, DBOS e serviços dos provedores) gravam o resultado de cada passo e **retomam de onde parou**.

```python trecho
# Pseudocódigo
def integrar_cliente(id):
    conta = passo("criar_conta", lambda: criar_conta(id))
    passo("enviar_contrato", lambda: enviar_contrato(conta))
    assinatura = aguardar_evento("assinado", prazo=dias(15))
    if not assinatura:
        passo("cancelar", lambda: cancelar(conta))
        return
    passo("liberar", lambda: liberar(conta))
```

A espera de 15 dias não ocupa processo algum. Em caso de queda, o código é **reexecutado**, e os passos concluídos devolvem o resultado gravado. Daí vêm duas regras:

1. O código entre os passos deve ser **determinístico**: hora atual, sorteio e rede só dentro de um passo.
2. Um passo pode rodar **mais de uma vez** se a queda ocorrer antes da gravação; faça-o tolerar repetição.

Alterar um fluxo com execuções em andamento exige versionamento.

### Pratique

Seu time mantém uma tabela com `status` e uma tarefa agendada que avança pedidos a cada minuto. Quando vale migrar para execução durável?

<details><summary>Resposta comentada</summary>

Enquanto forem três ou quatro estados e poucas exceções, a tabela é ótima: simples e consultável. Considere migrar quando surgirem prazos, repetições diferentes por passo, compensações, espera por eventos externos ou quando ninguém conseguir explicar o fluxo lendo o código. Antes, teste com **um** processo e avalie o custo de operar mais uma peça.

</details>

### Cartões

**P:** O que é um caminho pavimentado?
**R:** Um jeito pronto, seguro e opcional de criar e operar software, mantido pela plataforma interna.

**P:** Por que o código de um fluxo durável precisa ser determinístico?
**R:** Ele é reexecutado para recuperar o estado, e precisa seguir o mesmo caminho.

## Engenharia de dados para produtos de IA

Modelos são trocados em uma tarde; dados ruins ficam por anos. A vantagem duradoura costuma estar nos **seus dados** e nas **suas avaliações**.

### O caminho dos dados

```mermaid
%% Do dado bruto ao pronto para uso: cada etapa pode ser refeita a partir da anterior.
flowchart TD
  F([Fontes]) --> I[Ingestão]
  I --> B[(Bruto)]
  B --> T[(Tratado)]
  T --> P[(Pronto para uso)]
  P --> U[Painéis]
  P --> M[Modelos]
  P --> A[Agentes]
```

- **Bruto**: cópia fiel, que permite reprocessar.
- **Tratado**: tipos corretos, sem duplicatas, chaves conferidas.
- **Pronto**: com conceitos de negócio, como receita e cliente ativo.

**Lakehouse** é a combinação de arquivos abertos (Parquet) em armazenamento de objetos com um **formato de tabela**, como Apache Iceberg ou Delta Lake. O formato acrescenta transações, evolução de esquema e leitura de versões anteriores, e permite que vários motores usem a mesma tabela. Para volumes pequenos, um PostgreSQL ou o DuckDB resolvem com muito menos peças.

### Contratos de dados

Um acordo verificável entre quem produz e quem usa:

```yaml
tabela: vendas
dono: time-comercial
atualizacao: diaria, ate 06:00
campos:
  id_venda: {tipo: string, unico: true, nulo: false}
  valor_centavos: {tipo: inteiro, minimo: 0}
  moeda: {tipo: string, valores: [BRL, USD]}
mudanca_incompativel: aviso de 30 dias
```

Verifique na **CI do produtor**, antes da mudança, e não no painel quebrado do consumidor.

### Camada semântica

Se três painéis calculam "receita" de três formas, um agente que escreve SQL escolherá uma delas, com toda a confiança. Defina métricas **uma vez** e faça pessoas e agentes consultarem essa definição.

### Qualidade

Verifique **atualidade**, **volume**, **esquema**, **valores** e **origem** (de onde veio cada campo). Quando um teste falhar, pare a publicação: dado atrasado é melhor que dado errado.

### Pratique

Um agente responde perguntas de negócio em SQL e, às vezes, erra o faturamento em silêncio. O que melhorar primeiro, o prompt ou os dados?

<details><summary>Resposta comentada</summary>

Os dados. Dê ao agente poucas tabelas prontas e documentadas, e a métrica de faturamento já definida na camada semântica, em vez do banco inteiro. Mostre ao usuário a definição usada e o período. Monte perguntas com resposta conhecida e compare o **resultado**, não o texto do SQL. Use um acesso somente leitura, com limite de tempo e filtro por permissão. Só depois ajuste o prompt.

</details>

### Cartões

**P:** O que um formato como o Iceberg acrescenta a arquivos Parquet?
**R:** Transações, evolução de esquema e acesso a versões anteriores, para vários motores.

**P:** Onde verificar um contrato de dados?
**R:** Na CI de quem produz, antes de a mudança chegar aos consumidores.

**P:** Para que serve a camada semântica?
**R:** Definir cada métrica uma única vez, para pessoas e agentes usarem o mesmo cálculo.

## Computação confidencial e privacidade

Ciframos dados guardados e em trânsito, mas eles ficam abertos **durante o uso**. Quem controla a máquina pode lê-los. Quatro técnicas atacam esse problema, com premissas bem diferentes.

| Técnica | O que oferece | Em que você confia | Custo |
|---|---|---|---|
| Ambiente confiável (TEE) | Memória cifrada e isolada do operador | No fabricante do chip | Baixo |
| Computação multipartes | Resultado conjunto sem revelar entradas | Que as partes não conspirem além do limite | Alto em rede |
| Cifra homomórfica | Cálculo sobre dados cifrados | Na matemática | Muito alto |
| Privacidade diferencial | Limite ao que o **resultado** revela | Em quem adiciona o ruído | Perda de precisão |

As três primeiras protegem o **cálculo**; a última protege contra o que a **resposta** entrega. Costumam ser complementares.

### Atestação

Um ambiente isolado só ajuda se você souber *qual código* roda nele. Na atestação, o hardware assina uma medida do código carregado. O cliente a verifica e só então envia a chave dos dados. Sem verificar, a proteção é decorativa. Ataques por canais laterais continuam sendo o ponto fraco conhecido.

### Privacidade diferencial em um exemplo

Pergunta sensível, com sim ou não. Cada pessoa joga uma moeda: cara, responde a verdade; coroa, joga outra e responde o que sair. Ninguém sabe se um "sim" é verdadeiro, mas a proporção real é recuperável:

```
P(sim observado) = 0,5 × real + 0,25
real = 2 × observado − 0,5
```

O parâmetro **ε** mede quanto a resposta pode mudar por causa de uma pessoa. Aqui, um "sim" é três vezes mais provável de quem tem a resposta verdadeira "sim" (0,75 contra 0,25), logo ε = ln 3 ≈ 1,1. Cada consulta **gasta** orçamento: repetir a pergunta e tirar a média desfaz o ruído.

### Pratique

Três hospitais querem uma estatística conjunta sem compartilhar prontuários. O que você propõe?

<details><summary>Resposta comentada</summary>

Comece pelo mais simples: cada hospital calcula seu total e envia só **agregados**. Se até o total de cada um é sensível, use soma segura: cada hospital divide seu número em parcelas aleatórias, e só a soma geral faz sentido. Se grupos pequenos podem identificar alguém, acrescente ruído calibrado e um mínimo por grupo. Um ambiente confiável entra se o cálculo for complexo, como treinar um modelo. A cifra homomórfica seria a última opção. Base legal e finalidade continuam necessárias em todos os casos.

</details>

### Cartões

**P:** O que a atestação prova?
**R:** Qual código está rodando em um ambiente isolado, por uma medida assinada pelo hardware.

**P:** O que a privacidade diferencial limita?
**R:** Quanto o resultado publicado pode revelar sobre a presença ou o dado de uma pessoa.

## Software local-first

Na nuvem, o servidor guarda a verdade e o aparelho mostra uma cópia. No **local-first**, inverte-se: os dados vivem no aparelho, funcionam sem rede, e o servidor ajuda a sincronizar.

### Por que volta a importar

Modelos menores já rodam em aparelhos, as pessoas querem controle dos próprios dados, e uma interface que não espera a rede é perceptivelmente melhor. Para um agente, trabalhar em uma cópia local e propor a mudança depois também é um modelo natural.

### A dificuldade: juntar edições

Se duas pessoas editam sem conexão, é preciso convergir. As opções:

1. **Reenviar ao servidor**, que ordena e pode recusar. Simples, e o servidor protege as regras.
2. **CRDTs**: estruturas cuja fusão dá o mesmo resultado em qualquer ordem e com repetições.
3. **Perguntar à pessoa**, quando o significado está em jogo.

Convergir **não é** estar certo. Dois aparelhos podem concordar em um texto que ninguém queria, ou em uma agenda com duas reuniões na mesma sala. Regras globais, como unicidade e saldo, exigem coordenação.

### O que muda na arquitetura

- **Esquemas antigos nunca somem**: há aparelhos sem atualizar há um ano. Migre na leitura e preserve campos desconhecidos.
- **Revogar acesso** não apaga cópias já baixadas.
- **Histórico cresce** e precisa de compactação.
- **Suporte** é mais difícil: o estado está no aparelho do cliente.

### Pratique

Um aplicativo de vistoria funciona em locais sem sinal. Dois técnicos editam a mesma ficha. Projete a fusão.

<details><summary>Resposta comentada</summary>

Trate cada parte segundo seu significado. **Fotos e observações**: conjunto de itens com id único, só acrescenta. **Campos independentes**: fusão por campo, com registro de autor e hora. **O parecer final**, aprovado ou reprovado: nunca funda sozinho; mostre as duas versões a um responsável. **Número do laudo**: dado pelo servidor ao sincronizar, porque unicidade pede coordenação. A decisão por campo resolve mais que escolher uma biblioteca.

</details>

### Cartões

**P:** O que define software local-first?
**R:** Os dados principais vivem no aparelho e funcionam sem rede; o servidor apenas ajuda a sincronizar.

**P:** Convergência garante resultado correto?
**R:** Não. Garante só que todos cheguem ao mesmo estado, que pode violar uma regra de negócio.

## WebAssembly e capacidades

WebAssembly nasceu no navegador e virou um formato **portátil e isolado** para rodar código em servidores, na borda e como extensão de outros programas.

### O que o torna diferente

Um módulo não acessa nada por padrão: nem arquivo, nem rede, nem relógio. Ele recebe do hospedeiro funções específicas. É o modelo de **capacidades**: a permissão é um objeto que se entrega, não um nome que se consulta em uma lista.

```
Lista de acesso:  "este programa roda como ana; ana pode ler /dados"
Capacidade:       "este programa recebeu um leitor de /dados/entrada"
```

A diferença aparece quando um programa age a pedido de outro. Com listas, ele pode ser induzido a usar **a própria** autoridade em nome de quem não a tem. É o problema do *delegado confuso*, de 1988, que hoje reaparece em agentes de IA.

### Comparação

| | Processo | Contêiner | MicroVM | WebAssembly |
|---|---|---|---|---|
| Partida | Milissegundos | Décimos de segundo | Cerca de 0,1 s | Muito menos de 1 ms, se já compilado |
| Isolamento | Sistema operacional | Kernel compartilhado | Hardware | Verificação do código e do hospedeiro |
| Compatibilidade | Total | Alta | Alta | Limitada, em evolução |

O **modelo de componentes** define interfaces com tipos ricos entre módulos de linguagens diferentes, algo que bibliotecas nativas nunca resolveram bem.

### Onde usar

**Sim**: plugins de clientes, regras personalizadas, código gerado por IA com permissões mínimas, funções na borda. **Ainda não**: aplicações que dependem muito do sistema, de threads ou de bibliotecas nativas incomuns.

O isolamento não corrige a lógica: um módulo com erro de memória ainda corrompe **a própria** memória.

### Pratique

Seu produto deixará clientes enviarem código para transformar pedidos. Que limites você impõe?

<details><summary>Resposta comentada</summary>

Entrada e saída por uma interface tipada, sem rede nem disco. Teto de memória e de instruções, para que um laço infinito termine. Uma instância nova por execução ou por cliente, sem estado compartilhado. Saída validada como dado não confiável. Se um cliente pedir acesso à rede, entregue uma função que só chama destinos aprovados por ele, com limite de uso. E uma segunda barreira, como um processo com poucos privilégios, porque o ambiente de execução também pode ter falhas.

</details>

### Cartões

**P:** O que é segurança por capacidades?
**R:** O programa só faz o que os objetos de permissão recebidos permitem; não há autoridade implícita.

**P:** O que é o problema do delegado confuso?
**R:** Um programa com autoridade própria é induzido a usá-la em favor de quem não a tem.

## Identidade digital e proveniência

Quando voz, vídeo e texto convincentes ficam baratos, **parecer verdadeiro** deixa de ser evidência. A confiança migra para *de onde veio* e *quem atesta*.

### Três perguntas diferentes

1. **É uma pessoa autorizada?** Autenticação.
2. **Ela tem este atributo?** Credencial verificável.
3. **De onde veio este conteúdo?** Proveniência.

### Passkeys

A chave privada fica no aparelho ou no gerenciador, e a assinatura está ligada ao **domínio**. Um site falso não consegue pedir a credencial do verdadeiro: a resistência a phishing vem do protocolo, não da atenção da pessoa. O elo fraco passa a ser a **recuperação de conta**. Se o suporte redefine o acesso depois de uma ligação convincente, nada disso adianta.

### Credenciais verificáveis

Um emissor assina um atributo, a pessoa o guarda e o apresenta a quem precisar. Com **divulgação seletiva**, ela prova ser maior de idade sem mostrar a data de nascimento. Pontos difíceis: revogar sem rastrear o uso e evitar que diferentes sites correlacionem a mesma pessoa.

### Proveniência de conteúdo

O padrão **C2PA** anexa a imagens e vídeos um histórico assinado: que equipamento ou programa criou e o que foi alterado. Limites a conhecer:

- Prova **origem**, não verdade. Uma foto autêntica pode enganar pelo contexto.
- A ausência não prova falsidade: os metadados podem ser removidos.
- Detectores de conteúdo sintético erram e envelhecem; não os use como única prova contra alguém.

### Pratique

Um diretor "liga por vídeo" e pede uma transferência urgente. Que processo resiste a uma imitação perfeita?

<details><summary>Resposta comentada</summary>

Um que **não dependa de reconhecer a pessoa**. Pagamentos acima de um valor exigem aprovação de duas pessoas, com passkey, dentro do sistema. Conta de destino nova tem período de espera e confirmação por canal já cadastrado, nunca por contato informado na própria ligação. A regra vale para todos, e a direção declara isso publicamente, para que recusar um pedido urgente seja seguro para o funcionário. Treinar pessoas para notar defeitos no vídeo funciona até o próximo modelo.

</details>

### Cartões

**P:** Por que passkeys resistem a phishing?
**R:** A assinatura é ligada ao domínio verdadeiro; um site falso não consegue solicitá-la.

**P:** O que a proveniência de conteúdo não prova?
**R:** Que o conteúdo é verdadeiro. Ela atesta origem e alterações.

## Provas de programas com ajuda de IA

Verificar um programa por prova matemática sempre foi possível e quase sempre caro. A IA muda essa conta por um motivo elegante: **encontrar** uma prova é difícil, **conferir** é fácil e mecânico.

### Por que combinam

Um modelo pode errar muitas vezes ao propor provas. Um verificador pequeno e confiável rejeita as erradas. O resultado não depende de confiar no modelo. É um dos poucos usos de IA em que a alucinação custa só tempo.

```
especificação → modelo propõe código e prova → verificador → aceito
                          ▲                        │
                          └───── erro exato ◄──────┘
```

### Níveis de garantia

| Técnica | Garante | Esforço |
|---|---|---|
| Tipos | Ausência de certas classes de erro | Baixo |
| Contratos e testes gerados | Nenhum contraexemplo encontrado | Baixo a médio |
| Dafny, Verus | O código cumpre a especificação | Alto |
| Lean, Rocq, Isabelle | Teoremas gerais, com prova conferida | Muito alto |

Exemplo em Dafny:

```dafny
method Maximo(a: array<int>) returns (m: int)
  requires a.Length > 0
  ensures forall i :: 0 <= i < a.Length ==> a[i] <= m
  ensures exists i :: 0 <= i < a.Length && a[i] == m
```

Sem a segunda garantia, devolver um número enorme estaria "correto". **O risco se muda para a especificação.**

### O que continua fora

A prova vale para o que foi descrito, sob as premissas adotadas: compilador, hardware, bibliotecas. Desempenho, usabilidade e "era isso que a pessoa queria?" ficam de fora. Um agente também pode trapacear, enfraquecendo a especificação ou assumindo sem prova o que deveria demonstrar. Proteja a especificação contra alterações e proíba premissas novas.

### Pratique

Especifique uma função de ordenação. "O resultado está em ordem crescente" basta?

<details><summary>Resposta comentada</summary>

Não: devolver uma lista vazia satisfaz. É preciso também que o resultado seja uma **permutação** da entrada, com os mesmos elementos na mesma quantidade. Se importa a ordem entre iguais, acrescente a estabilidade. O exercício geral: para cada especificação, procure a implementação mais **preguiçosa ou maliciosa** que ainda a cumpre. Se ela for inútil, a especificação está incompleta.

</details>

### Cartões

**P:** Por que IA e verificação formal combinam?
**R:** Achar uma prova é difícil, mas conferi-la é mecânico; os erros do modelo são rejeitados pelo verificador.

**P:** Como testar uma especificação?
**R:** Procurando a implementação mais preguiçosa que a cumpre. Se for inútil, falta algo.

## Interação entre pessoas e agentes

Por décadas, o programa esperava comandos. Agora ele recebe **objetivos** e age por minutos ou horas. O desenho dessa relação é uma área nova.

### A ironia da automação

Lisanne Bainbridge observou em 1983: quanto mais se automatiza, mais a pessoa fica com as situações **raras e difíceis**, justamente sem a prática que a rotina dava. Vale para pilotos e vale para quem revisa o trabalho de agentes. Pedir atenção constante a algo quase sempre certo não funciona.

### Princípios

1. **Combine a autonomia por tipo de ação**, não um nível único. Reversível e barato: faz. Caro ou irreversível: pergunta.
2. **Mostre a consequência**, não a intenção. "Excluir 1.204 registros de clientes ativos" ajuda; "limpar dados" não.
3. **Torne desfazer** melhor que aprovar. Um bom desfazer vale mais que dez confirmações.
4. **Exponha a incerteza no ponto exato**: "não encontrei o contrato de 2024; usei o de 2023".
5. **Permita interromper** sem perder o que já foi feito.
6. **Deixe rastros revisáveis** em segundos, com as evidências ligadas a cada afirmação.

### Medir

Satisfação engana: pessoas gostam de respostas confiantes. Meça **confiança calibrada**: elas aceitam quando está certo e rejeitam quando está errado? Insira erros conhecidos em um teste e veja quantos passam. Conte também o tempo de **revisar e corrigir**, não só o de gerar.

### Pratique

Um agente concilia faturas e acerta 98%. A pessoa aprova cada uma com um clique. O que vai acontecer, e o que você muda?

<details><summary>Resposta comentada</summary>

Em poucos dias ela aprovará sem ler, e os 2% passarão com a assinatura dela. Mudança: aprovar automaticamente as que passam em regras exatas, como valor, pedido e fornecedor iguais; levar à pessoa só as **divergentes**, com a diferença destacada; sortear uma pequena amostra das automáticas para auditoria; e inserir casos com erro conhecido para medir a atenção. O trabalho passa de carimbar cem para decidir cinco.

</details>

### Cartões

**P:** Qual é a ironia da automação?
**R:** A pessoa fica com os casos raros e difíceis, sem a prática que a rotina automatizada dava.

**P:** O que é confiança calibrada?
**R:** Aceitar a saída quando está certa e rejeitá-la quando está errada, em vez de confiar sempre ou nunca.

## IA no mundo físico

Robôs, veículos, fábricas e redes de energia unem software, modelos e **física**. Não existe voltar a versão de um braço que já bateu.

### O que muda

- **Tempo é correção.** Uma resposta certa atrasada é errada. O pior caso importa mais que a média.
- **O mundo não pausa.** Falhar pode exigir uma ação segura, e parar nem sempre é a mais segura.
- **Os dados são caros**, e os casos perigosos são raros.
- **Simulação difere da realidade** em atrito, luz e desgaste.

### Arquitetura em camadas de tempo

```mermaid
%% Camadas por tempo de resposta: o supervisor, simples e verificável, filtra o que a parte aprendida propõe.
flowchart TD
  P[Planejar, em segundos: modelo grande] -->|objetivos| D[Decidir, em 100 ms: política aprendida]
  D -->|comandos propostos| S[Supervisor de segurança: regras simples]
  S -->|comandos permitidos| C[Controlar, em 1 ms: controle clássico]
  S -.->|fora do limite| R[Controlador simples assume]
  R --> C
```

A peça central é o **supervisor**: pequeno, separado e verificável, ele limita velocidade, força e espaço. Se o módulo aprendido propõe algo fora do limite, assume um controlador simples e confiável. Assim, a segurança não depende de provar nada sobre a rede neural. É o mesmo princípio dos agentes digitais: **limites fora do modelo**.

### Realimentação

Um controlador mede o erro e corrige. Corrigir com informação **atrasada** faz oscilar: é o chuveiro que demora a esquentar. O mesmo ocorre em escala automática de servidores e em ciclos de agentes. Reduza o atraso, diminua a força da correção ou espere o efeito antes de agir de novo.

### Segurança digital vira segurança física

Em redes industriais, disponibilidade e segurança das pessoas vêm primeiro. Varreduras comuns podem travar equipamentos antigos: teste em bancada, com o operador junto. Separe redes e nunca deixe que a proteção física dependa só de software conectado.

### Pratique

Um robô de armazém perde a conexão com o servidor que planeja rotas. O que ele deve fazer?

<details><summary>Resposta comentada</summary>

O supervisor é **local**, então os limites e a detecção de obstáculos continuam. A ação depende do estado: carregando algo suspenso, concluir a descida; em corredor de emergência, sair dele até um ponto seguro conhecido; nos demais casos, parar com sinalização. Permita terminar o trecho já autorizado, com prazo. Ao voltar a rede, o servidor confere a posição real antes de dar novas rotas. E teste a queda de **todos** ao mesmo tempo, porque cem robôs parando juntos podem bloquear uma saída.

</details>

### Cartões

**P:** Qual o papel do supervisor de segurança em um sistema com IA física?
**R:** Limitar comandos com regras simples e verificáveis, sem depender do modelo aprendido.

**P:** Por que a realimentação com atraso causa oscilação?
**R:** A correção se baseia em informação velha e continua sendo aplicada depois que já fez efeito.
