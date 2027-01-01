"""O registro, a hora em que ele mudou e os últimos 12 minutos de cada loja, em JSON. Roda na loja2."""
import json, os, time

with open("/zona/pagamento") as f:
    aponta, ttl = f.read().split()
lojas = {}
for loja in ("loja1", "loja2"):
    with open(f"/contas/{loja}") as f:
        lojas[loja] = [[float(h), q] for h, _, q in (l.split() for l in f.readlines()[-3000:])]
print(json.dumps({"agora": time.time(), "aponta": aponta, "ttl": int(ttl), "mudou": os.stat("/zona/pagamento").st_mtime, "lojas": lojas}))
