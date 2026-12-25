"""Lab 9: um transformer que aprende, do zero. Use o motor de matriz.py.

Arquitetura (as formas importam; T = tokens, D = dimensao, V = vocabulario):
  x = vetor do token + vetor da posicao                                  T x D
  em cada camada:  x = x + atencao(normalizar(x))
                   x = x + rede(normalizar(x))     rede: D -> 4D, relu, 4D -> D
  notas = normalizar(x) @ saida                                          T x V
Cada cabeca trabalha em D // cabecas dimensoes; junte as cabecas e misture com uma matriz D x D.
Pesos iniciais: rng.gauss(0, 0.08) funciona bem aqui.
"""
from matriz import M, entropia, juntar


def atencao_cabeca(q, k, v):
    """q, k, v: matrizes T x d. Cada posicao so pode olhar para si e para tras."""
    raise NotImplementedError


class Modelo:
    def __init__(self, vocab, dim, cabecas, camadas, maximo, rng):
        raise NotImplementedError

    def parametros(self):
        """Lista com TODAS as matrizes treinaveis."""
        raise NotImplementedError

    def __call__(self, tokens):
        """Lista de inteiros -> matriz T x V. A linha i preve o token i + 1."""
        raise NotImplementedError

    def passo(self, token, cache):
        """Geracao com cache. Recebe UM token e o cache dos anteriores (None no inicio).
        Devolve (lista com V notas, novo cache), iguais as da chamada completa,
        sem recalcular chaves e valores antigos."""
        raise NotImplementedError


def treinar(modelo, exemplo, passos, lote=8, taxa=0.01):
    """exemplo() devolve (tokens, alvos). Use Adam. Devolve a lista de perdas medias."""
    raise NotImplementedError


def gerar(modelo, inicio, n):
    """Acrescenta n tokens, sempre o mais provavel, usando passo()."""
    raise NotImplementedError
