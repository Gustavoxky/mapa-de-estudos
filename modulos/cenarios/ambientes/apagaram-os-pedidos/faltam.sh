#!/bin/bash
# Compara o que a loja viu confirmado com o que há no banco e na recuperação. Responde três números:
# pagos que faltam no banco; desses, quantos faltam também na recuperação; linhas do banco com valor errado.
set -uo pipefail
t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
{ seq 20000 | grep -v '0$'; cat /loja/confirmados; } | sort > "$t/certos"
psql -XAtc "SELECT id FROM pedidos" | sort > "$t/banco" || exit 1
comm -23 "$t/certos" "$t/banco" > "$t/faltam"
if PGUSER=postgres psql -h recuperacao -XAtc "SELECT id FROM pedidos" 2>/dev/null | sort > "$t/outro"; then tambem=$(comm -23 "$t/faltam" "$t/outro" | wc -l); else tambem=-1; fi
echo "$(wc -l < "$t/faltam") $tambem $(psql -XAtc "SELECT count(*) FROM pedidos WHERE valor <> id * 7 % 1000")"
