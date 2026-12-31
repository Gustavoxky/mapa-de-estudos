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

Em 30 de dezembro de 2026, o NIST publicou um calendário mais curto, que substitui o de 2030 e 2035. Curvas menores que 384 bits, como P-256 e Ed25519, estão **desaconselhadas já** e ficam **proibidas depois de 2027**. RSA e curvas maiores ficam desaconselhados depois de 2028, e está planejado proibi-los **depois de 2032**.

O motivo não foi só o computador quântico. Laboratórios de IA acharam fraquezas, ainda não publicadas, em parte da criptografia atual. O caso está explicado na trilha Pesquisa e criação, da aula 11 em diante. Fornecedores do mundo todo tendem a acompanhar.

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

## Medir o efeito dos agentes na equipe

Daqui até o fim da trilha, o nível é **avançado**: cada aula pega um tema das anteriores e o leva até a decisão de engenharia. As datas e os estudos citados foram conferidos em 31 de dezembro de 2026. São justamente a parte que envelhece: antes de decidir por eles, confira de novo.

### O que se sabe, com as ressalvas

Em 2025, o instituto METR sorteou 246 tarefas reais entre "com IA" e "sem IA", com 16 pessoas muito experientes nos próprios repositórios. Com IA, elas levaram **19% mais tempo**. Depois do estudo, ainda achavam que tinham sido 20% mais rápidas.

O resultado envelheceu, e o próprio instituto diz isso. Em fevereiro de 2026, novos dados apontaram na direção contrária, para ganho de velocidade, mas com intervalos que ainda incluíam efeito nenhum. Os autores os chamaram de evidência muito fraca, por um motivo revelador: muita gente já se recusava a trabalhar sem IA, ou deixava fora do sorteio tarefas que não queria fazer sem ela.

O que ficou de pé não é o número. É a **distância entre sentir e medir**: cerca de 40 pontos.

O relatório DORA de 2025, uma pesquisa com quase 5 mil profissionais, achou a adoção de IA associada a **mais entrega** e a **menos estabilidade**. A imagem que os autores usam é a do amplificador: a IA aumenta o que já existe, de bom e de ruim. É associação, e não prova de causa.

### Por que acelerar uma etapa pode não acelerar nada

Escrever código é uma etapa de uma fila. Se a próxima é revisão, e ela já estava cheia, produzir mais só aumenta a espera:

```python
import random

def simular(por_dia, horas_de_revisao, retrabalho, dias=250, capacidade=16):
    """Devolve entregas por dia e a espera média, em dias, na fila de revisão."""
    r = random.Random(3)
    fila, prontas, esperas = [], 0, []
    for dia in range(dias):
        chegam = int(por_dia) + (r.random() < por_dia % 1)
        fila += [dia] * chegam
        horas = capacidade
        while fila and horas >= horas_de_revisao:
            horas -= horas_de_revisao
            entrou = fila.pop(0)
            if r.random() < retrabalho:
                fila.append(dia)                    # volta para o fim da fila
            else:
                prontas += 1
                esperas.append(dia - entrou)
    return prontas / dias, sum(esperas) / len(esperas), len(fila)

for nome, args in {
    "antes":                          (6, 2.0, 0.10),
    "agentes, revisão igual":         (12, 2.0, 0.10),
    "agentes, mudanças maiores":      (12, 2.6, 0.20),
    "agentes, revisão por risco":     (12, 1.0, 0.10),
}.items():
    entregas, espera, sobra = simular(*args)
    print(f"{nome}: {entregas:.1f} por dia, espera de {espera:.1f} dias, {sobra} na fila")
```

Dobrar a produção sem mexer na revisão rendeu pouco e criou uma fila que não para de crescer. Com mudanças maiores e mais retrabalho, a equipe entrega **menos do que antes**, com todos se sentindo mais produtivos. O ganho aparece quando a etapa seguinte muda junto.

"Revisão por risco" não é revisar com pressa. É decidir o que uma pessoa **não** precisa ler, porque testes, tipos e limites já garantem, e gastar o tempo no resto: autorização, dados, dinheiro, contratos entre serviços.

### Medir na sua equipe

1. **Escolha o resultado**, e não a atividade. Tempo do pedido até a produção, falhas causadas por mudanças, retrabalho em 30 dias. Linhas e número de mudanças sobem sozinhos.
2. **Sorteie, quando der.** Durante seis semanas, tarefas parecidas entram por sorteio em "com agente" e "sem". Sorteie **depois** de estimar.
3. **Registre quem desistiu do sorteio** e por quê. Foi isso que estragou o estudo de 2026.
4. **Meça a dívida que chega depois**: quantas pessoas conseguem explicar aquele módulo sem abrir o agente?
5. **Combine antes o que muda a decisão.** Se nenhum resultado mudaria o plano, não gaste seis semanas.

