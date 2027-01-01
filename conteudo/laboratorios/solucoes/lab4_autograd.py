import math


class Valor:
    def __init__(self, dado, pais=()):
        self.dado, self.grad = float(dado), 0.0
        self.pais = pais                  # pares (no, derivada local)

    @staticmethod
    def _v(x):
        return x if isinstance(x, Valor) else Valor(x)

    def __add__(self, o):
        o = self._v(o)
        return Valor(self.dado + o.dado, ((self, 1.0), (o, 1.0)))

    def __mul__(self, o):
        o = self._v(o)
        return Valor(self.dado * o.dado, ((self, o.dado), (o, self.dado)))

    def __pow__(self, n):
        return Valor(self.dado ** n, ((self, n * self.dado ** (n - 1)),))

    def __neg__(self):
        return self * -1

    def __sub__(self, o):
        return self + (-self._v(o))

    def __rsub__(self, o):
        return self._v(o) - self

    __radd__, __rmul__ = __add__, __mul__

    def tanh(self):
        t = math.tanh(self.dado)
        return Valor(t, ((self, 1 - t * t),))

    def exp(self):
        e = math.exp(self.dado)
        return Valor(e, ((self, e),))

    def backward(self):
        ordem, vistos, pilha = [], set(), [(self, False)]
        while pilha:                      # iterativo: grafos fundos estouram a recursao
            no, pronto = pilha.pop()
            if pronto:
                ordem.append(no)
            elif id(no) not in vistos:
                vistos.add(id(no))
                pilha.append((no, True))
                pilha.extend((p, False) for p, _ in no.pais)
        for no in ordem:
            no.grad = 0.0
        self.grad = 1.0
        for no in reversed(ordem):
            for p, d in no.pais:
                p.grad += d * no.grad
