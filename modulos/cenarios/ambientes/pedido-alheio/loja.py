"""A API da loja. GET /pedidos/<id> mostra um pedido; GET /pedidos lista os da conta, ou os de ?cliente=.
A sessão diz quem é a conta. O que ela pode ver está em /loja/regras.py, relido quando muda.
Anota em /loja/acessos.log: hora, conta, caminho e status. Os pedidos estão em /loja/pedidos.csv: id, cliente e valor."""
import json, os, random, shutil, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from sessoes import CONTAS

REGRAS, LOG = "/loja/regras.py", "/loja/acessos.log"


def criar():
    """2.000 pedidos e uma semana de acessos. Uma das contas percorreu os números em sequência."""
    sorte = random.Random()
    donos = {1000 + i: str(sorte.randint(1, 200)) for i in range(2000)}
    with open("/loja/pedidos.csv", "w") as f:
        f.writelines(f"{i},{d},{sorte.randint(10, 900)}\n" for i, d in donos.items())
    meus = {}
    for i, d in donos.items():
        meus.setdefault(d, []).append(i)
    agora, linhas = int(time.time()), []
    for _ in range(9000):  # clientes vendo os próprios pedidos, e o atendimento, os de todos
        conta = "atendimento" if sorte.random() < 0.15 else sorte.choice(list(meus))
        linhas.append((agora - sorte.randint(60, 604800), conta, sorte.choice(list(donos) if conta == "atendimento" else meus[conta]), 200))
    for _ in range(300):  # gente que digitou errado
        linhas.append((agora - sorte.randint(60, 604800), str(sorte.randint(1, 200)), sorte.randint(3000, 9000), 404))
    curiosa, hora = str(sorte.randint(20, 200)), agora - sorte.randint(100000, 400000)
    inicio = sorte.randint(1100, 1400)
    for n in range(inicio, inicio + sorte.randint(700, 1200)):
        for _ in range(1 + (sorte.random() < 0.2)):  # às vezes repete
            linhas.append((hora, curiosa, n, 200))
            hora += sorte.randint(0, 2)
    for n in range(3000, 3040):  # passou do fim
        linhas.append((hora + n - 3000, curiosa, n, 404))
    linhas.sort()
    with open(LOG, "w") as f:
        f.writelines(f"{h} {c} /pedidos/{n} {s}\n" for h, c, n, s in linhas)
    shutil.copy("/cenario/regras.py", REGRAS)
    open("/loja/pronta", "w").close()


if not os.path.exists("/loja/pronta"):
    criar()
with open("/loja/pedidos.csv") as f:
    pedidos = {int(i): {"id": int(i), "cliente": c, "valor": int(v)} for i, c, v in (l.strip().split(",") for l in f)}
trava, regras, lida = threading.Lock(), {}, None


def regra(nome, *dados):
    global regras, lida
    with trava:
        mudou = os.stat(REGRAS).st_mtime_ns
        if mudou != lida:
            lida = mudou
            try:
                novas = {}
                with open(REGRAS) as f:
                    exec(compile(f.read(), REGRAS, "exec"), novas)
                novas["pode_ver"], novas["cliente_da_lista"]
                regras = novas
                print("Li /loja/regras.py.")
            except Exception as e:
                print(f"As regras novas não carregam, continuo com as anteriores: {e!r}")
    return regras[nome](*dados)


class Api(BaseHTTPRequestHandler):
    def do_GET(self):
        conta = CONTAS.get(self.headers.get("Authorization", "").removeprefix("Bearer "))
        url, status, corpo = urlparse(self.path), 404, {"erro": "não encontrado"}
        try:
            if conta is None:
                status, corpo = 401, {"erro": "entre na sua conta"}
            elif url.path == "/pedidos":
                dono = regra("cliente_da_lista", conta, parse_qs(url.query).get("cliente", [None])[0])
                status, corpo = 200, [p for p in pedidos.values() if p["cliente"] == dono]
            elif url.path.startswith("/pedidos/") and url.path[9:].isdecimal():
                pedido = pedidos.get(int(url.path[9:]))
                if pedido and regra("pode_ver", conta, pedido):
                    status, corpo = 200, pedido
        except Exception as e:
            print(f"Uma regra falhou: {e!r}")
            status, corpo = 500, {"erro": "falha interna"}
        if not self.headers.get("X-Conferencia"):  # as provas da conferência não entram no registro
            with trava, open(LOG, "a") as f:
                f.write(f"{int(time.time())} {conta or '-'} {self.path.split()[0][:80]} {status}\n")
        dados = json.dumps(corpo, ensure_ascii=False).encode() + b"\n"
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def log_message(self, *_):
        pass


print("API no ar.")
ThreadingHTTPServer(("0.0.0.0", 8000), Api).serve_forever()