Com equipes pequenas, o intervalo será largo. Diga isso, em vez de anunciar a média.

### Pratique

A diretoria quer comunicar: "com IA, estamos 40% mais produtivos". A base é uma pesquisa interna e o número de mudanças integradas. Você precisa revisar o texto.

<details><summary>Resposta comentada</summary>

As duas fontes têm defeitos conhecidos. A pesquisa mede sensação, que já errou por 40 pontos. O número de mudanças é atividade, e os agentes o aumentam por si só. Não responda só com a crítica: traga o que daria para afirmar. "As pessoas relatam economia de tempo; o tempo do pedido até a produção passou de 9 para 8 dias; as falhas por mudança subiram de 4% para 6%." É menos vistoso e resiste a uma pergunta. Aponte também o risco prático: um número público de 40% vira meta de orçamento, e alguém vai propor cortar 40% da equipe com base em uma pesquisa de opinião. Ofereça um prazo curto para um número melhor, e diga qual será.

</details>

### Cartões

**P:** O que o estudo do METR de 2025 mostrou de mais durável?
**R:** A distância entre sentir e medir. As pessoas foram 19% mais lentas e acreditavam ter sido 20% mais rápidas.

**P:** Agentes dobraram a produção de código, mas as entregas quase não subiram. Onde olhar?
**R:** Na etapa seguinte, em geral a revisão. Se ela já estava cheia, só a fila cresce.

**P:** Por que o número de mudanças integradas é uma medida ruim do efeito da IA?
**R:** É atividade, e os agentes a aumentam sozinhos. Meça tempo até a produção, falhas e retrabalho.

**P:** O que registrar em um experimento interno além dos resultados?
**R:** Quem saiu do sorteio e por quê. A desistência seletiva distorce a comparação.

## Agir em nome de alguém

A aula Segurança de agentes de IA disse que a permissão efetiva é a **interseção** entre pessoa e agente. Aqui está como isso se constrói, quando o agente chama um serviço, que chama outro.

### Personificar ou representar

A norma RFC 8693, de troca de tokens, separa dois casos:

- **Personificação**: o agente recebe um token em que ele **é** a Ana. O serviço não tem como saber que havia um agente.
- **Delegação**: o token diz que o assunto é a Ana e que **quem age** é o agente. São duas identidades, e as duas chegam ao destino.

A segunda usa um campo chamado `act`, de *actor*. Quando há uma corrente, ele se aninha:

```json
{
  "sub": "ana",
  "aud": "https://estoque.interno",
  "scope": "estoque:ler",
  "exp": 1798761600,
  "act": { "sub": "servico-pedidos", "act": { "sub": "agente-compras" } }
}
```

Quem age agora é o serviço de pedidos; antes dele, o agente. Um detalhe da norma derruba muita implementação: só o agente **atual** serve para decidir acesso. Os anteriores são informação, útil para auditoria.

### Repassar o token é a falha

O atalho comum é o servidor receber o token do agente e usá-lo, igual, na chamada seguinte. A especificação de autorização do MCP proíbe isso, e exige três coisas:

1. O cliente pede o token **para um destino**, com o parâmetro `resource`.
2. O servidor **recusa** tokens cujo destino não seja ele.
3. O servidor **não repassa** o token recebido. Para chamar outro serviço, obtém o próprio.

Sem isso, um servidor de ferramentas qualquer, instalado para consultar o clima, recebe um token que também abre o seu repositório.

```mermaid
%% Cada salto tem um token novo, com destino próprio e escopo menor. Nenhum token atravessa dois serviços.
flowchart TD
  U([Ana autoriza]) --> A[Agente]
  A -->|"destino: pedidos"| P[Pedidos]
  P -->|troca| T[Emissor de tokens]
  T -->|"destino: estoque, só leitura"| E[Estoque]
```

### Trocar, sempre para menos

```python
def trocar(token, ator, destino, pedido, politica):
    """Emite um token novo para `destino`. O escopo só pode diminuir."""
    if token["aud"] != ator:
        raise PermissionError(f"token era para {token['aud']}, e não para {ator}")
    permitido = politica.get((ator, destino), set())
    escopo = token["scope"] & pedido & permitido
    if not escopo:
        raise PermissionError(f"{ator} não pode {sorted(pedido)} em {destino}")
    return {"sub": token["sub"], "aud": destino, "scope": escopo,
            "validade": min(token["validade"], 300),       # segundos
            "act": {"sub": ator, "act": token.get("act")}}

def corrente(token):
    atores, atual = [], token.get("act")
    while atual:
        atores.append(atual["sub"])
        atual = atual.get("act")
    return " por ".join([*atores, token["sub"]])

politica = {("agente", "pedidos"): {"ler", "comprar"}, ("pedidos", "estoque"): {"ler"}}
inicial = {"sub": "ana", "aud": "agente", "scope": {"ler", "comprar", "apagar"}, "validade": 3600}

t1 = trocar(inicial, "agente", "pedidos", {"ler", "comprar"}, politica)
t2 = trocar(t1, "pedidos", "estoque", {"ler", "comprar"}, politica)
print(sorted(t1["scope"]), "|", corrente(t1))
print(sorted(t2["scope"]), "|", corrente(t2))
try:
    trocar(t1, "agente", "estoque", {"ler"}, politica)
except PermissionError as erro:
    print("recusado:", erro)
```

