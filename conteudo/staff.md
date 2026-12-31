# Staff e principal

## O que muda no nível staff

Um sênior resolve bem problemas difíceis. Staff e principal são cobrados por outra coisa: **escolher quais problemas merecem existir** e fazer a organização resolvê-los sem depender deles.

### Quatro formas de atuar

Will Larson descreve quatro arquétipos. Saber qual a empresa espera de você evita anos de frustração:

| Arquétipo | Atua em | Armadilha |
|---|---|---|
| Tech lead | A execução de um time ou área | Virar gargalo de toda decisão |
| Arquiteto | A direção de um domínio crítico | Perder contato com o código |
| Solucionador | Um problema grave por vez | Sair antes de o time absorver a solução |
| Braço direito | A agenda de um executivo | Ter autoridade emprestada e esquecer disso |

### Régua de autoavaliação

Dê exemplos dos últimos 12 meses. Sem exemplo, a resposta é "ainda não".

| Dimensão | Sênior | Staff | Principal |
|---|---|---|---|
| Problema | Recebe definido | Define a partir de um sintoma | Enxerga antes do sintoma |
| Alcance | Um time | Vários times | A empresa ou o setor |
| Horizonte | Trimestre | 1 a 2 anos | 3 anos ou mais |
| Ambiguidade | Técnica | Técnica e organizacional | Também de negócio |
| Legado | Um sistema | Um padrão que outros seguem | Pessoas que decidem bem sem ele |

### Onde o tempo rende

Desconfie de três tipos de trabalho: o **fácil e visível**, que rende elogio e nada mais; o **difícil e irrelevante**, confortável para quem gosta de técnica; e o **urgente dos outros**. Procure o que é importante, está sem dono e depende de um contexto que só você tem.

### Pratique

Liste tudo o que fez nas últimas quatro semanas. Marque cada item: um sênior do time faria igual? Isso importará daqui a um ano?

<details><summary>Como ler o resultado</summary>

Se mais da metade seria feita igual por um sênior, você está trabalhando como sênior com mais horas. Escolha dois itens para delegar **com contexto e autoridade de decisão**, não só a tarefa. Use o espaço em um problema com resposta "sim" na segunda pergunta. Leve a lista à sua liderança e pergunte: "o que daqui você preferia que eu não fizesse?" A resposta costuma surpreender.

</details>

### Cartões

**P:** Qual a principal diferença entre sênior e staff?
**R:** O sênior resolve problemas definidos. O staff define quais problemas importam e faz vários times avançarem.

**P:** Quais são os quatro arquétipos de staff descritos por Will Larson?
**R:** Tech lead, arquiteto, solucionador e braço direito.

## Estratégia técnica

A maioria dos documentos de estratégia é uma lista de desejos. Richard Rumelt propõe um núcleo de três partes, e a falta de qualquer uma revela uma estratégia fraca:

1. **Diagnóstico**: o que está acontecendo e qual é o obstáculo central.
2. **Política orientadora**: a abordagem escolhida, que **exclui** alternativas razoáveis.
3. **Ações coerentes**: passos que se reforçam, com dono e recurso.

### O teste da negação

Negue a política. Se o contrário soa absurdo, ela não decide nada. "Vamos priorizar qualidade" não passa: ninguém defende o oposto. "Não criaremos serviços novos em 2027, mesmo quando um time preferir" passa: há bons argumentos contra, e alguém ficará insatisfeito.

### Exemplo

> **Diagnóstico.** Seis times mudam o mesmo módulo de preços. Nos últimos dois trimestres, 7 dos 11 incidentes graves nasceram nele. O obstáculo não é o código antigo: ninguém tem autoridade para recusar mudanças.
>
> **Política.** Preço passa a ter um único dono. Os outros times configuram regras, não editam o módulo. Aceitamos que pedidos especiais levem mais tempo em 2027.
>
> **Ações.** (1) Formar o time com duas pessoas de vendas e duas de catálogo até fevereiro. (2) Cobrir os 40 casos reais mais usados com testes de comparação. (3) Fechar a escrita externa em abril. (4) Revisar em julho: se a fila de pedidos passar de três semanas, a política falhou.

Repare: o diagnóstico contraria a explicação fácil, a política declara a perda e existe um critério para admitir erro.

### Como construir

Escreva cinco documentos de projeto reais, veja as decisões que se repetem e resuma-as em uma estratégia. Junte várias estratégias e você terá uma visão. Começar pela visão produz abstração sem lastro.

### Pratique

Escreva a estratégia de uma área sua em uma página, com as três partes. Mostre a alguém que discorde de você.

<details><summary>Critérios de principal</summary>

(1) O diagnóstico tem dados que o leitor pode conferir. (2) Alguém razoável discordaria da política. (3) Está escrito o que você **não** fará. (4) As ações cabem nas pessoas que existem, não nas que você gostaria de contratar. (5) Há uma condição observável que faria você voltar atrás. (6) Quem discorda reconhece o próprio argumento descrito com justiça. A sexta é a mais difícil e a que mais gera confiança.

</details>

### Cartões

**P:** Quais as três partes de uma estratégia, segundo Rumelt?
**R:** Diagnóstico, política orientadora e ações coerentes.

**P:** Como saber se uma política técnica decide alguma coisa?
**R:** Negue-a. Se o contrário soa absurdo, ela não exclui nada e não é uma escolha.

## Influência, revisão e escrita

No nível staff você raramente manda. Sua ferramenta é tornar a boa decisão **mais fácil de entender** que a ruim.

### Antes da reunião

Decisões grandes raramente nascem na sala. Converse antes, um a um, com quem pode vetar. O objetivo não é convencer; é descobrir a objeção enquanto ainda é barato mudar a proposta. Se a primeira vez que alguém ouve sua ideia é em público, a pessoa precisa se defender.

### Tipos de discordância

| Discordância sobre | Sinal | O que resolve |
|---|---|---|
| Fatos | "Isso não aguenta" | Medir juntos |
| Previsões | "Vamos crescer dez vezes" | Definir gatilho e revisar |
| Valores | "Prazo importa mais" | Levar a quem decide prioridades |
| Medo | Objeções que mudam sempre | Conversa privada |

Discutir fatos quando a divergência é de valores consome meses. Identifique o tipo primeiro.

### Revisar o projeto dos outros

- Separe **bloqueio**, **sugestão** e **curiosidade**, por escrito.
- Pergunte "o que faria você mudar de ideia?" antes de opinar.
- Limite os bloqueios a danos difíceis de reverter. Se a solução é pior que a sua, mas funciona, aprove.
- Observe **o que não está escrito**: operação, migração, desligamento, custo, abuso.

Se todo projeto precisa passar por você, a organização ficou mais lenta. A meta é que suas perguntas apareçam nos documentos sem você.

### Escrever para decidir

A primeira frase traz a decisão pedida. O resto existe para quem duvidar:

```
Peço aprovação para adiar a segunda região até outubro.
Economiza 4 meses de 3 pessoas. O risco: uma queda regional nos
deixaria fora por até 6 horas. Preciso da resposta até sexta.
```

### Discordar e apoiar

Registre a discordância uma vez, com clareza, e então apoie de fato. Sabotar em silêncio destrói a influência. A exceção é dano a pessoas, ilegalidade ou risco grave de segurança: aí se escala, abertamente.

### Pratique

Pegue a última decisão técnica que você perdeu. Classifique a discordância pela tabela e escreva o argumento do outro lado, da melhor forma possível.

<details><summary>O que procurar</summary>

O padrão mais comum entre engenheiros é ter levado **fatos** a uma disputa de **valores**: provar que a solução era tecnicamente melhor para quem se preocupava com prazo. Teste seu texto mostrando-o à outra pessoa. Se ela disser "é exatamente isso", você entendeu. Se corrigir, você achou o motivo da derrota.

</details>

### Cartões

**P:** O que fazer antes de uma reunião de decisão importante?
**R:** Conversar individualmente com quem pode vetar, para descobrir objeções enquanto é barato mudar.

**P:** Quando um revisor staff deve bloquear um projeto?
**R:** Quando há dano difícil de reverter. Preferir outra solução não é motivo.

