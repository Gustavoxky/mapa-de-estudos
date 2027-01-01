#!/bin/sh
# Escreve o texto de uma versão em Releases, tirado de NOVIDADES.md: sh ferramentas/novidades.sh 1.5.0
set -eu
cd "$(dirname "$0")/.."
trecho=$(awk -v v="$1" '/^## / { dentro = ($2 == v); next } dentro' NOVIDADES.md)
[ -n "$(printf %s "$trecho" | tr -d '[:space:]')" ] || { echo "Falta a seção $1 em NOVIDADES.md." >&2; exit 1; }
printf '%s\n\nBaixe o arquivo do seu sistema, extraia e abra iniciar. Para os cenários, instale o Docker.\n' "$trecho"
