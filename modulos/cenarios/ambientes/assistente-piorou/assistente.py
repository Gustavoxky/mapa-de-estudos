"""A triagem de chamados: 5 por segundo. Pede a categoria ao modelo e a interpreta com /dados/interpretar.py.
No fim do dia, uma pessoa corrige as categorias; por isso o registro traz também a certa."""
import asyncio, os, random, time

from ajustes import ajustes
from comum import Codigo, anotar, chamar, gravar
from triagem import ANTIGA, APELIDO, CATEGORIAS, NOVA, chamado, responder

codigo = Codigo("/dados/interpretar.py", "/cenario/interpretar.py", "interpretar")


def categoria_de(texto):
    try:
        return codigo["interpretar"](texto)
    except Exception:
        return "outros"


def historia():
    """Três semanas de registro. Em um dia sorteado, o provedor mudou o apelido de versão."""
    sorte, virada = random.Random(), random.randint(9, 16)
    with open("/dados/registro.csv", "w") as f:
        f.write("dia,modelo_pedido,modelo_que_respondeu,status,categoria_dada,categoria_certa\n")
        for dia in range(1, 22):
            for _ in range(sorte.randint(500, 700)):
                versao, certa = ANTIGA if dia < virada else NOVA, chamado(sorte)
                f.write(f"{dia},{APELIDO},{versao},200,{categoria_de(responder(versao, certa, sorte))},{certa}\n")


async def principal():
    sorte, antes = random.Random(), None
    if not os.path.exists("/dados/pronta"):
        historia()
        gravar("/dados/pronta", "sim")
    print("Triagem no ar: 5 chamados por segundo.")
    while True:
        a, certa, resposta = ajustes(), chamado(sorte), {"erro": "sem modelo"}
        for nome in (a["modelo"], a["reserva"]):
            if nome != "nenhuma" and "texto" not in resposta:
                try:
                    resposta = await chamar("modelo", 8000, modelo=nome, chamado=certa)
                except (OSError, ValueError) as e:
                    resposta = {"erro": repr(e)}
        dada = categoria_de(resposta["texto"]) if "texto" in resposta else "-"
        anotar("/dados/aovivo", versao=resposta.get("versao"), dada=dada, certa=certa)
        motivo = f"Sem triagem: {resposta['erro']}." if "erro" in resposta else f"Triagem funcionando com {resposta['versao']}."
        if motivo != antes:
            print(motivo)
        antes = motivo
        await asyncio.sleep(0.2)


if __name__ == "__main__":
    asyncio.run(principal())
