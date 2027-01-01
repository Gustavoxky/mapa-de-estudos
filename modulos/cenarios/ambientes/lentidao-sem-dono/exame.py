"""Prova o cálculo com uma tabela de mentira e mede os pedidos ao vivo. Responde em JSON."""
import json

from comum import carregar, ler, linhas, mudou_em, tentar
from mapa import mapa, preco

f, m, desde = carregar("/dados/calcular.py", "calcular"), mapa(), mudou_em("/dados/calcular.py")


class Tabela:
    def __init__(self):
        self.idas = []

    def consultar(self, faixa, rastro=None):
        self.idas.append(rastro)
        return preco(faixa)

    def consultar_varias(self, faixas, rastro=None):
        self.idas.append(rastro)
        return [preco(x) for x in faixas]


t, faixas = Tabela(), [5, 9, 9, 120, 33, 5, 7]
certo = tentar(f, list(faixas), t, "r1") == sum(map(preco, faixas))
da_tabela = [e for e in linhas("/dados/eventos-tabela", 3000) if e["hora"] > desde + 1]
da_regiao = sorted(e["ms"] for e in linhas("/dados/eventos-loja", 1500) if e["hora"] > desde + 1 and e["regiao"] == m["ruim"])
print(json.dumps({
    "relato": ler("/dados/relatorio"), "certo": ["frete", m["ruim"]], "calcula": certo, "idas": len(t.idas), "comRastro": bool(t.idas) and all(r == "r1" for r in t.idas),
    "eventos": len(da_tabela), "ligados": sum(e["rastro"] is not None for e in da_tabela) / max(1, len(da_tabela)), "pedidos": len(da_regiao), "pior": da_regiao[int(len(da_regiao) * 0.9)] if da_regiao else None,
}))
