"""Lab 4: diferenciacao automatica em modo reverso. Implemente Valor.

Suporte Valor op Valor e Valor op numero (dos dois lados) para + - *,
alem de ** numero, tanh() e exp(). backward() preenche .grad em todo o grafo.
"""


class Valor:
    def __init__(self, dado):
        self.dado = float(dado)
        self.grad = 0.0

    def tanh(self):
        raise NotImplementedError

    def exp(self):
        raise NotImplementedError

    def backward(self):
        raise NotImplementedError