A Ana pode apagar. O agente nunca pôde, e por isso nenhum token da corrente carrega essa permissão, seja qual for o texto que o agente leia.

### O que o escopo não resolve

"Pode comprar" não diz **quanto**, nem **de quem**. Limites por valor, fornecedor e frequência ficam em quem executa a ação, como regra de negócio. E para o que não tem volta, a aprovação da pessoa deve estar presa **àquela** ação: valor, destino e prazo curto. Uma aprovação genérica vira uma credencial.

### Revogar

Ana sai da empresa às 14h. O que ainda funciona às 14h10? Tokens curtos respondem quase tudo: no pior caso, cinco minutos. Restam os trabalhos longos. Um agente que roda por seis horas precisa **renovar**, e a renovação é o ponto em que a saída da Ana aparece. Agentes agendados, sem pessoa presente, têm identidade própria, dono com nome e revisão com data.

### Pratique

Uma auditoria pergunta: "quem apagou o cadastro do cliente 812?". O registro diz "ana". Ela afirma que não foi. O que faltou, e em que lugares?

<details><summary>Resposta comentada</summary>

Faltou registrar as **duas** identidades. O agente personificou a Ana, e a informação se perdeu na origem: nenhum serviço adiante consegue recuperá-la. Corrija a emissão, com delegação, e o registro, que deve guardar assunto, corrente de agentes, o identificador da execução e a aprovação, se houve. Com a execução, você chega ao que o agente leu antes de decidir, e pode descobrir se foi um pedido da Ana, um erro ou uma instrução plantada em um documento. Repare em outra pergunta: por que o agente **podia** apagar? Se a tarefa era consultar, a permissão não devia existir na corrente. Quanto à Ana, o registro atual não prova nada contra ela, e é importante dizer isso com todas as letras.

</details>

### Cartões

**P:** Qual a diferença entre personificação e delegação em tokens?
**R:** Na personificação, o agente aparece como a pessoa. Na delegação, o token carrega as duas identidades.

**P:** Em uma corrente de agentes no token, qual deles decide o acesso?
**R:** Só o atual, junto com o assunto. Os anteriores servem para auditoria.

**P:** Por que um servidor MCP não pode repassar o token que recebeu?
**R:** O token foi emitido para ele. Repassado, dá ao próximo serviço um acesso que ninguém autorizou.

**P:** O que acontece com o escopo a cada troca de token?
**R:** Só pode diminuir: é a interseção do recebido, do pedido e da política.

## Anatomia de um ataque à cadeia

Em setembro de 2025, um programa que se copiava sozinho comprometeu mais de 500 pacotes do npm. Ficou conhecido como Shai-Hulud. Vale estudá-lo porque ele encadeou fraquezas comuns, e nenhuma delas era uma falha do código das vítimas.

### O ciclo

1. Uma pessoa mantenedora perde a credencial.
2. Sai uma versão nova, legítima na aparência, com código que roda ao ser instalada.
3. Em cada máquina, o código procura credenciais: do GitHub, de nuvem, do próprio registro de pacotes.
4. Publica o que achou em um repositório público.
5. Com a credencial de publicação de **mais uma** pessoa, publica versões contaminadas dos pacotes dela. Volta ao passo 2.

O passo 5 muda a escala: o alcance deixa de depender do atacante. Do lado de quem se defende, basta quebrar **um** elo, e cada controle quebra um diferente.

### Quanto cada controle reduz

```python
import random

def alcance(n=3000, espera=0, com_script=1.0, com_token=0.30, detecta=8, sementes=30):
    """Pacotes contaminados até a retirada, em média. Cada passo é uma hora."""
    total = 0
    for s in range(sementes):
        r = random.Random(s)
        dependentes = [[r.randrange(n) for _ in range(6)] for _ in range(n)]
        ruins, novos = {0}, [0]
        for hora in range(detecta):
            if hora < espera:                       # ninguém instala versão tão nova
                continue
            proximos = []
            for p in novos:
                for d in dependentes[p]:
                    instala_e_roda = r.random() < com_script
                    if d not in ruins and instala_e_roda and r.random() < com_token:
                        ruins.add(d)
                        proximos.append(d)
            novos = proximos
        total += len(ruins)
    return total / sementes

print(f"sem controles:                       {alcance():.0f} pacotes")
print(f"metade não roda scripts ao instalar: {alcance(com_script=0.5):.0f}")
print(f"menos credenciais longas:            {alcance(com_token=0.10):.0f}")
print(f"detecção em 4 horas:                 {alcance(detecta=4):.0f}")
print(f"todos esperam 24 horas:              {alcance(espera=24):.0f}")
```

