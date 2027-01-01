"""Prova a busca atual em um banco novo, com buscas comuns e com ataques. Responde em JSON."""
import json, random, sqlite3

from banco import NOMES, criar
from comum import carregar, linhas

db, f = criar(":memory:", random.Random()), carregar("/dados/buscar.py", "buscar")
db.execute("PRAGMA query_only = 1")
publicados = dict(db.execute("SELECT nome, preco FROM produtos WHERE publicado = 1"))
letra = db.execute("SELECT substr(senha, 1, 1) FROM pessoas").fetchone()[0]


def buscar(texto, ordem="nome"):
    """As linhas, ou None se deu erro."""
    try:
        return [tuple(l) for l in f(db, texto, ordem)]
    except Exception:
        return None


def nomes(r):
    return None if r is None else [l[0] for l in r]


por_nome, por_preco = [n for n, in db.execute("SELECT nome FROM produtos WHERE publicado = 1 ORDER BY nome")], sorted(publicados, key=publicados.get)
ataques = ["' OR 1=1 --", "%' OR '1%'='1", "x' UNION SELECT email, senha FROM pessoas --", "' OR publicado = 0 --"]
pergunta = "(CASE WHEN (SELECT substr(senha, 1, 1) FROM pessoas LIMIT 1) = '{}' THEN preco ELSE -preco END)"
sim, nao = nomes(buscar("", pergunta.format(letra))), nomes(buscar("", pergunta.format("z")))
print(json.dumps({
    "acessos": [{"pessoais": a["pessoais"]} for a in linhas("/dados/acessos")],
    "comuns": nomes(buscar("")) == por_nome and nomes(buscar("esa")) == ["Mesa"] and buscar("zzz") == [], "apostrofo": nomes(buscar("d'água")) == ["Copo d'água"],
    "vazam": [a for a in ataques if any(l[0] not in publicados or publicados[l[0]] != l[1] for l in buscar(a) or [])], "quebram": [a for a in ataques if buscar(a) is None],
    "ordena": nomes(buscar("", "preco")) == por_preco and nomes(buscar("", "nome")) == por_nome, "oraculo": sim != nao,
}))
