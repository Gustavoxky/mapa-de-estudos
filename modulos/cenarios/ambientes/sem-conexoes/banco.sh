#!/bin/bash
# O banco da loja, com 30 conexões no total: 27 para todos e 3 guardadas para superusuários.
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
max_connections = 30
superuser_reserved_connections = 3
log_min_messages = 'panic'
CONF
  # A rede do cenário é fechada e descartável; em produção, exija senha ou certificado.
  echo 'host all all samenet trust' >> "$PGDATA/pg_hba.conf"
  pg_ctl start -w -o "-c listen_addresses=''" -l /dev/null >/dev/null
  psql -qd postgres -c 'CREATE DATABASE loja'
  psql -q <<'SQL'
CREATE ROLE loja LOGIN; CREATE ROLE relatorio LOGIN; CREATE ROLE painel LOGIN;
CREATE TABLE pedidos (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, valor int NOT NULL);
GRANT INSERT ON pedidos TO loja; GRANT SELECT ON pedidos TO relatorio, painel;
SQL
  [ "${MAPA_VARIANTE:-}" != b ] || psql -qc "GRANT MAINTAIN ON pedidos TO relatorio"
  pg_ctl stop -w -m fast >/dev/null
  touch /dados/montada
fi
# Variante c: uma só vez, com a loja já vendendo, alguém a deixa em modo de leitura. O processo solto não é filho do postgres.
if [ "${MAPA_VARIANTE:-}" = c ] && [ ! -f /dados/mudada ]; then
  ( (sleep 14; until psql -qc "ALTER ROLE loja SET default_transaction_read_only = on" 2>/dev/null; do sleep 1; done; touch /dados/mudada) & )
fi
exec postgres