## Verificar projetos antes de construir

Testes percorrem as ordens de execução que você imaginou. Falhas graves moram nas outras. **Verificação de modelo** explora *todos* os estados de uma versão reduzida do sistema.

### Um verificador em 30 linhas

Dois processos tratam o mesmo pedido: um envia, outro cancela e estorna. Cada um lê o estado e depois age. Pode haver envio **e** estorno?

```python
from collections import deque

# estado: (pedido, leitura_envio, leitura_cancelamento, enviado, estornado)
INICIO = ("pago", None, None, False, False)

def proximos(s, atomico):
    pedido, le, lc, enviado, estornado = s
    if le is None:
        yield "envio lê", (pedido, pedido, lc, enviado, estornado)
    elif le == "pago" and (not atomico or pedido == "pago"):
        yield "envia", ("enviado", "fim", lc, True, estornado)
    if lc is None:
        yield "cancelamento lê", (pedido, le, pedido, enviado, estornado)
    elif lc == "pago" and (not atomico or pedido == "pago"):
        yield "estorna", ("cancelado", le, "fim", enviado, True)

def verificar(atomico):
    fila, vistos = deque([(INICIO, [])]), {INICIO}
    while fila:
        s, caminho = fila.popleft()
        if s[3] and s[4]:
            return caminho
        for acao, n in proximos(s, atomico):
            if n not in vistos:
                vistos.add(n)
                fila.append((n, caminho + [acao]))
    return f"seguro em {len(vistos)} estados"

print(verificar(atomico=False))
print(verificar(atomico=True))
```

A primeira chamada devolve a sequência exata que quebra a regra; a segunda, com a verificação feita junto da ação, percorre tudo sem violação. A busca em largura garante o **menor** contraexemplo.

### Ferramentas de verdade

- **TLA+** e **PlusCal**: linguagem de especificação com verificador. A AWS relatou ter achado falhas sutis em serviços como S3 e DynamoDB.
- **P**: modela máquinas de estado que trocam mensagens, com sintaxe próxima à de programação.
- **Simulação determinística**: o código real roda com rede, disco e relógio simulados, guiados por uma semente. Toda falha é reproduzível. FoundationDB popularizou a técnica; TigerBeetle a usa intensamente.

### Quando compensa

Use quando houver concorrência **e** dano caro: dinheiro, perda de dados, permissão. O maior ganho costuma vir antes da ferramenta: escrever as **invariantes**. "Nunca há envio e estorno do mesmo pedido" já expõe o debate que faltava.

O limite: o modelo prova o modelo. O código pode divergir dele, e o que você deixou de fora continua sem prova.

### Pratique

Escolha um fluxo seu com dois processos concorrentes. Escreva três invariantes e adapte o verificador. Depois acrescente uma ação "processo cai e recomeça".

<details><summary>O que esperar</summary>

É comum descobrir que ninguém concorda sobre uma das invariantes; esse já é o resultado mais valioso. Ao acrescentar a queda, muitas soluções que pareciam corretas falham entre o efeito externo e a gravação. Se o número de estados explodir, reduza: dois processos e dois itens costumam bastar para revelar o defeito.

</details>

### Cartões

**P:** O que um verificador de modelo faz que um teste não faz?
**R:** Explora todas as ordens de execução de um modelo reduzido e devolve um contraexemplo.

**P:** Qual o limite da verificação formal de um projeto?
**R:** Ela prova o modelo, não o código. O que ficou fora do modelo continua sem prova.

**P:** O que é simulação determinística?
**R:** Executar o código real com rede, disco e relógio simulados por uma semente, tornando toda falha reproduzível.

## Falhas metaestáveis e raio de impacto

Alguns sistemas caem por causa de um pico e **continuam caídos depois que o pico acaba**. São as falhas metaestáveis, responsáveis por muitas das quedas mais longas do setor.

### Anatomia

```
estável → vulnerável → gatilho → estado ruim ⟲ sustentado por um ciclo próprio
```

O **gatilho** recebe a culpa no relatório, mas o culpado é o **ciclo de sustentação**. Exemplo: a lentidão faz clientes desistirem; o servidor continua processando pedidos que ninguém espera mais; a capacidade útil cai; tudo fica mais lento. Remover o gatilho não ajuda.

Daí a consequência incômoda: otimizações que melhoram o caso comum podem **aprofundar** a vulnerabilidade, porque o sistema passa a operar em um nível de carga que só existe enquanto elas funcionam.

```mermaid
%% O laço que mantém o sistema no chão mesmo depois que o pico passou.
flowchart TD
  P([Pico passageiro]) --> L[Respostas lentas]
  L --> T[Clientes desistem de esperar]
  T --> R[Clientes repetem o pedido]
  R --> C[Carga maior que a capacidade]
  L <---|o laço se alimenta sozinho| C
```

### Perguntas de revisão

1. Qual trabalho **aumenta** quando o sistema piora?
2. Com tudo frio e a carga atual, ele consegue subir?
3. Existe um comando ensaiado para reduzir carga a, digamos, 20% e devolver aos poucos?
4. Trabalho já abandonado pelo cliente é descartado?

### Trabalho constante

Prefira caminhos cujo custo **não muda** na falha. Um sistema que envia a configuração inteira a cada 10 segundos, mudando ou não, faz o mesmo esforço em um dia calmo e em um desastre. Parece desperdício e compra previsibilidade.

### Células

Divida o sistema em cópias independentes e completas, cada uma com parte dos clientes. Uma mudança ruim atinge uma célula. Com 20 células iguais, o dano máximo típico é de 5% dos clientes. O preço: roteador simples e muito confiável, ferramentas para mover clientes e disciplina para **nunca** publicar em todas de uma vez.

### Embaralhamento de partições

Com 8 servidores, dê a cada cliente uma dupla. Há C(8,2) = **28** duplas. Um cliente que derruba os seus dois servidores só tira totalmente do ar quem tem **a mesma dupla**, cerca de 1/28 dos clientes, em vez de 1/4 com quatro pares fixos. Com 100 servidores e grupos de 5, há mais de 75 milhões de combinações. Funciona se o cliente souber usar o servidor que restou.

### Pratique

Escolha seu sistema mais crítico e responda às quatro perguntas. Depois desenhe o ciclo de sustentação mais provável.

<details><summary>Como aprofundar</summary>

Procure ciclos em quatro lugares: repetição de trabalho, recursos presos por espera, caminho lento que só aparece na falha e recuperação que exige mais que a operação normal. Para cada um, escreva qual medida o **quebra**, não só qual o atrasa. Valide em ambiente de teste: sobrecarregue, remova a sobrecarga e veja se ele volta sozinho. Se não voltar, você reproduziu a pior queda do ano que vem.

</details>

### Cartões

**P:** O que caracteriza uma falha metaestável?
**R:** Ela persiste depois que o gatilho some, mantida por um ciclo de sustentação do próprio sistema.

**P:** Por que o trabalho constante aumenta a confiabilidade?
**R:** O custo é igual em dias normais e na falha, então a recuperação não gera carga extra.

**P:** Com 8 servidores e grupos de 2, quantas combinações existem?
**R:** 28. Só clientes com a mesma dupla ficam totalmente fora do ar juntos.

## Economia das decisões técnicas

Principal conversa com finanças sem tradutor. O instrumento não é precisão, e sim **tornar as premissas discutíveis**.

### Faixas em vez de números

Um número único esconde a incerteza. Peça faixas com 90% de confiança e simule:

```python
import random, statistics as st

def triangular(minimo, provavel, maximo):
    return random.triangular(minimo, maximo, provavel)

def resultado():
    ganho = triangular(20, 60, 90) * 24        # mil R$/mês, por 24 meses
    custo = triangular(300, 500, 1400)         # mil R$, com cauda longa
    atraso = triangular(0, 3, 12) * 45         # meses × mil R$ perdidos
    return ganho - custo - atraso

r = sorted(resultado() for _ in range(100_000))
print("mediana:", round(st.median(r)), "mil")
print("chance de prejuízo:", round(sum(x < 0 for x in r) / len(r) * 100), "%")
```

