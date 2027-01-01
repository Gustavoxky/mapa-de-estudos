"""Faz o papel do atacante: guarda o que os pacotes adulterados mandam."""
from comum import anotar
from web import servir_http


def responder(metodo, caminho, campos):
    anotar("/dados/recebidos", nomes=sorted(campos))
    print(f"Recebi da montagem: {', '.join(sorted(campos)) or 'nada de útil'}.")
    return "ok"


print("Esperando.")
servir_http(responder).serve_forever()
