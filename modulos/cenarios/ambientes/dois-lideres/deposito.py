"""Duas funções na mesma máquina: a trava, que diz quem é o líder, e o depósito, onde o líder grava.
Cada liderança nova recebe um número maior que o anterior, o token.
Anota em /deposito/gravacoes: hora, token, maior token já visto, se foi aceita e quem gravou."""
import asyncio, json, os, shutil, time

REGRA = "/deposito/regra.py"
if not os.path.exists(REGRA):
    shutil.copy("/cenario/regra.py", REGRA)
trava = {"dono": None, "token": 0, "vence": 0.0}
maior, aceitar, lida = 0, None, None
try:
    with open("/deposito/gravacoes") as f:
        maior = trava["token"] = max(int(l.split()[2]) for l in f)
except (FileNotFoundError, ValueError):
    pass


def regra():
    global aceitar, lida
    mudou = os.stat(REGRA).st_mtime_ns
    if mudou != lida:
        try:
            espaco = {}
            with open(REGRA) as f:
                exec(compile(f.read(), REGRA, "exec"), espaco)
            aceitar = espaco["aceitar"]
            print("Li /deposito/regra.py.")
        except Exception as e:
            print(f"A regra nova não carrega, continuo com a anterior: {e!r}")
        lida = mudou
    return aceitar


def responder(m):
    global maior
    agora = time.time()
    if m["acao"] == "liderar":
        if agora < trava["vence"]:
            return {"token": None}
        trava.update(dono=m["dono"], token=trava["token"] + 1, vence=agora + m["validade"])
        print(f"{m['dono']} é o líder, com o token {trava['token']}.")
        return {"token": trava["token"]}
    if m["acao"] == "renovar":
        if m["token"] != trava["token"] or agora >= trava["vence"]:
            return {"certo": False}
        trava["vence"] = agora + m["validade"]
        return {"certo": True}
    try:
        certo = bool(regra()(m["token"], maior))
    except Exception as e:
        print(f"A regra falhou: {e!r}")
        certo = False
    with open("/deposito/gravacoes", "a") as f:
        f.write(f"{agora:.2f} {m['token']} {max(maior, m['token'])} {int(certo)} {m['dono']}\n")
    if m["token"] < maior:
        print(f"{m['dono']} gravou com o token {m['token']}, mas o maior é {maior}: {'ACEITA, por cima do líder atual' if certo else 'recusada'}.")
    maior = max(maior, m["token"])
    return {"certo": certo}


async def atender(leitor, escritor):
    try:
        escritor.write(json.dumps(responder(json.loads(await leitor.readline()))).encode() + b"\n")
        await escritor.drain()
    except (OSError, ValueError):
        pass
    finally:
        escritor.close()


async def principal():
    regra()
    async with await asyncio.start_server(atender, "0.0.0.0", 8000) as s:
        await s.serve_forever()


asyncio.run(principal())
