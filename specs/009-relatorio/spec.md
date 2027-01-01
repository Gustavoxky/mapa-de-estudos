# 009: o relatório do plantão

Consertar é metade do trabalho. A outra metade é explicar o que houve de um jeito que evite o próximo. Até a `v1.3.0`, o plantão contava a causa assim que o sintoma passava, e a pessoa não precisava formular nada.

## Requisitos

- **R1.** Depois de resolver, e antes de ver a causa, a pessoa escreve três partes: o que causou, o impacto e como evitar a próxima. O tempo do plantão já parou.
- **R2.** O nome do cenário e a referência só aparecem depois que ela pede para comparar ou pula o relatório.
- **R3.** Na comparação, cada parte do texto aparece junto dos pontos de referência, e a pessoa marca os que já tinha citado. O app não corrige nem dá nota ao texto: só guarda o que ela marcou.
- **R4.** As máquinas continuam no ar enquanto ela escreve, para medir o impacto. Recarregar a página não perde o texto.
- **R5.** O último relatório de cada incidente fica no progresso, com os pontos que faltaram, e vai na cópia. A página do plantão permite relê-lo.
- **R6.** Quem desiste não escreve: vê a causa e os pontos.
- **R7.** Os pontos descrevem o que as máquinas do cenário mostram. Em "como evitar", valem ações que removem a possibilidade, barram o erro ou avisam antes. "Ter mais cuidado" não entra.

## Fora desta versão

Correção do texto por IA, que exigiria uma chave ou um modelo local. Linha do tempo e partes em inglês.
