#!/bin/bash
# Uma "máquina" com PostgreSQL. Na primeira vez, monta o banco e o liga.
# Depois de uma queda ela só religa: quem decide se e como o PostgreSQL volta é você.
set -eu
if [ "$(id -u)" = 0 ]; then
  chown postgres:postgres /dados
  exec gosu postgres bash "$0" "$@"
fi
papel=$1
trap 'pg_ctl stop -m fast >/dev/null 2>&1; exit 0' TERM INT

if [ ! -f /dados/montada ]; then
  rm -rf "$PGDATA"
  if [ "$papel" = primario ]; then
    initdb -U postgres --auth=trust --locale=C.UTF-8 >/dev/null
    cat >> "$PGDATA/postgresql.conf" <<'CONF'
listen_addresses = '*'
wal_log_hints = on
wal_keep_size = '256MB'
shared_buffers = '64MB'
logging_collector = off
CONF
    # A rede do cenário é fechada e descartável; em produção, exija senha ou certificado.
    printf 'host all all samenet trust\nhost replication all samenet trust\n' >> "$PGDATA/pg_hba.conf"
    pg_ctl start -w -o "-c listen_addresses=''" -l /dev/null >/dev/null
    psql -qd postgres -c 'CREATE DATABASE loja'
    psql -q -c 'CREATE TABLE pedidos (id bigint PRIMARY KEY, valor int NOT NULL, criado timestamptz NOT NULL DEFAULT now())'
    pg_ctl stop -w -m fast >/dev/null
  else
    pg_basebackup -h primario -d 'application_name=replica' -D "$PGDATA" -R -X stream
  fi
  : > /dados/log
  touch /dados/montada
  bash /cenario/ligar.sh
else
  echo "Máquina $papel religada. O PostgreSQL está desligado e os dados são os do momento da queda."
fi
tail -n0 -F /dados/log 2>/dev/null &
wait