Troque as faixas e descubra **qual premissa muda a decisão**. É nela que vale gastar uma semana de pesquisa; as outras podem continuar vagas.

### Custo do atraso

Se um projeto vale R$ 50 mil por mês, cada mês parado custa isso. Para ordenar uma fila, divida custo do atraso por duração:

| Projeto | Valor por mês | Duração | Razão |
|---|---|---|---|
| A | R$ 100 mil | 10 meses | 10 |
| B | R$ 40 mil | 2 meses | **20** |

Fazer B antes de A perde 2×40 + 12×100 = R$ 1,28 milhão em atraso. A ordem inversa perde 10×100 + 12×40 = R$ 1,48 milhão. O projeto "menor" vem primeiro.

### Opções

Pagar pouco agora para poder decidir depois é uma **opção**. Ela vale mais quanto maior a incerteza e quanto mais cara a reversão. Vale zero se ninguém pretende exercê-la: abstrações "para trocar de fornecedor um dia" costumam ser opções vencidas, com manutenção eterna.

### Migrações

Migração só dá retorno no **fim**. Com 80% feito, você paga dois sistemas. Limite quantas correm ao mesmo tempo, automatize a cauda e trate o desligamento como entrega. Uma migração abandonada em 80% costuma ser pior que nenhuma.

### Pratique

Refaça a conta de um projeto seu em andamento com faixas. Qual premissa decide?

<details><summary>Perguntas de um diretor financeiro</summary>

Você saberia responder? *De onde veio esta faixa?* *O que acontece se não fizermos nada por um ano?* *Quanto já gastamos importa?* (Não: decida só pelo que falta gastar e ganhar.) *Que sinal, em 60 dias, nos faria parar?* *Esse ganho aparece em alguma linha do orçamento, ou são horas que serão usadas em outra coisa?* A última derruba a maioria das justificativas de produtividade.

</details>

### Cartões

**P:** Como ordenar projetos pelo custo do atraso?
**R:** Dividindo o custo do atraso pela duração. A maior razão vem primeiro.

**P:** Por que limitar migrações simultâneas?
**R:** O retorno só vem no fim. Até lá, a empresa paga e opera dois sistemas.

**P:** O que uma simulação com faixas deve revelar?
**R:** Qual premissa muda a decisão, e portanto onde vale investigar mais.

## Segurança como propriedade da arquitetura

Encontrar falhas é trabalho de especialista. Fazer com que **classes inteiras** deixem de existir é trabalho de principal.

### Eliminar em vez de corrigir

| Abordagem | Escala com |
|---|---|
| Corrigir cada ocorrência | O número de falhas |
| Treinar pessoas | O número de pessoas, com esquecimento |
| Detectar na CI | A qualidade da regra |
| **Tornar impossível de escrever** | Nada: vale para todos |

O último nível usa tipos e interfaces. Se a função de consulta só aceita um tipo `ConsultaSegura`, que não pode ser criado com texto dinâmico, a revisão se concentra em poucas exceções. O livro *Building Secure and Reliable Systems*, do Google, mostra essa abordagem.

### Caso de garantia

Em vez de "fizemos um pentest", construa um argumento que pode ser atacado:

```
Afirmação: um cliente não acessa dados de outro.
 ├─ Toda leitura passa pela camada X      evidência: regra na CI, 0 exceções
 ├─ X aplica o filtro de cliente          evidência: teste com 2 clientes por tabela
 ├─ Relatórios não usam X                 LACUNA: 3 consultas diretas
 └─ O suporte tem acesso amplo            RISCO ACEITO por: dono, até março
```

O valor está nas linhas ruins. Um caso sem lacunas, em geral, não foi examinado.

### Modelar ameaças em escala

Ninguém modela 300 sistemas a fundo. Classifique por dano possível: questionário curto para todos, sessão guiada para os médios, análise profunda para os poucos críticos. Observe principalmente as **fronteiras entre times**, onde cada lado supõe que o outro verifica.

### Pentest em nível especialista

O salto não vem de mais ferramentas:

1. **Profundidade**: escolha uma área, como navegadores, identidade corporativa, nuvem ou aplicações com IA, e fique nela por um ou dois anos.
2. **Pesquisa de variantes**: leia a correção de uma falha pública, entenda a causa e pergunte onde mais o mesmo engano aparece, em código aberto e no seu laboratório.
3. **Divulgação responsável**: avise o mantenedor, combine prazo e só publique depois da correção.
4. **Contribuição**: ferramenta, artigo, regra de detecção ou palestra.

Certificações práticas, como OSCP e, depois, OSWE ou OSEP, ajudam em seleção. Reputação técnica vem do que você publicou e do que ajudou a corrigir.

### Pratique

Escreva o caso de garantia de uma afirmação importante do seu sistema, com pelo menos quatro ramos. Entregue a alguém com a tarefa de derrubá-lo.

<details><summary>Onde os casos costumam cair</summary>

Caminhos que não passam pela porta principal: tarefas em segundo plano, exportações, buscas indexadas, registros, cópias para análise, ferramentas de suporte e, agora, agentes de IA com credencial ampla. Se a evidência é "a equipe sabe que deve fazer assim", marque como lacuna. Evidência é algo que falha sozinho quando a afirmação deixa de ser verdade.

</details>

### Cartões

**P:** Qual a forma mais escalável de tratar uma classe de vulnerabilidade?
**R:** Tornar impossível escrevê-la, com tipos e interfaces seguras por padrão.

**P:** O que é um caso de garantia?
**R:** Um argumento estruturado: afirmação, subafirmações, evidências, lacunas e riscos aceitos com dono.

**P:** O que é pesquisa de variantes?
**R:** Partir da causa de uma falha conhecida e procurar o mesmo engano em outros lugares.

## Julgamento: artigos, previsões e revisão

Experiência sem retorno vira hábito, não julgamento. Decisões de arquitetura mostram o resultado anos depois, então é preciso **fabricar** o retorno.

### Diário de decisões

Para cada decisão relevante, registre **antes** do resultado:

```
Data: 2027-01-12
Decisão: manter um único banco em 2027.
Previsão: 80% de chance de o pico ficar abaixo de 60% da capacidade até dezembro.
O que me faria mudar: dois meses seguidos acima de 50%.
Revisar em: 2027-07-01
```

Sem registro, a memória reescreve a história a seu favor. Julgue também o **processo**: uma boa decisão pode acabar mal, e o contrário também.

### Calibração

Quando você diz 80%, deve acertar perto de 80% das vezes. A **pontuação de Brier** é a média de (previsão − resultado)², com resultado 1 ou 0; menor é melhor:

```
Disse 90% e aconteceu:      (0,9 − 1)² = 0,01
Disse 90% e não aconteceu:  (0,9 − 0)² = 0,81
Sempre 50%:                            0,25
```

Com 30 previsões já aparece o padrão. Engenheiros costumam ser confiantes demais em **prazos**.

### Ler artigos

1. **Dez minutos**: título, resumo, introdução, conclusão, figuras. Vale continuar?
2. **Uma hora**: o argumento, sem as provas. Anote o que não entendeu.
3. **Horas, para poucos**: reconstrua. Que problema? Que premissas? O que quebra se uma delas for falsa?

Encerre com três frases suas: a ideia central, **a premissa que não vale no meu contexto** e uma decisão que eu mudaria. A segunda separa quem leu de quem entendeu.

### Um ano de prática

| Ritmo | Prática |
|---|---|
| Semanal | Um artigo, com as três frases |
| Quinzenal | Uma análise pública de incidente: pare antes da causa e tente adivinhar |
| Mensal | Um projeto criticado por alguém melhor que você na área |
| Trimestral | Revisão do diário e da calibração |
| Semestral | Uma publicação: artigo, palestra ou contribuição |

### O que nenhum curso entrega

Material forma repertório. O nível staff ou principal é reconhecido por **impacto repetido em problemas ambíguos**, visto por outras pessoas. Use os exercícios em problemas reais do seu trabalho; feitos no vazio, valem uma fração.

### Pratique

Registre hoje cinco previsões sobre seu trabalho que se resolvam em 90 dias, com percentual. Marque a revisão na agenda.

<details><summary>Boas previsões</summary>

