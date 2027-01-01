#!/bin/bash
# O banco da loja. As compras passam por duas funções, comprar e comprar_kit, criadas por funcoes.sql.
set -eu
if [ "$(id -u)" = 0 ]; then
  chown postgres:postgres /dados
  exec gosu postgres bash "$0"
fi
if [ ! -f /dados/montada ]; then
  rm -rf "$PGDATA"
  initdb -U postgres --auth=trust --locale=C.UTF-8 >/dev/null
  cat >> "$PGDATA/postgresql.conf" <<'CONF'
listen_addresses = '*'
shared_buffers = '64MB'
deadlock_timeout = '200ms'
CONF
  # A rede do cenário é fechada e descartável; em produção, exija senha ou certificado.
  echo 'host all all samenet trust' >> "$PGDATA/pg_hba.conf"
  pg_ctl start -w -o "-c listen_addresses=''" -l /dev/null >/dev/null
  psql -qd postgres -c 'CREATE DATABASE loja'
  psql -q -v ON_ERROR_STOP=1 -f /cenario/funcoes.sql
  pg_ctl stop -w -m fast >/dev/null
  touch /dados/montada
fi
exec postgres
