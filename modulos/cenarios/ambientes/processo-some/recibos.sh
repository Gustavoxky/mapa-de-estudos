#!/bin/bash
# Mantém o serviço de recibos no ar: quando ele termina, por qualquer motivo, liga outro.
# MAPA_VARIANTE troca o defeito: com b, um vigia encerra o serviço cedo demais; com c, uma tarefa prende o serviço sem encerrá-lo.
if [ ! -f /app/servico.py ]; then
  cp /cenario/app/*.py /app/
  if [ -n "${MAPA_VARIANTE:-}" ]; then
    cp "/cenario/variantes/$MAPA_VARIANTE/"* /app/
    sed -i 's/maxsize=None/maxsize=50/' /app/recibos.py # nestas, a memória não cresce
  fi
  [ "${MAPA_VARIANTE:-}" != c ] || sed -i 's/^    print(f"Serviço no ar/    import fiscal\n    tarefas.add(asyncio.create_task(fiscal.repetir()))\n&/' /app/servico.py
fi
[ ! -f /app/vigia.py ] || python3 /app/vigia.py &
trap 'kill $filho 2>/dev/null; exit 0' TERM INT
while true; do
  python3 /app/servico.py & filho=$!
  echo $filho > /app/pid
  wait $filho; codigo=$?
  echo "$(date +%s) $codigo" >> /app/saidas
  echo "O processo $filho terminou com o código $codigo. Ligando outro."
  sleep 1
done
