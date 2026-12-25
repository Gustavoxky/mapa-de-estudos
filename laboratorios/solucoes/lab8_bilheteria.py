"""Lab 8, referencia: vender assentos sem vender duas vezes nem cobrar errado.

banco.transacao(f): executa f(estado), em que estado e um dict; grava tudo ou nada
    e devolve o retorno de f. f pode ser executada MAIS DE UMA VEZ. O processo pode
    cair antes ou depois da gravacao. E a unica coisa que sobrevive a uma queda.
provedor.cobrar(chave, valor)  -> "aprovado" | "recusado"
provedor.consultar(chave)      -> "aprovado" | "recusado" | None (nada chegou ATE AGORA)
provedor.estornar(chave)       -> None
    Os tres podem levantar TempoEsgotado: o pedido pode ter sido executado, ter se
    perdido ou ainda chegar MAIS TARDE. Repetir a mesma chave nao duplica o efeito.
    Nunca chame o provedor dentro de uma transacao.
relogio() -> segundos. Uma reserva nao paga vale por VALIDADE segundos.
"""
VALIDADE = 600
PRECO = 100     # por assento


class TempoEsgotado(Exception):
    pass


class Bilheteria:
    """Varios objetos podem usar o mesmo banco ao mesmo tempo."""

    def __init__(self, banco, provedor, relogio):
        self.banco, self.provedor, self.relogio = banco, provedor, relogio

    def _ocupado(self, estado, assento, menos=None):
        for nome, p in estado.items():
            if nome != menos and assento in p["assentos"]:
                if p["fase"] in ("pagando", "confirmado"):
                    return True      # quem comecou a pagar nao perde o lugar
                if p["fase"] == "reservado" and self.relogio() < p["ate"]:
                    return True
        return False

    def reservar(self, pedido, assentos):
        def f(estado):
            if pedido in estado:
                p = estado[pedido]
                return (p["assentos"] == sorted(assentos) and
                        self._nome(p) in ("reservado", "pendente", "confirmado"))
            if not assentos or any(self._ocupado(estado, a) for a in assentos):
                return False
            estado[pedido] = {"assentos": sorted(assentos), "fase": "reservado",
                              "ate": self.relogio() + VALIDADE}
            return True
        return self.banco.transacao(f)

    def pagar(self, pedido):
        def iniciar(estado):         # a intencao e gravada ANTES da cobranca
            p = estado.get(pedido)
            if p and p["fase"] == "reservado" and self.relogio() < p["ate"]:
                p["fase"] = "pagando"
        self.banco.transacao(iniciar)
        self._resolver(pedido)
        return self.situacao(pedido)

    def cancelar(self, pedido):
        def iniciar(estado):
            p = estado.get(pedido)
            if p and p["fase"] == "confirmado":
                p["fase"] = "estornando"
        self.banco.transacao(iniciar)
        self._resolver(pedido)
        return self.situacao(pedido)

    def _resolver(self, pedido):
        """Leva adiante um pedido parado no meio. Pode ser repetida a vontade."""
        p = self.banco.transacao(lambda estado: estado.get(pedido))
        if not p or p["fase"] not in ("pagando", "estornando"):
            return
        try:
            if p["fase"] == "pagando":
                # Repete com a MESMA chave. Consultar e receber None nao provaria nada:
                # a cobranca ainda pode chegar.
                r = self.provedor.cobrar(pedido, PRECO * len(p["assentos"]))
                nova = "confirmado" if r == "aprovado" else "recusado"
            else:
                self.provedor.estornar(pedido)
                nova = "cancelado"
        except TempoEsgotado:
            return

        def concluir(estado):
            if estado[pedido]["fase"] == p["fase"]:    # outro processo pode ter concluido
                estado[pedido]["fase"] = nova
        self.banco.transacao(concluir)

    def recuperar(self):
        for pedido in self.banco.transacao(lambda estado: list(estado)):
            self._resolver(pedido)

    def _nome(self, p):
        if p["fase"] == "reservado" and self.relogio() >= p["ate"]:
            return "expirado"
        return {"pagando": "pendente", "estornando": "pendente"}.get(p["fase"], p["fase"])

    def situacao(self, pedido):
        p = self.banco.transacao(lambda estado: estado.get(pedido))
        return self._nome(p) if p else "inexistente"
