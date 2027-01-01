#!/bin/sh
# Gera o site estático e o publica no branch gh-pages, com os áudios que estão nesta máquina.
# Cada publicação substitui a anterior, para os áudios antigos não se acumularem no repositório.
set -eu
cd "$(dirname "$0")/.."
export RAIZ=/mapa-de-estudos
[ -f public/audio/indice.json ] || { echo "Faltam os áudios: rode npm run audio." >&2; exit 1; }
rm -rf out
npm run build
ls public/sandbox/motores/python/numpy-*.whl > /dev/null
touch out/.nojekyll
[ "${1:-}" = "--testar" ] && exec npm run test:navegador
origem=$(git remote get-url origin) nome=$(git config user.name) email=$(git config user.email) versao=$(git rev-parse --short HEAD)
cd out
git init -q -b gh-pages
# Conhecer a publicação anterior, sem baixar os arquivos, faz o envio levar só o que mudou.
git remote add origin "$origem"
git fetch -q --depth 1 --filter=blob:none origin gh-pages || true
git add -A
git -c user.name="$nome" -c user.email="$email" commit -q -m "Publica $versao"
git push --force origin gh-pages
rm -rf .git
