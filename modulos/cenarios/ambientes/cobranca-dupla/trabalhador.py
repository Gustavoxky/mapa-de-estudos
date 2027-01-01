"""Pega até 10 pedidos da fila, cobra um por um no banco e confirma o lote.
Se alguém criar /estado/cair, ele morre no pior momento: no meio do lote."""
import asyncio, os, sys, time, uuid

import ajustes
from linha import anotar, chamar


async def principal():
    print("Trabalhador no ar.")
    total = 0
    while True:
        config = ajustes.ler()
        lote = []
        try:
            lote = await chamar("loja", 8000, acao="pegar")
            cair = os.path.exists("/estado/cair")  # decidido antes do lote, para sempre sobrar pedido por cobrar
            if len(lote) >= 2 or not cair:
                if lote and config["confirmar"] == "antes":
                    await chamar("loja", 8000, acao="confirmar", pedidos=lote)
                for i, pedido in enumerate(lote, 1):
                    chave = {"nenhuma": None, "tentativa": str(uuid.uuid4()), "pedido": f"pedido-{pedido}"}[config["chave"]]
                    r = await chamar("banco", 8000, acao="cobrar", pedido=pedido, chave=chave)
                    total += 1
                    if r["repetida"]:
                        print(f"Pedido {pedido}: o banco já tinha cobrado (cobrança {r['cobranca']}).")
                    if cair and i == len(lote) // 2:
                        os.remove("/estado/cair")
                        anotar("/estado/quedas", int(time.time()))
                        print(f"Caí depois de cobrar {i} dos {len(lote)} pedidos do lote.")
                        sys.exit(1)
                if lote and config["confirmar"] == "depois":
                    await chamar("loja", 8000, acao="confirmar", pedidos=lote)
        except (OSError, ValueError):
            pass  # a outra ponta está reiniciando
        if len(lote) < 10:  # com a fila cheia, não descansa
            await asyncio.sleep(1.5)


asyncio.run(principal())
