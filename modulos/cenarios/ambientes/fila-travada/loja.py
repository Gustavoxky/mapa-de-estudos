"""Lê as 4 partições em ordem e aplica cada mensagem com /loja/tratar.py, que é relido quando muda.
Uma mensagem que falha é tentada 3 vezes. Depois, vale o ajuste ao_falhar: insistir, pular ou separar.
Separar guarda a mensagem em /loja/separadas e segue adiante."""
import json, os, shutil, time

import ajustes
from fila import PARTICOES, linhas, mensagens, posicao

CODIGO = "/loja/tratar.py"
if not os.path.exists(CODIGO):
    shutil.copy("/cenario/tratar.py", CODIGO)
try:
    with open("/loja/precos.json") as f:
        precos = {int(p): tuple(v) for p, v in json.load(f).items()}
except FileNotFoundError:
    precos = {}
tratar, lido, tentativas = None, None, {}


def anotar(arquivo, **dados):
    with open(arquivo, "a") as f:
        f.write(json.dumps({"hora": int(time.time()), **dados}) + "\n")


def gravar(arquivo, texto):
    with open(arquivo + ".novo", "w") as f:
        f.write(texto)
    os.replace(arquivo + ".novo", arquivo)


def aplicar(m):
    antes = precos.get(m["produto"], (0, 0))[1]
    tratar(m, precos)
    if precos.get(m["produto"], (0, 0))[1] < antes:
        anotar("/loja/regressoes", produto=m["produto"])
        print(f"O produto {m['produto']} voltou da versão {antes} para a {m['versao']}.")
    if isinstance(m["preco"], str):
        anotar("/loja/novas", produto=m["produto"])


def pegar(arquivo):
    """Um pedido deixado por um dos comandos do terminal."""
    try:
        with open(arquivo) as f:
            texto = f.read()
        os.remove(arquivo)
        return texto
    except FileNotFoundError:
        return None


print("Loja no ar.")
while True:
    mudou = os.stat(CODIGO).st_mtime_ns
    if mudou != lido:
        try:
            espaco = {}
            with open(CODIGO) as f:
                exec(compile(f.read(), CODIGO, "exec"), espaco)
            tratar = espaco["tratar"]
            print("Li /loja/tratar.py.")
        except Exception as e:
            print(f"O código novo não carrega, continuo com o anterior: {e!r}")
        lido = mudou
    if volta := pegar("/loja/voltar"):
        particao, para = map(int, volta.split())
        gravar(f"/loja/posicao.{particao}", str(para))
        gravar("/loja/descartadas", "".join(json.dumps(d) + "\n" for d in linhas("/loja/descartadas") if d["particao"] != particao or d["posicao"] < para))
        print(f"Partição {particao}: de volta à posição {para}.")
    if pegar("/loja/reprocessar") is not None:
        falhas, todas, hora = 0, linhas("/loja/separadas"), int(time.time())
        for s in todas:
            try:
                aplicar(s["mensagem"])
            except Exception:
                falhas += 1
        gravar("/loja/reprocesso", json.dumps({"hora": hora, "total": len(todas), "falhas": falhas}))
        print(f"Reprocessei {len(todas)} mensagens separadas; {falhas} falharam de novo.")
    ao_falhar = ajustes.ler()["ao_falhar"]
    for particao in range(PARTICOES):
        inicio = pos = posicao(particao)
        for m in mensagens(particao)[pos:]:
            try:
                aplicar(m)
            except Exception as e:
                vezes = tentativas[particao, pos] = tentativas.get((particao, pos), 0) + 1
                if vezes == 1 or vezes % 20 == 0:
                    print(f"Partição {particao}, posição {pos}, tentativa {vezes}: {e!r}")
                if vezes < 3 or ao_falhar == "insistir":
                    break
                anotar("/loja/separadas" if ao_falhar == "separar" else "/loja/descartadas", particao=particao, posicao=pos, mensagem=m)
                print(f"Partição {particao}, posição {pos}: {'separada' if ao_falhar == 'separar' else 'descartada'}.")
                tentativas.pop((particao, pos))
            pos += 1
        if pos != inicio:
            gravar(f"/loja/posicao.{particao}", str(pos))
    gravar("/loja/precos.json", json.dumps(precos))
    time.sleep(0.5)
