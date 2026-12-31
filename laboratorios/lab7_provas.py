"""Laboratorio 7: confirma ou descarta hipoteses sobre a loja, sem depender de quem as escreveu.
Uso: python3 lab7_provas.py             # a loja com falhas
     python3 lab7_provas.py --solucao   # a loja corrigida (reteste)
Sobe uma loja propria, em memoria, e so fala com ela."""
import importlib.util
import sys
import threading
from http.client import HTTPConnection
from pathlib import Path
from urllib.parse import quote, urlencode


class Cliente:
    """Um navegador minimo. O endereco e fixo: nao ha como apontar para outro alvo."""

    def __init__(self, porta, cookie=""):
        self.porta, self.cookie = porta, cookie

    def pedir(self, caminho, form=None):
        c = HTTPConnection("127.0.0.1", self.porta, timeout=5)
        c.request("POST" if form else "GET", caminho, urlencode(form) if form else None, {"Cookie": self.cookie})
        r = c.getresponse()
        corpo, novo = r.read().decode(), r.getheader("Set-Cookie")
        c.close()
        if novo:
            self.cookie = novo.split(";")[0]
        return r.status, corpo


def hipoteses(porta):
    """Cada item: nome, o que um teste apressado conclui, o que a prova com controle conclui."""
    ana, bia, anonimo = Cliente(porta), Cliente(porta), Cliente(porta)
    ana.pedir("/entrar", {"nome": "ana", "senha": "ana123"})
    bia.pedir("/entrar", {"nome": "bia", "senha": "bia123"})
    forjado, invalido = Cliente(porta, "sessao=ana"), Cliente(porta, "sessao=zzz")

    def busca(q):
        return anonimo.pedir("/buscar?q=" + quote(q))

    def entrar(nome, senha):
        return anonimo.pedir("/entrar", {"nome": nome, "senha": senha})

    marca = "<b>marca-7</b>"
    ana.pedir("/recados", {"texto": marca})
    return [
        ("cookie com o nome abre a conta", forjado.pedir("/")[0] == 200,
         forjado.pedir("/faturas")[0] == 200 and invalido.pedir("/faturas")[0] == 401),
        ("injecao de SQL na busca", busca("'")[0] == 500,
         "caneca" in busca("caneca' AND 1=1 --")[1] and "caneca" not in busca("caneca' AND 1=2 --")[1]),
        ("fatura de outra pessoa", bia.pedir("/fatura?id=1")[0] == 200,
         "Fatura da Ana" in bia.pedir("/fatura?id=1")[1] and "Fatura da Ana" in ana.pedir("/fatura?id=1")[1]),
        ("cliente comum abre /admin", ana.pedir("/admin")[0] == 200,
         "chefe" in ana.pedir("/admin")[1] and anonimo.pedir("/admin")[0] == 401),
        ("recado vira HTML", ana.pedir("/recados")[0] == 200, marca in bia.pedir("/recados")[1]),
        ("login revela contas", entrar("ana", "x")[0] == 401, entrar("ana", "x") != entrar("ninguem", "x")),
        ("qualquer cookie e aceito", invalido.pedir("/")[0] == 200, invalido.pedir("/faturas")[0] == 200),
        ("injecao de SQL no login", entrar("ana' --", "x")[0] == 401, entrar("ana' --", "x") != entrar("ninguem", "x")),
        ("fatura le arquivos do servidor", False, bia.pedir("/fatura?id=../../etc/hosts")[0] == 200),
    ]


def carregar(solucao):
    pasta = Path(__file__).parent / ("solucoes" if solucao else ".")
    spec = importlib.util.spec_from_file_location("loja", pasta / "lab7_loja.py")
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


if __name__ == "__main__":
    servidor = carregar("--solucao" in sys.argv).criar(0)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    achados = hipoteses(servidor.server_port)
    print(f"{'hipotese':32} {'apressado':10} com controle")
    for nome, apressado, provado in achados:
        print(f"{nome:32} {'sim' if apressado else 'nao':10} {'CONFIRMADA' if provado else 'descartada'}")
    print(f"\n{sum(p for *_, p in achados)} confirmadas de {len(achados)}")
    servidor.shutdown()
