"""ajustar                  mostra qual modelo a triagem pede, e qual é a reserva
ajustar modelo <nome>    o modelo principal
ajustar reserva <nome>   o que ela tenta quando o principal não responde
Os nomes: triagem-atual (apelido), triagem-2026-06 e triagem-2026-11."""
import sys

from comum import gravar, ler
from triagem import ANTIGA, APELIDO, NOVA


def ajustes():
    return ler("/dados/ajustes.json", {"modelo": APELIDO, "reserva": "nenhuma"})


if __name__ == "__main__":
    match sys.argv[1:]:
        case []:
            pass
        case ["modelo" | "reserva" as nome, valor] if valor in (ANTIGA, NOVA, APELIDO):
            gravar("/dados/ajustes.json", ajustes() | {nome: valor})
        case _:
            sys.exit(__doc__)
    for nome, valor in ajustes().items():
        print(f"{nome:<8} {valor}")
