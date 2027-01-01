# 012: aviso de versão nova

Quem baixou o app não tinha como saber que saiu outra versão.

## Requisitos

- **R1.** No app local, o início avisa quando há versão mais nova, com a atual, a nova, o que mudou e como atualizar.
- **R2.** Quem consulta é o servidor local, e não a página, que continua sem acesso a endereços de fora. Ele só pergunta ao GitHub qual é a última versão. Não envia progresso, identificador nem a versão em uso; o GitHub vê só o endereço de rede, como em qualquer acesso.
- **R3.** A consulta ocorre no máximo uma vez a cada 12 horas, enquanto o app está aberto. Sem internet, nada aparece e nada atrasa.
- **R4.** A pessoa pode desligar a consulta no início. Desligada, nenhum pedido sai da máquina por causa dela.
- **R5.** O app não se atualiza sozinho. O aviso pede para fechá-lo antes: com ele aberto, o instalador reabriria a versão antiga. O progresso fica no navegador e continua lá.
- **R6.** O site público não mostra nada disso: ele é sempre a última versão.
- **R7.** O texto de cada versão em Releases vem de `NOVIDADES.md`.
