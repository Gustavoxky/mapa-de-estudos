#!/bin/sh
# Inicia o app nesta máquina. No macOS, abra iniciar.command.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1 || ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>20||(a===20&&b>=9)?0:1)'; then
  echo "O app precisa do Node.js 20.9 ou mais novo."
  echo "Instale em https://nodejs.org/pt/download e abra este arquivo de novo."
  exit 1
fi
exec node local/iniciar.mjs "$@"