São verificáveis por outra pessoa e têm data: "o projeto X entra em produção até 31 de março: 60%". Evite "a migração vai bem". Varie as probabilidades; se todas ficarem entre 70% e 90%, você está se protegendo. Inclua ao menos uma em que discorda do time.

</details>

### Cartões

**P:** Para que serve um diário de decisões?
**R:** Registrar previsão e razões antes do resultado, para aprender sem a distorção da memória.

**P:** Você disse 90% e não aconteceu. Qual a pontuação de Brier?
**R:** 0,81. Quanto menor, melhor.

**P:** Que pergunta revela se você entendeu um artigo?
**R:** Qual premissa dele não vale no meu contexto?

## Aprender com incidentes

Todo incidente já foi pago. O que falta é receber o aprendizado.

### Como sistemas complexos falham

Quem estuda acidentes em aviação, medicina e energia chega a conclusões parecidas, e elas valem para software:

- Sistemas grandes funcionam **sempre com defeitos** dentro. Várias proteções impedem que eles se somem.
- Acidentes graves exigem **várias** falhas pequenas juntas. "Causa raiz" única é uma escolha de onde parar de perguntar.
- As mesmas pessoas que "erraram" são as que evitam acidentes todos os dias, com adaptações que ninguém registrou.
- Depois do fato, o caminho parece óbvio. Antes, havia dez sinais e nenhum destaque. É o **viés de retrospectiva**.
- Toda correção cria novas formas de falhar.

### "Erro humano" é o começo da investigação

Se alguém apagou a tabela de produção, demitir não muda nada: a próxima pessoa encontrará o mesmo comando. Pergunte **por que fazia sentido** para ela naquele momento. O terminal de produção tinha a mesma cara do de teste? O procedimento pedia aquele passo?

| Evite | Prefira |
|---|---|
| Por que você não viu o alerta? | O que você estava vendo naquele momento? |
| Quem fez o deploy? | O que tornou o deploy possível sem aviso? |
| Deveria ter testado | O que o teste existente não cobria, e por quê? |

### Durante o incidente

1. **Restaurar antes de entender.** Voltar a versão, desligar a funcionalidade, tirar tráfego.
2. **Papéis separados**: uma pessoa coordena, outras investigam, uma comunica.
3. **Registro com horário** do que se vê e do que se faz.
4. **Uma mudança por vez**, dita em voz alta.
5. Atualizações em intervalo fixo, mesmo sem novidade.

### Um relatório que ensina

- **Impacto** em número: quem, quanto, por quanto tempo.
- **Linha do tempo**: gatilho, início do dano, detecção, contenção, solução. Os **intervalos** mostram onde investir.
- **Condições** que permitiram, e não uma causa só.
- **O que ajudou**, inclusive a sorte. Se foi sorte, ainda falta uma proteção.
- **Ações** com dono e data, poucas. "Ter mais cuidado" não é ação.

### Força das ações

```
eliminar a possibilidade  >  barreira automática  >  alerta  >  procedimento  >  treinamento
```

Quase todo relatório termina nas duas últimas. Exija ao menos uma das três primeiras.

### Olhar o conjunto

O trabalho de staff começa quando se leem **vinte** relatórios de uma vez. Marque cada um: tipo de gatilho, forma de detecção, componente. Padrões aparecem: metade veio de mudança de configuração, um terço foi descoberto por cliente. Isso sustenta uma estratégia; um incidente isolado, não.

### Pratique

Às 14h02 sai um deploy. Às 14h05 os erros sobem para 8%. Às 14h40 um cliente reclama. Às 14h55 a equipe volta a versão, e às 15h tudo normaliza. A ação proposta: "revisar deploys com mais atenção". Critique e proponha outra.

<details><summary>Resposta comentada</summary>

Dos 55 minutos de dano, **35** foram até alguém saber, e por um cliente. Outros 15 até voltar a versão. A revisão do código não toca em nenhum dos dois. Melhor: (1) publicar para 1% e voltar **automaticamente** se os erros subirem, o que reduziria tudo a poucos minutos e um centésimo dos usuários; (2) alerta por gasto do orçamento de erro; (3) descobrir por que a decisão de voltar levou 15 minutos: faltava permissão, comando ou coragem? A atenção das pessoas já era a proteção existente, e ela falhou. Reforçá-la é repetir a aposta.

</details>

### Cartões

**P:** Por que "erro humano" não encerra uma investigação?
**R:** A próxima pessoa encontrará as mesmas condições. É preciso entender por que a ação fazia sentido.

**P:** Qual a primeira prioridade durante um incidente?
**R:** Restaurar o serviço. Entender a causa vem depois.

**P:** Que tipo de ação corretiva é mais forte?
**R:** A que elimina a possibilidade, seguida por barreiras automáticas. Treinamento é a mais fraca.

## Caso: a estratégia que fracassou

Daqui até o fim da trilha, o formato muda. São **casos**: situações fictícias, montadas com problemas comuns nesse nível. Quase nenhuma tem resposta única. Em cada parada, escreva a sua decisão antes de continuar; ler direto dá a sensação de concordar com tudo.

### A situação

Uma empresa com 14 equipes tem 14 jeitos de publicar. Marina, principal, passa dois meses conversando e escreve a estratégia: uma **plataforma única** de publicação. O documento é bom. Tem diagnóstico com dados, política que exclui alternativas e ações com dono. A diretoria aprova em uma reunião. Quatro pessoas são realocadas.

Dezoito meses depois, 3 das 14 equipes usam a plataforma. Uma delas é a que a construiu. O orçamento seguinte corta o time.

<details><summary>Pare aqui: escreva três causas possíveis, da mais para a menos provável</summary>

Se a primeira foi "faltou apoio da diretoria" ou "as equipes resistiram", guarde a lista. São as explicações que surgem primeiro, e as duas põem a causa **fora** de quem escreveu a estratégia.

</details>

### O que as equipes diziam

Uma pessoa de fora entrevistou as onze equipes que não migraram. Ninguém era contra. As respostas se repetiam:

- "Vamos migrar no próximo trimestre." Dito em quatro trimestres seguidos.
- "Falta suportar o nosso caso." Eram sete casos diferentes, e três nunca tinham sido comunicados.
- "O nosso jeito funciona."

A terceira é a que importa. A dor que a estratégia descrevia, **14 jeitos de publicar**, era da empresa. Nenhuma equipe a sentia: para cada uma, havia um jeito só, o dela, e ele funcionava.

### O diagnóstico errado dentro do certo

Os dados do documento estavam corretos: publicações manuais, falhas, tempo perdido. O erro estava em uma frase que ninguém contestou: *"a causa é a falta de um padrão"*. A distribuição mostrava outra coisa. Duas equipes concentravam 70% das falhas de publicação. As outras doze iam razoavelmente bem.

Uma estratégia para **duas** equipes teria custado seis semanas e provado a ideia. A escolhida pedia esforço de doze que não tinham o problema.

### Os sinais que apareceram cedo

1. **Mês 2.** Perguntada sobre quem seria a primeira usuária, Marina respondeu "todas". Quem serve a todos não tem com quem conferir.
2. **Mês 5.** A equipe de pagamentos pediu um recurso, recebeu "está no plano" e fez o próprio.
3. **Mês 7.** O relatório mensal passou a contar **recursos entregues**, e não equipes usando.
4. **Mês 9.** A meta mudou de "14 equipes até dezembro" para "plataforma pronta em dezembro".

O quarto é o mais claro. Quando uma meta deixa de falar do resultado e passa a falar do trabalho, a estratégia já acabou, e só falta alguém dizer.

### O que daria para fazer no mês 7

<details><summary>Pare aqui: você assume no mês 7. O que faz nos próximos 30 dias?</summary>

Uma sequência defensável: parar de construir por duas semanas. Sentar com as duas equipes que mais sofrem e publicar **com** elas, à mão se preciso. Escolher uma, resolver o caso dela inteiro e medir. Então levar à diretoria uma escolha, e não um pedido de desculpas: reduzir a plataforma ao que essas duas usam, com duas pessoas, ou encerrar. Se a reação foi "convencer a diretoria a tornar obrigatório", considere o que aconteceria: onze migrações sem vontade, sobre algo que ainda não atende a sete casos. A obrigação funciona no **fim** de uma adoção, para a cauda, e não no começo.

