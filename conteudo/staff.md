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
