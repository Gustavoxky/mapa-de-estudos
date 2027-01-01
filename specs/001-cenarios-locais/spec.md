# 001 · Cenários locais em contêineres

Situação: implementada; Windows e Linux ainda sem teste em máquina real · Criada em 2027-01-01

## Problema

O site roda código só no navegador. Falhas reais, como perder o servidor primário de um banco, não cabem ali: exigem vários processos, rede e disco. Hoje a pessoa teria de montar esse ambiente sozinha.

## Resultado esperado

Quem entra pelo GitHub Pages baixa o código, inicia o app na própria máquina com um duplo clique e, sem sair dele, sobe, opera, confere e apaga um cenário em contêineres.

## Histórias

1. **Baixar.** Como visitante do site, quero um botão que baixe o app e diga como iniciá-lo no meu sistema.
2. **Diagnosticar.** Como usuário local, quero saber se minha máquina roda os cenários e, se não, o que instalar.
3. **Praticar.** Como profissional sênior, quero derrubar o primário de um PostgreSQL de verdade, promover a réplica e reintegrar o servidor antigo, com um terminal dentro das máquinas.
4. **Limpar.** Quero apagar o cenário sem deixar rastro e sem tocar nos meus outros contêineres.

## Requisitos

### Site público
- **R1** A página Cenários lista os cenários e oferece o `.zip` do código.
- **R2** As instruções abrem no sistema detectado (macOS, Windows ou Linux), e a pessoa pode ver as dos outros.
- **R3** O site estático não contém a API local nem mostra botões que não funcionariam.

### Início
Substituído pela 002: o pacote já vem pronto. Vale só o R6.

- **R4** Há um arquivo de início por sistema. Sem Node 20.9 ou mais novo, ele diz isso e onde instalar.
- **R5** O início instala as dependências e gera o app só quando preciso, e abre o navegador.
- **R6** O servidor aceita conexões só da própria máquina (`127.0.0.1`).

### Diagnóstico
- **R7** Informa sistema, arquitetura, processadores, memória e disco livre.
- **R8** Para Docker, serviço do Docker e Compose, diz se está pronto, ausente, parado ou antigo, e o que fazer naquele sistema. O app nunca instala nada sozinho.
- **R9** Se algo obrigatório falta, o botão Subir fica desligado e explica por quê.

### Cenário
- **R10** Subir, ver o andamento, ver os logs, abrir um terminal, conferir e apagar acontecem dentro do app.
- **R11** O terminal é interativo (`psql`, Ctrl+C, setas) e abre dentro do contêiner, nunca na máquina da pessoa.
- **R12** Cada etapa tem uma conferência que olha o estado real do cenário, não o que a pessoa digitou, e diz o que falta.
- **R13** Apagar remove contêineres, redes e volumes do cenário, e só dele.
- **R14** Recarregar a página não perde o cenário: o estado vem do Docker.

### Segurança
- **R15** A API só existe quando o app foi iniciado para uso local. Recusa pedidos com `Host` ou `Origin` de fora e sem o cabeçalho próprio, o que barra outros sites e DNS rebinding.
- **R16** Só executa cenários, serviços e ações declarados no projeto. Nenhum texto do pedido vira argumento de comando na máquina.
- **R17** Os contêineres não publicam portas, não acessam a internet, não montam pastas da pessoa com escrita e têm limite de CPU, memória e processos.

## Cenário 1: o primário caiu

Duas máquinas com PostgreSQL 18, primária e réplica com replicação assíncrona, e uma loja que grava pedidos sem parar e anota cada um que o banco confirmou.

| Etapa | A conferência passa quando |
|---|---|
| 1. Ver a replicação | a réplica está recebendo o WAL do primário |
| 2. Derrubar o primário | a máquina primária está desligada |
| 3. Promover a réplica | a réplica aceita escrita e a loja voltou a gravar nela |
| 4. Reintegrar o antigo primário | ele está de volta como réplica do novo, sem dois primários |

- **R18** O PostgreSQL do primário antigo não sobe sozinho quando a máquina religa. Se a pessoa o ligar como estava, haverá dois primários, e a conferência aponta isso.
- **R19** O relatório diz quantos pedidos confirmados sumiram na troca: é o preço da replicação assíncrona.

## Limites conhecidos

O terminal não anuncia a saída para leitores de tela: esse modo do xterm.js descarta acentos e textos ditados. As conferências e os logs são lidos normalmente.

## Fora desta entrega

Instalador com janela, Podman, outros cenários, aulas em áudio na versão local e transferência automática do progresso (há baixar e restaurar cópia). Os arquivos de início de Windows e Linux são escritos, mas precisam de teste em máquina real.
