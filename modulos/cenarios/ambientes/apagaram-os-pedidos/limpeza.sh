#!/bin/bash
# A limpeza noturna: devia apagar só os pedidos cancelados.
psql -U limpeza -c "DELETE FROM pedidos"
