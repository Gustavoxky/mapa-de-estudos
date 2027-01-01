def tratar(m, precos):
    """Aplica uma mudança. m tem produto, preco e versao; precos guarda (preco, versao) de cada produto."""
    precos[m["produto"]] = (float(m["preco"]), m["versao"])
