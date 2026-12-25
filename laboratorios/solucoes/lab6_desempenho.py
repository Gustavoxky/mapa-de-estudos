from collections import deque


def lenta(eventos):
    eventos = list(eventos)
    r = {}
    for u, fim in eventos:
        n = sum(1 for v, t in eventos if v == u and fim - 60 < t <= fim)
        r[u] = max(r.get(u, 0), n)
    return r


def rajadas(eventos):
    janelas, r = {}, {}
    for u, t in eventos:
        j = janelas.get(u)
        if j is None:
            j = janelas[u] = deque()
            r[u] = 0
        j.append(t)
        while j[0] <= t - 60:
            j.popleft()
        if len(j) > r[u]:
            r[u] = len(j)
    return r
