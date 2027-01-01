"""Lab 13, referencia: decidir, anexar com versao esperada, e derivar todo o resto."""


class Conflito(Exception):
    pass


class Recusado(Exception):
    """O pedido fere uma regra. Nada e gravado."""


FORMATO = 1
A_CADA = 50


def modernizar(evento):
    """Converte na leitura. O que esta gravado nao muda."""
    if evento["tipo"] == "movimento":
        centavos = round(evento["reais"] * 100)      # int() cortaria: 0.29 * 100 = 28.999...
        return {"tipo": "depositado" if centavos >= 0 else "sacado", "centavos": abs(centavos)}
    return evento


def aplicar(e, versao, evento):
    """Funcao pura: estado + evento = estado. Nao valida: o fato ja aconteceu."""
    evento = modernizar(evento)
    tipo, centavos = evento["tipo"], evento.get("centavos", 0)
    if tipo == "aberta":
        e["situacao"] = "aberta"
    elif tipo == "encerrada":
        e["situacao"] = "encerrada"
    else:
        e["saldo"] += centavos if tipo == "depositado" else -centavos
    if evento.get("comando") is not None:
        e["comandos"][evento["comando"]] = versao
    e["versao"] = versao
    return e


def vazio():
    return {"formato": FORMATO, "versao": 0, "saldo": 0, "situacao": "inexistente", "comandos": {}}


def decidir(e, acao, centavos):
    if acao == "abrir":
        if e["situacao"] != "inexistente":
            raise Recusado("a conta ja existe")
        return "aberta", 0
    if e["situacao"] != "aberta":
        raise Recusado("a conta nao esta aberta")
    if acao == "encerrar":
        if e["saldo"]:
            raise Recusado("ainda ha saldo")
        return "encerrada", 0
    if type(centavos) is not int or centavos <= 0:
        raise Recusado("valor invalido")
    if acao == "depositar":
        return "depositado", centavos
    if acao != "sacar" or centavos > e["saldo"]:
        raise Recusado("saldo insuficiente ou acao desconhecida")
    return "sacado", centavos


class Contas:
    def __init__(self, log, cache, banco):
        self.log, self.cache, self.banco = log, cache, banco

    def _estado(self, conta):
        e = self.cache.ler(conta)
        if not isinstance(e, dict) or e.get("formato") != FORMATO:
            e = vazio()
        inicio = e["versao"]
        for versao, evento in self.log.ler(conta, inicio):
            aplicar(e, versao, evento)
        if e["versao"] - inicio >= A_CADA:
            self.cache.gravar(conta, e)              # so acelera; perde-lo nao muda nada
        return e

    def executar(self, comando, conta, acao, centavos=0):
        while True:
            e = self._estado(conta)
            if comando in e["comandos"]:
                return e["comandos"][comando]
            tipo, valor = decidir(e, acao, centavos)
            try:
                self.log.anexar(conta, e["versao"], [{"tipo": tipo, "comando": comando, "centavos": valor}])
                return e["versao"] + 1
            except Conflito:
                pass                                 # o mundo mudou: a decisao velha nao vale

    def saldo(self, conta):
        return self._estado(conta)["saldo"]

    def saldo_em(self, conta, versao):
        e = vazio()
        for v, evento in self.log.ler(conta):
            if v <= versao:
                aplicar(e, v, evento)
        return e["saldo"]

    def projetar(self, n=10):
        lida = self.banco.transacao(lambda p: p.get("posicao", 0))
        lote = self.log.ler_tudo(lida, n)

        def f(p):
            if p.get("posicao", 0) != lida:
                return                               # outro processo avancou ou reconstruiu
            contas = p.setdefault("contas", {})
            for posicao, conta, versao, evento in lote:
                evento = modernizar(evento)
                if evento["tipo"] == "encerrada":
                    contas.pop(conta, None)
                else:
                    sinal = -1 if evento["tipo"] == "sacado" else 1
                    contas[conta] = contas.get(conta, 0) + sinal * evento.get("centavos", 0)
                p["posicao"] = posicao
        if lote:
            self.banco.transacao(f)
        return bool(lote)

    def ranking(self, n=3):
        contas = self.banco.transacao(lambda p: dict(p.get("contas", {})))
        return sorted(contas.items(), key=lambda c: (-c[1], c[0]))[:n]

    def reconstruir(self):
        self.banco.transacao(lambda p: p.clear())
