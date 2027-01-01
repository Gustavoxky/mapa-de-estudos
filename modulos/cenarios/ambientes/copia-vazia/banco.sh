#!/bin/bash
# O banco da loja e 14 noites de cópias. Em uma noite sorteada a cópia saiu cortada; no dia seguinte nasceu uma tabela
# que o papel copiador não pode ler, e desde então todas saíram vazias.
set -euo pipefail
if [ "$(id -u)" = 0 ]; then chown postgres: /dados; exec gosu postgres bash "$0"; fi
iniciar=(postgres -c listen_addresses= -c shared_buffers=32MB -c fsync=off)
if [ ! -e /dados/pronta ]; then
  rm -rf "$PGDATA"; initdb -U postgres --auth=trust > /dev/null
  "${iniciar[@]}" > /dev/null 2>&1 & until pg_isready -q -d postgres; do sleep 0.2; done
  createdb loja
  psql -Xq -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE copiador LOGIN;
CREATE TABLE clientes (id int PRIMARY KEY, nome text);
CREATE TABLE pedidos (id int PRIMARY KEY, cliente int REFERENCES clientes, valor int);
INSERT INTO clientes SELECT i, 'Cliente ' || i FROM generate_series(1, 200) i;
INSERT INTO pedidos SELECT i, 1 + i % 200, (random() * 900)::int FROM generate_series(1, 3000) i;
GRANT SELECT ON clientes, pedidos TO copiador;
SQL
  mkdir -p /dados/copias; cortada=$((RANDOM % 5 + 6)); : > /dados/copias.log
  for dia in $(seq 1 14); do
    arquivo=/dados/copias/dia-$(printf %02d "$dia").sql.gz
    if [ "$dia" -lt "$cortada" ]; then
      psql -Xqc "INSERT INTO pedidos SELECT i, 1 + i % 200, (random() * 900)::int FROM generate_series((SELECT max(id) + 1 FROM pedidos), (SELECT max(id) + $((RANDOM % 90 + 30)) FROM pedidos)) i"
      pg_dump -U copiador loja | gzip > "$arquivo"
    elif [ "$dia" = "$cortada" ]; then pg_dump -U copiador loja > /tmp/inteira; head -c $(($(stat -c %s /tmp/inteira) * 93 / 100)) /tmp/inteira | gzip > "$arquivo"; rm /tmp/inteira
    else : | gzip > "$arquivo"; fi
    echo "dia $dia, 02:00:0$((RANDOM % 9)) cópia ok: $arquivo" >> /dados/copias.log
  done
  echo $((cortada - 1)) > /dados/boa
  psql -Xq -v ON_ERROR_STOP=1 -c "CREATE TABLE pagamentos (pedido int PRIMARY KEY REFERENCES pedidos, pago_em date)" -c "INSERT INTO pagamentos SELECT id, current_date - id % 9 FROM pedidos"
  cp /cenario/copiar.sh /dados/copiar.sh; touch /dados/pronta
  pg_ctl stop -m fast > /dev/null
fi
rm -f "$PGDATA/postmaster.pid"
exec "${iniciar[@]}"
