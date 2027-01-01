def buscar(db, texto, ordem):
    """Os produtos publicados que têm o texto no nome. ordem vem do endereço: nome ou preco."""
    sql = f"SELECT nome, preco FROM produtos WHERE publicado = 1 AND nome LIKE '%{texto}%' ORDER BY {ordem}"
    return db.execute(sql).fetchall()
