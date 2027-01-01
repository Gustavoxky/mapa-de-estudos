# 010: cenários na revisão espaçada

Até a `v1.3.0`, só os cartões voltavam. Um cenário concluído uma vez, muitas vezes com os comandos à vista, nunca mais era pedido.

## Requisitos

- **R1.** Um cenário concluído volta depois de 7, 21, 45 ou 90 dias. O começo é em 7.
- **R2.** O que decide é a subida em que todas as etapas passaram:
  - sem nenhuma ajuda, avança um intervalo;
  - com até uma ajuda por etapa, em média, repete o intervalo;
  - com mais que isso, ou fora do modo sem ajuda, recomeça em 7 dias.
- **R3.** Refazer antes do prazo não muda a data. Assim, repetir no mesmo dia não empurra a revisão para longe.
- **R4.** Os vencidos aparecem na Revisão e no alto da página de cenários, três por vez, do mais atrasado ao menos. O menu e o início os contam junto com os cartões.
- **R5.** Ao abrir um vencido, o modo sem ajuda já vem marcado. A pessoa pode desmarcar, e a preferência geral dela não muda sozinha.
- **R6.** Ao concluir, a tela diz em quantos dias o cenário volta.
- **R7.** Quem concluiu cenários em versões anteriores os recebe 7 dias depois da conclusão. A cópia leva as datas, e juntar duas cópias mantém a revisão mais recente.

Resolver um plantão não conta como revisão do cenário, porque cobre só parte das etapas.
