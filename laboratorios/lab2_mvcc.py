"""Lab 2: transacoes serializaveis com varias versoes. Implemente Banco e Transacao.

Leitores nunca bloqueiam. Cada transacao le uma fotografia do momento do begin()
e enxerga as proprias escritas. commit() levanta Conflito quando confirmar
quebraria a serializabilidade.
"""


class Conflito(Exception):
    pass


class Transacao:
    def get(self, chave):
        raise NotImplementedError

    def prefixo(self, p):
        """dict com todas as chaves que comecam com p."""
        raise NotImplementedError

    def put(self, chave, valor):
        raise NotImplementedError

    def commit(self):
        raise NotImplementedError


class Banco:
    def __init__(self, inicial=None):
        raise NotImplementedError

    def begin(self):
        raise NotImplementedError
