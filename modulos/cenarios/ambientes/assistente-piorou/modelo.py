"""O provedor do modelo (simulado). triagem-atual é um apelido, que o provedor aponta para a versão que quiser."""
import asyncio, random

from comum import ler, pegar, gravar, servir
from triagem import ANTIGA, APELIDO, NOVA, responder

ultima, sorte = NOVA, random.Random()


async def atender(m):
    global ultima
    if pegar("/sinais/aposentar") is not None:
        gravar("/sinais/aposentada", {"versao": ultima})
        print(f"A versão {ultima} foi aposentada.")
    versao = NOVA if m["modelo"] == APELIDO else m["modelo"]
    if versao not in (ANTIGA, NOVA) or versao == (ler("/sinais/aposentada") or {}).get("versao"):
        return {"erro": f"o modelo {m['modelo']} não existe ou foi aposentado"}
    if not m.get("prova"):
        ultima = versao
    return {"versao": versao, "texto": responder(versao, m["chamado"], sorte)}


async def principal():
    print("Provedor no ar, com um modelo simulado.")
    async with await servir(8000, atender) as s:
        await s.serve_forever()


asyncio.run(principal())
