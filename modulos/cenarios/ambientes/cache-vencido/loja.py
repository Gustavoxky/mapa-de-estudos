"""100 pedidos por segundo, de 60 produtos. O preço fica no cache até a próxima virada, a cada 20 segundos, igual para todos.
Quem não acha no cache consulta o banco e desiste depois de 1 segundo.
Anota em /loja/contas, a cada segundo: hora, pedidos certos, pedidos com erro e consultas feitas ao banco."""
import asyncio, random, time

import ajustes

VIRADA, PRODUTOS = 20, 60
agora = time.time
cache = dict.fromkeys(range(PRODUTOS), (agora() + 8) // VIRADA * VIRADA + VIRADA)  # produto -> quando vence
buscas, tarefas, config = {}, set(), ajustes.ler()
certos = erros = consultas = 0


async def consultar(produto):
    global consultas
    consultas += 1
    leitor, escritor = await asyncio.open_connection("banco", 8000)
    try:
        escritor.write(b"%d\n" % produto)
        if not await leitor.readline():
            raise ConnectionError("fila cheia")
    finally:
        escritor.close()
    cache[produto] = agora() // VIRADA * VIRADA + VIRADA + random.uniform(0, config["espalhar"])


def solta(corrotina):
    t = asyncio.create_task(corrotina)
    tarefas.add(t)
    t.add_done_callback(lambda t: (tarefas.discard(t), t.cancelled() or t.exception()))
    return t


def buscar(produto):
    """Com juntar, quem chega durante uma busca espera por ela, e ela continua mesmo que todos desistam."""
    if config["juntar"] == "nao":
        return consultar(produto)
    if produto not in buscas:
        buscas[produto] = solta(asyncio.wait_for(consultar(produto), 30))
        buscas[produto].add_done_callback(lambda _: buscas.pop(produto, None))
    return asyncio.shield(buscas[produto])


async def pedido(produto):
    global certos, erros
    atraso = agora() - cache[produto]
    try:
        if atraso >= config["servir_vencido"]:
            await asyncio.wait_for(buscar(produto), 1)
        elif atraso >= 0:
            solta(atualizar(produto))
        certos += 1
    except (OSError, asyncio.TimeoutError):
        erros += 1


async def atualizar(produto):
    try:
        await asyncio.wait_for(buscar(produto), 30)
    except (OSError, asyncio.TimeoutError):
        pass


async def contar():
    global config, certos, erros, consultas
    antes = None
    while True:
        await asyncio.sleep(1)
        config = ajustes.ler()
        with open("/loja/contas", "a") as f:
            f.write(f"{int(agora())} {certos} {erros} {consultas}\n")
        situacao = "tudo certo" if erros == 0 else "quase tudo falha" if erros > certos else "parte falha"
        if situacao != antes:
            print(f"{situacao}: {certos} pedidos certos e {erros} com erro no último segundo, {consultas} consultas ao banco.")
        antes, certos, erros, consultas = situacao, 0, 0, 0


async def principal():
    solta(contar())
    proximo = agora()
    while True:
        solta(pedido(random.randrange(PRODUTOS)))
        # depois de uma suspensão do computador, retoma o ritmo em vez de fazer de uma vez os pedidos do tempo parado
        proximo = max(proximo + 0.01, agora() - 1)
        await asyncio.sleep(max(0, proximo - agora()))


asyncio.run(principal())
