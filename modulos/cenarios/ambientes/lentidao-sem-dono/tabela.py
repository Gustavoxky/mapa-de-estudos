"""Os preços por faixa. Cada ida leva uns 10 ms, peça uma faixa ou muitas."""
import json, random, time

from comum import anotar
from mapa import preco
from web import servir_http


def responder(metodo, caminho, campos):
    inicio = time.perf_counter()
    time.sleep(random.uniform(0.008, 0.012))
    resposta = json.dumps([preco(int(f)) for f in campos["faixas"].split(",") if f])
    anotar("/dados/eventos-tabela", servico="tabela", rastro=campos.get("rastro") or None, ms=round((time.perf_counter() - inicio) * 1000, 1))
    return resposta


print("Tabela no ar.")
servir_http(responder).serve_forever()
