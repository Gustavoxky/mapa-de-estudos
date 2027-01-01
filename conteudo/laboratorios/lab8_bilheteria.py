"""Lab 8: vender assentos sem vender duas vezes nem cobrar errado.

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

    def reservar(self, pedido, assentos):
        """Reserva todos os assentos ou nenhum. True se este pedido tem a reserva.
        Repetir o mesmo pedido, com os mesmos assentos, nao muda nada."""
        raise NotImplementedError

    def pagar(self, pedido):
        """Devolve a situacao apos a tentativa. Se nao souber o resultado: "pendente"."""
        raise NotImplementedError

    def cancelar(self, pedido):
        """Pedido confirmado: libera os assentos e estorna. Devolve a situacao."""
        raise NotImplementedError

    def recuperar(self):
        """Roda de tempos em tempos e apos quedas. Resolve o que ficou pendente."""
        raise NotImplementedError

    def situacao(self, pedido):
        """"inexistente" | "reservado" | "expirado" | "pendente" | "confirmado" |
        "recusado" | "cancelado". Com estorno ainda em andamento, use "pendente"."""
        raise NotImplementedError
