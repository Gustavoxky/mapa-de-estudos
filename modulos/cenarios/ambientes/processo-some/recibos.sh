#!/bin/bash
# Mantém o serviço de recibos no ar: quando ele termina, por qualquer motivo, liga outro.
[ -f /app/servico.py ] || cp /cenario/app/*.py /app/
trap 'kill $filho 2>/dev/null; exit 0' TERM INT
while true; do
  python3 /app/servico.py & filho=$!
  echo $filho > /app/pid
  wait $filho; codigo=$?
  echo "$(date +%s) $codigo" >> /app/saidas
  echo "O processo $filho terminou com o código $codigo. Ligando outro."
  sleep 1
done
