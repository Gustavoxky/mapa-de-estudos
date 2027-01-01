"""Lab 9, referencia: um transformer que aprende, do zero. Use o motor de matriz.py.

Arquitetura (as formas importam; T = tokens, D = dimensao, V = vocabulario):
  x = vetor do token + vetor da posicao                                  T x D
  em cada camada:  x = x + atencao(normalizar(x))
                   x = x + rede(normalizar(x))     rede: D -> 4D, relu, 4D -> D
  notas = normalizar(x) @ saida                                          T x V
Cada cabeca trabalha em D // cabecas dimensoes; junte as cabecas e misture com uma matriz D x D.
Pesos iniciais: rng.gauss(0, 0.08) funciona bem aqui.
"""
import math

from matriz import M, entropia, juntar


def atencao_cabeca(q, k, v):
    T, d = q.forma
    notas = (q @ k.t()).vezes(1 / math.sqrt(d))
    mascara = M([[0.0 if j <= i else -1e9 for j in range(T)] for i in range(T)])
    return (notas + mascara).softmax() @ v


class Modelo:
    def __init__(self, vocab, dim, cabecas, camadas, maximo, rng):
        def nova(a, b):
            return M([[rng.gauss(0, 0.08) for _ in range(b)] for _ in range(a)])
        assert dim % cabecas == 0
        d = dim // cabecas
        self.tokens, self.posicoes, self.saida = nova(vocab, dim), nova(maximo, dim), nova(dim, vocab)
        self.camadas = [{"cabecas": [[nova(dim, d) for _ in "qkv"] for _ in range(cabecas)],
                         "mistura": nova(dim, dim), "sobe": nova(dim, 4 * dim), "desce": nova(4 * dim, dim)}
                        for _ in range(camadas)]

    def parametros(self):
        ps = [self.tokens, self.posicoes, self.saida]
        for c in self.camadas:
            ps += [m for cab in c["cabecas"] for m in cab] + [c["mistura"], c["sobe"], c["desce"]]
        return ps

    def _rede(self, c, x):
        return x + (x.normalizar() @ c["sobe"]).relu() @ c["desce"]

    def __call__(self, tokens):
        x = self.tokens.linhas(tokens) + self.posicoes.linhas(range(len(tokens)))
        for c in self.camadas:
            n = x.normalizar()
            x = x + juntar([atencao_cabeca(n @ q, n @ k, n @ v) for q, k, v in c["cabecas"]]) @ c["mistura"]
            x = self._rede(c, x)
        return x.normalizar() @ self.saida

    def passo(self, token, cache):
        pos, antigos = cache or (0, [[([], []) for _ in c["cabecas"]] for c in self.camadas])
        x, novos = self.tokens.linhas([token]) + self.posicoes.linhas([pos]), []
        for c, da_camada in zip(self.camadas, antigos):
            n, saidas, guardar = x.normalizar(), [], []
            for (q, k, v), (ks, vs) in zip(c["cabecas"], da_camada):
                ks, vs = ks + (n @ k).d, vs + (n @ v).d       # so o token novo e calculado
                notas = ((n @ q) @ M(ks).t()).vezes(1 / math.sqrt(q.forma[1]))
                saidas.append(notas.softmax() @ M(vs)); guardar.append((ks, vs))
            novos.append(guardar)
            x = self._rede(c, x + juntar(saidas) @ c["mistura"])
        return (x.normalizar() @ self.saida).d[0], (pos + 1, novos)


def treinar(modelo, exemplo, passos, lote=8, taxa=0.01):
    ps, b1, b2, historico = modelo.parametros(), 0.9, 0.99, []
    m1, m2 = ([[[0.0] * p.forma[1] for _ in p.d] for p in ps] for _ in range(2))
    for passo in range(1, passos + 1):
        for p in ps:
            p.g = [[0.0] * p.forma[1] for _ in p.d]
        total = 0
        for _ in range(lote):
            tokens, alvos = exemplo()
            perda = entropia(modelo(tokens), alvos).vezes(1 / lote)
            perda.voltar(); total += perda.d[0][0]
        historico.append(total)
        k = taxa * math.sqrt(1 - b2 ** passo) / (1 - b1 ** passo)
        for p, a, b in zip(ps, m1, m2):
            for x, g, la, lb in zip(p.d, p.g, a, b):
                for j, gj in enumerate(g):
                    la[j] = b1 * la[j] + (1 - b1) * gj
                    lb[j] = b2 * lb[j] + (1 - b2) * gj * gj
                    x[j] -= k * la[j] / (math.sqrt(lb[j]) + 1e-8)
    return historico


def gerar(modelo, inicio, n):
    saida, cache = list(inicio), None
    for t in inicio:
        notas, cache = modelo.passo(t, cache)
    for i in range(n):
        saida.append(max(range(len(notas)), key=notas.__getitem__))
        if i < n - 1:
            notas, cache = modelo.passo(saida[-1], cache)
    return saida
