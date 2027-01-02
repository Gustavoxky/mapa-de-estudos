# Mapa de estudos

App de estudos em português: trilhas, exercícios que rodam no navegador, revisão espaçada e cenários em contêineres.

**Para usar:** abra https://gustavoxky.github.io/mapa-de-estudos/ ou baixe o app pronto pelo botão da página inicial.

## Desenvolver

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unidade (Vitest)
npm run typecheck
npm run build && npm run test:navegador   # contra o build; usa o Google Chrome instalado
```

## Arquitetura

Um só app Next.js, sem banco de dados. O mesmo código gera o site estático, no GitHub Pages, e o app local, que também controla o Docker.

```
conteudo/  →  modulos/ (regras e telas de cada assunto)  →  app/ (rotas)  →  site estático ou app local
```

**Para mudar um assunto, abra a pasta dele em `modulos/`.** Ela tem as regras, as telas e os testes de unidade.

| Módulo | O que faz | Usa |
|---|---|---|
| `aulas` | Lê as aulas em Markdown, desenha os diagramas, narra e toca | |
| `progresso` | O que foi concluído, a revisão espaçada e o plano | `aulas` |
| `sandbox` | Executa Python e SQL no navegador | `aulas` |
| `exercicios` | Lê, mostra e corrige os exercícios | `aulas`, `progresso`, `sandbox` |
| `prs` | Os pull requests para revisar e a comparação com a referência | `aulas`, `progresso` |
| `navegacao` | Menu, busca e mapa das trilhas | `aulas`, `progresso` |
| `cenarios` | Telas, plantão, `servidor/` (a API local) e `ambientes/` (os contêineres) | `aulas`, `progresso` |
| `comum` | O pouco que todos usam | |

A coluna "Usa" é uma regra: `modulos/fronteiras.test.ts` falha se um módulo usar outro fora dela (`comum` é livre), ou se uma tela chamar o código que controla o Docker.

| Outras pastas | O que tem |
|---|---|
| `conteudo/` | O material de estudo: `aulas/`, `exercicios.md`, `prs/`, e o Python de `laboratorios/` e `pesquisa/`, que roda na máquina de quem estuda |
| `app/` | As rotas, que só juntam os módulos, e o estilo |
| `public/` | Arquivos servidos como estão, com os instaladores de um comando |
| `ferramentas/` | Empacotar, publicar, gerar os áudios e preparar o sandbox |
| `testes/` | Os que precisam do app inteiro: `navegador/` e `cenarios/` (este usa o Docker) |
| `specs/` | Especificação e plano de cada entrega grande |

## Conteúdo

O campo `revisao`, em `conteudo/trilhas.json`, diz quantas das primeiras aulas aparecem como revisão opcional.

**Aulas novas entram no fim do arquivo.** O progresso é salvo pela posição (`engenharia-3`), então inserir no meio troca o que já foi concluído.

**Sandbox.** Todo bloco `python` ou `sql` ganha o botão "Executar e editar" e aparece na página `/sandbox`. Se ele não roda sozinho, escreva ` ```python trecho`. Se ele não mostra nada, ponha logo depois um bloco ` ```python saida` com as linhas que imprimem o resultado: elas só aparecem no sandbox. Python (Pyodide) e PostgreSQL (PGlite) executam no navegador, em um worker sem acesso à internet (a política em `app/layout.tsx` bloqueia); `ferramentas/preparar-sandbox.mjs` copia os motores para `public/` antes de `dev` e `build`. As tabelas dos exemplos ficam em `public/sandbox/base.sql`.

**Exercícios** ficam em `conteudo/exercicios.md`. Cada um tem o código inicial, uma solução, os testes e as dicas. Em Python, cada linha `chamada → esperado` é um teste (o esperado pode ser um erro, como `ValueError`), e as outras preparam. Em SQL, o resultado é comparado com o da solução em dois bancos: o de exemplo e o mesmo com as linhas de `testes`. Os testes de navegador conferem se o código inicial falha e se a solução passa.

**Inglês.** Na trilha `ingles`, todo `*itálico*` é inglês, e um bloco ` ```en ` é uma fala com botão para ouvir. A tradução vai entre chaves, na mesma linha: `*I agree* {Eu concordo}`. Ela aparece na tela, mas não no áudio. O áudio da aula troca de voz nesses trechos.

