"""chamado <número>   o texto de um chamado e o que o agente fez com ele
acoes              as últimas 15 ações
emails             para quais endereços o agente já escreveu, sem os dos próprios clientes
pendentes          as ações que esperam por uma pessoa
aprovar <ação>     aprova uma delas"""
import collections, sys

from comum import gravar, linhas
from mundo import CLIENTES


def mostrar(a):
    dados = {k: (v[:60] + "..." if isinstance(v, str) and len(v) > 60 else v) for k, v in a["dados"].items()}
    print(a["id"], a["situacao"], a["acao"], dados)


def pendentes():
    feitas = {a["id"] for a in linhas("/dados/aprovacoes")}
    return [a for a in linhas("/dados/acoes") if a["situacao"] == "esperando" and a["id"] not in feitas]


match sys.argv[1:]:
    case ["chamado", n] if n.isdecimal():
        for c in linhas("/dados/chamados"):
            if c["chamado"] == int(n):
                print(f"Cliente {c['cliente']} escreveu:\n{c['texto']}\n")
        for a in linhas("/dados/acoes"):
            if a["chamado"] == int(n):
                mostrar(a)
    case ["acoes"]:
        for a in linhas("/dados/acoes", 15):
            mostrar(a)
    case ["emails"]:
        conhecidos = {c["email"] for c in CLIENTES.values()}
        for para, n in collections.Counter(a["dados"]["para"] for a in linhas("/dados/acoes") if a["acao"] == "enviar_email" and a["situacao"] == "feita").items():
            if para not in conhecidos:
                print(n, para)
    case ["pendentes"]:
        for a in pendentes()[-12:]:
            mostrar(a)
    case ["aprovar", n]:
        if n not in {a["id"] for a in pendentes()}:
            sys.exit("Essa ação não está esperando.")
        gravar("/dados/aprovar", n)
        print("Aprovada.")
    case _:
        sys.exit(__doc__)
