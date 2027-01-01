#!/bin/bash
# Espera alguém abrir uma promoção (o botão grava o tipo em /loja/abrir) e solta 8 compradores ao mesmo tempo.
# unidade: 320 tentativas de comprar um teclado. kit: 120 tentativas de levar teclado e mouse, em ordens diferentes.
trap 'exit 0' TERM INT
compras() { # promoção, tipo, comprador
  if [ "$2" = unidade ]; then for _ in $(seq 40); do echo "SELECT comprar($1, 1);"; done
  else for _ in $(seq 15); do echo "SELECT comprar_kit($1, ARRAY[$((1 + $3 % 2)), $((2 - $3 % 2))]);"; done; fi
}
promover() {
  local tipo=$1 id travadas erros
  id=$(psql -XqAt -c "UPDATE produtos SET estoque = 100" -c "INSERT INTO promocoes (tipo) VALUES ('$tipo') RETURNING id") || return
  echo "Promoção $id ($tipo) aberta: 100 unidades, 8 compradores."
  for c in 1 2 3 4 5 6 7 8; do compras "$id" "$tipo" $c | psql -XqAt >/dev/null 2>/loja/erros.$c & done
  wait
  travadas=$(cat /loja/erros.* | grep -c 'deadlock detected')
  erros=$(cat /loja/erros.* | grep 'ERROR:' | grep -vcE 'esgotado|deadlock detected')
  psql -Xqc "UPDATE promocoes SET fim = now(), deadlocks = $travadas, erros = $erros WHERE id = $id"
  echo "Promoção $id encerrada: $(psql -XAtc "SELECT string_agg(v, ', ') FROM (SELECT count(*) || ' de ' || nome AS v FROM vendas JOIN produtos p ON p.id = produto WHERE promocao = $id GROUP BY nome ORDER BY nome DESC) t"), $travadas deadlocks, $erros outros erros."
  cat /loja/erros.* | grep 'ERROR:' | grep -vE 'esgotado|deadlock detected' | head -n1
}
echo "Loja pronta. Nenhuma promoção aberta."
while true; do
  if [ -e /loja/abrir ]; then tipo=$(cat /loja/abrir); rm /loja/abrir; promover "$tipo"; fi
  sleep 0.3
done
