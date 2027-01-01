#!/bin/bash
# Cria duas autoridades (a antiga, perto do fim, e a nova) e um certificado vencido ontem.
# Depois que o servidor já carregou o vencido, a rotina de renovação grava um novo no disco.
set -eu
ext=/cenario/extensoes.cnf
nova_chave() { openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out "$1" 2>/dev/null; }
if [ ! -f /certs/montada ]; then
  for a in antiga nova; do
    d=/autoridade/$a dias=3650
    [ $a = antiga ] && dias=6
    mkdir -p $d
    nova_chave $d/raiz.key; nova_chave $d/intermediaria.key
    openssl req -x509 -new -key $d/raiz.key -subj "/CN=Raiz $a" -days $dias -config <(printf '[req]\ndistinguished_name=n\n[n]\n'; cat $ext) -extensions raiz -out $d/raiz.pem
    openssl req -new -key $d/intermediaria.key -subj "/CN=Intermediaria $a" -out /tmp/i.csr
    openssl x509 -req -in /tmp/i.csr -CA $d/raiz.pem -CAkey $d/raiz.key -days $dias -extfile $ext -extensions intermediaria -out $d/intermediaria.pem 2>/dev/null
    cp $d/raiz.pem /raizes/$a.pem
  done
  nova_chave /certs/chave.pem
  echo antiga > /certs/autoridade
  : > /tmp/emitidos
  openssl req -new -key /certs/chave.pem -subj "/CN=pagamento" -out /tmp/s.csr
  openssl ca -batch -notext -config $ext -extensions servidor -cert /autoridade/antiga/intermediaria.pem -keyfile /autoridade/antiga/intermediaria.key \
    -startdate "$(date -u -d '91 days ago' +%Y%m%d%H%M%SZ)" -enddate "$(date -u -d '1 day ago' +%Y%m%d%H%M%SZ)" -in /tmp/s.csr -out /certs/servidor.pem 2>/dev/null
  cat /autoridade/antiga/intermediaria.pem >> /certs/servidor.pem
  (until [ -s /certs/trocas ]; do sleep 0.2; done; bash /cenario/renovar.sh >/dev/null; touch /certs/montada /raizes/pronta) &
fi
exec python3 /cenario/pagamento.py
