"""Gera recibos. Cada pedido leva meio segundo. SIGUSR1 grava em /app/retrato.txt quais linhas do código seguram memória.
Anota em /app/memoria, a cada segundo: hora, processo e memória em KB."""
import asyncio, os, signal, sys, time, tracemalloc

sys.dont_write_bytecode = True
tracemalloc.start()
import recibos  # depois de ligar o tracemalloc, para ele ver tudo


class Servico:
    em_andamento = 0


def retrato():
    foto = tracemalloc.take_snapshot().filter_traces([tracemalloc.Filter(False, tracemalloc.__file__)])
    with open("/app/retrato.txt", "w") as f:
        f.write(f"{tracemalloc.get_traced_memory()[0] / 1e6:.1f} MB em uso\n")
        for e in foto.statistics("lineno")[:5]:
            f.write(f"{e.size / 1e6:6.1f} MB  {e.count:6} blocos  {e.traceback[0].filename}:{e.traceback[0].lineno}\n")
    print("Retrato da memória em /app/retrato.txt.")


async def atender(leitor, escritor):
    Servico.em_andamento += 1
    try:
        numero = int(await leitor.readline())
        await asyncio.sleep(0.5)
        escritor.write(f"{len(recibos.gerar(numero))}\n".encode())
        await escritor.drain()
    except (OSError, ValueError):
        pass
    finally:
        escritor.close()
        Servico.em_andamento -= 1


async def desligar(servidor):
    servidor.close()
    print(f"SIGTERM com {Servico.em_andamento} pedidos em andamento.")
    try:
        import desligar as modulo
        await asyncio.wait_for(modulo.ao_desligar(Servico), 10)
    except Exception as e:
        print(f"ao_desligar falhou: {e!r}")
    os._exit(0)


async def principal():
    servidor = await asyncio.start_server(atender, "0.0.0.0", 8000)
    laco, tarefas = asyncio.get_running_loop(), set()
    laco.add_signal_handler(signal.SIGUSR1, retrato)
    laco.add_signal_handler(signal.SIGTERM, lambda: tarefas.add(asyncio.create_task(desligar(servidor))))
    print(f"Serviço no ar, processo {os.getpid()}.")
    while True:
        with open("/proc/self/statm") as f:
            paginas = int(f.read().split()[1])
        with open("/app/memoria", "a") as f:
            f.write(f"{int(time.time())} {os.getpid()} {paginas * os.sysconf('SC_PAGE_SIZE') // 1024}\n")
        await asyncio.sleep(1)


asyncio.run(principal())
