"""De tempos em tempos, manda o resumo dos recibos ao sistema fiscal, que demora a responder."""
import asyncio, time


def mandar_resumo():
    time.sleep(6)  # a espera pela resposta


async def repetir():
    while True:
        await asyncio.sleep(14)
        mandar_resumo()
