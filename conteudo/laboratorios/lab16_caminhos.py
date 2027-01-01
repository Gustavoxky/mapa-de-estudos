"""Lab 16: caminhos de identidade. Os fatos e suas regras estao descritos em dados_lab16.py.

Nada aqui acessa a rede: voce analisa um inventario, como faria a equipe de defesa.
"""


def controla(fatos, inicio):
    """Conjunto de tudo que alguem que controla `inicio` passa a controlar, inclusive o proprio."""
    raise NotImplementedError


def explicar(fatos, inicio, alvo):
    """Lista de fatos que, sozinhos, levam de inicio a alvo, sem NENHUM dispensavel.
    None se nao houver caminho. Lista vazia se inicio == alvo."""
    raise NotImplementedError


def menor_correcao(fatos, inicios, alvo, intocaveis=()):
    """O menor conjunto de fatos a remover para que nenhum dos inicios chegue ao alvo.
    Nao remove intocaveis. None se for impossivel. Conjunto vazio se ja nao chega."""
    raise NotImplementedError
