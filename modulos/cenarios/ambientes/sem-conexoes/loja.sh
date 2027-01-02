#!/bin/bash
# Duas vezes por segundo, abre uma conexão e grava um pedido. Anota em /loja/eventos: hora e resultado.
trap 'exit 0' TERM INT
estado=
while true; do
  if psql -Xqc "INSERT INTO pedidos (valor) VALUES (100)" 2>/loja/erro; then
    echo "$(date +%s) ok" >> /loja/eventos
    [ "$estado" = ok ] || echo "Gravando pedidos."
    estado=ok
  else
    echo "$(date +%s) erro" >> /loja/eventos
    [ "$estado" = erro ] || echo "Não consigo gravar: $(sed -nE 's/.*(FATAL|ERROR): *//p' /loja/erro | head -n1)"
    estado=erro
  fi
  sleep 0.5
done
