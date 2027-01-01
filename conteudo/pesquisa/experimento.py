"""Primeiro experimento: mais informacao leva a decisoes melhores?

N servidores recebem tarefas. Tres politicas escolhem o servidor:
  acaso   sorteia um
  duas    sorteia dois e usa o que parece mais livre
  todas   olha todos e usa o que parece mais livre
O tamanho das filas so e atualizado a cada T unidades de tempo (1 = servico medio).

ANTES de rodar, escreva em previsao.md: quem vence com T=0? E com T=20? Por que?
Uso: python3 experimento.py
"""
import random
import statistics as st
from collections import deque
from multiprocessing import Pool

N, CARGA, TAREFAS, AQUECIMENTO, SEMENTES = 50, 0.9, 240_000, 60_000, 16
POLITICAS, ATRASOS = ("acaso", "duas", "todas"), (0, 1, 5, 20)


def simular(args):
    politica, T, semente = args
    rng = random.Random(semente)          # mesmas sementes para todas as politicas
    filas = [deque() for _ in range(N)]   # instantes de saida das tarefas em cada servidor
    t, proxima, visto, menores, tempos = 0.0, 0.0, [0] * N, list(range(N)), []
    for i in range(TAREFAS):
        t += rng.expovariate(CARGA * N)
        if t >= proxima:
            instante = t if T == 0 else (t // T) * T
            for q in filas:
                while q and q[0] <= instante:
                    q.popleft()
            visto = [len(q) for q in filas]
            m = min(visto)
            menores = [s for s, v in enumerate(visto) if v == m]
            proxima = t if T == 0 else instante + T
        if politica == "acaso":
            s = rng.randrange(N)
        elif politica == "duas":
            a, b = rng.sample(range(N), 2)
            s = a if visto[a] <= visto[b] else b
        else:
            s = rng.choice(menores)
        q = filas[s]
        fim = max(t, q[-1] if q else t) + rng.expovariate(1)
        q.append(fim)
        if i >= AQUECIMENTO:
            tempos.append(fim - t)
    return st.mean(tempos)


def intervalo(xs, rng, n=4000):
    """Intervalo de 95% da media por bootstrap. A unidade e a semente, nao a tarefa."""
    ms = sorted(st.mean(rng.choices(xs, k=len(xs))) for _ in range(n))
    return ms[int(n * .025)], ms[int(n * .975)]


if __name__ == "__main__":
    casos = [(p, T, s) for T in ATRASOS for p in POLITICAS for s in range(SEMENTES)]
    with Pool() as pool:
        r = dict(zip(casos, pool.map(simular, casos, chunksize=4)))
    rng = random.Random(0)
    print("tempo medio na fila + servico [intervalo de 95%]")
    for T in ATRASOS:
        print(f"T={T:<3}", end="")
        for p in POLITICAS:
            xs = [r[p, T, s] for s in range(SEMENTES)]
            a, b = intervalo(xs, rng)
            print(f"  {p}: {st.mean(xs):6.2f} [{a:5.2f}, {b:5.2f}]", end="")
        print()
