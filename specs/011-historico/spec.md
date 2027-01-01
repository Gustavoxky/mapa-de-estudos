# 011: histórico e sugestão de treino

O progresso guardava só o melhor resultado de cada cenário. Não dava para ver evolução nem saber em que assunto falta prática.

## Requisitos

- **R1.** Cada cenário concluído e cada plantão encerrado viram uma tentativa no progresso: data, tempo, ajudas e se foi resolvido. Conferir de novo na mesma subida não cria outra.
- **R2.** Ficam as 1.000 tentativas mais recentes. A cópia as leva, e juntar duas cópias não repete nenhuma.
- **R3.** A página de histórico agrupa por assunto e, em cada cenário, mostra as tentativas em ordem e o tempo da primeira e da última.
- **R4.** O início sugere um cenário quando há motivo, e diz qual é:
  - o assunto em que a pessoa mais usou ajuda ou desistiu, entre as 4 últimas tentativas dele, se foram ao menos 2 e a média passou da metade;
  - se não houver, um assunto nunca praticado, depois de 3 tentativas em outros.
- **R5.** Dentro do assunto, a ordem é: um cenário vencido na revisão, um ainda não concluído, o que foi feito há mais tempo.
- **R6.** O tempo é de relógio, com as pausas. Por isso ele não entra na sugestão e só é comparado com o do mesmo cenário.

O que foi feito antes desta versão não aparece: só o melhor resultado tinha sido guardado, sem data confiável.