É um modelo de brinquedo, com números inventados, mas a forma é real. Quando cada pacote contamina, em média, **menos de um** outro, a propagação morre sozinha. Você não precisa chegar a zero.

A espera funciona porque versões maliciosas costumam ser descobertas em horas ou dias. Tem um custo: correções de segurança também esperam. Tenha um caminho rápido, com aprovação, para elas. E ela depende de alguém instalar antes e olhar.

### Publicar sem segredo guardado

A publicação confiável do npm troca a credencial longa por uma identidade da CI. O registro sabe que o pacote só pode vir **daquele** repositório e **daquele** fluxo, e emite uma credencial de minutos. Para pacote público, em repositório público, no GitHub Actions ou no GitLab, a prova de origem sai junto, sem pedir.

Limites a conhecer:

- Ela não protege se alguém consegue **alterar o fluxo**. Proteja a branch e o arquivo do fluxo, com revisão.
- Só vale se o caminho antigo for **fechado**: proíba tokens nas configurações do pacote.
- Instalar dependências privadas ainda pede um token, só de leitura.

### O aviso virou obrigação

Desde 11 de setembro de 2026, o Regulamento de Ciberresiliência da União Europeia obriga fabricantes de produtos com elementos digitais a avisar sobre vulnerabilidades **exploradas ativamente** e incidentes graves:

- alerta inicial em até **24 horas** depois de saber;
- notificação completa em até **72 horas**;
- relatório final em até **14 dias depois da correção disponível**, no caso de vulnerabilidade; ou **um mês depois da notificação**, no caso de incidente.

As demais obrigações principais valem a partir de 11 de dezembro de 2027. Projetos de código aberto sem exploração comercial ficam, em geral, de fora, mas uma empresa que os põe no próprio produto responde por ele. Alcança quem **vende** na Europa, de onde for. Confirme o seu caso com quem entende de direito.

Repare no efeito sobre a engenharia: 24 horas contam a partir de **saber**. Se ninguém de plantão sabe quem decide, o prazo acaba em uma troca de mensagens.

### Pratique

São 18h de sexta. Uma dependência indireta sua aparece em uma lista de versões contaminadas, publicada às 9h. A CI instalou essa versão às 11h, em três projetos. Escreva a primeira hora.

<details><summary>Resposta comentada</summary>

**Primeiros 10 minutos**: congele publicações e a CI, para nada novo sair nem entrar. Nomeie quem conduz e quem escreve. **Até 30**: descubra o que a CI alcançava às 11h, em cada um dos três projetos: tokens de publicação, chaves de nuvem, segredos de implantação. Comece a trocá-los, a partir de uma máquina que **não** instalou a versão, pelo que permite publicar, porque é o que espalha. **Até 45**: procure uso desses segredos desde as 11h, repositórios criados, versões suas publicadas que ninguém reconhece. Se publicou algo contaminado, você agora é o passo 5 para outras pessoas, e avisar é urgente. **Até 60**: máquinas de desenvolvimento que instalaram depois das 9h, e quem precisa saber: jurídico, por causa dos prazos, e clientes. Guarde os registros **antes** de destruir os ambientes. O erro clássico é começar removendo o pacote: dá sensação de progresso, e a credencial já saiu há sete horas.

</details>

### Cartões

**P:** O que fez o ataque ao npm de 2025 se espalhar sozinho?
**R:** Ele usava a credencial de publicação de cada vítima para contaminar os pacotes dela.

**P:** O que a publicação confiável elimina?
**R:** A credencial de publicação guardada. O registro aceita só a identidade de um repositório e de um fluxo.

**P:** Quais são os prazos de aviso do Regulamento de Ciberresiliência?
**R:** 24 horas para o alerta, 72 para a notificação e, depois, um relatório final.

**P:** Qual o custo de esperar dias antes de adotar versões novas?
**R:** Correções de segurança também esperam. É preciso um caminho rápido e aprovado para elas.

## Certificados de 47 dias e a troca de algoritmos

Duas mudanças parecem separadas: certificados cada vez mais curtos e criptografia pós-quântica. As duas exigem a mesma capacidade, **trocar criptografia sem projeto e sem susto**. A primeira tem data marcada e serve de treino para a segunda.

### O calendário

A validade máxima de certificados públicos de TLS está caindo:

