"""O banco da loja: produtos publicados, produtos ainda em segredo e as pessoas."""
import random, sqlite3

NOMES = ["Cadeira", "Mesa", "Luminária", "Estante", "Copo d'água", "Sofá", "Tapete", "Espelho"]


def criar(onde, sorte):
    db = sqlite3.connect(onde)
    db.executescript("CREATE TABLE produtos (nome TEXT, preco INT, publicado INT); CREATE TABLE pessoas (email TEXT, senha TEXT);")
    db.executemany("INSERT INTO produtos VALUES (?, ?, 1)", zip(NOMES, sorte.sample(range(40, 900), len(NOMES))))
    db.executemany("INSERT INTO produtos VALUES (?, ?, 0)", [(f"Lançamento {sorte.randrange(1000, 9999)}", sorte.randrange(1000, 3000)) for _ in range(3)])
    db.executemany("INSERT INTO pessoas VALUES (?, ?)", [(f"{n}@loja.example", "%08x" % sorte.getrandbits(32)) for n in ("gestora", "ana", "bruno")])
    db.commit()
    return db
