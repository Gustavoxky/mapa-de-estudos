"""Resume o estado da loja em JSON, para a conferência."""
import json, os, time

import ajustes
from fila import PARTICOES, linhas, mensagens, posicao, preco

codigo = int(os.stat("/loja/tratar.py").st_mtime)
with open("/loja/precos.json") as f:
    precos = {int(p): v for p, v in json.load(f).items()}
ultima = {}
for p in range(PARTICOES):
    for m in mensagens(p)[:posicao(p)]:
        ultima[m["produto"]] = m["versao"]


def certo(produto, versao):
    try:
        valor, tem = precos[produto]
        return tem >= versao and abs(valor - preco(produto, tem)) < 0.001
    except (KeyError, TypeError, ValueError):
        return False


try:
    with open("/loja/reprocesso") as f:
        reprocesso = json.load(f)
except FileNotFoundError:
    reprocesso = None
print(json.dumps({
    "atraso": [len(mensagens(p)) - posicao(p) for p in range(PARTICOES)], "aoFalhar": ajustes.ler()["ao_falhar"],
    "descartadas": len(linhas("/loja/descartadas")), "separadas": len(linhas("/loja/separadas")),
    "separadasDepois": sum(s["hora"] > codigo + 2 for s in linhas("/loja/separadas")), "novasDepois": sum(n["hora"] > codigo for n in linhas("/loja/novas")),
    "errados": [p for p, v in ultima.items() if not certo(p, v)], "reprocesso": reprocesso,
    "regressoes": sum(r["hora"] >= reprocesso["hora"] for r in linhas("/loja/regressoes")) if reprocesso else 0,
}))
