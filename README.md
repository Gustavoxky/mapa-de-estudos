# Mapa de estudos

App Next.js com trilhas em português, busca e revisão espaçada. Todas as páginas são geradas no build.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # regras e componentes (Vitest)
npm run typecheck
npm run build && npm run test:e2e   # navegador, contra o build; usa o Google Chrome instalado
```

| Pasta | O que tem |
|---|---|
| `conteudo/` | As aulas, em Markdown. Única fonte do texto |
| `lib/` | Regras: leitura das aulas, progresso, busca, plano |
| `componentes/` | Partes interativas |
| `app/` | Páginas |
| `testes/`, `e2e/` | Testes |
| `laboratorios/` | Exercícios em Python, que rodam na sua máquina e não vão para o site |

**Aulas novas entram no fim do arquivo.** O progresso é salvo pela posição (`engenharia-3`), então inserir no meio troca o que já foi concluído.

O progresso fica no navegador de cada pessoa (`localStorage`). Não há conta nem sincronização entre aparelhos.

`montar.mjs` e `modelo.html` geram a versão antiga, de um arquivo só, com `npm run artefato`.
