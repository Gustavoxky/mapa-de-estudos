"""20 pedidos de recibo por segundo. Se a conexão é recusada, tenta de novo por até 10 segundos: nada se perdeu.
Se ela cai depois de o pedido ser enviado, a loja não sabe o que aconteceu e o conta como perdido.
Anota em /loja/pedidos: hora e resultado."""
import asyncio, time


def anotar(resultado):
    with open("/loja/pedidos", "a") as f:
        f.write(f"{int(time.time())} {resultado}\n")


perdidos = 0


async def pedir(numero):
    global perdidos
    for _ in range(40):
        try:
            leitor, escritor = await asyncio.open_connection("recibos", 8000)
            break
        except OSError:
            await asyncio.sleep(0.25)
    else:
        return anotar("recusado")
    resposta = b""
    try:
        escritor.write(b"%d\n" % numero)
        resposta = await leitor.readline()
    except OSError:
        pass
    finally:
        escritor.close()
    anotar("ok" if resposta else "perdido")
    perdidos += not resposta


async def principal():
    global perdidos
    print("Loja no ar: 20 pedidos de recibo por segundo.")
    tarefas = set()
    for n in range(10**9):
        t = asyncio.create_task(pedir(n // 2))
        tarefas.add(t)
        t.add_done_callback(tarefas.discard)
        if n % 20 == 0 and perdidos:
            print(f"{perdidos} pedidos perdidos no meio do caminho.")
            perdidos = 0
        await asyncio.sleep(0.05)


asyncio.run(principal())