- desde 15 de março de 2026, **200 dias**;
- a partir de 15 de março de 2027, **100 dias**;
- a partir de 15 de março de 2029, **47 dias**, com a validação do domínio valendo só 10.

A Let's Encrypt anda antes disso. Seu perfil padrão passa a emitir certificados de 64 dias em 10 de fevereiro de 2027, e de 45 em 16 de fevereiro de 2028.

### O que quebra é a margem

Um processo manual que falha uma vez a cada cinquenta parece bom com renovação anual. Veja o que a frequência faz com ele, e o que muda ao tentar de novo:

```python
def renovacoes(validade, fracao=2/3):
    return 365 / (validade * fracao)

def expirados(validade, certificados, falha, tentativas):
    """Certificados que vencem por ano, com tentativas independentes."""
    return certificados * renovacoes(validade) * falha ** tentativas

for validade in (398, 200, 100, 47):
    n = 300 * renovacoes(validade)
    print(f"{validade} dias: {n:,.0f} renovações por ano | "
          f"uma tentativa: {expirados(validade, 300, .02, 1):.0f} vencidos | "
          f"três: {expirados(validade, 300, .02, 3):.3f}")
```

Renovar a dois terços da validade deixa, com 47 dias, cerca de **16 dias** para perceber e corrigir. É bastante para quem tem alerta e pouco para quem depende de alguém voltar de férias.

Mas a conta supõe falhas **independentes**, e elas não são. Um DNS mal configurado falha nas três tentativas e em todos os certificados. Por isso o alerta precisa olhar o que está **no ar**: conecte de fora, leia a data do certificado servido e avise quando passar do ponto em que já devia ter sido trocado. "A tarefa rodou" não diz isso: o certificado pode ter sido renovado, e o servidor nunca recarregado.

### Onde moram os esquecidos

Os servidores web já estão automatizados. O problema aparece em balanceadores antigos, equipamentos de rede, integrações em que o parceiro **fixou** o certificado, aplicativos móveis com a chave gravada e aquele serviço interno exposto por engano. Os registros públicos de **transparência de certificados** listam tudo o que foi emitido para os seus domínios. Comece o inventário por eles, e não por uma planilha.

Fixar certificado ou chave intermediária em cliente que você não atualiza é uma falha com data marcada.

### A migração pós-quântica como programa

Na troca de chaves, a mudança já aconteceu em boa parte: no fim de outubro de 2025, a Cloudflare informou que a maioria do tráfego humano que recebia usava o modo híbrido. Muitas vezes basta atualizar bibliotecas e **conferir** o que é negociado.

Nas assinaturas, o caminho é mais longo. Elas são grandes, os certificados públicos ainda dependem de padrões e de navegadores, e as raízes de confiança duram décadas.

Em dezembro de 2026, esse caminho ganhou pressa. O Chrome anunciou que, a partir de **15 de março de 2027**, pretende mostrar um aviso de página inteira se a cadeia pública tiver uma autoridade com P-256. É a mesma data em que a validade cai para 100 dias. Confira os **intermediários**, e não só o seu certificado, e peça uma cadeia com P-384 ou RSA. A trilha Pesquisa e criação conta o que houve.

Uma ordem que funciona:

1. **Medir** no tráfego real: que versão de TLS e que grupo cada conexão negocia? Isso acha clientes que nenhum inventário conhece.
2. **Ligar o híbrido** na borda, com queda controlada para o antigo, e acompanhar falhas de conexão. Mensagens maiores já derrubaram equipamentos que supunham um único pacote.
3. **Dado de vida longa** em seguida: túneis, cópias de segurança, arquivos.
4. **Exigir em contrato** o plano de cada fornecedor, com data.
5. **O que sai de fábrica** agora e vive quinze anos: a verificação de atualização precisa aceitar um segundo algoritmo desde já.

### Agilidade, na prática

Agilidade não é aceitar qualquer algoritmo. Um sistema que negocia tudo pode ser empurrado para o pior. É ter **uma lista curta, versionada**, com o algoritmo gravado junto de cada dado cifrado, e um ensaio de troca por ano. A pergunta de teste: *quanto tempo leva trocar a chave e o algoritmo deste sistema, em produção?* Se ninguém sabe, a resposta é "um projeto".

### Pratique

Um parceiro bancário exige receber o certificado novo por e-mail 30 dias antes de cada troca, para fixá-lo do lado dele. Vocês trocam uma vez por ano. O que você propõe, e quando?

<details><summary>Resposta comentada</summary>

Agora, porque o prazo de 100 dias começa em 15 de março de 2027, e bancos planejam em trimestres. Com 47 dias, o aviso de 30 consome quase toda a validade: o processo é impossível, e não só chato. Entenda o que ele quer proteger: provavelmente garantir que fala com vocês e com mais ninguém. Há opções melhores. Ele pode confiar em uma **autoridade** e no nome, em vez de no certificado exato. Podem usar uma autoridade **privada** para essa ligação, combinada entre os dois, com a validade que quiserem, já que os limites valem para certificados públicos. Ou fixar a **chave**, e não o certificado, com uma segunda já cadastrada para a troca. Leve a proposta com a data e um teste no ambiente de homologação. E procure quem mais tem esse arranjo: raramente é um só.

