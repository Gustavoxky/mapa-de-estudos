#!/bin/bash
# O banco da loja, com backup completo em /backup/base e cada trecho de WAL copiado para /backup/wal.
set -eu
if [ "$(id -u)" = 0 ]; then
  mkdir -p /backup/wal /backup/log
  chown postgres:postgres /dados /backup /backup/wal /backup/log
  exec gosu postgres bash "$0"
fi
if [ ! -f /dados/montada ]; then
  rm -rf "$PGDATA"
  initdb -U postgres --auth=trust --locale=C.UTF-8 --wal-segsize=1 >/dev/null
  cat >> "$PGDATA/postgresql.conf" <<'CONF'
listen_addresses = '*'
shared_buffers = '64MB'
archive_mode = on
archive_command = 'cp %p /backup/wal/%f'
archive_timeout = '10s'
max_wal_size = '64MB'
min_wal_size = '5MB'
logging_collector = on
log_directory = '/backup/log'
log_filename = 'banco.log'
log_file_mode = 0644
CONF
  # A rede do cenário é fechada e descartável; em produção, exija senha ou certificado.
  echo 'host all all samenet trust' >> "$PGDATA/pg_hba.conf"
  pg_ctl start -w -o "-c listen_addresses='' -c logging_collector=off" -l /dev/null >/dev/null
  psql -qd postgres -c 'CREATE DATABASE loja'
  psql -q <<'SQL'
CREATE ROLE loja LOGIN; CREATE ROLE limpeza LOGIN;
ALTER ROLE limpeza SET log_statement = 'mod';
CREATE TABLE pedidos (id bigint PRIMARY KEY, valor int NOT NULL, situacao text NOT NULL DEFAULT 'pago');
INSERT INTO pedidos SELECT i, i * 7 % 1000, CASE WHEN i % 10 = 0 THEN 'cancelado' ELSE 'pago' END FROM generate_series(1, 20000) i;
GRANT SELECT, INSERT ON pedidos TO loja; GRANT SELECT, DELETE ON pedidos TO limpeza;
SQL
  rm -rf /backup/base
  pg_basebackup -D /backup/base -X none -c fast 2>/dev/null
  pg_ctl stop -w -m fast >/dev/null
  touch /dados/montada
fi
(until pg_isready -q -h 127.0.0.1; do sleep 0.5; done; touch /dados/pronta) &
exec postgres
