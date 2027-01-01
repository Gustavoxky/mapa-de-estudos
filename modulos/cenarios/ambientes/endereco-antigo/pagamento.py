"""Um servidor de pagamento. Responde com o próprio nome e mantém a conexão aberta enquanto o cliente quiser."""
import asyncio, socket

EU = socket.gethostname()


async def atender(leitor, escritor):
    try:
        while await leitor.readline():
            escritor.write(EU.encode() + b"\n")
            await escritor.drain()
    except OSError:
        pass
    finally:
        escritor.close()


async def principal():
    print(f"Servidor {EU} no ar.")
    async with await asyncio.start_server(atender, "0.0.0.0", 8000) as s:
        await s.serve_forever()


asyncio.run(principal())
