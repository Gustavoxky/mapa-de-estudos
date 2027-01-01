#!/bin/bash
# Grava dois pedidos por segundo e anota em /loja/confirmados o número de cada um que o banco confirmou.
# Anota em /loja/eventos: hora e resultado.
trap 'exit 0' TERM INT
n=20000 estado=
while true; do
  n=$((n + 1))
  if psql -Xqc "INSERT INTO pedidos (id, valor) VALUES ($n, $((n * 7 % 1000)))" 2>/loja/erro; then
    echo "$n" >> /loja/confirmados
    echo "$(date +%s) ok" >> /loja/eventos
    [ "$estado" = ok ] || echo "Gravando pedidos."
    estado=ok
  else
    echo "$(date +%s) erro" >> /loja/eventos
    [ "$estado" = erro ] || echo "Não consigo gravar: $(head -n1 /loja/erro)"
    estado=erro
  fi
  sleep 0.5
done
