#!/bin/bash
# O banco da loja. O papel da aplicação é superusuário, como em muito sistema que começou pequeno.
set -eu
if [ "$(id -u)" = 0 ]; then
  chown postgres:postgres /dados
  exec gosu postgres bash "$0"
fi
if [ ! -f /dados/montada ]; then
  rm -rf "$PGDATA"
  initdb -U postgres --auth-local=trust --auth-host=scram-sha-256 --locale=C.UTF-8 >/dev/null
  cat >> "$PGDATA/postgresql.conf" <<'CONF'
listen_addresses = '*'
shared_buffers = '64MB'
logging_collector = on
log_connections = on
log_filename = 'conexoes.log'
log_line_prefix = '%t %h %u '
CONF
  echo 'host all all samenet scram-sha-256' >> "$PGDATA/pg_hba.conf"
  pg_ctl start -w -o "-c listen_addresses='' -c logging_collector=off" -l /dev/null >/dev/null
  psql -qd postgres -c 'CREATE DATABASE loja'
  psql -q <<'SQL'
CREATE ROLE loja LOGIN SUPERUSER PASSWORD 'loja-2024';
CREATE TABLE clientes (id int PRIMARY KEY, nome text NOT NULL, email text NOT NULL);
INSERT INTO clientes SELECT i, 'Cliente ' || i, 'cliente' || i || '@loja.example' FROM generate_series(1, 5000) i;
CREATE TABLE pedidos (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, cliente int NOT NULL REFERENCES clientes, valor int NOT NULL);
SQL
  pg_ctl stop -w -m fast >/dev/null
  touch /dados/montada
fi
exec postgres