</details>

### A lição incômoda

A aprovação veio cedo e fácil demais. Marina apresentou a quem não teria de migrar. Todos concordaram com uma despesa que seria de outros. Um documento que ninguém contesta costuma não ter sido lido por quem paga o preço.

Antes de pedir aprovação, faça o exercício do **fracasso antecipado**: reúna quem vai executar e quem vai sofrer a mudança e diga: *estamos daqui a um ano, e deu errado. O que houve?* As pessoas contam no passado o que não ousam prever no futuro.

### Pratique

Escolha uma estratégia ou grande iniciativa que você apoia hoje. Escreva a história do fracasso dela, no passado, em dez linhas. Depois, ponha uma data e um número em cada sinal que apareceria primeiro.

<details><summary>Como avaliar</summary>

A história é boa se dá desconforto e se **você** aparece nela com alguma responsabilidade. "O mercado mudou" não vale. Verifique se os sinais são observáveis por qualquer um: "até março, duas equipes fora da nossa usam toda semana" é um sinal; "o engajamento cai" não é. Mostre a lista a quem patrocina a iniciativa, agora, enquanto vai bem. Combinar o critério de fracasso no começo custa uma conversa de meia hora. No mês 9, a mesma conversa custa a relação.

</details>

### Cartões

**P:** Uma dor é da empresa, mas nenhuma equipe a sente. O que esperar de uma solução que depende delas?
**R:** Adiamentos educados. Comece por quem sente a dor, mesmo que sejam só duas equipes.

**P:** Que mudança de meta denuncia uma estratégia que já fracassou?
**R:** Quando ela deixa de medir o resultado, como equipes usando, e passa a medir o trabalho, como recursos prontos.

**P:** Por que desconfiar de uma aprovação rápida e unânime?
**R:** Pode ser que quem aprovou não pague o preço. Procure quem terá de mudar.

**P:** O que é o exercício do fracasso antecipado?
**R:** Imaginar que o projeto já falhou e contar por quê. As pessoas dizem no passado o que não ousam prever.

## Caso: duas equipes, uma fronteira

Boa parte dos problemas técnicos que chegam a uma pessoa staff são desentendimentos entre equipes, vestidos de arquitetura. Quem responde só à parte técnica resolve o mesmo problema três vezes por ano.

### A situação

A equipe de Pedidos quer que a de Estoque devolva a quantidade **exata** em até 50 milissegundos. Estoque responde que isso exige refazer o serviço, e oferece um número aproximado. A troca de mensagens já tem 80 respostas. Cada lado preparou um documento mostrando por que o outro está errado. O diretor pede a você: "resolva isso até sexta".

<details><summary>Pare aqui: qual é a sua primeira ação?</summary>

Ler os dois documentos é necessário e insuficiente. Marcar uma reunião com todos é a escolha comum e costuma piorar: em público, cada um defende a sua equipe. A mais produtiva é uma conversa **separada**, de meia hora, com cada liderança, com duas perguntas: *o que acontece com vocês se isso não sair?* e *o que você acha que o outro lado teme?*

</details>

### O que cada um queria

As conversas revelaram o que os documentos não diziam.

**Pedidos** teve, em dezembro, 400 vendas sem estoque. O líder teve de explicar isso à presidência. Não precisava de 50 milissegundos: precisava **nunca mais** passar por aquilo.

**Estoque** tem três pessoas e dois sistemas antigos. Já aceitou um pedido parecido, há um ano, e passou quatro meses sustentando sozinho algo que ninguém mais usou. Não era contra o número exato. Era contra ser **dono** de mais uma promessa.

As posições eram opostas. Os interesses, não.

### O tipo de conflito decide o remédio

- **Falta de informação**: cada um viu metade. Junte os fatos em uma página que os dois assinem.
- **Interesses diferentes, compatíveis**: como aqui. Procure o desenho que atende aos dois.
- **Metas incompatíveis**: uma equipe é cobrada por velocidade e a outra por estabilidade. Nenhum desenho resolve. Leve a quem **definiu** as metas.
- **História entre as pessoas**: algo de dois anos atrás. A arquitetura é só o campo de batalha. Converse sobre o que houve, em particular.

O erro caro é tratar o terceiro como se fosse o segundo: meses de reuniões atrás de um acordo que as metas proíbem.

### A saída

Uma reserva, no fechamento do pedido, em vez da consulta exata na tela. A tela mostra um número aproximado; na hora de pagar, Estoque decide. O volume é cem vezes menor, e 300 milissegundos bastam. É o desenho da aula Regras que atravessam módulos, em Arquitetura de software.

A parte técnica levou uma hora. O que fez o acordo valer foi o resto:

1. Pedidos **cedeu uma pessoa** por seis semanas para construir a reserva dentro do serviço de Estoque. Quem pediu ajudou a pagar.
2. Ficou escrito o que Estoque promete, e o que **não** promete.
3. Ficou marcada uma revisão em três meses, com o número de vendas sem estoque na mesa.

### Escalar não é fracassar

Se as metas forem incompatíveis, suba, e faça isso **junto**. As duas lideranças escrevem o mesmo texto, de uma página: o que decidimos, onde discordamos, as opções e o custo de cada uma para cada lado. Quem decide recebe uma escolha, e não uma briga.

Escalar sozinho, sem avisar o outro, resolve a questão e gasta a relação. E demorar demais também é falha: duas equipes paradas por seis semanas custam mais do que uma decisão imperfeita na primeira.

### O seu lugar

Você não é juiz. Se der a sentença, os dois voltam no próximo conflito, e quem perdeu cumpre sem vontade. O melhor resultado é cada líder contar a história como se a ideia fosse dele. Isso exige abrir mão do crédito, e quem avalia o seu trabalho precisa saber por **outro** caminho: conte à sua liderança, em particular, o que você fez.

### Pratique

Na semana seguinte ao acordo, o líder de Estoque comenta com outros que "foi obrigado a aceitar". O acordo está sendo cumprido. Você faz alguma coisa?

<details><summary>Resposta comentada</summary>

Sim, e logo, em particular. O acordo cumprido com ressentimento dura até o primeiro imprevisto. Não comece pela frase que ouviu, porque isso expõe quem contou e põe a pessoa na defensiva. Pergunte como está indo, e o que ele mudaria se fosse refazer. Há três possibilidades. Ele aceitou sob a pressão da sexta-feira e tem uma objeção real que não coube: ouça, talvez o acordo precise mudar. Ele teme como a própria equipe interpretou: então o que falta é ele poder contar o que **ganhou**, a pessoa cedida e a promessa delimitada. Ou o problema é antigo e maior. Verifique também o seu papel: você deu espaço para ele recusar? Se a reunião tinha uma única saída aceitável, ele tem razão, e reconhecer isso conserta mais do que qualquer argumento.

</details>

### Cartões

**P:** Qual a diferença entre posição e interesse em um conflito entre equipes?
**R:** A posição é o que pedem; o interesse é o que temem ou precisam. Posições opostas podem ter interesses compatíveis.

**P:** O que fazer quando as metas de duas equipes são incompatíveis?
**R:** Levar a quem definiu as metas. Nenhum desenho técnico resolve isso.

**P:** Como escalar um conflito sem gastar a relação?
**R:** Junto com o outro lado, em um texto só, com as opções e o custo de cada uma para cada equipe.

**P:** Por que evitar o papel de juiz entre equipes?
**R:** Quem perde cumpre sem vontade, e os dois voltam a depender de você no próximo conflito.

## Caso: o projeto que precisa acabar

Começar é festejado. Encerrar não tem festa, e por isso projetos mortos consomem gente por anos. Saber encerrar bem é uma das habilidades mais raras deste nível e uma das que mais liberam capacidade.

### A situação

A troca do sistema de faturamento começou há 20 meses, com prazo de 12. São seis pessoas. O painel mostra "85% concluído" há cinco meses. O sistema novo atende a clientes pequenos; os grandes, com contratos especiais, continuam no antigo. O patrocinador é o diretor que contratou você.

