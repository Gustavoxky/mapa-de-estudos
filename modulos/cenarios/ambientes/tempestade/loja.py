"""A loja recebe 12 pedidos por segundo e cobra cada um no pagamento. Espera 1 s por resposta e, se falhar, tenta de novo.
Anota em /estado/medidas, a cada segundo: hora, pedidos encerrados, quantos deram certo e chamadas feitas."""
import asyncio, random, time

import ajustes

POR_SEGUNDO, LIMITE = 12, 1.0
config = ajustes.ler()
creditos = 20.0  # o que o orçamento de novas tentativas ainda permite
pedidos = certos = chamadas = 0


async def cobrar():
    escritor = None
    try:
        async with asyncio.timeout(LIMITE):
            leitor, escritor = await asyncio.open_connection("pagamento", 8000)
            escritor.write(b"cobrar\n")
            return await leitor.readline() == b"ok\n"
    except (OSError, TimeoutError):
        return False
    finally:
        if escritor:
            escritor.close()


async def pedido():
    global creditos, pedidos, certos, chamadas
    creditos = min(20.0, creditos + config["orcamento"] / 100)
    vez = 0
    while True:
        chamadas += 1
        certo = await cobrar()
        if certo or vez >= config["tentativas"] or creditos < 1:
            break
        creditos -= 1
        await asyncio.sleep(random.random() * config["espera_ms"] / 1000 * 2**vez)
        vez += 1
    pedidos += 1
    certos += certo


async def contar():
    global config, pedidos, certos, chamadas
    soma = [0, 0, 0]
    while True:
        await asyncio.sleep(1)
        config = ajustes.ler()
        with open("/estado/medidas", "a") as f:
            f.write(f"{time.time():.0f} {pedidos} {certos} {chamadas}\n")
        soma = [a + b for a, b in zip(soma, (pedidos, certos, chamadas))]
        pedidos = certos = chamadas = 0
        if int(time.time()) % 3 == 0:
            p, c, t = soma
            print(f"pedidos {p:>3}   certos {100 * c // max(p, 1):>3}%   chamadas ao pagamento {t:>3}")
            soma = [0, 0, 0]


async def principal():
    print("Loja no ar: 12 pedidos por segundo.")
    asyncio.create_task(contar())
    tarefas = set()
    while True:
        t = asyncio.create_task(pedido())
        tarefas.add(t)
        t.add_done_callback(tarefas.discard)
        await asyncio.sleep(1 / POR_SEGUNDO)


asyncio.run(principal())
