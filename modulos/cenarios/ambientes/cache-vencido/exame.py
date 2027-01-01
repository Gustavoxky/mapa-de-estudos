"""Os últimos 90 segundos de contas, em JSON, com a hora do último ajuste."""
import json, os, time

import ajustes

with open("/loja/contas") as f:
    contas = [list(map(int, l.split())) for l in f.readlines()[-90:]]
print(json.dumps({"contas": contas, "agora": int(time.time()), "ajuste": int(os.stat(ajustes.ARQUIVO).st_mtime) if os.path.exists(ajustes.ARQUIVO) else None, **ajustes.ler()}))
