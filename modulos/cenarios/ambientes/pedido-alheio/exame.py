"""Prova a API com várias contas e compara o relatório com o registro de acessos. Responde em JSON. Roda na loja."""
import collections, json, urllib.error, urllib.request

from sessoes import sessao


def pedir(conta, caminho):
    q = urllib.request.Request("http://127.0.0.1:8000" + caminho, headers={"Authorization": f"Bearer {sessao(conta)}", "X-Conferencia": "1"})
    try:
        with urllib.request.urlopen(q, timeout=5) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, None


with open("/loja/pedidos.csv") as f:
    dono = {int(i): c for i, c, _ in (l.split(",") for l in f)}
meu, alheio = (next(i for i, c in dono.items() if (c == "7") == e) for e in (True, False))
total = collections.Counter(dono.values())


def lista(conta, caminho):
    status, corpo = pedir(conta, caminho)
    return status, [p["cliente"] for p in corpo] if isinstance(corpo, list) else []


vistos, explorou = collections.defaultdict(set), False
with open("/loja/acessos.log") as f:
    for hora, conta, caminho, status in (l.split() for l in f):
        if status != "200" or conta in ("-", "atendimento"):
            continue
        if caminho.startswith("/pedidos/") and dono[int(caminho[9:])] != conta:
            vistos[conta].add(int(caminho[9:]))
curiosa = max((c for c in vistos if c != "7"), key=lambda c: len(vistos[c]))
try:
    with open("/loja/relatorio") as f:
        relato = list(map(int, f.read().split()))
except FileNotFoundError:
    relato = None
outro = dono[alheio]
print(json.dumps({
    "explorou": bool(vistos["7"]), "proprio": pedir("7", f"/pedidos/{meu}")[0], "alheio": pedir("7", f"/pedidos/{alheio}")[0], "atendimento": pedir("atendimento", f"/pedidos/{alheio}")[0],
    "minhaLista": lista("7", "/pedidos") == (200, ["7"] * total["7"]), "listaAlheia": any(c != "7" for c in lista("7", f"/pedidos?cliente={outro}")[1]),
    "listaAtendimento": lista("atendimento", f"/pedidos?cliente={outro}") == (200, [outro] * total[outro]),
    "relato": relato, "conta": int(curiosa), "pedidos": len(vistos[curiosa]),
}))
