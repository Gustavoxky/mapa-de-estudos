"""Lab 10, referencia: busca em documentos, com avaliacao. Os dados estao em dados_lab10.py.

Um documento: {"id", "titulo", "texto", "grupos", "vigente"}. O texto tem secoes "## Nome".
Um trecho:    {"doc": id, "secao": nome, "texto": o que o modelo de linguagem leria}.
"""


import math
import re
from collections import Counter

from dados_lab10 import limpar

VAZIAS = set("a o e de da do das dos para por com em no na os as um uma que qual quais meu minha "
             "minhas posso quanto quantos eu se ao ate sao ser".split())


def dividir(documento):
    trechos = []
    for parte in re.split(r"^## ", documento["texto"], flags=re.M):
        if parte.strip():
            secao, _, corpo = parte.partition("\n")
            trechos.append({"doc": documento["id"], "secao": secao.strip(),
                            "texto": f"{documento['titulo']} > {secao.strip()}\n{corpo.strip()}"})
    return trechos


def _palavras(texto):
    return [p for p in re.findall(r"[\w-]+", limpar(texto)) if p not in VAZIAS]


class Buscador:
    def __init__(self, documentos, vetorizar):
        self.vetorizar, self.itens = vetorizar, []
        for d in documentos:
            if d["vigente"]:
                for t in dividir(d):
                    self.itens.append((t, set(d["grupos"]), Counter(_palavras(t["texto"])), vetorizar(t["texto"])))
        self.media = sum(sum(c.values()) for _, _, c, _ in self.itens) / max(1, len(self.itens))
        self.em_quantos = Counter(p for _, _, c, _ in self.itens for p in c)

    def _bm25(self, palavras, c, k=1.5, b=0.75):
        tamanho, total = sum(c.values()), 0.0
        for p in set(palavras):
            n, f = self.em_quantos[p], c[p]
            total += (math.log(1 + (len(self.itens) - n + 0.5) / (n + 0.5)) * f * (k + 1)
                      / (f + k * (1 - b + b * tamanho / self.media)))
        return total

    def buscar(self, pergunta, grupos, k=3):
        permitidos = [i for i in self.itens if i[1] & set(grupos)]      # antes de qualquer nota
        palavras, v = _palavras(pergunta), self.vetorizar(pergunta)
        por_palavra = [(self._bm25(palavras, c), n) for n, (_, _, c, _) in enumerate(permitidos)]
        por_vetor = [(sum(x * y for x, y in zip(v, w)), n) for n, (_, _, _, w) in enumerate(permitidos)]
        fusao = Counter()
        for lista in (por_palavra, por_vetor):
            uteis = sorted((x for x in lista if x[0] > 0), key=lambda x: (-x[0], x[1]))
            for posicao, (_, n) in enumerate(uteis, 1):
                fusao[n] += 1 / (60 + posicao)
        return [permitidos[n][0] for n, _ in sorted(fusao.items(), key=lambda x: (-x[1], x[0]))[:k]]


def revocacao(resultados, certos, k):
    return sum(c in r[:k] for r, c in zip(resultados, certos)) / len(certos)


def posicao_reciproca(resultados, certos):
    return sum(1 / (r.index(c) + 1) if c in r else 0 for r, c in zip(resultados, certos)) / len(certos)


def teste_pareado(a, b):
    so_a = sum(x and not y for x, y in zip(a, b))
    so_b = sum(y and not x for x, y in zip(a, b))
    n = so_a + so_b
    cauda = sum(math.comb(n, i) for i in range(min(so_a, so_b) + 1)) / 2 ** n
    return min(1.0, 2 * cauda)


def validar_juiz(juiz, pessoa):
    boas = [j for j, p in zip(juiz, pessoa) if p]
    ruins = [not j for j, p in zip(juiz, pessoa) if not p]
    return tuple(sum(x) / len(x) if x else None for x in (boas, ruins))
