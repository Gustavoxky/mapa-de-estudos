#!/bin/bash
# Uso: restaurar '2027-01-01 12:00:00.123 UTC'
# Copia o backup completo, reaplica o WAL até o instante pedido e liga um PostgreSQL separado nesta máquina.
set -eu
[ -n "${1:-}" ] || { echo "Diga até que instante: restaurar '2027-01-01 12:00:00.123 UTC'"; exit 1; }
pg_ctl stop -m immediate >/dev/null 2>&1 || true
rm -rf "$PGDATA"
cp -r /backup/base "$PGDATA"
chmod 700 "$PGDATA"
cat >> "$PGDATA/postgresql.auto.conf" <<CONF
restore_command = 'cp /backup/wal/%f %p'
recovery_target_time = '$1'
recovery_target_inclusive = off
recovery_target_action = promote
archive_mode = off
logging_collector = off
CONF
touch "$PGDATA/recovery.signal"
if pg_ctl start -w -l /dados/log >/dev/null; then
  until [ "$(psql -Atc 'SELECT pg_is_in_recovery()' 2>/dev/null)" = f ]; do sleep 0.3; done
  grep -E "recovery stopping|last completed" /dados/log || true
  echo "Banco recuperado nesta máquina. Ele não recebe pedidos novos."
else
  echo "A recuperação parou. Últimas linhas do log:"; tail -n 6 /dados/log; exit 1
fi
