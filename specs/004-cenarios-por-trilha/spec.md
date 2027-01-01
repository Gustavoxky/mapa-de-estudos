# 004: cenários para as trilhas descobertas

Os 18 cenários de `001` e `003` cobrem falhas de banco, filas, cache e publicação. Engenharia de IA não tem nenhum, e Pentest, Soluções e Temas para 2027 têm poucos. Aqui entram doze, e o total vai a 30.

## Critério

Cenário serve para o que se aprende operando. Matemática, pesquisa e inglês ficam com exercícios, revisão e áudio.

## Regras, além das de `003`

- **Modelo simulado.** Os cenários de IA não chamam modelo nenhum: um programa previsível faz o papel dele, e a tela diz isso. Assim rodam sem internet, chave ou placa de vídeo, e a conferência dá sempre a mesma resposta. Ensinam a operar e a proteger o que fica em volta do modelo.
- **Ataques só dentro do cenário.** Os de segurança atacam uma máquina do próprio cenário, em rede fechada, e toda falha explorada é corrigida na etapa seguinte.
- **Código comum** dos ambientes em Python fica em `modulos/cenarios/ambientes/comum/`, montado só para leitura.

## Cenários

| Cenário | Aula | O que se pratica |
|---|---|---|
| `busca-silenciosa` | ia-14 | Perceber a queda pelos cliques, reindexar ao lado, barrar um modelo pior |
| `agente-obediente` | futuro-2 | Política por ação, fora do alcance do texto, e aprovação do que é caro |
| `assistente-piorou` | ia-17 | Abrir a média, aceitar dois formatos, fixar versão com reserva |
| `custo-disparou` | ia-16 | Custo por cliente, começo estável do texto, limite por passo e por dia |
| `busca-injetada` | pentest-4 | Prova mínima, parâmetros, lista fixa na ordenação |
| `endereco-interno` | pentest-14 | Chegar à rede interna pela loja, conferir a máquina e cada salto |
| `token-aceito` | pentest-17 | Algoritmo decidido pelo servidor; emissor, destino e prazo |
| `falhas-pequenas` | pentest-18 | Encadear achados e escolher o menor corte |
| `copia-vazia` | solucoes-10 | Restaurar, falhar em voz alta, provar toda manhã |
| `cliente-barulhento` | arquitetura-9 | Consumo por cliente, fila justa, limite individual |
| `pacote-trocado` | futuro-17 | Ler o que roda na instalação, travar o conteúdo, ambiente sem segredos |
| `lentidao-sem-dono` | engenharia-12 | Separar por campo, completar o rastro, trocar 40 idas por uma |

A lista da tela é agrupada por assunto, em `grupos`, em `modulos/cenarios/cenarios.ts`.
