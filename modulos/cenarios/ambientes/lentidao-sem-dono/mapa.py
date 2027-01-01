"""As regiões e as faixas de distância de cada uma. Uma região, sorteada, foi dividida em muitas faixas pequenas."""
import os, random

from comum import gravar, ler

REGIOES = ["norte", "nordeste", "centro", "serra", "litoral", "sul", "capital", "interior"]


def preco(faixa):
    return 3 + faixa * 7 % 11


def mapa():
    if not os.path.exists("/dados/mapa"):
        r = random.Random()
        ruim = r.choice(REGIOES)
        gravar("/dados/mapa", {"ruim": ruim, "faixas": {n: [r.randint(1, 500) for _ in range(40 if n == ruim else r.randint(1, 3))] for n in REGIOES}})
    return ler("/dados/mapa")
