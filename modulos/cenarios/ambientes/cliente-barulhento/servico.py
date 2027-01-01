"""Um serviço usado por 12 empresas, com 4 trabalhadores e uma fila. Uma empresa manda poucas tarefas muito demoradas;
outra, muitas tarefas curtas. Anota em /dados/tarefas cada tarefa terminada ou recusada."""
import asyncio, os, random, time

from comum import Codigo, anotar, gravar, ler

CLIENTES = [f"c{i:02}" for i in range(1, 13)]
if not os.path.exists("/dados/papeis"):
    pesado, falante = random.sample(CLIENTES, 2)
    gravar("/dados/papeis", {"pesado": pesado, "falante": falante})
papeis = ler("/dados/papeis")
escolher, aceitar = Codigo("/dados/escolher.py", "/cenario/escolher.py", "escolher"), Codigo("/dados/aceitar.py", "/cenario/aceitar.py", "aceitar")
escolher["escolher"], aceitar["aceitar"]
fila, rodando, livres = [], {}, [4]
resumo = {"feitas": 0, "recusadas": 0}


def despachar():
    while livres[0] and fila:
        try:
            i = escolher["escolher"]([{"cliente": t["cliente"], "chegou": t["chegou"]} for t in fila], dict(rodando))
            tarefa = fila.pop(i)
        except Exception as e:
            print(f"escolher falhou, e segui a ordem de chegada: {e!r}")
            tarefa = fila.pop(0)
        livres[0] -= 1
        rodando[tarefa["cliente"]] = rodando.get(tarefa["cliente"], 0) + 1
        asyncio.create_task(trabalhar(tarefa))


async def trabalhar(t):
    espera = time.time() - t["chegou"]
    await asyncio.sleep(t["dura"])
    anotar("/dados/tarefas", cliente=t["cliente"], chegou=t["chegou"], espera_ms=round(espera * 1000), trabalho_ms=round(t["dura"] * 1000), recusada=False)
    resumo["feitas"] += 1
    livres[0] += 1
    rodando[t["cliente"]] -= 1
    if not rodando[t["cliente"]]:
        del rodando[t["cliente"]]
    despachar()


async def chegar(cliente):
    por_segundo, dura = (12, 0.6) if cliente == papeis["pesado"] else (16, 0.004) if cliente == papeis["falante"] else (0.6, 0.06)
    while True:
        await asyncio.sleep(random.expovariate(por_segundo))
        agora = time.time()
        try:
            cabe = bool(aceitar["aceitar"](cliente, sum(t["cliente"] == cliente for t in fila), len(fila))) and len(fila) < 400
        except Exception as e:
            print(f"aceitar falhou, e a tarefa entrou: {e!r}")
            cabe = len(fila) < 400
        if cabe:
            fila.append({"cliente": cliente, "chegou": agora, "dura": dura * random.uniform(0.8, 1.2)})
            despachar()
        else:
            resumo["recusadas"] += 1
            anotar("/dados/tarefas", cliente=cliente, chegou=agora, espera_ms=None, trabalho_ms=0, recusada=True)


async def principal():
    fila.extend({"cliente": papeis["pesado"], "chegou": time.time(), "dura": 0.6} for _ in range(250))
    for c in CLIENTES:
        asyncio.create_task(chegar(c))
    gravar("/dados/pronta", "sim")
    print("Serviço no ar: 12 empresas, 4 trabalhadores.")
    while True:
        await asyncio.sleep(10)
        print(f"Últimos 10 segundos: {resumo['feitas']} feitas, {resumo['recusadas']} recusadas, {len(fila)} na fila.")
        resumo.update(feitas=0, recusadas=0)


asyncio.run(principal())
