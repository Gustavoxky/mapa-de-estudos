"""O banco calcula um preço por vez, 12 por segundo. Os outros pedidos esperam em uma fila de até 200.
Ele não sabe quando a loja desistiu: calcula do mesmo jeito."""
import asyncio

fila = asyncio.Queue(200)


async def atender(leitor, escritor):
    try:
        await leitor.readline()
        fila.put_nowait(escritor)
    except (asyncio.QueueFull, OSError):
        escritor.close()


async def principal():
    print("Banco no ar: 12 consultas por segundo.")
    async with await asyncio.start_server(atender, "0.0.0.0", 8000, backlog=512):
        while True:
            escritor = await fila.get()
            await asyncio.sleep(1 / 12)
            try:
                escritor.write(b"preco\n")
                await escritor.drain()
                escritor.close()
            except OSError:
                pass


asyncio.run(principal())
