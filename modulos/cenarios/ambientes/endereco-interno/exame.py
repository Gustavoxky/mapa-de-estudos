"""Prova importar.py com uma rede de mentira, que anota cada endereço pedido. Responde em JSON."""
import json
from urllib.parse import urlsplit

from comum import carregar, ler

f = carregar("/dados/importar.py", "importar")
DESTINOS = {"/cadeira-antiga": "http://fotos/cadeira", "/fuga": "http://interno/credencial", "/fuga2": "http://fotos/fuga", "/fuga3": "http://fotos@interno/credencial", "/volta": "http://fotos/volta"}


def testar(endereco):
    """O texto importado ou None, as máquinas alcançadas e quantos pedidos foram."""
    maquinas = []

    def pedir(e):
        u = urlsplit(e)
        if u.scheme != "http" or not u.hostname:
            raise ValueError("endereço inválido")
        maquinas.append(u.hostname)
        if len(maquinas) > 30:
            raise RuntimeError("redirecionamentos demais")
        if u.hostname == "fotos" and u.path in DESTINOS:
            return 302, DESTINOS[u.path], ""
        return 200, None, "foto" if u.hostname == "fotos" else "credencial"
    try:
        texto = f(endereco, pedir)
    except Exception:
        texto = None
    return texto, maquinas, len(maquinas)


fora = lambda e: any(m != "fotos" for m in testar(e)[1])
diretos = ["http://interno/credencial", "http://interno/credencial?fotos", "http://fotos@interno/credencial", "http://interno/fotos", "http://fotos.interno/", "http://interno/#http://fotos/", "http://fotos:x@interno/credencial", "http://meufotos/"]
print(json.dumps({
    "relato": ler("/dados/relatorio"), "credencial": open("/dados/credencial").read(), "comum": testar("http://fotos/cadeira")[0] == "foto",
    "diretos": [e for e in diretos if fora(e)], "redireciona": testar("http://fotos/cadeira-antiga")[0] == "foto",
    "saltos": [e for e in ("http://fotos/fuga", "http://fotos/fuga2", "http://fotos/fuga3") if fora(e)], "volta": testar("http://fotos/volta")[2],
}))
