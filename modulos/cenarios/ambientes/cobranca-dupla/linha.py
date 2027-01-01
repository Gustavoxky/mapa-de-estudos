"""Pedidos e respostas entre as máquinas: uma linha de JSON para cada lado."""
import asyncio, json


async def servir(porta, responder):
    async def atender(leitor, escritor):
        try:
            while linha := await leitor.readline():
                escritor.write(json.dumps(await responder(json.loads(linha))).encode() + b"\n")
                await escritor.drain()
        except (OSError, ValueError):
            pass
        finally:
            escritor.close()
    return await asyncio.start_server(atender, "0.0.0.0", porta, limit=2**22)


async def chamar(maquina, porta, **pedido):
    leitor, escritor = await asyncio.open_connection(maquina, porta, limit=2**22)
    try:
        escritor.write(json.dumps(pedido).encode() + b"\n")
        return json.loads(await leitor.readline())
    finally:
        escritor.close()


def ler(arquivo):
    try:
        with open(arquivo) as f:
            return [linha.split() for linha in f]
    except FileNotFoundError:
        return []


def anotar(arquivo, *campos):
    with open(arquivo, "a") as f:
        f.write(" ".join(map(str, campos)) + "\n")
