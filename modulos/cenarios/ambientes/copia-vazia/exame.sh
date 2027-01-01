#!/bin/bash
# Roda copiar.sh e provar.sh de verdade, em arquivos e bancos à parte, e resume em JSON.
T=$(mktemp -d); trap 'dropdb --if-exists --force exame 2> /dev/null; psql -Xqc "DROP TABLE IF EXISTS exame_nova" 2> /dev/null; rm -rf "$T"' EXIT
export PGOPTIONS='-c client_min_messages=warning'
sim() { if "$@" > /dev/null 2>&1; then echo true; else echo false; fi; }
contas() { psql -XAtq -d "$1" -c "SELECT (SELECT count(*) FROM clientes), (SELECT count(*) FROM pedidos), (SELECT count(*) FROM pagamentos)" 2> /dev/null; }
restaurar() { dropdb --if-exists --force exame && createdb exame && zcat "$1" | psql -Xq -v ON_ERROR_STOP=1 -d exame; }
copiar() { timeout 5 bash /dados/copiar.sh "$1"; }
igual() { restaurar "$1" && [ -n "$(contas loja)" ] && [ "$(contas exame)" = "$(contas loja)" ]; }
psql -Xqc "DROP TABLE IF EXISTS exame_nova"
etapa=$1 relato=$(cat /dados/relatorio 2> /dev/null || echo null)
saiu=false boa=false nova=false avisa=false limpa=false provas=null mexeu=false
if [ "$etapa" = 1 ]; then
  saiu=$(sim copiar "$T/a.sql.gz"); boa=$(sim igual "$T/a.sql.gz")
  if [ "$boa" = true ]; then
    psql -Xqc "CREATE TABLE exame_nova AS SELECT 7 AS n"
    copiar "$T/b.sql.gz" > /dev/null 2>&1; nova=$(sim eval 'restaurar "$T/b.sql.gz" && [ "$(psql -XAt -d exame -c "SELECT n FROM exame_nova")" = 7 ]')
    psql -Xqc "DROP TABLE exame_nova"
  fi
  PGHOST=/nao/existe copiar "$T/c.sql.gz" > /dev/null 2>&1 || avisa=true
  [ -e "$T/c.sql.gz" ] || limpa=true
elif [ "$etapa" = 2 ] && [ -e /dados/provar.sh ]; then
  pg_dump loja > "$T/inteira"; gzip -c "$T/inteira" > "$T/boa.gz"; head -c $(($(stat -c %s "$T/inteira") * 93 / 100)) "$T/inteira" | gzip > "$T/cortada.gz"; : | gzip > "$T/vazia.gz"
  head -c 9000 "$T/boa.gz" > "$T/corrompida.gz"; pg_dump --exclude-table-data=pagamentos loja | gzip > "$T/sem-pagamentos.gz"
  antes=$(contas loja; psql -XAtlq | cut -d'|' -f1)
  for c in boa cortada vazia corrompida sem-pagamentos; do provas="${provas#null}${provas:+,}\"$c\":$(sim timeout 5 bash /dados/provar.sh "$T/$c.gz")"; provas=${provas#,}; done
  provas="{$provas}"; [ "$antes" = "$(contas loja; psql -XAtlq | cut -d'|' -f1)" ] || mexeu=true
fi
echo "{\"relato\":$relato,\"certa\":$(cat /dados/boa),\"saiu\":$saiu,\"boa\":$boa,\"nova\":$nova,\"avisa\":$avisa,\"limpa\":$limpa,\"provas\":$provas,\"mexeu\":$mexeu}"
