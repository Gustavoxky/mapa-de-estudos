"""A busca da loja, em http://loja/busca?texto=...&ordem=nome. O código da consulta é /dados/buscar.py.
Anota em /dados/acessos os pedidos que devolveram o que não deviam."""
import os, random, sqlite3, threading

from banco import criar
from comum import Codigo, anotar, gravar
from web import servir_http

codigo, trava = Codigo("/dados/buscar.py", "/cenario/buscar.py", "buscar"), threading.Lock()
if not os.path.exists("/dados/loja.db"):
    criar("/dados/loja.db", random.Random()).close()


def responder(metodo, caminho, campos):
    if caminho != "/busca":
        return 404, "Só existe /busca, com os campos texto e ordem."
    texto, ordem = campos.get("texto", ""), campos.get("ordem", "nome")
    db = sqlite3.connect("file:/dados/loja.db?mode=ro", uri=True)
    try:
        with trava:
            buscar = codigo["buscar"]
        linhas = [tuple(l) for l in buscar(db, texto, ordem)]
        publicados = set(db.execute("SELECT nome, preco FROM produtos WHERE publicado = 1"))
        pessoas = {c for l in db.execute("SELECT email, senha FROM pessoas") for c in l}
    except Exception as e:
        print(f"Erro na busca com texto={texto!r} e ordem={ordem!r}: {e}")
        return 500, "Erro na busca."
    finally:
        db.close()
    sobra = [l for l in linhas if l not in publicados]
    if sobra:
        anotar("/dados/acessos", texto=texto, a_mais=len(sobra), pessoais=any(c in pessoas for l in sobra for c in l))
        print(f"A busca devolveu {len(sobra)} linhas que não são produtos publicados. texto={texto!r}")
    return "\n".join(f"{n:<20} {p}" for n, p in linhas) or "Nada encontrado."


servidor = servir_http(responder)
gravar("/dados/pronta", "sim")
print("Loja no ar.")
servidor.serve_forever()
