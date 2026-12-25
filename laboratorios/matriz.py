"""Motor de gradientes para matrizes, pronto. Usado no laboratorio 9. Leia antes de comecar.

m = M([[1.0, 2.0]])      m.d: valores; m.g: gradientes, apos perda.voltar()
a @ b                    produto de matrizes
a + b                    mesma forma
a.vezes(x)               multiplica por um numero
a.t()                    transposta
a.relu()                 zera os negativos
a.softmax()              em cada linha
a.normalizar()           cada linha com media quadratica 1
a.linhas([2, 0, 2])      escolhe linhas (a tabela de vetores dos tokens)
juntar([a, b])           cola lado a lado
entropia(notas, alvos)   perda media; alvo None e ignorado. Devolve matriz 1 x 1
"""
import math


class M:
    contas = 0      # multiplicacoes feitas em produtos de matrizes

    def __init__(self, d, pais=(), volta=None):
        self.d, self.pais, self.volta = d, pais, volta
        self.g = [[0.0] * len(d[0]) for _ in d]

    @property
    def forma(self):
        return len(self.d), len(self.d[0])

    def __matmul__(self, o):
        assert self.forma[1] == o.forma[0], f"formas {self.forma} e {o.forma}"
        M.contas += self.forma[0] * self.forma[1] * o.forma[1]
        cols = list(zip(*o.d))
        r = M([[sum(map(float.__mul__, l, c)) for c in cols] for l in self.d], (self, o))

        def volta():
            for gl, gr in zip(self.g, r.g):
                for j, lo in enumerate(o.d):
                    gl[j] += sum(map(float.__mul__, gr, lo))
            gcols = list(zip(*r.g))
            for ca, lg in zip(zip(*self.d), o.g):
                for j, gc in enumerate(gcols):
                    lg[j] += sum(map(float.__mul__, ca, gc))
        r.volta = volta
        return r

    def __add__(self, o):
        assert self.forma == o.forma, f"formas {self.forma} e {o.forma}"
        r = M([[a + b for a, b in zip(x, y)] for x, y in zip(self.d, o.d)], (self, o))

        def volta():
            for p in (self, o):
                for gp, gr in zip(p.g, r.g):
                    for j, v in enumerate(gr):
                        gp[j] += v
        r.volta = volta
        return r

    def _cada(self, f, df):
        r = M([[f(a) for a in x] for x in self.d], (self,))

        def volta():
            for x, gp, gr in zip(self.d, self.g, r.g):
                for j, v in enumerate(gr):
                    gp[j] += v * df(x[j])
        r.volta = volta
        return r

    def vezes(self, k):
        return self._cada(lambda a: a * k, lambda a: k)

    def relu(self):
        return self._cada(lambda a: a if a > 0 else 0.0, lambda a: 1.0 if a > 0 else 0.0)

    def t(self):
        r = M([list(c) for c in zip(*self.d)], (self,))

        def volta():
            for i, gr in enumerate(r.g):
                for j, v in enumerate(gr):
                    self.g[j][i] += v
        r.volta = volta
        return r

    def softmax(self):
        r = M([_softmax(x) for x in self.d], (self,))

        def volta():
            for p, gp, gr in zip(r.d, self.g, r.g):
                s = sum(map(float.__mul__, p, gr))
                for j, v in enumerate(gr):
                    gp[j] += p[j] * (v - s)
        r.volta = volta
        return r

    def normalizar(self):
        n = self.forma[1]
        k = [1 / math.sqrt(sum(a * a for a in x) / n + 1e-6) for x in self.d]
        r = M([[a * q for a in x] for x, q in zip(self.d, k)], (self,))

        def volta():
            for x, q, gp, gr in zip(self.d, k, self.g, r.g):
                s = sum(map(float.__mul__, x, gr)) * q ** 3 / n
                for j, v in enumerate(gr):
                    gp[j] += v * q - x[j] * s
        r.volta = volta
        return r

    def linhas(self, quais):
        r = M([list(self.d[i]) for i in quais], (self,))

        def volta():
            for i, gr in zip(quais, r.g):
                gp = self.g[i]
                for j, v in enumerate(gr):
                    gp[j] += v
        r.volta = volta
        return r

    def voltar(self):
        """Calcula os gradientes de tudo que levou a esta matriz 1 x 1. Eles se SOMAM em .g."""
        ordem, vistos, pilha = [], set(), [(self, False)]
        while pilha:
            m, pronto = pilha.pop()
            if pronto:
                ordem.append(m)
            elif id(m) not in vistos:
                vistos.add(id(m)); pilha.append((m, True))
                pilha.extend((p, False) for p in m.pais)
        self.g = [[1.0]]
        for m in reversed(ordem):
            if m.volta:
                m.volta()


def _softmax(x):
    m = max(x); e = [math.exp(a - m) for a in x]; s = sum(e)
    return [a / s for a in e]


def juntar(ms):
    r = M([[a for m in ms for a in m.d[i]] for i in range(ms[0].forma[0])], tuple(ms))

    def volta():
        ini = 0
        for m in ms:
            n = m.forma[1]
            for gp, gr in zip(m.g, r.g):
                for j in range(n):
                    gp[j] += gr[ini + j]
            ini += n
    r.volta = volta
    return r


def entropia(notas, alvos):
    ps = [_softmax(x) for x in notas.d]
    uteis = [i for i, a in enumerate(alvos) if a is not None]
    r = M([[-sum(math.log(ps[i][alvos[i]] + 1e-12) for i in uteis) / len(uteis)]], (notas,))

    def volta():
        k = r.g[0][0] / len(uteis)
        for i in uteis:
            for j, p in enumerate(ps[i]):
                notas.g[i][j] += k * (p - (j == alvos[i]))
    r.volta = volta
    return r
