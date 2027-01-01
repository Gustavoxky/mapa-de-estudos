def calcular(faixas, tabela, rastro):
    """O frete de um pedido: a soma do preço de cada faixa de distância. rastro identifica o pedido em todos os serviços.

    tabela.consultar(faixa, rastro=None)          o preço de uma faixa; uma ida à máquina tabela
    tabela.consultar_varias(faixas, rastro=None)  uma lista com o preço de cada uma, na mesma ordem; uma ida só
    """
    total = 0
    for faixa in faixas:
        total += tabela.consultar(faixa)
    return total