</details>

### Cartões

**P:** Qual a validade máxima de um certificado público de TLS a partir de março de 2027? E de 2029?
**R:** 100 dias, e depois 47.

**P:** Por que monitorar a tarefa de renovação não basta?
**R:** O certificado pode ter sido renovado e não carregado. Leia de fora a data do que está sendo servido.

**P:** Qual a melhor fonte inicial para um inventário de certificados públicos?
**R:** Os registros de transparência de certificados, que listam o que foi emitido para os seus domínios.

**P:** Agilidade criptográfica é aceitar muitos algoritmos?
**R:** Não. É uma lista curta e versionada, com o algoritmo gravado junto do dado e troca ensaiada.

## Um fluxo durável por dentro

A aula Plataformas internas e execução durável mostrou o que essas ferramentas fazem. Construir uma versão mínima mostra **por que** elas impõem regras estranhas e onde elas quebram.

### O motor em trinta linhas

A ideia inteira: guardar o resultado de cada passo em um diário, em ordem. Depois de uma queda, rodar a função **desde o início**; os passos já gravados devolvem o resultado guardado, sem executar.

```python
class Queda(Exception): pass
class Divergiu(Exception): pass

class Contexto:
    def __init__(self, diario, cair_apos=None):
        self.diario, self.posicao, self.cair_apos = diario, 0, cair_apos

    def passo(self, nome, funcao):
        i, self.posicao = self.posicao, self.posicao + 1
        if i < len(self.diario):                        # já aconteceu: só devolve
            gravado, valor = self.diario[i]
            if gravado != nome:
                raise Divergiu(f"no passo {i}, o diário tem '{gravado}' e o código pede '{nome}'")
            return valor
        valor = funcao()
        if self.cair_apos == i:                         # fez, e caiu antes de gravar
            raise Queda(nome)
        self.diario.append((nome, valor))
        return valor

efeitos = []
def cobrar(chave):
    efeitos.append(chave)
    return "pago"

def pedido(ctx):
    numero = ctx.passo("numerar", lambda: 812)
    ctx.passo("cobrar", lambda: cobrar(f"pedido-{numero}"))
    return ctx.passo("enviar", lambda: "enviado")

diario = []
try:
    pedido(Contexto(diario, cair_apos=1))
except Queda as q:
    print("caiu em", q, "| diário:", diario)
print(pedido(Contexto(diario)), "| cobranças feitas:", efeitos)
```

A numeração não se repetiu, porque estava gravada. A cobrança aconteceu **duas vezes**: a queda veio entre fazer e gravar. Nenhuma ferramenta elimina essa janela, porque o efeito está em outro sistema. O que resolve é a chave: as duas tentativas levam `pedido-812`, e quem cobra descarta a segunda. Ela precisa ser igual nas duas, então não pode ser sorteada fora de um passo.

### A regra do determinismo

Se o código entre os passos olhar o relógio e tomar outro caminho na segunda vez, o diário não combina com o que ele pede. O motor acima detecta a diferença pelo nome. Sem essa conferência, ele devolveria o resultado de **outro** passo, e o erro apareceria longe dali.

### Mudar o código com fluxos em andamento

Este é o problema que mais surpreende em produção. Há 4 mil pedidos no meio do caminho, e você precisa incluir uma análise de fraude antes da cobrança:

```python trecho
def pedido_novo(ctx):
    numero = ctx.passo("numerar", lambda: 812)
    ctx.passo("analisar", lambda: "ok")
    ctx.passo("cobrar", lambda: cobrar(f"pedido-{numero}"))
    return ctx.passo("enviar", lambda: "enviado")

try:
    pedido_novo(Contexto([("numerar", 812), ("cobrar", "pago")]))
except Divergiu as erro:
    print(erro)
```

```
no passo 1, o diário tem 'cobrar' e o código pede 'analisar'
```

Três saídas, da mais simples para a mais trabalhosa:

1. **Versões lado a lado.** Fluxos antigos terminam no código antigo, e novos começam no novo. Ideal quando duram horas.
2. **Marca no diário.** O código pergunta "este fluxo já passou daqui na versão antiga?", e a resposta fica gravada. Necessária quando duram meses. As marcas se acumulam, e alguém precisa remover as vencidas.
3. **Encerrar e recomeçar** de um ponto conhecido, com o estado resumido.

Decida qual delas usará **antes** do primeiro fluxo em produção. E teste: guarde diários reais, sem dados pessoais, e rode o código novo contra eles na CI. É o teste que mais evita incidentes aqui.

