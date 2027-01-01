"""Fala com o banco: extrato, estornar <cobrança>... e cobrar <pedido>..."""
import asyncio, sys

from linha import chamar


async def principal(acao, *numeros):
    if acao == "extrato":
        for cobranca, pedido, situacao in await chamar("banco", 8000, acao="extrato"):
            print(cobranca, pedido, situacao)
        return
    if not numeros or not all(n.isdecimal() for n in numeros):
        sys.exit(f"Use: {acao} <número> [outros números]")
    for n in numeros:
        if acao == "estornar":
            r = await chamar("banco", 8000, acao="estornar", cobranca=int(n))
            print(r.get("certo") or r["erro"])
        else:
            r = await chamar("banco", 8000, acao="cobrar", pedido=int(n), chave=f"pedido-{n}")
            print(f"Pedido {n}: cobrança {r['cobranca']}{', que já existia' if r['repetida'] else ''}.")


asyncio.run(principal(*sys.argv[1:]))
