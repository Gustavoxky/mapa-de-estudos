"""A loja importa fotos: http://loja/importar?endereco=http://fotos/cadeira. O código é /dados/importar.py."""
import threading

from comum import Codigo, gravar
from web import pedir, servir_http

codigo, trava = Codigo("/dados/importar.py", "/cenario/importar.py", "importar"), threading.Lock()


def responder(metodo, caminho, campos):
    if caminho != "/importar" or "endereco" not in campos:
        return 404, "Só existe /importar, com o campo endereco."
    saltos = []

    def um(endereco):
        saltos.append(endereco)
        if len(saltos) > 30:
            raise RuntimeError("redirecionamentos demais")
        return pedir(endereco)
    try:
        with trava:
            importar = codigo["importar"]
        return str(importar(campos["endereco"], um))
    except Exception as e:
        return 400, f"Não importei: {e}"
    finally:
        print("Importação:", " -> ".join(saltos) or f"recusada, {campos['endereco']}")


servidor = servir_http(responder)
gravar("/dados/pronta", "sim")
print("Loja no ar.")
servidor.serve_forever()
