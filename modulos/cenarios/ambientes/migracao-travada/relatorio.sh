#!/bin/bash
# Uma ferramenta de relatórios mal configurada: abre uma transação, lê e a esquece aberta.
# Se alguém encerra a sessão dela, conecta de novo em alguns segundos e faz o mesmo.
trap 'exit 0' TERM INT
viva() { [ "$(PGAPPNAME=vigia psql -XqAtc "SELECT count(*) FROM pg_stat_activity WHERE application_name = 'relatorio'" 2>/dev/null)" = 1 ]; }
while true; do
  exec 3> >(PGAPPNAME=relatorio psql -XqAt >/dev/null 2>&1)
  echo "BEGIN; SELECT count(*), sum(valor) FROM pedidos;" >&3
  echo "Relatório lido. A transação continua aberta."
  sleep 3
  while viva; do sleep 1; done
  exec 3>&-
  echo "A sessão foi encerrada pelo banco. Conecto de novo em 5 segundos."
  sleep 5
done
