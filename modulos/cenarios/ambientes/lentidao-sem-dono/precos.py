"""O preço dos produtos. De vez em quando demora um pouco mais, sem nada de especial."""
import random, time

from comum import anotar
from web import servir_http


def responder(metodo, caminho, campos):
    inicio = time.perf_counter()
    time.sleep(0.12 if random.random() < 0.01 else random.uniform(0.01, 0.03))
    anotar("/dados/eventos-precos", servico="precos", rastro=campos["rastro"], ms=round((time.perf_counter() - inicio) * 1000, 1))
    return str(random.randint(20, 900))


print("Preços no ar.")
servir_http(responder).serve_forever()
