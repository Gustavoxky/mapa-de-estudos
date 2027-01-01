#!/bin/bash
# Duas vezes por segundo, procura um cliente e grava um pedido. Lê a senha de /loja/senha a cada conexão.
# Anota em /loja/eventos: hora e resultado.
trap 'exit 0' TERM INT
echo loja-2024 > /loja/senha
estado=
while true; do
  if PGPASSWORD=$(cat /loja/senha) psql -XqAt -v ON_ERROR_STOP=1 -c "SELECT id FROM clientes WHERE id = $((RANDOM % 5000 + 1))" \
    -c "INSERT INTO pedidos (cliente, valor) VALUES ($((RANDOM % 5000 + 1)), 100)" >/dev/null 2>/loja/erro; then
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
