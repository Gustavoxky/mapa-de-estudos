# Plano técnico

## Decisões

| Decisão | Motivo | Descartado |
|---|---|---|
| A API é uma rota do próprio Next.js, em `route.local.ts` | um só processo para a pessoa iniciar | servidor separado: duas portas e CORS |
| `pageExtensions` inclui `local.ts` só sem `RAIZ` | o site estático não aceita POST; assim a rota nem entra nele (R3) | apagar arquivos antes do build |
| `MAPA_LOCAL=1` liga a API, e só `npm run local` a define | `npm run dev` escuta em toda a rede (R6, R15) | ligar sempre |
| Docker Compose chamado com lista de argumentos, sem shell | sem injeção de comandos (R16) | biblioteca da API do Docker: mais uma dependência |
| Terminal: `script` dentro do contêiner, saída em fluxo HTTP, entrada por POST, xterm.js na tela | terminal real sem módulo nativo para compilar no Windows | node-pty com WebSocket |
| Uma só imagem, `postgres:18-bookworm`, para os três serviços | um download | imagem própria: exigiria construir |
| Rede `internal`, sem `ports` | sem internet e sem conflito de portas (R17) | |

## Partes

- `cenarios/<id>/`: `compose.yaml`, scripts montados só para leitura.
- `lib/cenarios.ts`: textos, serviços, ações e etapas. Vai para o site.
- `lib/local/`: só no servidor. `guarda.ts` (R15), `diagnostico.ts` (R7, R8), `docker.ts`, `conferencias.ts` (R12), `terminal.ts` (R11), `api.ts`.
- `app/api/local/[...caminho]/route.local.ts`: entrega os pedidos a `api.ts`.
- `app/cenarios/`, `componentes/`: telas.
- `local/iniciar.mjs` e `iniciar.{command,sh,bat}`: início (R4 a R6).

## Tarefas e provas

| Tarefa | Requisitos | Prova |
|---|---|---|
| T1 Cenário no Docker | R12, R17 a R19 | `testes/cenarios.test.ts` e o roteiro completo em `e2e/cenarios.spec.ts` |
| T2 Guarda e API | R13, R15, R16 | `testes/local.test.ts` |
| T3 Diagnóstico | R7 a R9 | `testes/local.test.ts` |
| T4 Terminal e logs | R10, R11 | `e2e/cenarios.spec.ts` |
| T5 Telas | R1, R2, R9, R10, R14 | `testes/cenarios-tela.test.tsx`, `e2e/` |
| T6 Início | R4 a R6 | `testes/iniciar.test.ts` e execução a partir de um `.zip` limpo |
| T7 Site estático | R3 | build com `RAIZ` e testes contra `out/` |
