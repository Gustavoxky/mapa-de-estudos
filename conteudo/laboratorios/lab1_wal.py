"""Lab 1: armazenamento chave-valor que sobrevive a quedas. Implemente KV.

disco.anexar(bytes)  escreve no fim, SEM garantia de durabilidade
disco.sincronizar()  torna duravel tudo que foi anexado
disco.ler()          devolve todos os bytes
disco.truncar(n)     mantem so os n primeiros bytes (duravel ao retornar)
Numa queda, o que nao foi sincronizado pode sumir, ficar pela metade ou corrompido.
"""


class KV:
    def __init__(self, disco):
        """Recupera o estado a partir do disco."""
        raise NotImplementedError

    def get(self, chave):
        """Valor (str) ou None."""
        raise NotImplementedError

    def aplicar(self, lote):
        """lote: dict chave -> valor; valor None apaga. Atomico, e duravel ao retornar."""
        raise NotImplementedError
