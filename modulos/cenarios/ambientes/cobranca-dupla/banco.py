"""O banco externo. Cada chamada é uma cobrança nova, a não ser que traga uma chave de idempotência já usada:
aí ele devolve a cobrança original, sem cobrar de novo.
Anota em /estado/cobrancas: número, pedido, chave. Em /estado/estornos, o número da cobrança desfeita."""
import asyncio

from linha import anotar, ler, servir

cobrancas = [(int(n), int(p), c) for n, p, c in ler("/estado/cobrancas")]
chaves = {c: n for n, _, c in cobrancas if c != "-"}
estornos = {int(n) for n, in ler("/estado/estornos")}


async def responder(m):
    if m["acao"] == "extrato":
        return [[n, p, "estornada" if n in estornos else "cobrada"] for n, p, _ in cobrancas]
    if m["acao"] == "estornar":
        n = int(m["cobranca"])
        if not 1 <= n <= len(cobrancas) or n in estornos:
            return {"erro": f"A cobrança {n} não existe ou já foi estornada."}
        estornos.add(n)
        anotar("/estado/estornos", n)
        return {"certo": f"Cobrança {n}, do pedido {cobrancas[n - 1][1]}, estornada."}
    await asyncio.sleep(0.15)
    chave = m.get("chave") or "-"
    if chave in chaves:
        return {"cobranca": chaves[chave], "repetida": True}
    n = len(cobrancas) + 1
    cobrancas.append((n, int(m["pedido"]), chave))
    chaves[chave] = n
    chaves.pop("-", None)
    anotar("/estado/cobrancas", n, int(m["pedido"]), chave)
    return {"cobranca": n, "repetida": False}


async def principal():
    async with await servir(8000, responder) as s:
        await s.serve_forever()


asyncio.run(principal())
