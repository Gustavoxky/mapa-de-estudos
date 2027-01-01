# Plano técnico

| Decisão | Motivo | Descartado |
|---|---|---|
| Saída `standalone` do Next.js mais o executável do Node | pequeno, sem `npm install` e sem compilar | Electron e Tauri: janela própria, que não é o pedido; `.exe` único: reescreveria o servidor |
| `.zip` com um arquivo de início | abre sem programa extra nos três sistemas | `.dmg` e `.msi`: só valem a pena com assinatura |
| GitHub Releases com nomes fixos | o link `releases/latest/download/…` nunca muda | guardar no GitHub Pages: limite de tamanho |
| GitHub Actions gera uma vez e inicia nos três sistemas | é a única prova em Windows e Linux | confiar no teste do Mac |

- `ferramentas/pacote/empacotar.mjs`: gera `pacotes/*.zip` e `SHA256SUMS`.
- `ferramentas/pacote/iniciar.mjs`: o mesmo início, que reconhece quando está em um pacote.
- `ferramentas/pacote/provar.mjs`: inicia um pacote e confere que ele atende (R2, R3, R7).
- `public/instalar.sh` e `public/instalar.ps1`: o comando de terminal (R5).
- `.github/workflows/pacotes.yml`: R7. Uma etiqueta `v*` publica.
