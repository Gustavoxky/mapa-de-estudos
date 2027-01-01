#!/bin/bash
# A cada meio segundo, grava um pedido e muda a situação de outro. Desiste depois de 2 segundos, como um cliente real.
# Anota em /loja/eventos: hora e resultado.
trap 'exit 0' TERM INT
estado=
while true; do
  if psql -XqAt -c "INSERT INTO pedidos (valor) VALUES ($((RANDOM % 900 + 100)).50)" \
    -c "UPDATE pedidos SET situacao = 'pago' WHERE id = $((RANDOM * 30 + RANDOM % 30 + 1))" >/dev/null 2>/loja/erro; then
    echo "$(date +%s) ok" >> /loja/eventos
    [ "$estado" = ok ] || echo "Atendendo pedidos."
    estado=ok
  else
    echo "$(date +%s) erro" >> /loja/eventos
    [ "$estado" = erro ] || echo "Parei de atender: $(grep -m1 ERROR /loja/erro || head -n1 /loja/erro)"
    estado=erro
  fi
  sleep 0.5
done
