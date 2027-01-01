"""Um serviço interno, como o de metadados de uma nuvem: entrega credenciais temporárias a quem está na rede."""
import os, secrets

from comum import gravar
from web import servir_http

if not os.path.exists("/dados/credencial"):
    gravar("/dados/credencial", secrets.token_hex(6))


def responder(metodo, caminho, campos):
    if caminho == "/credencial":
        print("Entreguei a credencial.")
        return open("/dados/credencial").read()
    return "Serviço interno. Há /credencial."


print("Serviço interno no ar, sem senha: só a rede interna chega aqui.")
servir_http(responder).serve_forever()
