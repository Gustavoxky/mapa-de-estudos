"""A loja: 8 pedidos por segundo. Cada um consulta os preços e depois o frete, e vira um evento em /dados/eventos-loja."""
import random, secrets, threading, time

from comum import anotar
from mapa import REGIOES
from web import pedir


def pedido():
    campos = {"regiao": random.choice(REGIOES), "aparelho": random.choice(["celular", "computador"]), "pagamento": random.choice(["pix", "cartão", "boleto"]), "versao": random.choice(["8.1", "8.2"])}
    rastro, inicio, ok = secrets.token_hex(4), time.perf_counter(), True
    try:
        for endereco, dados in (("precos/", {}), ("frete/", {"regiao": campos["regiao"]})):
            ok = ok and pedir(endereco, rastro=rastro, **dados)[0] == 200
    except OSError:
        ok = False
    anotar("/dados/eventos-loja", servico="loja", rastro=rastro, ms=round((time.perf_counter() - inicio) * 1000, 1), ok=ok, **campos)


print("Loja no ar: 8 pedidos por segundo.")
while True:
    if threading.active_count() < 30:
        threading.Thread(target=pedido, daemon=True).start()
    time.sleep(0.125)
