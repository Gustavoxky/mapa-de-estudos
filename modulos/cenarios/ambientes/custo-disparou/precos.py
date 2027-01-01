"""Preços hipotéticos, em dólares por milhão de tokens, e a conta do provedor (simulado).
O provedor guarda o começo das conversas: se uma chamada começa igual a outra recente, essa parte custa um décimo."""
import hashlib

ENTRADA, GUARDADA, SAIDA = 3.0, 0.3, 15.0


def custo(entrada, guardada, saida):
    """entrada inclui a parte guardada."""
    return ((entrada - guardada) * ENTRADA + guardada * GUARDADA + saida * SAIDA) / 1e6


class Provedor:
    """Um token é uma palavra, para simplificar."""

    def __init__(self):
        self.vistos = {}

    def contar(self, partes):
        """Os tokens de entrada e quantos deles vieram de um começo já visto."""
        h, total, guardados = hashlib.sha256(), 0, 0
        for p in partes:
            h.update(p.encode() + b"\0")
            total += len(p.split())
            if h.digest() in self.vistos:
                guardados = total
            self.vistos[h.digest()] = True
        while len(self.vistos) > 5000:
            self.vistos.pop(next(iter(self.vistos)))
        return total, guardados
