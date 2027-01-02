# 015: revisar pull requests

Situação: prontos o formato, a tela e 9 PRs.

Ler código dos outros, e cada vez mais o escrito por IA, é onde alguém sênior passa boa parte do dia. A aula "Revisar código de verdade" ensina, mas só tem um exemplo. Aqui a pessoa revisa um PR inteiro, comenta nas linhas, decide e compara com uma revisão de referência.

## Requisitos

- **R1.** A tela mostra o título, a descrição de quem enviou e as mudanças de cada arquivo, com números de linha. O texto do PR é plausível: os testes passam, e a descrição não aponta os problemas.
- **R2.** A pessoa comenta em qualquer linha e dá um peso: *impede*, *sugestão* ou *curiosidade*, os mesmos da aula.
- **R3.** Ela decide entre aprovar e pedir mudanças. Só depois vê a referência. Dá para enviar sem nenhum comentário: aprovar também é uma resposta.
- **R4.** A referência traz cada achado com a linha, o peso, o efeito concreto e uma saída. Um comentário perto da linha já vem marcado como encontrado, e a pessoa corrige a marca.
- **R5.** Há iscas: trechos que parecem errados e estão certos, com a explicação. Barrar sem motivo também custa.
- **R6.** Pelo menos um em cada três PRs deve ser aprovado. Sem isso, a pessoa aprende a sempre barrar.
- **R7.** Os comentários ficam no navegador, sobrevivem à recarga e vão na cópia do progresso.
- **R8.** Funciona também no site público: não precisa de Docker.
- **R9.** Todo defeito que impede a aprovação foi provado executando o código do PR, e não só por leitura.

## Formato

Um arquivo por PR em `conteudo/prs/`: cabeçalho, descrição, um bloco `diff` por arquivo, `## Achados` e `## Iscas`. Cada achado aponta a linha citando um trecho dela, que precisa aparecer uma vez só nas mudanças. Um teste confere isso e a conta de linhas de cada bloco.

## Os PRs

| PR | Decisão certa | O que treina |
|---|---|---|
| Insistir nos avisos que falham | pedir mudanças | espera dentro da transação, identidade da mensagem, falha contada como sucesso |
| Estorno parcial no painel | pedir mudanças | regra ausente, corrida, chamada externa antes do registro |
| Paginar os pedidos por cursor | aprovar | reconhecer código incomum que está certo |
| Guardar a página do produto em cache | pedir mudanças | o que entra na chave, limpar antes de confirmar |
| Baixar os anexos do chamado | pedir mudanças | acesso ao objeto de dentro, conteúdo de quem enviou, erro fora da rota |
| Triagem de chamados com IA | pedir mudanças | decisão entregue ao modelo, resposta fora do formato |
| Simplificar o fechamento do pedido | pedir mudanças | refatoração por IA que muda o comportamento |
| Tornar obrigatória a moeda do pedido | aprovar | migração longa com travas curtas |
| Consultar as transportadoras ao mesmo tempo | aprovar | concorrência correta em Go atual |

## Fora desta etapa

Contar os PRs na página inicial, trazê-los de volta na revisão espaçada e corrigir o texto dos comentários automaticamente.
