"""pacotes                     as versões de cada pacote e há quantos dias saíram; * marca a instalada
ver <pacote> <versão>       o código que roda na instalação
travar [pacote==versão]...  escreve requisitos.txt com a versão e o sha256 de cada pacote; sem indicação, usa a instalada"""
import json, sys

from comum import gravar, ler
from montagem import baixar, resumo
from web import pedir

indice, instalado = json.loads(pedir("registro/indice")[2]), ler("/dados/instalado", {})
match sys.argv[1:]:
    case ["pacotes"]:
        for n, versoes in indice.items():
            print(f"{n:<10}", "  ".join(f"{v}{'*' if instalado.get(n) == v else ''} ({'hoje' if d == 0 else f'{d} dias'})" for v, d in versoes.items()))
    case ["ver", nome, versao] if versao in indice.get(nome, {}):
        print(baixar(nome, versao))
    case ["travar", *trocas]:
        escolhidas = dict(instalado)
        for t in trocas:
            nome, _, versao = t.partition("==")
            if versao not in indice.get(nome, {}):
                sys.exit(f"Não existe: {t}")
            escolhidas[nome] = versao
        gravar("/dados/requisitos.txt", "".join(f"{n}=={v} {resumo(baixar(n, v))}\n" for n, v in escolhidas.items()))
        print(open("/dados/requisitos.txt").read())
    case _:
        sys.exit(__doc__)
