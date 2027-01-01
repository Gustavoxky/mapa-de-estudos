"""Lab 18: um motor de execucao duravel.

diario.ler(id)                      lista das entradas do fluxo, em ordem. Voce escolhe o formato: use tuplas,
                                    listas, dicts e valores simples. Vem sempre uma copia.
diario.anexar(id, esperado, item)   grava UMA entrada se o diario do fluxo tiver exatamente `esperado`
                                    entradas; senao levanta Conflito. So cresce: nada se altera ou apaga.
relogio()                           o instante atual, em segundos. Nunca anda para tras.
fluxos: {nome: funcao(ctx, entrada)}    a versao atual do codigo. Pode mudar entre um Motor e outro.

O processo pode cair em qualquer leitura, gravacao ou efeito, ANTES ou DEPOIS de acontecer. A queda e uma
BaseException: deixe-a passar. Depois dela, outro Motor continua com o mesmo diario. Dois Motores podem
avancar o mesmo fluxo ao mesmo tempo; quem perde a disputa le de novo e segue.
"""


class Conflito(Exception):
    """Outra pessoa gravou antes."""


class Temporario(Exception):
    """O efeito falhou, e vale tentar de novo."""


class Falhou(Exception):
    """Entregue ao fluxo quando um passo falha de vez. str(e) e a mensagem do erro original."""


class Divergiu(Exception):
    """O codigo pede algo diferente do que esta no diario. Nada pode ser gravado nem executado."""


class Motor:
    def __init__(self, diario, relogio, fluxos):
        self.diario, self.relogio, self.fluxos = diario, relogio, fluxos

    def iniciar(self, id, nome, entrada):
        """Registra o fluxo. Repetir o mesmo id nao tem efeito, mesmo com outra entrada."""
        raise NotImplementedError

    def sinalizar(self, id, nome, valor, chave):
        """Entrega um acontecimento externo. A mesma chave, repetida, vale uma vez so.
        Pode chegar antes de iniciar: fica guardado."""
        raise NotImplementedError

    def avancar(self, id):
        """Leva o fluxo o mais longe possivel agora. Devolve:
          ("pronto", resultado)      terminou. Repetir devolve o mesmo, sem executar o fluxo
          ("falhou", mensagem)       a funcao do fluxo levantou uma Exception; tambem e definitivo
          ("esperando", instante)    nada a fazer antes disso; None se so um sinal o acorda
        Divergiu sobe para quem chamou. Um id nunca iniciado causa KeyError.

        A funcao do fluxo recebe ctx, com:
          ctx.passo(nome, efeito, tentativas=3, espera=10)
              chama efeito(chave) e devolve o resultado, gravado. A chave e um texto igual em toda repeticao
              deste passo e diferente de qualquer outro passo ou fluxo. Se efeito levantar Temporario,
              tenta de novo `espera` segundos depois, e o dobro a cada nova falha, ate `tentativas` no
              total, contando as de execucoes anteriores. Esgotadas, ou com outra Exception, levanta
              Falhou dentro do fluxo, e em toda reexecucao levanta igual, sem chamar o efeito.
          ctx.agora()                       o instante, gravado: nao muda na reexecucao
          ctx.dormir(segundos)              espera contada de quando foi pedida pela primeira vez
          ctx.sinal(nome, prazo=None)       o valor do proximo sinal com esse nome, na ordem de chegada,
              ainda nao consumido. Com prazo, em segundos, devolve None se ele acabar antes. Um sinal que
              chegou no fim do prazo ou depois nao serve para esta espera, e fica para a proxima.
          ctx.mudou(marca)                  True se este fluxo deve usar o codigo novo a partir daqui. False
              se ele ja tinha passado (ou parado) deste ponto antes de a marca existir. Nunca muda de ideia.

        O fluxo pode ter `except Exception` em volta de qualquer chamada: isso nao pode atrapalhar o motor."""
        raise NotImplementedError
