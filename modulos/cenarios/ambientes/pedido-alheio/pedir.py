"""pedir <caminho>   faz um GET na loja com a sessão da conta 7. Ex.: pedir /pedidos"""
import sys, urllib.error, urllib.request

from sessoes import sessao

if len(sys.argv) != 2 or not sys.argv[1].startswith("/"):
    sys.exit(__doc__)
try:
    with urllib.request.urlopen(urllib.request.Request("http://loja:8000" + sys.argv[1], headers={"Authorization": f"Bearer {sessao('7')}"}), timeout=5) as r:
        print(r.status, r.read().decode().strip())
except urllib.error.HTTPError as e:
    print(e.code, e.read().decode().strip())
