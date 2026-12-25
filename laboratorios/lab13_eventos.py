"""Lab 13: contas cuja unica fonte da verdade e a lista de eventos.

log.ler(conta, depois=0)      [(versao, evento)] da conta, com versao > depois. Versoes: 1, 2, 3...
log.anexar(conta, versao_esperada, eventos)   grava todos ou nenhum. Levanta Conflito se a conta
    nao estiver em versao_esperada. O processo pode cair (excecao) ANTES ou DEPOIS de gravar.
log.ler_tudo(depois, n)       ate n itens (posicao, conta, versao, evento), com posicao > depois

cache.ler(conta) / cache.gravar(conta, valor)   guarda instantaneos. Pode perder tudo a qualquer
    momento e pode conter valores gravados por versoes antigas do programa, em outro formato.
banco.transacao(f)            executa f(estado) sobre um dict, tudo ou nada; para a projecao.

Eventos que voce grava: {"tipo", "comando", "centavos"}, com tipo "aberta", "depositado",
    "sacado" ou "encerrada". "comando" e o id de quem pediu.
Eventos antigos, que continuam no log e nunca podem ser alterados:
    {"tipo": "movimento", "reais": -10.29}   positivo e deposito, negativo e saque; sem comando
"""


class Conflito(Exception):
    pass


class Recusado(Exception):
    """O pedido fere uma regra. Nada e gravado."""


class Contas:
    def __init__(self, log, cache, banco):
        self.log, self.cache, self.banco = log, cache, banco

    def executar(self, comando, conta, acao, centavos=0):
        """acao: "abrir", "depositar", "sacar" ou "encerrar". Devolve a versao do evento gravado.
        O mesmo comando repetido devolve a mesma versao, sem novo efeito.
        Regras: so se abre uma vez; so se movimenta conta aberta; centavos e inteiro > 0 em
        depositos e saques; o saldo nunca fica negativo; so se encerra com saldo zero.
        Um Conflito nao chega a quem chamou: leia de novo e decida de novo."""
        raise NotImplementedError

    def saldo(self, conta):
        """Saldo atual em centavos. Com muitos eventos, nao pode reler todos a cada chamada."""
        raise NotImplementedError

    def saldo_em(self, conta, versao):
        """Saldo logo apos aquela versao."""
        raise NotImplementedError

    def projetar(self, n=10):
        """Le ate n eventos novos e atualiza o ranking. Devolve True se havia algo a ler.
        Varios processos podem projetar, e reconstruir, ao mesmo tempo."""
        raise NotImplementedError

    def ranking(self, n=3):
        """[(conta, saldo)] das n maiores contas nao encerradas, pela projecao. Empate: por nome."""
        raise NotImplementedError

    def reconstruir(self):
        """Joga a projecao fora. As proximas chamadas a projetar() a refazem do inicio."""
        raise NotImplementedError
