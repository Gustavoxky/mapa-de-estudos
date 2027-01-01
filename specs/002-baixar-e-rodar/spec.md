# 002 · Baixar e rodar com um clique

Situação: em implementação · Criada em 2027-01-01 · Muda a forma de início da 001

## Problema

Na 001, quem baixa o código ainda instala o Node, baixa dependências e gera o app. São passos demais para quem só quer usá-lo.

## Resultado esperado

Um botão baixa o app inteiro, pronto para o sistema da pessoa. Um duplo clique o abre no navegador. Lá dentro, ela estuda e sobe as máquinas de teste.

## Requisitos

- **R1** O botão aparece na página inicial do site e em Cenários, e baixa o pacote do sistema detectado. Os outros pacotes ficam ao lado, inclusive o de Mac com Intel, que o navegador nem sempre distingue.
- **R2** O pacote traz o Node e o app gerado. Iniciar não instala nada, não gera nada e funciona sem internet, exceto pelas aulas em áudio e pela imagem dos cenários.
- **R3** O app abre na página inicial, no navegador padrão, e atende só a própria máquina.
- **R4** O app local tem tudo o que o site tem. Os áudios tocam a partir do site, para o pacote não passar de 400 MB.
- **R5** Um comando de terminal baixa, confere o resumo SHA-256, instala em `~/.mapa-de-estudos` e executa. Rodar de novo atualiza.
- **R6** O Node embutido é conferido pelo SHA-256 fixado no projeto.
- **R7** Cada pacote é iniciado de verdade em macOS, Windows e Linux antes de ir para a página de downloads, e no Linux o cenário sobe e desce.
- **R8** Em celular, o site diz que o app roda no computador, em vez de oferecer um pacote inútil.

## O que não é possível

- O navegador não executa o que baixa. O duplo clique é da pessoa.
- Sem certificado pago da Apple e da Microsoft, o sistema avisa que o autor é desconhecido na primeira vez. O comando de terminal evita esse aviso.
- O Docker tem de ser instalado pela pessoa. O app diz como.
