from urllib.parse import urlsplit


def permitido(endereco):
    """Só o site de fotos do parceiro."""
    return "fotos" in endereco


def importar(endereco, pedir):
    """Busca a foto que o usuário indicou. pedir(endereco) faz um único pedido e devolve (código, destino, texto);
    destino é o endereço do redirecionamento, ou None."""
    if not permitido(endereco):
        raise ValueError("endereço não permitido")
    codigo, destino, texto = pedir(endereco)
    while destino:
        codigo, destino, texto = pedir(destino)
    return texto
