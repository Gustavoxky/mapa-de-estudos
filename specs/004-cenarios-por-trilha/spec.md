# 004: cenários para as trilhas descobertas

Os 18 cenários de `001` e `003` cobrem falhas de banco, filas, cache e publicação. Engenharia de IA não tem nenhum, e Pentest, Soluções e Temas para 2027 têm poucos. Aqui entram doze, e o total vai a 30.

## Critério

Cenário serve para o que se aprende operando. Matemática, pesquisa e inglês ficam com exercícios, revisão e áudio.

## Regras, além das de `003`

- **Modelo simulado.** Os cenários de IA não chamam modelo nenhum: um programa previsível faz o papel dele, e a tela diz isso. Assim rodam sem internet, chave ou placa de vídeo, e a conferência dá sempre a mesma resposta. Ensinam a operar e a proteger o que fica em volta do modelo.
- **Ataques só dentro do cenário.** Os de segurança atacam uma máquina do próprio cenário, em rede fechada, e toda falha explorada é corrigida na etapa seguinte.
- **Código comum** dos ambientes em Python fica em `modulos/cenarios/ambientes/comum/`, montado só para leitura.

## Lotes

1. IA: a busca que falha em silêncio, o agente que obedece ao documento, o assistente que piorou sozinho, a conta que disparou.
2. Pentest: injeção de SQL, o servidor que busca endereços, o token sem verificação, a cadeia de falhas pequenas.
3. Soluções, 2027 e operação: o backup que não restaura, um cliente que derruba os outros, a dependência adulterada, a lentidão sem culpado.
