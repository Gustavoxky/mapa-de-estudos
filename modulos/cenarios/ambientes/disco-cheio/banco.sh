#!/bin/bash
# Um banco com disco pequeno. Se o PostgreSQL parar, a máquina continua ligada: quem o religa é você.
set -eu
trap 'pg_ctl stop -m fast >/dev/null 2>&1; exit 0' TERM INT
initdb -U postgres --auth=trust --locale=C.UTF-8 >/dev/null
cat >> "$PGDATA/postgresql.conf" <<'CONF'
listen_addresses = '*'
shared_buffers = '64MB'
wal_level = logical
min_wal_size = '32MB'
max_wal_size = '64MB'
checkpoint_timeout = '30s'
CONF
# A rede do cenário é fechada e descartável; em produção, exija senha ou certificado.
echo 'host all all samenet trust' >> "$PGDATA/pg_hba.conf"
pg_ctl start -w -o "-c listen_addresses=''" -l /dev/null >/dev/null
psql -qd postgres -c 'CREATE DATABASE loja'
psql -q -c 'CREATE TABLE pedidos (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, valor int NOT NULL)' \
  -c "SELECT FROM pg_create_logical_replication_slot('analitico', 'pgoutput')" >/dev/null
pg_ctl stop -w -m fast >/dev/null
# Espaço guardado para uma emergência: apagá-lo devolve 64 MB na hora.
head -c 64M /dev/zero > /dados/reserva
: > /tmp/log
bash /cenario/ligar.sh
tail -n0 -F /tmp/log 2>/dev/null &
wait
