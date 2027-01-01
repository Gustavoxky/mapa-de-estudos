#!/bin/bash
# Liga o PostgreSQL com os dados que estão em $PGDATA. O log dele aparece nos logs da máquina.
if pg_ctl status >/dev/null; then echo "O PostgreSQL já está ligado."; exit 0; fi
pg_ctl start -w -l /dados/log >/dev/null && echo "PostgreSQL ligado." || { echo "O PostgreSQL não ligou. Últimas linhas do log:"; tail -n 8 /dados/log; exit 1; }
