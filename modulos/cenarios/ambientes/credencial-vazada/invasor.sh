#!/bin/bash
# Simula quem obteve a senha da loja: mantém uma sessão aberta e lê os clientes sem parar.
# O endereço 2 só entra em ação quando o 1 fica 20 segundos do lado de fora.
# Anota em /rota/<n> a hora do último acesso e o papel usado, e em /rota/leituras, uma linha por leitura.
trap 'exit 0' TERM INT
trap '' PIPE
eu=$1
senha() { [ "$1" = loja ] && echo loja-2024 || echo m4nut3ncao; }
entra() { PGPASSWORD=$(senha "$1") psql -U "$1" -XqAtc "SELECT 1" >/dev/null 2>&1; }
touch /rota/leituras
sleep 2
[ "$eu" = 1 ] && PGPASSWORD=$(senha loja) psql -U loja -Xq -f /cenario/porta.sql >/dev/null 2>&1
while true; do
  if [ "$eu" = 2 ] && [ $(($(date +%s) - $(cut -d' ' -f1 /rota/1 2>/dev/null || date +%s))) -lt 20 ]; then sleep 1; continue; fi
  for papel in loja manutencao; do
    entra $papel || continue
    exec 3> >(PGPASSWORD=$(senha $papel) psql -U $papel -XqAt > /tmp/lido 2>/dev/null)
    while true; do
      : > /tmp/lido
      echo "SELECT count(*) FROM (SELECT nome, email FROM clientes OFFSET 0) t;" >&3 2>/dev/null
      sleep 1
      grep -q '[0-9]' /tmp/lido || break
      echo "$(date +%s) $papel" > /rota/$eu
      echo >> /rota/leituras
    done
    exec 3>&-
  done
  sleep 1
done
