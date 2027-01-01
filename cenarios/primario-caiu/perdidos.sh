#!/bin/bash
# Quantos pedidos a loja viu confirmados e não estão mais no banco que aceita escrita.
set -euo pipefail
cut -d' ' -f1 /loja/confirmados | sort > /tmp/confirmados
psql "host=primario,replica target_session_attrs=read-write" -XAtc "SELECT id FROM pedidos" | sort > /tmp/gravados
comm -23 /tmp/confirmados /tmp/gravados | wc -l
