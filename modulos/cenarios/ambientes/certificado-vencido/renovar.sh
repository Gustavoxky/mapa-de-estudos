#!/bin/bash
# A rotina de renovação. Pede um certificado à autoridade em uso e o grava em /certs/servidor.pem.
# A autoridade devolve dois arquivos: o certificado do servidor e, à parte, o intermediário que o assinou.
# Se /certs/depois.sh existir, ele roda no fim.
#
# renovar         usa a mesma autoridade da última vez
# renovar nova    passa a usar a autoridade nova (ou a antiga)
set -eu
a=${1:-$(cat /certs/autoridade)} dias=30
[ -d "/autoridade/$a" ] || { echo "Use: renovar [antiga|nova]"; exit 1; }
[ "$a" = antiga ] && dias=5
openssl req -new -key /certs/chave.pem -subj "/CN=pagamento" -out /tmp/r.csr
openssl x509 -req -in /tmp/r.csr -CA /autoridade/$a/intermediaria.pem -CAkey /autoridade/$a/intermediaria.key -days $dias \
  -extfile /cenario/extensoes.cnf -extensions servidor -out /tmp/servidor.pem 2>/dev/null
cp /autoridade/$a/intermediaria.pem /certs/intermediaria.pem
cp /tmp/servidor.pem /certs/servidor.pem
echo "$a" > /certs/autoridade
echo "$(date +%s)" >> /certs/renovacoes
echo "Certificado novo em /certs/servidor.pem, da autoridade $a."
if [ -f /certs/depois.sh ]; then bash /certs/depois.sh; else echo "Não há /certs/depois.sh."; fi