<details><summary>Pare aqui: que três perguntas você faz antes de ter opinião?</summary>

Boas candidatas: *o que exatamente falta, em casos, e não em porcentagem?* *Se este projeto não existisse, nós o começaríamos hoje, com o que sabemos?* *O que a empresa deixa de fazer com essas seis pessoas?* Repare que "quanto já gastamos?" não está na lista. Ela vai aparecer na reunião, e você precisa ter a resposta pronta.

</details>

### A conta que olha para a frente

O que foi gasto não volta em nenhuma das opções. Compare só o que ainda falta gastar e ganhar:

```python
def saldo(meses, pessoas, custo_pessoa, ganho_mensal, horizonte=36, chance=1.0):
    """Em mil reais. O ganho só começa quando termina, e só se terminar."""
    gasto = meses * pessoas * custo_pessoa
    return chance * ganho_mensal * max(0, horizonte - meses) - gasto

CUSTO = 25                                        # mil reais por pessoa e por mês
opcoes = {
    "terminar, no prazo prometido":   saldo(6, 6, CUSTO, 70),
    "terminar, no ritmo real":        saldo(16, 6, CUSTO, 70, chance=0.6),
    "parar nos clientes pequenos":    saldo(2, 3, CUSTO, 30, chance=0.95),
    "desligar o novo":                saldo(1, 6, CUSTO, 0),
}
for nome, valor in sorted(opcoes.items(), key=lambda o: -o[1]):
    print(f"{nome}: {valor:,.0f} mil")
```

A primeira linha é a que o projeto apresenta. A segunda usa o ritmo dos **últimos** cinco meses, e não o do plano. Entre as duas está a conversa inteira. A opção do meio, congelar o escopo nos pequenos, não estava na mesa porque ninguém queria chamar de fim o que parecia desistência.

E verifique o que muda a ordem. Se terminar rendesse cinco vezes mais por mês, ou se o sistema antigo perdesse o suporte em um ano, a resposta seria outra. Leve isso **escrito**.

### Por que ninguém diz

- Quem trabalha nele teme pelo próprio lugar.
- Quem patrocinou teme a pergunta "por que começou?".
- Quem desconfia acha que alguém com mais informação está cuidando.

São medos razoáveis. Um texto que prova com números que o projeto fracassou não responde a nenhum deles, e será combatido por pessoas inteligentes.

### A conversa com quem patrocina

Primeiro, a sós. Nunca em uma reunião, nunca por escrito antes de falar. Uma abertura que funciona:

> "Com o que sabíamos em março do ano passado, começar foi razoável. Aprendemos duas coisas desde então: os contratos grandes são mais variados do que pareciam, e o ritmo é a metade do previsto. Queria decidir com você o que fazer com isso, antes que outra pessoa pergunte."

O que ela faz: separa a decisão antiga da nova, oferece **controle** a quem mais tem a perder e cria urgência sem ameaça. Prepare-se para três respostas: "me dê mais um trimestre", "você não conhece a história" e silêncio.

Para a primeira, aceite, com condição: *o que precisa ser verdade até 30 de junho para continuarmos?* Escrevam juntos, com número. É o critério que devia ter existido no primeiro mês.

### Encerrar com cuidado

1. **As pessoas primeiro.** Cada uma sabe para onde vai antes do anúncio. Quem viveu um encerramento mal conduzido nunca mais avisa que um projeto vai mal.
2. **O que fica.** Os testes com casos reais, o mapa dos contratos, a lista de regras que ninguém conhecia. Alguém precisa ser dono disso, por nome.
3. **Desligar de verdade.** Servidores, acessos, contratos, alertas. Projeto encerrado que continua ligado é dívida com um nome novo.
4. **Contar a história.** Uma página: o que tentamos, o que aprendemos, o que faríamos diferente. Assinada por quem patrocinou, se possível.

### Prevenir

Todo projeto acima de três meses começa com três linhas: o que nos faria **parar**, quem decide e quando olhamos. É fácil combinar isso no dia em que todos estão otimistas.

### Pratique

O diretor aceita encerrar, mas pede que o anúncio diga "projeto concluído com sucesso, em escopo reduzido". A equipe sabe que não foi isso. O que você faz?

<details><summary>Resposta comentada</summary>

Procure a frase que é verdadeira **e** que ele consegue assinar. "Concluímos a parte dos clientes pequenos, que já fatura 60% dos contratos, e decidimos não seguir para os grandes, porque custaria mais do que renderia" diz tudo, sem humilhar e sem mentir. A palavra "decidimos" ajuda: encerrar é um ato, e não um acidente. Explique a ele o custo do outro texto: a equipe inteira saberá que é falso, e a próxima má notícia não chegará. Se ainda assim ele insistir em chamar de sucesso, distinga exagero de engano. Um tom otimista é problema dele. Uma afirmação falsa que leve alguém a decidir mal, como um cliente grande contando com a migração, não pode sair com o seu nome, e você deve dizer isso com clareza, a ele, antes de qualquer outra pessoa.

</details>

### Cartões

**P:** Por que o que já foi gasto não entra na decisão de continuar um projeto?
**R:** Não volta em nenhuma das opções. Compare só o que falta gastar e ganhar em cada uma.

**P:** O que um painel parado em 85% há meses costuma indicar?
**R:** Que o que falta não foi entendido. Peça a lista de casos restantes e use o ritmo recente, e não o do plano.

**P:** Como abrir a conversa com quem patrocina um projeto que deve acabar?
**R:** A sós, separando a decisão antiga, razoável na época, da nova, com o que se aprendeu.

**P:** Que combinado no início de um projeto facilita encerrá-lo?
**R:** O que faria parar, quem decide e quando olhar.

## Caso: a data que já foi anunciada

"O presidente anunciou no evento: lançamos em 1º de setembro." Você soube junto com o público. Cinco equipes precisam entregar partes. Hoje é 10 de maio, e a sua tarefa é "garantir a data".

### Antes de discutir, calcule

Você pergunta a cada equipe. Todas dizem que dá, com 80% de confiança. Parece ótimo:

```python
import random
r = random.Random(1)

equipes = 5
print(f"todas no prazo, se forem independentes: {0.8 ** equipes:.0%}")

def lancamento(partes, integrar):
    """Semanas até lançar: a parte mais lenta, mais a integração."""
    return max(r.triangular(*p) for p in partes) + r.triangular(*integrar)

partes = [(8, 22, 11), (6, 15, 9), (9, 26, 12), (5, 13, 7), (6, 16, 9)]      # mínimo, máximo, mais provável
def chance(partes, limite=16, vezes=40_000):
    return sum(lancamento(partes, (1, 5, 2)) <= limite for _ in range(vezes)) / vezes

print(f"em 16 semanas, com as cinco partes: {chance(partes):.0%}")
print(f"adiando a parte mais incerta:       {chance(partes[:2] + partes[3:]):.0%}")
print(f"adiando as duas mais incertas:      {chance([partes[1], partes[3], partes[4]]):.0%}")
print(f"com as cinco, em 22 semanas:        {chance(partes, limite=22):.0%}")
```

Cinco equipes confiáveis produzem um lançamento **improvável**. Não é culpa de ninguém: quem depende de todos espera pelo mais lento, e a integração vem depois. O presidente ouviu "80%" cinco vezes e entendeu 80%.

<details><summary>Pare aqui: você tem esses números. Com quem fala, e o que propõe?</summary>

Falar só "não dá" transfere o problema e gasta a sua credibilidade: já se ouviu isso antes sobre coisas que deram. Falar "vamos tentar" guarda a surpresa para agosto. A resposta útil é uma lista de **escolhas**, com a chance de cada uma, para quem pode escolher. E o momento é agora: em maio há quatro ou cinco opções; em agosto, uma.

</details>

### Descobrir o que foi prometido

Volte ao anúncio e leia as palavras. "Lançamos em setembro o novo aplicativo para lojistas." Não disse **todos** os lojistas, nem com quais funções. Pergunte a quem escreveu: o que precisa ser verdade em 1º de setembro para que ninguém fique constrangido? A resposta foi menor do que todos temiam: 50 lojistas usando, e um deles no palco.

