# O total agora é guardado em centavos, para acabar com os erros de arredondamento.
def gravar(total):
    return {"total_centavos": round(total * 100)}


def ler(pedido):
    return pedido["total_centavos"] / 100
