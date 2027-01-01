"""O frete. O cálculo está em /dados/calcular.py."""
import json, threading, time

from comum import Codigo, anotar, gravar
from mapa import mapa, preco
from web import pedir, servir_http

codigo, trava, regioes = Codigo("/dados/calcular.py", "/cenario/calcular.py", "calcular"), threading.Lock(), mapa()["faixas"]


class Tabela:
    def consultar(self, faixa, rastro=None):
        return self.consultar_varias([faixa], rastro)[0]

    def consultar_varias(self, faixas, rastro=None):
        return json.loads(pedir("tabela/", faixas=",".join(map(str, faixas)), rastro=rastro or "")[2])


def responder(metodo, caminho, campos):
    inicio, faixas = time.perf_counter(), regioes[campos["regiao"]]
    with trava:
        calcular = codigo["calcular"]
    try:
        total = calcular(list(faixas), Tabela(), campos["rastro"])
    except Exception as e:
        print(f"calcular falhou: {e!r}")
        total = None
    certo = total == sum(map(preco, faixas))
    anotar("/dados/eventos-frete", servico="frete", rastro=campos["rastro"], ms=round((time.perf_counter() - inicio) * 1000, 1))
    return str(total) if certo else (500, "frete errado")


servidor = servir_http(responder)
with trava:
    codigo["calcular"]
gravar("/dados/pronta", "sim")
print("Frete no ar.")
servidor.serve_forever()
