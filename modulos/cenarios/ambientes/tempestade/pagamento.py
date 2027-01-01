"""Serviço de pagamento: 4 atendentes, 0,2 s por pedido, ou seja, 20 pedidos por segundo.
A fila é por ordem de chegada, e quem atende não sabe se o cliente já desistiu."""
import asyncio, os, random, time

import ajustes

ATENDENTES, NORMAL, LENTO = 4, 0.2, 2.0
config = ajustes.ler()
fila = asyncio.Queue()
feitos = recusados = 0


def engasgado():
    try:
        with open("/estado/engasgo") as f:
            inicio, fim = map(float, f.read().split())
        return inicio <= time.time() < fim
    except (OSError, ValueError):
        return False


async def atender(leitor, escritor):
    global recusados
    try:
        await leitor.readline()
        if fila.qsize() >= config["fila_maxima"]:
            recusados += 1
            resposta = b"ocupado\n"
        else:
            pronto = asyncio.get_running_loop().create_future()
            fila.put_nowait(pronto)
            resposta = await pronto
        escritor.write(resposta)
        await escritor.drain()
    except OSError:
        pass  # o cliente já tinha desistido
    finally:
        escritor.close()


async def trabalhar():
    global feitos
    while True:
        pronto = await fila.get()
        await asyncio.sleep(LENTO if engasgado() else NORMAL)
        feitos += 1
        pronto.set_result(b"falha\n" if random.random() < 0.02 else b"ok\n")


async def contar():
    global config, feitos, recusados
    estava = False
    while True:
        await asyncio.sleep(1)
        config = ajustes.ler()
        esta = engasgado()
        if esta != estava:
            print("Engasgo: cada pedido leva 2 s." if esta else "O engasgo acabou: cada pedido volta a levar 0,2 s.")
        estava = esta
        if int(time.time()) % 3 == 0:
            print(f"fila {fila.qsize():>4}   atendidos {feitos:>3}   recusados {recusados:>3}")
            feitos = recusados = 0


async def principal():
    servidor = await asyncio.start_server(atender, "0.0.0.0", 8000, backlog=1000)
    with open("/estado/ligado", "w") as f:
        f.write(str(time.time()))
    print("Pagamento no ar: capacidade de 20 pedidos por segundo.")
    async with servidor:
        await asyncio.gather(contar(), *(trabalhar() for _ in range(ATENDENTES)))


asyncio.run(principal())
