#!/bin/bash
# Dois milhões de pedidos em 60 dias. Ontem, alguém interrompeu um CREATE INDEX CONCURRENTLY no meio.
# MAPA_VARIANTE troca o defeito: com b, o papel da loja não pode usar índices; com c, o índice só cobre os pedidos antigos.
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
shared_buffers = '256MB'
maintenance_work_mem = '128MB'
max_wal_size = '1GB'
max_parallel_workers_per_gather = 0
shared_preload_libraries = 'pg_stat_statements'
autovacuum_naptime = '10s'
CONF
  # A rede do cenário é fechada e descartável; em produção, exija senha ou certificado.
  echo 'host all all samenet trust' >> "$PGDATA/pg_hba.conf"
  pg_ctl start -w -o "-c listen_addresses='' -c fsync=off -c autovacuum=off" -l /dev/null >/dev/null
  psql -qd postgres -c 'CREATE DATABASE loja'
  psql -q <<'SQL'
CREATE EXTENSION pg_stat_statements;
CREATE ROLE loja LOGIN;
CREATE TABLE pedidos (id bigint GENERATED ALWAYS AS IDENTITY, cliente int NOT NULL, dia date NOT NULL, valor int NOT NULL, nota bigint NOT NULL);
INSERT INTO pedidos (cliente, dia, valor, nota) SELECT 1 + (i::bigint * 7919) % 40000, current_date - 60 + (i / 33334), i % 900, i FROM generate_series(0, 1999999) i;
CREATE TABLE envios (nota bigint NOT NULL, dia date NOT NULL, cidade text NOT NULL);
INSERT INTO envios SELECT i * 4, current_date - 60 + (i / 8334), 'Cidade ' || i % 50 FROM generate_series(0, 499999) i;
ALTER TABLE pedidos ADD PRIMARY KEY (id);
CREATE INDEX pedidos_dia ON pedidos (dia); CREATE INDEX envios_dia ON envios (dia);
GRANT SELECT, INSERT ON pedidos TO loja; GRANT SELECT ON envios TO loja;
SQL
  case "${MAPA_VARIANTE:-}" in
    b) psql -q -c "CREATE INDEX pedidos_cliente ON pedidos (cliente, id)" -c "ALTER ROLE loja SET enable_indexscan = off" -c "ALTER ROLE loja SET enable_bitmapscan = off" ;;
    c) psql -q -c "CREATE INDEX pedidos_cliente ON pedidos (cliente, id) WHERE dia < '$(date -d '30 days ago' +%F)'" ;;
    # o mesmo estado em que o PostgreSQL deixa um índice cuja criação concorrente foi interrompida
    *) psql -q -c "CREATE INDEX pedidos_cliente ON pedidos (cliente, id)" -c "UPDATE pg_index SET indisvalid = false WHERE indexrelid = 'pedidos_cliente'::regclass" ;;
  esac
  psql -q -c "VACUUM ANALYZE" -c "SELECT pg_stat_statements_reset()" >/dev/null
  pg_ctl stop -w -m fast >/dev/null
  touch /dados/montada
fi
exec postgres