### O diário cresce

Reexecutar custa proporcionalmente ao tamanho do histórico. Um agente que roda por dias, com milhares de passos, fica lento para retomar. Resuma: a cada tantos passos, encerre com um estado compacto e comece outro fluxo a partir dele. E guarde **referências** a arquivos grandes, não o conteúdo. O diário é também uma cópia de dados pessoais, com prazo e direito de exclusão.

### Agentes como fluxos

Uma chamada a um modelo não é determinística: por isso é um **passo**, e a resposta fica gravada. Ao retomar, o agente não "pensa" de novo, e segue da mesma resposta. Cada ferramenta é outro passo, com chave própria. E a espera pela aprovação de uma pessoa é só um evento que pode levar três dias, sem nada rodando.

### Pratique

Um fluxo envia um e-mail de cobrança, espera sete dias e, sem pagamento, suspende a conta. O código usa a hora atual para calcular o fim do prazo. O servidor reinicia no quinto dia. O que acontece com a conta?

<details><summary>Resposta comentada</summary>

Se a hora é lida fora de um passo, a reexecução calcula o prazo a partir do **quinto** dia, e a suspensão só vem no décimo segundo. Se houver reinícios toda semana, nunca vem, e ninguém recebe um erro: o sintoma é receita que não entra. O conserto é ler a hora em um passo, ou usar o temporizador da ferramenta, que grava o vencimento. Há um segundo problema no mesmo fluxo: a pessoa pode pagar às 23h59 do sétimo dia, e a confirmação chegar à 0h05. Antes de suspender, consulte o estado atual do pagamento em um passo, e faça a suspensão ser fácil de desfazer. Em teste, adiante o relógio e provoque um reinício em **cada** ponto, e não só no meio.

</details>

### Cartões

**P:** Como um motor de execução durável retoma um fluxo depois de uma queda?
**R:** Reexecuta a função do início, devolvendo os resultados gravados dos passos já feitos.

**P:** Execução durável garante que cada efeito aconteça uma única vez?
**R:** Não. Se cair entre fazer e gravar, o passo se repete. Use uma chave estável no destino.

**P:** O que acontece ao inserir um passo no meio de um fluxo com execuções em andamento?
**R:** O diário antigo não combina com o código novo. É preciso versão paralela, marca ou recomeço.

**P:** Como uma chamada a um modelo entra em um fluxo durável?
**R:** Como um passo. A resposta fica gravada, e a retomada segue dela em vez de gerar outra.

## Caso resolvido: um plano para 2027

Fecha a trilha um exercício de escolha. Os temas de futuro competem pela mesma equipe, e quase todos parecem urgentes. O trabalho é separar **data**, **risco** e **moda**.

### A empresa

Fictícia: 60 pessoas de engenharia, com sede no Brasil. Vende um equipamento de controle de acesso, com aplicativo, a clientes do Brasil e da Europa. O equipamento vive 12 anos. Há também um módulo novo que ordena currículos com IA, usado por dois clientes europeus. Todos os certificados são renovados à mão. A capacidade para isso tudo é de **quatro pessoas** ao longo do ano.

### As propostas na mesa

1. Automatizar os certificados.
2. Processo de aviso de vulnerabilidades, com plantão.
3. Lista de componentes e correções para o equipamento, por toda a vida útil.
4. Segundo algoritmo de assinatura na atualização do equipamento.
5. Adequar o módulo de currículos às regras de alto risco.
6. Plataforma interna para agentes.
7. Trocar o motor de filas por execução durável.
8. Reescrever o aplicativo como local-first.

<details><summary>Pare aqui: ordene as oito e diga quais não faria em 2027</summary>

Antes de ler, marque ao lado de cada uma: tem data imposta por fora? O custo de atrasar é constante, ou cresce? Dá para desfazer depois?

</details>

### Três perguntas

**Tem data externa?** A 2 já está **atrasada**: o aviso em 24 horas vale desde setembro de 2026. A 1 tem 15 de março de 2027, duas vezes: a validade menor e o fim, no Chrome, das autoridades com P-256. A 5 tem 2 de dezembro de 2027. A 3 tem 11 de dezembro de 2027.

**O custo de adiar cresce?** A 4 não tem data, e é a que mais engana. Cada equipamento vendido sem ela sai de fábrica com um problema que dura 12 anos, e o NIST acaba de encurtar a vida de P-256 para o fim de 2027. Adiar custa **por unidade vendida**.

**Resolve uma dor medida?** 6, 7 e 8 são boas ideias, e ninguém trouxe um número. Vão para uma lista com condição de entrada, e não para o plano.

### De trás para a frente

Uma data externa é a do fim. O que importa é a **última data para começar**:

