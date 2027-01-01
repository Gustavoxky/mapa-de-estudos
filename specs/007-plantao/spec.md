# 007: plantão

O título e os objetivos de um cenário já dizem boa parte do diagnóstico. No plantão, a pessoa recebe só um alerta, como em um incidente de verdade.

## Requisitos

- **R1.** O app sorteia um incidente entre os que não estão no ar. Prefere os ainda não resolvidos e evita repetir o último.
- **R2.** Até o fim, a tela não mostra o nome, as etapas, as pistas nem a saída do Docker, que os revelariam. Mostra o alerta, quando se considera resolvido e o que cada máquina oferece.
- **R3.** Resolver é fazer o sintoma passar e continuar ausente por um tempo. Um alívio que não dura é recusado, e a tela diz apenas que o problema voltou ou que continua, sem o motivo.
- **R4.** Qualquer solução que atinja o resultado vale. Só entram incidentes que já sobem com o defeito, ou que o app consegue provocar sozinho, e cuja conferência olha o resultado. Ficam de fora os que exigem um arquivo ou uma resposta específica.
- **R5.** O tempo vai da subida, ou do problema provocado, até o início do período sem falhas. Recarregar a página não perde o plantão.
- **R6.** No fim, ou quando a pessoa desiste, a tela conta o que era e leva ao roteiro completo, com as mesmas máquinas no ar.
- **R7.** O progresso guarda se cada incidente já foi resolvido e o menor tempo. A cópia o leva. Não conta como cenário concluído, pois cobre só parte dele.
- **R8.** Quando um alívio simples esconde a causa, como reiniciar, o app provoca o problema de novo depois que a pessoa diz que resolveu. A tela avisa disso antes.

Quem procurar acha o nome: ele está no `docker ps` e no navegador. Não há proteção contra isso.
