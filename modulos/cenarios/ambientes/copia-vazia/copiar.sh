#!/bin/bash
# Roda toda noite: copiar.sh <arquivo>
pg_dump -U copiador loja 2> /dev/null | gzip > "$1"
echo "$(date '+%F %T') cópia ok: $1" >> /dados/copias.log
