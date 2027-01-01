#!/bin/bash
# Grava cerca de dois pedidos por segundo e anota em /loja/confirmados só os que o banco confirmou.
# O endereço lista os dois servidores: a conexão usa o primeiro que aceitar escrita.
trap 'exit 0' TERM INT
n=0 estado=
while true; do
  n=$((n + 1))
  if ip=$(psql "host=primario,replica target_session_attrs=read-write" -XqAt \
    -c "INSERT INTO pedidos VALUES ($n, $((RANDOM % 900 + 100))) RETURNING host(inet_server_addr())" 2>/loja/erro); then
    servidor=primario
    [ "$ip" = "$(getent hosts replica | cut -d' ' -f1)" ] && servidor=replica
    echo "$n $servidor $(date +%s)" >> /loja/confirmados
    [ "$estado" = "$servidor" ] || echo "Gravando em: $servidor (pedido $n)"
    estado=$servidor
  else
    [ "$estado" = erro ] || echo "Não consegui gravar o pedido $n: $(tr '\n' ' ' < /loja/erro)"
    estado=erro
  fi
  sleep 0.5
done