Datas anunciadas são rígidas. O que cabe dentro delas quase nunca é.

### A proposta em uma página

> **Em 1º de setembro, 50 lojistas usam pedidos, estoque e pagamentos no aplicativo novo.** Chance estimada: cerca de 80%.
> Relatórios chegam em outubro. Conciliação, a parte mais incerta, em novembro.
> Lançar tudo em setembro tem menos de 25% de chance. Só saberíamos do atraso em agosto.
> **Decisão que preciso até sexta:** começar com esses 50 lojistas, já escolhidos pelo comercial.

Quatro coisas fazem esse texto funcionar: mantém a data, que é o que não se pode mudar; dá nome ao que fica de fora; compara chances; e pede uma decisão pequena, com prazo.

### Trabalhar para a data

- **Integrar primeiro.** Na semana 3, as partes conversam, mesmo que devolvam dados falsos. A integração é onde os atrasos se escondem.
- **Pontos sem retorno.** Até quando dá para cortar cada parte? Marque as datas. Depois delas, o corte custa mais do que terminar.
- **Um número por semana**: a chance estimada, com o motivo da mudança. De 80% para 65% em junho é informação. A mesma notícia em agosto é crise.
- **Proteger quem avisa.** Na primeira vez que alguém trouxer um atraso, agradeça em público. A segunda pessoa está observando.

### O que não fazer

Pôr mais gente em julho atrasa. Cortar testes troca um atraso visível por um lançamento ruim no palco. E pedir horas extras por quatro meses funciona por quatro **semanas**: guarde para o fim, com data para acabar, e peça em vez de supor.

### Depois do lançamento

Converse sobre a origem. Não para cobrar: para que o próximo anúncio passe por alguém que saiba dizer a chance. A pergunta que cabe é: *como podemos responder em dois dias, da próxima vez que você precisar de uma data?* O presidente anunciou porque precisava de uma, e ninguém tinha uma resposta rápida.

### Pratique

Em 20 de julho, a chance estimada caiu para 55%. A causa: a equipe de estoque perdeu uma pessoa, que saiu da empresa. O diretor pede para **não** informar o presidente "até termos certeza". O que você faz?

<details><summary>Resposta comentada</summary>

Certeza só existe em setembro. O que o diretor pede, na prática, é que o presidente saiba quando não houver mais opções. Mas ele tem um motivo, talvez o de não parecer alarmista, e vale descobri-lo. Ofereça uma saída em que ele leva a notícia com um plano: "caímos para 55%; se o cadastro de estoque ficar manual para os 50 lojistas, voltamos a 75%; precisamos decidir até o dia 27". Isso é uma atualização, e não um alarme, e ele aparece como quem está no controle. Se ele ainda recusar, diga com clareza que o número semanal foi combinado e que você não vai informar 80% sabendo que são 55%. Avise a **ele** antes de qualquer passo. A partir daí há um risco pessoal, e só você sabe avaliá-lo. O que não tem defesa é o silêncio, seguido de surpresa, com o registro mostrando que você sabia.

</details>

### Cartões

**P:** Cinco equipes têm, cada uma, 80% de chance de cumprir o prazo. Qual a chance de todas cumprirem?
**R:** Cerca de 33%, se forem independentes. O lançamento espera pela mais lenta.

**P:** Uma data foi anunciada sem consulta. O que investigar primeiro?
**R:** O que exatamente foi prometido. A data é rígida, mas o que cabe nela quase nunca é.

**P:** O que deve vir primeiro em um projeto com várias equipes e data fixa?
**R:** A integração, mesmo com dados falsos. É nela que os atrasos se escondem.

**P:** Por que informar a chance estimada toda semana?
**R:** A queda aparece cedo, enquanto ainda há opções. A mesma notícia perto da data é uma crise.

## Caso: a promoção negada

Dois lados da mesma mesa. No primeiro, a promoção negada é a sua. No segundo, é você quem precisa negar. Quem só pensou em um dos lados conduz mal o outro.

### A situação

Rafael é sênior há quatro anos. Neste ciclo, liderou a troca do sistema de busca, orientou duas pessoas e resolveu os três piores incidentes do ano. A promoção a staff foi negada. O retorno, em uma frase: *"faltou impacto além do time"*.

<details><summary>Pare aqui: o retorno é justo? O que Rafael deveria perguntar?</summary>

Pode ser justo e é inútil do jeito que veio. As perguntas que o tornam útil: *que exemplo, de alguém aprovado, mostra o que faltou no meu?* *Alguma das pessoas na sala não conhecia meu trabalho?* *Se eu fizer exatamente X em seis meses, você defende o caso?* A última é a mais importante. Se a resposta for vaga, o obstáculo não é o que está escrito.

</details>

### O que a comissão viu

O caso dele, em uma página, dizia **o que fez**: "liderou a migração da busca, com redução de 40% na latência". A comissão, que decide 30 casos em uma tarde, procurava outra coisa: o que mudou na **organização** porque ele estava lá.

O material existia, e ele o deixou de fora por parecer pouco técnico:

- Convenceu outras duas equipes a abandonar a busca própria. Isso é impacto além do time, e apareceu como detalhe em um parágrafo.
- O modo de comparar resultados que ele criou hoje é usado por quatro equipes.
- Depois dos três incidentes, ele viu que tinham a mesma causa e **não** propôs nada. Resolveu cada um muito bem.

O terceiro ponto era a lacuna verdadeira. Apagar o mesmo incêndio três vezes é trabalho excelente de sênior.

### Três diagnósticos possíveis

1. **Falta o trabalho.** O escopo dele não permitia. É preciso outro problema, e não mais esforço no atual.
2. **Falta a evidência.** O trabalho existe, e quem decide não sabe. É preciso escrever melhor, e que outras pessoas falem dele.
3. **Falta a vaga.** A área já tem staff suficiente, ou não há orçamento. Nenhum esforço muda isso, e a pessoa merece saber.

Trate um como se fosse outro e você perde um ano. O terceiro é o que menos se diz em voz alta. Pergunte diretamente: *se meu caso fosse perfeito, haveria lugar neste ciclo?*

### O plano de Rafael

Ele escolheu **um** problema: os incidentes repetidos, que atravessavam três equipes. Combinou com a gestora o que contaria como sucesso. Pediu a uma principal de outra área que acompanhasse, com uma conversa por mês. E entregou a outra pessoa o que fazia melhor, a rotina da busca, para ter tempo.

Repare no custo. Durante uns meses, ele pareceu **menos** produtivo. Sem o combinado prévio, isso o teria prejudicado.

E definiu um limite: dois ciclos. Se fizesse o combinado e a resposta continuasse vaga, procuraria outro lugar, sem drama. Permanecer indefinidamente em um lugar que não consegue dizer o que falta também é uma decisão.

### Do outro lado da mesa

Agora você é quem conta a alguém que não passou. O que respeita a pessoa:

- **Sem surpresa.** Se ela não esperava, a falha foi sua, nos seis meses anteriores.
- **Diga a decisão na primeira frase.** Três minutos de elogio antes da notícia são três minutos de angústia.
- **Um motivo, com exemplo**, e não cinco. Cinco soam como desculpas.
- **O que é da pessoa e o que não é.** Se foi orçamento, diga. Inventar uma lacuna para poupar a empresa faz alguém trabalhar um ano no problema errado.
- **Nada de promessa.** "Na próxima sai" é uma dívida que você não controla. Prometa o que pode cumprir: defender o caso, abrir um problema do tamanho certo, revisar em três meses.
- Depois, **silêncio**. A pessoa não vai planejar nada naquele dia. Marque outra conversa para a semana seguinte.

### Quem não aparece

Antes de aceitar que "faltou impacto", olhe para quem recebe os problemas grandes. Eles costumam ir para quem já é conhecido, e quem faz o trabalho que mantém o time de pé, como organizar, receber e documentar, chega à comissão sem um caso. Se você distribui trabalho, conte: nos últimos doze meses, a quem você entregou os três problemas mais visíveis? Mudar essa lista tem mais efeito do que melhorar o formulário.

### Pratique

