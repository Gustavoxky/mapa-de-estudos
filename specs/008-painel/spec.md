# 008: o app como ferramenta

O layout anterior tratava tudo como lista, com o mesmo peso, e escondia a prática. Esta versão organiza o app como um painel de trabalho, para quem já tem experiência.

## Requisitos

- **R1.** No computador, o menu fica na lateral e separa Estudar de Praticar. O Plantão é um item próprio. Em telas de até 1000 px, o menu vai para o rodapé, com quatro destinos e "Mais".
- **R2.** O início responde, sem rolar, o que fazer agora: a próxima aula, os cartões vencidos e o plantão. Depois vêm os números e as trilhas.
- **R3.** O progresso aparece como régua, com uma marca por aula ou etapa. Ela mostra o tamanho e o quanto já foi, sem barras vazias.
- **R4.** As telas usam a largura disponível. Só a leitura mantém a linha curta.
- **R5.** O estado do Docker ocupa uma linha quando está tudo pronto e se abre quando falta algo.
- **R6.** A cor indica o que fazer ou o estado de algo. O resto é neutro. O contraste mínimo continua 4,5.
- **R7.** O visual é o de um terminal antigo com néon: fundo preto, verde como cor principal, magenta para o plantão e âmbar para o que pede atenção. Títulos e menu usam a fonte de código; o texto corrido, não. As aulas não têm linhas de varredura, e quem pede menos movimento não vê o cursor piscar.
