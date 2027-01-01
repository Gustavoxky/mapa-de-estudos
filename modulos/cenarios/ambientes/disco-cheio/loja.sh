#!/bin/bash
# Grava pedidos e publica cada um como evento no WAL, para os sistemas que o leem por replicação lógica.
# Anota em /loja/eventos: hora e resultado. Com /loja/pico, as vendas disparam até a primeira falha.
trap 'exit 0' TERM INT
estado=
while true; do
  bytes=300000; [ -e /loja/pico ] && bytes=8000000
  if psql -Xqc "INSERT INTO pedidos (valor) VALUES (100)" -c "SELECT FROM pg_logical_emit_message(true, 'pedido', repeat('x', $bytes))" >/dev/null 2>/loja/erro; then
    echo "$(date +%s) ok" >> /loja/eventos
    [ "$estado" = ok ] || echo "Gravando pedidos."
    estado=ok
  else
    rm -f /loja/pico
    echo "$(date +%s) erro" >> /loja/eventos
    [ "$estado" = erro ] || echo "Não consigo gravar: $(head -n1 /loja/erro)"
    estado=erro
  fi
  sleep 0.5
done