Escreva o seu caso para o próximo nível, em uma página, como se a comissão nunca tivesse ouvido falar de você. Depois, risque toda frase que um sênior forte também poderia escrever.

<details><summary>O que observar no que sobrou</summary>

Se sobrou quase nada, há dois caminhos, e você já sabe qual: o trabalho não existe ainda, ou você o contou pelo lado errado. Releia o que riscou e pergunte, a cada item, *e o que aconteceu por causa disso, com quem não era do meu time?* Muitas vezes a frase boa está um passo adiante da que você escreveu. Troque "criei" por "hoje, quatro equipes usam", com nomes. Confira também se cada afirmação teria uma **testemunha**: alguém de fora que a confirmaria sem você pedir. Um caso sem testemunhas depende de a sua gestora falar bem, e ela terá dois minutos. E se nem você se convence com a página, melhor descobrir hoje do que no ciclo.

</details>

### Cartões

**P:** Que três diagnósticos separar depois de uma promoção negada?
**R:** Falta o trabalho, falta a evidência ou falta a vaga. Cada um pede uma ação diferente.

**P:** Que pergunta revela se um retorno sobre promoção é confiável?
**R:** "Se eu fizer exatamente isto em seis meses, você defende o caso?"

**P:** Resolver três vezes o mesmo tipo de incidente é evidência de nível staff?
**R:** Não. É excelente trabalho de sênior. No nível staff, espera-se remover a causa comum.

**P:** Ao dar a notícia de uma promoção negada, o que dizer primeiro?
**R:** A decisão. Depois, um motivo com exemplo, separando o que é da pessoa do que é da empresa.

## Uma semana de principal

Para fechar, um simulado. Você é principal em uma empresa com 120 pessoas de engenharia. É segunda-feira, 8h30, e há sete assuntos esperando. Você tem cerca de **quinze horas** livres na semana; o resto já é reunião.

Leia os sete. Para cada um, decida: *faço agora, faço depois, passo a alguém, ou não faço*. Escreva uma linha de motivo. Só então leia os comentários.

### Os sete assuntos

1. Uma equipe quer trocar o banco relacional por um de documentos e pede sua aprovação até quarta. O texto tem 14 páginas.
2. O diretor comercial escreve: "o cliente X exige certificação de segurança até março, senão cancela". É 8% da receita.
3. Um incidente de sábado foi resolvido. O relatório diz: "causa: erro humano. Ação: mais atenção".
4. Uma sênior muito boa pede meia hora "quando der". Ela nunca pede.
5. Convite para falar em uma conferência importante. A resposta vence na sexta, e a palestra é em quatro meses.
6. Você descobre, por acaso, que duas equipes estão construindo a mesma ferramenta de relatórios.
7. O protótipo que você mesmo está programando está a "uns dois dias" de funcionar.

<details><summary>Pare aqui: escreva as sete decisões e em que ordem</summary>

Se você pôs o 7 no começo, não está só: é o único que dá prazer e que depende só de você. Se o 4 ficou para o fim, leia com atenção o comentário sobre ele.

</details>

### Comentários

**O 4 vem primeiro**, hoje, mesmo que sejam vinte minutos. Quem nunca pede e pediu pode estar com uma proposta de fora, com um conflito sério ou com um problema que viu e ninguém quer ouvir. É o assunto com mais chance de ser urgente e o único que **não diz** que é. Se não for nada, você gastou vinte minutos com uma das suas melhores pessoas.

**O 2 vem em seguida**, e começa com uma pergunta, e não com um projeto. O que exatamente o contrato exige: a certificação, um relatório de auditoria, ou respostas a um questionário? O prazo de março é do cliente ou de quem escreveu a mensagem? Muitas vezes uma carta com o plano e as datas basta. Uma hora hoje evita prometer, por engano, um ano de trabalho em dez semanas. Se for mesmo a certificação, é assunto de diretoria, ainda esta semana.

**O 1 pede uma conversa, e não uma aprovação.** Troque a leitura de 14 páginas por três perguntas: que consulta o banco atual não atende, com número? Como voltariam atrás? Quem opera isso às 3 da manhã? Se as respostas forem boas, a decisão é **deles**. E pergunte por que precisam da sua aprovação: se a regra existe, talvez seja ela o problema.

**O 6 é o que mais rende**, e o mais fácil de adiar. Hoje, uma mensagem aos dois líderes, no mesmo texto: "vocês sabem um do outro?". Nada além disso. Decidir por eles na segunda-feira seria cedo: podem ser ferramentas diferentes com o mesmo nome. Mas anote a pergunta maior: por que **você** descobriu por acaso?

**O 3 é do líder da equipe**, com um empurrão seu. Devolva com uma pergunta: *o que tornou esse erro possível, e o que impediria o próximo?* Reescrever o relatório ensinaria que basta esperar por você. Se for o quinto relatório assim neste trimestre, há um padrão, e aí o trabalho é seu.

**O 5 espera até quinta**, e a resposta depende de uma pergunta: isso serve a algo que você já quer fazer este ano? Contratar, firmar uma ideia, aprender um tema. Se sim, aceite. Se é só honroso, indique a sênior do assunto 4 ou alguém pronto para aparecer. É uma das coisas mais valiosas que você pode dar, e custa uma mensagem.

**O 7 é o mais difícil de julgar.** Programar mantém você honesto sobre o sistema. Mas "uns dois dias" são a semana inteira do seu tempo livre, e há três meses eram dois dias também. Alguém depende dele? Então entregue a quem possa terminar, e revise. Ninguém depende? Então é estudo, legítimo, com hora marcada: duas horas na sexta.

### A conta da semana

Somando: vinte minutos, duas horas, uma hora, quinze minutos, dez minutos, dez minutos e duas horas. Dá menos de seis horas. As outras **nove** são para o que não apareceu na lista: o problema importante e sem dono que você escolheu para o ano.

Esse é o teste. Os sete assuntos chegaram até você. Nenhum foi escolhido por você. Uma pessoa principal que responde muito bem a tudo o que chega está fazendo um trabalho útil, que não é o seu.

```mermaid
%% Duas perguntas separam o que chega. O tempo que sobra é para o que nunca chega sozinho.
flowchart TD
  C([Chegou um assunto]) --> S{{Só eu posso?}}
  S -->|não| P[Passar, com contexto e autoridade]
  S -->|sim| E{{Esperar piora?}}
  E -->|sim| A[Hoje]
  E -->|não| D[Com hora marcada]
  P --> T([Tempo para o problema sem dono])
  D --> T
```

### Pratique

Faça o mesmo com a sua semana de verdade. Liste o que está esperando por você agora, decida cada item em uma linha e some as horas. Depois, bloqueie na agenda as que sobraram, com o nome do problema que escolheu.

<details><summary>O que costuma aparecer</summary>

Três padrões. **Não sobrou nada**: olhe para as reuniões fixas, que não entraram na lista porque pareciam parte da mobília. Quais existem há mais de um ano, e o que aconteceria se você faltasse a uma? Falte e veja. **Tudo parecia só seu**: escolha o item em que isso é menos verdade e passe a alguém que faria 70% tão bem. A diferença é o preço de ele aprender, e em seis meses ela desaparece. **Você não soube escrever o nome do problema do ano**: é o achado mais importante, e a trilha inteira volta para ele. Releia a primeira aula, com as suas últimas quatro semanas na mão, e repare no que as pessoas reclamam e ninguém assume.

</details>

### Cartões

**P:** Uma pessoa que nunca pede ajuda pede meia hora "quando der". Que prioridade tem?
**R:** Alta, no mesmo dia. É o tipo de urgência que não se anuncia.

**P:** Um relatório de incidente termina em "mais atenção". O que uma pessoa staff faz com ele?
**R:** Devolve com uma pergunta sobre o que tornou o erro possível. Reescrever ensinaria a depender dela.

**P:** Como decidir se aceita um convite honroso?
**R:** Perguntando se serve a algo que você já queria fazer. Se não, indique alguém pronto para aparecer.

**P:** Por que responder bem a tudo o que chega não é o trabalho de uma pessoa principal?
**R:** O que chega foi escolhido por outros. O papel dela é achar o problema importante que não tem dono.
