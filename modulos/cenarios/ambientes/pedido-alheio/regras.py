# conta é quem está logado: o número de um cliente, como texto, ou "atendimento", que ajuda qualquer cliente.
# pedido tem id, cliente (como texto) e valor.


def pode_ver(conta, pedido):
    return True


def cliente_da_lista(conta, pedido_na_url):
    """De quem é a lista de GET /pedidos. pedido_na_url é o valor de ?cliente=, ou None."""
    return pedido_na_url or conta
