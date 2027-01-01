"""Lab 12: trocar o sistema antigo pelo novo sem parar e sem perder nada.

legado.pagina(depois, n)   ate n registros (id, versao, dados) com id > depois, em ordem
legado.mudancas(desde, n)  ate n mudancas (posicao, id, versao, dados), com posicao > desde.
    dados None = excluido. Registros que ja existiam antes da migracao NAO estao aqui.
    A lista pode repetir mudancas ja entregues, inclusive fora de ordem.
legado.congelar() / legado.descongelar()   bloqueia e libera as escritas no legado
A versao de um id so cresce, mesmo que ele seja excluido e recriado.

novo.transacao(f)   executa f(estado) sobre um dict; grava tudo ou nada; devolve o retorno.
    O processo pode cair antes ou depois. So o que esta em estado sobrevive.
converter(dados)    devolve o registro no formato novo, ou levanta ValueError se for invalido.

Dois migradores podem rodar ao mesmo tempo. O legado muda entre uma chamada e outra.
Uma pagina lida ha pouco pode ja estar velha quando voce for grava-la.
"""


class Migrador:
    def __init__(self, legado, novo, converter):
        self.legado, self.novo, self.converter = legado, novo, converter

    def passo(self, n=5):
        """Um pouco de trabalho: ate n registros da copia inicial e ate n mudancas.
        Devolve True se ainda ha o que fazer."""
        raise NotImplementedError

    def obter(self, id):
        """Registro no formato novo, ou None."""
        raise NotImplementedError

    def quarentena(self):
        """Lista ordenada dos ids cuja versao mais recente nao pode ser convertida.
        Um registro ruim nao para a migracao, e obter() dele devolve None."""
        raise NotImplementedError

    def comparar(self):
        """Lista ordenada dos ids em que o novo difere do legado: faltando, sobrando
        ou com valor diferente. Quem esta em quarentena tambem conta."""
        raise NotImplementedError

    def cortar(self):
        """Congela o legado, termina o que falta e compara. Tudo igual: devolve True e
        mantem congelado. Alguma diferenca: descongela e devolve False."""
        raise NotImplementedError