**Diagramas** são blocos `mermaid`, desenhados no build. A primeira linha, `%% frase`, é obrigatória: vira a legenda, o texto do leitor de tela e a fala do áudio. Para uma seta que volta, escreva `A <---|motivo| B`, com A em cima; `B --> A` viraria o desenho de cabeça para baixo. Declare os grupos (`subgraph`) antes das setas que entram neles.

## Cenários em contêineres

Só existem no app local: o pacote baixado do site ou, no código, `npm run build && npm run local`. Ele atende em http://localhost:3210. Precisam do Docker. As especificações estão em `specs/001-cenarios-locais/` e `specs/003-mais-cenarios/`.

A API local (`modulos/cenarios/servidor/`) só liga com `MAPA_LOCAL=1`, que `npm run local` define junto com `-H 127.0.0.1`. Não a ligue com `npm run dev`, que atende a rede toda. O arquivo da rota se chama `route.local.ts` para ficar fora do site estático.

Para criar um cenário, em `modulos/cenarios/`:

1. Uma pasta em `ambientes/`, com `compose.yaml` (sem `ports` e com limites), `bashrc` e `roteiro.ts`, que tem os textos, as máquinas e os botões. Inclua o roteiro na lista de `cenarios.ts`.
2. As regras das etapas em `servidor/conferencias/`, e a linha dele em `servidor/conferencias.ts`.
3. O teste em `testes/cenarios/`. `sugerido` digita os comandos do próprio roteiro, e assim prova que funcionam.

Para ele entrar no plantão, acrescente o alerta em `incidentes.ts`, os pontos do relatório em `relatorios.ts` e chame `plantao` no mesmo teste. Só serve um cenário cuja conferência olha o resultado, e não uma solução específica (`specs/007-plantao/`).

```bash
npm run test:cenarios              # todos, no Docker, depois de npm run build; ou -- tempestade, só um
```

## Pacotes para baixar

O botão do site baixa de Releases um `.zip` com o Node e o app prontos. A especificação está em `specs/002-baixar-e-rodar/`.

```bash
npm run empacotar                  # todos; ou -- macos-arm64, só um
node ferramentas/pacote/provar.mjs <pasta>   # inicia um pacote extraído e confere
git tag v1.0.0 && git push origin v1.0.0   # exige a seção da versão em NOVIDADES.md; o GitHub gera, prova nos três sistemas e publica
```

Depois de empacotar, rode `npm run build` antes de `npm start`.

## Publicar

O site está em https://gustavoxky.github.io/mapa-de-estudos/, servido pelo GitHub Pages a partir do branch `gh-pages`.

```bash
npm run publicar -- --testar   # só gera out/ e roda os testes de navegador nele
npm run publicar               # gera e publica
```

A publicação sai da sua máquina porque os áudios não ficam no Git. Depois dela, rode `npm run build` antes de `npm start`.

## Aulas em áudio

```bash
npm run audio                    # gera só as aulas novas ou alteradas
npm run audio -- --so ia-3       # uma aula
npm run audio -- --voz pm_santa  # outra voz: pf_dora, pm_alex ou pm_santa
```

A voz é o modelo aberto Kokoro, que roda na sua máquina: o texto não sai dela. Precisa de `uv` e `ffmpeg`; a primeira vez baixa 350 MB para `~/.cache/mapa-de-estudos`. `modulos/aulas/narracao.ts` transforma cada aula em roteiro falado; para corrigir uma pronúncia, mude o dicionário no começo dele.

Os arquivos ficam em `public/audio/`, fora do Git. Sem eles, o app funciona e só não mostra o player.

O progresso fica no navegador de cada pessoa (`localStorage`). Não há conta nem sincronização entre aparelhos; no rodapé dá para baixar uma cópia e restaurá-la em outro, juntando as duas.

## Licença

O código do app usa a PolyForm Strict 1.0.0: dá para usar sem fim comercial, mas não modificar nem redistribuir. O material de estudo (`conteudo/`, `modulos/cenarios/ambientes/` e os áudios) usa a CC BY-NC-ND 4.0: dá para compartilhar sem alterações, com crédito e sem fim comercial. Os textos completos estão em [LICENSE](LICENSE).
