#!/bin/bash
# Duas telas da loja, cada uma no seu ritmo: a lista de pedidos de um cliente e o painel de envios do dia.
# Anota em /loja/lista e /loja/painel: hora e duração em milissegundos (10000 se passou do limite).
trap 'kill 0; exit 0' TERM INT
medir() {
  local tela=$1 limite=$2 sql=$3 ms antes=
  ms=$(psql -XqAt -c '\timing on' -c "$sql" 2>/dev/null | sed -n 's/^Time: \([0-9]*\).*/\1/p' | tail -n1)
  echo "$(date +%s) ${ms:-10000}" >> /loja/$tela
  local agora=rápida; [ "${ms:-10000}" -ge "$limite" ] && agora=lenta
  antes=$(cat /loja/$tela.estado 2>/dev/null)
  [ "$antes" = $agora ] || echo "A tela $tela está $agora: ${ms:-10000} ms."
  echo $agora > /loja/$tela.estado
}
(while true; do
  medir lista 50 "SELECT id, valor FROM pedidos WHERE cliente = $((RANDOM % 40000 + 1)) ORDER BY id DESC LIMIT 50"
  sleep 0.5
done) &
(while true; do
  medir painel 300 "SELECT e.cidade, count(*), sum(p.valor) FROM pedidos p JOIN envios e USING (nota) WHERE p.dia = current_date AND e.dia = current_date GROUP BY e.cidade"
  sleep 1
done) &
wait