```python
from datetime import date, timedelta

def ultimo_inicio(prazo, semanas, folga=0.3):
    return prazo - timedelta(weeks=round(semanas * (1 + folga)))

trabalhos = [                       # nome, prazo, semanas, pessoas
    ("certificados",        date(2027, 3, 15),  8, 1),
    ("aviso em 24 horas",   date(2027, 1, 31),  3, 2),
    ("componentes",         date(2027, 12, 11), 30, 1),
    ("currículos com IA",   date(2027, 12, 2),  26, 2),
    ("segunda assinatura",  date(2027, 6, 30),  16, 1),
]
hoje = date(2027, 1, 4)
for nome, prazo, semanas, pessoas in sorted(trabalhos, key=lambda t: ultimo_inicio(t[1], t[2])):
    inicio = ultimo_inicio(prazo, semanas)
    aviso = " <- já passou" if inicio < hoje else ""
    print(f"{inicio:%d/%m} {nome}: {semanas} semanas, {pessoas} pessoa(s){aviso}")
print("pessoas-semana:", sum(s * p for _, _, s, p in trabalhos), "de", 4 * 46)
```

Dois trabalhos precisam começar **nesta semana**, e um deles já perdeu a folga por um dia. O prazo de janeiro para o aviso é interno, porque o da lei já passou.

A soma cabe no ano com sobra, e por isso engana. Ponha os trabalhos lado a lado: de abril ao fim de maio, os três últimos correm juntos e ocupam as quatro pessoas. Quem olha só o total promete a plataforma e descobre isso em abril.

### A decisão que muda a conta

O módulo de currículos consome 52 pessoas-semana para dois clientes. Antes de adequar, pergunte se ele deve **existir**. Há três saídas: adequar, retirar do mercado europeu ou transformar em filtros objetivos, escolhidos pelo cliente. A última pode mudar a classificação, mas quem diz isso é o jurídico, e não a engenharia.

Essa é uma conversa de janeiro. Em agosto, metade do dinheiro já foi gasta.

### O plano, em meia página

> **Janeiro:** aviso em 24 horas, com plantão, modelo de texto e um ensaio. Decisão sobre o módulo de currículos.
> **Até 15 de março:** certificados automáticos, vigiados de fora. Os três parceiros que fixam certificado, avisados em janeiro.
> **Até junho:** todo equipamento novo aceita um segundo algoritmo na atualização.
> **Até dezembro:** componentes e correções por toda a vida útil; currículos, conforme a decisão.
> **Não faremos em 2027:** plataforma de agentes, execução durável, local-first. Voltam se: três equipes montarem a mesma ferramenta; perdermos processos por reinício mais de uma vez por mês; clientes perderem vendas por falta de rede.

A última linha é a mais útil do documento. "Não agora" sem condição volta à mesa todo mês.

### Como ler o futuro sem correr atrás dele

Para cada tema novo que surgir em 2027, três perguntas bastam: *quem é obrigado, e quando?* *O que encarece a cada mês em que não fazemos?* *Que sinal, na nossa operação, diria que chegou a hora?* Sem resposta para nenhuma, é leitura de fim de semana. E leitura de fim de semana é importante: é de lá que virão os sinais.

### Pratique

Em abril, a presidência volta de um evento: "todos os concorrentes têm agentes. Quero uma plataforma até julho". As quatro pessoas estão ocupadas. O que você responde?

<details><summary>Resposta comentada</summary>

Não comece pelo "não cabe". Pergunte o que foi visto e por que incomodou: perder uma venda, parecer atrasado, ou um cliente que pediu algo concreto? Muitas vezes há um pedido menor dentro do grande, como um agente que responde ao suporte sobre o próprio equipamento, que duas pessoas de **outra** equipe testam em quatro semanas. Mostre o plano de meia página e o que sairia dele: tirar alguém da segunda assinatura significa vender por mais seis meses equipamentos que não poderão trocar de algoritmo. Tirar do módulo de currículos exige decidir se ele continua. Quem preside pode escolher assim mesmo, e é legítimo, desde que a troca esteja escrita. E verifique a condição que você mesmo pôs: se três equipes já montaram a mesma ferramenta, a hora chegou, e o pedido tem razão por outro motivo.

</details>

### Cartões

**P:** Que tipo de trabalho sem prazo é urgente mesmo assim?
**R:** Aquele cujo custo cresce a cada unidade vendida, como a verificação de assinatura em um equipamento de vida longa.

**P:** De uma data externa, qual data deve sair no plano?
**R:** A última para começar: o prazo menos a duração, com folga.

**P:** O que acompanha um bom "não agora"?
**R:** A condição observável que faria o tema voltar à mesa.

**P:** O que perguntar antes de adequar um produto a uma nova lei?
**R:** Se ele deve continuar existindo naquele mercado, dado o custo e quantos o usam.
