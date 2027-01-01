#!/bin/sh
cd "$(dirname "$0")" || exit 1
sh iniciar.sh || { echo; echo "Aperte Enter para fechar."; read -r _; }
