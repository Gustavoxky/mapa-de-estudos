"""Lab 6: desempenho. Implemente rajadas() com o mesmo resultado de lenta().

eventos: iteravel de (usuario, instante) em ordem crescente de instante.
Resultado: dict usuario -> maior numero de eventos dele em qualquer janela
de 60 segundos, ou seja, instantes t com fim - 60 < t <= fim.
Requisitos: muito mais rapido, e sem guardar todos os eventos na memoria.
"""


def lenta(eventos):
    eventos = list(eventos)
    r = {}
    for u, fim in eventos:
        n = sum(1 for v, t in eventos if v == u and fim - 60 < t <= fim)
        r[u] = max(r.get(u, 0), n)
    return r


def rajadas(eventos):
    raise NotImplementedError
