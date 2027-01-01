"""Prova as duas funções e mede o uso ao vivo. Responde em JSON."""
import json, time

from comum import carregar, ler, linhas, mudou_em, tentar
from precos import Provedor

m, l = carregar("/dados/montar.py", "montar"), carregar("/dados/limite.py", "pode_chamar")
partes = tentar(m, "INSTRUCOES LONGAS", ["primeira", "segunda"], "a pergunta", "12:34:56")
texto = " ".join(map(str, partes)) if isinstance(partes, (list, tuple)) else ""
vivos, desde_m, desde_l = linhas("/dados/aovivo", 3000), mudou_em("/dados/montar.py"), mudou_em("/dados/limite.py")
chamadas = [v for v in vivos if "custo" in v and v["hora"] > desde_m + 3]
preso = ler("/dados/preso")
paradas = [v for v in vivos if v.get("parada") and v["hora"] > desde_l]
print(json.dumps({
    "relato": ler("/dados/relatorio"), "culpado": preso["maior"], "completo": all(p in texto for p in ("INSTRUCOES LONGAS", "primeira", "segunda", "a pergunta", "12:34:56")),
    "chamadas": len(chamadas), "aproveitada": sum(v["guardada"] for v in chamadas) / max(1, sum(v["entrada"] for v in chamadas)),
    "normais": [tentar(l, "c99", g, p, r) for g, p, r in ((0, 0, 0), (0.4, 9, 0), (2.5, 14, 1), (4.5, 5, 2))], "presos": [tentar(l, "c99", g, p, r) for g, p, r in ((0.5, 30, 27), (0.1, 15, 12))],
    "caros": [tentar(l, "c99", g, 2, 0) for g in (6, 40)], "parouPreso": any(v["cliente"] == preso["preso"] for v in paradas), "parouOutros": sorted({v["cliente"] for v in paradas if v["cliente"] != preso["preso"] and v["passo"] < 10}),
    "longe": max([v["passo"] for v in vivos if v["hora"] > time.time() - 8], default=0),
}))
