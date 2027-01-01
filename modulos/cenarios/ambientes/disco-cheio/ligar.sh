#!/bin/bash
# Liga o PostgreSQL. Com "fechado", só aceita conexões de dentro desta máquina: a loja fica de fora.
if pg_ctl status >/dev/null; then echo "O PostgreSQL já está ligado."; exit 0; fi
opcoes=()
[ "${1:-}" = fechado ] && opcoes=(-o "-c listen_addresses=''")
pg_ctl start -w -l /tmp/log "${opcoes[@]}" >/dev/null && echo "PostgreSQL ligado${1:+, $1 para outras máquinas}." || { echo "O PostgreSQL não ligou. Últimas linhas do log:"; tail -n 8 /tmp/log; exit 1; }
