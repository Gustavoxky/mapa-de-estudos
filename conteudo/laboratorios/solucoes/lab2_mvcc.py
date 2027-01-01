class Conflito(Exception):
    pass


class Transacao:
    def __init__(self, banco):
        self.b, self.inicio = banco, banco.relogio
        self.escritas, self.lidas, self.prefixos = {}, set(), set()

    def get(self, chave):
        if chave in self.escritas:
            return self.escritas[chave]
        self.lidas.add(chave)
        return self.b.ler(chave, self.inicio)

    def prefixo(self, p):
        self.prefixos.add(p)      # guarda o predicado, nao so as chaves achadas
        r = {k: self.b.ler(k, self.inicio) for k in self.b.versoes if k.startswith(p)}
        r.update({k: v for k, v in self.escritas.items() if k.startswith(p)})
        return {k: v for k, v in r.items() if v is not None}

    def put(self, chave, valor):
        self.escritas[chave] = valor

    def commit(self):
        if not self.escritas:
            return                # so leitura: serializa no instante da fotografia
        for k, vs in self.b.versoes.items():
            if vs[-1][0] > self.inicio and (
                    k in self.lidas or any(k.startswith(p) for p in self.prefixos)):
                raise Conflito(k)
        self.b.relogio += 1
        for k, v in self.escritas.items():
            self.b.versoes.setdefault(k, []).append((self.b.relogio, v))


class Banco:
    def __init__(self, inicial=None):
        self.relogio = 0
        self.versoes = {k: [(0, v)] for k, v in (inicial or {}).items()}

    def ler(self, chave, instante):
        for t, v in reversed(self.versoes.get(chave, [])):
            if t <= instante:
                return v
        return None

    def begin(self):
        return Transacao(self)
