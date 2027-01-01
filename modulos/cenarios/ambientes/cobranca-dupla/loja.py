"""A loja cria 3 pedidos por segundo e guarda a fila de cobrança.
A fila entrega cada mensagem pelo menos uma vez: se ninguém confirmar em 8 segundos, entrega de novo.
Anota em /estado/pedidos: número e hora."""
import asyncio, time

from linha import anotar, ler, servir

feitos = ler("/estado/pedidos")
fila = {}  # pedido -> quando pode ser entregue
proximo = len(feitos) + 1


async def responder(m):
    if m["acao"] == "pegar":
        agora = time.time()
        lote = [p for p, quando in fila.items() if quando <= agora][:10]
        for p in lote:
            fila[p] = agora + 8
        return lote
    for p in m["pedidos"]:
        fila.pop(p, None)
    return {}


async def vender():
    global proximo
    while True:
        anotar("/estado/pedidos", proximo, int(time.time()))
        fila[proximo] = 0
        proximo += 1
        await asyncio.sleep(1 / 3)


async def principal():
    print("Loja no ar: 3 pedidos por segundo.")
    async with await servir(8000, responder):
        await vender()


asyncio.run(principal())
